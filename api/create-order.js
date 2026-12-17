const crypto = require('crypto');

const {
  getAdmin,
  requireUser,
  send,
  cleanId,
  getCatalogCourse,
  fetchCashfree
} = require('./_shared');

module.exports = async function handler(req, res) {

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, {
      success: false,
      error: 'Method not allowed'
    });
  }

  try {

    // 1. Verify Firebase Login
    const user = await requireUser(req);

    // 2. Read Course ID
    let body = req.body || {};

    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return send(res, 400, {
          error: 'Invalid request body'
        });
      }
    }

    const courseId = cleanId(body.courseId);

    if (!courseId) {
      return send(res, 400, {
        error: 'Course ID is required'
      });
    }

    // 3. Check Existing Course Access
    const db = getAdmin().database();

    const existing = await db
      .ref(`courseAccess/${user.uid}/${courseId}`)
      .get();

    if (existing.exists()) {

      const access = existing.val() || {};
      const expiry = Number(access.expiresAt || 0);

      if (
        String(access.status).toLowerCase() === 'approved' &&
        (!expiry || expiry > Date.now())
      ) {
        return send(res, 409, {
          success: false,
          alreadyUnlocked: true,
          error: 'Course is already unlocked'
        });
      }
    }

    // 4. Get Course From Firebase Catalog
    const course = await getCatalogCourse(courseId);

    if (!course || typeof course !== 'object') {
      return send(res, 404, {
        error: 'Course not found'
      });
    }

    // 5. Calculate Price From Server
    const amount = Number(course.price ?? course.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return send(res, 400, {
        error: 'Invalid course price'
      });
    }

    const finalAmount = Number(amount.toFixed(2));

    const courseName = String(
      course.title ||
      course.courseName ||
      course.name ||
      courseId
    ).slice(0, 150);

    // 6. Student Profile
    const profileSnap = await db
      .ref(`users/${user.uid}`)
      .get();

    const profile = profileSnap.exists()
      ? profileSnap.val() || {}
      : {};

    const phone = String(
      profile.mobile ||
      profile.phone ||
      user.phone_number ||
      ''
    ).replace(/\D/g, '').slice(-10);

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return send(res, 400, {
        error: 'Please update your valid 10-digit mobile number in your profile before payment.'
      });
    }

    const email = String(
      user.email ||
      profile.email ||
      ''
    ).trim();

    if (!email) {
      return send(res, 400, {
        error: 'Please add a valid email address to your account.'
      });
    }

    const name = String(
      user.name ||
      user.displayName ||
      profile.name ||
      'Diploma Student'
    ).replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 80);

    // 7. Generate Unique Order ID
    const orderId =
      'DE_' +
      Date.now() +
      '_' +
      crypto.randomBytes(5).toString('hex');

    // 8. Application URL
    const base = String(
      process.env.APP_ORIGIN ||
      'https://diplomaengineers.vercel.app'
    ).replace(/\/+$/, '');

    // 9. Create Cashfree Order
    const cfOrder = await fetchCashfree('/orders', {

      method: 'POST',

      body: JSON.stringify({

        order_id: orderId,

        order_amount: finalAmount,

        order_currency: 'INR',

        customer_details: {

          customer_id: user.uid.slice(0, 50),

          customer_name: name || 'Diploma Student',

          customer_email: email,

          customer_phone: phone

        },

        order_meta: {

          return_url:
            `${base}/?cashfree_order_id=${encodeURIComponent(orderId)}&course_id=${encodeURIComponent(courseId)}`,

          notify_url:
            `${base}/api/cashfree-webhook`

        },

        order_note:
          `Diploma Engineers - ${courseName}`

      })

    });

    // 10. Validate Cashfree Response
    if (!cfOrder || !cfOrder.payment_session_id) {

      throw new Error(
        'Cashfree did not return payment_session_id'
      );

    }

    // 11. Save Pending Order In Firebase
    const now = Date.now();

    await db.ref(`cashfreeOrders/${orderId}`).set({

      orderId,

      uid: user.uid,

      courseId,

      courseName,

      amount: finalAmount,

      currency: 'INR',

      status: 'ACTIVE',

      paymentSessionId: cfOrder.payment_session_id,

      cfOrderId: cfOrder.cf_order_id || null,

      createdAt: now

    });

    // 12. Return Checkout Details
    return send(res, 200, {

      success: true,

      orderId,

      paymentSessionId: cfOrder.payment_session_id,

      amount: finalAmount,

      currency: 'INR',

      courseName,

      environment:
        process.env.CASHFREE_ENV || 'sandbox'

    });

  } catch (error) {

    console.error(
      '[CASHFREE CREATE ORDER ERROR]',
      error.message,
      error.details || ''
    );

    return send(res, error.status || 500, {

      success: false,

      error:
        error.status && error.status < 500
          ? error.message
          : 'Unable to create Cashfree order. Check server logs and configuration.'

    });

  }

};
