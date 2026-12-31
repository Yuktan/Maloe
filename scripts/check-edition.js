const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { scenes, films, texts, media } = require('../annual/archive-data/2026');
const root = path.resolve(__dirname, '..');
const assetDir = path.join(root, 'assets', 'annual', '2026');
const languages = [['zh','zh-CN',''], ['en','en','/en'], ['id','id','/id']];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const protectedContent = /(?:\/Users\/|[a-z0-9.-]+@[\w-]+\.[a-z]+|@[a-z0-9_]{3,}|\.local-tests|cdninstagram\.com|scontent\.|file:\/\/)/i;
const seconds = t => t.split(':').reduce((total, v) => 60 * total + Number(v), 0);

// Only the approved derivatives and their matching public posters belong in this folder.
const approved = ['cover.jpg', 'cover-id.jpg', 'cover-en.jpg', 'ginkgo-cover.webp'];
for (const y of [2021,2023,2024,2025,2026]) approved.push(`year-${y}.webp`);
for (const [key, [,motion]] of Object.entries(media)) {
  approved.push(`${key}.webp`);
  if (motion) approved.push(`${key}.mp4`, `${key}.webm`);
}
for (const {key,time} of films) {
  approved.push(`${key}.mp4`, `${key}-lite.mp4`, `${key}.webm`);
  const dir = `streams/${key}`;
  const playlist = name => fs.readFileSync(path.join(assetDir,dir,name+'.m3u8'),'utf8');
  const master = playlist('index');
  approved.push(dir+'/index.m3u8');
  let timeline;
  for (const quality of ['lite','hd']) {
    assert.ok(master.includes('\n'+quality+'.m3u8\n'));
    const variant = playlist(quality);
    const init = `init-${quality}.mp4`;
    assert.ok(variant.includes(`#EXT-X-MAP:URI="${init}"`) && variant.trim().endsWith('#EXT-X-ENDLIST'));
    approved.push(dir+'/'+quality+'.m3u8',dir+'/'+init);
    const durations = [...variant.matchAll(/#EXTINF:([\d.]+),\r?\n([\w-]+\.m4s)/g)].map(([,length,file],i)=>{
      assert.equal(file,`${quality}-${String(i).padStart(2,'0')}.m4s`);
      approved.push(dir+'/'+file);
      return Number(length);
    });
    assert.equal(durations.reduce((a,b)=>a+b,0),seconds(time),key+' stream length');
    if (timeline) assert.deepEqual(durations,timeline,key+' quality switch points');
    timeline=durations;
  }
}
function publicFiles(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).filter(entry=>entry.name!=='.DS_Store').flatMap(entry=>{
    const full=path.join(dir,entry.name);
    return entry.isDirectory()?publicFiles(full):path.relative(assetDir,full).split(path.sep).join('/');
  });
}
assert.deepEqual(publicFiles(assetDir).sort(), approved.sort(), 'Check public media list');
assert.deepEqual(scenes.flatMap(s => s[4]).sort(), Object.keys(media).sort());
for (const name of approved) {
  const file = path.join(assetDir, name);
  const stat = fs.lstatSync(file);
  assert.ok(stat.isFile() && stat.size > 0 && stat.size < 25e6, name);
  if (name.endsWith('.webm')) {
    const bytes = fs.readFileSync(file);
    assert.ok(bytes.readUInt32BE(0) === 0x1a45dfa3 && bytes.includes('V_VP9'), `Invalid WebM: ${name}`);
    if (films.some(f => name === f.key+'.webm')) assert.ok(bytes.includes('A_OPUS'), `Missing audio: ${name}`);
  }
  if (name.startsWith('streams/')) continue;
  if (name.endsWith('.mp4')) {
    const bytes = fs.readFileSync(file);
    assert.ok(bytes.indexOf('ftyp') === 4 && bytes.indexOf('moov') > 0 && bytes.indexOf('moov') < bytes.indexOf('mdat'), `Not ready for streaming: ${name}`);
    // A previous 720p export advertised H.264 Level 6.2 and a zero-length last frame.
    const avc = bytes.indexOf('avcC');
    assert.ok(avc > 0 && bytes[avc + 7] <= 41, `Check H.264 level: ${name}`);
    const film = films.find(f => name === f.key+'.mp4' || name === f.key+'-lite.mp4');
    if (film) {
      const stts = bytes.indexOf('stts');
      assert.ok(stts > 0 && bytes.readUInt32BE(stts + 8) === 1, `Expected constant frame durations: ${name}`);
      assert.equal(bytes.readUInt32BE(stts + 12), seconds(film.time) * 30, `Check frame count: ${name}`);
      assert.ok(bytes.readUInt32BE(stts + 16) > 0, `Empty video frame: ${name}`);
    }
  }
}
const base = 'https://maloe.xyz';
function checkLinks(route, html) {
  for (const [, value] of html.matchAll(/(?:href|src|data-poster|data-lite|data-webm|data-hls|property="og:image" content)="((?:\/|#|https:\/\/maloe\.xyz\/)[^"]*)"/g)) {
    const url = new URL(value, base+route);
    if (url.origin !== base) continue;
    const local = url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(fs.existsSync(path.join(root, local)), `${route} links to missing ${value}`);
    if (url.hash && local.endsWith('.html')) {
      assert.ok(read(local).includes(`id="${url.hash.slice(1)}"`), `${route}: missing target ${value}`);
    }
  }
}
const timings = new Map();
for (const [key, lang, prefix] of languages) {
  const letter = read(prefix+'/annual/2026/index.html');
  assert.equal(texts[key].length, scenes.length);
  for (const url of ['/', '/annual/', '/annual/2026/', '/products/', '/products/restory/']) {
    const html = read(prefix+url+'index.html');
    checkLinks(prefix+url,html);
    if (url==='/' || url==='/annual/2026/') {
      assert.doesNotMatch(html,protectedContent);
      assert.doesNotMatch(html,/<(?:video|source)\b|(?:src|as)="(?:[^"]*\.(?:mp4|webm)\b|video")/, 'Do not prefetch video');
      for (const [link, key] of html.matchAll(/<a [^>]*href="\/assets\/annual\/2026\/([\w-]+)\.mp4[^"]*"[^>]*>/g)) {
        assert.ok(link.includes(`data-webm="/assets/annual/2026/${key}.webm"`), `Missing alternate format: ${key}`);
        if (link.includes('data-film=')) assert.ok(link.includes(`data-hls="/assets/annual/2026/streams/${key}/index.m3u8"`), key);
      }
      assert.ok(html.includes(`href="${prefix}/products/restory/"`));
    }
    if (['/', '/products/restory/', '/annual/'].includes(url)) assert.ok(html.includes(`href="${prefix}/annual/2026/"`), url);
  }
  for (const [index,[anchor,,film,start,photos]] of scenes.entries()) {
    const section = letter.split(`<section id="${anchor}"`)[1]?.split('</section>')[0];
    assert.ok(section && section.includes(`data-film="${film}" data-at="${start}"`), `${key} #${anchor}${start}`);
    assert.ok(texts[key][index].every(s => s.trim().length));
    assert.deepEqual([...section.matchAll(/data-shot="([^"]+)"/g)].map(m=>m[1]), photos);
    for (const id of photos) assert.ok(media[id][2][key].trim().length, id);
  }
  for (const film of films) {
    assert.ok(letter.includes(`href="${film.source}"`), `Missing attribution: ${film.key}`);
    const cues = read(`annual/2026/${film.key}-${lang}.vtt`).trim().split(/\r?\n\r?\n/);
    assert.equal(cues.shift(),'WEBVTT');
    let last = 0;
    const starts = cues.map(block => {
      assert.doesNotMatch(block, protectedContent);
      const [time,...lines] = block.split(/\r?\n/);
      const [a,b] = time.split(' --> ').map(seconds);
      assert.ok(a === last && b > a && lines.join('').trim(), `${film.key} ${lang} ${time}${last}`);
      last = b;
      return a;
    });
    assert.equal(last,seconds(film.time));
    if (!timings.has(film.key)) timings.set(film.key, starts);
    assert.deepEqual(starts, timings.get(film.key));
    for (const [anchor,,name,start] of scenes) {
      if (name === film.key) assert.ok(starts.includes(start), `No matching cue for ${anchor}`);
    }
  }
}
console.log(`2026 · ${scenes.length} chapters · ${Object.keys(media).length} gallery items · ${approved.length} public assets · ${films.length * languages.length} caption tracks`);
