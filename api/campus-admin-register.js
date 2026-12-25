'use strict';

const admin = require('firebase-admin');

const ADMIN_DATABASE_URL =
  'https://diplomaengineers-869df-default-rtdb.firebaseio.com';

const STUDENT_DATABASE_URL =
  'https://diploma-app-9a378-default-rtdb.firebaseio.com';

const STUDENT_FIREBASE_API_KEY =
  process.env.STUDENT_FIREBASE_API_KEY ||
  'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ';

const ALLOWED_ORIGINS = new Set([
  'https://diplomaengineers.vercel.app'
]);

function send(res, status, data) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(data);
}

function setCors(req, res) {
  const origin = req.headers.origin;

  if (
    origin &&
    (
      ALLOWED_ORIGINS.has(origin) ||
      /^https:\/\/diplomaengineers-[a-z0-9-]+\.vercel\.app$/i.test(origin)
    )
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader(
    'Access-Control-Allow-Methods',
    'POST, OPTIONS'
  );

  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, Accept'
  );
}

function getAdminApp() {
  if (admin.apps.length) {
    return admin.app();
  }

  const raw =
    process.env.ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    const error = new Error(
      'ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON is missing.'
    );

    error.code = 'ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON_MISSING';
    throw error;
  }

  let serviceAccount;

  try {
    serviceAccount = JSON.parse(raw);
  } catch (e) {
    const error = new Error(
      'Firebase Service Account JSON is invalid.'
    );

    error.code = 'ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON_INVALID';
    throw error;
  }

  if (
    serviceAccount.project_id !==
    'diplomaengineers-869df'
  ) {
    const error = new Error(
      'Wrong Firebase Service Account Project.'
    );

    error.code = 'WRONG_SERVICE_ACCOUNT_PROJECT';
    throw error;
  }

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: ADMIN_DATABASE_URL
  });
}


// Verify Student Login Token
async function verifyStudentToken(token) {

  const url =
    'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' +
    encodeURIComponent(STUDENT_FIREBASE_API_KEY);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      idToken: token
    })
  });

  const result = await response.json();

  if (
    !response.ok ||
    !result.users ||
    !result.users[0]
  ) {
    throw new Error(
      'Student login verification failed.'
    );
  }

  return {
    uid: result.users[0].localId,
    email: String(
      result.users[0].email || ''
    ).toLowerCase()
  };
}


// Verify Campus Admin Gift Claim
async function verifyCampusClaim(uid, token) {

  const url =
    STUDENT_DATABASE_URL +
    '/giftClaims/' +
    encodeURIComponent(uid) +
    '/1.json?auth=' +
    encodeURIComponent(token);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      'Unable to read Campus Admin Gift Claim.'
    );
  }

  const claim = await response.json();

  const status = String(
    claim?.status ||
    claim?.claimStatus ||
    ''
  ).toLowerCase();

  const giftName = String(
    claim?.giftName || ''
  );

  if (
    !claim ||
    !/campus\s*admin/i.test(giftName) ||
    !['verified', 'approved'].includes(status)
  ) {
    const error = new Error(
      'Campus Admin Gift Claim is not verified.'
    );

    error.code = 'CAMPUS_ADMIN_CLAIM_NOT_VERIFIED';
    throw error;
  }

  return claim;
}


// MAIN API
module.exports = async function handler(req, res) {

  setCors(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return send(res, 405, {
      success: false,
      error: 'Only POST method is allowed.'
    });
  }

  let createdUser = null;

  try {

    // Get Student Token
    const authHeader = String(
      req.headers.authorization || ''
    );

    const match = authHeader.match(
      /^Bearer\s+(.+)$/i
    );

    const token = match ? match[1].trim() : '';

    if (!token) {
      return send(res, 401, {
        success: false,
        error: 'Student login token missing.'
      });
    }

    const body = req.body || {};

    const level = Number(body.level);

    const email = String(
      body.email || ''
    ).trim().toLowerCase();

    const password = String(
      body.password || ''
    );

    if (level !== 1) {
      return send(res, 400, {
        success: false,
        error: 'Invalid Campus Admin Gift Level.'
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return send(res, 400, {
        success: false,
        error: 'Enter a valid email address.'
      });
    }

    if (
      password.length < 8 ||
      password.length > 128
    ) {
      return send(res, 400, {
        success: false,
        error: 'Password must be 8 to 128 characters.'
      });
    }

    // Verify Student
    const student = await verifyStudentToken(token);

    // Verify Gift Claim
    const claim = await verifyCampusClaim(
      student.uid,
      token
    );

    // Connect Admin Firebase
    const app = getAdminApp();

    const auth = admin.auth(app);

    const database = admin.database(app);

    // Check Existing Account
    try {

      await auth.getUserByEmail(email);

      return send(res, 409, {
        success: false,
        error: 'This email already exists. Please login.'
      });

    } catch (error) {

      if (error.code !== 'auth/user-not-found') {
        throw error;
      }

    }

    // Create Firebase Authentication Account
    createdUser = await auth.createUser({

      email: email,

      password: password,

      emailVerified: false,

      disabled: false,

      displayName: String(
        claim.details?.fullName ||
        claim.details?.name ||
        'Campus Admin'
      ).slice(0, 80)

    });

    const emailKey = encodeURIComponent(email).replace(/\./g, ",");

    const adminData = {

      uid: createdUser.uid,

      studentUid: student.uid,

      email: email,

      name: String(
        claim.details?.fullName ||
        claim.details?.name ||
        'Campus Admin'
      ),

      college: String(
        claim.details?.college ||
        claim.details?.collegeName ||
        ''
      ),

      branch: String(
        claim.details?.branch || ''
      ),

      mobile: String(
        claim.details?.mobile || ''
      ),

      role: 'campusAdmin',

      adminType: 'campusAdmin',

      enabled: true,

      status: 'active',

      giftLevel: 1,

      giftName: 'Campus Admin',

      source: 'verifiedCampusAdminGiftClaim',

      createdAt: admin.database.ServerValue.TIMESTAMP,

      updatedAt: admin.database.ServerValue.TIMESTAMP

    };


    // Save Admin Access
    await database.ref(
      'adminAccess/' + emailKey
    ).set(adminData);


    // Save Campus Admin Profile
    await database.ref(
      'campusAdmins/' + createdUser.uid
    ).set(adminData);


    return send(res, 201, {

      success: true,

      ok: true,

      message: 'Campus Admin Account Created Successfully.',

      email: email,

      uid: createdUser.uid,

      role: 'campusAdmin'

    });


  } catch (error) {

    console.error(
      '[Campus Admin Registration]',
      error.code,
      error.message
    );

    // Rollback incomplete account creation
    if (createdUser?.uid) {

      try {

        const app = admin.app();

        await admin.auth(app).deleteUser(
          createdUser.uid
        );

      } catch (rollbackError) {

        console.error(
          'Rollback Error:',
          rollbackError.message
        );

      }

    }

    const code = error.code || 'REGISTRATION_FAILED';

    let status = 500;

    if (
      code === 'CAMPUS_ADMIN_CLAIM_NOT_VERIFIED'
    ) {
      status = 403;
    }

    if (
      code === 'INVALID_STUDENT_TOKEN'
    ) {
      status = 401;
    }

    if (
      code === 'auth/email-already-exists'
    ) {
      status = 409;
    }

    return send(res, status, {

      success: false,

      ok: false,

      code: code,

      error: error.message ||
        'Campus Admin Account Creation Failed.'

    });

  }

};
