package uz.fastbest.tilbil;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONObject;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.PermissionRequest;
import android.content.pm.PackageManager;

public class MainActivity extends Activity {
    private WebView web;
    private PermissionRequest kutilayotgan;

    @Override
    public void onRequestPermissionsResult(int kod, String[] r, int[] natija) {
        if (kod == 9 && kutilayotgan != null) {
            if (natija.length > 0 && natija[0] == PackageManager.PERMISSION_GRANTED) kutilayotgan.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else kutilayotgan.deny();
            kutilayotgan = null;
        }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.WHITE);
        int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) {
            getWindow().setNavigationBarColor(Color.WHITE);
            flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        getWindow().getDecorView().setSystemUiVisibility(flags);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true); // radio effekti: ovoz fayllarini Web Audio orqali oʻqish
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setBackgroundColor(Color.WHITE);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest req) {
                runOnUiThread(() -> {
                    boolean ovoz = false;
                    for (String r : req.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) ovoz = true;
                    if (!ovoz) { req.deny(); return; }
                    if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission("android.permission.RECORD_AUDIO") != PackageManager.PERMISSION_GRANTED) {
                        kutilayotgan = req;
                        requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, 9);
                    } else req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                });
            }
        });
        web.addJavascriptInterface(new Koprik(), "Android");
        setContentView(web);

        if (saved != null) web.restoreState(saved);
        else web.loadUrl("file:///android_asset/web/index.html");
    }

    /** Ilovadan (JS) tizim panellari rangini oʻzgartirish: yorugʻ / qorongʻi mavzu. */
    private class Koprik {
        /** Ilova holatini (seriya, bugungi XP) eslatma va vidjet uchun saqlash. */
        @JavascriptInterface
        public void holat(String json) {
            try {
                JSONObject o = new JSONObject(json);
                SharedPreferences.Editor e = Eslatma.prefs(MainActivity.this).edit();
                e.putInt("seriya", o.optInt("seriya", 0)).putString("oxirgiKun", o.optString("oxirgiKun", ""))
                 .putInt("bugunXp", o.optInt("xp", 0)).putInt("maqsad", o.optInt("maqsad", 20)).putBoolean("tatil", o.optBoolean("tatil", false)).putString("til", o.optString("til", "uz")).apply();
                SeriyaWidget.yangila(MainActivity.this);
            } catch (Exception ignored) {}
        }
        /** Kunlik eslatmani yoqish/oʻchirish. */
        @JavascriptInterface
        public void eslatma(boolean yoqiq, int soat, int daqiqa) {
            Eslatma.prefs(MainActivity.this).edit().putBoolean("yoqiq", yoqiq).putInt("soat", soat).putInt("daqiqa", daqiqa).apply();
            if (yoqiq && Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7));
            }
            Eslatma.rejala(MainActivity.this);
        }
        /** Matnni boshqa ilovaga ulashish (zaxira nusxa). */
        @JavascriptInterface
        public void ulash(String matn, String sarlavha) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_TEXT, matn);
            i.putExtra(Intent.EXTRA_SUBJECT, sarlavha);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, sarlavha)));
        }
        /** Xato xabariga qoʻshiladigan ilova versiyasi. */
        @JavascriptInterface
        public String versiya() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }
        @JavascriptInterface
        public void ranglar(final String fon, final boolean qora) {
            runOnUiThread(() -> {
                int rang;
                try { rang = Color.parseColor(fon); } catch (Exception e) { rang = Color.WHITE; }
                getWindow().setStatusBarColor(rang);
                int f = 0;
                if (!qora) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                if (Build.VERSION.SDK_INT >= 26) {
                    getWindow().setNavigationBarColor(rang);
                    if (!qora) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                }
                getWindow().getDecorView().setSystemUiVisibility(f);
                web.setBackgroundColor(rang);
            });
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.tbOrqaga ? String(window.tbOrqaga()) : 'false'", value -> {
            if (value == null || !value.contains("true")) finish();
        });
    }
}
