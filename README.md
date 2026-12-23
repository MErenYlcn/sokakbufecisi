# Sokak Büfecisi

Yatay ekranda, birinci şahıs gözünden oynanan 3D büfe işletme oyunu (Three.js). Android paketi de buradan derlenir.

![Mahalle](magaza/ekran/8-mahalle.png)
![Büfe](magaza/ekran/2-bufe.png)

| Klasör | İçerik |
|---|---|
| [`sokak-bufecisi/`](sokak-bufecisi/) | Oyunun kendisi. Ayrıntılar ve sürüm notları: [README](sokak-bufecisi/README.md) |
| [`android/`](android/) | APK ve AAB derleyen Android projesi: [OKU.md](android/OKU.md) |
| [`magaza/`](magaza/) | Play Store simgesi, ekran görüntüleri, metinler ve gizlilik politikası |

## Bilgisayarda çalıştırma

```
cd sokak-bufecisi
python3 -m http.server 8000
```

Tarayıcıda `http://localhost:8000` adresini aç.

İmza anahtarı güvenlik için bu depoda yoktur; `android/imza/` klasörüne elle konur.
