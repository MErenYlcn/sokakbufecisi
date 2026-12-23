# Android projesi
Derleme: Android SDK (platform 36, build-tools 35) ve Java 17+ gerekir. Oyun dosyaları yandaki `sokak-bufecisi` klasöründen alınır.

1. `imza` klasörünü bu klasörün içine koy.
2. `gradle assembleRelease bundleRelease` çalıştır (veya klasörü Android Studio ile aç).
3. Her yeni Play sürümünde `app/build.gradle` içindeki `versionCode` değerini 1 artır.
