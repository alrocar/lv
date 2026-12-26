const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn, execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const fixtures = path.join(__dirname, 'fixtures', 'imprimibles');
const slugs = fs.readdirSync(fixtures).filter((name) => name.endsWith('.html')).map((name) => name.replace(/\.html$/, '')).sort();

function chromeBin() {
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium']) {
    try {
      execFileSync('which', [name], { stdio: 'ignore' });
      return name;
    } catch (_) {}
  }
  return '';
}

function serve() {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2'
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/api/guias/me') {
      const slug = url.searchParams.get('slug') || '';
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ authenticated: true, email: 'familia@example.com', entitlements: slugs }));
      return;
    }
    const content = url.pathname.match(/^\/api\/guias\/content\/([^/]+)\/imprimibles$/);
    if (content) {
      const file = path.join(fixtures, decodeURIComponent(content[1]) + '.html');
      if (!fs.existsSync(file)) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ html: fs.readFileSync(file, 'utf8') }));
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    let relative = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    let filePath = path.join(root, relative.replace(/^\//, ''));
    if (filePath.startsWith(root) && fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
    res.end(fs.readFileSync(filePath));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

function dumpDom(chrome, url) {
  return new Promise((resolve, reject) => {
    const child = spawn(chrome, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--window-size=390,844',
      '--virtual-time-budget=15000',
      '--dump-dom',
      url
    ], { cwd: root });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), 42000);
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', () => { clearTimeout(timer); resolve(stdout || stderr); });
  });
}

test('las fichas A4 guardadas en D1 usan el botón real con onclick="window.print()"', () => {
  assert.equal(slugs.length, 12);
  assert.ok(slugs.includes('tartamudez'));
  for (const slug of slugs) {
    const html = fs.readFileSync(path.join(fixtures, slug + '.html'), 'utf8');
    assert.match(html, /<div class="lv-print-toolbar">/, slug);
    assert.match(html, /<button type="button" class="guia-button" onclick="window\.print\(\)">/, slug);
  }
});

test('el botón real «Imprimir o descargar PDF» de cada guía desbloqueada dispara window.print()', async () => {
  const chrome = chromeBin();
  assert.ok(chrome, 'Hace falta Chrome para comprobar el botón de imprimir');
  const server = await serve();
  try {
    const port = server.address().port;
    for (const slug of slugs) {
      const stdout = await dumpDom(chrome, 'http://127.0.0.1:' + port + '/tests/guias_print_runner.html?slug=' + slug);
      const out = (stdout.match(/<pre id="out">([\s\S]*?)<\/pre>/) || [])[1] || stdout.slice(0, 1500);
      assert.match(stdout, /<title>PASS<\/title>/, slug + ': ' + out);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
