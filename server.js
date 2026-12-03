'use strict';

// Minimal static file server with HTTP Range support (206 Partial Content),
// so that the <video> progress bar can be dragged/searched.
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function sendError(res, code, message) {
  res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

function resolveFile(pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const filePath = path.join(ROOT, path.normalize(rel));
  if (!filePath.startsWith(ROOT)) return null; // path traversal guard
  return filePath;
}

function contentType(filePath) {
  return MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  const pathname = url.parse(req.url).pathname || '/';
  let filePath = resolveFile(pathname);

  if (!filePath) return sendError(res, 403, 'Forbidden');

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // directory request without trailing slash -> try index.html
      if (!err && stat && stat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
        return serveFile(req, res, filePath);
      }
      return sendError(res, 404, 'Not found');
    }
    serveFile(req, res, filePath, stat);
  });
});

function serveFile(req, res, filePath, stat) {
  if (!stat) {
    try {
      stat = fs.statSync(filePath);
    } catch (e) {
      return sendError(res, 404, 'Not found');
    }
  }
  if (!stat.isFile()) return sendError(res, 404, 'Not found');

  const type = contentType(filePath);
  const total = stat.size;
  const etag = 'W/"' + total.toString(16) + '-' + Math.floor(stat.mtimeMs).toString(16) + '"';
  const isHtml = type.startsWith('text/html');

  const baseHeaders = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Last-Modified': stat.mtime.toUTCString(),
    'ETag': etag,
    'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=86400'
  };

  // conditional request
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, baseHeaders);
    return res.end();
  }

  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!m) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' });
      return res.end();
    }
    let start;
    let end;
    if (m[1] === '') {
      // suffix range: bytes=-500
      const suffix = parseInt(m[2], 10);
      if (!Number.isFinite(suffix) || suffix <= 0) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' });
        return res.end();
      }
      start = Math.max(total - suffix, 0);
      end = total - 1;
    } else {
      start = parseInt(m[1], 10);
      end = m[2] === '' ? total - 1 : parseInt(m[2], 10);
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' });
      return res.end();
    }
    if (end >= total) end = total - 1;

    res.writeHead(206, Object.assign({}, baseHeaders, {
      'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
      'Content-Length': end - start + 1
    }));
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(filePath, { start, end });
    stream.on('error', () => res.destroy());
    stream.pipe(res);
    return;
  }

  res.writeHead(200, Object.assign({}, baseHeaders, { 'Content-Length': total }));
  if (req.method === 'HEAD') return res.end();
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

server.listen(PORT, HOST, () => {
  console.log('Serving ' + ROOT + ' on http://' + HOST + ':' + PORT);
});
