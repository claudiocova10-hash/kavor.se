const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pages = fs.readdirSync(path.join(root, 'en')).filter(f => f.endsWith('.html'));
const base = 'https://kavor.se';
const routes = [['sv','/'],['en','/en/'],['es','/es/']];
const sitemap = read('sitemap.xml');

test('All 14 public pages link to the same page in all three languages', () => {
  assert.equal(pages.length, 14);
  for (const f of pages) for (const [lang, prefix] of routes) {
    const slug = f === 'index.html' ? '' : f;
    const url = base + prefix + slug;
    const html = read(prefix + f);
    const nav = html.match(/<nav class="nav".*?<\/nav>/s)?.[0];
    assert.equal(nav?.match(/href="foretag.html"/g)?.length, 1, url);
    assert.ok(html.includes('<html lang="'+lang+'">'),url);
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),url);
    const menu = html.match(/<div class="lang-pick".*?<\/div>/s)?.[0];
    assert.equal(menu?.match(/aria-current="true"/g)?.length, 1, url);
    for(const [code, part] of routes) {
      assert.ok(menu.includes('lang="'+code+'" hreflang="'+code+'" href="'+part+slug+'"'),url);
      assert.ok(html.includes('rel="alternate" hreflang="'+code+'" href="'+base+part+slug+'"'),url);
    }
    const privateForm = ['account.html','activate.html'].includes(f);
    assert.equal(html.includes('noindex'),privateForm,url);
    assert.equal(sitemap.includes('<loc>'+url+'</loc>'), !privateForm,url);
    assert.doesNotMatch(html,/Lokal förhandsvisning|Local preview|127\.0\.0\.1/);
    if (privateForm) {
      assert.match(html,/src="\/?account-config\.js"/);
      assert.match(html,/src="\/?account\.js\?/);
      assert.match(html,/src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase/);
      assert.doesNotMatch(html,/<(?:button|input)\s+disabled/);
    }
  }
});

test('The app preview on each homepage matches its language', () => {
  for (const [lang, prefix] of routes) {
    const html = read(prefix + 'index.html');
    const src = html.match(/<figure class="phone-preview">[^]*?<img src="([^"]+)"/)?.[1];
    assert.equal(new URL(src, base + prefix).pathname, '/assets/images/app-home-' + lang + '.jpg');
  }
});

test('Local resources, links and fragments resolve without crossing languages', () => {
  for (const f of pages) for (const [lang, prefix] of routes) {
    const html = read(prefix+f);
    const url = base+prefix+f;
    for(const [,value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|tel:)/.test(value)) continue;
      const link = new URL(value,url);
      const target = link.pathname+(link.pathname.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(path.join(root,target)),url+' → '+value);
      if (link.hash) assert.ok(read(target).includes('id="'+link.hash.slice(1)+'"'),url+' → '+value);
      if (target.endsWith('.js')) new vm.Script(read(target));
    }
    for (const [,attrs,href] of html.matchAll(/<a\s+([^>]*?)href="([^"]+)"/g)) {
      if (attrs.includes('hreflang=')) continue;
      const link = new URL(href,url);
      if (link.origin===base && !link.pathname.startsWith('/assets/')) assert.equal((/^\/(en|es)\//.exec(link.pathname)?.[1] || 'sv'),lang,url+' → '+href);
    }
  }
});

test('Translations do not change locations, solar data or calculation results', () => {
  const sv = require('../solceller.js');
  for (const other of [require('../en/solceller.js'),require('../es/solceller.js')]) {
    assert.deepEqual(sv.sitesByCountry,other.sitesByCountry);
    assert.deepEqual(sv.sunlight,other.sunlight);
    for (const values of Object.values(sv.sunlight)) for (const hours of values) {
      const settings = {watts:240,volts:14,loss:20,shade:10,hours};
      assert.deepEqual(sv.estimate(settings), other.estimate(settings));
    }
  }
});
