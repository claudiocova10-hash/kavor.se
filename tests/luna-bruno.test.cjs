const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('Episode 1 is playable on each homepage with matching links and subtitle tracks', () => {
  for (const lang of ['sv', 'en', 'es']) {
    const html = fs.readFileSync(path.join(root, lang === 'sv' ? '' : lang, 'index.html'), 'utf8');
    assert.match(html, /href="#luna-och-brunos-resor"/);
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
      assert.equal(Boolean(selected), code === lang && lang !== 'sv');
      assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /^WEBVTT\s+00:/);
    }
  }
});
