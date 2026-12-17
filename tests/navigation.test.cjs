const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const pages = ['index.html', 'handhavandefel-husbil.html', 'account.html', 'support.html', 'activate.html', 'privacy.html',
  'varmen-fungerar-inte-husbil-husvagn.html',
  '12v-bodelsbatteri-husbil-husvagn.html',
  'vattenpump-husbil-husvagn.html',
  'kylskap-kyler-inte-husbil-husvagn.html',
];
const home = read('index.html');

function menu(html, file) {
  const nav = html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav, file);
  return Array.from(nav[1].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g),
    ([, href, label]) => [label, new URL(href, 'https://kavor.se/' + file).href]);
}

test('Alla publika sidor har samma sju menyval och fungerande länkar till startsidans avsnitt', () => {
  const expected = menu(home, '');
  assert.equal(expected.length, 7);
  for (const [, href] of expected) {
    const { hash, pathname } = new URL(href);
    if (hash) {
      assert.equal(pathname, '/');
      assert.ok(home.includes(`id="${hash.slice(1)}"`), href);
    } else {
      assert.ok(pages.includes(pathname.slice(1)), href);
    }
  }
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /href="navigation\.css[?"]/);
    assert.deepEqual(menu(html, page === 'index.html' ? '' : page), expected, page);
  }
});

test('Alla publika sidor visar Kavors bildspel och samma tre publika profillänkar', () => {
  const expected = [
    ['Facebook', 'https://www.facebook.com/profile.php?id=61592559572999'],
    ['Instagram', 'https://www.instagram.com/kavor.se/'],
    ['LinkedIn', 'https://www.linkedin.com/company/kavor-app/'],
  ];
  for (const file of pages) {
    const html = read(file);
    assert.match(html, /href="appearance\.css[?"]/);
    assert.match(html, /src="appearance\.js[?"]/);
    assert.equal(html.match(/class="scenery"/g)?.length, 1, file);
    const strip = html.match(/<div class="social-track">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(strip?.includes('Följ oss på'), file);
    const links = Array.from(strip.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g),
      ([, href, label]) => [label, href]);
    assert.deepEqual(links, expected, file);
  }
});
