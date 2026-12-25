const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'assets/guias.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/guias.css'), 'utf8');

test('opinion form talks to the deployed guias endpoints with credentials', () => {
  assert.match(script, /\/opinion\?slug=/);
  assert.match(script, /GUIDE_API \+ "\/opinion"/);
  assert.match(script, /credentials: "include"/);
  assert.match(script, /"Content-Type": "application\/json"/);
  assert.match(script, /method: "POST"/);
});

test('opinion payload keeps rating as an integer from 1 to 5', () => {
  assert.match(script, /function selectedOpinionRating/);
  assert.match(script, /Number\.isInteger\(value\) && value >= 1 && value <= 5/);
  assert.match(script, /rating: rating/);
  assert.match(script, /JSON\.stringify\(payload\)/);
  assert.doesNotMatch(script, /rating:\s*String\(/);
  assert.doesNotMatch(script, /rating:\s*pressed/);
});

test('opinion form copy is Spanish and mounts only after module 6 unlocks', () => {
  [
    '¿Qué te ha parecido esta guía?',
    'Tu opinión me ayuda a mejorarla para otras familias. Te llevará menos de un minuto.',
    '1 · Poco útil',
    '5 · Muy útil',
    '¿Qué te ha resultado más útil?',
    '¿Qué mejorarías o echarías en falta?',
    'Autorizo a Laura a publicar mi comentario de forma anónima como testimonio en la web.',
    'Enviar opinión',
    'Actualizar opinión',
    'Gracias por compartir tu opinión. Puedes actualizarla cuando quieras.',
    'maxLength = OPINION_MAX'
  ].forEach((phrase) => assert.ok(script.includes(phrase), phrase));
  assert.match(script, /protectedModule\(\) !== "modulo-6"/);
  assert.match(script, /if \(!guideEntitled\) return;/);
  assert.match(script, /data-unlocked/);
  assert.match(script, /mountOpinionForm\(\)/);
  const opinionCopy = script.split('var OPINION_MAX', 2)[1].split('function showLockedState', 1)[0];
  assert.doesNotMatch(opinionCopy.toLowerCase(), /feedback/);
});

test('saved opinions prefill rating, text and testimonial checkbox', () => {
  assert.match(script, /data\.submitted === true && data\.opinion/);
  assert.match(script, /applySavedOpinion\(card, data\.opinion\)/);
  assert.match(script, /allow\.checked = opinion\.allow_testimonial === true/);
  assert.match(script, /submit\.textContent = "Actualizar opinión"/);
});

test('opinion card follows the square editorial design system', () => {
  assert.match(css, /\.guia-opinion \{/);
  assert.match(css, /background: #fcfcf8;/);
  assert.match(css, /border: 1px solid #c8c8bf;/);
  assert.match(css, /color: #30302e;/);
  assert.match(css, /\.guia-opinion-rating button\[aria-pressed="true"\]/);
  assert.match(css, /background: #f2b705;/);
  assert.doesNotMatch(css, /\.guia-opinion[^{]*\{[^}]*border-left:/);
  const radii = [...css.matchAll(/\.guia-opinion[\s\S]*?border-radius:\s*([^;}{]+)/g)];
  radii.forEach((match) => assert.equal(match[1].trim(), '0'));
});
