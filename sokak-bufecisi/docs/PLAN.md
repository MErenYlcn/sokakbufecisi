# Sokak Büfecisi: Plan, Şema ve Tasarım (devam edecek kişi için)

Bu dosya projenin **tamamını** anlatır: ne yapıldı, nasıl çalışıyor, nerede ne var, sırada ne var. Kaynak tasarım belgesi `docs/oyun-tasarim-belgesi.docx` (Köşe Tostçusu). İsim **Sokak Büfecisi** olarak değiştirildi, oyun 3D'ye taşındı.

> **Güncelleme (gezilebilir sürüm).** Kök `index.html` artık `js/game.js` ile çalışır. Aşağıdaki 1, 3, 4 ve 9. bölümlerdeki `game3d.js` / `models.js` anlatımı önceki 3D sürüme aittir. Bölüm 2'deki kurallar ve sayılar aynen geçerlidir. Farklar:
>
> - Oyuncu ustayla mahallede yürür. Modlar: `menu`, `walk`, `work`. Gün aşamaları: `morning`, `day`, `evening`.
> - Alışveriş dükkânlarda yapılır (fiyatlar aynı). Toptancı ekranı kalktı.
> - Eklenenler: paket servis, günlük 3 görev, puan ve unvan (unvan başına bahşiş %4 artar), esnafla ve yayalarla konuşma, çay bahçesinde oturma, simit, trafik, gündüz ve akşam ışığı, harita.
> - Kayıt: `sokak-bufecisi-v1` (eski biçim) ve `sokak-bufecisi-3d` (puan, görev, ayarlar).
> - Uzak karakterler `assets/chars/lod.bin` içindeki sade üçgen listeleriyle çizilir. Karakter `.glb` dosyası değişirse bu dosya da yeniden üretilmelidir.
> - Test için `window.__SB3` açıktır (`tick`, `draw`, `T`, `run`).
> - Sıradaki işler: gerçek telefonda kare hızı ve dokunma testi, Capacitor ile Android paketi.

> **Güncelleme 4 (akıcılık, çarpışma, kompakt mahalle). Aşağıdaki notlarla çelişirse bu geçerlidir.**
>
> - `work` modu yok. Oyuncu hep yürür; `ctr` tezgâh başında olduğunu söyler. İşlemler `REACH` (1,6 m) içinde çalışır: `aimUp`, `useAct`.
> - Ev kendi sahnesidir ama apartmanın içinde durur (`home.scene` konumu). Eşikte `swap()` koordinatı çevirir; kapı açıkken iki sahne aynı derinlik tamponuna çizilir. Işınlanma yalnız kayıt açılışında ve uyurken vardır.
> - Çarpışma: `push`, `deep`, `collide` (`world.col`, `boxCol`, evde `home.col`, arabalar, kişiler).
> - Harita x -44..44, tek cadde, meydan ve iki avlu. Paket servis ve online satış kapalı; kayıttaki `online` alanı durur.
> - Performans ayarları `QS` içinde: çözünürlük, gölge boyutu ve sıklığı (`sf`), yaya, araç, çizim mesafesi. Kare hızı düşerse çözünürlük, sonra kalite iner. `warm()` gölgelendiricileri açılışta derler.

> **Güncelleme 2 (ev, işletme, birinci şahıs).** Üstteki farklara ek olarak:
>
> - Kamera göz hizasında. Usta modelinin başı, boynu ve kolları kamerada çizilmez (`people.js` `fpSetup`, `fp`), aynada ve gölgede tam görünür. Alınan eşya `game.js` `take` / `put` ile kameraya bağlanır.
> - `js/home.js`: ev ayrı bir sahnedir. `spots()` etkileşimleri, `step` (0-10) kahvaltının adımını verir. Ayna `vendor/Reflector.js`.
> - `js/biz.js`: dükkân yerleri (`SITES`), saat hızı (`clockRate`), maliyetler, yorumlar, görünüş seçenekleri ve kayıt birleştirme (`bizMerge`). Dengelemek için önce buraya bak.
> - Büfe artık taşınabilir: `kp()` büfenin yerel noktasını dünyaya, `kl()` tersine çevirir. Çarpışmalar `layout()` içinde `siteBoxes()` ile kurulur.
> - 90 saniyelik gün kalktı. Gün hedefi `goal(gün) × 3`. Saat yalnız dükkân açıkken işler.
> - `sokak-bufecisi-3d` kaydına `v: 4` ve yeni alanlar eklendi. Eski kayıt `load()` içinde tamamlanır.
> - `v2d` aynı `sokak-bufecisi-v1` anahtarını kullanmayı sürdürür.

