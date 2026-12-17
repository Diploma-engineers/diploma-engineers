// api/create-order.js
// Creates a Cashfree order only after verifying the student's Firebase ID token.
// The amount is always calculated on the server from the Firebase course catalog.

const {
  APP_ORIGIN,
  getDb,
  cashfreeEnvironment,
  cashfreeRequest,
  send,
  cleanId,
  cleanText,
  requireUser,
  getCatalogCourse,
  getCourseName,
  calculatePayableAmount,
  getStudentProfile,
  normalizePhone,
  newOrderId
} = require("./_shared");

module.exports = async function createOrder(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Method not allowed. Use POST." });
  }

  try {
    const user = await requireUser(req);
    const uid = cleanId(user.uid);
    const body = req.body && typeof req.body === "object" ? req.body : {};

    const courseId = cleanId(body.courseId);
    const couponCode = cleanText(body.couponCode, 40).toUpperCase();

    if (!courseId) return send(res, 400, { error: "A valid courseId is required." });

    const db = getDb();

    // Do not create another paid order if this user already has active access.
    const accessSnap = await db.ref(`courseAccess/${uid}/${courseId}`).once("value");
    const access = accessSnap.val();
    if (access && access.status === "approved" && Number(access.expiresAt || 0) > Date.now()) {
      return send(res, 409, {
        error: "You already have active access to this course.",
        courseUnlocked: true
      });
    }

    const course = await getCatalogCourse(courseId);
    if (!course || typeof course !== "object") {
      return send(res, 404, { error: "This course was not found in the published course catalog." });
    }
    if (course.active === false || course.enabled === false || course.isPublished === false) {
      return send(res, 400, { error: "This course is not currently available for purchase." });
    }

    const { baseAmount, amount, coupon } =
      await calculatePayableAmount(courseId, course, couponCode);

    const profile = await getStudentProfile(uid);
    const phone = normalizePhone(
      profile.mobile || profile.phone || profile.phoneNumber || user.phone_number
    );
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return send(res, 400, {
        error: "Please add a valid 10-digit mobile number to your Diploma Engineers profile before paying."
      });
    }

    const email = cleanText(user.email || profile.email, 150);
    if (!email) {
      return send(res, 400, { error: "A verified email address is required for payment." });
    }

    const courseName = getCourseName(course, courseId);
    const orderId = newOrderId(uid, courseId);
    const now = Date.now();

    const payload = {
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      customer_details: {
        customer_id: uid.slice(0, 50),
        customer_name: cleanText(profile.name || user.name || user.email.split("@")[0], 100),
        customer_email: email,
        customer_phone: phone
      },
      order_note: cleanText(`Diploma Engineers - ${courseName}`, 250),
      order_meta: {
        return_url: `${APP_ORIGIN}/?cashfree_order_id={order_id}`
      }
    };

    // Create the Cashfree order first. Only store the returned session ID after
    // Cashfree has accepted the order.
    const cashfreeOrder = await cashfreeRequest("/orders", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    if (!cashfreeOrder.payment_session_id) {
      console.error("[Cashfree] Create order response missing payment_session_id:", cashfreeOrder);
      return send(res, 502, { error: "Cashfree did not return a payment session. Please try again." });
    }

    const orderRecord = {
      orderId,
      uid,
      courseId,
      courseName,
      amount,
      baseAmount,
      currency: "INR",
      couponCode: coupon ? coupon.code : "",
      couponSource: coupon ? coupon.source : "",
      paymentGateway: "cashfree",
      status: "CREATED",
      cashfreeOrderStatus: cashfreeOrder.order_status || "ACTIVE",
      paymentSessionId: cashfreeOrder.payment_session_id,
      createdAt: now,
      updatedAt: now
    };

    await db.ref(`cashfreeOrders/${orderId}`).set(orderRecord);

    return send(res, 200, {
      order_id: orderId,
      payment_session_id: cashfreeOrder.payment_session_id,
      mode: cashfreeEnvironment(),
      amount,
      currency: "INR",
      courseName
    });
  } catch (error) {
    const status = Number(error.status) || 500;
    if (status >= 500) {
      console.error("[Cashfree create-order]", error.message, error.cashfreeResponse || "");
    }
    return send(res, status, {
      error: status >= 500
        ? "Could not create the Cashfree payment order. Check Vercel function logs and environment variables."
        : error.message
    });
  }
};
