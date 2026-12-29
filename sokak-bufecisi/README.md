# Sokak Büfecisi

Yatay ekranda, birinci şahıs gözünden oynanan 3D bir büfe işletme oyunu (Three.js). Evinde uyan, kahvaltını yap, bir büfe satın al, apartman altındaki fırın, kasap, manav ve marketten malzemeni topla, siparişi **yakmadan** yetiştir, dükkânını bilgisayardan yönet, akşam eve dönüp uyu.

![Menü](docs/3d-menu.png)
![Tezgâh](docs/3d-oyun.png)
![Ev ve ayna](docs/3d-kamera.png)
![Bilgisayar](docs/3d-market.png)
![Mahalle](docs/3d-mahalle.png)
![Esnaf dükkânı](docs/3d-esnaf.png)

**Plan ve mimari: [docs/PLAN.md](docs/PLAN.md).** Kaynaklar ve lisanslar: [CREDITS.md](CREDITS.md). İlk 2B sürüm `v2d/` klasöründe.

## Yenilikler (4.3)

- **Dünden kalan yemek:** tabakta ve tepside kalan yemek ertesi gün bayatlar, iki buçuk günde küflenir. Çöpe atıp yer açarsın, bozuk yemeği müşteri kabul etmez.
- **Daha sade tost:** makinenin kapağını bastırma ekranı kalktı, tostu tek dokunuşla çevirirsin.
- **Komşu evleri kapalı:** başkalarının evine girilmez. Dükkânlar ve kendi evlerin açık.
- **Düzeltilen yerler:** duvar dibinde aşağı bakınca duvarın arkası görünmüyor, sokağın ucundaki boşluklar kapandı, park oyuncakları, kovalama kovası ve mal kabul yeri toparlandı.
- **Düzeltilen hatalar:** yemek elde kalmıyor, yarıda bırakılan kahvaltının sesi ve yazısı yeni kayda taşınmıyor. Oyun daha az kasıyor.

## Yenilikler (4.2)

- **Dükkânların kendi markası:** Kınalı Kasap, Bereket Manav, Başak Fırını, Sepet Market, Bakır Tencere, Demli Çay Ocağı, Eski Zaman ve Meşe Mobilya artık kendi adı, amblemi ve yazı stiliyle duruyor.
- **Mahallenin geri kalanı da:** atari salonu, kafe, sahaf, çiçekçi, terzi, müzikçi, spor salonu, sinema, sanat galerisi ve emlakçının da amblemi var.
- **Asma tabela ve vitrin çıkartması:** amblemler kapı üstündeki tabelada ve camda da görünür, akşam ışıklanır.

## Yenilikler (4.1)

- **Hikâyeli başlangıç:** yeni oyun, dedenin büfesini anlatan kısa bir filmle açılır. Dokununca sıradaki sahneye geçer, "Geç" ile sabah başlar.
- **Çınar Bankası:** dedenin bıraktığı ₺5.000 bankada. Evden çık, karşı kaldırımdaki şubeye gir, vezneden çek; sonra emlakçıya uğra. Eski kayıtlar olduğu gibi devam eder.
- **Dolu dükkânlar:** kasapta et dolabı ve sucuk rafları, manavda üç katlı sebze tezgâhı, markette ada reyonlar ve buzdolapları, fırında pasta dolabı ve ekmek sepetleri var. Nalbur, mobilyacı, antikacı, spotçu ve çay ocağı da doldu.
- **Sos yine tek dokunuş:** ketçap ve mayonez sıkma ekranı kalktı. Tostu elle bastırma duruyordu, 4.3'te o da kalktı.

## Yenilikler (4.0)

