package com.baklavabirlestir.oyun;

import android.app.Activity;
import android.util.Base64;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClient.ProductType;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.security.KeyFactory;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONObject;

/** Google Play satın almaları. Altını oyun verir; Google'a "teslim edildi" bilgisi ancak ondan sonra gider. */
final class Dukkan {
    static final String REKLAMSIZ = "reklamsiz";
    private static final String[] URUNLER = {REKLAMSIZ, "altin_500", "altin_1500", "altin_4000"};
    interface Js { void calistir(String kod); }

    private final Activity ekran;
    private final Js js;
    private final BillingClient play;
    private final Map<String, ProductDetails> urunler = new HashMap<>();
    private boolean baglaniyor;

    Dukkan(Activity ekran, Js js) {
        this.ekran = ekran;
        this.js = js;
        play = BillingClient.newBuilder(ekran)
                .setListener((sonuc, alinan) -> { if (tamam(sonuc) && alinan != null) teslim(alinan); else esitle(); })
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection()
                .build();
    }

    private static boolean tamam(BillingResult r) { return r.getResponseCode() == BillingResponseCode.OK; }

    /** Fiyatları ve teslim edilmemiş satın almaları getirir. */
    void esitle() {
        ekran.runOnUiThread(() -> {
            if (play.isReady()) { sorgula(); return; }
            if (baglaniyor) return;
            baglaniyor = true;
            play.startConnection(new BillingClientStateListener() {
                @Override public void onBillingSetupFinished(BillingResult r) { ekran.runOnUiThread(() -> baglaniyor = false); if (tamam(r)) sorgula(); }
                @Override public void onBillingServiceDisconnected() { ekran.runOnUiThread(() -> baglaniyor = false); }
            });
        });
    }

    private void sorgula() {
        List<QueryProductDetailsParams.Product> liste = new ArrayList<>();
        for (String u : URUNLER) liste.add(QueryProductDetailsParams.Product.newBuilder().setProductId(u).setProductType(ProductType.INAPP).build());
        play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(liste).build(), (r, s) -> ekran.runOnUiThread(() -> {
            if (!tamam(r)) return;
            Map<String, String> fiyat = new HashMap<>();
            for (ProductDetails d : s.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
                if (o == null) continue;
                urunler.put(d.getProductId(), d);
                fiyat.put(d.getProductId(), o.getFormattedPrice());
            }
            js.calistir("iapPrices(" + new JSONObject(fiyat) + ")");
        }));
        play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.INAPP).build(), (r, alinan) -> {
            if (!tamam(r)) return;
            boolean reklamsiz = false;
            for (Purchase p : alinan) reklamsiz |= gecerli(p) && p.getProducts().contains(REKLAMSIZ);
            js.calistir("iapOwned(" + reklamsiz + ")");
            teslim(alinan);
        });
    }

    private void teslim(List<Purchase> alinan) {
        for (Purchase p : alinan) {
            if (!gecerli(p) || p.isAcknowledged()) continue;
            for (String u : p.getProducts())
                js.calistir("iapBuy(" + JSONObject.quote(u) + "," + JSONObject.quote(p.getPurchaseToken()) + "," + p.getQuantity() + ")");
        }
    }

    /** Ödemesi bitmiş ve (anahtar girildiyse) Google imzası doğru olan satın alma. */
    private static boolean gecerli(Purchase p) {
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return false;
        if (BuildConfig.PLAY_ANAHTARI.isEmpty()) return true;
        try {
            Signature s = Signature.getInstance("SHA1withRSA");
            s.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(BuildConfig.PLAY_ANAHTARI, Base64.DEFAULT))));
            s.update(p.getOriginalJson().getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return s.verify(Base64.decode(p.getSignature(), Base64.DEFAULT));
        } catch (Exception e) { return false; }
    }

    void satinAl(String id) {
        ekran.runOnUiThread(() -> {
            ProductDetails d = urunler.get(id);
            if (d == null) { esitle(); return; }
            BillingFlowParams.ProductDetailsParams.Builder b = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
            ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
            if (o != null && o.getOfferToken() != null) b.setOfferToken(o.getOfferToken());
            play.launchBillingFlow(ekran, BillingFlowParams.newBuilder().setProductDetailsParamsList(List.of(b.build())).build());
        });
    }

    void teslimEdildi(String jeton, boolean tuket) {
        if (tuket) play.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(jeton).build(), (r, t) -> { });
        else play.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(jeton).build(), r -> { });
    }

    void kapat() { play.endConnection(); }
}
