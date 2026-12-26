const admin = require('firebase-admin');

function env(name, fallback='') { return String(process.env[name] || fallback).trim(); }
function getAdmin() {
  if (admin.apps.length) return admin.app();
  const raw = env('ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON');
  if (!raw) throw new Error('Missing ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON');
  let serviceAccount;
  try { serviceAccount = JSON.parse(raw); }
  catch { throw new Error('ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON must be valid JSON (paste the complete service-account JSON).'); }
  const databaseURL = env('FIREBASE_DATABASE_URL', 'https://diploma-app-9a378-default-rtdb.firebaseio.com');
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount), databaseURL });
  return admin.app();
}
function cashfreeConfig() {
  const mode = env('CASHFREE_ENV', 'sandbox').toLowerCase() === 'production' ? 'production' : 'sandbox';
  const appId = env('CASHFREE_APP_ID');
  const secret = env('CASHFREE_SECRET_KEY');
  if (!appId || !secret) throw new Error('Missing CASHFREE_APP_ID or CASHFREE_SECRET_KEY');
  return { mode, base: mode === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg', appId, secret };
}
async function cashfreeRequest(path, options={}) {
  const c = cashfreeConfig();
  const response = await fetch(c.base + path, {
    ...options,
    headers: {
      'x-client-id': c.appId, 'x-client-secret': c.secret,
      'x-api-version': env('CASHFREE_API_VERSION', '2025-01-01'),
      'Content-Type': 'application/json', 'Accept': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error_description || `Cashfree API error (${response.status})`);
  return data;
}
async function requireUser(req) {
  const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  if (!match) { const e = new Error('Please sign in again.'); e.status = 401; throw e; }
  const decoded = await getAdmin().auth().verifyIdToken(match[1]);
  return decoded;
}
function send(res, status, data) { res.status(status).json(data); }
module.exports = { admin, env, getAdmin, cashfreeConfig, cashfreeRequest, requireUser, send };
