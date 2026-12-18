const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pages = fs.readdirSync(path.join(root, 'en')).filter(f => f.endsWith('.html'));
const base = 'https://kavor.se';
const routes = [['sv','/'],['en','/en/']];
const sitemap = read('sitemap.xml');

test('All 13 public pages link to the same page in both languages', () => {
  assert.equal(pages.length, 13);
  for (const f of pages) for (const [lang, prefix] of routes) {
    const slug = f === 'index.html' ? '' : f;
    const url = base + prefix + slug;
    const html = read(prefix + f);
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
      if (link.origin===base) assert.equal(link.pathname.startsWith('/en/'),lang==='en',url+' → '+href);
    }
  }
});

test('Translations do not change locations, solar data or calculation results', () => {
  const sv = require('../solceller.js'), en = require('../en/solceller.js');
  assert.deepEqual(sv.sitesByCountry,en.sitesByCountry);
  assert.deepEqual(sv.sunlight,en.sunlight);
  for (const values of Object.values(sv.sunlight)) for (const hours of values) {
    const settings = {watts:240,volts:14,loss:20,shade:10,hours};
    assert.deepEqual(sv.estimate(settings), en.estimate(settings));
  }
});
