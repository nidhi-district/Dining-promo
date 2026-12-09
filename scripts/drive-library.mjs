import { Buffer } from 'node:buffer';
import console from 'node:console';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import process from 'node:process';
import { URL, pathToFileURL } from 'node:url';
import { OAuth2Client } from 'google-auth-library';

const googleDrive = 'https://www.googleapis.com/drive/v3/files';
const googleUpload = 'https://www.googleapis.com/upload/drive/v3/files';
const driveScope = 'https://www.googleapis.com/auth/drive';
const folders = { rail: 'Bank Rail', crystal: 'Crystal' };
const rootFolder = '1trOXW2qliiGD-2O1qLyNQCi__oDUy_s_';
const pngMagic = Buffer.from('89504e470d0a1a0a', 'hex');
const loginLifetime = 5 * 60 * 1000;
const maxPngBytes = 1024 * 1024;
const maxUploadBody = 1024 * 1024;
const idPattern = /^[A-Za-z0-9_-]{10,150}$/;
const opaque = () => randomBytes(32).toString('base64url');
const hash = value => createHash('sha256').update(value).digest('hex');
const sameSecret = (a, b) => timingSafeEqual(Buffer.from(hash(a), 'hex'), Buffer.from(hash(b), 'hex'));

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function reply(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function browserMessage(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}

function bearer(request) {
  return request.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1] ?? '';
}

function cleanup(store) {
  const now = Date.now();
  for (const [key, row] of store) if (row.expires <= now) store.delete(key);
}

function driveUrl(endpoint, params = {}) {
  const url = new URL(endpoint);
  url.searchParams.set('supportsAllDrives', 'true');
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url;
}

async function driveRequest(fetchDrive, session, url, options = {}) {
  const response = await fetchDrive(url, {
    ...options,
    headers: { ...options.headers, Authorization: 'Bearer ' + session.accessToken },
    signal: globalThis.AbortSignal.timeout(15000),
  });
  if (response.status === 401) throw new RequestError(401, 'Your Google session expired. Sign in again.');
  if (response.status === 403) throw new RequestError(403, 'Your Google account does not have permission for this Drive action.');
  if (response.status === 404) throw new RequestError(404, 'The Drive folder or logo could not be found.');
  if (!response.ok) throw new RequestError(502, 'Google Drive could not complete the request.');
  return response;
}

async function listFiles(fetchDrive, session, query, fields) {
  const files = [];
  let pageToken;
  do {
    const params = { q: query, includeItemsFromAllDrives: 'true', pageSize: '100', fields: 'nextPageToken,files(' + fields + ')' };
    if (pageToken) params.pageToken = pageToken;
    const response = await driveRequest(fetchDrive, session, driveUrl(googleDrive, params));
    const data = await response.json();
    files.push(...(data.files || []));
    pageToken = data.nextPageToken;
  } while (pageToken);
  return files;
}

async function findFolders(fetchDrive, session, folderId) {
  const matches = await listFiles(fetchDrive, session,
    `'${folderId}' in parents and trashed = false and mimeType = 'application/vnd.google-apps.folder'`,
    'id,name,capabilities(canAddChildren)');
  return Object.fromEntries(Object.entries(folders).map(([format, name]) => {
    const candidates = matches.filter(folder => folder.name === name && idPattern.test(folder.id));
    if (candidates.length !== 1) throw new RequestError(409, 'The Drive library needs exactly one folder named ' + name + '.');
    return [format, candidates[0]];
  }));
}

function pngDimensions(bytes, maxSize) {
  if (bytes.length < 45 || !bytes.subarray(0, 8).equals(pngMagic) || bytes.toString('ascii', 12, 16) !== 'IHDR') return null;
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  return width > 0 && height > 0 && width <= maxSize && height <= maxSize ? { width, height } : null;
}

