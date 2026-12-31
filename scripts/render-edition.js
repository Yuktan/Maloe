const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const issue = require('../annual/archive-data/2026');
const { t, scenes, texts, films, media } = issue;
const shared = '/assets/annual/2026';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const L = {
  zh: { lang:'zh-CN', prefix:'', name:'陆肆捌', home:'陆肆捌首页', nav:'网站导航', annual:'年度盘点', film:'胶片影集', projects:'许愿开发', skip:'跳到正文', toTop:'回到页首' },
  en: { lang:'en', prefix:'/en', name:'Maloe.', home:'Maloe. home', nav:'Site navigation', annual:'Annual Reviews', film:'Film Archive', projects:'Vibe Coding', skip:'Skip to content', toTop:'Back to top' },
  id: { lang:'id', prefix:'/id', name:'Maloe.', home:'Beranda Maloe.', nav:'Navigasi situs', annual:'Catatan Tahunan', film:'Arsip Film', projects:'Vibe Coding', skip:'Lewati ke konten', toTop:'Kembali ke atas' }
};
const words = {
  read:t('读这封信','Read the letter','Baca suratnya'),
  watch:t('看短片','Watch','Tonton'),
  gallery:t('翻看照片','View photos','Lihat foto'),
  prior:t('上一张','Previous','Sebelumnya'),
  next:t('下一张','Next','Berikutnya'),
  close:t('关闭','Close','Tutup'),
  retry:t('重试','Try again','Coba lagi'),
  all:t('所有年份','All years','Semua tahun'),
  allPhotos:t('进入影集','Browse the archive','Buka arsip'),
  allProjects:t('所有作品','All projects','Semua karya'),
  from:t('一封写给自己的信','A letter to myself','Surat untuk diri sendiri'),
  jump:t('从这里看短片','Watch from here','Tonton mulai di sini'),
  contents:t('目录','Chapters','Bab'),
  films:t('放映室','Screening room','Ruang pemutaran'),
  afterword:t('关于这封信','About the letter','Tentang surat ini'),
  process:t('我把今年 247 天里发的 511 条 Instagram 限时动态交给了 RE:Story。AI 帮我读配文、找镜头，写成了这封信。这里放的是公开剪辑，名字和账号已隐去，几张手写信笺也换成了插画。','I gave RE:Story the 511 Instagram Stories I posted over 247 days this year. AI helped read the captions, select the shots and write this letter. In this public edit, names and handles are hidden, and drawings stand in for handwritten letters.','Kukumpulkan 511 Instagram Story dari 247 hari tahun ini di RE:Story. AI membantu membaca keterangan, memilih cuplikan, dan menulis surat ini. Di versi publik, nama dan akun disamarkan. Surat tulisan tangan diganti dengan ilustrasi.'),
  tool:t('看看 RE:Story','Explore RE:Story','Kenali RE:Story'),
  credit:t('两首配乐均由 Shane Ivers 创作，依 CC BY 4.0 授权，已截取、淡化并与现场声混音。','Music by Shane Ivers under CC BY 4.0. Excerpts trimmed, faded and mixed with location sound.','Musik karya Shane Ivers dengan lisensi CC BY 4.0. Cuplikan dipotong, volumenya diatur, lalu dipadukan dengan suara asli.'),
  prevYear:t('上一篇','Previous year','Tahun lalu'),
  author:t('陆肆捌的个人博客','Maloe.’s journal','Jurnal Maloe.'),
  siteTitle:t('陆肆捌 · 年度盘点、胶片与独立作品','Maloe. · Annual reviews, film and projects','Maloe. · Catatan tahunan, foto analog, dan karya'),
  byline:t('这里收着我的年终总结、拍过的胶片和自己做的小工具。','My year-end essays, photographs on film and little tools I build.','Tempatku menyimpan tulisan akhir tahun, foto analog, dan aplikasi buatanku.'),
  play:t('播放','Play','Putar'),
  restory:t('从一年的 Instagram 限时动态里，找出可以写进同一封信的几个瞬间。','A year of Instagram Stories becomes a letter and two short films.','Setahun Instagram Story, sepucuk surat, dan dua film pendek.'),
  filmcut:t('把双画幅胶片扫描件切开，按拍摄顺序排好。','Split paired half-frame scans and put the pictures back in sequence.','Pisahkan hasil pindai film setengah bingkai dan urutkan tiap foto.'),
  latest:t('2026 年度盘点','2026 Annual Review','Catatan Tahunan 2026'),
};
const pad = n => String(n).padStart(2,'0');
const play = '<svg class="play-mark" aria-hidden="true" viewBox="0 0 20 20"><path d="M5 2.7 17 10 5 17.3Z" fill="currentColor"/></svg>';
const arrow = '<span class="e-arrow" aria-hidden="true">↗</span>';
const point = s => pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
function shell(k, home, content) {
  const {lang,prefix:p,name,annual,projects,film,nav,skip,toTop}=L[k];
  const route=home?'/':'/annual/2026/';
  const url='https://maloe.xyz'+p+route;
  const title=home?words.siteTitle[k]:issue.title[k]+' · '+words.latest[k]+' · '+name;
  const description=home?words.byline[k]:issue.summary[k];
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#edf1f0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:type" content="${home?'website':'article'}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="https://maloe.xyz${shared}/cover${k==='zh'?'':'-'+k}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(issue.coverAlt[k])}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  ${Object.values(L).map(l=>`<link rel="alternate" hreflang="${l.lang}" href="https://maloe.xyz${l.prefix}${route}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="https://maloe.xyz${route}">
  <link rel="stylesheet" href="/site.css?v=6">
  <link rel="stylesheet" href="/annual/2026/edition.css?v=3">
${home?`  <script>if (/^#(opening|health|connection|change|break|last|film)$/.test(location.hash)) location.replace('${p}/annual/2025/' + location.hash);</script>\n`:''}  <script src="/locale.js" defer></script>
  <script src="/annual/2026/edition.js?v=4" defer></script>
</head>
<body id="top" class="journal-page edition ${home?'front':'letter'}">
  <a class="skip-link" href="#main-content">${skip}</a>
  <header class="journal-header">
    <a class="journal-brand" href="${p}/" aria-label="${L[k].home}">${k==='zh'?name:'Maloe<span class="brand-period">.</span>'}</a>
    <nav class="journal-nav" aria-label="${nav}"><a href="${p}/annual/"${home?'':' aria-current="page"'}>${annual}</a><a href="${p}/film/">${film}</a><a href="${p}/products/">${projects}</a></nav>
    <nav class="language-switcher" aria-label="语言 / Language / Bahasa">${Object.values(L).map(l=>`<a href="${l.prefix}${route}" lang="${l.lang}" hreflang="${l.lang}"${lang===l.lang?' aria-current="true"':''}>${l.lang==='zh-CN'?'中':l.lang.toUpperCase()}</a>`).join('')}</nav>
  </header>
  <main id="main-content">${content}</main>
  <footer class="journal-footer"><span>${words.author[k]}</span><a href="#top">${toTop} ↑</a></footer>
  <dialog id="viewer" aria-label="${words.gallery[k]}" data-gallery="${words.gallery[k]}" data-films="${words.films[k]}">
    <div class="e-window">
      <div class="e-bar"><span id="viewer-label" aria-live="polite"></span><button type="button" data-dismiss aria-label="${words.close[k]}">×</button></div>
      <div class="e-stage" data-retry="${words.retry[k]}"></div>
      <div class="e-foot"><button type="button" data-prev aria-label="${words.prior[k]}">←</button><p id="viewer-caption"></p><button type="button" data-next aria-label="${words.next[k]}">→</button></div>
    </div>
  </dialog>
</body>
</html>
`;
}

const linkFilm = (k, key, start, body, cls='') => {
  const film=films.find(f=>f.key===key);
  return `<a class="film-trigger ${cls}" data-film="${key}" data-at="${start}" data-title="${esc(film.title[k])}" data-poster="${shared}/${film.poster}.webp" data-hls="${shared}/streams/${key}/index.m3u8" data-lite="${shared}/${key}-lite.mp4?v=2" data-webm="${shared}/${key}.webm" href="${shared}/${key}.mp4?v=2${start?'#t='+start:''}">${body}</a>`;
};
function actions(k,home) {
  return `<div class="edition-actions">
    <a class="read-button" href="${home?L[k].prefix+'/annual/2026/':'#opening'}">${words.read[k]} ${home?arrow:'<span aria-hidden="true">↓</span>'}</a>
    ${linkFilm(k,'parenthesis',0,play+' '+words.watch[k]+' <small>01:30</small>','play-link')}
  </div>`;
}
const headline = t('右括号，<br>先空着<span>。</span>','Leave the <br>Parenthesis <br>Open<span>.</span>','Biarkan <br>Kurungnya <br>Terbuka<span>.</span>');
function subtitle(k) {
  const text = esc(issue.summary[k]);
  return k==='zh' ? text.replace('。', '。<br>') : text;
}

function front(k){
  const {prefix:p,annual,film,projects}=L[k];
  const old=[
    [2025,t('健康、连结、改变与突破','Health, connection, change and breakthroughs','Kesehatan, relasi, perubahan, dan terobosan')],
    [2024,t('学会倒立，接受失去','Learning to stand on my hands and live with loss','Belajar berdiri dengan tangan dan menerima kehilangan')],
    [2023,t('写在第十一个月','Written in the eleventh month','Ditulis pada bulan kesebelas')],
    [2021,t('花、咖啡和两次云南','Flowers, coffee and two trips to Yunnan','Bunga, kopi, dan dua kali ke Yunnan')],
  ];
  const covers=[
    ['ginkgo','fuji','ginkgo', t('转过身去看树','Under the ginkgo','Memandang ginkgo')],
    ['snowfall','palms','snow', t('下雪的那天','The night it snowed','Malam bersalju')],
    ['fuji','rinjani','mountains',t('这次换了座山','A different mountain','Pindah gunung')],
    ['suitcase','desk','cats', t('关于明年的预算','Next year’s budget','Anggaran tahun depan')]
  ];
  const photoLinks=[
    ['00000400','000004',t('洒在花裙上的阳光','Sunlight on a dress','Cahaya di gaun')],
    ['5203','000012',t('蓝天，粉色的花','Pink blossom, blue sky','Bunga merah muda, langit biru')],
    ['00000399','000019',t('写满留言的墙','A wall of messages','Dinding penuh pesan')]];

  return `
    <section class="issue-hero" aria-labelledby="home-title">
      <div class="issue-head">
        <p class="e-eyeline"><i></i>${words.latest[k]}</p>
        <h1 id="home-title">${headline[k]}</h1>
        <p class="issue-sub">${subtitle(k)}</p>
        ${actions(k,true)}
      </div>
      <div class="cover-box" data-prints aria-label="${words.gallery[k]}">
        <div class="prints">
        ${covers.map(([a,b,slug,cap],i)=>`<a class="print-pair" href="${p}/annual/2026/#${slug}" data-caption="${esc(cap[k])}" data-date="${media[a][0]}" ${i?'hidden':''}>
          <figure class="large-print"><img src="${shared}/${a==='ginkgo'?'ginkgo-cover':a}.webp" alt="${esc(media[a][2][k])}" ${i?'loading="lazy"':'fetchpriority="high"'} width="720" height="1280"></figure>
          <figure class="small-print"><img src="${shared}/${b}.webp" alt="${esc(media[b][2][k])}" ${i?'loading="lazy"':''} width="720" height="1280"><figcaption>2026.${media[b][0]}</figcaption></figure>
        </a>`).join('\n')}
        </div>
        <div class="cover-nav"><span aria-live="polite"><b>${media.ginkgo[0]}</b> <em>${covers[0][3][k]}</em></span>
          <div class="slide-arrows" hidden><button type="button" data-back aria-label="${words.prior[k]}">←</button><small><strong>01</strong> / 04</small><button type="button" data-fwd aria-label="${words.next[k]}">→</button></div>
        </div>
      </div>
    </section>
    <section class="journal-block past-issues" aria-labelledby="annual-heading">
      <header><h2 id="annual-heading">${annual}</h2><a href="${p}/annual/">${words.all[k]} ${arrow}</a></header>
      <div class="shelf">${old.map(([year,link])=>`<a href="${p}/annual/${year}/"><div><img src="${shared}/year-${year}.webp" alt="" loading="lazy"></div><span>${year} ${arrow}</span><small>${esc(link[k])}</small></a>`).join('\n')}</div>
    </section>
    <section class="journal-block darkroom" aria-labelledby="film-heading">
      <header><h2 id="film-heading">${film}</h2><a href="${p}/film/">${words.allPhotos[k]} ${arrow}</a></header>
      <div class="rolls">${photoLinks.map(([roll,frame,alt])=>`<a href="${p}/film/?photo=${roll}-${frame}"><img loading="lazy" src="/film/assets/thumb/${roll}/${frame}.jpg" alt="${alt[k]}"><span>${roll} <i>/</i> ${frame}</span></a>`).join('')}</div>
    </section>
    <section class="journal-block" aria-labelledby="products-heading">
      <header><h2 id="products-heading">${projects}</h2><a href="${p}/products/">${words.allProjects[k]} ${arrow}</a></header>
      <div class="work-pair">${['restory','filmcut'].map((slug,i)=>`<a href="${p}/products/${slug}/"><img width="72" height="72" src="/assets/products/${slug}-mark.png" loading="lazy" alt=""><div><h3>${i?'Filmcut':'RE:Story'}</h3><p>${words[slug][k]}</p></div>${arrow}</a>`).join('')}</div>
    </section>
    <p class="sign-off">${words.byline[k]}</p>`;
}

function letter(k){
  const {prefix:p,annual}=L[k];
  const w=name=>words[name][k];
  const chapters=scenes.map(([slug,dates,filmKey,at,assets],i)=>{
    const [title,body]=texts[k][i];
    const paragraphs=body.split('\n').map(line=>`<p${/^[“「]/.test(line)?' class="phrase"':''}>${esc(line)}</p>`).join('\n');
    const strip=assets.map((id,j)=>{
      const [date,motion,alt]=media[id];
      return `<a data-shot="${id}" data-date="2026.${date}" data-motion="${motion}"${motion?` data-webm="${shared}/${id}.webm"`:''} href="${shared}/${id}.${motion?'mp4':'webp'}"><img src="${shared}/${id}.webp" alt="${esc(alt[k])}" loading="lazy" width="540" height="960">${motion?`<span class="s-play" aria-hidden="true">${play}</span>`:''}</a>`;
    }).join('');
    return `<section id="${slug}" class="e-scene" aria-labelledby="title-${slug}">
      <div class="prose">
        <div class="scene-marker"><b>${pad(i+1)}</b><i></i><span>${dates}</span></div>
        <h2 id="title-${slug}">${esc(title)}</h2>
        ${paragraphs}
        ${linkFilm(k,filmKey,at,play+' '+w('jump')+' <small>'+point(at)+'</small>','cue')}
      </div>
      <figure class="scene-photos">
        <div class="scene-album ${assets.length===2?'duo':''}">${strip}</div>
        <figcaption>${esc(media[assets[0]][2][k])}</figcaption>
      </figure>
    </section>`;
  }).join('\n');
  const nav=scenes.map(([slug],i)=>`<a href="#${slug}"><span>${pad(i+1)}</span>${esc(texts[k][i][0])}</a>`).join('');
  return `
    <article>
      <header class="letter-hero">
        <div>
          <a class="e-eyeline" href="${p}/annual/">←　${annual}　 /　 2026</a>
          <h1>${headline[k]}</h1>
          <p class="issue-sub">${subtitle(k)}</p>
          ${actions(k,false)}
        </div>
        <a class="letter-cover" href="#mountains" aria-label="${esc(texts[k][2][0])}">
          <img src="${shared}/fuji.webp" alt="${media.fuji[2][k]}" fetchpriority="high">
          <span class="cover-ink" aria-hidden="true">(</span>
          <span class="letter-credit">${w('from')} <i>2026</i></span>
        </a>
      </header>
      <div class="letter-layout">
        <aside class="chapter-index">
          <details open>
            <summary><span>${w('contents')}</span><small id="where">01 / 09</small></summary>
            <nav aria-label="${w('contents')}">${nav}<a href="#films">${play} ${w('films')}</a></nav>
          </details>
        </aside>
        <div class="letter-body">
          ${chapters}
          <div class="farewell">${esc(issue.ending[k]).replace('\n','<br>')}</div>
        </div>
      </div>
    </article>
    <section id="films" class="journal-block" aria-labelledby="screen-title">
      <header><h2 id="screen-title">${w('films')}</h2><span>02　/　2026</span></header>
      <div class="film-pair">${films.map(f=>linkFilm(k,f.key,0,`
        <div class="still"><img src="${shared}/${f.poster}.webp" loading="lazy" alt=""><span>${play}</span></div>
        <div><small>${w('play')}　${f.time}</small><h3>${esc(f.title[k])}</h3><p>${esc(f.note[k])}</p></div>`,'screen')).join('')}</div>
      <p class="credit-line">${w('credit')} ${films.map(f=>`<a href="${f.source}">${f.music}</a>`).join('　/　')}　<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
    </section>
    <section class="journal-block notes" aria-labelledby="note-title">
      <h2 id="note-title">${w('afterword')}</h2><div><p>${w('process')}</p><a class="quiet-link" href="${p}/products/restory/">${w('tool')} ${arrow}</a></div>
    </section>
    <nav class="year-end"><a href="${p}/annual/2025/">← ${w('prevYear')}　2025</a><a href="${p}/annual/">${w('all')} ${arrow}</a></nav>`;
}
for (const [key, {prefix}] of Object.entries(L)) {
  const home = path.join(root,prefix.slice(1));
  const edition = path.join(home,'annual','2026');
  fs.mkdirSync(edition,{recursive:true});
  fs.writeFileSync(path.join(home,'index.html'),shell(key,true,front(key)));
  fs.writeFileSync(path.join(edition,'index.html'),shell(key,false,letter(key)));
}
console.log('Rendered the journal and 2026 in three languages');
