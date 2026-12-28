/* Vardiya: günün havası ve mahalle olayları, müşteri kişilikleri, hijyen, şikâyet ve kapanış raporu.
   Üstteki kurallar yalnız gün numarasına bakar (aynı gün hep aynı hava ve olay); alttaki `createVardiya` oyuna `g` ile bağlanır. */
import * as BZ from './biz.js';
import * as PZ from './pazar.js';
import { disari } from './ust.js';
const pick = (a) => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const zar = (d, k) => { const x = Math.sin(d * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/* ---------- takvim, hava, olay ---------- */
export const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], haftasonu = (d) => (d - 1) % 7 > 4, gunAdi = (d) => GUN[(d - 1) % 7];
export const HAVA = { acik: 'Açık', yagmur: 'Yağmurlu', sis: 'Sisli', ruzgar: 'Rüzgârlı' };
const HV = 'acik yagmur ruzgar acik sis acik yagmur acik ruzgar yagmur sis'.split(' '), OL = ['', 'firin', 'denetim', 'kesinti', '', 'kasap', '', 'denetim', 'firin', 'kesinti', '', 'kasap'];
export const hava = (d) => HV[(d - 1) % HV.length];
const aralik = (h, a, b, y) => cl(Math.min((h - a) / y, (b - h) / y), 0, 1);
export function yagmur(d, h) { if (hava(d) !== 'yagmur') return 0; const s = 7.3 + zar(d, 3) * 2.2; return Math.max(aralik(h, s, s + 2.6, .15), aralik(h, s + 5, s + 8.2, .2)); }
export const sis = (d, h) => (hava(d) === 'sis' ? Math.max(.35, 1 - Math.max(0, h - 9.5) * .16) : 0), ruzgar = (d) => (hava(d) === 'ruzgar' ? 1 : hava(d) === 'yagmur' ? .35 : 0);
/* hafta sonu kalabalığı, elektrik kesintisi, fırın ya da kasap kampanyası, belediye denetimi */
export const olay = (d) => (haftasonu(d) ? 'haftasonu' : OL[(d - 1 - 2 * Math.floor((d - 1) / 7)) % OL.length]);
export const olaySaat = (d) => 10.5 + zar(d, 4) * 5.5, KESINTI = 1.5, JEN = 90, IND = .75;
const clk = (h) => String(Math.floor(h)).padStart(2, '0') + '.' + String(Math.floor(h % 1 * 4) * 15).padStart(2, '0');
export function olayYazi(d) { const s = clk(olaySaat(d)), z = ozel(d) && OZEL[ozel(d)].y; return [z, { haftasonu: 'Hafta sonu, mahalle kalabalık olacak', kesinti: `Saat ${s} civarı elektrik kesintisi bekleniyor`, firin: 'Fırında bugün %25 indirim var', kasap: 'Kasapta bugün %25 indirim var', denetim: `Saat ${s} civarı belediye hijyen denetimi var` }[z && olay(d) === 'haftasonu' ? '' : olay(d)]].filter(Boolean).join('. '); }

/* özel günler: haftanın belli günlerinde, belli saatlerde kalabalığın türü ve istekleri değişir. a, b: başlangıç ve bitiş; sus: sokağın süsleneceği saat; k: çekim */
export const OZEL = {
  fener: { n: 'Fener şenliği', a: 17.5, b: 21, sus: 13, k: 1.3, tip: { grup: 2.2 }, ist: { cay: 1.6, simit: 1.4 }, bah: 1.25, y: 'Akşam 17.30’da sokakta fener şenliği var, kestaneci de gelecek', b0: 'Fener şenliği başladı! Sokak ışıklandı, akşam kalabalık olacak.', say: ['Şenliğe geldik usta, karnımız acıktı!', 'Fenerler ne güzel olmuş, bir de tost olsa.', 'Şenlik bitmeden bir şeyler atıştıralım.'] },
  mac: { n: 'Maç akşamı', a: 17.8, b: 20.5, sus: 15, k: 1.25, tip: { grup: 3, normal: 1.2 }, ist: { kola: 3, cekirdek: 3 }, bah: 1.1, y: 'Akşam 18.00’de maç var, taraftarlar uğrayacak', b0: 'Maç akşamı! Taraftarlar geliyor, kola ve çekirdek çok gider.', say: ['Maça yetişeceğiz usta, elini çabuk tut!', 'Bu akşam kesin kazanıyoruz!', 'Devre arası geldim, çabuk olsun!'] },
  okul: { n: 'Okul çıkışı', a: 15, b: 16.6, sus: 0, k: 1.25, tip: { ogrenci: 7, memur: .3 }, ist: { ayran: 2.4, portakal: 1.6, sakiz: 2 }, bah: 1, y: 'Saat 15.00’te okul çıkışı var, öğrenciler gelecek', b0: 'Okul dağıldı! Öğrenciler geliyor, ayran ve uygun fiyatlı tostlar çok gider.', say: ['Usta zil çaldı, çok acıktık!', 'Harçlığım bu kadar, bir tost olur mu?', 'Matematikten çıktım, yemek şart!'] },
  bayram: { n: 'Bayram sabahı', a: 7, b: 11, sus: 6, k: 1.2, tip: { normal: 2, grup: 1.6, memur: .2 }, ist: { cay: 4 }, bah: 2, y: 'Bugün bayram. Sabah çay çok gider, bahşişler bol', b0: 'Bayramın kutlu olsun usta! Sabah çay çok gider, bahşişler iki kat.', say: ['İyi bayramlar usta!', 'Bayramın mübarek olsun, bir çay içeriz.', 'Bayram ziyaretine çıktık, önce bir atıştıralım.'] },
};
export const ozel = (d) => { if (d < 3) return ''; if (d % 12 === 10) return 'bayram'; const g = (d - 1) % 7; return g === 5 ? 'fener' : g === 2 ? 'mac' : g === 0 || g === 3 ? 'okul' : ''; };
export const ozelSim = (d, h) => { const k = ozel(d); return k && h >= OZEL[k].a && h < OZEL[k].b ? OZEL[k] : null; };

/* ---------- müşteri kişilikleri ---------- */
/* k: karakterler, sab: sabır, bah: bahşiş, ses: söylenince yanındakiler de etkilenir */
export const TIP = {
  normal: { n: 'Mahalleli', k: ['teyze', 'taksici', 'esnaf', 'isci', 'kadin', 'dede', 'abla', 'emekli', 'hanim'], w: 42, sab: 1, bah: 1, soy: ['Usta, bizimki ne oldu?', 'Biraz uzadı sanki.'], git: ['Bekleyemem, gidiyorum!', 'Bu kadar da beklenmez.'], iyi: ['Eline sağlık usta!', 'Bereketli olsun!'] },
  memur: { n: 'Aceleci memur', k: ['isadami', 'kadin', 'kurye'], w: 17, sab: .72, bah: 1.15, ses: 1, gel: ['Mesaiye on dakika var, hızlı olsun!', 'Molam bitiyor, elini çabuk tut usta.'], soy: ['Usta kaçta çıkacak bu, daireye geç kaldım!', 'Saate bakıyorum, hâlâ bekliyorum!'], git: ['Mesaim başladı, kalsın!', 'Vaktimi yediniz, bir daha gelmem!'], iyi: ['Tam vaktinde, sağ ol!', 'İşte servis bu!'] },
  gurme: { n: 'Seçici gurme', k: ['abla', 'dede', 'isadami', 'hanim'], w: 13, sab: 1.15, bah: 1.7, gel: ['Ekmeği çıtır, içi dengeli olsun.', 'Sunuma da tada da bakarım.'], soy: ['İyi yemek beklenir ama bu kadar değil.', 'Soğutmadan getirseniz bari.'], git: ['Bu özensizliği yazacağım.', 'Beklediğime değmedi.'], iyi: ['Kıvamı yerinde, tebrikler.', 'Damağımda kaldı!'] },
  ogrenci: { n: 'Geç kalan öğrenci', k: ['ogrenci', 'kiz', 'genc', 'sarisin'], w: 17, sab: .8, bah: .5, gel: ['Ders başladı bile, ucuzundan bir şey!', 'Hoca yoklama alacak, çabuk olsun abi!'], soy: ['Abi dersi kaçırdım ya!', 'Otobüs kaçıyor!'], git: ['Boş ver, kantinden yerim!', 'Geç kaldım, kaçtım!'], iyi: ['Yetişirim bununla, eyvallah!', 'Efsane abi!'] },
  grup: { n: 'Arkadaş grubu', k: ['ogrenci', 'kiz', 'isci', 'kadin', 'esnaf', 'genc', 'sarisin'], w: 11, sab: 1.25, bah: 1.25, ses: 1, gel: ['Kalabalığız usta, hepsi birlikte çıksın!', 'Hepimiz açız, donat!'], soy: ['Heyy, masayı mı yiyelim?', 'Usta bizi unuttun galiba!'], git: ['Kalkın çocuklar, başka yere gidiyoruz!', 'Kaç kişiyiz, hepimiz gidiyoruz!'], iyi: ['Çok güldük, çok yedik!', 'Haftaya yine buradayız!'] },
};
const NED = { bekleme: 'Uzun bekleme', hijyen: 'Kirli tezgâh ya da masa', fiyat: 'Fiyatların yazmaması', yanik: 'Yanık ürün verilmesi', sunum: 'Özensiz sunum', hava: 'Sıcak ya da havasız salon', pahali: 'Yüksek fiyat', hasere: 'Dükkânda fare ya da böcek' };
const YOR = { hijyen: ['Tezgâh kirliydi, çöp taşmıştı.', 'Masalar silinmemiş, iştahım kaçtı.'], fiyat: ['Ürünlerin fiyatı yazmıyor, hesapta sürpriz oldu.'], yanik: ['Yanmış ürünü vermeye kalktılar!'], sunum: ['Tadı fena değil ama sunum özensiz.'], hava: ['Salon havasızdı, üstüm başım koktu.'], pahali: ['Bu porsiyona bu fiyat çok fazla.', 'Pahalı buldum, karşı sokakta yarı fiyatı.'], hasere: ['Mutfakta fare gördüm, bir daha gelmem!', 'Tezgâhın altında böcek geziyordu.'] };
export const sadik = (e) => { const o = {}; for (const k in TIP) o[k] = e && Number.isFinite(e[k]) ? cl(e[k], 0, 1) : .5; return o; }, temizlik = (e) => { const o = {}; for (const k of ['cop', 'bul', 'tez']) o[k] = e && Number.isFinite(e[k]) ? cl(e[k], 0, 40) : 0; return o; };
/* hijyen puanı: çöp, bulaşık, tezgâh kiri, silinmemiş masa ve bekleyen yanık ürün düşürür */
export const hijyen = (S, yanik = 0) => { const k = S.kir; return Math.round(cl(100 - Math.min(35, Math.max(0, k.cop - 5) * 4) - Math.min(30, Math.max(0, k.bul - 5) * 3.5) - Math.min(35, Math.max(0, k.tez - 5) * 5) - Math.min(30, S.tabs.filter((t) => t.d).length * 6) - Math.min(24, (S.lek || []).length * 6) - Math.min(20, yanik * 6) - (S.hsr ? Math.min(45, S.hsr.f * 14 + S.hsr.b * 3) : 0), 0, 100)); };

export function createVardiya(g) {
  const S = () => g.S(), R = () => g.run(), look = (k) => S().look[k] || 0; let bal = [], teftis = null, dumT = 0, uyar = 0, kart = null, elk0 = true, pt = 0;
  const $o = document.querySelector('#olay'), $b = document.querySelector('#bal');
  const yanan = () => { const r = R(); return r ? r.machines.filter((m) => m.s === 'burnt').length + r.heat.filter((h) => h.s === 'burnt').length : 0; }, puan = () => hijyen(S(), yanan());
  /* kesik: şebeke yok; sig: sigorta attı. Satın alınmış jeneratör ikisini de karşılar */
  const kesik = () => { const s = S(); if (olay(s.day) !== 'kesinti') return false; const a = olaySaat(s.day); return s.h >= a && s.h <= a + KESINTI; }, elektrik = () => { const r = R(); return !r || !!r.jen && !r.sig || !!S().owned.jenerator || (!r.sig && !kesik()); }, jenCalis = () => { const r = R(); return !!r && !!S().owned.jenerator && (!!r.sig || kesik()); };
  function yuk() { const r = R(), c = Object.values(S().cih[S().shop] || {}); return r.machines.filter((m) => m.s === 'cooking').length * 1.4 + r.heat.filter((h) => h.k === 'fritoz' && h.s === 'cooking').length * 1.6 + c.reduce((a, q) => a + (q.k ? 1 : 0) + (q.v ? .2 : 0), 0); }
  function sigorta() { const r = R(); if (!r || !r.sig) return; r.sig = 0; r.jy = 0; g.sig(0); g.sfx('place'); }

  /* konuşma balonu: başının üstünde birkaç saniye durur */
  function soyle(p, t, kiz) { if (g.fis(p, t)) { p.talk = 1.8; return; } if (bal.length > 2) bal.shift().e.remove(); const o = bal.find((b) => b.p === p); if (o) { o.e.remove(); bal.splice(bal.indexOf(o), 1); } const e = document.createElement('div'); e.className = 'bl' + (kiz ? ' no' : ''); e.textContent = t; $b.append(e); bal.push({ p, e, t: 2.6 + t.length * .04 }); p.talk = 1.8; }
  function ciz(dt) { for (const b of bal.slice()) { b.t -= dt; const ok = b.t > 0 && g.people.includes(b.p) && g.basi(b.p, b.e); if (b.t <= 0 || !g.people.includes(b.p)) { b.e.remove(); bal.splice(bal.indexOf(b), 1); } else b.e.style.visibility = ok ? '' : 'hidden'; } }

  /* kimin geleceği: saat, hafta sonu ve o grubun dükkâna sadakati belirler */
  const oz = () => ozelSim(S().day, S().h);
  function tipSec() { const s = S(), h = s.h, L = Object.keys(TIP).map((k) => [k, TIP[k].w * (.5 + s.sad[k]) * (k === 'ogrenci' && h < 9.5 ? 1.8 : k === 'memur' && (h < 9.5 || (h > 11.7 && h < 14)) ? 1.6 : k === 'grup' && haftasonu(s.day) ? 2.4 : 1) * (oz() && oz().tip[k] || 1)]); let x = Math.random() * L.reduce((a, l) => a + l[1], 0); return (L.find((l) => (x -= l[1]) <= 0) || L[0])[0]; }
  function girdi(c, tip) { c.tip = tip; c.adj = 0; c.sy = 0; const T = TIP[tip], s = S().sad[tip]; c.say = oz() && Math.random() < .55 ? pick(oz().say) : s > .68 && Math.random() < .4 ? pick(['Yine ben usta, her zamankinden!', 'Geçen seferki tadı unutamadım.']) : T.gel ? pick(T.gel) : c.say || pick(['Kolay gelsin usta, masaya geçtik.', 'Selam usta, karnımız aç.']); return T.sab; }
  /* tezgâha ya da masaya vardığı an: temizliğe ve etikete bakar. false: siparişten vazgeçer */
  function geldi(c) {
    const h = puan(), sec = c.tip === 'gurme'; if (h < (sec ? 58 : 38) && Math.random() < (sec ? .7 : .45)) { c.ned = 'hijyen'; soyle(c.p, pick(['Burası çok kirli, vazgeçtim.', 'Şu çöpe bak, burada yenmez!']), 1); return false; }
    { const q = S().hsr; if (q.f + q.b && Math.random() < Math.min(.4, q.f * .12 + q.b * .025)) { c.ned = 'hasere'; soyle(c.p, q.f ? pick(['Aaa, fare! Ben kaçtım!', 'Şurada fare koştu, burada yemem!']) : pick(['Tezgâhta böcek var, vazgeçtim!', 'O kıpırdayan böcek mi? Kalsın!']), 1); return false; } }
    const f = PZ.bakis(S(), c); if (f > 1) { c.ned = 'pahali'; soyle(c.p, pick(['Bu fiyata mı? Kalsın usta.', 'Ooo, el yakıyor! Başka yere bakayım.', 'Bir öğün için çok pahalı, vazgeçtim.']), 1); return false; }
    if (!look('tag') && (sec || c.tip === 'ogrenci') && Math.random() < .5) { c.adj -= .12; c.kus = 'fiyat'; soyle(c.p, pick(['Fiyatlar neden yazmıyor?', 'Ne kadar tutacak, bilelim de.'])); }
    else if (c.masa && g.konfor(c) < .7) { c.adj -= .12; c.kus = 'hava'; soyle(c.p, pick(['İçerisi çok havasız usta, bir pencere açsan?', 'Burası hamam gibi olmuş.', 'Yanık kokusu sinmiş buraya.'])); } else if (h < 60) { c.adj -= .1; c.kus = 'hijyen'; soyle(c.p, pick(['Tezgâhı bir silseniz iyi olur.', 'Biraz temizlik şart.'])); } else if (f > 0) { c.adj -= .1; c.kus = 'pahali'; soyle(c.p, pick(['Fiyatlar biraz yükselmiş usta.', 'Eskiden daha ucuzdu bu.'])); } else if (f < 0) { c.adj += .06; if (Math.random() < .35) soyle(c.p, pick(['Fiyatlar çok uygun, eline sağlık!', 'Bu fiyata bulunmaz.'])); else if (c.masa) soyle(c.p, c.say); } else if (g.yagis() > .4 && Math.random() < .25) soyle(c.p, 'Sırılsıklam oldum, içerisi iyi geldi.'); else if (c.masa) soyle(c.p, c.say); return true;
  }
  /* beklerken her adımda: sabır çarpanı döner, eşiklerde söylenir */
  function bekle(c, dt, f) {
    if (!c.tip) return 1; const T = TIP[c.tip], a = f < .28 ? 2 : f < .55 ? 1 : 0; if (a > c.sy) { c.sy = a; const t = pick(T.soy); soyle(c.p, t, a > 1); if (a > 1 || T.ses) { g.homurtu(); for (const o of g.waits()) if (o !== c && o.pat) o.pat -= o.max * .03; } }
    return (dumT > 5 ? 1.25 : 1) / (c.masa ? Math.max(.65, g.konfor(c)) : 1) * (puan() < 50 ? 1.15 : 1) * (c.masa && disari(c.masa.d) && g.yagis() > .4 ? 1.4 : 1);
  }
  const sad = (c, d) => { const s = S().sad; if (c.tip) s[c.tip] = cl(s[c.tip] + d, 0, 1); }, sikayet = (k) => { const r = R(); if (r) r.sik[k] = (r.sik[k] || 0) + 1; };
  function kacti(c) { const k = c.ned || (c.yanik ? 'yanik' : 'bekleme'), T = TIP[c.tip] || TIP.normal; sikayet(k); sad(c, -.05); if (!c.ned) soyle(c.p, pick(T.git), 1); if (Math.random() < .6) { BZ.addReview(S(), Math.random() < .5 ? 1 : 2, YOR[k] && pick(YOR[k])); g.bildir(); } return pick(T.git); }
  /* ödeme: memnuniyet beklemeden, sunumdan, temizlikten ve yanık üründen çıkar; bahşiş ve yorum ona bağlıdır */
  function memnun(c, f) { const u = c.tip === 'gurme' ? 2 : 1, h = puan(); return cl(f + .04 + (c.adj || 0) + ((look('vit') ? .06 : 0) + (look('sun') ? .04 : 0) - (!look('vit') && !look('sun') && u > 1 ? .08 : 0)) * u + (h < 80 ? (h - 80) / 220 * u : .03) - (c.yanik ? .25 : 0) - (S().raf < 40 ? .05 : 0) + (S().look.sus ? .03 : 0) - (c.masa ? (1 - g.konfor(c)) * .2 : 0), .05, 1); }
  function odedi(c, m) {
    const s = S(), T = TIP[c.tip] || TIP.normal; sad(c, m > .6 ? .012 : m < .35 ? -.04 : 0); const h = puan(); let k = c.yanik ? 'yanik' : h < 60 ? 'hijyen' : c.kus || (m < .45 ? 'bekleme' : c.tip === 'gurme' && !look('vit') && !look('sun') ? 'sunum' : ''); if (k && m < .75) sikayet(k); else k = '';
    if (Math.random() < (k === 'hijyen' ? .55 : .38)) { let y = m > .62 ? 5 : m > .42 ? 4 : m > .25 ? 3 : 2; if (k === 'hijyen' || k === 'yanik') y = Math.min(y, h < 45 ? 2 : 3); else if (k === 'fiyat' || k === 'sunum' || k === 'pahali') y = Math.min(y, 4); BZ.addReview(s, y, y < 5 && YOR[k] ? pick(YOR[k]) : undefined); }
    return { iyi: pick(T.iyi) };
  }
  /* yanık ürün: geri çevrilir, sabır ve memnuniyet düşer */
  function yanikVer(c, ad) { c.yanik = 1; c.pat -= c.max * .22; soyle(c.p, pick([`Bu ${ad} kömür olmuş, yemem bunu!`, 'Yanmış bu usta, yenisini yap!']), 1); g.homurtu(); sikayet('yanik'); g.warn('Müşteri yanık ürünü geri çevirdi.'); }

  /* ---------- hijyen ---------- */
  const kirlet = (k, n) => { const v = S().kir[k]; S().kir[k] = Math.min(40, v + n); if (k === 'tez' && v < 5 && v + n >= 5) g.msg('Tezgâh kirlendi. Lavabo arabasındaki mavi bezi al, lekeleri sil.'); }, IS = { cop: ['Çöpü boşalt', 'Çöp boşaltıldı.'], bul: ['Bulaşığı yıka', 'Bulaşık bitti.'], tez: ['Tezgâhı sil', 'Tezgâh tertemiz.'] };
  const isAdi = (k) => (S().kir[k] >= 3 ? IS[k][0] : ''), enKirli = (n) => { const k = S().kir, L = Object.keys(IS).sort((a, b) => k[b] - k[a]); return k[L[0]] >= n ? L[0] : ''; }, temizle = (k, sus) => { S().kir[k] = 0; uyar = 0; if (!sus) g.msg(IS[k][1] + ' Hijyen: %' + puan()); g.gorunum(); };

  /* ---------- olaylar ---------- */
  const kartAc = (k, t, b, f) => { if (kart === k) return; kart = k; $o.innerHTML = `<p></p>${b ? '<button></button>' : ''}`; $o.firstChild.textContent = t; if (b) { $o.lastChild.textContent = b; $o.lastChild.onclick = f; } $o.classList.remove('hidden'); pt = b ? 1e9 : 7; }, kartKapa = () => { kart = null; $o.classList.add('hidden'); };
  function jenerator() { const s = S(), r = R(); if (!r || r.jen) return; if (s.money < JEN) return g.warn('Jeneratör kirası için paran yetmiyor.'); s.money -= JEN; s.fin.fatura += JEN; r.jen = 1; kartKapa(); g.jenSes(); g.msg('Jeneratör çalışıyor. Bugün elektrik kesilmez.'); g.hud(); }
  function basla() { const d = S().day, y = olayYazi(d); teftis = null; dumT = uyar = 0; elk0 = true; kartAc('gun', `${gunAdi(d)}, hava ${HAVA[hava(d)].toLocaleLowerCase('tr')}. ${y ? y + '.' : 'Mahalle sakin.'}`); }
  function bitir() { kartKapa(); for (const b of bal) b.e.remove(); bal = []; if (teftis && teftis.p) g.birak(teftis.p); teftis = null; }
  function denetle(dt) {
    const s = S(), r = R(), a = olaySaat(s.day); if (r.den) return; if (!teftis) { if (s.h < a || !r.open) return; teftis = { p: g.kisi('isadami', { top: '#33415a' }, -2.32), t: 0, a: 0 }; g.msg('Belediye denetçisi geliyor.'); return; }
    const p = teftis.p; if (!teftis.a) { if (g.yuru(p, -2.32, -1.25, 1.7, dt)) { teftis.a = 1; soyle(p, 'Kolay gelsin, hijyen denetimi.'); p.mode = 'phone'; } return; } p.speed = 0; g.don(p, dt); teftis.t += dt; if (teftis.t < 6) return;
    r.den = 1; const q = s.hsr, h = Math.min(puan(), q.f ? 49 : q.b ? 74 : 100); if (q.f + q.b) soyle(p, q.f ? 'Mutfakta fare var!' : 'Mutfakta böcek var!', 1); if (h >= 75) { s.money += 60; soyle(p, `Puanınız ${h}. Örnek dükkân!`); BZ.addReview(s, 5, 'Belediye hijyen denetiminden tam not aldı.'); g.msg('Denetimden geçtin: +₺60 temizlik ödülü.'); } else if (h >= 50) { soyle(p, `Puanınız ${h}. Bu seferlik uyarı.`); g.msg('Denetim uyarısı: hijyeni 75’in üstünde tut.'); } else { s.money -= 120; s.fin.fatura += 120; sikayet('hijyen'); soyle(p, `Puanınız ${h}. Ceza yazıyorum!`, 1); BZ.addReview(s, 1, 'Belediye denetiminde hijyen cezası aldı.'); g.msg('Hijyen cezası: −₺120.'); } g.hud(); p.mode = 'stand'; g.birak(p); teftis = null;
  }
  function tick(dt) {
    const r = R(), s = S(), o = olay(s.day), a = olaySaat(s.day); if (!r) return; if (pt < 1e8 && (pt -= dt) <= 0 && kart) kartKapa();
    const e = elektrik(); if (!r.sig && (r.sg || 0) < 2 && BZ.rush(s.h) > 1 && Math.random() < dt * .0011 * yuk()) { r.sig = 1; r.sg = (r.sg || 0) + 1; g.sig(1); g.sfx('burn'); if (s.owned.jenerator) g.msg('Yüklenince sigorta attı, jeneratör devrede. Arka duvardaki sigortayı kaldır.'); }
    { const z = oz(); if (z && r.oz !== z.n) { r.oz = z.n; g.msg(z.b0); g.bildir(); } }
    if (jenCalis()) { if (!r.jy) { r.jy = 1; s.money -= 15; s.fin.fatura += 15; g.jenSes(); if (!r.sig) g.msg('Elektrik gitti, jeneratör devraldı. Yakıt: −₺15.'); g.hud(); } } else r.jy = 0;
    if (e !== elk0) { elk0 = e; g.isik(); g.msg(e ? 'Elektrik geldi.' : r.sig ? 'Yüklenince sigorta attı! Mutfağın arka duvarındaki sigortayı kaldır.' : 'Elektrik kesildi! Izgara tüple çalışır, soğuk içecek satılır.'); }
    if (o === 'kesinti' && !r.jen && !s.owned.jenerator) { if (s.h > a - 1 && s.h < a + KESINTI) kartAc(e ? 'k0' : 'k1', e ? `Elektrik ${clk(a)} civarı kesilecek.` : 'Elektrik kesik. Tost, fritöz durdu.', `Jeneratör: ₺${JEN}`, jenerator); else if (kart === 'k1' || kart === 'k0') kartKapa(); }
    if (o === 'denetim') { if (!r.den && s.h > a - 1.75 && s.h < a) kartAc('d0', `${clk(a)} civarı denetim var. Hijyen şu an %${puan()}. ${s.hsr.f + s.hsr.b ? 'Mutfaktaki haşereyi yok et.' : 'Çöpü, bulaşığı ve masaları temizle.'}`); denetle(dt); }
    dumT = yanan() ? dumT + dt : 0; if (dumT > 5 && uyar < 2) { uyar = 2; g.warn('Duman çıkıyor! Yananı hemen at, müşteriler rahatsız oluyor.'); } if (!yanan() && uyar === 2) uyar = 0;
    if (!uyar && enKirli(11)) { uyar = 1; g.msg({ cop: 'Çöp kovası taştı, boşalt.', bul: 'Bulaşık birikti, yıka.', tez: 'Tezgâh kirlendi, sil.' }[enKirli(11)] + ' Hijyen: %' + puan()); }
  }
  /* günün çekim gücü: hava, hafta sonu, sadakat ve hijyen */
  const cekim = () => { const s = S(), L = Object.values(s.sad), y = g.yagis() > .4; return (.8 + .4 * L.reduce((a, v) => a + v, 0) / L.length) * (haftasonu(s.day) ? 1.3 : 1) * (y ? (BZ.acik(s, 'arka') ? 1.4 : 1.12) : hava(s.day) === 'sis' ? .92 : 1) * (puan() < 50 ? .85 : 1) * (oz() ? oz().k : 1); };
  function rapor(r) { const e = Object.entries(r.sat).sort((a, b) => b[1] - a[1])[0], k = Object.entries(r.sik).sort((a, b) => b[1] - a[1])[0], n = (id) => (BZ.MENU[id] ? BZ.MENU[id].n : BZ.DRINKS[id].name); return { cok: e ? `${n(e[0])} ×${e[1]}` : 'Yok', sik: k ? `${NED[k[0]]} ×${k[1]}` : 'Şikâyet yok', hij: hijyen(S()) }; }
  return { oz, sad, kart: kartAc, kartKapa: (k) => { if (kart === k) kartKapa(); }, kesik, jenCalis, sigorta, yuk, tipSec, girdi, geldi, bekle, kacti, memnun, odedi, yanikVer, kirlet, isAdi, enKirli, temizle, puan, elektrik, basla, bitir, tick, ciz, cekim, rapor, soyle, indirim: (id) => (BZ.GOODS[id] && BZ.GOODS[id].s === olay(S().day) ? IND : 1), get teftis() { return teftis; } };
}