async function readUpload(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > maxUploadBody) {
      request.resume();
      throw new RequestError(413, 'This logo is too large.');
    }
    chunks.push(chunk);
  }
  let data;
  try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new RequestError(400, 'Invalid logo upload.'); }
  const name = typeof data?.name === 'string' ? data.name.trim() : '';
  const bytes = typeof data?.png === 'string' ? Buffer.from(data.png, 'base64') : Buffer.alloc(0);
  if (!name || name.length > 180 || name.includes('/') || [...name].some(character => character < ' ') ||
    !Object.hasOwn(folders, data.format) || !pngDimensions(bytes, 256)) {
    throw new RequestError(400, 'Choose a valid logo and card layout.');
  }
  return { name, bytes, format: data.format };
}

async function createLogo(fetchDrive, session, parent, upload) {
  const boundary = 'dining_' + opaque();
  const metadata = { name: upload.name.replace(/\.png$/i, '') + '.png', parents: [parent], mimeType: 'image/png' };
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: image/png\r\n\r\n`),
    upload.bytes, Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const response = await driveRequest(fetchDrive, session, driveUrl(googleUpload, { uploadType: 'multipart', fields: 'id' }), {
    method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + boundary }, body,
  });
  return response.json();
}

export function createDriveLibrary({ origin, clientId, clientSecret, folderId = rootFolder, fetchDrive = globalThis.fetch, oauth }) {
  if (!idPattern.test(folderId)) throw new Error('Invalid Google Drive folder ID.');
  const publicUrl = new URL(origin);
  const secure = publicUrl.protocol === 'https:';
  if ((!secure && publicUrl.origin !== 'http://localhost:8787') || publicUrl.origin !== origin) {
    throw new Error('Use an HTTPS origin, or http://localhost:8787 for development.');
  }
  if (!clientId || !clientSecret) throw new Error('Configure the internal Google OAuth app before starting the Drive library.');
  const callback = origin + '/auth/callback';
  const google = oauth ?? new OAuth2Client(clientId, clientSecret, callback);
  const pending = new Map();
  const states = new Map();
  const sessions = new Map();
  const images = new Map();
  const cookieName = secure ? '__Host-dining-google' : 'dining-google';
  const cookie = state => `${cookieName}=${state}; HttpOnly; SameSite=Lax; Path=/${secure ? '; Secure' : ''}; Max-Age=${state ? 300 : 0}`;

  async function loadImage(session, file, format) {
    const version = file.md5Checksum || file.modifiedTime;
    const cacheKey = file.id + ':' + version;
    let png = images.get(cacheKey);
    if (!png) {
      try {
        const response = await driveRequest(fetchDrive, session, driveUrl(googleDrive + '/' + file.id, { alt: 'media' }));
        const bytes = Buffer.from(await response.arrayBuffer());
        const dimensions = bytes.length <= maxPngBytes && pngDimensions(bytes, 4096);
        if (!dimensions) return null;
        png = { ...dimensions, png: bytes.toString('base64') };
        if (version) {
          if (images.size >= 256) images.delete(images.keys().next().value);
          images.set(cacheKey, png);
        }
      } catch (error) {
        if (error.status === 403 || error.status === 404) return null;
        throw error;
      }
    }
    return {
      id: file.id, name: file.name.replace(/\.png$/i, ''), format, version,
      canDelete: file.capabilities?.canTrash === true, ...png,
    };
  }

  return createServer(async (request, response) => {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    if (request.method === 'OPTIONS') { response.writeHead(204).end(); return; }
    const url = new URL(request.url || '/', origin);
    const route = request.method + ' ' + url.pathname;
    cleanup(sessions); cleanup(pending); cleanup(states);
    try {
      if (route === 'GET /health') { reply(response, 200, { ok: true }); return; }
      if (route === 'POST /auth/start') {
        if (pending.size >= 256) throw new RequestError(429, 'Too many sign-ins in progress. Try again shortly.');
        const state = opaque(), ticket = opaque(), verifier = opaque(), nonce = opaque();
        const flow = { state, ticket: hash(ticket), verifier, nonce, expires: Date.now() + loginLifetime };
        pending.set(flow.ticket, flow);
        states.set(state, flow);
        reply(response, 201, { url: origin + '/auth/browser?state=' + state, ticket });
        return;
      }
      if (route === 'GET /auth/browser') {
        const state = url.searchParams.get('state') || '';
        const flow = states.get(state);
        if (!flow) { browserMessage(response, 400, 'This sign-in expired. Start again in Dining Promo.'); return; }
        const login = new URL(google.generateAuthUrl({
          scope: ['openid', 'email', driveScope], hd: 'zomato.com', state,
          code_challenge: createHash('sha256').update(flow.verifier).digest('base64url'),
          code_challenge_method: 'S256',
        }));
        login.searchParams.set('nonce', flow.nonce);
        response.writeHead(302, { Location: login.href, 'Set-Cookie': cookie(state) }).end();
        return;
      }
      if (route === 'GET /auth/callback') {
        const state = url.searchParams.get('state') || '';
        const storedState = (request.headers.cookie || '').split(/;\s*/).find(x => x.startsWith(cookieName + '='))?.slice(cookieName.length + 1) || '';
        const flow = states.get(state);
        if (!flow || !sameSecret(state, storedState)) { browserMessage(response, 400, 'This sign-in could not be verified. Start again in Dining Promo.'); return; }
        states.delete(state);
        response.setHeader('Set-Cookie', cookie(''));
        try {
          const code = url.searchParams.get('code');
          if (!code) throw new Error('Sign-in was cancelled.');
          const { tokens } = await google.getToken({ code, codeVerifier: flow.verifier });
          const verified = tokens.id_token && await google.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
          const identity = verified && verified.getPayload();
          if (identity?.hd !== 'zomato.com' || identity.email_verified !== true || identity.nonce !== flow.nonce) {
            flow.error = 'Sign in with your Zomato Google Workspace account.';
          } else if (!tokens.access_token || !tokens.scope?.split(' ').includes(driveScope)) {
            flow.error = 'Google Drive access is required for the logo library.';
          } else {
            flow.session = { accessToken: tokens.access_token, email: identity.email, expires: tokens.expiry_date || Date.now() + 55 * 60000 };
          }
        } catch {
          flow.error = 'Google sign-in did not finish. Try again in Dining Promo.';
        }
        browserMessage(response, flow.session ? 200 : 403, flow.session ? 'Signed in. You can return to Dining Promo in Figma.' : flow.error);
        return;
      }
      if (route === 'POST /auth/poll') {
        const key = hash(bearer(request));
        const flow = pending.get(key);
        if (!flow) throw new RequestError(401, 'Sign-in expired. Try again.');
        if (!flow.session && !flow.error) { reply(response, 200, { pending: true }); return; }
        pending.delete(key); states.delete(flow.state);
        if (flow.error) throw new RequestError(403, flow.error);
        const token = opaque();
        sessions.set(hash(token), flow.session);
        reply(response, 200, { token, email: flow.session.email });
        return;
      }

      const sessionKey = hash(bearer(request));
      const session = sessions.get(sessionKey);
      if (!session) throw new RequestError(401, 'Sign in with Google to access the team logo library.');
      if (route === 'POST /auth/logout') {
        sessions.delete(sessionKey);
        reply(response, 200, { signedOut: true });
        return;
      }
      if (route === 'GET /auth/session') {
        reply(response, 200, { email: session.email });
        return;
      }
      if (route === 'GET /logos') {
        const parents = await findFolders(fetchDrive, session, folderId);
        const q = Object.values(parents).map(parent => "'" + parent.id + "' in parents").join(' or ');
        const files = await listFiles(fetchDrive, session, '(' + q + ") and trashed = false and mimeType = 'image/png'",
          'id,name,parents,size,md5Checksum,modifiedTime,capabilities(canTrash,canDownload)');
        const formats = new Map(Object.entries(parents).map(([format, folder]) => [folder.id, format]));
        const safeFiles = files.filter(file => idPattern.test(file.id) && file.capabilities?.canDownload === true &&
          Number(file.size) <= maxPngBytes && formats.has(file.parents?.[0]));
        const logos = [];
        for (let i = 0; i < safeFiles.length; i += 8) {
          const batch = await Promise.all(safeFiles.slice(i, i + 8).map(file => loadImage(session, file, formats.get(file.parents[0]))));
          logos.push(...batch.filter(Boolean));
        }
        logos.sort((a, b) => a.id.localeCompare(b.id));
        reply(response, 200, { logos, canUpload: Object.fromEntries(Object.entries(parents).map(
          ([format, folder]) => [format, folder.capabilities?.canAddChildren === true],
        )) });
        return;
      }
      if (route === 'POST /logos') {
        const upload = await readUpload(request);
        const parent = (await findFolders(fetchDrive, session, folderId))[upload.format];
        if (!parent.capabilities?.canAddChildren) throw new RequestError(403, 'You do not have permission to upload to this logo folder.');
        reply(response, 201, await createLogo(fetchDrive, session, parent.id, upload));
        return;
      }
      if (request.method === 'DELETE' && url.pathname.startsWith('/logos/')) {
        const id = url.pathname.slice('/logos/'.length);
        if (!idPattern.test(id)) throw new RequestError(404, 'The logo could not be found.');
        const parents = await findFolders(fetchDrive, session, folderId);
        const file = await (await driveRequest(fetchDrive, session, driveUrl(googleDrive + '/' + id, {
          fields: 'id,parents,mimeType,trashed,capabilities(canTrash)',
        }))).json();
        if (file.mimeType !== 'image/png' || file.trashed || !Object.values(parents).some(parent => file.parents?.includes(parent.id))) {
          throw new RequestError(404, 'The logo is outside the team library.');
        }
        if (!file.capabilities?.canTrash) throw new RequestError(403, 'You do not have permission to delete this logo in Drive.');
        await driveRequest(fetchDrive, session, driveUrl(googleDrive + '/' + id, { fields: 'id,trashed' }), {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }),
        });
        reply(response, 200, { deleted: true });
        return;
      }
      reply(response, 404, { error: 'Route unavailable' });
    } catch (error) {
      if (!(error instanceof RequestError)) console.error('Drive library request failed:', error.name);
      reply(response, error.status || 502, { error: error instanceof RequestError ? error.message : 'The Drive library could not complete the request.' });
    }
  });
}

// Render and Railway assign the public address; an explicit DINING_LIBRARY_ORIGIN wins.
function hostedOrigin(env) {
  if (env.DINING_LIBRARY_ORIGIN) return env.DINING_LIBRARY_ORIGIN;
  if (env.RENDER_EXTERNAL_URL) return new URL(env.RENDER_EXTERNAL_URL).origin;
  if (env.RAILWAY_PUBLIC_DOMAIN) return 'https://' + env.RAILWAY_PUBLIC_DOMAIN;
  return undefined;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const hosted = Boolean(process.env.RENDER || process.env.RAILWAY_ENVIRONMENT);
  const server = createDriveLibrary({
    origin: hostedOrigin(process.env),
    clientId: process.env.DINING_GOOGLE_CLIENT_ID,
    clientSecret: process.env.DINING_GOOGLE_CLIENT_SECRET,
    folderId: process.env.DINING_DRIVE_FOLDER_ID || rootFolder,
  });
  server.listen(Number(process.env.PORT || 8787), process.env.DINING_LIBRARY_BIND || (hosted ? '0.0.0.0' : '127.0.0.1'), () => {
    console.log('Dining Promo Drive library listening on port ' + server.address().port + ' for ' + hostedOrigin(process.env));
  });
}