- **Sakin tempo:** müşteriler daha seyrek gelir ve daha uzun bekler. Ayarlardaki "Müşteri temposu" ile Sakin, Normal ya da Yoğun seçilir; günlük hedef de buna göre değişir.
- **Boş masalar:** masaların en çok yarısı dolar, kapının önü ve salon rahatlar. Yemeği bitip oturmaya devam edeni kibarca kaldırabilirsin.
- **Elle sos ve tost:** sos şişesini basılı tutup ekmeğin üstünde gezdirirsin, tost makinesinin kapağını kendin bastırırsın. Kararında olursa bahşiş artar. "Hızlı yap" ile geçilir, ayarlardan kapatılır.
- **Kovalama takımı:** paspasın yanındaki kırmızı kovada süpürge, terlik, su tabancası ve düdük var. Kovaladığın müşteri kaçar, ama o satış da gider.
- **Scooter:** nalburun önünde ₺1.850'ye satılır. Mahallede sürersin; dükkân açıkken paket siparişlerini kapıya götürür, sabah ve akşam kurye işi alırsın.
- **Fener şenliği:** cumartesi akşamları sokak fener ve ışık zincirleriyle süslenir, kestaneci gelir.
- **Özel günler:** okul çıkışı, maç akşamı ve bayram sabahı kalabalığı, siparişleri ve bahşişi değiştirir.
- **Karabaş:** sokak köpeğini her gün etle besle. Alışınca kapında yatar, hırsızı havlayarak kaçırır.
- **Düzeltme:** garson tepsi alırken duvarın içinden geçmiyor.

## Yenilikler (3.9)

- **Güneş caddeye indi:** gün içinde yola, duvarlara ve dükkânın önüne güneş vurur; binaların ve ağaçların gölgesi yere net düşer.
- **Canlı renkler:** gökyüzü daha mavi, ağaçlar daha yeşil, tabela ve tenteler daha parlak. Gün batımı daha sıcak.

## Yenilikler (3.8)

- **Sokak müzisyeni:** Ihlamur Geçidi'nde bağlama çalan biri duruyor. Sesi yalnız yaklaşınca duyulur, uzaklaştıkça kısılır.
- **Çay ocağında tavla:** tavla masasındaki emekliyle parasız oyna. Kırma, kapı, çift zar ve mars kuralları tam; oynanabilen pullar parlar, hamle geri alınır. Oyun sürerken saat durur.

## Yenilikler (3.7)

- **Dükkânlar mahalleye dağıldı:** hepsi tek caddede yan yana durmuyor. Fırın ve berber batı sokağında, kasap ve lokanta doğuda, manav, züccaciye ve antikacı kuzey caddesinde, market, mobilyacı ve eczane güneyde, çay ocağı Ihlamur Geçidi'nde.
- **Dükkânların içi baştan kuruldu:** kasapta soğutmalı et reyonu ve asılı etler, fırında taş ocak, markette buzdolapları ve raf araları, manavda kademeli kasalar, züccaciyede tencere tezgâhları, mobilyacıda sergi köşeleri var. Malı durduğu yerden alırsın.
- **2. Elci artık dükkân değil:** tabelasız, yarım kepenkli bir depo. Mallar palet üstünde, fiyatlar mukavvada, para elden, fiş yok.
- **Harita sadeleşti:** binalar bütün olarak boyanır, adları içinde yazar. Ev mavi, dükkânın kırmızı, satılıklar sarı, esnaf yeşil.
- **Yol çizgisi:** gideceğin yer haritada sokakları izleyen kırmızı bir çizgiyle görünür. Eksik malın varsa en yakın esnafı, kucağında koli varsa dükkânını, akşam evini gösterir.
- **Canlı sokaklar:** kuzey, batı ve doğu kaldırımlarında da yürüyen komşular ve yeni sokak lambaları var.

## Yenilikler (3.6)

