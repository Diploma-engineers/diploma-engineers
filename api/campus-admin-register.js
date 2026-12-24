const admin = require('firebase-admin');

function serviceAccountFromEnv(name, expectedProjectId) {
  const raw = process.env[name];
  if (!raw) throw new Error(`Missing Vercel environment variable: ${name}`);
  let account;
  try { account = JSON.parse(raw); }
  catch (_) { throw new Error(`${name} must contain valid service-account JSON.`); }
  if (account.project_id !== expectedProjectId) {
    throw new Error(`${name} must belong to Firebase project ${expectedProjectId}; received ${account.project_id || 'unknown project'}.`);
  }
  return account;
}

function getFirebasePair() {
  // Gift claim verification is read from the Student/Gifts project.
  const sourceApp = admin.apps.find(a => a.name === 'campus-source') || admin.initializeApp({
    credential: admin.credential.cert(serviceAccountFromEnv('SOURCE_FIREBASE_SERVICE_ACCOUNT_JSON', 'diploma-app-9a378')),
    databaseURL: 'https://diploma-app-9a378-default-rtdb.firebaseio.com'
  }, 'campus-source');
  // Campus Admin Auth users and all panel profile/access records are created ONLY here.
  const adminApp = admin.apps.find(a => a.name === 'campus-admin-panel') || admin.initializeApp({
    credential: admin.credential.cert(serviceAccountFromEnv('ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON', 'diplomaengineers-869df')),
    databaseURL: 'https://diplomaengineers-869df-default-rtdb.firebaseio.com'
  }, 'campus-admin-panel');
  return { sourceAuth: admin.auth(sourceApp), sourceDb: admin.database(sourceApp), panelAuth: admin.auth(adminApp), panelDb: admin.database(adminApp) };
}

module.exports = async (req, res) => {
  // This endpoint uses Firebase ID tokens (Bearer auth), not cookies.
  // Wildcard CORS allows the standalone HTML preview as well as the hosted app.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  try {
    const authHeader = String(req.headers.authorization || '');
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!idToken) return res.status(401).json({ error: 'Student App login required.' });
    const { sourceAuth, sourceDb, panelAuth, panelDb } = getFirebasePair();
    const decoded = await sourceAuth.verifyIdToken(idToken, true);
    const uid = decoded.uid;
    const level = Number(req.body?.level);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (level !== 1) return res.status(400).json({ error: 'Only the Campus Admin reward can create this account.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

    const claimSnap = await sourceDb.ref(`giftClaims/${uid}/${level}`).get();
    if (!claimSnap.exists()) return res.status(403).json({ error: 'Campus Admin claim was not found.' });
    const claim = claimSnap.val() || {};
    const claimName = String(claim.giftName || '').toLowerCase();
    const status = String(claim.status || claim.claimStatus || '').toLowerCase();
    if (!claimName.includes('campus admin') || !['verified', 'approved'].includes(status) || claim.verified === false) {
      return res.status(403).json({ error: 'Your Campus Admin gift claim must be verified by the Admin Panel first.' });
    }

    const details = claim.details || {};
    const name = String(details.fullName || details.name || 'Campus Admin').trim();
    const branch = String(details.branch || '').trim();
    const collegeName = String(details.college || details.collegeName || '').trim();
    const mobile = String(details.mobile || '').trim();
    const now = Date.now();
    let user;
    try {
      user = await panelAuth.createUser({ email, password, displayName: name, emailVerified: false, disabled: false });
    } catch (err) {
      if (err.code === 'auth/email-already-exists') return res.status(409).json({ error: 'यह email Admin Panel में पहले से registered है। उसी email से login करें या दूसरा email इस्तेमाल करें।' });
      throw err;
    }

    const profile = {
      uid: user.uid, email, name, designation: 'CAMPUS ADMIN', role: 'admin',
      branch, collegeName, mobile, campusAdmin: true, campusAdminSourceUid: uid,
      campusAdminGiftLevel: level, campusAdminVerified: true,
      photo: '', profileCreatedAt: now, createdAt: now, profileUpdatedAt: now, updatedAt: now
    };
    try {
      await Promise.all([
        panelDb.ref(`adminProfiles/${user.uid}`).set(profile),
        panelDb.ref(`teamProfiles/${user.uid}`).set({
          uid: user.uid, email, name, designation: 'CAMPUS ADMIN', branch, collegeName, mobile,
          about: 'Verified Campus Admin', profileCreatedAt: now, createdAt: now, updatedAt: now
        }),
        panelDb.ref(`adminAccess/${user.uid}`).set({ email, uid: user.uid, status: 'active', enabled: true, disabled: false, deactivated: false, updatedAt: now })
      ]);
    } catch (writeErr) {
      await panelAuth.deleteUser(user.uid).catch(() => {});
      throw writeErr;
    }
    return res.status(201).json({ success: true, uid: user.uid, email, projectId: 'diplomaengineers-869df', databasePaths: ['adminProfiles/' + user.uid, 'teamProfiles/' + user.uid, 'adminAccess/' + user.uid], message: 'Campus Admin account created successfully in diplomaengineers-869df.' });
  } catch (err) {
    console.error('[campus-admin-register]', err?.code || err?.message || err);
    const code = String(err?.code || '');
    if (code.includes('auth/id-token-expired') || code.includes('auth/argument-error')) return res.status(401).json({ error: 'Student App session expired. Please login again.' });
    if (err.message && err.message.startsWith('Missing Vercel environment variable')) return res.status(503).json({ error: 'Account service is not configured yet. Admin Panel Firebase service setup is required.' });
    return res.status(500).json({ error: 'Account create नहीं हो पाया। Server configuration और Firebase permissions जाँचें।' });
  }
};