---

## 1. Durum özeti

| Parça | Durum |
|---|---|
| 2B sürüm (`v2d/`) | Bitti, tüm kurallar çalışıyor, bot ile test edildi |
| 3D sürüm (kök `index.html`) | Çalışıyor: tüm kurallar, kamera, market, kayıt. Bot bir günü hatasız bitirdi (Gün 1: 13 mutlu müşteri). Görsel cilası sürüyor |
| GitHub Pages | `.github/workflows/pages.yml` hazır |
| PWA (çevrimdışı) | `manifest.webmanifest`, `sw.js`, ikonlar var (sw.js dosya listesi 3D için güncellendi) |
| Play Store | Yapılmadı (Capacitor ile sarılacak, bkz. bölüm 10) |
| Telefonda gerçek test | Yapılmadı. Yalnız masaüstü Chromium ve yazılım WebGL ile denendi |

**"3D hareket edilebilen" yorumu:** Sahne gerçek 3D. Oyuncu sahnenin etrafında kamerayı döndürebilir, yakınlaşıp uzaklaşabilir. Tüm dokunuşlar 3D nesnelere ışın atılarak çözülür. Karakteri yürüten bir serbest dolaşma yok (tasarım belgesindeki "oyuncu tezgâh arkasında sabit" kuralı korundu). İstersen yürüyen usta eklemek bölüm 9'da.

---

## 2. Oyun kuralları (tasarım belgesinden)

- Gün 90 sn. Süre bitince yeni müşteri gelmez, ekrandakiler servis edilir, sonra gün biter.
- Gün hedefi: `130 + 60 × gün` ₺. Hedef tutarsa gün numarası artar, tutmazsa aynı gün tekrar oynanır (kasa ve alınanlar kalır).
- Yıldız: kazanç ≥ hedef 1★, ≥ 1,4× 2★, ≥ 1,8× 3★.
- 3 müşteri yuvası. Gün 1'de ilk müşteri 0,6 sn'de gelir, sonra 7 sn arayla. Sonraki günlerde 3,5 sn arayla. Biri gidince o yuva 1,5 ila 4 sn boş kalır.
- Sipariş: 1 tost (+ tek tostsa %40 gün 1 / %65 sonra içecek). Gün ≥ 3'te %30 ihtimalle 2. tost. Malzeme sayısı üst sınırı: gün 1 → 1, gün 2-3 → 2, gün 4+ → 3.
- Sabır: `max(26, 48 − 2·gün)` sn. Sabır çayı ×1,3, radyo ×1,1. Gün 1'de sabır 0,6 hızla azalır.
- Pişirme 5 sn (turbo 3,2 sn). Hazır tost 6,5 sn içinde alınmazsa yanar.
- Satış = sipariş toplamı × (neon ? 1,1 : 1). Bahşiş = satış × (saksı ? 0,5 : 0,35) × kalan sabır oranı. Müşteri tüm satırlar bitince öder. Kaçan müşteriden para gelmez.
- Tost makineden **sabrı en az kalan** ve o tostu isteyen müşteriye otomatik gider. İsteyen yoksa boş tabağa (3 tabak) konur. Tabaktaki tosta 2. dokunuş çöpe atar.
- Fiyatlar: beyaz ekmek 12, ayvalık 20, kaşar 8, sucuk 14, salam 10, domates 5, biber 5, ayran 8, kola 12, portakal suyu 18.
- Market (₺): sucuk 90, domates 120, salam 200, biber 240, ayvalık 350, 3. makine 220, turbo 260, kola 180, portakal 420, sabır çayı 280, radyo 150, saksı çiçeği 130, neon tabela 400.
- Başlangıçta açık: beyaz ekmek, kaşar, ayran, 2 makine, 3 tabak.
- Gün 1 rehberi: sıradaki doğru nesneyi halka ve yazıyla gösterir.

