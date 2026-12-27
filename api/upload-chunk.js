'use strict';

const { isValidUploadUrl, getFileDetails, readGoogleError, driveFetch } = require('../lib/drive');
const { verifyStudent } = require('../lib/firebase');

const MAX_CHUNK_SIZE = 8 * 1024 * 1024;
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
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, X-Upload-Url, X-Upload-Start, X-Upload-End, X-Upload-Total');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function send(res, status, data) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(data);
}

function readChunk(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Chunk is larger than the allowed 8 MB limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!allowedOrigin(req.headers.origin)) return send(res, 403, { success: false, message: 'Origin is not allowed.' });
  if (req.method !== 'PUT') return send(res, 405, { success: false, message: 'Only PUT method is allowed.' });

  try {
    await verifyStudent(req);
    const uploadUrl = String(req.headers['x-upload-url'] || '');
    const start = Number(req.headers['x-upload-start']);
    const end = Number(req.headers['x-upload-end']);
    const total = Number(req.headers['x-upload-total']);

    if (!isValidUploadUrl(uploadUrl)) return send(res, 400, { success: false, message: 'Invalid or expired Google Drive upload session URL.' });
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || !Number.isSafeInteger(total) || start < 0 || end < start || total <= end) {
      return send(res, 400, { success: false, message: 'Invalid upload byte range headers.' });
    }
    const expectedLength = end - start + 1;
    if (expectedLength > MAX_CHUNK_SIZE) return send(res, 413, { success: false, message: 'Chunk exceeds the 8 MB limit.' });

    const chunk = await readChunk(req, MAX_CHUNK_SIZE);
    if (chunk.length !== expectedLength) {
      return send(res, 400, { success: false, message: `Chunk length mismatch. Expected ${expectedLength} bytes, received ${chunk.length}.` });
    }

    // Proxy each authenticated chunk through the server; Google credentials never reach the browser.
    const response = await driveFetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(chunk.length),
        'Content-Range': `bytes ${start}-${end}/${total}`
      },
      body: chunk
    });

    if (response.status === 308) {
      const range = response.headers.get('range') || '';
      return send(res, 200, { success: true, completed: false, range, received: end + 1, total });
    }

    if (response.status === 200 || response.status === 201) {
      let driveResult = {};
      try { driveResult = await response.json(); } catch (_) {}
      const fileId = driveResult.id;
      if (!fileId) return send(res, 502, { success: false, message: 'Google Drive completed the upload but did not return a file ID.' });
      const details = await getFileDetails(fileId);
      return send(res, 200, { success: true, completed: true, ...details });
    }

    const message = await readGoogleError(response);
    const status = response.status >= 400 && response.status < 500 ? 502 : 502;
    return send(res, status, { success: false, message });
  } catch (error) {
    console.error('[Earning upload chunk]', error.code || '', error.message || error);
    return send(res, error.status || 500, { success: false, code: error.code || 'UPLOAD_CHUNK_FAILED', message: error.message || 'Google Drive chunk upload failed.' });
  }
};

module.exports.config = { api: { bodyParser: false } };
