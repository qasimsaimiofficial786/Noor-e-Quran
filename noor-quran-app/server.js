'use strict';
/* Noor al-Quran: small static server. No packages needed.
   Start:  npm start     (then open http://localhost:3013)
   Options (environment variables): PORT (default 3013), HOST (default 127.0.0.1; use 0.0.0.0 to share on your network) */
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const chatHandler = require('./api/chat');
const PORT = Number(process.env.PORT) || 3013;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png',
  '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2', '.md': 'text/markdown; charset=utf-8'
};
const COMPRESS = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.txt', '.xml', '.svg', '.md']);
const NO_CACHE = new Set(['/index.html', '/app.html', '/sw.js', '/manifest.webmanifest', '/offline.html', '/404.html', '/sitemap.xml', '/robots.txt']);
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' https://cdn.islamic.network blob:; connect-src 'self' https://api.alquran.cloud https://cdn.jsdelivr.net https://cdn.islamic.network https://vitals.vercel-insights.com; worker-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(self), microphone=(self), camera=()',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy-Report-Only': CSP
};
const gzCache = new Map();

function serve(req, res, file, stat, status) {
  const ext = path.extname(file).toLowerCase();
  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const etag = 'W/"' + stat.size + '-' + Math.round(stat.mtimeMs) + '"';
  const headers = Object.assign({
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Cache-Control': NO_CACHE.has(rel) ? 'no-cache' : 'public, max-age=86400',
    'ETag': etag, 'Last-Modified': stat.mtime.toUTCString(), 'Vary': 'Accept-Encoding'
  }, SECURITY);
  if (rel === '/sw.js') headers['Service-Worker-Allowed'] = '/';
  if (status === 200 && req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }
  const wantsGzip = COMPRESS.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (wantsGzip) {
    const key = file + '|' + stat.mtimeMs;
    let gz = gzCache.get(key);
    if (!gz) { gz = zlib.gzipSync(fs.readFileSync(file), { level: 6 }); gzCache.set(key, gz); }
    headers['Content-Encoding'] = 'gzip'; headers['Content-Length'] = gz.length;
    res.writeHead(status, headers);
    return req.method === 'HEAD' ? res.end() : res.end(gz);
  }
  headers['Content-Length'] = stat.size;
  res.writeHead(status, headers);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

function notFound(req, res) {
  const f = path.join(ROOT, '404.html');
  fs.stat(f, (err, st) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
    serve(req, res, f, st, 404);
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch (e) { res.writeHead(400); return res.end('Bad request'); }
  if (pathname === '/api/chat') return chatHandler(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  if (pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"status":"ok"}'); }
  if (pathname.endsWith('/')) pathname += 'index.html';
  if (pathname.split('/').some(s => s.startsWith('.') && s !== '.well-known' && s !== '')) return notFound(req, res);
  const file = path.normalize(path.join(ROOT, pathname));
  if (!file.startsWith(ROOT + path.sep)) return notFound(req, res);
  fs.stat(file, (err, st) => (err || !st.isFile()) ? notFound(req, res) : serve(req, res, file, st, 200));
});

server.listen(PORT, HOST, () => {
  console.log('Noor al-Quran is running:  http://localhost:' + PORT);
  console.log('Press Ctrl+C to stop.');
});
process.on('SIGINT', () => { server.close(); process.exit(0); });
process.on('SIGTERM', () => { server.close(); process.exit(0); });
