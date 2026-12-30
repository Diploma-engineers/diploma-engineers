'use strict';

// Google Drive OAuth 2.0 (Personal Gmail) authentication.
// Keeps the same exported functions so api/upload.js and api/upload-chunk.js
// do not need to change.

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

let cachedAccessToken = '';
let accessTokenExpiresAt = 0;
let tokenPromise = null;

function getOAuthConfig() {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;

  const missing = [];
  if (!clientId) missing.push('GOOGLE_OAUTH_CLIENT_ID');
  if (!clientSecret) missing.push('GOOGLE_OAUTH_CLIENT_SECRET');
  if (!refreshToken) missing.push('GOOGLE_OAUTH_REFRESH_TOKEN');

  if (missing.length) {
    const error = new Error(
      `Missing Google OAuth environment variable(s): ${missing.join(', ')}.`
    );
    error.code = 'DRIVE_OAUTH_CONFIG_MISSING';
    throw error;
  }

  return { clientId, clientSecret, refreshToken };
}

async function getAccessToken(forceRefresh = false) {
  if (
    !forceRefresh &&
    cachedAccessToken &&
    Date.now() < accessTokenExpiresAt - 60000
  ) {
    return cachedAccessToken;
  }

  if (tokenPromise) return tokenPromise;

  tokenPromise = (async () => {
    const { clientId, clientSecret, refreshToken } = getOAuthConfig();

    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    });

    let response;

    try {
      response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body
      });
    } catch (cause) {
      const error = new Error(
        'Could not connect to Google OAuth token service.'
      );
      error.code = 'DRIVE_OAUTH_NETWORK_ERROR';
      error.cause = cause;
      throw error;
    }

    let data = {};

    try {
      data = await response.json();
    } catch (_) {}

    if (!response.ok || !data.access_token) {
      const detail =
        data.error_description ||
        data.error ||
        `HTTP ${response.status}`;

      const error = new Error(
        `Google OAuth token refresh failed: ${String(detail).slice(0, 400)}`
      );

      error.code =
        data.error === 'invalid_grant'
          ? 'DRIVE_REFRESH_TOKEN_INVALID'
          : 'DRIVE_OAUTH_TOKEN_FAILED';

      throw error;
    }

    cachedAccessToken = data.access_token;

    accessTokenExpiresAt =
      Date.now() +
      Math.max(60, Number(data.expires_in) || 3600) * 1000;

    return cachedAccessToken;
  })();

  try {
    return await tokenPromise;
  } finally {
    tokenPromise = null;
  }
}

async function driveFetch(url, options = {}) {
  const send = async token => {
    const headers = new Headers(options.headers || {});

    headers.set('Authorization', `Bearer ${token}`);

    return fetch(url, {
      ...options,
      headers
    });
  };

  let response = await send(await getAccessToken());

  if (response.status === 401) {
    cachedAccessToken = '';
    accessTokenExpiresAt = 0;

    response = await send(await getAccessToken(true));
  }

  return response;
}

async function readGoogleError(response) {
  const text = await response.text().catch(() => '');

  let message = text;

  try {
    const parsed = JSON.parse(text);

    message =
      parsed.error && parsed.error.message
        ? parsed.error.message
        : text;
  } catch (_) {}

  return `Google Drive API returned HTTP ${response.status}${
    message ? `: ${message.slice(0, 700)}` : ''
  }`;
}

