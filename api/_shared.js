// api/_shared.js
// Shared, server-only Cashfree + Firebase helpers.
// Never expose Cashfree secrets or Firebase service-account credentials to the browser.

const admin = require("firebase-admin");

const CASHFREE_API_VERSION = process.env.CASHFREE_API_VERSION || "2025-01-01";
const APP_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "diploma-app-9a378";
const APP_DATABASE_URL =
  process.env.FIREBASE_DATABASE_URL ||
  "https://diploma-app-9a378-default-rtdb.firebaseio.com";

const CATALOG_DATABASE_URL =
  process.env.CATALOG_DATABASE_URL ||
  "https://diplomaengineers-869df-default-rtdb.firebaseio.com";

const APP_ORIGIN = (process.env.APP_ORIGIN || "https://diplomaengineers.vercel.app")
  .trim()
  .replace(/\/+$/, "");

function getAdmin() {
  if (!admin.apps.length) {
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_PRIVATE_KEY || "";

    if (!clientEmail || !privateKey) {
      throw new Error("Firebase Admin credentials are missing in Vercel environment variables.");
    }

    // Vercel environment variables commonly store newlines as the two characters \ and n.
    privateKey = privateKey.replace(/\\n/g, "\n").replace(/^"|"$/g, "");

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: APP_PROJECT_ID,
        clientEmail,
        privateKey
      }),
      databaseURL: APP_DATABASE_URL
    });
  }
  return admin;
}

function getDb() {
  return getAdmin().database();
}

function cashfreeEnvironment() {
  const env = String(process.env.CASHFREE_ENV || "sandbox").trim().toLowerCase();
  if (env !== "sandbox" && env !== "production") {
    throw new Error("CASHFREE_ENV must be exactly sandbox or production.");
  }
  return env;
}

function cashfreeBaseUrl() {
  return cashfreeEnvironment() === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
}

function cashfreeHeaders(extra = {}) {
  const appId = process.env.CASHFREE_APP_ID;
  const secret = process.env.CASHFREE_SECRET_KEY;

  if (!appId || !secret) {
    throw new Error("Cashfree credentials are missing. Set CASHFREE_APP_ID and CASHFREE_SECRET_KEY in Vercel.");
  }

  return {
    "x-client-id": appId,
    "x-client-secret": secret,
    "x-api-version": CASHFREE_API_VERSION,
    "Content-Type": "application/json",
    "Accept": "application/json",
    ...extra
  };
}

async function cashfreeRequest(path, options = {}) {
  const response = await fetch(cashfreeBaseUrl() + path, {
    ...options,
    headers: cashfreeHeaders(options.headers || {})
  });

  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch (_) {
    data = { raw_response: raw.slice(0, 500) };
  }

  if (!response.ok) {
    const err = new Error(
      data.message || data.type || data.code ||
      `Cashfree API returned HTTP ${response.status}.`
    );
    err.status = response.status;
    err.cashfreeResponse = data;
    throw err;
  }
  return data;
}

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.status(status).json(body);
}

function cleanId(value) {
  return String(value || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 100);
}

function cleanText(value, max = 180) {
  return String(value || "").trim().replace(/[<>]/g, "").slice(0, max);
}

function getBearerToken(req) {
  const header = String(req.headers.authorization || "");
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}

async function requireUser(req) {
  const token = getBearerToken(req);
  if (!token) {
    const err = new Error("Please sign in again to continue.");
    err.status = 401;
    throw err;
  }
  try {
    return await getAdmin().auth().verifyIdToken(token, true);
  } catch (_) {
    const err = new Error("Your login session has expired. Please sign in again.");
    err.status = 401;
    throw err;
  }
}

async function readJsonDatabase(baseUrl, path) {
  const url = baseUrl.replace(/\/+$/, "") + "/" +
    path.split("/").map(encodeURIComponent).join("/") + ".json";
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`Could not read course/coupon data (HTTP ${response.status}).`);
  }
  return response.json();
}

async function getCatalogCourse(courseId) {
  const id = cleanId(courseId);
  if (!id) return null;
  return readJsonDatabase(CATALOG_DATABASE_URL, `courseCatalog/${id}`);
}

function firstNumber(object, keys) {
  for (const key of keys) {
    const value = object && object[key];
    if (value !== undefined && value !== null && value !== "") {
      const n = Number(String(value).replace(/[^\d.-]/g, ""));
      if (Number.isFinite(n) && n >= 0) return n;
    }
  }
  return null;
}

