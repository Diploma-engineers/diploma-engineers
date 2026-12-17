const crypto = require('crypto');
const { getAdmin, send, fetchCashfree, grantCourseAccess } = require('./_shared');

module.exports.config = { api: { bodyParser: false } };

async function rawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const raw = await rawBody(req);
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    if (!signature || !timestamp || !process.env.CASHFREE_SECRET_KEY) return send(res, 400, { error: 'Missing webhook signature headers' });
    const expected = crypto.createHmac('sha256', process.env.CASHFREE_SECRET_KEY).update(String(timestamp) + raw).digest('base64');
    const a = Buffer.from(String(signature));
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return send(res, 401, { error: 'Invalid webhook signature' });

    const event = JSON.parse(raw);
    const data = event.data || {};
    const orderId = String(data.order?.order_id || data.order_id || '').trim();
    const paymentStatus = String(data.payment?.payment_status || '').toUpperCase();
    if (!orderId) return send(res, 200, { received: true, ignored: true });
    if (paymentStatus !== 'SUCCESS') return send(res, 200, { received: true, status: paymentStatus || 'IGNORED' });

    const db = getAdmin().database();
    const snap = await db.ref(`cashfreeOrders/${orderId}`).get();
    if (!snap.exists()) return send(res, 200, { received: true, ignored: true });
    const record = snap.val();
    if (record.status !== 'PAID') {
      const [order, payments] = await Promise.all([
        fetchCashfree(`/orders/${encodeURIComponent(orderId)}`),
        fetchCashfree(`/orders/${encodeURIComponent(orderId)}/payments`)
      ]);
      const payment = Array.isArray(payments) ? payments.find(p => String(p.payment_status).toUpperCase() === 'SUCCESS') : null;
      if (String(order.order_status).toUpperCase() === 'PAID' && payment && Math.abs(Number(order.order_amount) - Number(record.amount)) <= 0.009 && String(order.order_currency).toUpperCase() === 'INR') {
        await grantCourseAccess(record, payment);
      }
    }
    return send(res, 200, { received: true });
  } catch (e) {
    console.error('[cashfree-webhook]', e.message);
    return send(res, 500, { error: 'Webhook processing failed' });
  }
};