Belgedeki iki yazım hatası düzeltildi: "Sakı çiçeği" → "Saksı çiçeği", "lirayıdı" → "liraydı".

---

## 3. Dosya haritası

```
index.html              3D oyunun giriş sayfası (import map: three, rounded-box)
css/style.css           yazı tipleri (@font-face) ve temel sayfa
css/ui3d.css            3D arayüz (HUD, menü, market, özet, mola)
js/data.js              SABİT VERİ: fiyatlar, market, müşteri tipleri, süreler (window.SB.data)
js/art.js               2B çizimler (canvas). 3D'de balon, simge ve doku üretimi için kullanılır (window.SB.art)
js/audio.js             WebAudio bip sesleri (window.SB.audio)
js/models.js            3D modeller ve oda (ES modül, three.js)
js/game3d.js            3D oyun: mantık + sahne + kamera + arayüz bağlama (ES modül)
vendor/                 three.js r170 (min), RoundedBoxGeometry, lisans
fonts/                  Baloo 2 + Nunito (woff2, OFL)
icons/, manifest, sw.js PWA
v2d/index.html, game.js 2B sürüm (aynı data/art/audio dosyalarını paylaşır)
docs/                   tasarım belgesi, bu plan, ekran görüntüleri
.github/workflows/      GitHub Pages yayını
```

Derleme adımı yok. Her şey doğrudan tarayıcıda çalışır. Yerelde `python3 -m http.server` ile aç (ES modüller `file://` ile çalışmaz).

---

## 4. Mimari şeması

```mermaid
flowchart TD
  subgraph Veri
    D[data.js<br/>fiyat, market, müşteri]
    S[(localStorage<br/>sokak-bufecisi-v1)]
  end
  subgraph Çizim
    ART[art.js<br/>2B canvas çizimleri]
    MOD[models.js<br/>3D modeller, oda]
  end
  AU[audio.js<br/>WebAudio]
  subgraph game3d.js
    ST[Durum: S kayıt, run gün, sum özet]
    LOGIC[Mantık: spawn, sipariş, pişirme, servis, kazanç]
    TAP[Dokunuş eylemleri: tapBread, tapIng, tapBoard, tapMachine, tapPlate, tapDrink]
    CAM[Kamera: yörünge, yakınlaşma]
    PICK[Raycaster: 3D nesne seçimi]
    DOM[DOM arayüz: HUD, menü, market, özet, mola]
    ANIM[Animasyon: karakterler, parçacık, uçan tost]
  end
  D --> LOGIC
  S <--> ST
  ART --> MOD
  ART --> DOM
  MOD --> ANIM
  PICK --> TAP --> LOGIC --> ST
  LOGIC --> ANIM
  LOGIC --> DOM
  LOGIC --> AU
  CAM --> PICK
```

### Ekran akışı

```mermaid
stateDiagram-v2
  [*] --> menu
  menu --> play: Dükkânı aç / Devam et
  menu --> market: Market
  market --> menu: Geri
  play --> pause: Mola düğmesi, sekme gizlenince
  pause --> play: Devam
  pause --> menu: Ana menü (gün kaydedilmez)
  play --> sum: Süre bitti ve müşteri kalmadı
  sum --> market: Markete git
  market --> sum: Geri (sum'dan geldiyse)
  sum --> play: Sonraki gün / Tekrar dene
```

### Makine durumları

```mermaid
stateDiagram-v2
  [*] --> empty
  empty --> cooking: tahtaya dokun (tost girer)
  cooking --> ready: 5 sn (turbo 3,2)
  ready --> empty: dokun, müşteriye veya tabağa gider
  ready --> burnt: 6,5 sn alınmazsa
  burnt --> empty: dokun, çöpe gider
```

### Müşteri yaşam döngüsü

`spawnCustomer` → girer (0,4 sn yükselir) → bekler, sabır azalır → **tüm satırlar tamam**: `leave='happy'`, para yazılır, 1,6 sn sonra silinir. **Sabır 0**: `leave='angry'`, kaçan sayacı artar. Silinince yuva 1,5-4 sn boş kalır.

---

## 5. Kod rehberi (`js/game3d.js`)