function getCoursePrice(course) {
  // The browser is not allowed to decide the amount. The amount is read from
  // the Firebase course catalog on the server.
  const amount = firstNumber(course, [
    "price", "amount", "coursePrice", "course_price", "payableAmount"
  ]);
  return amount === null ? 99 : amount;
}

function getCourseName(course, fallbackId) {
  return cleanText(
    course && (course.courseName || course.name || course.title || course.subjectName),
    140
  ) || `Course ${fallbackId}`;
}

function couponIsActive(record) {
  if (!record || typeof record !== "object") return false;
  if (record.active === false || record.enabled === false || record.isActive === false) return false;
  if (["inactive", "disabled", "deactivated", "blocked", "suspended", "removed"]
      .includes(String(record.status || record.accountStatus || "").toLowerCase())) return false;

  const now = Date.now();
  const start = Number(record.startAt || record.validFrom || record.startDate || 0);
  const end = Number(record.validUntil || record.endAt || record.expiryDate || record.expiresAt || 0);
  if (start && Number.isFinite(start) && now < start) return false;
  if (end && Number.isFinite(end) && now > end) return false;
  return true;
}

function couponAppliesToCourse(record, courseId) {
  const selected = record.selectedCourse || record.courseId || record.course || record.courseID;
  const scope = String(record.scope || record.appliesTo || record.courseScope || "").toLowerCase();

  if (Array.isArray(selected)) {
    return selected.map(String).includes(String(courseId));
  }
  if (selected && typeof selected === "string" &&
      !["all", "all courses", "all_courses", "allcourses"].includes(selected.toLowerCase())) {
    return selected === String(courseId);
  }
  if (scope.includes("selected") && !selected) return false;
  return true;
}

async function getCouponRecord(courseId, code) {
  const couponCode = cleanText(code, 40).toUpperCase();
  if (!couponCode) return null;

  // Check course-specific and global coupon records in the public catalog DB.
  const paths = [
    `courseCatalog/${courseId}/coupons/${couponCode}`,
    `courseCatalog/${courseId}/couponCodes/${couponCode}`,
    `courseCatalog/${courseId}/paymentCoupons/${couponCode}`,
    `courseCoupons/${courseId}/${couponCode}`,
    `publicAdminCoupons/${couponCode}`,
    `coupons/${couponCode}`,
    `couponCodes/${couponCode}`,
    `paymentCoupons/${couponCode}`
  ];

  for (const path of paths) {
    try {
      const value = await readJsonDatabase(CATALOG_DATABASE_URL, path);
      if (value && typeof value === "object") {
        const normalized = {
          ...value,
          source: String(value.source || (path.startsWith("publicAdminCoupons/") ? "admin" : "course"))
        };
        if (couponIsActive(normalized) && couponAppliesToCourse(normalized, courseId)) {
          return normalized;
        }
      }
    } catch (_) {
      // A missing coupon path is normal; continue to the next supported path.
    }
  }

  // Some older Admin versions expose a map rather than one record per code.
  for (const path of [
    `courseCatalog/${courseId}/coupons`,
    `courseCatalog/${courseId}/couponCodes`,
    "publicAdminCoupons",
    "coupons",
    "couponCodes",
    "paymentCoupons"
  ]) {
    try {
      const map = await readJsonDatabase(CATALOG_DATABASE_URL, path);
      if (!map || typeof map !== "object") continue;
      let record = map[couponCode];
      if (!record && Array.isArray(map)) {
        record = map.find(item =>
          String(item && (item.code || item.couponCode || item.coupon) || "").toUpperCase() === couponCode
        );
      }
      if (record && typeof record === "object") {
        const normalized = {
          ...record,
          source: String(record.source || (path === "publicAdminCoupons" ? "admin" : "course"))
        };
        if (couponIsActive(normalized) && couponAppliesToCourse(normalized, courseId)) {
          return normalized;
        }
      }
    } catch (_) {}
  }

  return null;
}

