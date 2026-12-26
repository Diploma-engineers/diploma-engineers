const admin = require('firebase-admin');

function env(name, fallback = '') {
  return String(process.env[name] || fallback).trim();
}

// ==========================================
// STUDENT FIREBASE AUTHENTICATION
// Project: diploma-app-9a378
// ==========================================

function getStudentAdmin() {
  const appName = 'diploma-engineers-student-project';

  const existing = admin.apps.find(
    app => app.name === appName
  );

  if (existing) return existing;

  const raw = env('STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON');

  if (!raw) {
    throw new Error(
      'Missing STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON. Add Student Firebase Service Account JSON in Vercel.'
    );
  }

  let serviceAccount;

  try {
    serviceAccount = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      'STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.'
    );
  }

  if (serviceAccount.project_id !== 'diploma-app-9a378') {
    throw new Error(
      'Incorrect Student Firebase Service Account. Expected diploma-app-9a378 but got ' +
      (serviceAccount.project_id || 'unknown')
    );
  }

  return admin.initializeApp(
    {
      credential: admin.credential.cert(serviceAccount),

      databaseURL: env(
        'FIREBASE_DATABASE_URL',
        'https://diploma-app-9a378-default-rtdb.firebaseio.com'
      )
    },
    appName
  );
}

// Student database is used for authentication,
// payment records and course access.

function getAdmin() {
  return getStudentAdmin();
}

// ==========================================
// CASHFREE CONFIGURATION
// ==========================================

function cashfreeConfig() {
  const mode =
    env('CASHFREE_ENV', 'sandbox').toLowerCase() === 'production'
      ? 'production'
      : 'sandbox';

  const appId = env('CASHFREE_APP_ID');
  const secret = env('CASHFREE_SECRET_KEY');

  if (!appId || !secret) {
    throw new Error(
      'Missing CASHFREE_APP_ID or CASHFREE_SECRET_KEY'
    );
  }

  return {
    mode,

    base:
      mode === 'production'
        ? 'https://api.cashfree.com/pg'
        : 'https://sandbox.cashfree.com/pg',

    appId,
    secret
  };
}

// ==========================================
// CASHFREE API REQUEST
// ==========================================

async function cashfreeRequest(path, options = {}) {
  const c = cashfreeConfig();

  const response = await fetch(c.base + path, {
    ...options,

    headers: {
      'x-client-id': c.appId,
      'x-client-secret': c.secret,

      'x-api-version': env(
        'CASHFREE_API_VERSION',
        '2025-01-01'
      ),

      'Content-Type': 'application/json',
      'Accept': 'application/json',

      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message ||
      data.error_description ||
      `Cashfree API error (${response.status})`
    );

    error.status =
      response.status >= 400 && response.status < 500
        ? 400
        : 502;

    throw error;
  }

  return data;
}

// ==========================================
// VERIFY STUDENT FIREBASE ID TOKEN
// ==========================================

async function requireUser(req) {
  const match = String(
    req.headers.authorization || ''
  ).match(/^Bearer\s+(.+)$/i);

  if (!match) {
    const error = new Error(
      'Please sign in again.'
    );

    error.status = 401;

    throw error;
  }

  // IMPORTANT:
  // Verify token ONLY with Student Firebase Project.
  // Never verify Student token with Admin Project.

  const studentAdmin = getStudentAdmin();

  const decoded = await studentAdmin
    .auth()
    .verifyIdToken(match[1]);

  return decoded;
}

// ==========================================
// API RESPONSE
// ==========================================

function send(res, status, data) {
  return res.status(status).json(data);
}

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  admin,
  env,
  getAdmin,
  getStudentAdmin,
  cashfreeConfig,
  cashfreeRequest,
  requireUser,
  send
};