| Bölüm | İçerik |
|---|---|
| Kayıt | `freshSave`, `loadSave`, `save`. Alanlar: `day, money, owned[], sound` |
| Sahne | renderer, kamera, ışıklar (hemisphere + sun gölgeli + nokta), `buildRoom` |
| Yerleşim sabitleri | `BASKET_X, BOARD_X, MACH_X, PLATE_X, TUB_X, DRINK_X, ROW1, ROW2, CX, CZ` |
| `reg(obj, fn)` | Nesneyi dokunulabilir yapar: `userData.act` + `interactives` listesi |
| `startDay / clearRun / finishDay` | Gün başlat, temizle, bitir (kasa ve gün kaydı burada) |
| `makeOrder / spawnCustomer / paintBalloon` | Sipariş üretimi, müşteri modeli, balon dokusu (2B `art.js` ile çizilir) |
| `serve / deliverToast / findCustomer` | Servis ve kazanç hesabı |
| `tapBread … tapDrink` | Oyuncu eylemleri |
| `update(dt)` | Mantık adımı: makineler, müşteriler, spawn, gün sonu |
| `animate(dt)` | Karakter animasyonu, parçacıklar, uçan tostlar, basma animasyonu |
| `tutorialTarget / updateTutorial` | Gün 1 halkası ve yazısı |
| DOM bölümü | `setScreen`, `updateHud`, market kartları, özet ekranı |
| Kamera | `cam`, `camGoal`, `fitDist`, yörünge sınırları, pointer olayları |
| `window.__SB3` | Test için dış kanca (silinebilir) |

`js/models.js` dışa aktarımları: `M` (malzeme), `buildBread`, `buildIngredient`, `buildToast`, `buildMachine`, `buildPlate`, `buildBasket`, `buildBoard`, `buildTub`, `buildDrink`, `buildCabinet`, `buildCustomer`, `buildChef`, `buildRoom`, `labelPlane`, `lockSprite`, `canvasTex`, `softTex`. Konturlar "ters yüz kabuk" (`ol()`) ile çizilir. Yüzler canvas dokusu olarak küre yamasına basılır (`drawFace`: normal, mutlu, kızgın, göz kırpma).

---

## 6. 3D sahne yerleşimi (dünya birimi)

Müşteri tarafı −z, oyuncu tarafı +z. Tezgâh üstü y = 1,04.

```
            x:  -7.7 -5.8   -3.7    -1.4  0.7  2.8        4.9  6.5  8.1
ÖN SIRA z=1.9:  [sepet][sepet] [tahta] [mak1][mak2][mak3]   [tabak][tabak][tabak]
ARKA   z=5.0:  küvet x: -7.8 -5.8 -3.8 -1.8 0.2 (kaşar, sucuk, salam, domates, biber)
                içecek dolabı merkez x=5.3 (ayran 3.3, kola 5.3, portakal 7.3)
MÜŞTERİ z=-1.7: x = -2.4, 1.6, 5.6     USTA: x=-7.4
BALON: sprite, y≈5.2, 3.6 birim genişlik
```

Kamera varsayılanı: hedef (0.2, 1.7, 2.0), kutupsal açı 0,95 rad, uzaklık ekran oranına göre otomatik. Sınırlar: yatay ±1,15 rad, dikey 0,3 ila 1,3 rad, yakınlaşma 0,5 ila 1,25.

Dekor: radyo (tezgâh sol uç), saksı (sağ uç), neon tabela (arka duvar sağ). `refreshWorld()` satın alma sonrası görünürlüğü ve kilitleri günceller.

---

## 7. Giriş ve kontroller

| Eylem | Dokunmatik | Masaüstü |
|---|---|---|
| Nesneye dokun | kısa dokunuş | tık |
| Kamera döndür | sürükle (10 px üstü hareket dokunuş sayılmaz) | sürükle, ok tuşları |
| Yakınlaş | iki parmak kıstır | tekerlek |
| Kamerayı sıfırla | ↻ düğmesi | `R` |

Arayüz (HUD, menüler, market) DOM'dur: `index.html` + `css/ui3d.css`. Telefon dik tutulursa "Telefonu yatay çevir" uyarısı çıkar.

---

## 8. Test

Tarayıcı konsolundan (`window.__SB3`):