async function calculatePayableAmount(courseId, course, couponCode) {
  const baseAmount = getCoursePrice(course);
  if (!couponCode) return { baseAmount, amount: baseAmount, coupon: null };

  const coupon = await getCouponRecord(courseId, couponCode);
  if (!coupon) {
    const err = new Error("This coupon code is invalid, inactive, expired, or not valid for this course.");
    err.status = 400;
    throw err;
  }

  let payable = baseAmount;
  const source = String(coupon.source || "").toLowerCase();

  // Match the app's existing Admin coupon behavior: flat ₹30 off.
  if (source === "admin") {
    payable = Math.max(0, baseAmount - 30);
  } else {
    const fixedPrice = firstNumber(coupon, [
      "price", "amount", "payableAmount", "discountedPrice", "finalPrice",
      "newPrice", "coursePrice", "payAmount", "payable_amount", "discounted_price"
    ]);
    const discount = firstNumber(coupon, [
      "discountAmount", "discount", "discount_amount"
    ]);
    if (fixedPrice !== null) payable = Math.min(baseAmount, fixedPrice);
    else if (discount !== null) payable = Math.max(0, baseAmount - discount);
  }

  // Cashfree order amount must be a positive INR amount.
  payable = Math.round(payable * 100) / 100;
  if (!(payable > 0)) {
    const err = new Error("The payable amount must be greater than ₹0. Please contact the course administrator.");
    err.status = 400;
    throw err;
  }

  return {
    baseAmount,
    amount: payable,
    coupon: {
      code: String(couponCode).toUpperCase(),
      source,
      title: cleanText(coupon.title || coupon.name || couponCode, 80)
    }
  };
}

async function getStudentProfile(uid) {
  const snap = await getDb().ref(`users/${uid}`).once("value");
  return snap.exists() && snap.val() && typeof snap.val() === "object" ? snap.val() : {};
}

function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

function newOrderId(uid, courseId) {
  const suffix = require("crypto").randomBytes(8).toString("hex");
  return `de_${cleanId(uid).slice(0, 10)}_${cleanId(courseId).slice(0, 18)}_${Date.now()}_${suffix}`;
}

async function grantCourseAccess(orderRecord, payment) {
  const db = getDb();
  const now = Date.now();
  const approvedAt = Number(orderRecord.paidAt || now);

  // Preserve the original validity window if this order was already granted.
  const existingSnap = await db.ref(
    `courseAccess/${orderRecord.uid}/${orderRecord.courseId}`
  ).once("value");
  const existing = existingSnap.val() || {};
  const existingOrderId = String(existing.orderId || "");
  const existingExpiry = Number(existing.expiresAt || 0);

  const alreadyGrantedForThisOrder =
    existingOrderId === String(orderRecord.orderId) &&
    existing.status === "approved" &&
    existingExpiry > now;

  const expiresAt = alreadyGrantedForThisOrder
    ? existingExpiry
    : approvedAt + 210 * 24 * 60 * 60 * 1000;

  const access = {
    uid: orderRecord.uid,
    courseId: orderRecord.courseId,
    courseName: orderRecord.courseName,
    status: "approved",
    approved: true,
    verified: true,
    paymentGateway: "cashfree",
    paymentStatus: "SUCCESS",
    orderId: orderRecord.orderId,
    cfPaymentId: String(payment.cf_payment_id || payment.payment_id || ""),
    amount: Number(orderRecord.amount),
    currency: "INR",
    purchaseDate: approvedAt,
    approvedAt,
    expiresAt,
    validityDays: 210,
    updatedAt: now
  };

  const updates = {};
  updates[`courseAccess/${orderRecord.uid}/${orderRecord.courseId}`] = access;
  updates[`cashfreePurchases/${orderRecord.uid}/${orderRecord.courseId}/${orderRecord.orderId}`] = {
    ...access,
    createdAt: Number(orderRecord.createdAt || now),
    couponCode: orderRecord.couponCode || ""
  };
  updates[`cashfreeOrders/${orderRecord.orderId}/status`] = "PAID";
  updates[`cashfreeOrders/${orderRecord.orderId}/paidAt`] = approvedAt;
  updates[`cashfreeOrders/${orderRecord.orderId}/cfPaymentId`] = access.cfPaymentId;
  updates[`cashfreeOrders/${orderRecord.orderId}/updatedAt`] = now;
  updates[`userPurchaseIndex/${orderRecord.uid}/${orderRecord.courseId}`] = {
    purchaseId: orderRecord.orderId,
    source: "cashfree",
    updatedAt: now
  };

  await db.ref().update(updates);
  return access;
}

module.exports = {
  APP_ORIGIN,
  CASHFREE_API_VERSION,
  getAdmin,
  getDb,
  cashfreeEnvironment,
  cashfreeRequest,
  send,
  cleanId,
  cleanText,
  requireUser,
  getCatalogCourse,
  getCoursePrice,
  getCourseName,
  calculatePayableAmount,
  getStudentProfile,
  normalizePhone,
  newOrderId,
  grantCourseAccess
};
