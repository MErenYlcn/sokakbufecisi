/* İşletme: dükkânlar, stok, saat eğrisi, yorumlar, kampanya, görünüş, finans (yalnız veri ve kural, 3B yok) */
import * as BY from './bayat.js';
import { temizlik, sadik } from './vardiya.js';
import * as PZ from './pazar.js';
const pick = (a) => a[Math.floor(Math.random() * a.length)], rand = (a, b) => a + Math.random() * (b - a);
export const START_MONEY = 5000, OPEN_H = 7, CLOSE_H = 21, GOAL_X = 1;
/* anahtarlar eski kayıtlarla aynı kalır. r: 0 cephe caddeye; w: yan depo genişliği (m); far: müşterinin geldiği hat */
export const SITES = {
  meydan: { name: 'Geçit büfesi', m2: 27, kira: 32, price: 2800, x: -1.95, z: 10.22, r: 1, w: 0, far: -3.38, cap: 40, flow: 1, desc: 'Çarşının tam ortasında. Arka kapısı Ihlamur Geçidi\'ne açılır.' },
  sahil: { name: 'Çarşı dükkânı', m2: 38, kira: 44, price: 4200, x: -17.45, z: 10.22, r: 1, w: 1.9, far: -3.38, cap: 60, flow: 1.1, desc: 'Caddenin batısında, küçük deposu var.' },
  iskele: { name: 'Köşe dükkânı', m2: 51, kira: 58, price: 8500, x: 17.95, z: 10.22, r: 1, w: 4.4, far: -3.38, cap: 100, flow: 1.25, desc: 'Caddenin doğusunda, en kalabalık yer, geniş depolu.' },
};
/* evler: hepsi ayrı bir apartmanın 2. katında. dol: dolapta her yemekten durabilecek adet, din: uyanınca eklenen tokluk */
export const EVLER = {
  cinar: { ad: 'Çınar Apartmanı', mah: 'Çınarlı', price: 1800, stil: 0, dol: 4, din: 8, desc: 'Pencereleri parka ve caddeye bakar. Altında kafe var.' },
  akasya: { ad: 'Akasya Apartmanı', mah: 'Çınarlı', price: 5200, stil: 1, dol: 6, din: 14, desc: 'Basket sahasının yanında, sakin köşe. Geniş dolaplı.' },
  fener: { ad: 'Fener Apartmanı', mah: 'Yalı', price: 7400, stil: 2, dol: 8, din: 20, desc: 'Halı sahaya bakar, sahile iki dakika. Yeni boyalı.' },
  yali: { ad: 'Yalı Apartmanı', mah: 'Yalı', price: 9500, stil: 3, dol: 10, din: 28, desc: 'Meydanı ve denizi gören en güzel daire.' },
};
export const evSat = (id) => Math.round(EVLER[id].price * .7);
/* dolaptaki yemekler. t: tokluk, r: raf sırası */
export const YEMEK = { elma: { n: 'Elma', p: 3, t: 10 }, yogurt: { n: 'Yoğurt', p: 5, t: 14 }, sut: { n: 'Süt', p: 5, t: 12 }, sarma: { n: 'Zeytinyağlı sarma', p: 9, t: 24 }, borek: { n: 'Peynirli börek', p: 10, t: 28 }, meyvesuyu: { n: 'Portakal suyu', p: 6, t: 10 }, kofte: { n: 'Köfte ve pilav', p: 18, t: 46 }, salata: { n: 'Çoban salata', p: 8, t: 18 }, pasta: { n: 'Çikolatalı pasta', p: 12, t: 22 } };
export const BOX = 20; // kolideki adet
/* Ürünler. u: birim alış fiyatı, s: satan dükkân. Seviye ya da kilit yok: parası olan alır. `ayvalik` kimliği eski kayıtlarla uyum için durur */
const G = (name, u, s, x) => Object.assign({ name, u, s }, x);
export const BREADS = { beyaz: G('Tost ekmeği', 3, 'firin'), baget: G('Sandviç ekmeği', 4, 'firin'), ayvalik: G('Kumru ekmeği', 6, 'firin'), hamburger: G('Burger ekmeği', 4, 'firin'), lavas: G('Lavaş', 3, 'firin') };
/* isi: ekmeğe girmeden önce pişeceği yer. Sucuk yalnız tostta ve kumruda çiğ konur, makinede pişer */
export const INGS = {
  sucuk: G('Sucuk', 5, 'kasap', { isi: 'izgara' }), kofte: G('Köfte', 8, 'kasap', { isi: 'izgara' }), sosis: G('Sosis', 5, 'kasap', { isi: 'izgara' }), doner: G('Tavuk döner', 9, 'kasap', { isi: 'izgara' }), sinitzel: G('Tavuk şnitzel', 8, 'kasap', { isi: 'fritoz' }), salam: G('Salam', 4, 'kasap'),
  patates: G('Patates', 2, 'manav', { isi: 'fritoz' }), kasar: G('Kaşar', 3, 'manav'), cheddar: G('Cheddar', 4, 'manav'), tursu: G('Turşu', 2, 'manav'), marul: G('Marul', 2, 'manav'), domates: G('Domates', 2, 'manav'), biber: G('Yeşil biber', 2, 'manav'), sos: G('Ketçap ve mayonez', 1, 'manav'),
};
export const DRINKS = { ayran: G('Ayran', 3, 'bakkal', { price: 8 }), kola: G('Kutu kola', 4, 'bakkal', { price: 12 }), su: G('Su', 2, 'bakkal', { price: 5 }), portakal: G('Portakal suyu', 6, 'bakkal', { price: 18 }),
  cay: G('Çay', 1, 'bakkal', { price: 10 }), /* tez: tezgâhtan elden satılan, hazırlık istemeyen ürün */ gazete: G('Gazete', 5, 'bakkal', { price: 12, tez: 1 }), sakiz: G('Naneli sakız', 2, 'bakkal', { price: 7, tez: 1 }), cekirdek: G('Çekirdek', 6, 'bakkal', { price: 15, tez: 1 }), mendil: G('Cep mendili', 2, 'bakkal', { price: 6, tez: 1 }) };
