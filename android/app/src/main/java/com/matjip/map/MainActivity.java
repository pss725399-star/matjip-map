package com.matjip.map;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.GeolocationPermissions;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String START =
            "https://m.place.naver.com/restaurant/list?query=%EC%9D%8C%EC%8B%9D%EC%A0%90";
    private WebView web;
    private WebView detail;
    private TextView splash;
    private String script = "";
    private boolean clearOnNext = false;


    private static final String[] AD_HOSTS = {
            "ader.naver.com", "adcr.naver.com", "veta.naver.com", "tivan.naver.com",
            "searchad-phinf.pstatic.net", "adimg.naver.com",
            "doubleclick.net", "googlesyndication.com", "googleadservices.com", "google-analytics.com"
    };

    private static boolean isAd(Uri uri) {
        String host = uri.getHost() == null ? "" : uri.getHost();
        String path = uri.getPath() == null ? "" : uri.getPath();
        for (String h : AD_HOSTS) {
            if (host.equals(h) || host.endsWith("." + h)) return true;
        }
        return host.endsWith("pstatic.net") && path.startsWith("/tveta/");
    }

    private static WebResourceResponse empty() {
        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);

        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        root.addView(web);

        detail = new WebView(this);
        detail.setBackgroundColor(Color.WHITE);
        detail.setVisibility(View.GONE);
        root.addView(detail);

        splash = new TextView(this);
        splash.setText("★\n\n근처 맛집 찾는 중");
        splash.setTextSize(18);
        splash.setTextColor(Color.parseColor("#FF6B35"));
        splash.setGravity(Gravity.CENTER);
        splash.setBackgroundColor(Color.WHITE);
        root.addView(splash);
        setContentView(root);

        script = readAsset("nv.js");
        setupWebView(web);
        setupWebView(detail);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate();
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return isAd(request.getUrl()) ? empty() : super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost() == null ? "" : uri.getHost();
                String path = uri.getPath() == null ? "" : uri.getPath();
                if (host.endsWith("place.naver.com") && path.matches("/restaurant/\\d+(/.*)?")) {
                    openDetail(uri);
                    return true;
                }
                if (!host.endsWith("naver.com")) {
                    openExternal(uri.toString());
                    return true;
                }
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (url != null && url.contains("place.naver.com") && url.contains("/list")) {
                    view.evaluateJavascript("window.__MATJIP_APP=1;window.__MATJIP_VER='" + versionName() + "';" + script, null);
                    splash.postDelayed(() -> splash.setVisibility(View.GONE), 400);
                }
            }
        });

        detail.setWebViewClient(new WebViewClient() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate();
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return isAd(request.getUrl()) ? empty() : super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String scheme = request.getUrl().getScheme();
                if ("http".equals(scheme) || "https".equals(scheme)) {
                    return false;
                }
                openExternal(request.getUrl().toString());
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (clearOnNext && url != null && url.startsWith("https://")) {
                    view.clearHistory();
                    clearOnNext = false;
                }
            }
        });

        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
        } else {
            web.loadUrl(START);
        }
    }

    private void setupWebView(WebView w) {
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setSupportMultipleWindows(false);
        w.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, true, true);
            }

            @Override
            public void onCloseWindow(WebView window) {
                if (window == detail) {
                    closeDetail();
                }
            }
        });
    }

    private void openDetail(Uri uri) {
        String path = uri.getPath() == null ? "" : uri.getPath();
        String id = path.replaceAll("^/restaurant/(\\d+).*$", "$1");
        clearOnNext = true;
        detail.loadUrl("https://m.place.naver.com/restaurant/" + id + "/review/visitor");
        detail.setVisibility(View.VISIBLE);
    }

    private void closeDetail() {
        detail.setVisibility(View.GONE);
        detail.stopLoading();
        detail.loadUrl("about:blank");
    }

    private void openExternal(String url) {
        try {
            if (url.startsWith("intent:")) {
                Intent intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
                try {
                    startActivity(intent);
                } catch (Exception e) {
                    String fallback = intent.getStringExtra("browser_fallback_url");
                    if (fallback != null) {
                        if (detail.getVisibility() == View.VISIBLE) {
                            detail.loadUrl(fallback);
                        } else {
                            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(fallback)));
                        }
                    } else if (intent.getPackage() != null) {
                        startActivity(new Intent(Intent.ACTION_VIEW,
                                Uri.parse("market://details?id=" + intent.getPackage())));
                    }
                }
                return;
            }
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        web.loadUrl(START);
    }

    @Override
    public void onBackPressed() {
        if (detail.getVisibility() == View.VISIBLE) {
            closeDetail();
            return;
        }
        if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private String versionName() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (Exception e) {
            return "?";
        }
    }

    private String readAsset(String name) {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
            }
            return out.toString(StandardCharsets.UTF_8.name());
        } catch (Exception e) {
            return "alert('nv.js 로딩 실패')";
        }
    }
}
