'use strict';
const admin = require('firebase-admin');
function parseEnv(name, projectId) {
  const raw = process.env[name];
  if (!raw) { const e = new Error(`${name} is missing in Vercel Environment Variables.`); e.code = `${name}_MISSING`; throw e; }
  let value;
  try { value = JSON.parse(raw); } catch (_) { const e = new Error(`${name} must contain valid service-account JSON.`); e.code = `${name}_INVALID`; throw e; }
  if (projectId && value.project_id !== projectId) { const e = new Error(`${name} belongs to the wrong Firebase project.`); e.code = 'WRONG_FIREBASE_PROJECT'; throw e; }
  return value;
}
function appFor(name, envName, projectId, databaseURL) {
  const existing = admin.apps.find(a => a.name === name);
  if (existing) return existing;
  return admin.initializeApp({ credential: admin.credential.cert(parseEnv(envName, projectId)), databaseURL }, name);
}
function studentApp() { return appFor('de-student-admin', 'STUDENT_FIREBASE_SERVICE_ACCOUNT_JSON', 'diploma-app-9a378', 'https://diploma-app-9a378-default-rtdb.firebaseio.com'); }
function catalogApp() { return appFor('de-catalog-admin', 'ADMIN_FIREBASE_SERVICE_ACCOUNT_JSON', 'diplomaengineers-869df', 'https://diplomaengineers-869df-default-rtdb.firebaseio.com'); }
async function verifyStudent(req) {
  const h = String(req.headers.authorization || '');
  const m = h.match(/^Bearer\s+(.+)$/i);
  if (!m) { const e = new Error('Student login token missing. Please sign in again.'); e.status = 401; throw e; }
  try { return await admin.auth(studentApp()).verifyIdToken(m[1].trim(), true); }
  catch (_) { const e = new Error('Student login token is invalid or expired. Please sign in again.'); e.status = 401; e.code = 'INVALID_STUDENT_TOKEN'; throw e; }
}
module.exports = { admin, studentApp, catalogApp, verifyStudent };
