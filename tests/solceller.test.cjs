const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { sitesByCountry, sunlight, parseDecimal, estimate } = require('../solceller.js');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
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
