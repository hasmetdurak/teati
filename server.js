'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = __dirname;
const ROOT_REAL = fs.realpathSync(ROOT);
const HOST = '127.0.0.1';
const DEFAULT_PORT = 4173;
const MAX_PORT_TRIES = 20;
const MAX_URL_LENGTH = 2048;
const NO_OPEN = process.argv.includes('--no-open') || process.env.TEATI_NO_OPEN === '1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const PUBLIC_EXT = Object.create(null);
PUBLIC_EXT.css = new Set(['.css']);
PUBLIC_EXT.js = new Set(['.js']);
PUBLIC_EXT.vendor = new Set(['.js']);
PUBLIC_EXT.assets = new Set(['.svg', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp', '.woff', '.woff2']);

const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'; media-src 'none'";

const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
  'Cache-Control': 'no-store'
};

function securityHeaders(extra) {
  return Object.assign({}, SECURITY_HEADERS, extra || {});
}

function contentType(filePath) {
  return MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function resolveFile(rawUrl) {
  if (typeof rawUrl !== 'string') return { error: 400 };
  let pathname;
  try {
    pathname = decodeURIComponent(rawUrl.split('?')[0].split('#')[0]);
  } catch (e) {
    return { error: 400 };
  }
  if (!pathname || pathname === '/') pathname = '/index.html';
  if (pathname[0] !== '/' || pathname.indexOf('\\') !== -1 || pathname.indexOf('\0') !== -1 || pathname.indexOf('//') !== -1) {
    return { error: 400 };
  }
  if (pathname.length > MAX_URL_LENGTH) return { error: 414 };
  if (pathname.endsWith('/')) return { error: 404 };
  const segments = pathname.slice(1).split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') return { error: 400 };
  }
  if (segments.some((seg) => seg[0] === '.')) return { error: 404 };
  if (segments.length === 1) {
    if (segments[0] !== 'index.html') return { error: 404 };
  } else {
    if (segments.length !== 2) return { error: 404 };
    const allowed = PUBLIC_EXT[segments[0]];
    if (!allowed) return { error: 404 };
    if (!allowed.has(path.extname(segments[1]).toLowerCase())) return { error: 404 };
  }
  const full = path.join(ROOT, ...segments);
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) return { error: 400 };
  return { file: full };
}

function isInsideRoot(realPath) {
  const a = process.platform === 'win32' ? ROOT_REAL.toLowerCase() : ROOT_REAL;
  const b = process.platform === 'win32' ? String(realPath).toLowerCase() : String(realPath);
  return b.startsWith(a + path.sep);
}

function hostAllowed(hostHeader, localPort) {
  if (typeof hostHeader !== 'string') return false;
  const h = hostHeader.trim().toLowerCase();
  if (!h || h.indexOf(',') !== -1) return false;
  let name = '';
  let port = null;
  if (h[0] === '[') {
    const end = h.indexOf(']');
    if (end === -1) return false;
    name = h.slice(0, end + 1);
    const rest = h.slice(end + 1);
    if (rest) {
      const m = /^:(\d{1,5})$/.exec(rest);
      if (!m) return false;
      port = Number(m[1]);
    }
  } else {
    const m = /^([^:]+)(?::(\d{1,5}))?$/.exec(h);
    if (!m) return false;
    name = m[1];
    if (m[2] !== undefined) port = Number(m[2]);
  }
  if (name !== 'localhost' && name !== '127.0.0.1' && name !== '[::1]') return false;
  if (port !== null) {
    if (port < 1 || port > 65535) return false;
    if (localPort != null && port !== Number(localPort)) return false;
  } else if (localPort != null && Number(localPort) !== 80) {
    return false;
  }
  return true;
}

function sendText(res, status, text, extraHeaders) {
  const body = Buffer.from(text, 'utf8');
  res.writeHead(status, securityHeaders(Object.assign({
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length
  }, extraHeaders || {})));
  res.end(body);
}

function notFound(res) {
  sendText(res, 404, 'Sayfa bulunamadı.');
}

function handleRequest(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(res, 405, 'Yalnızca GET ve HEAD istekleri destekleniyor.', { Allow: 'GET, HEAD' });
    return;
  }
  const rawUrl = typeof req.url === 'string' ? req.url : '';
  if (rawUrl.length > MAX_URL_LENGTH) {
    sendText(res, 414, 'Adres çok uzun.');
    return;
  }
  const localPort = req.socket && req.socket.localPort;
  if (!hostAllowed(req.headers && req.headers.host, localPort)) {
    sendText(res, 403, 'Bu adresten erişim izinli değil.');
    return;
  }
  const resolved = resolveFile(rawUrl || '/');
  if (!resolved || resolved.error) {
    const code = resolved && resolved.error ? resolved.error : 400;
    if (code === 404) notFound(res);
    else if (code === 414) sendText(res, 414, 'Adres çok uzun.');
    else sendText(res, 400, 'Geçersiz adres.');
    return;
  }
  fs.realpath(resolved.file, (rpErr, real) => {
    if (rpErr || !isInsideRoot(real)) {
      notFound(res);
      return;
    }
    fs.stat(real, (err, stat) => {
      if (err || !stat || !stat.isFile()) {
        notFound(res);
        return;
      }
      const headers = securityHeaders({
        'Content-Type': contentType(real),
        'Content-Length': stat.size
      });
      res.writeHead(200, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      const stream = fs.createReadStream(real);
      stream.on('error', () => {
        if (!res.headersSent) sendText(res, 500, 'Dosya okunamadı.');
        else res.destroy();
      });
      stream.pipe(res);
    });
  });
}

function openBrowser(url) {
  try {
    let child = null;
    if (process.platform === 'win32') {
      child = spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true });
    } else if (process.platform === 'darwin') {
      child = spawn('open', [url], { detached: true, stdio: 'ignore' });
    } else {
      child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
    }
    if (child && typeof child.unref === 'function') child.unref();
  } catch (e) {
    /* Tarayıcı otomatik açılamadı; kullanıcı adresi elle açabilir. */
  }
}

function initialPort() {
  const raw = process.env.PORT;
  if (raw != null && raw !== '') {
    const n = Number(raw);
    if (isFinite(n) && n >= 0 && n <= 65535) return Math.floor(n);
  }
  return DEFAULT_PORT;
}

function startServer(port, remaining) {
  const server = http.createServer(handleRequest);
  server.maxHeadersCount = 100;
  server.headersTimeout = 10000;
  server.requestTimeout = 15000;
  server.keepAliveTimeout = 5000;
  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE' && remaining > 0) {
      startServer(port + 1, remaining - 1);
      return;
    }
    console.error('Sunucu başlatılamadı: ' + (err && err.message ? err.message : err));
    process.exit(1);
  });
  server.listen(port, HOST, () => {
    const actualPort = server.address().port;
    const url = 'http://localhost:' + actualPort + '/';
    console.log('');
    console.log('  Dilekçeler Teatisi - Takip Paneli');
    console.log('  Adres : ' + url);
    console.log('  Durdurmak için Ctrl+C');
    console.log('');
    if (!NO_OPEN) openBrowser(url);
  });
  return server;
}

if (require.main === module) startServer(initialPort(), MAX_PORT_TRIES);

module.exports = {
  ROOT,
  HOST,
  SECURITY_HEADERS,
  resolveFile,
  hostAllowed,
  handleRequest,
  initialPort,
  startServer
};
