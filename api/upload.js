'use strict';

const { createResumableSession } = require('../lib/drive');
const { verifyStudent } = require('../lib/firebase');

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024;
const ALLOWED_ORIGINS = new Set([
  'https://diplomaengineers.vercel.app',
  'https://diplomaengineers.com',
  'https://www.diplomaengineers.com'
]);

function allowedOrigin(origin) {
  return !origin || ALLOWED_ORIGINS.has(origin) || /^https:\/\/diplomaengineers-[a-z0-9-]+\.vercel\.app$/i.test(origin);
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && allowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function send(res, status, data) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(data);
}

function text(value, max = 160) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

module.exports = async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!allowedOrigin(req.headers.origin)) return send(res, 403, { success: false, message: 'Origin is not allowed.' });
  if (req.method !== 'POST') return send(res, 405, { success: false, message: 'Only POST method is allowed.' });

  try {
    await verifyStudent(req);
    const body = req.body || {};
    const fileName = text(body.fileName, 180);
    const size = Number(body.size);
    const branch = text(body.branch, 120);
    const semester = text(body.semester, 20);
    const subject = text(body.subject || body.title, 160);
    const category = text(body.category, 60);

    if (!fileName || !fileName.toLowerCase().endsWith('.pdf')) {
      return send(res, 400, { success: false, message: 'A valid PDF file name is required.' });
    }
    if (!Number.isSafeInteger(size) || size <= 0 || size > MAX_FILE_SIZE) {
      return send(res, 400, { success: false, message: 'PDF size must be between 1 byte and 5 GB.' });
    }
    if (!branch || !semester || !subject || !category) {
      return send(res, 400, { success: false, message: 'Branch, semester, subject and category are required.' });
    }

    const uploadUrl = await createResumableSession({ fileName, size, branch, semester, subject, category });
    return send(res, 200, { success: true, uploadUrl, chunkSize: 3 * 1024 * 1024, message: 'Google Drive upload session created.' });
  } catch (error) {
    console.error('[Earning upload session]', error.code || '', error.message || error);
    return send(res, error.status || 500, { success: false, code: error.code || 'UPLOAD_SESSION_FAILED', message: error.message || 'Could not create Google Drive upload session.' });
  }
};
