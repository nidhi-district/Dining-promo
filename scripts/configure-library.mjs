import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { URL } from 'node:url';

const manifestFile = new URL('../manifest.json', import.meta.url);
const configFile = new URL('../shared-config.ts', import.meta.url);
const input = process.argv[2];
if (!input) throw new Error('Pass a team HTTPS origin, http://localhost:8787 for development, or --disable.');
const url = input === '--disable' ? null : new URL(input);
const local = url?.origin === 'http://localhost:8787';
if (url && ((!local && url.protocol !== 'https:') || url.username || url.password || url.pathname !== '/' || url.search || url.hash)) {
  throw new Error('Use a team HTTPS origin with no path, credentials, query, or fragment.');
}

const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
manifest.networkAccess = {
  allowedDomains: url && !local ? [url.origin] : ['none'],
  devAllowedDomains: ['http://localhost:8787'],
};
if (url && !local) manifest.networkAccess.reasoning = 'Synchronize the team logo library across Figma files.';
writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
writeFileSync(configFile, 'const SHARED_LIBRARY_ORIGIN = ' + JSON.stringify(url?.origin ?? '') + ';\n');