export const TEZ = Object.keys(DRINKS).filter((k) => DRINKS[k].tez);
/* çaydanlık: bir demlikte çıkan bardak, demleme süresi, taze ve içilir kaldığı süre (gerçek saniye) */
export const CAY = { n: 6, dem: 14, taze: 30, omur: 130 };
export const GOODS = Object.assign({}, BREADS, INGS, DRINKS), COST = Object.fromEntries(Object.entries(GOODS).map(([k, v]) => [k, v.u]));
export const PRESS = { beyaz: 1, ayvalik: 1 }; // tost makinesinde basılan ekmekler
/* bir kez alınan ekipman ve dekor */
export const EQUIP = [
  { id: 'izgara', s: 'nalbur', name: 'Döküm ızgara', price: 650, desc: 'Köfte, sosis, sucuk ve döner pişirir.' }, { id: 'fritoz', s: 'nalbur', name: 'Çift gözlü fritöz', price: 550, desc: 'Patates ve şnitzel kızartır.' }, { id: 'donerlik', s: 'nalbur', name: 'Döner ocağı', price: 780, desc: 'Döner şişte kendi pişer, kızarınca bıçakla kesersin. Izgarada yer açılır.' },
  { id: 'caydanlik', s: 'nalbur', name: 'Çaydanlık ve ocak', price: 190, desc: 'Çay demlersin, 6 bardak çıkar. Marketten çay al, bayatlamadan sat.' },
  { id: 'tost3', s: 'nalbur', name: '3. tost makinesi', price: 220, desc: 'Aynı anda üç tost pişer.' }, { id: 'turbo', s: 'nalbur', name: 'Turbo tost plakası', price: 260, desc: 'Tost 5 yerine 3,2 saniyede pişer.' },
  { id: 'masa2', s: 'mobilya', name: '2 kişilik masa', price: 180, cok: 1, desc: 'Masa ve iki sandalye. Kaldırıma ya da salona koyarsın.' }, { id: 'masa4', s: 'mobilya', name: '4 kişilik masa', price: 320, cok: 1, desc: 'Masa ve dört sandalye, kalabalık gruplar için.' }, { id: 'tabure', s: 'mobilya', name: 'Taburelik bistro', price: 120, cok: 1, desc: 'Yüksek masa ve iki tabure, dar yere sığar.' },
  { id: 'loca', s: 'mobilya', name: 'Döşemeli loca', price: 620, cok: 1, desc: 'İki döşemeli sıra ve masa, dört kişilik. Müşteri daha memnun kalkar.' },
  { id: 'jenerator', s: 'nalbur', name: 'Jeneratör', price: 950, desc: 'Elektrik gidince kendisi çalışır: ocak, kasa ve ışık ayakta kalır. Her çalışması ₺15 yakıt.' }, { id: 'kamera', s: 'nalbur', name: 'Güvenlik kamerası', price: 240, desc: 'Hırsızların çoğu görünce vazgeçer, gelen olursa sana haber verir.' }, { id: 'levha', s: 'nalbur', name: 'Alarm levhası', price: 70, desc: 'Kapıdaki levha hırsızı ve rahatsızlık çıkaranı azaltır.' },
  { id: 'sabir', s: 'cay', name: 'Sabır çayı', price: 280, desc: 'Müşteri %30 daha uzun bekler.' }, { id: 'radyo', s: 'antika', name: 'Nostalji radyo', price: 150, desc: 'Müşteri %10 daha uzun bekler.' }, { id: 'saksi', s: 'antika', name: 'Saksı çiçeği', price: 130, desc: 'Bahşişler artar.' }, { id: 'neon', s: 'antika', name: 'Neon tabela', price: 400, desc: 'Her satış %10 fazla kazandırır.' },
];
export const EQ = Object.fromEntries(EQUIP.map((e) => [e.id, e]));
/* masalar. s: kişi sayısı. Aynısından birden çok alınır, büfede en çok maxTab kadar durur (üst kat açıldıkça artar) */
export const MASA = { masa2: { s: 2 }, masa4: { s: 4 }, tabure: { s: 2 }, loca: { s: 4 } }, MAXTAB = 18, maxTab = (S) => 8 + [0, 3, 7, 10][up(S, 'kat')];
/* dükkân yükseltmeleri: her dükkânın kendi tadilatı vardır. c: kademe fiyatları */
export const UPS = {
  salon: { n: 'Arka salon', c: [1800, 2600], t: ['Apartman altındaki arka bölüm açılır, içeriye masa koyarsın.', 'Salon geçide doğru camlı kış bahçesiyle büyür.'] },
  kor: { n: 'Koridor', c: [600], t: ['Mutfak kapısından geçide camlı koridor çekilir. Mutfağın ısısı ve kokusu salona daha az geçer.'] },
  kat: { n: 'Üst kat', c: [1800, 3200, 1400], s: ['Merdiven ve üst hol', 'Üst salon', 'Balkon'], t: ['Koridordan yukarı merdiven yapılır, üstte masa konan bir hol açılır.', 'Üst katın caddeye bakan büyük salonu açılır. Üçüncü garsonu çalıştırabilirsin.', 'Üst salondan caddeye çıkan, ışıklı balkon yapılır.'] },
  hava: { n: 'Havalandırma', c: [450, 700], t: ['Tavan kanalı: çalışan daha geç yorulur, müşteri %5 daha uzun bekler.', 'Güçlü motor: ızgara ve fritöz %15 daha hızlı pişirir.'] },
  depo: { n: 'Ek tezgâh ve soğuk dolap', c: [600], t: ['Raf her üründen 20 adet daha fazla alır.'] },
};
/* çalışanlar. w: 1. seviyenin tam gün maaşı, a: seviye başına ek, max: aynı anda en çok */
export const ROLE = {
  garson: { n: 'Garson', w: 55, a: 25, max: 2, d: 'Masaların siparişini alır, servisi götürür, boşalan masayı siler.' },
  yardimci: { n: 'Tezgâh yardımcısı', w: 70, a: 30, max: 1, d: 'Izgarayı ve fritözü doldurur, pişeni alır, içecekleri verir.' },
  kasiyer: { n: 'Kasiyer', w: 45, a: 20, max: 1, d: 'Hesapları alır, tezgâhtaki sırayı hızlandırır.' },
};
export const maxRole = (S, r) => ROLE[r].max + (r === 'garson' && up(S, 'kat') > 1 ? 1 : 0);
export const SHIFT = { tam: { n: 'Tam gün', k: 1, on: () => true }, sabah: { n: 'Sabah', k: .55, on: (h) => h < 14 }, aksam: { n: 'Akşam', k: .55, on: (h) => h >= 14 }, izin: { n: 'İzinli', k: 0, on: () => false } }, PRIM = 40;
export const wage = (p) => Math.round((ROLE[p.r].w + ROLE[p.r].a * (p.lv - 1)) * SHIFT[p.v].k), wages = (S) => S.staff.reduce((a, p) => a + wage(p), 0);
export const up = (S, k) => (S.ups[S.shop] && S.ups[S.shop][k]) || 0, upSpent = (S, id) => Object.entries(S.ups[id] || {}).reduce((a, [k, n]) => a + UPS[k].c.slice(0, n).reduce((x, y) => x + y, 0), 0);
/* iş arayanlar her gün değişir; aynı günün listesi kayıtta durur */
const AD = ['Aylin', 'Berk', 'Cansu', 'Deniz', 'Ece', 'Furkan', 'Gizem', 'Halil', 'İpek', 'Kaan', 'Leyla', 'Onur', 'Pelin', 'Selim', 'Tuğçe', 'Umut', 'Yağmur', 'Zafer'], TIP = ['ogrenci', 'kadin', 'kiz', 'esnaf', 'abla', 'isadami'];
export function adays(S) { if (S.aday && S.aday.d === S.day) return S.aday.L; const used = new Set(S.staff.map((p) => p.ad)), L = []; for (const r in ROLE) for (const lv of [1, 2 + (Math.random() < .4 ? 1 : 0)]) { const av = AD.filter((n) => !used.has(n)), ad = pick(av.length ? av : AD); used.add(ad); L.push({ ad, r, lv, m: pick(TIP), v: 'tam', mo: 70 + Math.floor(Math.random() * 20), yo: 0 }); } S.aday = { d: S.day, L }; return L; }
export const eff = (p) => (.75 + .2 * p.lv) * (.7 + .3 * p.mo / 100) * (p.yo > 70 ? .8 : 1); // hız çarpanı
/* Menü. b: ekmek, i: malzemeler (alfabetik, tahtadaki sırayla aynı), p: satış fiyatı, w: istenme sıklığı */
const M = (n, c, b, i, p, w = 1) => ({ n, c, b, i: i.split(' ').sort(), p, w });
export const CATS = { tost: 'Tostlar', patso: 'Patso ve sosisli', izgara: 'Izgara ve kumru', burger: 'Burger ve döner', icecek: 'İçecekler', tezgah: 'Tezgâh ürünleri' };
export const MENU = {
  kasarli: M('Kaşarlı tost', 'tost', 'beyaz', 'kasar', 20, 1.4), sucuklu: M('Sucuklu tost', 'tost', 'beyaz', 'sucuk', 26, 1.2), karisik: M('Karışık tost', 'tost', 'beyaz', 'kasar sucuk', 34, 1.5), bol: M('Bol malzemeli tost', 'tost', 'beyaz', 'kasar sucuk domates biber', 44, .7),
  patso: M('Klasik patso', 'patso', 'baget', 'patates sos', 30, 1.2), kpatso: M('Kaşarlı patso', 'patso', 'baget', 'patates kasar sos', 38), sosisli: M('Sosisli sandviç', 'patso', 'baget', 'sosis sos tursu', 36, 1.2), kizartma: M('Patates kızartması', 'patso', '', 'patates', 22, 1.1),
  kofteekmek: M('Köfte ekmek', 'izgara', 'baget', 'kofte marul domates', 48, 1.2), koftedurum: M('Köfte dürüm', 'izgara', 'lavas', 'kofte marul domates', 48, .9), kumru: M('İzmir kumru', 'izgara', 'ayvalik', 'kasar salam sucuk', 52), sucukekmek: M('Sucuk ekmek', 'izgara', 'baget', 'sucuk domates', 38),
  burger: M('Klasik burger', 'burger', 'hamburger', 'kofte marul sos', 46, 1.2), cheese: M('Cheeseburger', 'burger', 'hamburger', 'kofte cheddar marul sos', 54, 1.1), islak: M('Islak hamburger', 'burger', 'hamburger', 'kofte sos', 38, .9), donerdurum: M('Tavuk döner dürüm', 'burger', 'lavas', 'doner marul sos', 50, 1.1), sinitzeldurum: M('Şnitzel dürüm', 'burger', 'lavas', 'sinitzel marul sos', 48, .9),
};
export const LIST = [...Object.entries(MENU).map(([id, m]) => ({ id, n: m.n, c: m.c, p: m.p })), ...Object.entries(DRINKS).map(([id, d]) => ({ id, n: d.name, c: d.tez ? 'tezgah' : 'icecek', p: d.price }))];
export const heat = (id, bread) => (id === 'sucuk' && PRESS[bread] ? '' : (INGS[id] && INGS[id].isi) || '');
export const parts = (id) => (MENU[id] ? [MENU[id].b, ...MENU[id].i].filter(Boolean) : [id]);
/* ürünü satmak için eksik olanlar: n(k) elde kalan adet, own(k) ekipman var mı */
export function lacking(id, n, own) { const m = MENU[id], o = parts(id).filter((k) => n(k) < 1); if (id === 'cay' && !own('caydanlik')) o.push('caydanlik'); if (m) for (const h of new Set(m.i.map((k) => (k === 'doner' && own('donerlik') ? '' : heat(k, m.b))))) if (h && !own(h)) o.push(h); return o; }
/* ---------- kendi tarifin: en çok üç tane, menüye oz1..oz3 olarak girer ---------- */
export const OZMAX = 3, OZC = 80, OZI = 5, ozAyni = (b, i) => { const k = i.slice().sort().join(); return Object.values(MENU).find((m) => m.b === b && m.i.join() === k); };
const TUZ = ['kasar', 'cheddar'], ET = ['sucuk', 'kofte', 'sosis', 'doner', 'sinitzel', 'salam'], TAZE = ['marul', 'domates', 'biber', 'tursu'];
/* uyum 0-1: et, peynir, taze ve sos dengesi */
export function uyum(b, i) { const n = (L) => i.filter((k) => L.includes(k)).length, e = n(ET), p = n(TUZ), t = n(TAZE), s = i.includes('sos'); let v = .45 + (e === 1 ? .2 : e === 2 ? .12 : e ? -.1 : 0) + (p === 1 ? .12 : p ? .03 : 0) + (t === 1 ? .1 : t === 2 ? .16 : t ? .04 : 0) + (s ? (PRESS[b] ? -.12 : .12) : 0) - (PRESS[b] && i.includes('marul') ? .15 : 0) - (PRESS[b] && i.includes('patates') ? .1 : 0); if (e + p === 0 && !i.includes('patates')) v -= .2; return Math.max(.1, Math.min(1, v)); }
export const maliyet = (b, i, f = (k) => COST[k]) => (b ? f(b) : 0) + i.reduce((a, k) => a + f(k), 0), ozFiyat = (b, i) => Math.round(Math.min(95, 12 + maliyet(b, i) * 1.9) / 2) * 2;
/* f: 0 ucuz, 1 normal, 2 pahalı */
export const FIY = [['Uygun', .85, 1.35], ['Normal', 1, 1], ['Pahalı', 1.2, .6]];
export function ozKur(S) { for (const k of Object.keys(MENU)) if (/^oz\d$/.test(k)) delete MENU[k]; for (let i = LIST.length - 1; i >= 0; i--) if (/^oz\d$/.test(LIST[i].id)) LIST.splice(i, 1); (S.oz || []).forEach((q, j) => { const id = 'oz' + (j + 1), u = uyum(q.b, q.i), c = PRESS[q.b] ? 'tost' : q.b === 'baget' ? 'patso' : 'burger', m = (MENU[id] = M(q.n, c, q.b, q.i.join(' '), Math.round(ozFiyat(q.b, q.i) * FIY[q.f][1]), +((.5 + u * 1.5) * FIY[q.f][2]).toFixed(2))); m.oz = 1; const at = LIST.findIndex((e) => e.c === 'icecek'); LIST.splice(at, 0, { id, n: m.n, c, p: m.p }); }); }
export const DOGRA = { domates: 1, biber: 1, marul: 1 }, DOGN = 6; // tahtada doğranmadan ekmeğe girmeyenler; bir doğramada çıkan porsiyon
export const LOW = 5, bill = (id) => 30 + SITES[id].kira; // yaklaşık günlük gider; kesin tutar `giderler` ile hesaplanır
/* 07.00-21.00 arası 6 gerçek dakika sürer, akış gün boyu aynıdır. Dönüş: oyun saati / gerçek saniye */
export const GUN_SN = 360, clockRate = () => (CLOSE_H - OPEN_H) / GUN_SN;
/* günün kalabalığı: kahvaltı, öğle, akşam çıkışı */
export const rush = (h) => (h < 9.5 ? 1 : h < 11.7 ? .75 : h < 14 ? 1.15 : h < 17 ? .75 : h < 19.5 ? 1.1 : .7);

