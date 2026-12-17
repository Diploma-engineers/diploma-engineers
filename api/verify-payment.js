const { getAdmin, requireUser, send, cleanId, fetchCashfree, grantCourseAccess } = require('./_shared');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const user = await requireUser(req);
    const orderId = cleanId(req.body && req.body.orderId);
    if (!orderId) return send(res, 400, { error: 'orderId is required' });
    const snap = await getAdmin().database().ref(`cashfreeOrders/${orderId}`).get();
    if (!snap.exists()) return send(res, 404, { error: 'Order not found' });
    const record = snap.val();
    if (record.uid !== user.uid) return send(res, 403, { error: 'Order does not belong to this account' });
    if (record.status === 'PAID') {
      const access = await getAdmin().database().ref(`courseAccess/${user.uid}/${record.courseId}`).get();
      return send(res, 200, { success: true, alreadyVerified: true, access: access.val() });
    }

    const [order, payments] = await Promise.all([
      fetchCashfree(`/orders/${encodeURIComponent(orderId)}`),
      fetchCashfree(`/orders/${encodeURIComponent(orderId)}/payments`)
    ]);
    const successPayment = Array.isArray(payments) ? payments.find(p => String(p.payment_status).toUpperCase() === 'SUCCESS') : null;
    const paid = String(order.order_status || '').toUpperCase() === 'PAID' && !!successPayment;
    if (!paid) return send(res, 200, { success: false, status: order.order_status || successPayment?.payment_status || 'PENDING', message: 'Payment is not confirmed yet.' });
    if (Math.abs(Number(order.order_amount) - Number(record.amount)) > 0.009 || String(order.order_currency).toUpperCase() !== 'INR') {
      return send(res, 409, { error: 'Payment amount/currency mismatch. Access was not granted.' });
    }
    const access = await grantCourseAccess(record, successPayment);
    return send(res, 200, { success: true, status: 'PAID', access });
  } catch (e) {
    console.error('[verify-payment]', e.message, e.details || '');
    return send(res, e.status || 500, { error: e.status && e.status < 500 ? e.message : 'Unable to verify payment. Please try again.' });
  }
};
