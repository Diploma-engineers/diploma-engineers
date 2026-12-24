
const admin = require('firebase-admin');

const SOURCE_PROJECT_ID = 'diploma-app-9a378';
const SOURCE_DATABASE_URL =
  'https://diploma-app-9a378-default-rtdb.firebaseio.com';

const SOURCE_WEB_API_KEY =
  'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ';

const TARGET_PROJECT_ID = 'diplomaengineers-869df';
const TARGET_DATABASE_URL =
  'https://diplomaengineers-869df-default-rtdb.firebaseio.com';

const SERVICE_ACCOUNT_ENV =
  'ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON';

// --------------------------------------------------
// SERVICE ACCOUNT VALIDATION
// --------------------------------------------------

function readServiceAccount() {
  const raw = process.env[SERVICE_ACCOUNT_ENV];

  if (!raw) {
    throw new Error('MISSING_ADMIN_SERVICE_ACCOUNT');
  }

  let serviceAccount;

  try {
    const value = String(raw).trim();

    serviceAccount = JSON.parse(
      value.startsWith('base64:')
        ? Buffer.from(value.slice(7), 'base64').toString('utf8')
        : value
    );
  } catch {
    throw new Error('INVALID_ADMIN_SERVICE_ACCOUNT_JSON');
  }

  if (serviceAccount.project_id !== TARGET_PROJECT_ID) {
    throw new Error('WRONG_ADMIN_SERVICE_ACCOUNT_PROJECT');
  }

  if (
    !serviceAccount.client_email ||
    !serviceAccount.private_key ||
    !String(serviceAccount.private_key).includes('PRIVATE KEY')
  ) {
    throw new Error('INCOMPLETE_ADMIN_SERVICE_ACCOUNT_JSON');
  }

  serviceAccount.private_key =
    serviceAccount.private_key.replace(/\\n/g, '\n');

  return serviceAccount;
}

// --------------------------------------------------
// TARGET FIREBASE ADMIN APP
// --------------------------------------------------

function getTargetApp() {
  const existing = admin.apps.find(
    app => app.name === 'campus-admin-panel'
  );

  if (existing) return existing;

  const serviceAccount = readServiceAccount();

  return admin.initializeApp(
    {
      credential: admin.credential.cert(serviceAccount),
      databaseURL: TARGET_DATABASE_URL
    },
    'campus-admin-panel'
  );
}

// --------------------------------------------------
// SAFE GET CONFIGURATION DIAGNOSTIC
// Does not reveal credentials or private keys.
// --------------------------------------------------

function diagnostic(res) {
  try {
    const serviceAccount = readServiceAccount();

    return res.status(200).json({
      configured: true,
      projectId: serviceAccount.project_id,
      code: 'READY',
      message: 'Admin Firebase Service Account configuration is valid.'
    });
  } catch (error) {
    const code = error.message;

    return res.status(200).json({
      configured: false,
      code,
      message:
        code === 'MISSING_ADMIN_SERVICE_ACCOUNT'
          ? 'Vercel environment variable is missing.'
          : code === 'WRONG_ADMIN_SERVICE_ACCOUNT_PROJECT'
          ? 'Service Account belongs to another Firebase project.'
          : code === 'INCOMPLETE_ADMIN_SERVICE_ACCOUNT_JSON'
          ? 'Service Account JSON is incomplete.'
          : 'Service Account JSON is invalid.'
    });
  }
}

// --------------------------------------------------
// VERIFY STUDENT LOGIN TOKEN
// --------------------------------------------------

async function verifyStudentToken(idToken) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${SOURCE_WEB_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ idToken })
    }
  );

  const data = await response.json().catch(() => ({}));

  if (
    !response.ok ||
    !Array.isArray(data.users) ||
    !data.users[0]?.localId
  ) {
    const error = new Error('INVALID_STUDENT_TOKEN');
    error.statusCode = 401;
    throw error;
  }

  return data.users[0];
}

// --------------------------------------------------
// READ STUDENT'S OWN VERIFIED CAMPUS ADMIN CLAIM
// --------------------------------------------------

async function readOwnCampusClaim(uid, idToken) {
  const url =
    `${SOURCE_DATABASE_URL}/giftClaims/` +
    `${encodeURIComponent(uid)}/1.json?auth=${encodeURIComponent(idToken)}`;

  const response = await fetch(url, {
    headers: {
      'Cache-Control': 'no-store'
    }
  });

  if (!response.ok) {
    const error = new Error(
      response.status === 401 || response.status === 403
        ? 'STUDENT_CANNOT_READ_OWN_CLAIM'
        : 'SOURCE_DATABASE_READ_FAILED'
    );

    error.statusCode = response.status;
    throw error;
  }

  return response.json();
}