/* yoğun saat: öğle ve akşam çıkışı */
export const yogun = (h) => (h >= 12 && h < 14) || (h >= 18 && h < 19.5);
/* yeni alınan dükkân köhnedir. c: malzeme parası */
export const KOHNE = { moloz: { n: 'Moloz ve eski tahtalar', a: 'Molozu topla', c: 0, x: 4 }, orumcek: { n: 'Örümcek ağları', a: 'Örümcek ağını sil', c: 0, x: 3 }, duvar: { n: 'Lekeli ve çatlak duvar', a: 'Duvarı boya', c: 40, x: 4 }, tabela: { n: 'Yanmayan ampul', a: 'Ampulü değiştir', c: 20, x: 2 } }, kohneN = (S) => Object.values((S.koh && S.koh[S.shop]) || {}).filter(Boolean).length;

export const LOOK = {
  sign: { n: 'Tabela', o: [['Klasik kırmızı', 0], ['Lacivert', 180], ['Zeytin yeşili', 180]] },
  light: { n: 'Işıklandırma', o: [['Sarı ampul', 0], ['Beyaz LED', 160], ['Sıcak spot', 260]] },
  floor: { n: 'Zemin', o: [['Bej karo', 0], ['Ahşap', 220], ['Koyu taş', 240]] },
  wall: { n: 'Duvar', o: [['Beyaz fayans', 0], ['Mavi fayans', 200], ['Tuğla', 260]] },
  vit: { n: 'Vitrin', o: [['Yok', 0], ['Işıklı cam vitrin', 350]] },
  sun: { n: 'Ürün sunumu', o: [['Sade tezgâh', 0], ['Kareli örtü', 120], ['Ahşap runner', 160]] },
  sus: { n: 'Duvar süsü', o: [['Yok', 0], ['Eski İstanbul resimleri', 140], ['Bakır tepsiler', 190], ['Sarmaşık ve ışık', 230]] },
  tag: { n: 'Fiyat etiketleri', o: [['Yalnız isim', 0], ['İsim ve fiyat', 60], ['Kara tahta', 110]] },
};
export const ADS = { ilan: { n: 'El ilanı', c: 40, d: 'Bugün dükkâna %25 daha sık müşteri gelir.' }, sosyal: { n: 'Sosyal medya reklamı', c: 60, d: 'Bugün dükkâna %35 daha sık müşteri gelir.' } };

