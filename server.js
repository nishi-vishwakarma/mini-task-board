// A small web server with no dependencies: serves the page in public/ and a JSON API for tasks.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createStore } = require('./tasks');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

const store = createStore([
  { id: 1, title: 'Try the AI App Builder', done: true },
  { id: 2, title: 'Ask the AI to change this page', done: false },
  { id: 3, title: 'Preview the change', done: false },
]);

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 10_000) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch {
        resolve({});
      }
    });
  });
}

async function handleApi(req, res, url) {
  if (req.method === 'POST' && url.pathname === '/api/tasks/clear') {
    return sendJson(res, 200, { cleared: store.clearFinished() });
  }
  const match = url.pathname.match(/^\/api\/tasks(?:\/(\d+))?$/);
  if (!match) return sendJson(res, 404, { error: 'Not found' });
  const id = match[1] ? Number(match[1]) : null;

  if (req.method === 'GET' && id === null) return sendJson(res, 200, store.list());
  if (req.method === 'POST' && id === null) {
    const body = await readBody(req);
    try {
      return sendJson(res, 201, store.add(body.title));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }
  if (req.method === 'PATCH' && id !== null) {
    const task = store.toggle(id);
    return task ? sendJson(res, 200, task) : sendJson(res, 404, { error: 'No such task' });
  }
  if (req.method === 'DELETE' && id !== null) {
    return store.remove(id) ? sendJson(res, 200, { ok: true }) : sendJson(res, 404, { error: 'No such task' });
  }
  return sendJson(res, 405, { error: 'Not allowed' });
}

function serveFile(res, pathname) {
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.join(PUBLIC_DIR, name);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  return serveFile(res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`Task board running on http://localhost:${PORT}`);
});
