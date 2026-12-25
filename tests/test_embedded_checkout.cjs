const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');

const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'assets/guias.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/guias.css'), 'utf8');

function chromeBin() {
  const { execFileSync } = require('node:child_process');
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
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const cookies = String(req.headers.cookie || '');
    const entitled = cookies.includes('lv_embed_entitled=1');
    if (req.method === 'GET' && url.pathname === '/api/guias/me') {
      const payload = entitled
        ? { authenticated: true, email: 'familia@example.com', entitlements: ['habla-18-48-meses'] }
        : { authenticated: false };
      res.writeHead(entitled ? 200 : 401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(payload));
      return;
    }
    if (req.method === 'GET' && url.pathname.startsWith('/api/guias/content/')) {
      if (!entitled) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ html: '<p>Contenido de prueba del módulo 6.</p>' }));
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/guias/auth/claim-checkout') {
      req.on('data', () => {});
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          authenticated: true,
          email: 'familia@example.com',
          entitlements: ['asesoria-personalizada']
        }));
      });
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false }));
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
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function dumpDom(chrome, url, budget) {
  return new Promise((resolve, reject) => {
    const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'lv-embed-'));
    const child = spawn(chrome, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      `--user-data-dir=${profile}`,
      `--virtual-time-budget=${budget}`,
      '--dump-dom',
      url
    ], { cwd: root });
    let stdout = '';
    let stderr = '';
    let settled = false;
    function finish() {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { child.kill('SIGKILL'); } catch (_) {}
      resolve(stdout || stderr);
    }
    const timer = setTimeout(finish, 62000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      if (stdout.includes('<title>PASS</title>') || stdout.includes('<title>FAIL</title>')) finish();
    });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', () => finish());
  });
}

test('embedded checkout client keeps Spanish editorial copy and cleanup hooks', () => {
  [
    'ui_mode',
    'initEmbeddedCheckout',
    'checkout.destroy()',
    'https://js.stripe.com/v3/',
    'Preparando la pasarela segura…',
    'ACCESO COMPLETO · PAGO ÚNICO',
    'Pago seguro cifrado por Stripe',
    'Tus datos bancarios nunca pasan por esta web.',
    'role", "dialog"',
    'aria-modal',
    'query.get("checkout") === "ok"',
    'query.get("compra") === "ok"',
    'Tarjeta, Apple Pay o Google Pay',
    'Bizum, tarjeta, Apple Pay o Google Pay',
    '/assets/mascot/buho-saludo.webp',
    'guia-pago-buho',
    'include_advisory',
    'asesoria-personalizada',
    'Añadir asesoría personalizada con Laura (+69 €)',
    'Videollamada individual, plan de pautas por escrito y 14 días de seguimiento por correo para resolver dudas y ajustar los ejercicios en casa.',
    'Solo la guía',
    'Guía + asesoría personalizada, IVA incluido',
    '¿Quieres que Laura revise vuestro caso en directo?',
    'guide_slug'
  ].forEach((phrase) => assert.ok(script.includes(phrase), phrase));
  assert.match(script, /payload\.ui_mode = "embedded"/);
  assert.match(script, /payload\.include_advisory = extra\.includeAdvisory === true/);
  assert.match(script, /startHostedCheckout/);
  assert.doesNotMatch(script, /js\.stripe\.com\/v3\/"><\/script>/);
  assert.doesNotMatch(script, /en España/);
  assert.doesNotMatch(script, /Google Pay, Link/);
  assert.doesNotMatch(script, /Link y Bizum/);
  assert.doesNotMatch(script, /Link o Bizum/);
  assert.match(css, /\.guia-pago-dialogo/);
  assert.match(css, /border-radius:\s*0/);
  assert.match(css, /\.guia-pago-arte[^{]*\{[^}]*background:\s*transparent/);
  assert.match(css, /\.guia-pago-arte img[^{]*\{[^}]*mix-blend-mode:\s*multiply/);
  assert.match(css, /\.guia-pago-asesoria/);
  assert.match(css, /\.guia-asesoria/);
  assert.doesNotMatch(css, /\.guia-pago[^{]*\{[^}]*border-left:\s*[34]px/);
  assert.doesNotMatch(css, /\.guia-pago-asesoria[^{]*\{[^}]*border-left:/);
  assert.doesNotMatch(css, /\.guia-asesoria[^{]*\{[^}]*border-left:/);
  const visible = [
    'Preparando la pasarela segura…',
    'ACCESO COMPLETO · PAGO ÚNICO',
    'Ver todo lo que incluye esta guía',
    'Cerrar',
    'Añadir asesoría personalizada con Laura (+69 €)',
    'Solo la guía',
    'Guía + asesoría personalizada, IVA incluido'
  ].join(' ').toLowerCase();
  ['checkout', 'embed', 'loading', 'feedback'].forEach((word) => {
    assert.equal(visible.includes(word), false, word);
  });
});

test('purchase buttons open the editorial dialog, destroy on close, and fall back without client_secret', async () => {
  const chrome = chromeBin();
  assert.ok(chrome, 'Hace falta Chrome para comprobar el pago integrado');
  const server = await serve();
  try {
    const port = server.address().port;
    const stdout = await dumpDom(
      chrome,
      `http://127.0.0.1:${port}/tests/embedded_checkout_runner.html`,
      36000
    );
    assert.match(stdout, /<title>PASS<\/title>/, stdout.slice(0, 2200));
    assert.doesNotMatch(stdout, /<title>FAIL<\/title>/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