function escapeDriveQuery(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

async function ensureFolder(parentId, folderName) {
  const q =
    `mimeType='${FOLDER_MIME}' and ` +
    `name='${escapeDriveQuery(folderName)}' and ` +
    `'${escapeDriveQuery(parentId)}' in parents and trashed=false`;

  const params = new URLSearchParams({
    q,
    pageSize: '10',
    fields: 'files(id,name)',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true'
  });

  const list = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?${params}`
  );

  if (!list.ok) {
    throw new Error(await readGoogleError(list));
  }

  const data = await list.json();

  if (data.files && data.files.length) {
    return data.files[0].id;
  }

  const create = await driveFetch(
    'https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id,name',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: FOLDER_MIME,
        parents: [parentId]
      })
    }
  );

  if (!create.ok) {
    throw new Error(await readGoogleError(create));
  }

  const folder = await create.json();

  if (!folder.id) {
    throw new Error(
      'Google Drive did not return the created folder ID.'
    );
  }

  return folder.id;
}

function safeFolderName(value, fallback) {
  const cleaned = String(value || '')
    .trim()
    .replace(/[\\/:*?"<>|#%{}~&]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 100);

  return cleaned || fallback;
}

async function getDestinationFolder(meta) {
  const root = process.env.DRIVE_FOLDER_ID;

  if (!root) {
    const e = new Error(
      'Missing DRIVE_FOLDER_ID. Set it to the Google Drive parent folder ID.'
    );

    e.code = 'DRIVE_FOLDER_ID_MISSING';

    throw e;
  }

  if (
    String(process.env.DRIVE_ORGANIZE_BY_BRANCH || 'true')
      .toLowerCase() === 'false'
  ) {
    return root;
  }

  let parent = root;

  const segments = [
    safeFolderName(meta.branch, 'Other Branch'),
    safeFolderName(
      `Semester ${meta.semester}`,
      'Other Semester'
    ),
    safeFolderName(meta.subject, 'Other Subject'),
    safeFolderName(meta.category, 'Other Category')
  ];

  for (const segment of segments) {
    parent = await ensureFolder(parent, segment);
  }

  return parent;
}

function safeFileName(value) {
  let name = String(value || 'earning-upload.pdf')
    .replace(/[\\/:*?"<>|#%{}~]/g, '_')
    .replace(/[\r\n]/g, ' ')
    .trim();

  if (!name.toLowerCase().endsWith('.pdf')) {
    name += '.pdf';
  }

  return name.slice(0, 180);
}

async function createResumableSession(meta) {
  const parentId = await getDestinationFolder(meta);

  const metadata = {
    name: safeFileName(meta.fileName),
    mimeType: 'application/pdf',
    parents: [parentId],

    description:
      `Diploma Engineers student earning PDF. ` +
      `Branch: ${meta.branch}; ` +
      `Semester: ${meta.semester}; ` +
      `Subject: ${meta.subject}; ` +
      `Category: ${meta.category}`,

    appProperties: {
      source: 'diploma-engineers-earning',
      branch: String(meta.branch).slice(0, 100),
      semester: String(meta.semester).slice(0, 20),
      subject: String(meta.subject).slice(0, 100),
      category: String(meta.category).slice(0, 50)
    }
  };

  const params = new URLSearchParams({
    uploadType: 'resumable',
    fields: 'id,name,mimeType,webViewLink'
  });

  const response = await driveFetch(
    `https://www.googleapis.com/upload/drive/v3/files?${params}`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': 'application/pdf',
        'X-Upload-Content-Length': String(meta.size)
      },

      body: JSON.stringify(metadata)
    }
  );

  if (!response.ok) {
    throw new Error(await readGoogleError(response));
  }

  const uploadUrl = response.headers.get('location');

  if (!uploadUrl) {
    throw new Error(
      'Google Drive did not return a resumable upload session URL.'
    );
  }

  return uploadUrl;
}

function isValidUploadUrl(value) {
  try {
    const url = new URL(value);

    return (
      url.protocol === 'https:' &&
      (
        url.hostname === 'www.googleapis.com' ||
        url.hostname === 'upload.googleapis.com'
      ) &&
      url.pathname === '/upload/drive/v3/files' &&
      url.searchParams.get('uploadType') === 'resumable' &&
      !!url.searchParams.get('upload_id')
    );
  } catch (_) {
    return false;
  }
}

async function getFileDetails(fileId) {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType,webViewLink,size'
  });

  const response = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${params}`
  );

  if (!response.ok) {
    throw new Error(await readGoogleError(response));
  }

  const file = await response.json();

  return {
    fileId: file.id,
    id: file.id,
    fileName: file.name,

    webViewLink:
      file.webViewLink ||
      `https://drive.google.com/file/d/${file.id}/view`,

    url:
      file.webViewLink ||
      `https://drive.google.com/file/d/${file.id}/view`,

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