- **Eskisini silmeden güncelleme:** yeni sürümü üstüne kur, kaydın kalır. Windows ve Linux sürümü bundan sonra yenisini kendisi indirir, menüde "Güncelle" düğmesi çıkar.
- **Evden girip çıkarken takılma yok:** gerekli hazırlık yüklemede bitiyor. Mini harita evde ve tezgâhta da açık kalıyor.
- **Sade tezgâh:** ekmekler tek vitrinde, etiketler aynı boyda, boş raflar kalktı.
- **Tezgâhı bezle sil:** mavi bezi eline al, lekeleri tek tek sil.
- **Temizlik ve koku panosu:** duvarda, görev panelinde ve bilgisayarda hangi işin beklediği görünür.
- **Servis:** yemekler tabakta, içecekler tabaksız gelir. Müşteri tostunu eline alıp yer. Tepsi artık ekranı kapatmaz.
- **Düzeltmeler:** salon duvarına gerçek resimler, sipariş ekranı tabelanın yanına taşındı, sprey ve poşet yeniden çizildi, para kutusundan unvan kalktı, alttaki yazılar üst üste binmiyor.

## Yenilikler (3.5)

- **Yeni logo ve simge:** çizim yerine oyunun kendi 3D ustası, burgeri ve ışıklı levhası.
- **Yeni açılış ekranı:** tezgâh, akşam sokağı ve balkon oyunun içinden çekildi, yüklenirken sırayla geçer.
- **Düzeltme:** masa siparişi hazır olunca oyunu durduran hata giderildi.

## Yenilikler (3.4)

- **Ödeme eskisi gibi:** tezgâhtaki müşteri siparişini alınca kendisi öder. Barkod okutma, kart çekme ve para üstü sayma kalktı. Masadan kalkan müşterinin hesabı kasaya tek dokunuşla alınır.
- **Sade fiş:** kart, nakit ve POS kesintisi yazmaz.

## Yenilikler (3.3)

- **Kısa gün:** 07.00-21.00 arası 6 gerçek dakika sürer.
- **Sakin akış:** müşteriler yaklaşık 20 saniyede bir gelir, yavaş yürür. Üç kişi beklerken yenisi gelmez.
- **Denge:** günlük hedef, görev, maaş, kredi taksiti, reklam ücreti, malzeme ömrü ve olayların sıklığı kısa güne göre ayarlandı.

## Yenilikler (3.2)

- **Kendi fiyatın:** bilgisayardaki Fiyatlar uygulamasında her ürünün satış fiyatını sen koyarsın; maliyet ve kâr yanında yazar. Pahalı ürün daha az istenir, bazı müşteri fiyatı görünce kalkıp gider.
- **Günlük piyasa:** esnafın koli fiyatı her uyanışta değişir. Etiketteki ve Störe'deki ok zamlıyı ve ucuzu gösterir.
- **Tazelik:** ekmek, yeşillik, et ve peynir zamanla bozulur, önce eskisi kullanılır. Gece bozulacaklar bilgisayarda yazar.
- **Haşere:** çöp ve kir birikince mutfağa fare ve böcek gelir. Elle yakalanır, kapan kurulur ya da ilaçlanır; müşteri kaçar, denetçi ceza yazar.

## Yenilikler (3.1)

- **Arka plandan dönüş:** telefon oyunu arka planda tutarken grafik belleğini geri alırsa oyun dokuları, gölgeleri ve gökyüzünü yeniden kurar. Bağlantı geri gelmezse kaydeder, sayfayı yeniler ve aynı noktadan açar.
- **2. Elci ara sokakta:** eczanenin yanındaki dar çıkmazın dibinde. Yarım inmiş kepenk, neon, yazılamalar, ağızda bekleyen gözcü ve yeni raf ürünleri. Alışveriş düzeni aynı.

## Yenilikler (3.0)

