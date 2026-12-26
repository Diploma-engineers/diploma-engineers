const { getAdmin, cashfreeRequest, requireUser, send } = require('./_shared');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const user = await requireUser(req);
    const orderId = String(req.body?.orderId || '').trim();
    if (!/^[A-Za-z0-9_-]{3,45}$/.test(orderId)) return send(res, 400, { error: 'Invalid order ID.' });
    const db = getAdmin().database();
    const orderRef = db.ref(`cashfreeOrders/${orderId}`);
    const snap = await orderRef.get();
    if (!snap.exists()) return send(res, 404, { error: 'Payment order not found.' });
    const saved = snap.val() || {};
    if (saved.uid !== user.uid) return send(res, 403, { error: 'This payment order belongs to another account.' });

    // Always verify with Cashfree server-side. Browser redirect alone is never treated as proof of payment.
    const cfOrder = await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}`, { method: 'GET' });
    if (String(cfOrder.order_status || '').toUpperCase() !== 'PAID') {
      await orderRef.update({ status: String(cfOrder.order_status || 'PENDING'), lastCheckedAt: Date.now() });
      return send(res, 200, { paid: false, unlocked: false, status: String(cfOrder.order_status || 'PENDING') });
    }
    const paidAmount = Number(cfOrder.order_amount);
    if (!Number.isFinite(paidAmount) || Math.abs(paidAmount - Number(saved.amount)) > 0.009) {
      await orderRef.update({ status: 'AMOUNT_MISMATCH', lastCheckedAt: Date.now() });
      return send(res, 409, { error: 'Paid amount does not match the saved order amount. Access was not granted.' });
    }

    const now = Date.now();
    const validityDays = 210;
    const access = {
      approved: true, verified: true, paid: true, status: 'approved',
      paymentGateway: 'cashfree', paymentStatus: 'SUCCESS',
      orderId, courseId: saved.courseId, courseName: saved.courseName,
      amount: paidAmount, currency: 'INR',
      uid: user.uid, approvedAt: now, expiresAt: now + validityDays * 86400000,
      updatedAt: now
    };
    await db.ref(`courseAccess/${user.uid}/${saved.courseId}`).set(access);
    await orderRef.update({ status: 'PAID', paidAt: now, lastCheckedAt: now });
    return send(res, 200, { paid: true, unlocked: true, courseId: saved.courseId, status: 'PAID', expiresAt: access.expiresAt });
  } catch (e) {
    console.error('[Cashfree verify-payment]', e);
    return send(res, e.status || 500, { error: e.message || 'Unable to verify payment.' });
  }
};