/* eski kayıtta olmayan alanların güvenli varsayılanları */
export function bizDefaults() { return { shop: null, stock: {}, boxes: [], reviews: [], online: { on: false, list: [], n: 0 }, look: {}, lookOwn: {}, ads: {}, disc: false, fin: newFin(), hist: [], fis: [], nav: '', h: OPEN_H, tut: 0, bf: false, up: false, run: null, tabs: [], depo: {}, staff: [], ups: {}, aday: null, dkd: {}, ekd: {}, ambar: {}, sip: null, spot: null, uy: 0, srv: 2, oz: [], dog: {}, raf: 100, koh: {}, os: null, kpl: {}, bsec: 'on', cih: {}, lek: [], kpk: { g: 0, d: 0, s: 0 }, sct: { d: 0, n: 0, b: 0 }, due: null, borc: null, bec: { hiz: 0, paz: 0, yan: 0 }, kir: temizlik(), sad: sadik(), fy: {}, taz: {}, boz: [], bay: [], hsr: { f: 0, b: 0, kap: 0, ilac: 0 }, ev: 'cinar', evler: ['cinar'], bnk: 0, hk: true, dolap: { elma: 2, yogurt: 1, borek: 1 }, tok: 75, av: 0, kes: {}, rek: { yilan: 0, tugla: 0, gok: 0, labirent: 0, basket: 0, gol: 0 } }; }
export const newFin = () => ({ ciro: 0, online: 0, malzeme: 0, fatura: 0, reklam: 0, yatirim: 0, maas: 0, bahsis: 0, tost: 0, patso: 0, izgara: 0, burger: 0, icecek: 0, tezgah: 0, firin: 0, kasap: 0, manav: 0, bakkal: 0 }); // alt satırlar ciro ve malzeme toplamının dökümüdür;
/* ---------- bölmeler: her biri ayrı açılır, seçilir ve gerektiğinde müşteriye kapatılır ---------- */
export const BOL = {
  on: { n: 'Ön Salon', d: 'Tezgâh, mutfak ve kaldırımdaki masalar. Her zaman açıktır.', m2: 18 },
  arka: { n: 'Arka Salon', u: 'salon', d: 'Apartman altındaki iç salon. Yağmurda müşterinin ilk tercihi.', m2: 20, ks: [6, 5] },
  kor: { n: 'Koridor', u: 'kor', ust: 'arka', d: 'Mutfak kapısından geçide camlı koridor. Isı ve kokuyu keser.', m2: 6, ks: [1] },
  mer: { n: 'Merdiven', u: 'kat', a: 0, b: 1, ust: 'kor', d: 'Üst kata çıkan merdiven ve sahanlıktaki hol.', m2: 14, ks: [4] },
  ust: { n: 'Üst Kat', u: 'kat', a: 1, b: 3, ust: 'mer', d: 'Caddeye bakan üst salon ve balkon.', m2: 46, ks: [10, 6] },
};
export const kademe = (S, id) => { const b = BOL[id]; return !b || !b.u ? 1 : b.a === undefined ? up(S, b.u) : Math.max(0, Math.min(b.b, up(S, b.u)) - b.a); };
export const kurulu = (S, id) => (id === 'ust' ? up(S, 'kat') > 0 : kademe(S, id) > 0); // üst holde de masa durur: merdivenle birlikte kurulur
export const kapali = (S) => (S.kpl && S.kpl[S.shop]) || [];
export function acik(S, id) { for (let k = id; k; k = BOL[k].ust) if (!kurulu(S, k) || kapali(S).includes(k)) return false; return true; }
export const secOf = (t) => (t.u ? 'ust' : t.z > 5 ? 'arka' : 'on');
export const sonraki = (S, id) => { const b = BOL[id]; if (!b.u) return null; const n = up(S, b.u), L = UPS[b.u].c; if (n < (b.a || 0) || n >= (b.b || L.length)) return null; return { c: L[n], n, t: UPS[b.u].t[n], ad: UPS[b.u].s ? UPS[b.u].s[n] : b.n, ks: b.ks[n - (b.a || 0)] || 0 }; };
export const geriDonus = (S, q) => Math.max(2, Math.round(q.c / (q.ks * 14 * (.6 + .4 * attract(S))))); // gün
export const CIH = { v: { n: 'Vantilatör', c: 120, d: 'Buharı ve kokuyu dağıtır. Günlük ₺2 elektrik.' }, k: { n: 'Klima', c: 420, d: 'Bölmeyi serin tutar. Günlük ₺7 elektrik.' } };
export const cihaz = (S, id) => ((S.cih[S.shop] || {})[id]) || {};
const cihN = (S, k) => Object.values(S.cih[S.shop] || {}).reduce((a, q) => a + (q[k] ? 1 : 0), 0);

