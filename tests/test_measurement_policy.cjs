const test = require('node:test');
const assert = require('node:assert/strict');
const p = require('../assets/measurement-policy.js');
const location = (path, host='logopedavalencia.com') => ({protocol:'https:',hostname:host,pathname:path});

test('measurement never activates on PR previews or proposal pages', () => {
  assert.equal(p.isProduction(location('/','lv-pr-153.example.workers.dev')), false);
  assert.equal(p.isProduction(location('/propuestas/cercana/')), false);
  assert.equal(p.isProduction(location('/')), true);
  assert.equal(p.isProduction({...location('/'),protocol:'http:'}), false);
});
test('clinical paths and identifying query parameters do not enter context', () => {
  const context = p.context(location('/tartamudez-2/?email=persona@example.com'), 'https://www.google.es/search?q=nombre+apellido+ictus');
  assert.equal(context.page_group,'services');
  assert.equal(context.page_referrer,'https://www.google.es/');
  assert.equal(context.page_location,'https://logopedavalencia.com/measurement/services/');
  for(const forbidden of ['tartamudez','email','persona@example.com','apellido','ictus']) assert.ok(!JSON.stringify(context).includes(forbidden));
});
test('arbitrary campaigns and referrers are omitted', () => {
  assert.deepEqual(p.attribution('?utm_source=nombre_apellido&utm_campaign=diagnostico&utm_term=privado'),{});
  assert.deepEqual(p.attribution('?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile'),{campaign_source:'google',campaign_medium:'organic',campaign_name:'google_business_profile'});
  assert.equal(p.context(location('/'), 'https://private.example/patient/123').page_referrer,'');
});
test('contact events contain no phone number, message text, destination or diagnosis', () => {
  const event = p.contactEvent('https://wa.me/34670713243?text=Consulta%20personal',location('/dano-cerebral-ictus/'));
  assert.deepEqual(event,{name:'click_whatsapp',parameters:{page_group:'services'}});
  assert.equal(p.contactChannel('https://wa.me.attacker.example/123'),null);
  assert.equal(p.contactChannel('tel:+34670713243'),'phone');
});
test('invalid, future, stale and previous-version choices require renewed consent', () => {
  const now=100000000000;
  assert.equal(p.consent('bad',now,1),null);
  assert.equal(p.consent(JSON.stringify({version:1,timestamp:now+1,analytics:true}),now,1),null);
  assert.equal(p.consent(JSON.stringify({version:1,timestamp:now-p.CONSENT_AGE_MS,analytics:true}),now,1),null);
  assert.equal(p.consent(JSON.stringify({version:0,timestamp:now,analytics:true}),now,1),null);
  assert.equal(p.consent(JSON.stringify({version:1,timestamp:now,analytics:false}),now,1),false);
});
