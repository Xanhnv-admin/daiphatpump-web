// Static server + local admin API for Đại Phát Pump website.
// Run: node server.mjs   (or double-click mo-admin.bat)
// Admin local (khuyến dùng): http://localhost:3000/quan-tri.html
// Sveltia CMS:                http://localhost:3000/admin/index.html
// NOTE: This server is for LOCAL use only. Do not deploy it as the public web server.
import http from 'node:http';
import { exec } from 'node:child_process';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { existsSync } from 'node:fs';
import { extname, join, normalize, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 3000);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.yml': 'text/yaml; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

const CONTENT_FILES = {
  products: 'content/products.json',
  projects: 'content/projects.json',
  serviceProjects: 'content/service-projects.json'
};

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 120 * 1024 * 1024) {
        reject(new Error('Dữ liệu quá lớn'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleContentApi(req, res) {
  if (req.method === 'GET') {
    const out = {};
    for (const [key, rel] of Object.entries(CONTENT_FILES)) {
      out[key] = JSON.parse(await readFile(join(root, rel), 'utf8'));
    }
    sendJson(res, 200, out);
    return;
  }
  if (req.method === 'POST') {
    const body = JSON.parse(await readBody(req));
    for (const [key, rel] of Object.entries(CONTENT_FILES)) {
      if (!Array.isArray(body[key])) throw new Error('Thiếu dữ liệu: ' + key);
      await writeFile(join(root, rel), JSON.stringify(body[key], null, 2) + '\n', 'utf8');
    }
    sendJson(res, 200, { ok: true });
    return;
  }
  sendJson(res, 405, { error: 'Method không được hỗ trợ' });
}

async function handleUploadApi(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method không được hỗ trợ' });
    return;
  }
  const body = JSON.parse(await readBody(req));
  const rawName = basename(String(body.filename || 'image.jpg'));
  const ext = extname(rawName).toLowerCase();
  if (ext === '.heic' || ext === '.heif') {
    sendJson(res, 400, { error: 'Ảnh HEIC từ iPhone không hiển thị được trên web. Hãy chuyển ảnh sang JPG rồi tải lại.' });
    return;
  }
  if (!['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.mp4', '.webm', '.mov'].includes(ext)) {
    sendJson(res, 400, { error: 'Chỉ hỗ trợ ảnh jpg/png/webp/gif/svg và video mp4/webm/mov' });
    return;
  }
  const base64 = String(body.data || '').replace(/^data:[^;]+;base64,/, '');
  if (!base64) {
    sendJson(res, 400, { error: 'Thiếu dữ liệu ảnh' });
    return;
  }
  const dir = join(root, 'assets/images/uploads');
  await mkdir(dir, { recursive: true });
  let name = rawName.replace(/[^\w.\-]+/g, '-');
  let target = join(dir, name);
  if (existsSync(target)) {
    name = Date.now() + '-' + name;
    target = join(dir, name);
  }
  await writeFile(target, Buffer.from(base64, 'base64'));
  sendJson(res, 200, { ok: true, path: 'assets/images/uploads/' + name });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);

    if (urlPath === '/__admin/api/content') return await handleContentApi(req, res);
    if (urlPath === '/__admin/api/upload') return await handleUploadApi(req, res);

    let rel = urlPath === '/' ? '/index.html' : urlPath;
    const filePath = normalize(join(root, rel));
    if (!filePath.startsWith(normalize(root))) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    const info = await stat(filePath);
    if (!info.isFile()) throw Object.assign(new Error('Not a file'), { code: 'ENOENT' });
    const contentType = types[extname(filePath).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    const rangeMatch = typeof range === 'string' ? range.match(/^bytes=(\d*)-(\d*)$/) : null;
    if (rangeMatch) {
      let start = rangeMatch[1] ? Number(rangeMatch[1]) : 0;
      let end = rangeMatch[2] ? Number(rangeMatch[2]) : info.size - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= info.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
        res.end();
        return;
      }
      end = Math.min(end, info.size - 1);
      res.writeHead(206, {
        'Content-Type': contentType,
        'Content-Range': `bytes ${start}-${end}/${info.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Cache-Control': 'no-store'
      });
      createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': info.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store'
    });
    createReadStream(filePath).pipe(res);
  } catch (err) {
    if (!res.headersSent) {
      const status = err && err.code === 'ENOENT' ? 404 : 400;
      sendJson(res, status, { error: String(err && err.message || 'Lỗi server') });
    }
  }
});

function openBrowser(url) {
  if (process.platform === 'win32') {
    exec(`start "" "${url}"`, { shell: 'cmd.exe' }, () => {});
  } else if (process.platform === 'darwin') {
    exec(`open "${url}"`, () => {});
  } else {
    exec(`xdg-open "${url}"`, () => {});
  }
}

function listenOn(currentPort, tries) {
  const onError = (err) => {
    server.removeListener('listening', onListening);
    if (err.code === 'EADDRINUSE' && tries < 20) {
      console.log(`Cổng ${currentPort} đang bận (đã có server chạy) — chuyển sang cổng ${currentPort + 1}...`);
      listenOn(currentPort + 1, tries + 1);
    } else {
      console.error('Không mở được server:', err.message);
      process.exitCode = 1;
    }
  };
  const onListening = () => {
    server.removeListener('error', onError);
    const adminUrl = `http://localhost:${currentPort}/quan-tri.html`;
    console.log(`Website:    http://localhost:${currentPort}/`);
    console.log(`Quan tri:   ${adminUrl}`);
    console.log(`Sveltia:    http://localhost:${currentPort}/admin/index.html`);
    console.log('Giữ cửa sổ này mở trong lúc sửa web. Đóng cửa sổ là tắt server.');
    if (process.env.OPEN_BROWSER === '1') openBrowser(adminUrl);
  };
  server.once('error', onError);
  server.once('listening', onListening);
  server.listen(currentPort, '127.0.0.1');
}

listenOn(port, 0);
