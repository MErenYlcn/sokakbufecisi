/* Sokak Büfecisi: oyun verileri (tasarım belgesindeki sayılar) */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});

  SB.data = {
    DAY_TIME: 90,
    COOK: 5, COOK_TURBO: 3.2, BURN: 6.5,
    goal: (day) => Math.min(1500, 250 + 60 * day),

    BREADS: {
      beyaz:   { name: 'Beyaz ekmek', short: 'Beyaz', price: 12 },
      ayvalik: { name: 'Ayvalık ekmeği', short: 'Ayvalık', price: 20 },
    },
    INGS: {
      kasar:   { name: 'Kaşar',  price: 8,  col: '#ffd23d' },
      sucuk:   { name: 'Sucuk',  price: 14, col: '#9a2f22' },
      salam:   { name: 'Salam',  price: 10, col: '#ee93a3' },
      domates: { name: 'Domates', price: 5, col: '#e53b2c' },
      biber:   { name: 'Biber',  price: 5,  col: '#57b447' },
    },
    DRINKS: {
      ayran:    { name: 'Ayran',         price: 8 },
      kola:     { name: 'Kola',          price: 12 },
      portakal: { name: 'Portakal suyu', price: 18 },
    },

    BASE_OWNED: ['beyaz', 'kasar', 'ayran'],

    // Market: sekme -> ürünler
    TABS: ['Malzeme', 'Mutfak', 'İçecek', 'Dekor'],
    SHOP: [
      { id: 'sucuk',    tab: 0, name: 'Sucuk',           price: 90,  desc: 'Yeni malzeme. Her tosta +14 ₺ ekler.' },
      { id: 'domates',  tab: 0, name: 'Domates',         price: 120, desc: 'Yeni malzeme. Her tosta +5 ₺ ekler.' },
      { id: 'salam',    tab: 0, name: 'Salam',           price: 200, desc: 'Yeni malzeme. Her tosta +10 ₺ ekler.' },
      { id: 'biber',    tab: 0, name: 'Yeşil biber',     price: 240, desc: 'Yeni malzeme. Her tosta +5 ₺ ekler.' },
      { id: 'ayvalik',  tab: 0, name: 'Ayvalık ekmeği',  price: 350, desc: 'Yeni ekmek çeşidi. Tost 20 ₺\'den başlar.' },
      { id: 'tost3',    tab: 1, name: '3. tost makinesi', price: 220, desc: 'Aynı anda üç tost pişer.' },
      { id: 'turbo',    tab: 1, name: 'Turbo ızgara',    price: 260, desc: 'Pişme süresi 5 sn\'den 3,2 sn\'ye düşer.' },
      { id: 'kola',     tab: 2, name: 'Kola',            price: 180, desc: 'Yeni içecek. Tanesi 12 ₺.' },
      { id: 'portakal', tab: 2, name: 'Portakal suyu',   price: 420, desc: 'Yeni içecek. Tanesi 18 ₺.' },
      { id: 'sabir',    tab: 2, name: 'Sabır çayı',      price: 280, desc: 'Müşterilerin sabrı ×1,3 olur.' },
      { id: 'radyo',    tab: 3, name: 'Nostalji radyo',  price: 150, desc: 'Müşteri sabrı ×1,1. Tezgâhın üstüne konur.' },
      { id: 'saksi',    tab: 3, name: 'Saksı çiçeği',    price: 130, desc: 'Bahşiş oranı 0,35\'ten 0,5\'e çıkar.' },
      { id: 'neon',     tab: 3, name: 'Neon tabela',     price: 400, desc: 'Her satış ×1,1 kazandırır.' },
    ],

    // Müşteri tipleri
    CUSTOMERS: [
      { id: 'teyze',   say: ['Evladım az yakma ha!', 'Ellerine sağlık şimdiden.'] },
      { id: 'ogrenci', say: ['Abi zil çalacak, acele!', 'Usta hızlı bi şey yap.'] },
      { id: 'taksici', say: ['Kapıda taksi bekliyor!', 'Usta sıcak olsun.'] },
      { id: 'esnaf',   say: ['Kolay gelsin usta.', 'Dükkâna yetişmem lazım.'] },
      { id: 'abla',    say: ['Bol malzemeli olsun.', 'Merhaba, açım valla!'] },
      { id: 'dede',    say: ['Eskiden tost 1 liraydı...', 'Çıtır olsun evlat.'] },
    ],
  };
})();
