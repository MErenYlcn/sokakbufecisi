# Sokak Büfecisi

Yatay ekranda, birinci şahıs gözünden oynanan 3D büfe işletme oyunu (Three.js). Android paketi de buradan derlenir.

![Mahalle](magaza/ekran/8-mahalle.png)
![Büfe](magaza/ekran/2-bufe.png)

**İndir:** [Android (APK)](https://github.com/MErenYlcn/sokakbufecisi/releases/latest/download/Sokak-Bufecisi.apk) · [Windows (EXE)](https://github.com/MErenYlcn/sokakbufecisi/releases/latest/download/Sokak-Bufecisi-Kurulum.exe) · [Mac (DMG)](https://github.com/MErenYlcn/sokakbufecisi/releases/latest/download/Sokak-Bufecisi-Mac.dmg) · [Linux (AppImage)](https://github.com/MErenYlcn/sokakbufecisi/releases/latest/download/Sokak-Bufecisi-Linux.AppImage)

| Klasör | İçerik |
|---|---|
| [`sokak-bufecisi/`](sokak-bufecisi/) | Oyunun kendisi. Ayrıntılar ve sürüm notları: [README](sokak-bufecisi/README.md) |
| [`android/`](android/) | APK ve AAB derleyen Android projesi: [OKU.md](android/OKU.md) |
| [`pc/`](pc/) | Windows, Mac ve Linux kurulum dosyalarını derleyen Electron projesi |
| `index.html`, [`site/`](site/) | İndirme ve tanıtım sayfası |
| [`magaza/`](magaza/) | Play Store simgesi, ekran görüntüleri, metinler ve gizlilik politikası |

## Bilgisayarda çalıştırma

```
cd sokak-bufecisi
python3 -m http.server 8000
```

Tarayıcıda `http://localhost:8000` adresini aç.

İmza anahtarı güvenlik için bu depoda yoktur; `android/imza/` klasörüne elle konur.