- **Elden teslim:** tosttan, ızgaradan, tahtadan ya da dolaptan alınan ürün eline gelir. Müşteriye bakıp sen verirsin; tabağa bırakabilir, çöpe atabilirsin.
- **Paket:** "PAKET" yazan siparişi paketleme köşesinde sarar, poşete koyar, poşeti verirsin.
- **Masaya servis:** masanın siparişi bilgisayardaki Siparişler uygulamasına düşer. Hazırlığa alır, ürünleri masanın tepsisine koyar, tepsiyi götürüp önlerine bırakırsın. Garson ve self-servis düzeni de durur.
- **Mutfak:** domates, biber ve marul elle doğranır; döner ocağından kıvamında kesilir; isteyene pul biber ya da kekik serpilir; "çıtır" isteyenin tostu biraz daha tutulur.
- **Arabaya servis, telefonla toplu sipariş, yoğun saat, ünlü misafir ve gezi otobüsü.**
- **Tarif Defteri:** bilgisayardan en çok üç kendi tarifini menüye eklersin.
- **Sipariş ekranı** tezgâhın üstünde. **Raf düzeni** zamanla bozulur, düzeltirsin. **Yeni alınan dükkân köhnedir:** molozu topla, ağları sil, duvarı boya, ampulü değiştir.
- Eski kayıtlar açılır. Yeni kod `js/servis.js` ve `js/istasyon.js` içindedir.

## Yenilikler (2.2)

- Yangın söndürücü, paspas ve koku giderici her zaman kullanılır; hedef yoksa da çalışır, yerde ıslaklık ya da köpük izi bırakır.
- Basılı tutunca alet çalışmaya devam eder (fare, E tuşu ve dokunmatik düğme).
- Söndürücü hırsızı durdurur, müşteriye gelirse kızdırır.
- Yangın artık birkaç saniye sıkarak söner.

## Yenilikler (2.1)

- Bilgisayarda fareyle tam oynanış: bakmak için sürüklemek gerekmez, imleç oyuna kilitlenir. Sol tık nişangâhtaki işi yapar (dolap ve kapı açma, ürün alma, pişirme, ödeme, konuşma), sağ ve orta tık diğer işlemleri. Hangi tuşun ne yapacağı nişangâhın altında yazar.
- Esc mola, Tab görevler, X tahtayı boşaltma, Alt imleci bırakma. Panel açılınca imleç kendiliğinden geri gelir.
- Windows kurulum dosyası (`pc/`) ve indirme sayfası (depo kökündeki `index.html`).

## Yenilikler (2.0)

- **Ağaçlar:** köklü ve kıvrımlı gövde, dallanan tepe, yeniden çizilen yapraklar, dört yeşil tonu, döküm ızgara. Rüzgârda sallanır.
- **Ev:** yatak, gardırop, mutfak, yemek masası, kanepe, televizyon, banyo, perdeler, halılar, duvar kâğıdı ve kapılar baştan yapıldı.
- **Bitkiler:** saksılar, pencere çiçeklikleri, taş çiçeklikler ve beş yapraklı çiçekler.
- **Sokak:** mermer çeşme, çay bahçesi, gazoz kasaları, antikacı ve ikinci elci önü, çöp torbaları.
- Oynanış, harita, çarpışmalar ve kayıtlar değişmedi. Modeller `js/evesya.js` ve `js/cevre.js` içindedir.

## Yenilikler (1.9)

- **Yeni arabalar:** sedan, hatchback, taksi, hafif ticari ve minibüs baştan modellendi. Tekerlekler döner, ön tekerlekler virajda kırılır.
- **Yeni yiyecekler:** ekmekler, malzemeler, tostlar, burger, dürüm, patates ve içecekler yenilendi. Pişen peynir erir.
- **Mutfak:** tost makinesi, kor ateşli ızgara, fritöz, dokunmatik kasa, sos şişeleri ve baharat kavanozları.
- **Dükkânlar ve salon:** raflarda gerçek 3B ürünler, yeni masa, sandalye, tabure ve localar.
- **Sokak:** konteynerler, banklar, lambalar, simit arabası, manav kasaları, klimalar ve koliler.
- Oynanış, harita ve kayıtlar değişmedi. Modeller `js/vehicles.js`, `js/yemek.js` ve `js/esya.js` içindedir.

## Yenilikler (1.8)

