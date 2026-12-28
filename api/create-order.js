'use strict';
const { admin, studentApp, catalogApp, verifyStudent } = require('../lib/firebase');
const { calculateCoursePrice } = require('../lib/coupons');
const APP_BASE_URL = (process.env.APP_BASE_URL || 'https://diplomaengineers.vercel.app').replace(/\/$/, '');
function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
}
function cashfreeConfig() {
  const production = String(process.env.CASHFREE_ENV || 'sandbox').toLowerCase() === 'production';
  const id = process.env.CASHFREE_APP_ID, secret = process.env.CASHFREE_SECRET_KEY;
  if (!id || !secret) { const e = new Error('Cashfree credentials are missing in Vercel.'); e.code = 'CASHFREE_CREDENTIALS_MISSING'; throw e; }
  return { env: production ? 'production' : 'sandbox', url: production ? 'https://api.cashfree.com/pg/orders' : 'https://sandbox.cashfree.com/pg/orders', id, secret };
}
function clean(v, n = 120) { return String(v ?? '').trim().slice(0, n); }
function published(course) {
  const state = String(course?.status ?? course?.publishStatus ?? 'published').toLowerCase();
  return !['draft', 'pending', 'rejected', 'deleted', 'unpublished', 'hidden', 'disabled', 'false'].includes(state) && course?.deleted !== true;
}
module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return send(res, 405, { success: false, error: 'Only POST is allowed.' });
  try {
    const user = await verifyStudent(req);
    const uid = user.uid;
    const body = req.body || {};
    const courseId = clean(body.courseId, 180);
    if (!courseId) return send(res, 400, { success: false, error: 'Course ID is required.' });

    const cdb = admin.database(catalogApp());
    const courseSnap = await cdb.ref(`courseCatalog/${courseId}`).get();
    if (!courseSnap.exists()) return send(res, 404, { success: false, error: 'Course not found in the Admin course catalogue.' });
    const course = courseSnap.val() || {};
    if (!published(course)) return send(res, 409, { success: false, error: 'This course is not currently published.' });
    if (course.freeAccess === true || course.isFree === true || String(course.accessType || '').toLowerCase().includes('free')) {
      return send(res, 400, { success: false, error: 'This course is free and does not need payment.' });
    }

    // Never compare or trust an amount supplied by the browser. The Admin course price
    // and the active coupon are read again here; Cashfree receives this server value only.
    const pricing = await calculateCoursePrice(cdb, courseId, course, body.couponCode);
    const customer = body.customer || {};
    const name = clean(customer.name || user.name || 'Student', 100);
    const email = clean(customer.email || user.email, 150).toLowerCase();
    const phone = String(customer.phone || '').replace(/\D/g, '').slice(-10);
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return send(res, 400, { success: false, error: 'A valid student email is required in the profile.' });
    if (phone.length !== 10) return send(res, 400, { success: false, error: 'Please add a valid 10-digit mobile number to your profile before paying.' });

    const cfg = cashfreeConfig();
    const orderId = `de_${uid.slice(0, 8)}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`.slice(0, 45);
    const courseName = clean(course.title || course.name || course.courseName || 'Course', 180);
    const payload = {
      order_id: orderId,
      order_amount: Number(pricing.finalAmount.toFixed(2)),
      order_currency: 'INR',
      customer_details: { customer_id: uid.slice(0, 50), customer_name: name, customer_email: email, customer_phone: phone },
      order_meta: { return_url: `${APP_BASE_URL}/?order_id={order_id}`, notify_url: process.env.CASHFREE_WEBHOOK_URL || undefined },
      order_note: `Diploma Engineers course: ${courseName}`,
      order_tags: { uid: uid.slice(0, 50), courseId: courseId.slice(0, 50), coupon: pricing.couponCode || 'none' }
    };
    Object.keys(payload.order_meta).forEach(key => payload.order_meta[key] === undefined && delete payload.order_meta[key]);
    const cashfreeResponse = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-version': process.env.CASHFREE_API_VERSION || '2023-08-01',
        'x-client-id': cfg.id,
        'x-client-secret': cfg.secret,
        'x-request-id': orderId
      },
      body: JSON.stringify(payload)
    });
    const cashfree = await cashfreeResponse.json().catch(() => ({}));
    if (!cashfreeResponse.ok || !cashfree.payment_session_id) {
      console.error('[Cashfree create-order]', cashfreeResponse.status, cashfree);
      return send(res, 502, { success: false, error: cashfree.message || cashfree.type || `Cashfree order creation failed (HTTP ${cashfreeResponse.status}).` });
    }

    const studentDb = admin.database(studentApp());
    const now = Date.now();
    const record = {
      orderId, uid, courseId, courseName,
      amount: Number(pricing.finalAmount.toFixed(2)),
      originalAmount: Number(pricing.originalAmount.toFixed(2)),
      discountAmount: Number(pricing.discountAmount.toFixed(2)),
      couponCode: pricing.couponCode || '',
      couponOwnerUid: pricing.couponOwnerUid || '',
      currency: 'INR', status: 'pending', environment: cfg.env,
      cfOrderId: cashfree.cf_order_id || null, createdAt: now, updatedAt: now
    };
    // An order attempt is not a purchase. Keep it in the private Cashfree order
    // ledger only. Do not create utrPurchases / userPurchaseIndex entries until
    // Cashfree confirms PAID; abandoned checkouts must never show as pending
    // student payment-tracking cards or block a fresh Buy attempt.
    await studentDb.ref(`cashfreeOrders/${orderId}`).set(record);
    return send(res, 200, {
      success: true,
      order_id: cashfree.order_id || orderId,
      payment_session_id: cashfree.payment_session_id,
      environment: cfg.env,
      amount: Number(pricing.finalAmount.toFixed(2)),
      finalAmount: Number(pricing.finalAmount.toFixed(2)),
      originalAmount: Number(pricing.originalAmount.toFixed(2)),
      discountAmount: Number(pricing.discountAmount.toFixed(2)),
      couponCode: pricing.couponCode || ''
    });
  } catch (error) {
    console.error('[Cashfree create-order]', error.code || '', error.message || error);
    return send(res, error.status || 500, { success: false, code: error.code || 'CREATE_ORDER_FAILED', error: error.message || 'Could not create Cashfree order.' });
  }
};
