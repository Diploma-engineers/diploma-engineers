const { getAdmin, cashfreeConfig, cashfreeRequest, requireUser, send, env } = require('./_shared');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const user = await requireUser(req);
    const { courseId, customer = {}, returnPath = '/' } = req.body || {};
    const id = String(courseId || '').trim();
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return send(res, 400, { error: 'Invalid course ID.' });

    // The canonical course price is read from the Admin course catalog, never trusted from the browser.
    const catalogBase = env('COURSE_CATALOG_DATABASE_URL', 'https://diplomaengineers-869df-default-rtdb.firebaseio.com').replace(/\/$/, '');
    const catalogResponse = await fetch(`${catalogBase}/courseCatalog/${encodeURIComponent(id)}.json`);
    if (!catalogResponse.ok) throw new Error('Could not read the published course catalog.');
    const course = await catalogResponse.json();
    if (!course || typeof course !== 'object' || course.active === false || course.published === false) {
      return send(res, 404, { error: 'This course is not currently available for purchase.' });
    }
    const price = Number(course.price ?? course.amount);
    if (!Number.isFinite(price) || price < 1) return send(res, 400, { error: 'Course price is not configured correctly. Ask admin to set a price of at least ₹1.' });

    const db = getAdmin().database();
    const existing = await db.ref(`courseAccess/${user.uid}/${id}`).get();
    if (existing.exists()) {
      const v = existing.val() || {};
      const exp = Number(v.expiresAt || 0);
      if ((v.approved === true || v.verified === true || v.status === 'approved') && (!exp || exp > Date.now()))
        return send(res, 409, { error: 'You already have access to this course.', alreadyUnlocked: true });
    }

    const orderId = `de_${Date.now()}_${user.uid.slice(0, 8)}_${Math.random().toString(36).slice(2, 8)}`.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 45);
    const origin = `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers['x-forwarded-host'] || req.headers.host}`;
    const safePath = (typeof returnPath === 'string' && returnPath.startsWith('/') && !returnPath.startsWith('//') && !returnPath.includes('\\\\')) ? returnPath.split('?')[0].split('#')[0] : '/';
    const profile = user.name || customer.name || 'Diploma Student';
    const phone = String(customer.phone || user.phone_number || '').replace(/\D/g, '').slice(-10);
    const phoneValue = phone.length === 10 ? phone : '9999999999';
    const cfOrder = await cashfreeRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        order_id: orderId, order_amount: Number(price.toFixed(2)), order_currency: 'INR',
        customer_details: {
          customer_id: user.uid.slice(0, 50), customer_name: String(profile).slice(0, 100),
          customer_email: String(customer.email || user.email || 'student@example.com').slice(0, 100),
          customer_phone: phoneValue
        },
        order_note: `Diploma Engineers course ${id}`,
        order_meta: { return_url: `${origin}${safePath}?order_id=${encodeURIComponent(orderId)}` },
        order_tags: { course_id: id, firebase_uid: user.uid.slice(0, 50) }
      })
    });
    await db.ref(`cashfreeOrders/${orderId}`).set({
      orderId, uid: user.uid, courseId: id, courseName: String(course.title || course.name || course.courseName || id).slice(0, 180),
      amount: Number(price.toFixed(2)), currency: 'INR', status: 'CREATED',
      createdAt: Date.now(), cashfreeOrderId: String(cfOrder.cf_order_id || '')
    });
    const config = cashfreeConfig();
    return send(res, 200, { order_id: orderId, payment_session_id: cfOrder.payment_session_id, environment: config.mode });
  } catch (e) {
    console.error('[Cashfree create-order]', e);
    return send(res, e.status || 500, { error: e.message || 'Unable to create payment order.' });
  }
};