```js
const G = window.__SB3;
G.startDay();                 // gün başlat
G.update(0.05);               // 50 ms ilerlet (döngüyle hızlandırılabilir)
G.tapBread('beyaz'); G.tapIng('kasar'); G.tapBoard();
G.tapMachine(0);              // hazırsa servis
G.S.money = 3000; G.S.owned.sucuk = true; G.refreshWorld();   // hızlı deneme
```

Otomatik oynayan bot örneği geliştirme sırasında yazıldı: sırası en yakın müşterinin ilk bitmemiş satırını yapar, hazır makineye dokunur. 90 sn'lik bir gün 1800 adımda (0,05 sn) bitiyor. Playwright ile ekran görüntüsü alırken `--use-gl=angle --use-angle=swiftshader` gerekir.

---

## 9. Yapılacaklar (öncelik sırasıyla)

**A. Telefonda doğrulama (en önemli)**
1. Gerçek telefonda yatay oyna: dokunma hassasiyeti, kamera sürüklemesi ile dokunuşun karışması, performans.
2. Performans zayıfsa: gölge çözünürlüğünü 2048 → 1024 yap (`sun.shadow.mapSize`), `setPixelRatio` üst sınırını 1,5 yap, konturları kapat (`ol()` içinde).

**B. Bilinen eksikler**
- Hedef çubuğundaki "hedef ₺x/y" yazısı gizli (yalnız doluluk gösteriliyor). HUD'a yazı eklenebilir.
- Balonlar varsayılan kamerada küçük. `c.bal.sprite.scale` büyütülebilir.
- Menü arka planında kilitli kilit simgeleri görünüyor. Menüde `refreshWorld` kilitlerini gizlemek daha güzel olur.
- Küvet ve içecek etiketleri tezgâh yüzeyine yazılı, çok yakın kamerada okunmuyor.
- `✕ vazgeç` düğmesi etiketi "x vazgeç" yazıyor (yazı tipinde ✕ yok).
- Tost makinesine 3D tost giriş animasyonu basit (uçan kopya). Kapak açılırken tost yükselmesi eklenebilir.
- Ses yalnız bip. Gerçek efekt ve müzik dosyası eklenmedi.
- `window.__SB3` kancası yayın öncesi kaldırılabilir.

**C. Tasarım fikirleri**
- Yürüyen usta (joystick ile): tasarım belgesinin dışında, istenirse `chef.group` hareketi ve yakınlık kuralı gerekir.
- Günlük olaylar (okul çıkışı, yağmur), yeni müşteri tipleri, başarımlar, günlük görev.
- Yeni içerik: tavuklu tost, patates kızartması, soğuk içecek dolabı yükseltmesi.
- Çok dilli arayüz (şu an yalnız Türkçe).
- Gün 10+ için denge ayarı. Hedef formülü ve sabır alt sınırı (`data.js`, `makeOrder`, `spawnCustomer`) burada oynanır.

**D. Yayın**
1. GitHub'a yükle, Settings → Pages → Source: GitHub Actions.
2. Play Store: Capacitor ile Android'e sar (aşağıda).


### Güncelleme 5: Wendöws ve yeni sokak (1.2)

- **Bilgisayar:** HUD'daki sabit dükkân ve bilgisayar düğmeleri kalktı. Dizüstünün üstünde 3B düğme belirir (`K.pcBtn`, `pcUp`, `pcHit`). `wendows.js` yalnız masaüstü kabuğudur, oyun kuralı bilmez; `uygulamalar.js` uygulamaları çizer, kuralları `game.js`ten aldığı arayüzle çağırır.
- **Yerleşim:** ölçüler `sokak.js` içindedir. `road(x, z)` yolun tek tanımıdır (zemin, bordür, ses, harita ve yağmur bunu izler). Dış çevrenin sol yarısı kurulur, sağ yarı onun yarım tur dönmüşüdür.
- **Büfe yerleri:** `biz.js` SITES. Kimlikler değişmedi, eski kayıtlar çalışır. `r: 1` cephe güneye bakar.
- **Trafik:** araçlar `CARS` yollarını izler ve kendi yolu üstünde ileriye bakar. Yayalar `WALKS` yollarında yürür.
- **Performans:** iç blok kuzey ve güney caddeyi birbirinden ayırdığı için görünmeyen cadde çizilmez (`sees`). Lekeler, levhalar ve uzak binalar birer malzemede birleşir.