/* ---------- gider, kredi, beceri ---------- */
export const KREDI = [{ t: 1500, n: 20, tak: 85 }, { t: 3000, n: 24, tak: 145 }, { t: 6000, n: 30, tak: 240 }];
/* uyuyunca ödenecekler. is: o gün pişen ürün sayısı */
export function giderler(S, is = 0) { const L = [['Kira', SITES[S.shop].kira], ['Elektrik', Math.round(16 + Math.min(26, is * .35) + cihN(S, 'v') * 2 + cihN(S, 'k') * 7 + up(S, 'hava') * 2 + up(S, 'kat') * 2)], ['Su', Math.round(6 + Math.min(10, is * .12))]]; if (S.borc) L.push(['Kredi taksiti', S.borc.tak]); return L; }
export const BEC = { hiz: { n: 'Eli çabuk', d: ['Yemek %6 daha hızlı pişer, tezgâhta %5 daha hızlı yürürsün.'] }, paz: { n: 'Pazarlıkçı', d: ['Müşteri %4 daha yüksek fiyatı sorun etmez, esnaf %2 indirim yapar.'] }, yan: { n: 'Ocağa hâkim', d: ['Pişen ürün %20 daha geç yanar.'] } };
export const beceri = (S, k) => (S.bec && S.bec[k]) || 0, puanTop = (S, lv) => lv + Math.floor((S.day - 1) / 2), puanVar = (S, lv) => Math.max(0, Math.min(9, puanTop(S, lv)) - Object.values(S.bec).reduce((a, v) => a + v, 0));

