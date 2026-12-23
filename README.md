# Baklava Birleştir

Aynı tatlıları zincirle bağlayıp sabırsız müşterilere yetiştirdiğin Android oyunu: 60 bölüm, sonsuz mod, çevrimiçi düello, haftalık lig, başarılar ve dükkân. 19 dil.

- `kaynak/index.html`: oyunun kendisi. Değiştirdikten sonra `python3 kaynak/derle.py` çalıştırılır.
- `kaynak/dukkan.js`: altın, satın alma, başarılar, günlük hediye.
- `kaynak/yarisma.js`: çevrimiçi düello ve lig (Firebase). Sunucu adresi `kaynak/cevrimici.json`, sunucu kuralları `kaynak/veritabani-kurallari.json`.
- `kaynak/diller/`: 19 dilin metinleri. Satır sırası `_sira.txt` ile aynıdır.
- `KURULUM.md`: hesap açma adımları (Firebase, AdMob, Play ürünleri).
- `app/`: oyunu gösteren Android uygulaması, reklamlar ve reklam izni.
- `gradle.properties`: sürüm, gizlilik politikası adresi ve AdMob kimlikleri (şu an Google'ın deneme kimlikleri).
- `magaza/`: Play Store görselleri ve metinleri.
- `gizlilik.html`: gizlilik politikası.

Yayın dosyası: `gradle bundleRelease`. İmza için `imza.properties` ve `yukleme.jks` gerekir; ikisi de bilerek depoya konmaz.

Yazı tipi: Baloo 2 (SIL Open Font License, `kaynak/Baloo2-OFL.txt`).