### Güncelleme 6: esnaf dükkânları, istasyonlar ve bütçeli menü (1.3)

- **Veri:** ürünler (`GOODS`), birim alış fiyatı, satan dükkân, ekipman (`EQUIP`) ve menü (`MENU`) `biz.js` içindedir. Yeni bir yiyecek eklemek için `MENU`ye satır eklemek yeter: ekmek, malzemeler, fiyat, kategori. `lacking()` eksik malzeme ve ekipmanı bulur; sipariş, uyarı, menü panosu ve Wendöws aynı işlevi kullanır.
- **Dükkânlar:** `world.js` `room()` iç mekânı ve çarpışmayı kurar, `dukkan.js` reyon ürünlerini yalnız yakındayken çizer. `world.rooms` yağmur, ışık ve kapı denetiminin tek kaynağıdır.
- **Kucak ve kasa:** `grab`, `putBack`, `pay`, `shelve` (`game.js`). Ödeme `S.fin` ve `S.fis` (son 20 fiş) alanlarına yazılır. Ödenmiş koliler kayda girer, ödenmemişler girmez. Parası biten oyuncuya tost ekmeği ve kaşar deftere yazılır.
- **Pişirme:** `run.heat` üç ızgara ve iki fritöz gözüdür, `run.tray` pişenlerin tepsisi. `nextStep()` sıradaki doğru hamleyi verir; öğretici ve nişan bunu kullanır.
- **Yerleşim:** büfenin içi 5,5 m derinliğe çıktı, ortada yaklaşık 3,7 × 4,5 m boş alan var. Kutular `siteBoxes()` içindedir.
- **Kayıt:** sürüm 6. Eski kayıtlardaki `ayvalik` kimliği kumru ekmeği olarak sürer.

### Güncelleme 7: salon, masalar, ekip ve üç kayıt yuvası (1.4)

- **Kurallar:** tadilat fiyatları (`UPS`), roller (`ROLE`), vardiyalar (`SHIFT`), maaş (`wage`) ve kalabalık puanı (`crowd`) `biz.js` içindedir.
- **Masa akışı:** gel, sipariş bekle, hazırlan, servis, ye, kasada öde. `ekip.js` içindeki `C` listesidir. `waits()` tezgâh ve masa siparişlerini tek kuyrukta birleştirir, istasyonların hepsi bunu kullanır.
- **Yürüyüş:** kaldırım, pasaj, geçit, salon ve mutfak sırayla bağlı duraklardır (`route`).
- **Yerleştirme:** `zones` alanları, `keep` kapı yolunu, `fit` çakışmayı denetler.
- **Çizim:** salonla dükkân arasında kapıdan görünmeyen masa ve kişiler çizilmez (`hidden`).
- **Kayıt:** sürüm 7. Tadilat dükkâna aittir, dükkân değişince satış değerine %60 eklenir. Masalar depoya döner, ekip kalır.

### Güncelleme 8: binaya gömülü cephe, müşteri kişilikleri, hava ve hijyen (1.5)

- **Cephe:** büfe `FACE` (ön) ve `REAR` (arka) düzlemleri arasında, apartmanın zemin katındadır. Taşıyıcı duvar, kolon, kiriş ve eşik `world.js` içindeki `over()` ile, tabela, kepenk ve tente `kiosk.js` içindeki `front()` ile çizilir. Yan depolu iki dükkânın caddeye açılan kapısı vardır (`FDOOR`).
- **Vardiya kuralları:** `vardiya.js`. Hava ve olay yalnız gün numarasına bağlıdır (`hava`, `olay`). Kişilikler `TIP`, hijyen puanı `hijyen`, ödeme memnuniyeti `memnun` içindedir.
- **Olaylar:** hafta sonu kalabalığı, elektrik kesintisi (jeneratör ₺90), fırın ya da kasapta %25 indirim, hijyen denetimi.
- **Hijyen:** çöp, bulaşık, tezgâh kiri, kirli masa ve bekleyen yanık ürün puanı düşürür. Tezgâh yardımcısı boş kalınca temizlik yapar.
- **Kayıt:** sürüm 8. `kir` ve `sad` alanları eklendi. Eski kayıttaki masalar yeni ölçüye kaydırılır, sığmayan masa depoya döner.