/* ---------- masa deposu: adet S.depo'da, kondisyonlar S.dkd'de ---------- */
export const kdAd = (k) => (k > 90 ? 'sıfır' : k > 70 ? 'iyi' : k > 45 ? 'çizik' : 'yıpranmış');
export function depoPut(S, k, kd = 100) { S.depo[k] = (S.depo[k] || 0) + 1; const L = (S.dkd[k] = S.dkd[k] || []); L.push(Math.round(kd)); while (L.length < S.depo[k]) L.push(85); while (L.length > S.depo[k]) L.shift(); L.sort((a, b) => a - b); }
export function depoTake(S, k, kd) { if (!(S.depo[k] > 0)) return 0; S.depo[k]--; const L = S.dkd[k] || [], i = L.indexOf(kd), v = i >= 0 ? L.splice(i, 1)[0] : L.length ? L.pop() : 85; while (L.length > S.depo[k]) L.shift(); return v; }
export const depoKd = (S, k) => { const L = S.dkd[k] || []; return L.length ? L[L.length - 1] : 85; }, ikinciEl = (k, kd) => Math.round(EQ[k].price * (.25 + .4 * kd / 100) / 5) * 5;
/* arka depo: ürün adedi tutulur, rafta 20'lik koli olarak görünür */
export const AMBAR = 24, TESLIM = 20, koliler = (S) => Object.values(S.ambar).reduce((a, n) => a + Math.ceil(n / BOX), 0);