// --------------------------------------------------
// MAIN API HANDLER
// --------------------------------------------------

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, OPTIONS'
  );

  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );

  res.setHeader('Cache-Control', 'no-store');

  // Browser preflight
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // GET diagnostic
  if (req.method === 'GET') {
    return diagnostic(res);
  }

  // POST only for account creation
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed.'
    });
  }

  let createdUid = null;
  let targetAuth = null;

  try {
    // Student authorization
    const authHeader = String(
      req.headers.authorization || ''
    );

    const idToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : '';

    if (!idToken) {
      return res.status(401).json({
        error: 'Student App में पहले login करें।'
      });
    }

    // Verify student
    const student = await verifyStudentToken(idToken);
    const uid = student.localId;

    // Validate submitted fields
    const level = Number(req.body?.level);

    const email = String(
      req.body?.email || ''
    ).trim().toLowerCase();

    const password = String(
      req.body?.password || ''
    );

    if (level !== 1) {
      return res.status(400).json({
        error: 'केवल Campus Admin reward से account बनाया जा सकता है।'
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        error: 'सही Gmail/email address दर्ज करें।'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: 'Password कम से कम 8 characters का होना चाहिए।'
      });
    }

    // Verify reward claim
    const claim = await readOwnCampusClaim(uid, idToken);

    if (!claim) {
      return res.status(403).json({
        error: 'Campus Admin gift claim नहीं मिला।'
      });
    }

    const giftName = String(
      claim.giftName || ''
    ).toLowerCase();

    const status = String(
      claim.status || claim.claimStatus || ''
    ).toLowerCase();

    if (
      !giftName.includes('campus admin') ||
      !['verified', 'approved'].includes(status) ||
      claim.verified === false
    ) {
      return res.status(403).json({
        error: 'Admin Panel account केवल verified Campus Admin gift पर बनेगा।'
      });
    }

    // Initialize target Firebase
    const targetApp = getTargetApp();

    targetAuth = admin.auth(targetApp);

    const targetDb = admin.database(targetApp);

    const details = claim.details || {};

    const name = String(
      details.fullName ||
      details.name ||
      claim.studentName ||
      student.displayName ||
      'Campus Admin'
    ).trim();

    const branch = String(
      details.branch || ''
    ).trim();

    const collegeName = String(
      details.college ||
      details.collegeName ||
      ''
    ).trim();

    const mobile = String(
      details.mobile || ''
    ).trim();

    const now = Date.now();

    // Create Admin Auth Account
    let user;

    try {
      user = await targetAuth.createUser({
        email,
        password,
        displayName: name,
        emailVerified: false,
        disabled: false
      });
    } catch (err) {
      if (err.code === 'auth/email-already-exists') {
        return res.status(409).json({
          error: 'यह Gmail Admin Panel में पहले से registered है। उसी email से login करें।'
        });
      }

      throw err;
    }

    createdUid = user.uid;

    // Admin profile
    const profile = {
      uid: user.uid,
      email,
      name,
      designation: 'CAMPUS ADMIN',
      role: 'admin',
      branch,
      collegeName,
      mobile,
      campusAdmin: true,
      campusAdminSourceUid: uid,
      campusAdminGiftLevel: 1,
      campusAdminVerified: true,
      photo: '',
      profileCreatedAt: now,
      createdAt: now,
      profileUpdatedAt: now,
      updatedAt: now
    };

    // Save all three records
    try {
      await Promise.all([
        targetDb.ref(`adminProfiles/${user.uid}`).set(profile),

        targetDb.ref(`teamProfiles/${user.uid}`).set({
          uid: user.uid,
          email,
          name,
          designation: 'CAMPUS ADMIN',
          branch,
          collegeName,
          mobile,
          about: 'Verified Campus Admin',
          profileCreatedAt: now,
          createdAt: now,
          updatedAt: now
        }),

        targetDb.ref(`adminAccess/${user.uid}`).set({
          email,
          uid: user.uid,
          status: 'active',
          enabled: true,
          disabled: false,
          deactivated: false,
          updatedAt: now
        })
      ]);
    } catch (writeError) {
      await targetAuth.deleteUser(user.uid).catch(() => {});
      createdUid = null;
      throw writeError;
    }

    return res.status(201).json({
      success: true,
      uid: user.uid,
      email,
      projectId: TARGET_PROJECT_ID,
      access: 'active',
      message:
        'Verified Campus Admin account created and Admin Panel access activated.'
    });

  } catch (err) {
    console.error(
      '[campus-admin-register]',
      err?.message || err
    );

    if (createdUid && targetAuth) {
      await targetAuth.deleteUser(createdUid).catch(() => {});
    }

    if (err.message === 'MISSING_ADMIN_SERVICE_ACCOUNT') {
      return res.status(503).json({
        error: 'Admin Panel Firebase service setup missing: ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON.'
      });
    }

    if (err.message === 'INVALID_ADMIN_SERVICE_ACCOUNT_JSON') {
      return res.status(503).json({
        error: 'Admin Panel Service Account JSON invalid है।'
      });
    }

    if (err.message === 'WRONG_ADMIN_SERVICE_ACCOUNT_PROJECT') {
      return res.status(503).json({
        error: `Service Account ${TARGET_PROJECT_ID} project की होनी चाहिए।`
      });
    }

    if (err.message === 'INCOMPLETE_ADMIN_SERVICE_ACCOUNT_JSON') {
      return res.status(503).json({
        error: 'Service Account JSON में आवश्यक credentials नहीं हैं।'
      });
    }

    if (err.message === 'INVALID_STUDENT_TOKEN') {
      return res.status(401).json({
        error: 'Student App session expire हो गया। दोबारा login करें।'
      });
    }

    if (err.message === 'STUDENT_CANNOT_READ_OWN_CLAIM') {
      return res.status(403).json({
        error: 'Student Firebase Rules में user को अपना giftClaims record read करने की अनुमति नहीं है।'
      });
    }

    if (err.code === 'auth/email-already-exists') {
      return res.status(409).json({
        error: 'यह email पहले से registered है।'
      });
    }

    return res.status(500).json({
      error: 'Account create नहीं हो पाया। Admin Firebase configuration और database permissions जाँचें।'
    });
  }
};