### Güncelleme 9: koridor, merdiven, üst kat ve balkon (1.6)

- **Bölümler:** `UPS.kat` üç kademedir: koridor + merdiven + üst hol, caddeye bakan üst salon, balkon. Arka salon açık olmadan yapılamaz.
- **Dosya:** ölçü, zemin, çarpışma, yol ve modeller `ust.js` içindedir. Yatay konum aynı kalır, kat `y` ile ayrılır (`KAT_Y`); `katman` hangi çarpışma listesinin geçerli olduğunu söyler (0 zemin, 1 üst kat, 2 merdiven).
- **Bina:** birinci katın kapalı hâli `world.js` içinde ayrı gruplardadır (`kapaliKat`), kademe açılınca gizlenir (`katAc`) ve yerine gerçek kat çizilir.
- **Masalar:** üst kattaki masanın kaydında `u: 1` vardır. Masa sınırı 8'den kademeyle 18'e çıkar (`maxTab`), üst salonla üçüncü garson açılır (`maxRole`).

### Güncelleme 10: self-servis, arka depo, bölmeler ve riskler (1.7)

- **Self-servis:** `ekip.js` akışı sec, pc, wait, hazir, git, don, yer. `S.srv` 0 iken bilgisayar kabul eder (`kabul`), 1 iken garson çalışır. Teslim noktaları `TESLIMK` (geçit ve salon).
- **Oturum:** `wendows.js` içinde `suspend/resume/snap/restore`; açık pencereler `S.os` ile kayda girer.
- **Depo:** `depo.js` aracı ve `S.sip` siparişini yürütür. Koliler `S.boxes`, raf `S.ambar` (24 koli).
- **Bölmeler:** `BOL` tablosu; `kademe`, `acik`, `kapali`, `geriDonus`. Koridor artık ayrı kademedir (`ups.kor`); 1.6 kaydında üst kat açıksa koridor da açık gelir.
- **İklim:** `iklim.js` her bölme için `{t, b, k}` tutar, konfor sabrı etkiler.
- **Masalar:** kondisyon `kd` masada, depodakiler `S.dkd` dizisindedir. 2. Elci listesi `spotList` ile her gün yenilenir.
- **Kriz:** yük ve yoğunluk sigortayı attırır (`vardiya.js`), jeneratör her kesintide 15 ₺ yakıt yakar. Yangın ve lekeler `arac.js`, hırsız ve huysuz müşteri `suc.js`.
- **Gece:** `giderler` kira, elektrik, su ve krediyi hesaplar, `gece()` uyuyunca kasadan düşer.

---

## 10. Play Store yolu

```bash
npm init -y
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Sokak Büfecisi" com.senin.sokakbufecisi --web-dir=.
npx cap add android
# AndroidManifest.xml: android:screenOrientation="sensorLandscape"
npx cap sync && npx cap open android
```

Gerekenler: imzalı AAB, 512 px ikon (`icons/icon-512.png`), tanıtım görselleri, gizlilik politikası (oyun veri toplamıyor, yalnız yerel kayıt), yeni kişisel hesaplarda kapalı test (12 testçi, 14 gün). Capacitor `webDir` kökünde `vendor/` ve `node_modules/` karışmasın diye ayrı bir `www/` klasörüne kopyalayan küçük bir betik önerilir.

---

## 11. Kararlar ve notlar

- Çizim ve modeller kodla üretiliyor (resim ve model dosyası yok), bu yüzden depo küçük ve çevrimdışı çalışıyor.
- `art.js` hem 2B sürümün hem 3D sürümün balon, simge ve doku üretiminde ortak.
- Yazı tipleri Baloo 2 ve Nunito (SIL OFL). Three.js MIT.
- Kayıt anahtarı `sokak-bufecisi-v1`: 2B ve 3D sürüm aynı kaydı paylaşır.
- Kod lisansı henüz seçilmedi (README'de belirtildi).

![Menü](3d-menu.png)
![Oyun](3d-oyun.png)
![Kamera](3d-kamera.png)
