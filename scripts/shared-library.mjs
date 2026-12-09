import { Buffer } from 'node:buffer';
import console from 'node:console';
import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import process from 'node:process';
import { DatabaseSync } from 'node:sqlite';

const accessKey = process.env.DINING_LIBRARY_KEY;
if (!accessKey || accessKey.length < 32) {
  throw new Error('DINING_LIBRARY_KEY must be a randomly generated key of at least 32 characters.');
}

const database = new DatabaseSync(process.env.DINING_LIBRARY_DB || 'dining-logos.sqlite');
database.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS logos (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    png TEXT NOT NULL
  );
`);
const list = database.prepare('SELECT id, name, width, height, png FROM logos ORDER BY id');
const add = database.prepare('INSERT OR IGNORE INTO logos (id, name, width, height, png) VALUES (?, ?, ?, ?, ?)');
const remove = database.prepare('DELETE FROM logos WHERE id = ?');

const keyHash = createHash('sha256').update('Bearer ' + accessKey).digest();
const maxBody = 1024 * 1024;
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');

function reply(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(data));
}

async function readLogo(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > maxBody) {
      request.resume();
      return null;
    }
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
  const name = typeof data?.name === 'string' ? data.name.trim() : '';
  if (!name || name.length > 180 || typeof data.png !== 'string') return null;
  const bytes = Buffer.from(data.png, 'base64');
  if (bytes.length < 45 || !bytes.subarray(0, 8).equals(pngSignature) || bytes.toString('ascii', 12, 16) !== 'IHDR') return null;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (!width || width > 256 || !height || height > 256) return null;
  const id = createHash('sha256').update(name).update('\0').update(bytes).digest('hex');
  return { id, name, width, height, png: bytes.toString('base64') };
}

const server = createServer(async (request, response) => {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (request.method === 'OPTIONS') {
    response.writeHead(204).end();
    return;
  }
  const authHash = createHash('sha256').update(request.headers.authorization || '').digest();
  if (!timingSafeEqual(authHash, keyHash)) {
    reply(response, 401, { error: 'Invalid library access key' });
    return;
  }
  const path = request.url?.split('?')[0];
  try {
    if (path === '/logos' && request.method === 'GET') {
      reply(response, 200, { logos: list.all() });
    } else if (path === '/logos' && request.method === 'POST') {
      const logo = await readLogo(request);
      if (!logo) {
        reply(response, 400, { error: 'Expected a named PNG up to 256 pixels per side' });
        return;
      }
      add.run(logo.id, logo.name, logo.width, logo.height, logo.png);
      reply(response, 201, { id: logo.id });
    } else if (request.method === 'DELETE' && /^\/logos\/[a-f0-9]{64}$/.test(path ?? '')) {
      remove.run(path.slice('/logos/'.length));
      reply(response, 200, { deleted: true });
    } else {
      reply(response, 404, { error: 'Route unavailable' });
    }
  } catch (error) {
    console.error('Shared logo request failed:', error.message);
    if (!response.destroyed) reply(response, 500, { error: 'The shared library could not complete the request' });
  }
});

const port = Number(process.env.PORT || 8787);
server.listen(port, process.env.DINING_LIBRARY_BIND || '127.0.0.1', () => {
  console.log('Shared logo library listening on port ' + server.address().port);
});
