package com.sokakbufecisi.oyun;

import android.app.Activity;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

/** Oyunu uygulamanın içindeki dosyalardan açar; internete hiçbir istek gitmez. */
public class MainActivity extends Activity {
    // Google'ın uygulama içi içerik için ayırdığı ad: gerçek bir siteye karşılık gelmez
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        PackageInfo wv = WebView.getCurrentWebViewPackage();
        try {
            if (wv != null && Integer.parseInt(wv.versionName.split("\\.")[0]) < 89)
                Toast.makeText(this, "Oyun için Play Store'dan \"Android System WebView\" güncellenmeli.", Toast.LENGTH_LONG).show();
        } catch (RuntimeException e) { /* sürüm okunamadı */ }
        web = new WebView(this);
        web.setBackgroundColor(0xFF2A1A45);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // oyun kaydı
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false); // arka plandayken oyunun belleği kolay geri alınmasın
        web.setWebViewClient(new Istemci());
        setContentView(web);
        tamEkran();
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private class Istemci extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return null; // blob:, data:
            String p = u.getPath();
            if (HOST.equals(u.getHost()) && p != null && !p.contains("..")) {
                try {
                    if (p.equals("/")) p = "/index.html";
                    String t = tur(p);
                    WebResourceResponse q = new WebResourceResponse(t, t.startsWith("text/") || t.contains("json") ? "utf-8" : null, getAssets().open("www" + p));
                    q.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-cache"));
                    return q;
                } catch (IOException e) { /* dosya yok */ }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; } // bellek bitti: kayıttan yeniden aç
    }

    private static String tur(String p) {
        String e = p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (e) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "woff2": return "font/woff2";
            case "glb": return "model/gltf-binary";
            case "webmanifest": return "application/manifest+json";
            default: return "application/octet-stream";
        }
    }

    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController();
            if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) tamEkran(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.requestLayout(); web.invalidate(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Geri tuşu: ana menüdeyken çıkar, oyunda duraklatır veya açık paneli kapatır. */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){var m=document.querySelector('#scr-menu');if(!window.READY||(m&&!m.classList.contains('hidden')))return 1;dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));return 0})()",
                r -> { if (!"0".equals(r)) moveTaskToBack(true); });
    }
}
