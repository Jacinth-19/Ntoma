// Local preview server for the built app.
//
//   npm run build && npm run serve      → http://localhost:8099
//
// It serves dist/ with the headers the deployed Worker also sets, so local
// preview cannot accidentally rely on something production forbids. It is a
// development server only: it is not a substitute for the Cloudflare deployment
// and it deliberately has no caching.

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist');
const PUBLIC = path.resolve(import.meta.dirname, '../app/public');
const port = Number(process.env.PORT || 8099);
const host = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

// Must stay in step with the meta tag in app/public/index.html. Sent as real
// headers here so local preview exercises the same policy as production.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co",
  "connect-src 'self' https://*.supabase.co https://ntoma-gateway.jaydenlaryea19.workers.dev",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': CSP,
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(self), geolocation=(), microphone=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

function safeJoin(base, relative) {
  const target = path.resolve(base, `.${path.posix.normalize('/' + relative)}`);
  return target.startsWith(base + path.sep) || target === base ? target : null;
}

async function tryFile(file) {
  try {
    const info = await stat(file);
    if (!info.isFile()) return null;
    return await readFile(file);
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';

    let body = await tryFile(safeJoin(root, pathname) || '');
    // Anything the build did not copy but the app requests at runtime lives in
    // app/public (catalogue snapshot, character art, icons).
    if (!body) body = await tryFile(safeJoin(PUBLIC, pathname) || '');

    if (!body) {
      // Single-page fallback for app routes, 404 for asset-looking paths.
      if (path.extname(pathname)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
        res.end('Not found');
        return;
      }
      body = await tryFile(path.join(root, 'index.html'));
      if (!body) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Build output missing. Run: npm run build');
        return;
      }
      pathname = '/index.html';
    }

    const type = MIME[path.extname(pathname).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Preview server error');
    console.error(err);
  }
});

server.listen(port, host, () => {
  console.log(`Ntoma preview: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
  console.log(`Serving ${root}`);
});
