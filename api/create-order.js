'use strict';
const { admin, studentApp, catalogApp, verifyStudent } = require('../lib/firebase');
const APP_BASE_URL = (process.env.APP_BASE_URL || 'https://diplomaengineers.vercel.app').replace(/\/$/, '');
const FOUNDER_UID = 'KirLkZUGXoZf0cXHkuCZ4Mfnxam2';
function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
}
function cashfreeConfig() {
  const env = String(process.env.CASHFREE_ENV || 'sandbox').toLowerCase();
  const production = env === 'production';
  const id = process.env.CASHFREE_APP_ID, secret = process.env.CASHFREE_SECRET_KEY;
  if (!id || !secret) {
    const e = new Error('Cashfree credentials are missing. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY in Vercel.');
    e.code = 'CASHFREE_CREDENTIALS_MISSING';
    throw e;
  }
  return { env: production ? 'production' : 'sandbox', url: production ? 'https://api.cashfree.com/pg/orders' : 'https://sandbox.cashfree.com/pg/orders', id, secret };
}
function clean(v, n = 120) { return String(v ?? '').trim().slice(0, n); }
function published(c) {
  const s = String(c?.status ?? c?.publishStatus ?? 'published').toLowerCase();
  return !['draft', 'pending', 'rejected', 'deleted', 'unpublished', 'hidden', 'disabled', 'false'].includes(s);
}
function couponCodeOf(c, key = '') { return String(c?.code || c?.couponCode || key || '').trim().toUpperCase(); }
function findCouponInCourse(course, code) {
  const list = Array.isArray(course?.coupons) ? course.coupons : (course?.coupons && typeof course.coupons === 'object' ? Object.values(course.coupons) : []);
  return list.find(x => couponCodeOf(x) === code) || null;
}
function isDisabledRecord(v) {
  if (!v || typeof v !== 'object') return true;
  const state = String(v.status || v.accountStatus || '').toLowerCase();
  return v.active === false || v.enabled === false || v.disabled === true || v.deactivated === true ||
    v.manualDeactivated === true || v.deactivationSource === 'founder' ||
    ['inactive', 'disabled', 'deactivated', 'blocked', 'suspended', 'removed', 'deleted'].includes(state);
}
async function validateCoupon(cdb, courseId, course, rawCode) {
  const code = clean(rawCode, 40).toUpperCase();
  if (!code) return { code: '', discountAmount: 0, finalAmount: Number(course.price ?? course.amount) };
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    const e = new Error('Invalid coupon code format.'); e.status = 400; throw e;
  }

  const [courseNodeSnap, publicSnap] = await Promise.all([
    cdb.ref(`courseCoupons/${courseId}/coupons/${code}`).get().catch(() => null),
    cdb.ref(`publicAdminCoupons/${code}`).get().catch(() => null)
  ]);
  const localCourseCoupon = findCouponInCourse(course, code);
  const nestedCourseCoupon = courseNodeSnap?.exists() ? courseNodeSnap.val() : null;
  const master = publicSnap?.exists() ? (publicSnap.val() || null) : null;
  let coupon = localCourseCoupon || nestedCourseCoupon || master;
  if (!coupon || typeof coupon !== 'object') {
    const e = new Error('This coupon is invalid or is not available for this course.'); e.status = 400; throw e;
  }
  if (coupon.active === false || coupon.disabled === true || coupon.enabled === false) {
    const e = new Error('This coupon is inactive.'); e.status = 400; throw e;
  }

  // Founder/Admin coupon records must still exist in the public coupon registry and
  // belong to the current Founder or an active Admin profile with the same code.
  const owner = String(master?.adminUid || master?.uid || coupon.adminUid || coupon.uid || '');
  if (owner) {
    if (!master || master.active !== true || master.disabled === true) {
      const e = new Error('This Admin coupon has been disabled or removed.'); e.status = 400; throw e;
    }
    const masterCode = couponCodeOf(master, code);
    if (masterCode !== code) {
      const e = new Error('Coupon validation failed.'); e.status = 400; throw e;
    }
    if (owner !== FOUNDER_UID) {
      const [profileSnap, accessSnap] = await Promise.all([
        cdb.ref(`adminProfiles/${owner}`).get(),
        cdb.ref(`adminAccess/${owner}`).get().catch(() => null)
      ]);
      const profile = profileSnap.exists() ? (profileSnap.val() || {}) : null;
      const access = accessSnap?.exists() ? (accessSnap.val() || {}) : {};
      if (!profile || isDisabledRecord(profile) || String(profile.couponCode || '').trim().toUpperCase() !== code || isDisabledRecord(access)) {
        const e = new Error('This coupon is no longer valid because its Admin account is inactive.'); e.status = 400; throw e;
      }
    }
  } else if (coupon.random !== true) {
    const e = new Error('This coupon is not linked to an active Admin coupon record.'); e.status = 400; throw e;
  }

  const applyCategory = String(master?.applyCategory || coupon.applyCategory || 'all').toLowerCase();
  const selectedCourseId = String(master?.selectedCourseId || coupon.selectedCourseId || '');
  if (applyCategory === 'selected' && selectedCourseId !== String(courseId)) {
    const e = new Error('This coupon is not valid for the selected course.'); e.status = 400; throw e;
  }

  const basePrice = Number(course.price ?? course.amount);
  const discountType = String(master?.discountType || coupon.discountType || 'flat').toLowerCase();
  let discountAmount = Number(master?.discountAmount ?? coupon.discountAmount ?? coupon.discount ?? 0);
  const discountPercent = Number(master?.discountPercent ?? coupon.discountPercent ?? coupon.percentage ?? 0);
  if (discountType === 'percent' || discountType === 'percentage' || discountPercent > 0) {
    const percent = Number.isFinite(discountPercent) && discountPercent > 0 ? discountPercent : discountAmount;
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      const e = new Error('Coupon discount is not configured correctly.'); e.status = 400; throw e;
    }
    discountAmount = Math.round(basePrice * percent) / 100;
  } else if (!Number.isFinite(discountAmount) || discountAmount <= 0) {
    const savedPrice = Number(coupon.couponPrice ?? coupon.newPrice ?? coupon.price);
    if (Number.isFinite(savedPrice) && savedPrice >= 0 && savedPrice < basePrice) discountAmount = basePrice - savedPrice;
  }
  if (!Number.isFinite(discountAmount) || discountAmount <= 0) {
    const e = new Error('This coupon does not have a valid discount for this course.'); e.status = 400; throw e;
  }
  discountAmount = Math.min(basePrice, Math.round(discountAmount * 100) / 100);
  const finalAmount = Math.round(Math.max(1, basePrice - discountAmount) * 100) / 100;
  if (finalAmount >= basePrice) {
    const e = new Error('This coupon does not reduce the course price.'); e.status = 400; throw e;
  }
  return { code, owner, discountAmount: Math.round((basePrice - finalAmount) * 100) / 100, originalAmount: basePrice, finalAmount };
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
    const snap = await cdb.ref(`courseCatalog/${courseId}`).get();
    if (!snap.exists()) return send(res, 404, { success: false, error: 'Course not found in the published course catalogue.' });
    const course = snap.val() || {};
    if (!published(course)) return send(res, 409, { success: false, error: 'This course is not currently published.' });
    if (course.freeAccess === true || course.isFree === true || String(course.accessType || '').toLowerCase().includes('free')) {
      return send(res, 400, { success: false, error: 'This course is free and does not need payment.' });
    }
    const catalogPrice = Number(course.price ?? course.amount);
    if (!Number.isFinite(catalogPrice) || catalogPrice < 1) return send(res, 400, { success: false, error: 'A valid course price is not configured by Admin.' });

    const coupon = await validateCoupon(cdb, courseId, course, body.couponCode);
    const finalAmount = Number(coupon.finalAmount ?? catalogPrice);
    const amountPreview = Number(body.amount);
    if (body.amount !== undefined && Number.isFinite(amountPreview) && Math.abs(amountPreview - finalAmount) > 0.009) {
      return send(res, 409, { success: false, error: 'The displayed payable amount changed. Apply the coupon again and retry.', finalAmount });
    }

    const customer = body.customer || {};
    const name = clean(customer.name || user.name || 'Student', 100);
    const email = clean(customer.email || user.email, 150).toLowerCase();
    const phone = String(customer.phone || '').replace(/\D/g, '').slice(-10);
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return send(res, 400, { success: false, error: 'A valid student email is required in the profile.' });
    if (phone.length !== 10) return send(res, 400, { success: false, error: 'Please add a valid 10-digit mobile number to your profile before paying.' });

    const cfg = cashfreeConfig();
    const orderId = `de_${uid.slice(0, 8)}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`.slice(0, 45);
    const payload = {
      order_id: orderId,
      order_amount: Number(finalAmount.toFixed(2)),
      order_currency: 'INR',
      customer_details: { customer_id: uid.slice(0, 50), customer_name: name, customer_email: email, customer_phone: phone },
      order_meta: { return_url: `${APP_BASE_URL}/?order_id={order_id}`, notify_url: process.env.CASHFREE_WEBHOOK_URL || undefined },
      order_note: `Diploma Engineers course: ${clean(course.title || course.name || course.courseName || courseId, 180)}`,
      order_tags: { uid: uid.slice(0, 50), courseId: courseId.slice(0, 50), coupon: coupon.code || 'none' }
    };
    Object.keys(payload.order_meta).forEach(k => payload.order_meta[k] === undefined && delete payload.order_meta[k]);
    const cf = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-version': process.env.CASHFREE_API_VERSION || '2023-08-01', 'x-client-id': cfg.id, 'x-client-secret': cfg.secret, 'x-request-id': orderId },
      body: JSON.stringify(payload)
    });
    const result = await cf.json().catch(() => ({}));
    if (!cf.ok || !result.payment_session_id) {
      console.error('[Cashfree create order]', cf.status, result);
      return send(res, 502, { success: false, error: result.message || result.type || `Cashfree order creation failed (HTTP ${cf.status}).` });
    }

    const studentDb = admin.database(studentApp());
    const now = Date.now();
    const courseName = clean(course.title || course.name || course.courseName || 'Course', 180);
    const record = {
      orderId, uid, courseId, courseName,
      amount: Number(finalAmount.toFixed(2)),
      originalAmount: Number(catalogPrice.toFixed(2)),
      discountAmount: Number((catalogPrice - finalAmount).toFixed(2)),
      couponCode: coupon.code || '',
      couponOwnerUid: coupon.owner || '',
      currency: 'INR', status: 'pending', environment: cfg.env,
      cfOrderId: result.cf_order_id || null, createdAt: now, updatedAt: now
    };
    await Promise.all([
      studentDb.ref(`cashfreeOrders/${orderId}`).set(record),
      studentDb.ref(`utrPurchases/${uid}/${courseId}/${orderId}`).set({ ...record, purchaseId: orderId, paymentMethod: 'cashfree' }),
      studentDb.ref(`userPurchaseIndex/${uid}/${courseId}`).set({ purchaseId: orderId, updatedAt: now })
    ]);
    return send(res, 200, {
      success: true,
      order_id: result.order_id || orderId,
      payment_session_id: result.payment_session_id,
      environment: cfg.env,
      amount: Number(finalAmount.toFixed(2)),
      finalAmount: Number(finalAmount.toFixed(2)),
      originalAmount: Number(catalogPrice.toFixed(2)),
      discountAmount: Number((catalogPrice - finalAmount).toFixed(2)),
      couponCode: coupon.code || ''
    });
  } catch (e) {
    console.error('[Cashfree create-order]', e.code || '', e.message || e);
    return send(res, e.status || 500, { success: false, code: e.code || 'CREATE_ORDER_FAILED', error: e.message || 'Could not create Cashfree order.' });
  }
};
