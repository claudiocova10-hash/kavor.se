const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const core = require('../analytics-core.js');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const hub = 'handhavandefel-husbil.html';
const pages = Array.from(read(hub).matchAll(/<a class="system-card" href="([^"]+)"/g), m => m[1]);
const locations = Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]);

test('Guiderna har egna adresser, söktexter och länkar utan JavaScript', () => {
  assert.equal(new Set(pages).size, 4);
  assert.equal(new Set(locations).size, locations.length);
  const titles = new Set(), descriptions = new Set();
  for (const file of [hub, ...pages]) {
    const url = 'https://kavor.se/' + file;
    const html = read(file);
    assert.ok(locations.includes(url));
    assert.ok(read('index.html').includes('href="' + file + '"'));
    assert.equal(html.match(/<h1>/g)?.length, 1);
    assert.doesNotMatch(html, /noindex/);
    assert.equal(html.match(/rel="canonical" href="([^"]+)"/)?.[1], url);
    assert.equal(html.match(/property="og:url" content="([^"]+)"/)?.[1], url);
    titles.add(html.match(/<title>(.+)<\/title>/)[1]);
    descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
    if (file === hub) continue;
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+)<\/script>/)[1]);
    assert.equal(schema['@type'], 'BreadcrumbList');
    assert.deepEqual(schema.itemListElement.map(item => item.item),
      ['https://kavor.se/', 'https://kavor.se/' + hub, url]);
    for (const item of schema.itemListElement) assert.ok(html.includes('>' + item.name + '<'));
  }
  assert.equal(titles.size, pages.length + 1);
  assert.equal(descriptions.size, pages.length + 1);
});

test('Varje märkeslänk går till rätt modell, förklaring och tillverkarens manual', () => {
  const brands = {
    alde: ['3020 HE', 'products.alde.se', [27, 105]],
    truma: ['CP plus', 'www.truma.com', [26]],
    webasto: ['Air Top 2000 ST', 'dealers.webasto.com', [7]],
    dometic: ['RMD10.5T', 'documents.dometic.com', [234]],
    thetford: ['N4000', 'www.thetford.com', [21]],
  };
  for (const [brand, [model, host, pdfPages]] of Object.entries(brands)) {
    const file = read(hub).match(new RegExp('href="([^"]+\\.html)#' + brand + '"'))?.[1];
    assert.ok(pages.includes(file), brand);
    const html = read(file);
    assert.ok(html.includes('href="#' + brand + '"'));
    const block = html.split('<h3 id="' + brand + '">')[1].split(/<h3|<\/section>/)[0];
    assert.ok(block.split('</h3>')[0].includes(model), model);
    assert.match(block, /<dt[^>]*>[^<]+<\/dt>\s*<dd>[^<]+<\/dd>/);
    const manuals = Array.from(block.matchAll(/<a class="manual" href="([^"]+)"/g), m => new URL(m[1]));
    assert.deepEqual(manuals.map(url => url.hash), pdfPages.map(n => '#page=' + n));
    for (const url of manuals) assert.equal(url.origin, 'https://' + host);
  }
});

test('Kyl- och värmeguiderna länkar mellan modellhjälpen och felkoderna', () => {
  const guides = ['kylskap-kyler-inte-husbil-husvagn.html', 'varmen-fungerar-inte-husbil-husvagn.html'];
  for (const file of guides) {
    const html = read(file);
    assert.ok(read(hub).includes('href="' + file + '#typskylt"'), file);
    assert.equal(html.match(/id="typskylt"/g)?.length, 1, file);
    assert.match(html, /<nav class="code-links"[^>]*>[\s\S]*?href="#typskylt">Hitta modellnumret<\/a>/);
    const section = html.split('id="typskylt"')[1].split('</section>')[0];
    assert.match(section, /serienum(?:mer|ret)/i);
    assert.match(section, /href="#felkod"/);
    assert.match(html.split('id="felkod"')[1], /href="#typskylt"/);
  }
});

