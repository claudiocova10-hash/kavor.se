const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const pages = ['index.html', 'handhavandefel-husbil.html', 'account.html', 'support.html', 'activate.html', 'privacy.html',
  'varmen-fungerar-inte-husbil-husvagn.html',
  '12v-bodelsbatteri-husbil-husvagn.html',
  'batteriguide-husbil-husvagn.html',
  'solceller-husbil-husvagn.html',
  'vattenpump-husbil-husvagn.html',
  'kylskap-kyler-inte-husbil-husvagn.html',
  'kopguide-husbil-husvagn.html',
  'foretag.html',
];
const home = read('index.html');

function menu(html, file) {
  const nav = html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav, file);
  return Array.from(nav[1].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g),
    ([, href, label]) => [label, new URL(href, 'https://kavor.se/' + file).href]);
}

test('Alla publika sidor har samma tio menyval, inklusive För företag', () => {
  const expected = menu(home, '');
  assert.equal(expected.length, 10);
  assert.deepEqual(expected[5], ['För företag', 'https://kavor.se/foretag.html']);
  assert.deepEqual(expected.slice(2, 4), [
    ['Lär &amp; förstå', 'https://kavor.se/#lar-och-forsta'],
    ['Felsökning', 'https://kavor.se/handhavandefel-husbil.html'],
  ]);
  assert.deepEqual(expected.filter(([label]) => label === 'Köpguiden'),
    [['Köpguiden', 'https://kavor.se/kopguide-husbil-husvagn.html']]);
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

test('Bildspelets fotograf har en egen Instagramlänk i sidfoten på varje publik sida', () => {
  for (const file of pages) {
    const html = read(file);
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer?.includes('Bakgrundsfoto:'), file);
    assert.equal(html.match(/href="https:\/\/www\.instagram\.com\/photoeditc\.c\/"/g)?.length, 1, file);
    assert.match(footer, /<a href="https:\/\/www\.instagram\.com\/photoeditc\.c\/"[^>]*rel="noopener noreferrer"[^>]*>@photoeditc\.c<\/a>/, file);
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
