'use strict';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

let oauthClientPromise;

function readOAuthConfig() {
  const clientId = String(process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim();
  const clientSecret = String(process.env.GOOGLE_OAUTH_CLIENT_SECRET || '').trim();
  const refreshToken = String(process.env.GOOGLE_OAUTH_REFRESH_TOKEN || '').trim();

  const missing = [];
  if (!clientId) missing.push('GOOGLE_OAUTH_CLIENT_ID');
  if (!clientSecret) missing.push('GOOGLE_OAUTH_CLIENT_SECRET');
  if (!refreshToken) missing.push('GOOGLE_OAUTH_REFRESH_TOKEN');
  if (missing.length) {
    const error = new Error(`Missing Google Drive OAuth environment variable(s): ${missing.join(', ')}.`);
    error.code = 'DRIVE_OAUTH_CONFIG_MISSING';
    throw error;
  }

  return { clientId, clientSecret, refreshToken };
}

async function getOAuthClient() {
  if (!oauthClientPromise) {
    oauthClientPromise = Promise.resolve().then(() => {
      const { clientId, clientSecret, refreshToken } = readOAuthConfig();
      const { OAuth2Client } = require('google-auth-library');
      const client = new OAuth2Client(clientId, clientSecret);
      client.setCredentials({ refresh_token: refreshToken });
      return client;
    }).catch(error => {
      // Do not keep a rejected promise cached; this also allows a corrected Vercel
      // environment configuration to work after a fresh serverless instance starts.
      oauthClientPromise = null;
      throw error;
    });
  }
  return oauthClientPromise;
}

async function getAccessToken() {
  const client = await getOAuthClient();
  try {
    const result = await client.getAccessToken();
    const token = typeof result === 'string' ? result : result && result.token;
    if (!token) {
      const error = new Error('Google OAuth did not return an access token. Check the refresh token and OAuth credentials.');
      error.code = 'DRIVE_OAUTH_ACCESS_TOKEN_MISSING';
      throw error;
    }
    return token;
  } catch (cause) {
    const detail = String(cause && cause.message || cause || 'Unknown OAuth error');
    const error = new Error(/invalid_client/i.test(detail)
      ? 'Google rejected GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET. They must belong to the same OAuth Web Client that generated the refresh token.'
      : /invalid_grant|expired|revoked/i.test(detail)
        ? 'Google rejected GOOGLE_OAUTH_REFRESH_TOKEN. It may be expired, revoked, or generated with a different OAuth client. Generate a new token using the same Diploma Engineers Web Client.'
        : `Google Drive OAuth token refresh failed: ${detail.slice(0, 500)}`);
    error.code = /invalid_client/i.test(detail)
      ? 'DRIVE_OAUTH_CLIENT_INVALID'
      : /invalid_grant|expired|revoked/i.test(detail)
        ? 'DRIVE_OAUTH_REFRESH_TOKEN_INVALID'
        : 'DRIVE_OAUTH_TOKEN_REFRESH_FAILED';
    throw error;
  }
}

async function driveFetch(url, options = {}) {
  const token = await getAccessToken();
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(url, { ...options, headers });
}

async function readGoogleError(response) {
  const text = await response.text().catch(() => '');
  let message = text;
  try {
    const parsed = JSON.parse(text);
    message = parsed.error && parsed.error.message ? parsed.error.message : text;
  } catch (_) {}
  return `Google Drive API returned HTTP ${response.status}${message ? `: ${message.slice(0, 700)}` : ''}`;
}

function escapeDriveQuery(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function ensureFolder(parentId, folderName) {
  const q = `mimeType='${FOLDER_MIME}' and name='${escapeDriveQuery(folderName)}' and '${escapeDriveQuery(parentId)}' in parents and trashed=false`;
  const params = new URLSearchParams({ q, pageSize: '10', fields: 'files(id,name)', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' });
  const list = await driveFetch(`https://www.googleapis.com/drive/v3/files?${params}`);
  if (!list.ok) throw new Error(await readGoogleError(list));
  const data = await list.json();
  if (data.files && data.files.length) return data.files[0].id;

  const create = await driveFetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id,name', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: folderName, mimeType: FOLDER_MIME, parents: [parentId] })
  });
  if (!create.ok) throw new Error(await readGoogleError(create));
  const folder = await create.json();
  if (!folder.id) throw new Error('Google Drive did not return the created folder ID.');
  return folder.id;
}

function safeFolderName(value, fallback) {
  const cleaned = String(value || '').trim().replace(/[\\/:*?"<>|#%{}~&]/g, '_').replace(/\s+/g, ' ').slice(0, 100);
  return cleaned || fallback;
}

async function getDestinationFolder(meta) {
  const root = process.env.DRIVE_FOLDER_ID;
  if (!root) {
    const e = new Error('Missing DRIVE_FOLDER_ID. Set it to the Google Drive parent folder ID.');
    e.code = 'DRIVE_FOLDER_ID_MISSING';
    throw e;
  }
  if (String(process.env.DRIVE_ORGANIZE_BY_BRANCH || 'true').toLowerCase() === 'false') return root;
  let parent = root;
  const segments = [
    safeFolderName(meta.branch, 'Other Branch'),
    safeFolderName(`Semester ${meta.semester}`, 'Other Semester'),
    safeFolderName(meta.subject, 'Other Subject'),
    safeFolderName(meta.category, 'Other Category')
  ];
  for (const segment of segments) parent = await ensureFolder(parent, segment);
  return parent;
}

function safeFileName(value) {
  let name = String(value || 'earning-upload.pdf').replace(/[\\/:*?"<>|#%{}~]/g, '_').replace(/[\r\n]/g, ' ').trim();
  if (!name.toLowerCase().endsWith('.pdf')) name += '.pdf';
  return name.slice(0, 180);
}

async function createResumableSession(meta) {
  const parentId = await getDestinationFolder(meta);
  const metadata = {
    name: safeFileName(meta.fileName),
    mimeType: 'application/pdf',
    parents: [parentId],
    description: `Diploma Engineers student earning PDF. Branch: ${meta.branch}; Semester: ${meta.semester}; Subject: ${meta.subject}; Category: ${meta.category}`,
    appProperties: {
      source: 'diploma-engineers-earning',
      branch: String(meta.branch).slice(0, 100),
      semester: String(meta.semester).slice(0, 20),
      subject: String(meta.subject).slice(0, 100),
      category: String(meta.category).slice(0, 50)
    }
  };
  const params = new URLSearchParams({ uploadType: 'resumable', fields: 'id,name,mimeType,webViewLink' });
  const response = await driveFetch(`https://www.googleapis.com/upload/drive/v3/files?${params}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': 'application/pdf',
      'X-Upload-Content-Length': String(meta.size)
    },
    body: JSON.stringify(metadata)
  });
  if (!response.ok) throw new Error(await readGoogleError(response));
  const uploadUrl = response.headers.get('location');
  if (!uploadUrl) throw new Error('Google Drive did not return a resumable upload session URL.');
  return uploadUrl;
}

function isValidUploadUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (url.hostname === 'www.googleapis.com' || url.hostname === 'upload.googleapis.com') &&
      url.pathname === '/upload/drive/v3/files' &&
      url.searchParams.get('uploadType') === 'resumable' &&
      !!url.searchParams.get('upload_id');
  } catch (_) { return false; }
}

async function getFileDetails(fileId) {
  const params = new URLSearchParams({ fields: 'id,name,mimeType,webViewLink,size' });
  const response = await driveFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${params}`);
  if (!response.ok) throw new Error(await readGoogleError(response));
  const file = await response.json();
  return {
    fileId: file.id,
    id: file.id,
    fileName: file.name,
    webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    url: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    mimeType: file.mimeType,
    size: Number(file.size || 0)
  };
}

module.exports = {
  createResumableSession,
  isValidUploadUrl,
  getFileDetails,
  driveFetch,
  readGoogleError
};
