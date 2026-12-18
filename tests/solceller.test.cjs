const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { sitesByCountry, sunlight, parseDecimal, estimate } = require('../solceller.js');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const battery = 'batteriguide-husbil-husvagn.html';
const solar = 'solceller-husbil-husvagn.html';
const example = { watts: 200, hours: sunlight.Varberg[6], volts: 14, loss: 20, shade: 0 };

test('Solvärden för tolv månader och rätt enheter i Varbergsexemplet', () => {
  assert.ok(Object.keys(sitesByCountry).length >= 17);
  assert.ok(Object.keys(sunlight).length >= 47);
  for (const id of ['sun-country','sun-site']) assert.ok(read(solar).includes('id="' + id + '"'));
  for (const town of Object.keys(sunlight)) {
    assert.equal(sunlight[town].length, 12);
    assert.ok(sunlight[town].every(n => Number.isFinite(n) && n >= 0 && n <= 24));
    assert.ok(Object.values(sitesByCountry).some(group => group[town] === sunlight[town]));
  }
  const { wh, ah } = estimate(example);
  assert.ok(Math.abs(wh - 907.2) < 1e-8);
  assert.ok(Math.abs(ah - 64.8) < 1e-8);
  assert.equal(estimate({ ...example, volts: 28 }).ah, ah / 2);
});

test('Extra energibortfall räknas efter systemförlusten', () => {
  assert.equal(estimate({ ...example, shade: 10 }).wh, estimate(example).wh * 0.9);
  for (const overrides of [{ hours: 0 }, { loss: 100 }, { shade: 100 }]) {
    assert.deepEqual(estimate({ ...example, ...overrides }), { wh: 0, ah: 0 });
  }
});

test('Svenska decimaler och intervall; ogiltiga värden ger inget resultat', () => {
  for (const s of [' 13,8 ', '13.8']) assert.equal(parseDecimal(s, 1, 100), 13.8);
  assert.equal(parseDecimal('0', 0, 100), 0);
  for (const s of ['', ' ', '0', '-1', '101', '1e2', '1,2.3', '14V']) {
    assert.equal(parseDecimal(s, 1, 100), null);
  }
});

test('Energi är en egen ingång med två åtkomliga guider även utan skript', () => {
  const home = read('index.html');
  assert.match(home, /<h2>Så hjälper Kavor-appen dig steg för steg<\/h2>/);
  const section = home.split('id="lar-och-forsta"')[1].split('</section>')[0];
  assert.doesNotMatch(read('handhavandefel-husbil.html'), /#batteriguide/);
  for (const page of [solar, battery]) {
    const html = read(page);
    const url = 'https://kavor.se/' + page;
    assert.ok(section.includes('href="' + page + '"'));
    assert.ok(read('sitemap.xml').includes('<loc>' + url + '</loc>'));
    assert.ok(html.includes('rel="canonical" href="' + url + '"'));
    assert.ok(html.includes('href="/#lar-och-forsta" aria-current="true"'));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+)<\/script>/)[1]);
    assert.deepEqual(schema.itemListElement.map(item => item.item),
      ['https://kavor.se/', 'https://kavor.se/#lar-och-forsta', url]);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
      assert.equal(html.split(' id="' + id + '"').length, 2, id);
    }
  }
});

test('Bara gamla länkar till batteriguiden går vidare, inte felsökningen', () => {
  const redirects = [];
  let onHash;
  const location = { hash: '#symtom-bodelsbatteri', replace: to => redirects.push(to) };
  const window = { addEventListener(name, fn) { if (name === 'hashchange') onHash = fn; } };
  vm.runInNewContext(read('batterilank.js'), { location, window });
  assert.deepEqual(redirects, []);
  location.hash = '#batteriguide';
  onHash();
  assert.deepEqual(redirects, [battery + '#batteriguide']);
  assert.ok(read(battery).includes('id="batteriguide"'));
});
