package com.baklavabirlestir.oyun;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import androidx.webkit.WebViewAssetLoader;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/** Oyunu (assets/index.html) gösterir, reklamları ve reklam iznini yönetir. */
public class MainActivity extends Activity {
    private static final String ADRES = "https://appassets.androidplatform.net/assets/index.html";
    private WebView web;
    private ConsentInformation izin;
    private volatile boolean tercihGerekli;
    private boolean reklamBasladi, odulYukleniyor, gecisYukleniyor;
    private RewardedAd odullu;
    private InterstitialAd gecis;
    private Dukkan dukkan;
    private long odulZamani, gecisZamani;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.zemin));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.getSettings().setTextZoom(100);
        WebViewAssetLoader yukleyici = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return yukleyici.shouldInterceptRequest(r.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        dukkan = new Dukkan(this, kod -> runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(kod, null); }));
        web.addJavascriptInterface(new Kopru(), "Native");
        FrameLayout kok = new FrameLayout(this);
        kok.setBackgroundColor(getColor(R.color.zemin));
        kok.addView(web);
        // Android 15+ uygulamayı çubukların altına çizer; oyunu çubukların dışında tut.
        kok.setOnApplyWindowInsetsListener((v, in) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
            } else {
                v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            }
            return in;
        });
        setContentView(kok);
        if (android.os.Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::geri);
        web.loadUrl(ADRES);
        izinIste();
    }

    /* Avrupa'da reklamdan önce kullanıcı izni zorunlu. */
    private void izinIste() {
        izin = UserMessagingPlatform.getConsentInformation(this);
        izin.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, hata -> izinSonucu()),
                hata -> izinSonucu());
        if (izin.canRequestAds()) reklamBaslat();
    }

    private void izinSonucu() {
        tercihGerekli = izin.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
        if (izin.canRequestAds()) reklamBaslat();
    }

    private void reklamBaslat() {
        if (reklamBasladi) return;
        reklamBasladi = true;
        new Thread(() -> MobileAds.initialize(this, s -> runOnUiThread(() -> { odulYukle(); gecisYukle(); }))).start();
    }

    private static boolean taze(long zaman) { return android.os.SystemClock.elapsedRealtime() - zaman < 55 * 60_000L; }

    private void odulYukle() {
        if (!reklamBasladi || odulYukleniyor || (odullu != null && taze(odulZamani))) return;
        odulYukleniyor = true;
        RewardedAd.load(this, BuildConfig.ODULLU, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd r) { odulYukleniyor = false; odullu = r; odulZamani = android.os.SystemClock.elapsedRealtime(); }
            @Override public void onAdFailedToLoad(LoadAdError e) { odulYukleniyor = false; odullu = null; }
        });
    }

    private void gecisYukle() {
        if (!reklamBasladi || gecisYukleniyor || (gecis != null && taze(gecisZamani))) return;
        gecisYukleniyor = true;
        InterstitialAd.load(this, BuildConfig.GECIS, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(InterstitialAd r) { gecisYukleniyor = false; gecis = r; gecisZamani = android.os.SystemClock.elapsedRealtime(); }
            @Override public void onAdFailedToLoad(LoadAdError e) { gecisYukleniyor = false; gecis = null; }
        });
    }

    private void sonuc(boolean tamam) { web.evaluateJavascript("adResult(" + tamam + ")", null); }

    private class Kopru {
        @JavascriptInterface public void rewarded(String tur) {
            runOnUiThread(() -> {
                if (odullu == null || !taze(odulZamani)) { odullu = null; odulYukle(); sonuc(false); return; }
                boolean[] kazandi = {false};
                odullu.setFullScreenContentCallback(new FullScreenContentCallback() {
                    @Override public void onAdDismissedFullScreenContent() { odulYukle(); sonuc(kazandi[0]); }
                    @Override public void onAdFailedToShowFullScreenContent(AdError e) { odulYukle(); sonuc(false); }
                });
                RewardedAd r = odullu;
                odullu = null;
                r.show(MainActivity.this, odul -> kazandi[0] = true);
            });
        }
        @JavascriptInterface public void interstitial() {
            runOnUiThread(() -> {
                if (gecis == null || !taze(gecisZamani)) { gecis = null; gecisYukle(); sonuc(false); return; }
                gecis.setFullScreenContentCallback(new FullScreenContentCallback() {
                    @Override public void onAdDismissedFullScreenContent() { gecisYukle(); sonuc(true); }
                    @Override public void onAdFailedToShowFullScreenContent(AdError e) { gecisYukle(); sonuc(false); }
                });
                InterstitialAd r = gecis;
                gecis = null;
                r.show(MainActivity.this);
            });
        }
        @JavascriptInterface public void shopSync() { dukkan.esitle(); }
        @JavascriptInterface public void buy(String id) { dukkan.satinAl(id); }
        @JavascriptInterface public void buyDone(String jeton, boolean tuket) { dukkan.teslimEdildi(jeton, tuket); }
        @JavascriptInterface public boolean privacyNeeded() { return tercihGerekli; }
        @JavascriptInterface public void privacy() {
            runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(MainActivity.this, hata -> izinSonucu()));
        }
        @JavascriptInterface public boolean hasPolicy() { return !BuildConfig.POLITIKA.isEmpty(); }
        @JavascriptInterface public void policy() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(BuildConfig.POLITIKA))); }
                catch (android.content.ActivityNotFoundException ignored) { }
            });
        }
    }

    private void geri() { web.evaluateJavascript("window.nativeBack?nativeBack():false", s -> { if (!"true".equals(s)) moveTaskToBack(true); }); }
    @Override public void onBackPressed() { geri(); }
    @Override protected void onPause() { web.evaluateJavascript("window.nativePause&&nativePause()", null); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.nativeResume&&nativeResume()", null); odulYukle(); gecisYukle(); dukkan.esitle(); }
    @Override protected void onDestroy() { dukkan.kapat(); web.destroy(); super.onDestroy(); }
}
