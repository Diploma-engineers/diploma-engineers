const admin = require('firebase-admin');

const API_VERSION = '2025-01-01';
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'diploma-app-9a378';
const DATABASE_URL = process.env.FIREBASE_DATABASE_URL || 'https://diploma-app-9a378-default-rtdb.firebaseio.com';

function getAdmin() {
  if (!admin.apps.length) {
    const email = process.env.FIREBASE_CLIENT_EMAIL;
    const key = process.env.FIREBASE_PRIVATE_KEY;
    if (!email || !key) throw new Error('Missing Firebase Admin credentials');
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: PROJECT_ID,
        clientEmail: email,
        privateKey: key.replace(/\\n/g, '\n')
      }),
      databaseURL: DATABASE_URL
    });
  }
  return admin;
}

function cashfreeBase() {
  const env = String(process.env.CASHFREE_ENV || 'sandbox').toLowerCase();
  if (!['sandbox', 'production'].includes(env)) throw new Error('CASHFREE_ENV must be sandbox or production');
  return env === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
}

function cashfreeHeaders() {
  const id = process.env.CASHFREE_APP_ID;
  const secret = process.env.CASHFREE_SECRET_KEY;
  if (!id || !secret) throw new Error('Missing Cashfree API credentials');
  return {
    'x-client-id': id,
    'x-client-secret': secret,
    'x-api-version': API_VERSION,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
}

async function requireUser(req) {
  const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  if (!match) {
    const e = new Error('Please sign in again.'); e.status = 401; throw e;
  }
  const decoded = await getAdmin().auth().verifyIdToken(match[1]);
  return decoded;
}

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.json(body);
}

function cleanId(value) {
  return String(value || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
}

async function getCatalogCourse(courseId) {
  const url = 'https://diplomaengineers-869df-default-rtdb.firebaseio.com/courseCatalog/' + encodeURIComponent(courseId) + '.json';
  const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load course catalog');
  return await response.json();
}

async function fetchCashfree(path, options = {}) {
  const response = await fetch(cashfreeBase() + path, { ...options, headers: { ...cashfreeHeaders(), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.type || 'Cashfree request failed');
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return data;
}

async function grantCourseAccess(orderRecord, payment) {
  const db = getAdmin().database();
  const now = Date.now();
  const approvedAt = Number(orderRecord.paidAt || now);
  const expiresAt = approvedAt + 210 * 24 * 60 * 60 * 1000;
  const access = {
    uid: orderRecord.uid,
    courseId: orderRecord.courseId,
    courseName: orderRecord.courseName,
    status: 'approved',
    approved: true,
    verified: true,
    paymentGateway: 'cashfree',
    paymentStatus: 'SUCCESS',
    orderId: orderRecord.orderId,
    cfPaymentId: String(payment.cf_payment_id || payment.payment_id || ''),
    amount: Number(orderRecord.amount),
    currency: 'INR',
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
    createdAt: orderRecord.createdAt || now
  };
  updates[`cashfreeOrders/${orderRecord.orderId}/status`] = 'PAID';
  updates[`cashfreeOrders/${orderRecord.orderId}/paidAt`] = approvedAt;
  updates[`cashfreeOrders/${orderRecord.orderId}/cfPaymentId`] = access.cfPaymentId;
  updates[`userPurchaseIndex/${orderRecord.uid}/${orderRecord.courseId}`] = {
    purchaseId: orderRecord.orderId,
    source: 'cashfree',
    updatedAt: now
  };
  await db.ref().update(updates);
  return access;
}

module.exports = { API_VERSION, getAdmin, cashfreeBase, cashfreeHeaders, requireUser, send, cleanId, getCatalogCourse, fetchCashfree, grantCourseAccess };
