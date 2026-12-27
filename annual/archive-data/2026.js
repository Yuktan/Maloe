// This file describes the public edit only. The links are shared by the three editions.
const t = (zh, en, id) => ({zh, en, id});
const title = t('右括号，先空着', 'Leave the Parenthesis Open', 'Biarkan Kurungnya Terbuka');
const summary = t(
  '你说来不及写年终总结了。我想，你只差一个标点。',
  'You said you’d run out of time to write about your year. I think you’re one punctuation mark away.',
  'Katamu tak sempat menulis catatan akhir tahun. Menurutku, kurang satu tanda baca saja.'
);
const coverAlt = t('站在金黄的银杏树下，抬头看树', 'Looking up into a golden ginkgo tree', 'Mendongak ke arah pohon ginkgo keemasan');
const ending = t('你们接着跑吧。\n那个右括号，让它在后面追一会儿。', 'You two, keep running.\nLet the closing parenthesis chase you a little longer.', 'Kalian teruskan saja larinya.\nBiar kurung tutup itu mengejar sebentar lagi.');
const texts = {zh: require('./2026-zh.json'), en: require('./2026-en.json'), id: require('./2026-id.json')};
const media = {
  scarf: ['12.23', true, t('傍晚六点五十六分，围巾下面那一行字。','6:56 p.m. The little line under the scarf.','Pukul 18.56. Sebaris tulisan di bawah syal.')],
  solstice: ['12.23', false, t('早上九点十八分，白天开始变长。','9:18 a.m. The days start getting longer.','Pukul 09.18. Siang mulai makin panjang.')],
  snowfall: ['01.17', false, t('路灯下面，雪下大了。','Heavy snow under the streetlights.','Salju lebat di bawah lampu jalan.')],
  spin: ['01.17', true, t('转回来时，笑声也跟过来了。','A turn, a run and a laugh.','Berputar lalu berlari sambil tertawa.')],
  palms: ['01.17', true, t('两只手都用上了。','It takes both hands to catch snow.','Menangkap salju dengan kedua tangan.')],
  comma: ['01.17', false, t('轮胎里落了厚厚一层雪。','A tyre full of snow.','Ban yang penuh salju.')],
  rinjani: ['05.04', true, t('林贾尼，天边那道橘红。','A sliver of orange above Rinjani.','Segaris jingga di atas Rinjani.')],
  crater: ['05.05', false, t('山顶下的蓝，和最下面那一行。','The blue below the summit. Read to the end.','Warna biru di bawah puncak. Baca sampai bawah.')],
  fuji: ['08.17', true, t('富士山，云又在脚底下了。','Above the clouds again, this time on Fuji.','Di atas awan lagi, kali ini di Fuji.')],
  training: ['03.25',false,t('四天以后的 4.45 公里。影片字卡。','Four days later, 4.45 km. Film intertitle.','Empat hari kemudian, 4,45 km. Teks film.')],
  finish: ['09.13', false, t("两个人都举起了拳头，扭过脸来笑。","Fists up, you turned to grin at each other.","Kalian mengepalkan tangan lalu saling tersenyum.")],
  summit: ['08.18', false, t("路线图右下角，富士山上的合影。","A group photo on Fuji in the corner of the route map.","Foto bersama di Gunung Fuji di sudut peta jalur.")],
  racing: ['03.21', true, t("三月，镜头追着他。","March. The camera follows him.","Maret. Kamera mengikutinya.")],
  cheering: ['03.21', false, t("场边的落款，proud gf。","Signed from the sidelines, “proud gf”.","Dari pinggir lintasan, “proud gf”.")],
  yunnan: ['04.23', false, t("妈妈从云南发来的四张照片。","Four pictures Mom sent from Yunnan.","Empat foto kiriman Ibu dari Yunnan.")],
  lanterns: ['11.26', false, t("红灯笼前，妈妈说了一句让人接不上话的羡慕。","Under red lanterns, Mom said something that left you speechless.","Di bawah lampion merah, kata-kata Ibu membuatmu kehabisan kata.")],
  bandung: ['05.15',true,t('万隆，松树、小屋和一只猫。','Pines, a cabin and a cat in Bandung.','Pinus, pondok, dan seekor kucing di Bandung.')],
  chairs: ['12.09',false,t('信封上的两把椅子，画进了片子里。','The chairs from the envelope, drawn for the film.','Dua kursi dari amplop, digambar untuk film.')],
  book: ['07.06',false,t('在飞机上读完的那本书。','The book you finished on the plane.','Buku yang kamu tuntaskan di pesawat.')],
  lake: ['11.26', false, t("湖边，老爸老妈的退休生活。","Mom and Dad by the lake, enjoying retirement.","Ibu dan Ayah menikmati masa pensiun di tepi danau.")],
  portrait: ['11.14',false,t('第一张看镜头。','First you looked into the camera.','Pertama, menatap kamera.')],
  ginkgo: ['11.14',false,coverAlt],
  sprouts: ['03.22',false,t('花盆里，绿芽排成一队。','A little row of green shoots.','Tunas-tunas hijau berbaris di pot.')],
  bells: ['03.28',true,t('六天以后，窗边开了一串白铃铛。','Six days later, little white bells by the window.','Enam hari kemudian, lonceng putih di jendela.')],
  desk: ['12.24',false,t('在电脑前审方案的那一位。','The reviewer at the computer.','Peninjau anggaran di depan komputer.')],
  suitcase: ['01.25',false,t('行李箱上的抗议。','A protest on a suitcase.','Protes di atas koper.')],
  bag: ['03.23',false,t('出差前的挽留。','One last appeal before a work trip.','Permohonan terakhir sebelum perjalanan dinas.')],
  packing: ['04.25',false,t('干脆把自己也装了进去。','Packed and ready to go.','Ikut masuk ke tengah barang bawaan.')],
  sunlight: ['10.18',true,t('一小块光，在指缝里跑。','A patch of sun between your fingers.','Sinar matahari di sela jarimu.')],
  braid: ['02.14',false,t('情人节的第一条麻花辫。','A first braid for Valentine’s Day.','Kepangan pertama di Hari Valentine.')],
  bike: ['06.13', true, t("六月，树荫下的两辆自行车。","Two bikes in the shade of the trees in June.","Dua sepeda di bawah rindang pepohonan bulan Juni.")],
  dog: ['10.15',false,t('窗外一只小狗，离午夜还有三十三分钟。','Outside the window, a dog. Thirty-three minutes until midnight.','Seekor anjing di luar jendela, 33 menit menjelang tengah malam.')],
};
// Slug, chapter date, linked film, seconds, displayed media in order.
const scenes = [
  ['opening','12.23','parenthesis',0,['scarf','solstice']],
  ['snow','01.17','parenthesis',4.2,['palms','snowfall','spin','comma']],
  ['mountains','05.04 — 08.17','parenthesis',18.6,['fuji','rinjani','crater','summit']],
  ['race','03.21 — 09.13','parenthesis',31.8,['finish','racing','cheering','training']],
  ['letters','05.15 — 12.13','parenthesis',40.8,['bandung','chairs']],
  ['parents','04.23 — 11.26','parenthesis',51.6,['lake','yunnan','book','lanterns']],
  ['ginkgo','03.22 — 11.14','parenthesis',60,['ginkgo','portrait','sprouts','bells']],
  ['cats','01.25 — 12.25','the-budget',0,['desk','suitcase','bag','packing']],
  ['daylight','02.14 — 10.18','parenthesis',76.8,['sunlight','braid','bike','dog']],
];
const films = [
  {key:'parenthesis', poster:'palms', title, time:'01:30', music:'Savour The Moment', source:'https://www.silvermansound.com/free-music/savour-the-moment',
   note:t('一月的雪，十月的光，落在同一双手里。','January snow and October light, caught in the same hands.','Salju Januari dan cahaya Oktober di telapak tangan yang sama.')},
  {key:'the-budget', poster:'suitcase', time:'00:54', music:'Snap Happy', source:'https://freemusicarchive.org/music/shane-ivers/single/snap-happy/',
   title:t('我觉得你这个方案不对','We Have Some Concerns','Ada yang Salah dengan Usulanmu'),
   note:t('一份预算，两只猫，和一项想翻倍的开销。','Two cats have a proposal for next year’s budget.','Dua kucing punya usulan untuk anggaran tahun depan.')}
];
module.exports = {year:'2026', title, summary, cover:'ginkgo.webp', coverAlt, texts, ending, media, scenes, films, t};