- **Yeni görünüm:** ıslak kaldırımda ışık yansımaları, ışıklı tabelalar, neon yazı, kirli ve yaşanmış duvarlar, duvar yazıları, afişler, çanak antenler, çöp torbaları ve koliler. Akşam ve gece ışığı baştan ayarlandı.
- **Yeni insanlar:** 11 karakterin yüzü, saçı ve kıyafeti yenilendi, 5 yeni karakter eklendi (genç, hanım, emekli, sarışın, kurye).
- **İç mekân:** dama zemin, eskimiş sıva, ahşap dolaplar, gerçekçi raflar.
- **Arayüz:** koyu, yarı saydam göstergeler ve menüler.
- **Kalite:** Düşük ayarda ışık yansımaları hesapla çizilir. Orta ayar parıltı ekler. Yüksek ayarda gerçek ayna yansıması, köşe gölgesi ve sokak lambası gölgesi vardır.
- Oynanış, harita ve kayıtlar değişmedi.

## Yenilikler (1.7.2)

- Yeni uygulama simgesi ve yükleme ekranı (3.5 sürümünde 3D sahnelerle değişti).

## Yenilikler (1.7)

- **Self-servis:** masanın siparişi bilgisayardaki Siparişler uygulamasına düşer, sen hazırlığa alırsın. Tepsi teslim kenarına konur, müşteri kalkıp alır ve masasına döner. İstersen garson servisine geçersin.
- **Bilgisayar:** kapalıyken ekran siyahtır. "Bilgisayardan Çık" oturumu açık bırakır, dönünce pencereler yerinde durur. Yeniden Başlat ve Tam Kapat Başlat menüsündedir.
- **Arka depo:** Störe'den söylediğin koliyi araç arka kapıya bırakır. Kolileri kucaklayıp depo rafına ya da mutfak rafına dizersin.
- **Mobilyacı ve 2. Elci:** masalar mobilyacıdan sıfır, ara sokaktaki 2. Elci'den çizikli ve ucuz alınır. 2. Elci'nin malı her gün değişir.
- **Bölmeler:** Arka Salon, Koridor, Merdiven ve Üst Kat ayrı ayrı açılır, seçilir, müşteriye kapatılır. Her birinin ısısı, buharı ve kokusu ayrıdır; vantilatör ve klima takılır.
- **Müdahale:** paspas, koku giderici ve yangın söndürücü mutfağın arka duvarında asılıdır.
- **Risk:** sigorta atar, elektrik kesilir (jeneratör devralır), hırsız ve huysuz müşteri gelir (kamera ve alarm levhası caydırır).
- **Gece ödemesi:** uyuyunca kira, elektrik, su ve kredi taksiti kasadan düşer. Üç beceri yükseltilir: Eli çabuk, Pazarlıkçı, Ocağa hâkim.
- **Boş raflar (1.7.1):** almadığın malzemenin kabı, dolap gözü ve etiketi boş durur, alıp rafa dizince görünür. Menü panosunda yalnız satabildiğin ürünler yazar.

![Arka depo ve gelen koliler](docs/3d-depo.png)

## Yenilikler (1.6)

- Arka salona koridor ve merdiven, üstüne hol, büyük salon ve caddeye bakan balkon. Her biri Bölmeler uygulamasından ayrı açılır.
- Üst kata ve balkona masa konur; müşteri ve garson merdiveni kullanır. Masa sınırı 18'e çıkar.

![Balkon](docs/3d-balkon.png)

## Yenilikler (1.5)

- Büfe apartmanın zemin katına gömüldü: kolon, tabela, kepenk ve eşik komşu dükkânlarla aynı hizada.
- Aceleci memur, seçici gurme, geç kalan öğrenci ve arkadaş grubu farklı bekler, söylenir, bahşiş bırakır.
- Yağmur, sis ve rüzgâr; hafta sonu kalabalığı, elektrik kesintisi, kampanya ve denetim.
- Yanan ürün duman çıkarır, müşteri kabul etmez. Çöp, bulaşık ve tezgâh temizlenmezse hijyen düşer.
- Ödemede fiş; gün sonunda kapanış raporu.

