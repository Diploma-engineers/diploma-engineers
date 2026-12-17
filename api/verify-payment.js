// api/verify-payment.js
// Verifies the order directly with Cashfree. A browser callback or client-side
// "success" flag is never trusted to unlock a course.

const {
  getDb,
  cashfreeRequest,
  send,
  cleanId,
  requireUser,
  grantCourseAccess
} = require("./_shared");

module.exports = async function verifyPayment(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Method not allowed. Use POST." });
  }

  try {
    const user = await requireUser(req);
    const uid = cleanId(user.uid);
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const orderId = String(body.orderId || body.order_id || "").trim();
    const requestedCourseId = cleanId(body.courseId);

    if (!orderId || !/^[A-Za-z0-9_-]{8,150}$/.test(orderId)) {
      return send(res, 400, { error: "A valid orderId is required." });
    }

    const db = getDb();
    const orderSnap = await db.ref(`cashfreeOrders/${orderId}`).once("value");
    if (!orderSnap.exists()) {
      return send(res, 404, { error: "This payment order was not found." });
    }

    const orderRecord = orderSnap.val() || {};
    if (String(orderRecord.uid) !== uid) {
      return send(res, 403, { error: "You are not allowed to verify this payment order." });
    }
    if (requestedCourseId && requestedCourseId !== String(orderRecord.courseId)) {
      return send(res, 400, { error: "The courseId does not match this payment order." });
    }

    // Already verified orders can safely be checked again without extending
    // the 210-day access period.
    if (orderRecord.status === "PAID") {
      const existing = await db.ref(
        `courseAccess/${uid}/${orderRecord.courseId}`
      ).once("value");
      const access = existing.val();
      if (access && access.status === "approved" &&
          String(access.orderId) === orderId) {
        return send(res, 200, {
          paid: true,
          status: "PAID",
          courseUnlocked: true,
          courseId: orderRecord.courseId,
          expiresAt: access.expiresAt,
          message: "Payment is already verified and course access is active."
        });
      }
    }

    // Fetch authoritative order state from Cashfree.
    const cashfreeOrder = await cashfreeRequest(
      `/orders/${encodeURIComponent(orderId)}`,
      { method: "GET" }
    );

    const cashfreeAmount = Number(cashfreeOrder.order_amount);
    const expectedAmount = Number(orderRecord.amount);
    const currency = String(cashfreeOrder.order_currency || "").toUpperCase();
    const ownerMismatch =
      String(cashfreeOrder.customer_details?.customer_id || "") !== uid;

    if (ownerMismatch ||
        !Number.isFinite(cashfreeAmount) ||
        Math.abs(cashfreeAmount - expectedAmount) > 0.009 ||
        currency !== "INR") {
      console.error("[Cashfree verify] Order integrity mismatch:", {
        orderId, ownerMismatch, cashfreeAmount, expectedAmount, currency
      });
      return send(res, 409, { error: "The Cashfree order details did not match the saved order. Please contact support." });
    }

    if (String(cashfreeOrder.order_status || "").toUpperCase() !== "PAID") {
      await db.ref(`cashfreeOrders/${orderId}`).update({
        cashfreeOrderStatus: String(cashfreeOrder.order_status || "ACTIVE"),
        lastVerifiedAt: Date.now(),
        updatedAt: Date.now()
      });
      return send(res, 200, {
        paid: false,
        status: String(cashfreeOrder.order_status || "PENDING").toUpperCase(),
        courseUnlocked: false,
        message: "Cashfree has not confirmed successful payment yet. Wait a moment and check again."
      });
    }

    // Confirm at least one SUCCESS payment transaction for this order.
    const payments = await cashfreeRequest(
      `/orders/${encodeURIComponent(orderId)}/payments`,
      { method: "GET" }
    );
    const paymentList = Array.isArray(payments)
      ? payments
      : (Array.isArray(payments.data) ? payments.data : []);

    const successfulPayment = paymentList.find(payment =>
      String(payment.payment_status || "").toUpperCase() === "SUCCESS"
    );

    if (!successfulPayment) {
      return send(res, 200, {
        paid: false,
        status: "PENDING",
        courseUnlocked: false,
        message: "The order is marked paid, but a successful payment transaction is not visible yet. Please check again shortly."
      });
    }

    const paidAmount = Number(
      successfulPayment.payment_amount ??
      successfulPayment.order_amount ??
      expectedAmount
    );
    if (Number.isFinite(paidAmount) && Math.abs(paidAmount - expectedAmount) > 0.009) {
      return send(res, 409, { error: "The successful payment amount does not match the course order." });
    }

    const paidAtValue = successfulPayment.payment_time
      ? Date.parse(successfulPayment.payment_time)
      : Date.now();

    const paidRecord = {
      ...orderRecord,
      status: "PAID",
      cashfreeOrderStatus: "PAID",
      paidAt: Number.isFinite(paidAtValue) ? paidAtValue : Date.now(),
      updatedAt: Date.now()
    };

    await db.ref(`cashfreeOrders/${orderId}`).update({
      status: "PAID",
      cashfreeOrderStatus: "PAID",
      paidAt: paidRecord.paidAt,
      cfPaymentId: String(successfulPayment.cf_payment_id || successfulPayment.payment_id || ""),
      updatedAt: Date.now(),
      lastVerifiedAt: Date.now()
    });

    const access = await grantCourseAccess(paidRecord, successfulPayment);

    return send(res, 200, {
      paid: true,
      status: "PAID",
      courseUnlocked: true,
      courseId: orderRecord.courseId,
      expiresAt: access.expiresAt,
      paymentId: access.cfPaymentId,
      message: "Payment verified successfully. Your course is unlocked."
    });
  } catch (error) {
    const status = Number(error.status) || 500;
    if (status >= 500) {
      console.error("[Cashfree verify-payment]", error.message, error.cashfreeResponse || "");
    }
    return send(res, status, {
      error: status >= 500
        ? "Could not verify the Cashfree payment. Please retry; do not make another payment."
        : error.message
    });
  }
};