/* ---------- 2. Elci: her uyanışta yeni liste ---------- */
export function spotList(S) {
  if (S.spot && S.spot.d === S.uy) return S.spot.L; const L = [], M = Object.keys(MASA), kd = () => Math.round(rand(28, 88)); for (let i = 0; i < 3; i++) { const k = i ? pick(M) : pick(['masa2', 'masa4']), q = kd(); L.push({ id: k, kd: q, p: ikinciEl(k, q), n: 1 }); }
  const E = ['izgara', 'fritoz', 'donerlik', 'tost3', 'turbo', 'jenerator', 'radyo', 'neon'].filter((k) => !S.owned[k] && !(S.boxes || []).some((b) => b.id === k)); for (let i = 0; i < 2; i++) { if (E.length && Math.random() < .8) { const k = E.splice(Math.floor(Math.random() * E.length), 1)[0], q = kd(); L.push({ id: k, kd: q, p: ikinciEl(k, q), n: 1 }); } else { const k = pick(M), q = kd(); L.push({ id: k, kd: q, p: ikinciEl(k, q), n: 1 }); } }
  { const G2 = Object.keys(COST), k = pick(G2), n = pick([12, 16, 20]); L.push({ id: k, kd: 60, p: Math.max(5, Math.round(COST[k] * n * .55)), n }); } S.spot = { d: S.uy, L }; return L;
}
const kdN = (v) => Math.max(5, Math.min(100, Math.round(num(v, 85))));
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v), num = (v, d) => (Number.isFinite(v) ? v : d);
const person = (p) => (obj(p) && p.r in ROLE && typeof p.ad === 'string' ? { ad: p.ad.slice(0, 20), r: p.r, lv: Math.max(1, Math.min(3, num(p.lv, 1) | 0)), m: TIP.includes(p.m) ? p.m : 'esnaf', v: p.v in SHIFT ? p.v : 'tam', mo: Math.max(0, Math.min(100, num(p.mo, 70))), yo: Math.max(0, Math.min(100, num(p.yo, 0))) } : null);
export function bizMerge(d, e) {
  if (!obj(e)) return d;
  d.bnk = Math.max(0, num(e.bnk, 0) | 0); d.hk = e.hk !== false; // dededen kalan hesap ve açılış hikâyesi; eski kayıtta ikisi de geçilmiştir
  if (Array.isArray(e.evler)) d.evler = Object.keys(EVLER).filter((k) => e.evler.includes(k)); if (!d.evler.length) d.evler = ['cinar']; d.ev = d.evler.includes(e.ev) ? e.ev : d.evler[0]; // ev alanı olmayan eski kayıt Çınar Apartmanı'nda sürer
  d.bay = BY.oku(e.bay, MENU, GOODS);
  if (obj(e.dolap)) { d.dolap = {}; for (const k in YEMEK) { const n = Math.min(EVLER[d.ev].dol, num(e.dolap[k], 0) | 0); if (n > 0) d.dolap[k] = n; } } d.tok = Math.max(0, Math.min(100, num(e.tok, 75))); d.av = Math.min(999, Math.max(0, num(e.av, 0) | 0)); if (obj(e.kes)) for (const k in e.kes) if (/^[a-z0-9]{1,12}$/.test(k) && e.kes[k]) d.kes[k] = 1; if (obj(e.rek)) for (const k in d.rek) d.rek[k] = Math.max(0, num(e.rek[k], 0) | 0);
  d.kir = temizlik(e.kir); d.sad = sadik(e.sad);
  if (e.shop in SITES) d.shop = e.shop; if (obj(e.stock)) for (const k in COST) if (num(e.stock[k], -1) >= 0) d.stock[k] = Math.floor(e.stock[k]);
  if (Array.isArray(e.boxes)) d.boxes = e.boxes.filter((b) => b && (b.id in COST || b.id in EQ) && b.n > 0).slice(0, 60).map((b) => ({ id: b.id, n: b.n | 0, t: num(b.t, 0), ...(b.kd ? { kd: kdN(b.kd) } : {}) }));
  if (Array.isArray(e.reviews)) d.reviews = e.reviews.filter((r) => r && r.s >= 1 && r.s <= 5 && typeof r.t === 'string').slice(0, 40);
  if (obj(e.online)) d.online.n = num(e.online.n, 0); // paket ve online satış bu sürümde kapalı; alan kayıtta durur
  for (const k in LOOK) { if (obj(e.look) && LOOK[k].o[e.look[k]]) d.look[k] = e.look[k]; } if (obj(e.lookOwn)) d.lookOwn = e.lookOwn; if (obj(e.ads)) d.ads = e.ads; d.disc = !!e.disc;
  if (obj(e.fin)) for (const k in d.fin) d.fin[k] = num(e.fin[k], 0); if (Array.isArray(e.hist)) d.hist = e.hist.filter(obj).slice(-7); if (Array.isArray(e.fis)) d.fis = e.fis.filter((f) => obj(f) && Array.isArray(f.l) && Number.isFinite(f.t)).slice(0, 20); if (typeof e.nav === 'string') d.nav = e.nav; d.h = num(e.h, OPEN_H); d.tut = num(e.tut, 0); d.bf = !!e.bf; d.up = !!e.up; if (obj(e.run)) d.run = e.run;
  if (obj(e.ups)) for (const id in SITES) if (obj(e.ups[id])) { d.ups[id] = {}; for (const k in UPS) d.ups[id][k] = Math.max(0, Math.min(UPS[k].c.length, num(e.ups[id][k], 0) | 0)); if (!d.ups[id].salon) d.ups[id].kat = d.ups[id].kor = 0; if (d.ups[id].kat) d.ups[id].kor = 1; }
  if (Array.isArray(e.tabs)) d.tabs = e.tabs.filter((t) => obj(t) && t.k in MASA && Number.isFinite(t.x) && Number.isFinite(t.z)).slice(0, MAXTAB).map((t) => ({ k: t.k, x: t.x, z: t.z, r: t.r & 3, d: t.d ? 1 : 0, kd: kdN(t.kd), ...(t.u ? { u: 1 } : {}) })); if (d.tabs.some((t) => t.u)) d.kz = 1; if (num(e.v, 0) < 9) d.kz = 1; if (num(e.v, 0) < 8) { d.kz = 1; for (const t of d.tabs) if (t.z > 0 || t.z < -3) t.z += .62; } if (obj(e.depo)) for (const k in MASA) if (num(e.depo[k], 0) > 0) d.depo[k] = Math.min(MAXTAB, e.depo[k] | 0);
  /* 1.7 alanları: eski kayıtta yoksa varsayılan kalır */
  for (const k in d.depo) { const L = obj(e.dkd) && Array.isArray(e.dkd[k]) ? e.dkd[k].map(kdN) : []; while (L.length < d.depo[k]) L.push(85); d.dkd[k] = L.slice(0, d.depo[k]).sort((a, b) => a - b); }
  if (obj(e.ekd)) for (const k in EQ) if (num(e.ekd[k], 0) > 0) d.ekd[k] = kdN(e.ekd[k]); if (obj(e.ambar)) for (const k in COST) if (num(e.ambar[k], 0) >= 1) d.ambar[k] = Math.min(AMBAR * BOX, e.ambar[k] | 0);
  if (obj(e.sip) && Array.isArray(e.sip.L)) { const L = e.sip.L.filter((q) => q && q.id in COST && q.n > 0).slice(0, AMBAR).map((q) => ({ id: q.id, n: Math.min(BOX, q.n | 0) })); if (L.length) d.sip = { L, t: Math.max(0, num(e.sip.t, 5)) }; }
  d.uy = Math.max(0, num(e.uy, 0) | 0); if (obj(e.spot) && Array.isArray(e.spot.L)) d.spot = { d: num(e.spot.d, 0), L: e.spot.L.filter((q) => q && (q.id in COST || q.id in EQ) && q.p > 0 && q.n > 0).slice(0, 6).map((q) => ({ id: q.id, kd: kdN(q.kd), p: q.p | 0, n: q.n | 0, ...(q.sat ? { sat: 1 } : {}) })) };
  d.srv = e.srv === undefined ? ((Array.isArray(e.staff) && e.staff.some((p) => p && p.r === 'garson')) ? 1 : 2) : e.srv === 1 || e.srv === true ? 1 : num(e.v, 0) < 10 ? 2 : e.srv ? 2 : 0;
  if (obj(e.tv)) d.tv = { g: Math.max(0, num(e.tv.g, 0) | 0), y: Math.max(0, num(e.tv.y, 0) | 0) }; // tavla skoru
  /* 3.0 alanları */
  if (Array.isArray(e.oz)) d.oz = e.oz.filter((q) => obj(q) && typeof q.n === 'string' && q.b in BREADS && Array.isArray(q.i) && q.i.length > 1 && q.i.length <= OZI && q.i.every((k) => k in INGS)).slice(0, OZMAX).map((q) => ({ n: q.n.slice(0, 22), b: q.b, i: [...new Set(q.i)].sort(), f: Math.max(0, Math.min(2, num(q.f, 1) | 0)) }));
  if (obj(e.dog)) for (const k in DOGRA) d.dog[k] = Math.max(0, Math.min(DOGN * 2, num(e.dog[k], 0) | 0)); d.raf = Math.max(0, Math.min(100, num(e.raf, 100))); if (obj(e.koh)) for (const id in SITES) if (obj(e.koh[id])) { d.koh[id] = {}; for (const k in KOHNE) if (e.koh[id][k]) d.koh[id][k] = 1; }
  if (obj(e.os)) d.os = e.os; if (e.bsec in BOL) d.bsec = e.bsec;
  if (obj(e.kpl)) for (const id in SITES) if (Array.isArray(e.kpl[id])) d.kpl[id] = e.kpl[id].filter((k) => k in BOL && k !== 'on'); if (obj(e.cih)) for (const id in SITES) if (obj(e.cih[id])) { d.cih[id] = {}; for (const b in BOL) if (obj(e.cih[id][b])) d.cih[id][b] = { ...(e.cih[id][b].v ? { v: 1 } : {}), ...(e.cih[id][b].k ? { k: 1 } : {}) }; }
  if (obj(e.sct)) d.sct = { d: num(e.sct.d, 0) | 0, n: num(e.sct.n, 0) | 0, b: e.sct.b ? 1 : 0 };
  if (obj(e.kpk)) d.kpk = { g: Math.max(0, Math.min(100, num(e.kpk.g, 0))), d: num(e.kpk.d, 0) | 0, s: num(e.kpk.s, 0) | 0 };
  if (Array.isArray(e.lek)) d.lek = e.lek.filter((q) => obj(q) && Number.isFinite(q.x) && Number.isFinite(q.z)).slice(0, 8).map((q) => ({ x: q.x, z: q.z, k: ['sos', 'su', 'cop'].includes(q.k) ? q.k : 'sos', ...(q.u ? { u: 1 } : {}) }));
  if (Array.isArray(e.due)) d.due = e.due.filter((q) => Array.isArray(q) && typeof q[0] === 'string' && num(q[1], -1) >= 0).slice(0, 5).map((q) => [q[0].slice(0, 24), Math.round(q[1])]); if (obj(e.borc) && num(e.borc.n, 0) > 0 && num(e.borc.tak, 0) > 0) d.borc = { n: e.borc.n | 0, tak: Math.round(e.borc.tak), t: num(e.borc.t, 0) }; if (obj(e.bec)) for (const k in BEC) d.bec[k] = Math.max(0, Math.min(3, num(e.bec[k], 0) | 0));
  if (Array.isArray(e.staff)) d.staff = e.staff.map(person).filter(Boolean).slice(0, 5); if (obj(e.aday) && Array.isArray(e.aday.L)) d.aday = { d: num(e.aday.d, 0), L: e.aday.L.map(person).filter(Boolean) }; PZ.merge(d, e); return d;
}
export const rating = (S) => S.reviews.length ? S.reviews.reduce((a, r) => a + r.s, 0) / S.reviews.length : 0;
/* müşteri çekiciliği: konum, puan, görünüş, ilan ve indirim (1 = normal) */
/* masaların çekiciliği: oturma yeri kalabalık çeker, kirli masa kaçırır */
export const crowd = (S) => 1 + Math.min(.4 + .08 * up(S, 'kat'), S.tabs.reduce((a, t) => a + (acik(S, secOf(t)) ? MASA[t.k].s * (t.kd < 40 ? .7 : t.kd > 90 ? 1.1 : 1) : 0), 0) * .025) - S.tabs.filter((t) => t.d).length * .03;
export function attract(S) { const lk = Object.values(S.look).filter((v) => v > 0).length; return Math.max(.6, Math.min(2.6, crowd(S) * (SITES[S.shop] || SITES.meydan).flow * (1 + lk * .03) * (1 + ((rating(S) || 4) - 4) * .12) * (S.ads.ilan ? 1.25 : 1) * (S.ads.sosyal ? 1.35 : 1) * (S.disc ? 1.2 : 1) * (1 - kohneN(S) * .04))) * PZ.cekim(S); }

