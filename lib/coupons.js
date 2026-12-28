'use strict';

const FOUNDER_UID = 'KirLkZUGXoZf0cXHkuCZ4Mfnxam2';

function cleanCode(value) {
  return String(value ?? '').trim().toUpperCase();
}
function numeric(value) {
  if (value === null || value === undefined || value === '') return NaN;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}
function courseBasePrice(course) {
  const value = numeric(course?.price ?? course?.amount ?? course?.coursePrice);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : NaN;
}
function courseCouponFromMap(map, code) {
  if (!map || typeof map !== 'object') return null;
  if (!Array.isArray(map) && map[code] && typeof map[code] === 'object') return map[code];
  for (const [key, value] of Object.entries(map)) {
    if (cleanCode(value?.code || value?.couponCode || value?.coupon || key) === code) return value;
  }
  return null;
}
function explicitlyDisabled(record) {
  if (!record || typeof record !== 'object') return false;
  const state = String(record.status || record.accountStatus || '').trim().toLowerCase();
  return record.active === false || record.enabled === false || record.disabled === true ||
    record.deactivated === true || record.manualDeactivated === true ||
    record.deactivationSource === 'founder' ||
    ['inactive', 'disabled', 'deactivated', 'blocked', 'suspended', 'removed', 'deleted'].includes(state);
}
async function getSnapshotValue(db, path) {
  try {
    const snap = await db.ref(path).get();
    return snap.exists() ? snap.val() : null;
  } catch (error) {
    if (error?.code === 'PERMISSION_DENIED' || error?.code === 'permission_denied') throw error;
    return null;
  }
}

async function calculateCoursePrice(db, courseId, course, rawCouponCode) {
  const originalAmount = courseBasePrice(course);
  if (!Number.isFinite(originalAmount) || originalAmount < 1) {
    const error = new Error('A valid course price is not configured by Admin.');
    error.status = 400;
    throw error;
  }
  const code = cleanCode(rawCouponCode);
  if (!code) return { couponCode: '', couponOwnerUid: '', originalAmount, discountAmount: 0, finalAmount: originalAmount };
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    const error = new Error('Invalid coupon code format.'); error.status = 400; throw error;
  }

  const [nestedCourseCoupon, legacyCourseCoupon, master] = await Promise.all([
    getSnapshotValue(db, `courseCoupons/${courseId}/coupons/${code}`),
    getSnapshotValue(db, `courseCoupons/${courseId}/${code}`),
    getSnapshotValue(db, `publicAdminCoupons/${code}`)
  ]);
  const localCourseCoupon = courseCouponFromMap(course?.coupons || course?.couponCodes || course?.paymentCoupons, code);
  const courseCoupon = nestedCourseCoupon || legacyCourseCoupon || localCourseCoupon;
  if ((!courseCoupon || typeof courseCoupon !== 'object') && (!master || typeof master !== 'object')) {
    const error = new Error('This coupon is invalid or is not attached to this course.'); error.status = 400; throw error;
  }

  // The public Admin coupon is the canonical record. Course copies carry course eligibility/legacy pricing.
  const coupon = { ...(courseCoupon && typeof courseCoupon === 'object' ? courseCoupon : {}), ...(master && typeof master === 'object' ? master : {}) };
  if (coupon.active === false || coupon.disabled === true || coupon.enabled === false || coupon.isActive === false) {
    const error = new Error('This coupon is inactive.'); error.status = 400; throw error;
  }

  const owner = String(master?.adminUid || master?.uid || coupon.adminUid || coupon.uid || coupon.ownerUid || '');
  if (owner) {
    if (!master || typeof master !== 'object' || master.active !== true || master.disabled === true || master.enabled === false) {
      const error = new Error('This Admin coupon has been disabled or removed.'); error.status = 400; throw error;
    }
    const masterCode = cleanCode(master.code || master.couponCode || code);
    if (masterCode !== code) {
      const error = new Error('Coupon code does not match its active Admin record.'); error.status = 400; throw error;
    }
    if (owner !== FOUNDER_UID) {
      const [profile, access] = await Promise.all([
        getSnapshotValue(db, `adminProfiles/${owner}`),
        getSnapshotValue(db, `adminAccess/${owner}`)
      ]);
      if (!profile || explicitlyDisabled(profile) || cleanCode(profile.couponCode || profile.code) !== code || explicitlyDisabled(access)) {
        const error = new Error('This coupon is no longer valid because its Admin account is inactive or the code is no longer assigned.');
        error.status = 400; throw error;
      }
    }
  } else if (coupon.random !== true) {
    const error = new Error('This coupon is not linked to an active Admin coupon record.'); error.status = 400; throw error;
  }

  const applyCategory = String(master?.applyCategory || courseCoupon?.applyCategory || coupon.applyCategory || 'all').trim().toLowerCase();
  const selectedCourseId = String(master?.selectedCourseId || courseCoupon?.selectedCourseId || coupon.selectedCourseId || '');
  if (applyCategory === 'selected' && selectedCourseId !== String(courseId)) {
    const error = new Error('This coupon is not valid for the selected course.'); error.status = 400; throw error;
  }

  const discountType = String(master?.discountType || courseCoupon?.discountType || coupon.discountType || 'flat').trim().toLowerCase();
  let discountAmount = numeric(master?.discountAmount ?? master?.discount ?? courseCoupon?.discountAmount ?? courseCoupon?.discount ?? coupon.discountAmount ?? coupon.discount);
  const discountPercent = numeric(master?.discountPercent ?? master?.percentage ?? courseCoupon?.discountPercent ?? courseCoupon?.percentage ?? coupon.discountPercent ?? coupon.percentage);
  if (discountType === 'percent' || discountType === 'percentage' || (Number.isFinite(discountPercent) && discountPercent > 0)) {
    const percent = Number.isFinite(discountPercent) && discountPercent > 0 ? discountPercent : discountAmount;
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      const error = new Error('Coupon discount percentage is not configured correctly.'); error.status = 400; throw error;
    }
    discountAmount = Math.round((originalAmount * percent / 100) * 100) / 100;
  } else if (!Number.isFinite(discountAmount) || discountAmount <= 0) {
    const savedPrice = numeric(courseCoupon?.couponPrice ?? courseCoupon?.newPrice ?? courseCoupon?.price ?? coupon.couponPrice ?? coupon.newPrice ?? coupon.price);
    if (Number.isFinite(savedPrice) && savedPrice >= 0 && savedPrice < originalAmount) discountAmount = originalAmount - savedPrice;
  }
  if (!Number.isFinite(discountAmount) || discountAmount <= 0) {
    const error = new Error('This coupon does not have a valid discount amount for this course.'); error.status = 400; throw error;
  }
  discountAmount = Math.min(originalAmount, Math.round(discountAmount * 100) / 100);
  const finalAmount = Math.round(Math.max(1, originalAmount - discountAmount) * 100) / 100;
  const actualDiscount = Math.round((originalAmount - finalAmount) * 100) / 100;
  if (actualDiscount <= 0) {
    const error = new Error('This coupon does not reduce the course price.'); error.status = 400; throw error;
  }
  return { couponCode: code, couponOwnerUid: owner, originalAmount, discountAmount: actualDiscount, finalAmount };
}

module.exports = { courseBasePrice, calculateCoursePrice };
