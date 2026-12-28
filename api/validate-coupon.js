'use strict';
const { admin, catalogApp, verifyStudent } = require('../lib/firebase');
const { calculateCoursePrice } = require('../lib/coupons');
function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
}
function clean(v, n = 180) { return String(v ?? '').trim().slice(0, n); }
function published(course) {
  const state = String(course?.status ?? course?.publishStatus ?? 'published').toLowerCase();
  return !['draft', 'pending', 'rejected', 'deleted', 'unpublished', 'hidden', 'disabled', 'false'].includes(state) && course?.deleted !== true;
}
module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return send(res, 405, { success: false, error: 'Only POST is allowed.' });
  try {
    await verifyStudent(req);
    const body = req.body || {};
    const courseId = clean(body.courseId);
    if (!courseId) return send(res, 400, { success: false, error: 'Course ID is required.' });
    const db = admin.database(catalogApp());
    const snap = await db.ref(`courseCatalog/${courseId}`).get();
    if (!snap.exists()) return send(res, 404, { success: false, error: 'Course not found in the Admin course catalogue.' });
    const course = snap.val() || {};
    if (!published(course)) return send(res, 409, { success: false, error: 'This course is not currently published.' });
    if (course.freeAccess === true || course.isFree === true || String(course.accessType || '').toLowerCase().includes('free')) {
      return send(res, 400, { success: false, error: 'This course is free and does not need payment.' });
    }
    const pricing = await calculateCoursePrice(db, courseId, course, body.couponCode);
    return send(res, 200, {
      success: true,
      courseId,
      couponCode: pricing.couponCode,
      couponOwnerUid: pricing.couponOwnerUid,
      originalAmount: Number(pricing.originalAmount.toFixed(2)),
      discountAmount: Number(pricing.discountAmount.toFixed(2)),
      finalAmount: Number(pricing.finalAmount.toFixed(2)),
      payableAmount: Number(pricing.finalAmount.toFixed(2))
    });
  } catch (error) {
    console.error('[Cashfree validate-coupon]', error.code || '', error.message || error);
    return send(res, error.status || 500, { success: false, code: error.code || 'COUPON_VALIDATION_FAILED', error: error.message || 'Coupon verification failed.' });
  }
};