const WHO = ['Ayşe T.', 'Mehmet K.', 'Elif S.', 'Hasan B.', 'Zeynep A.', 'Murat D.', 'Fatma Y.', 'Can Ö.', 'Derya G.', 'Emre Ş.'];
const TXT = { 5: ['Tam kıvamında, eline sağlık.', 'Hem hızlı hem lezzetli, yine geleceğim.', 'Mahallenin en iyi büfesi.'], 4: ['Güzeldi, biraz bekledim.', 'Lezzetli, fiyatı da makul.'], 3: ['Tadı iyi ama epey bekledim.', 'Fena değil, daha hızlı olabilir.'], 2: ['Sıra hiç ilerlemedi, siparişimi alamadım.', 'Siparişim gelmeden gitmek zorunda kaldım.'], 1: ['Beklemekten vazgeçtim.', 'Kimse ilgilenmedi, bir daha zor.'] };
export function addReview(S, s, t) { S.reviews.unshift({ w: pick(WHO), s, t: t || pick(TXT[s]), d: S.day, r: '' }); S.reviews.length = Math.min(40, S.reviews.length); }
export const replies = (s) => (s >= 4 ? ['Teşekkürler, yine bekleriz!', 'Afiyet olsun.'] : ['Kusura bakma, bir dahaki bizden.', 'Haklısın, daha hızlı olacağız.']);
export function reply(S, i, t) { const r = S.reviews[i]; if (!r || r.r) return ''; r.r = t; if (r.s <= 3) { r.s++; return 'Müşteri puanını bir yıldız yükseltti.'; } return 'Yanıtın gönderildi.'; }
export { rand };