## Oyna

3D sürüm ES modül kullandığı için bir sunucuyla açılır (aşağıya bak). GitHub Pages'te doğrudan çalışır. Telefonda yatay tut. Reklam yok, ilk açılıştan sonra internet gerekmez.

Yerel sunucuyla denemek için:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## GitHub Pages ile yayınlama

1. Depoda **Settings → Pages → Source: Deploy from a branch** seç, dal `main`, klasör `/ (root)`, **Save**.
2. İndirme sayfası `https://KULLANICI.github.io/DEPO/`, oyunun kendisi `https://KULLANICI.github.io/DEPO/sokak-bufecisi/` adresinde açılır.

Telefonda tarayıcı menüsünden "Ana ekrana ekle" dersen tam ekran, çevrimdışı çalışan bir uygulama gibi açılır (PWA).

## Kontroller

| | Telefon | Bilgisayar |
|---|---|---|
| Yürü | sol alttaki kol | W A S D veya oklar |
| Bak | sağ tarafı kaydır | fareyi oynat (kilit yoksa sürükle) |
| Koş | Koş düğmesi ya da kolu halkanın dışına it | Shift |
| Zıpla | Koş düğmesinin üstündeki Zıpla | Boşluk |
| Al, kullan, konuş | sağ alttaki büyük düğme | sol tık (veya E); diğer işlemler sağ ve orta tık |
| Harita | sol üstteki kareye dokun, tekrar dokununca küçülür | M |
| Görevler | sağ üstteki liste | Tab |
| Mola | sağ üst | P veya Esc |

## Nasıl oynanır

1. **Ev.** Yataktan kalk, mutfakta tostunu yap ve ye (3 dakika hızlı yürürsün), banyoda aynaya bak, kapıyı açıp doğrudan sokağa yürü. İlk girişte öğretici bu dört adımı gösterir.
2. **Dükkân al.** Başlangıç sermayen 5.000 ₺. Satılık dükkânların üçü de aynı mahallede: Geçit (27 m², 2.800 ₺), Çarşı (38 m², 4.200 ₺) ve Köşe (51 m², 8.500 ₺). Önüne yürüyüp satın alırsın. Büyük dükkânın rafı daha çok alır, müşterisi daha sıktır, aidatı yüksektir.
3. **Alışveriş.** Seviye ya da kilit yok, paran yeten her şeyi alırsın. Dükkâna kapısından gir, reyonun önünde koliyi kucağına al (en çok 6 koli, kolide 20 adet), kasaya geçip öde, büfene dönüp arkadaki rafa yerleştir. Ödenmemiş koliyle kapıdan çıkılmaz. İlk üç koli büfeyle birlikte gelir.
   - Fırın: tost, sandviç, kumru ve burger ekmeği, lavaş. Kasap: sucuk, köfte, sosis, döner, şnitzel, salam.
   - Manav şarküteri: patates, kaşar, cheddar, turşu, marul, domates, biber, sos. Market: kola, ayran, su, portakal suyu.
   - İstersen Wendöws Störe'den koli söyle: araç arka kapıya getirir (teslimat 20 ₺).
   - Züccaciye: ızgara, fritöz, 3. tost makinesi, turbo plaka, jeneratör, kamera, alarm levhası. Mobilyacı: masalar. 2. Elci: kullanılmış masa ve ekipman. Çay ocağı ve antikacı: büfe için ek eşya.
   - Bir malzeme biterse hangi ürünlerin satılamadığı ve nereden alınacağı söylenir. Müşteri yalnız o an yapabileceğin ürünleri ister.
