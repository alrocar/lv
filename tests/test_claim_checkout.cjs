const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');

const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'assets/guias.js'), 'utf8');
const SESSION_ID = 'cs_live_claimTest01';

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

function serve(mode) {
  const state = { mode, claims: [], me: 0, content: 0, entitled: mode === 'claimed-in' };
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
    if (req.method === 'GET' && url.pathname === '/api/guias/me') {
      state.me += 1;
      const payload = state.entitled
        ? { authenticated: true, email: 'familia@example.com', entitlements: ['habla-18-48-meses'] }
        : { authenticated: false };
      res.writeHead(state.entitled ? 200 : 401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(payload));
      return;
    }
    if (req.method === 'GET' && url.pathname.startsWith('/api/guias/content/')) {
      state.content += 1;
      if (!state.entitled) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ html: '<p>Contenido de prueba del módulo.</p>' }));
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/guias/auth/claim-checkout') {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        state.claims.push({ body, contentType: req.headers['content-type'] || '' });
        if (state.mode === 'network') {
          req.socket.destroy();
          return;
        }
        if (state.mode === 'retry' && state.claims.length < 3) {
          res.writeHead(202, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, ready: false, error: 'payment_pending' }));
          return;
        }
        if (state.mode === 'claimed-in' || state.mode === 'claimed-out') {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'already_claimed' }));
          return;
        }
        if (state.mode === 'expired') {
          res.writeHead(410, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'claim_window_expired' }));
          return;
        }
        state.entitled = true;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          authenticated: true,
          email: 'familia@example.com',
          entitlements: ['habla-18-48-meses']
        }));
      });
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
    server.listen(0, '127.0.0.1', () => resolve({ server, state }));
  });
}

function dumpDom(chrome, url, budget) {
  return new Promise((resolve, reject) => {
    const child = spawn(chrome, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      `--virtual-time-budget=${budget}`,
      '--dump-dom',
      url
    ], { cwd: root });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
    }, 42000);
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', () => {
      clearTimeout(timer);
      resolve(stdout || stderr);
    });
  });
}

async function runMode(mode, page, budget, retorno) {
  const chrome = chromeBin();
  assert.ok(chrome, 'Hace falta Chrome para comprobar la activación tras el pago');
  const { server, state } = await serve(mode);
  try {
    const port = server.address().port;
    const flag = retorno ? `&retorno=${retorno}` : '';
    const stdout = await dumpDom(
      chrome,
      `http://127.0.0.1:${port}/tests/claim_checkout_runner.html?mode=${mode}&page=${page}${flag}`,
      budget
    );
    assert.ok(state.claims.length, `${mode}: no se llamó a claim-checkout`);
    const payload = JSON.parse(state.claims[0].body);
    assert.equal(payload.session_id, SESSION_ID);
    assert.match(state.claims[0].contentType, /application\/json/);
    assert.match(stdout, /<title>PASS<\/title>/, stdout.slice(0, 1800));
    assert.doesNotMatch(stdout, /<title>FAIL<\/title>/);
    return state;
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('claim-checkout client posts the session with credentials and Spanish copy', () => {
  assert.match(script, /\/auth\/claim-checkout/);
  assert.match(script, /credentials: "include"/);
  assert.match(script, /session_id: sessionId/);
  assert.match(script, /CLAIM_SESSION_RE = \/\^cs_\[a-zA-Z0-9_\]\{8,120\}\$\//);
  assert.match(script, /history\.replaceState/);
  assert.match(script, /payment_pending|status === 202/);
  assert.match(script, /CLAIM_RETRY_MS = 1500/);
  assert.match(script, /CLAIM_MAX_ATTEMPTS = 10/);
  assert.match(script, /query\.get\("compra"\) === "ok" \|\| query\.get\("checkout"\) === "ok"/);
  assert.match(script, /purchaseReturnFlag/);
  [
    'Activando tu acceso a la guía…',
    'Tu guía ya está desbloqueada.',
    'Ya puedes leer todos los módulos y descargar las fichas.',
    'También te hemos enviado un enlace de acceso a tu correo para entrar desde otros dispositivos.',
    'El acceso ya está activado. Abre el enlace que te ha llegado al correo o pide uno nuevo más abajo.',
    'applyEntitledUi(data)'
  ].forEach((phrase) => assert.ok(script.includes(phrase), phrase));
  assert.doesNotMatch(script, /enlace mágico/);
  const visible = [
    'Activando tu acceso a la guía…',
    'Tu guía ya está desbloqueada.',
    'enlace de acceso'
  ].join(' ').toLowerCase();
  ['stripe', 'checkout', 'session', 'email', 'magic'].forEach((word) => {
    assert.equal(visible.includes(word), false, word);
  });
});

test('returning checkout session claims access and unlocks the guide', async () => {
  await runMode('success', 'landing', 12000);
});

test('returning embedded checkout=ok session claims access and unlocks the guide', async () => {
  await runMode('success', 'landing', 12000, 'checkout');
});

test('pending payment retries until the claim succeeds', async () => {
  const state = await runMode('retry', 'landing', 16000);
  assert.ok(state.claims.length >= 3);
});

test('already claimed session checks the current access cookie', async () => {
  const signedIn = await runMode('claimed-in', 'landing', 12000);
  assert.ok(signedIn.me >= 1);
  await runMode('claimed-out', 'landing', 12000);
});

test('expired claim and network errors fall back to the email access link', async () => {
  await runMode('expired', 'landing', 12000);
  await runMode('network', 'landing', 12000);
});
