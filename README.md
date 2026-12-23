# Baklava Birleştir

Aynı tatlıları zincirle bağlayıp sabırsız müşterilere yetiştirdiğin Android oyunu: 60 bölüm ve sonsuz mod. Türkçe ve İngilizce.

- `kaynak/index.html`: oyunun kendisi. Değiştirdikten sonra `python3 kaynak/derle.py` çalıştırılır.
- `app/`: oyunu gösteren Android uygulaması, reklamlar ve reklam izni.
- `gradle.properties`: sürüm, gizlilik politikası adresi ve AdMob kimlikleri (şu an Google'ın deneme kimlikleri).
- `magaza/`: Play Store görselleri ve metinleri.
- `gizlilik.html`: gizlilik politikası.

Yayın dosyası: `gradle bundleRelease`. İmza için `imza.properties` ve `yukleme.jks` gerekir; ikisi de bilerek depoya konmaz.

Yazı tipi: Baloo 2 (SIL Open Font License, `kaynak/Baloo2-OFL.txt`).
