const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.ttf': 'font/ttf' };

http.createServer((request, response) => {
  const requestedPath = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  const pathname = requestedPath === '/index.html' ? '/srimad_bhagavatam_bengali_explorer.html' : requestedPath;
  const target = path.resolve(root, `.${pathname}`);
  if (!target.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
  fs.readFile(target, (error, data) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(target)] || 'application/octet-stream' });
    response.end(data);
  });
}).listen(Number(process.env.PORT) || 4174, '127.0.0.1');