4. **Dükkânı aç.** Dükkâna arka kapıdan gir, bilgisayara yaklaşıp bak, üstünde beliren "Bilgisayarı aç" düğmesine dokun. Dükkân Kontrol penceresinden aç ve kapat. Saat açana kadar 07.00'de durur. Bir iş günü (07.00-21.00) 6 gerçek dakika sürer. Dükkân 21.00'de kendiliğinden kapanır, istediğin an kendin de kapatabilirsin.
5. **İstasyonlar.** Önde tost makineleri, ekmek ve hazırlık tahtası, servis tabakları ve kasa; solda ızgara ve fritöz; sağda sos, garnitür ve içecek dolabı; arkada raf var. Köfte, sosis, sucuk ve döner ızgarada, patates ve şnitzel fritözde pişer. Ekmeği tahtaya al, malzemeyi ekle. Tost ve kumru makineye girer, diğerleri tahtadan servis edilir. "AL" yazınca bekletme, tost 6,5, ızgara ve fritöz 10 saniyede yanar.
6. **Bilgisayar (Wendöws).** Siparişler (masa siparişleri), Bölmeler (bölme aç ve seç), Dükkân Kontrol (aç/kapat), Wendöws Störe (stok, koli siparişi ve yol tarifi), Yorumlar (puan ve yanıt), Chrmoe (görünürlük, indirim, reklam), Paitn (tabela, ışık, zemin, duvar, vitrin, sunum, etiket, canlı menü ve fiyatlar), Exelc (kategori geliri, esnaf giderleri, kasa fişleri, kâr-zarar), Wrod (görevler), Mpas (harita) ve YöuTube (nasıl oynanır). Pencereler sürüklenir, küçültülür, büyütülür. Bilgisayar açıkken oyun durur.
   - **Tam kıvam:** makine "AL" yazdıktan sonraki 1,8 saniyede (parlak halka) alınan tost +4 ₺ bahşiş getirir.
   - **Hızlı seri:** sabrının yarısı dolmadan servis edilen ardışık müşteriler artan bahşiş verir (en çok +10 ₺).
   - Bazı günlerin sabahı yağmur yağar (ilki 4. gün). Yerler ıslanır, yayalar şemsiye açar.
   - Sokaktaki kedileri sevebilirsin, bir süre peşinden gelirler.
7. **Esnaf.** Dükkânların hepsi gün boyu açıktır. Büfe açıkken de çıkıp malzeme alabilirsin, ama müşteri beklemez.
8. **Dükkânı geliştir.** Bilgisayarda Dükkân Kontrol, Geliştir sekmesi: havalandırma (2 kademe), ek tezgâh ve soğuk dolap. Salon, koridor, merdiven ve üst kat Bölmeler uygulamasından, fiyatı ve tahmini geri dönüşü görülerek açılır. Seviye şartı yoktur, tadilat dükkân kapalıyken yapılır. Işık, zemin ve duvar Paitn'den değişir, salona da uygulanır.
9. **Masalar.** Mobilyacıdan ya da 2. Elci'den masa ya da loca al, taşı, kaldırıma ya da açık bir bölmeye yerleştir (döndür, taşı, depoya kaldır). En çok 8 masa. Masa sayısı kapasiteyi ve kalabalık puanını artırır. Her masanın numarası vardır, kirli masaya kimse oturmaz.
10. **Ekip.** Ekip sekmesinden garson (en çok 2), tezgâh yardımcısı ve kasiyer işe al. Maaş gün sonunda kasadan ödenir. Verim, moral, yorgunluk ve o anki görev görünür. Vardiya değiştirilir, prim verilir, işten çıkarılır. Garson servisini açarsan siparişi garson alır ve götürür. Self-serviste sipariş bilgisayara düşer, kasiyer varsa birkaç saniyede kendisi kabul eder. Maaş ödenmezse moral düşer, küsen ayrılır.
11. **Akşam.** Eve yürü ve uyu. Kira, elektrik, su ve kredi taksiti gece ödenir. Hedefi tuttuysan sonraki güne geçersin, tutmadıysan aynı gün tekrarlanır. Para ve stok kalır.

## Mahalle

Halka yol iki bölümlü bir bloğu çevirir. Sol üstten batıya, sağ alttan doğuya birer kol çıkar. Üst blokta apartmanlar ve evin, alt blokta büfe ile dükkânlar vardır. İkisinin arasından yaya sokağı Ihlamur Geçidi geçer: ev kapın ve büfelerin arka kapıları buraya açılır.

