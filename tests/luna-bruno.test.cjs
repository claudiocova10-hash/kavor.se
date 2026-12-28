const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('Episode 1 is playable on each series page with matching links and subtitle tracks', () => {
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.match(html, /id="luna-och-brunos-resor"/);
    const episode = html.match(/<article [^>]*id="luna-bruno-01"[^>]*>[^]*?<\/article>/)?.[0];
    assert.ok(episode, lang);
    const video = episode.match(/<video[^>]*>/)?.[0];
    assert.match(video, /controls/);
    assert.match(video, /playsinline/);
    assert.doesNotMatch(video, /autoplay|muted/);
    assert.match(episode, /href="https:\/\/www.facebook.com\/reel\/1521450039833104"/);
    assert.match(episode, /href="https:\/\/www.instagram.com\/p\/DhKyvGYhXE9\/"/);
    for (const [, file] of video.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...episode.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(t => t[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /^WEBVTT\s+00:/);
    }
  }
});

test('Episode 2 is published as one complete release, ahead of episode 1', () => {
  const dir = path.join(root, 'assets/luna-bruno');
  const released = fs.existsSync(path.join(dir, '02-vilken-otur.mp4'));
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.equal(html.includes('id="luna-bruno-02"'), released);
    if (!released) continue;
    const block = fs.readFileSync(path.join(dir, '02-' + lang + '.html'), 'utf8');
    assert.ok(html.includes(block) && html.indexOf(block) < html.indexOf('id="luna-bruno-01"'));
    const hash = require('node:crypto').createHash('sha256').update(block).digest('base64');
    assert.ok(fs.readFileSync(path.join(root, 'luna-bruno.js'), 'utf8').includes(hash));
    assert.match(block, /playsinline controls preload="none"/);
    assert.doesNotMatch(block, /autoplay|muted|DhKyvGYhXE9|1521450039833104/);
    assert.ok(block.includes('href="https://www.facebook.com/reel/1183138997974553"'));
    assert.ok(block.includes('href="https://www.instagram.com/p/DhQboO1FOHk/"'));
    for (const [, file] of block.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...block.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(track => track[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.equal(fs.readFileSync(path.join(root, file), 'utf8').split(' --> ').length, 10);
    }
  }
});

test('Episode 3 is published as one complete release, ahead of episode 2', () => {
  const script = fs.readFileSync(path.join(root, 'luna-bruno.js'), 'utf8');
  assert.ok(script.includes("premiere('03', '02', '2026-12-28T17:00:00Z'"));
  const dir = path.join(root, 'assets/luna-bruno');
  const released = fs.existsSync(path.join(dir, '03-det-piper.mp4'));
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.equal(html.includes('id="luna-bruno-03"'), released);
    if (!released) continue;
    const block = fs.readFileSync(path.join(dir, '03-' + lang + '.html'), 'utf8');
    assert.ok(html.includes(block) && html.indexOf(block) < html.indexOf('id="luna-bruno-02"'));
    const hash = require('node:crypto').createHash('sha256').update(block).digest('base64');
    assert.ok(script.includes(hash));
    assert.match(block, /playsinline controls preload="none"/);
    assert.doesNotMatch(block, /autoplay|muted|DhKyvGYhXE9|1521450039833104/);
    assert.doesNotMatch(block, /1183138997974553|DhQboO1FOHk/);
    assert.match(block, /href="https:\/\/www\.facebook\.com\//);
    assert.match(block, /href="https:\/\/www\.instagram\.com\//);
    assert.match(block, /aria-labelledby="series-title-03 episode-03"/);
    assert.ok(block.includes('src="/assets/luna-bruno/03-' + (lang === 'sv' ? 'det-piper' : lang) + '.mp4"'));
    for (const [, file] of block.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...block.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(track => track[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.equal(fs.readFileSync(path.join(root, file), 'utf8').split(' --> ').length, 19);
    }
  }
});

test('Episode 4 is published as one complete release, ahead of episode 3', () => {
  const script = fs.readFileSync(path.join(root, 'luna-bruno.js'), 'utf8');
  assert.ok(script.includes("premiere('04', '03', '2027-01-04T17:00:00Z'"));
  const dir = path.join(root, 'assets/luna-bruno');
  const released = fs.existsSync(path.join(dir, '04-det-ar-svinkallt.mp4'));
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.equal(html.includes('id="luna-bruno-04"'), released);
    if (!released) continue;
    const block = fs.readFileSync(path.join(dir, '04-' + lang + '.html'), 'utf8');
    const previous = html.includes('id="luna-bruno-03"') ? '03' : '02';
    assert.ok(html.includes(block) && html.indexOf(block) < html.indexOf('id="luna-bruno-' + previous + '"'));
    const hash = require('node:crypto').createHash('sha256').update(block).digest('base64');
    assert.ok(script.includes(hash));
    assert.match(block, /playsinline controls preload="none"/);
    assert.doesNotMatch(block, /autoplay|muted|DhKyvGYhXE9|1521450039833104/);
    assert.doesNotMatch(block, /1183138997974553|DhQboO1FOHk/);
    assert.match(block, /href="https:\/\/www\.facebook\.com\//);
    assert.match(block, /href="https:\/\/www\.instagram\.com\//);
    assert.match(block, /aria-labelledby="series-title-04 episode-04"/);
    assert.ok(block.includes('src="/assets/luna-bruno/04-' + (lang === 'sv' ? 'det-ar-svinkallt' : lang) + '.mp4"'));
    for (const [, file] of block.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...block.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(track => track[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.equal(fs.readFileSync(path.join(root, file), 'utf8').split(' --> ').length, 16);
    }
  }
});

test('New Year special is published as one complete release, ahead of episode 3', () => {
  const script = fs.readFileSync(path.join(root, 'luna-bruno.js'), 'utf8');
  assert.ok(script.includes("premiere('03b', '03', '2026-12-31T17:00:00Z'"));
  const dir = path.join(root, 'assets/luna-bruno');
  const released = fs.existsSync(path.join(dir, '03b-nyarsloftet.mp4'));
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.equal(html.includes('id="luna-bruno-03b"'), released);
    if (!released) continue;
    const block = fs.readFileSync(path.join(dir, '03b-' + lang + '.html'), 'utf8');
    const previous = html.includes('id="luna-bruno-03"') ? '03' : '02';
    assert.ok(html.includes(block) && html.indexOf(block) < html.indexOf('id="luna-bruno-' + previous + '"'));
    if (html.includes('id="luna-bruno-04"')) {
      assert.ok(html.indexOf('id="luna-bruno-04"') < html.indexOf(block));
    }
    assert.equal(html.split('id="luna-bruno-03b"').length, 2);
    const hash = require('node:crypto').createHash('sha256').update(block).digest('base64');
    assert.ok(script.includes(hash));
    assert.match(block, /playsinline controls preload="none"/);
    assert.doesNotMatch(block, /autoplay|muted|DhKyvGYhXE9|1521450039833104/);
    assert.doesNotMatch(block, /1183138997974553|DhQboO1FOHk/);
    assert.match(block, /href="https:\/\/www\.facebook\.com\//);
    assert.match(block, /href="https:\/\/www\.instagram\.com\//);
    assert.match(block, /aria-labelledby="series-title-03b episode-03b"/);
    assert.ok(block.includes('src="/assets/luna-bruno/03b-' + (lang === 'sv' ? 'nyarsloftet' : lang) + '.mp4"'));
    for (const [, file] of block.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...block.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(track => track[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.equal(fs.readFileSync(path.join(root, file), 'utf8').split(' --> ').length, 11);
    }
  }
});

test('Episode 5 is published as one complete release, ahead of previous episodes', () => {
  const script = fs.readFileSync(path.join(root, 'luna-bruno.js'), 'utf8');
  assert.ok(script.includes("premiere('05', '04', '2027-01-11T17:00:00Z'"));
  const dir = path.join(root, 'assets/luna-bruno');
  const released = fs.existsSync(path.join(dir, '05-har-du-glomt-nat.mp4'));
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.equal(html.includes('id="luna-bruno-05"'), released);
    if (!released) continue;
    const block = fs.readFileSync(path.join(dir, '05-' + lang + '.html'), 'utf8');
    assert.ok(html.includes(block));
    for (const id of ['04','03b','03','02']) {
      const pos = html.indexOf('id="luna-bruno-' + id + '"');
      if (pos >= 0) assert.ok(html.indexOf(block) < pos);
    }
    assert.equal(html.split('id="luna-bruno-05"').length, 2);
    const hash = require('node:crypto').createHash('sha256').update(block).digest('base64');
    assert.ok(script.includes(hash));
    assert.match(block, /playsinline controls preload="none"/);
    assert.doesNotMatch(block, /autoplay|muted|DhKyvGYhXE9|1521450039833104/);
    assert.doesNotMatch(block, /1183138997974553|DhQboO1FOHk/);
    assert.match(block, /href="https:\/\/www\.facebook\.com\//);
    assert.match(block, /href="https:\/\/www\.instagram\.com\//);
    assert.match(block, /aria-labelledby="series-title-05 episode-05"/);
    assert.ok(block.includes('src="/assets/luna-bruno/05-' + (lang === 'sv' ? 'har-du-glomt-nat' : lang) + '.mp4"'));
    for (const [, file] of block.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...block.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(track => track[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.equal(fs.readFileSync(path.join(root, file), 'utf8').split(' --> ').length, 15);
    }
  }
});

test('Episode 6 is published as one complete release, ahead of previous episodes', () => {
  const script = fs.readFileSync(path.join(root, 'luna-bruno.js'), 'utf8');
  assert.ok(script.includes("premiere('06', '05', '2027-01-18T17:00:00Z'"));
  const dir = path.join(root, 'assets/luna-bruno');
  const released = fs.existsSync(path.join(dir, '06-dromhusbilen.mp4'));
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    assert.equal(html.includes('id="luna-bruno-06"'), released);
    if (!released) continue;
    const block = fs.readFileSync(path.join(dir, '06-' + lang + '.html'), 'utf8');
    assert.ok(html.includes(block));
    for (const id of ['05','04','03b','03','02']) {
      const pos = html.indexOf('id="luna-bruno-' + id + '"');
      if (pos >= 0) assert.ok(html.indexOf(block) < pos);
    }
    assert.equal(html.split('id="luna-bruno-06"').length, 2);
    const hash = require('node:crypto').createHash('sha256').update(block).digest('base64');
    assert.ok(script.includes(hash));
    assert.match(block, /playsinline controls preload="none"/);
    assert.doesNotMatch(block, /autoplay|muted|DhKyvGYhXE9|1521450039833104/);
    assert.doesNotMatch(block, /1183138997974553|DhQboO1FOHk/);
    assert.match(block, /href="https:\/\/www\.facebook\.com\//);
    assert.match(block, /href="https:\/\/www\.instagram\.com\//);
    assert.match(block, /aria-labelledby="series-title-06 episode-06"/);
    assert.ok(block.includes('src="/assets/luna-bruno/06-' + (lang === 'sv' ? 'dromhusbilen' : lang) + '.mp4"'));
    for (const [, file] of block.matchAll(/(?:poster|src)="([^"]+)"/g)) {
      assert.ok(fs.statSync(path.join(root, file)).size > 0);
    }
    const tracks = [...block.matchAll(/<track [^>]*srclang="(\w+)"[^>]*src="([^"]+)"( default)?>/g)];
    assert.deepEqual(tracks.map(track => track[1]), ['sv', 'en', 'es']);
    for (const [, code, file, selected] of tracks) {
      assert.equal(selected, undefined);
      assert.equal(fs.readFileSync(path.join(root, file), 'utf8').split(' --> ').length, 16);
    }
  }
});

test('The archive has its own nav item and all videos live off the homepage', () => {
  for (const prefix of ['', 'en', 'es']) {
    const read = f => fs.readFileSync(path.join(root,prefix,f),'utf8');
    const home = read('index.html');
    assert.doesNotMatch(home, /<video\b|class="episode"|luna-bruno\.js/);
    assert.ok(home.includes('/series-redirect.js'));
    for (const file of fs.readdirSync(path.join(root,'en')).filter(f=>f.endsWith('.html'))) {
      const nav = read(file).match(/<nav class="nav".*?<\/nav>/s)[0];
      assert.equal(nav.split('href="luna-och-brunos-resor.html"').length,2);
    }
    const archive = read('luna-och-brunos-resor.html');
    assert.match(archive,/class="series-tab" aria-current="page"/);
    assert.equal(archive.split('<h1 ').length,2);
    assert.equal(archive.split('<video ').length - 1,8);
  }
});

test('Old links retain the chosen episode, language and query parameters', () => {
  const script=fs.readFileSync(path.join(root,'series-redirect.js'),'utf8');
  for(const hash of ['#luna-och-brunos-resor','#luna-bruno-03b','#funktioner']){
    let result=null;
    const location={hash,search:'?ref=fb',href:'https://kavor.se/en/?ref=fb'+hash,replace:url=>{result=url}};
    require('node:vm').runInNewContext(script,{URL,location,window:{addEventListener(){}}});
    assert.equal(result,hash==='#funktioner'?null:'https://kavor.se/en/luna-och-brunos-resor.html?ref=fb'+(hash.endsWith('resor')?'':hash));
  }
});

test('All eight films follow the page language, with episode 7 first and optional captions', () => {
  const sources = new Set();
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'luna-och-brunos-resor.html'), 'utf8');
    const articles = [...html.matchAll(/<article class="episode" id="luna-bruno-(\w+)"[^>]*>([^]*?)<\/article>/g)];
    assert.deepEqual(articles.map(m => m[1]), ['07','06','05','04','03b','03','02','01']);
    for (const [, id, block] of articles) {
      const src = block.match(/<video[^>]+src="([^"]+)"/)[1];
      assert.ok(src.startsWith('/assets/luna-bruno/' + id + '-'));
      if (lang !== 'sv') assert.equal(src, '/assets/luna-bruno/' + id + '-' + lang + '.mp4');
      assert.ok(block.includes('href="' + src + '"'));
      assert.ok(fs.statSync(path.join(root, src)).size > 100000);
      sources.add(src);
      const poster = block.match(/poster="([^"]+)"/)[1];
      assert.ok(poster.startsWith('/assets/luna-bruno/' + id + '-'));
      assert.ok(fs.statSync(path.join(root, poster)).size);
      assert.doesNotMatch(block, /<track[^>]+ default/);
      assert.ok(block.includes('kind="captions" srclang="' + lang + '"'));
      assert.match(block, /playsinline controls preload="none"/);
      for (const track of ['sv','en','es']) {
        const file = '/assets/luna-bruno/' + id + '-' + track + '.vtt';
        assert.ok(block.includes('src="' + file + '"'));
        assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /^WEBVTT\s+00:/);
      }
    }
  }
  assert.equal(sources.size, 24);
});
