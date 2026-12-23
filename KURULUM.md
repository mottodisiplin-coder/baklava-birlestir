# Para kazanma ve çevrimiçi yarışma: senin yapacakların

Kod hazır. Aşağıdakiler senin adına hesap açmayı gerektirdiği için yalnızca sen yapabilirsin.

## 1. Çevrimiçi yarışma (ücretsiz, yaklaşık 10 dakika)
1. https://console.firebase.google.com adresinde Google hesabınla gir, **Proje oluştur** de. Google Analytics'i kapat.
2. Sol menüden **Authentication** > **Başlayın** > **Anonim** > etkinleştir > kaydet.
3. Sol menüden **Realtime Database** > **Veritabanı oluştur** > konum **Belçika (europe-west1)** > **kilitli modda** başlat.
4. **Kurallar** sekmesini aç, içindekini sil, `kaynak/veritabani-kurallari.json` dosyasının tamamını yapıştır, **Yayınla** de. Bu kurallar hileyi zorlaştırır; atlama.
5. Dişli > **Proje ayarları** > altta **</>** (Web) simgesi > bir ad yaz > kaydet.
6. Claude'a şu iki satırı gönder: `apiKey` ve `databaseURL`. Bunlar gizli değildir, şifre değildir.

Ücretsiz planda ödeme kartı istenmez. Sınır aşılırsa ücret çıkmaz, yarışma o ay durur.

## 2. Reklam geliri
AdMob'da uygulamayı ekle, bir **ödüllü** ve bir **geçiş** reklam birimi aç. Uygulama kimliğini (`~` içeren) ve iki birim kimliğini (`/` içeren) Claude'a gönder.

## 3. Satın alma geliri
1. Play Console'da **ödeme profili** oluştur (banka hesabın için).
2. İçinde satın alma olan sürümü (1.5 veya yenisi) kapalı teste yükle.
3. **Para kazanma > Ürünler > Tek seferlik ürünler** bölümünde `magaza/metinler.md` sonundaki 4 ürünü aynı kimliklerle ekle ve etkinleştir.
4. **Para kazanma kurulumu > Lisanslama** bölümündeki uzun anahtarı Claude'a gönder (herkese açık anahtardır).
5. **Ayarlar > Lisans testi** bölümüne kendi Gmail adresini ekle; satın almaları para ödemeden denersin.

## Şifre isteme kuralı
Yukarıdakilerin hiçbiri şifre, kart numarası veya imza anahtarı değildir. Onları kimseye, Claude'a da gönderme.
