'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = __dirname;
const HOST = '127.0.0.1';
const DEFAULT_PORT = 4173;
const MAX_PORT_TRIES = 20;
const NO_OPEN = process.argv.includes('--no-open') || process.env.TEATI_NO_OPEN === '1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

function contentType(filePath) {
  return MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function resolveFile(rawUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(String(rawUrl || '/').split('?')[0].split('#')[0]);
  } catch (e) {
    return null;
  }
  if (!pathname || pathname === '/') pathname = '/index.html';
  const segments = pathname.split(/[\\/]+/);
  if (segments.some((seg) => seg === '..' || seg.indexOf('\0') !== -1)) return null;
  const rel = segments.filter((seg) => seg && seg !== '.').join(path.sep);
  const full = path.join(ROOT, rel);
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) return null;
  return full;
}

function sendText(res, status, text, extraHeaders) {
  const body = Buffer.from(text, 'utf8');
  res.writeHead(status, Object.assign({
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store'
  }, extraHeaders || {}));
  res.end(body);
}

function handleRequest(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(res, 405, 'Yalnızca GET ve HEAD istekleri destekleniyor.', { Allow: 'GET, HEAD' });
    return;
  }
  const filePath = resolveFile(req.url);
  if (!filePath) {
    sendText(res, 400, 'Geçersiz adres.');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat) {
      sendText(res, 404, 'Sayfa bulunamadı: ' + req.url);
      return;
    }
    let target = filePath;
    if (stat.isDirectory()) {
      target = path.join(filePath, 'index.html');
      try {
        if (!fs.statSync(target).isFile()) throw new Error('not a file');
      } catch (e) {
        sendText(res, 404, 'Sayfa bulunamadı: ' + req.url);
        return;
      }
    }
    fs.stat(target, (err2, stat2) => {
      if (err2 || !stat2 || !stat2.isFile()) {
        sendText(res, 404, 'Sayfa bulunamadı: ' + req.url);
        return;
      }
      const headers = {
        'Content-Type': contentType(target),
        'Content-Length': stat2.size,
        'Cache-Control': 'no-store'
      };
      res.writeHead(200, headers);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      const stream = fs.createReadStream(target);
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

startServer(initialPort(), MAX_PORT_TRIES);