test('Alla märken och system har öppningsbara symtom med tre steg, nästa åtgärd och manual', () => {
  const brands = ['alde', 'truma', 'webasto', 'dometic', 'thetford'];
  const systems = { '12v': 4, bodelsbatteri: 5, vattenpump: 5 };
  for (const key of [...brands, ...Object.keys(systems)]) {
    const id = 'symtom-' + key;
    const file = read(hub).match(new RegExp('href="([^"]+\\.html)#' + id + '"'))?.[1];
    assert.ok(pages.includes(file), key);
    const html = read(file);
    assert.ok(html.includes('href="#' + id + '"'), key);
    const section = html.split('id="' + id + '"')[1].split('</section>')[0];
    if (brands.includes(key)) assert.ok(section.includes('href="#' + key + '"'), key);
    assert.match(section, /class="symptom-alert"/);
    assert.match(section, /href="https:\/\/[^"]+#page=\d+"/);
    const symptoms = [...section.matchAll(/<details>([\s\S]*?)<\/details>/g)];
    assert.ok(symptoms.length >= (systems[key] || 3), key);
    const labels = new Set();
    for (const [, body] of symptoms) {
      const label = body.match(/<summary>(.+)<\/summary>/)?.[1];
      assert.ok(label && !labels.has(label), key);
      labels.add(label);
      assert.match(body, /<ol>[\s\S]+<\/ol>\s*<p>[\s\S]+<\/p>/);
      assert.equal(body.match(/<li>[\s\S]+?<\/li>/g)?.length, 3, label);
    }
  }
});

test('El och vatten hänvisar till varandra när flera funktioner slutar fungera', () => {
  const power = '12v-bodelsbatteri-husbil-husvagn.html';
  const water = 'vattenpump-husbil-husvagn.html';
  assert.ok(read(power).includes('class="symptom-back" href="' + water + '#symtom-vattenpump"'));
  assert.ok(read(water).includes('class="symptom-back" href="' + power + '#symtom-12v"'));
});

test('Länkar inom guiderna pekar på unika avsnitt', () => {
  for (const file of [hub, ...pages]) {
    for (const [, dest, id] of read(file).matchAll(/href="([\w-]+\.html)?#([\w-]+)"/g)) {
      const html = read(dest || file);
      assert.equal(html.split(' id="' + id + '"').length, 2, file + ' → #' + id);
    }
  }
});

test('Köpguiden har fem avsnitt med fyra kontroller per fordonstyp och stabila id:n', () => {
  const file = 'kopguide-husbil-husvagn.html';
  const html = read(file);
  assert.ok(locations.includes('https://kavor.se/' + file));
  assert.ok(html.includes('href="' + file + '" aria-current="page">Köpguiden'));
  const groups = [...html.matchAll(/<details class="buy-group"[^>]*>([\s\S]*?)<\/details>/g)];
  assert.equal(groups.length, 5);
  const ids = new Set();
  for (const [, body] of groups) {
    const items = [...body.matchAll(/<label class="buy-item"(?: data-for="(\w+)")?>\s*<input type="checkbox" value="([^"]+)">/g)];
    for (const [, type, id] of items) {
      assert.ok(!type || ['husbil', 'husvagn'].includes(type));
      assert.ok(!ids.has(id), id);
      ids.add(id);
    }
    for (const kind of ['husbil', 'husvagn']) {
      assert.equal(items.filter(([, type]) => !type || type === kind).length, 4);
    }
  }
});

test('Guider mäts först efter samtycke, med separata butiksklick', () => {
  for (const file of [...pages, 'batteriguide-husbil-husvagn.html', 'solceller-husbil-husvagn.html']) {
    const calls = [];
    const controller = core.create({
      url: 'https://kavor.se/' + file, id: 'G-ABC1234567', read: () => null,
      send: (...args) => calls.push(args), enableTag() {}, disableTag() {},
      clearCookies() {}, loadTag() {}, save() {}
    });
    controller.boot();
    assert.equal(calls.length, 0);
    controller.decide('granted');
    for (const [, href] of read(file).matchAll(/href="([^"]+)" data-analytics-position="guide"/g)) {
      controller.trackStore(href, 'guide');
    }
    assert.deepEqual(calls.filter(c => c[0] === 'event').map(c => c[1]),
      ['app_store_click', 'play_store_click']);
  }
});
