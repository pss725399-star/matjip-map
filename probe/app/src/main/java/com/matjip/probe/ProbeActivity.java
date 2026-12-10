package com.matjip.probe;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

import org.json.JSONObject;

public class ProbeActivity extends Activity {
    private static final String START =
            "https://m.place.naver.com/restaurant/list?query=%EC%9D%8C%EC%8B%9D%EC%A0%90";
    private WebView web;
    private String script = "";
    private String ua = "";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.WHITE);
        web = new WebView(this);
        setContentView(web);
        script = readAsset("probe.js");
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        ua = s.getUserAgentString();
        web.addJavascriptInterface(new Bridge(), "Probe");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                cb.invoke(origin, true, true);
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if (url != null && url.contains("place.naver.com") && url.contains("/list")) {
                    view.evaluateJavascript(script, null);
                }
            }
        });
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
        } else {
            web.loadUrl(START);
        }
    }

    @Override
    public void onRequestPermissionsResult(int rc, String[] p, int[] g) {
        super.onRequestPermissionsResult(rc, p, g);
        web.loadUrl(START);
    }

    @Override
    public void onBackPressed() {
        finish();
    }

    private String readAsset(String name) {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } catch (Exception e) {
            return "alert('script missing')";
        }
    }

    class Bridge {
        @JavascriptInterface
        public void copy(String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                cm.setPrimaryClip(ClipData.newPlainText("probe", text));
                Toast.makeText(ProbeActivity.this, "복사했어요. 클로드 채팅에 붙여넣기 하세요", Toast.LENGTH_LONG).show();
            });
        }

        @JavascriptInterface
        public String post(String url, String body, String headersJson) {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(20000);
                c.setRequestMethod(body == null || body.isEmpty() ? "GET" : "POST");
                c.setRequestProperty("User-Agent", ua);
                c.setRequestProperty("Referer", "https://m.place.naver.com/");
                c.setRequestProperty("Origin", "https://m.place.naver.com");
                String ck = CookieManager.getInstance().getCookie(url);
                if (ck != null) c.setRequestProperty("Cookie", ck);
                if (headersJson != null && !headersJson.isEmpty()) {
                    JSONObject h = new JSONObject(headersJson);
                    java.util.Iterator<String> it = h.keys();
                    while (it.hasNext()) {
                        String k = it.next();
                        String lk = k.toLowerCase();
                        if (lk.equals("cookie") || lk.equals("content-length") || lk.equals("host")) continue;
                        c.setRequestProperty(k, h.getString(k));
                    }
                }
                if (body != null && !body.isEmpty()) {
                    if (c.getRequestProperty("Content-Type") == null) c.setRequestProperty("Content-Type", "application/json");
                    c.setDoOutput(true);
                    try (OutputStream o = c.getOutputStream()) {
                        o.write(body.getBytes(StandardCharsets.UTF_8));
                    }
                }
                int code = c.getResponseCode();
                InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                if (in != null) {
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
                return code + "\n" + out.toString("UTF-8");
            } catch (Exception e) {
                return "0\n" + e.getClass().getSimpleName() + ": " + e.getMessage();
            } finally {
                if (c != null) c.disconnect();
            }
        }
    }
}
