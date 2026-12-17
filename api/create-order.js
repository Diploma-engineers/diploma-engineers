const { getAdmin, requireUser, send, cleanId, getCatalogCourse, fetchCashfree } = require('./_shared');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const user = await requireUser(req);
    const courseId = cleanId(req.body && req.body.courseId);
    if (!courseId) return send(res, 400, { error: 'courseId is required' });

    const existing = await getAdmin().database().ref(`courseAccess/${user.uid}/${courseId}`).get();
    if (existing.exists()) {
      const v = existing.val() || {};
      const expiry = Number(v.expiresAt || 0);
      if (String(v.status).toLowerCase() === 'approved' && (!expiry || expiry > Date.now())) {
        return send(res, 409, { error: 'Course is already unlocked', alreadyUnlocked: true });
      }
    }

    const course = await getCatalogCourse(courseId);
    if (!course || typeof course !== 'object') return send(res, 404, { error: 'Course not found in courseCatalog' });
    const amount = Number(course.price ?? course.amount);
    if (!Number.isFinite(amount) || amount <= 0) return send(res, 400, { error: 'Course has an invalid price in courseCatalog' });
    const courseName = String(course.title || course.courseName || course.name || courseId).slice(0, 150);
    const orderId = `DE_${user.uid.slice(0, 8)}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const profile = await getAdmin().database().ref(`users/${user.uid}`).get().catch(() => null);
    const p = profile && profile.exists() ? profile.val() || {} : {};
    const phone = String(p.mobile || p.phone || user.phone_number || '9999999999').replace(/\D/g, '').slice(-10);
    const email = String(user.email || p.email || 'student@example.com').slice(0, 100);
    const name = String(user.name || user.displayName || p.name || 'Diploma Student').replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 80) || 'Diploma Student';

    const base = process.env.APP_ORIGIN || 'https://diplomaengineers.vercel.app';
    const cfOrder = await fetchCashfree('/orders', {
      method: 'POST',
      body: JSON.stringify({
        order_id: orderId,
        order_amount: Number(amount.toFixed(2)),
        order_currency: 'INR',
        customer_details: {
          customer_id: user.uid.slice(0, 50),
          customer_name: name,
          customer_email: email,
          customer_phone: /^\d{10}$/.test(phone) ? phone : '9999999999'
        },
        order_meta: {
          return_url: `${base}/?cashfree_order_id=${encodeURIComponent(orderId)}&course_id=${encodeURIComponent(courseId)}`,
          notify_url: `${base}/api/cashfree-webhook`
        },
        order_note: `Diploma Engineers - ${courseName}`
      })
    });

    const now = Date.now();
    await getAdmin().database().ref(`cashfreeOrders/${orderId}`).set({
      orderId, uid: user.uid, courseId, courseName,
      amount: Number(amount.toFixed(2)), currency: 'INR',
      status: 'ACTIVE', paymentSessionId: cfOrder.payment_session_id,
      createdAt: now, cfOrderId: cfOrder.cf_order_id || null
    });

    return send(res, 200, {
      orderId,
      paymentSessionId: cfOrder.payment_session_id,
      amount: Number(amount.toFixed(2)),
      courseName,
      environment: process.env.CASHFREE_ENV || 'sandbox'
    });
  } catch (e) {
    console.error('[create-order]', e.message, e.details || '');
    return send(res, e.status || 500, { error: e.status && e.status < 500 ? e.message : 'Unable to create payment order. Check server environment variables and Firebase configuration.' });
  }
};