## Proje yapısı

```
index.html, css/ui.css   giriş sayfası ve arayüz (css/wendows.css: bilgisayar ekranı)
js/data.js               müşteri tipleri, süreler, hedef (2B sürümle ortak)
js/audio.js              sesler (WebAudio)
js/build.js              kaplamalar, malzemeler, geometri birleştirici
js/sokak.js              sokağın planı: halka yol, araç ve yaya yolları, leke ve levha dokuları
js/world.js              mahalle: binalar, yol, Ihlamur Geçidi, direkler, gökyüzü
js/people.js             karakterler ve hareketleri
js/vehicles.js           araçlar ve trafik
js/kiosk.js              büfe ve istasyonları, yiyecekler, simgeler
js/ekler.js              teslim kenarı, depo rafı, araç gereç, jeneratör, sigorta modelleri
js/depo.js               teslimat aracı ve koliler
js/arac.js               paspas, sprey, söndürücü, leke ve yangın
js/iklim.js              bölme başına ısı, buhar, koku
js/suc.js                hırsız ve huysuz müşteri
js/ust.js                koridor, merdiven, üst kat ve balkon
js/vardiya.js            hava, hijyen, elektrik ve müşteri çekimi
js/masa.js               masa, salon ve ek donanım modelleri, masa konabilen alanlar
js/ekip.js               oturan müşteriler, garson, yardımcı, kasiyer, masa yerleştirme
js/kayit.js              üç kayıt yuvası ve ortak ayarlar
js/dukkan.js             içine girilen esnaf dükkânlarının reyonları
js/life.js               yağmur, gece ışıkları, gölgeler, kediler, yapraklar
js/home.js               ev: odalar, ayna, kahvaltı
js/biz.js                ürünler, menü ve fiyatlar, büfe yerleri, saat, stok, yorum, finans kuralları
js/wendows.js            Wendöws: açılış ekranı, masaüstü, pencereler, bildirimler
js/uygulamalar.js        bilgisayardaki uygulamalar
js/game.js               oyun mantığı, kamera, kontroller, kayıt
assets/                  karakter modelleri ve kaplamalar
v2d/                     ilk 2B sürüm (js/art.js kullanır)
js/game3d.js, js/models.js, css/ui3d.css   eski 3D sürüm, artık kullanılmıyor
```

## Kayıt

Üç kayıt yuvası vardır (ana menü, Kayıtlar). Her yuva tarayıcının yerel hafızasında tek anahtardır: `sokak-bufecisi-slot_1`, `slot_2`, `slot_3`. İçinde gün, kasa, stok, masalar, depo, çalışanlar, tadilatlar, açık ve kapalı bölmeler, arka depo, yoldaki ve kapıdaki koliler, masa kondisyonları, jeneratör, kredi, açık bilgisayar oturumu, görünüm, finans geçmişi ve gün ortası durumu bulunur. Ses, görüntü ve kamera ayarı `sokak-bufecisi-ayar` anahtarında ortaktır. 20 saniyede bir ve önemli işlemlerde kaydedilir. Önceki sürümün tek kaydı ilk açılışta 1. yuvaya aktarılır, eski anahtarlar silinmez. Gün ortasında kapatılırsa o an masada oturanlar kayda girmez, masalar ve çalışanlar kalır.

## Play Store için

Oyun saf HTML5 olduğu için [Capacitor](https://capacitorjs.com/) ile Android uygulamasına sarılabilir (`orientation: landscape`). Yayın öncesi: uygulama ikonu (`icons/` hazır), gizlilik politikası ve kapalı test (12 testçi, 14 gün) gerekir.

## Lisans

Kod için lisansı sen seç. Yazı tipleri Baloo 2 ve Nunito, SIL Open Font License 1.1 altındadır (`fonts/LICENSE-*.txt`).
