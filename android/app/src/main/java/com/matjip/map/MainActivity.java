package com.matjip.map;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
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
import java.io.File;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String START =
            "https://m.place.naver.com/restaurant/list?query=%EC%9D%8C%EC%8B%9D%EC%A0%90";
    private WebView web;
    private WebView detail;
    private TextView splash;
    private String script = "";
    private String colScript = "";
    private WebView colView;
    private FrameLayout rootView;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String[] colQs = new String[0];
    private int colIdx = -1;
    private String colX = "", colY = "";
    private boolean colRunning = false;
    private int colGen = 0;
    private Runnable colTimeout = null;
    private boolean clearOnNext = false;
    private static final String REL = "https://github.com/pss725399-star/matjip-map/releases/download/app/";
    private long dlId = -1;
    private Uri pendingInstall = null;
    private BroadcastReceiver dlReceiver;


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
        rootView = root;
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
        colScript = readAsset("col.js");
        web.addJavascriptInterface(new AppBridge(), "MatjipApp");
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

        dlReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent intent) {
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
                if (id != dlId) return;
                DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                Uri u = dm.getUriForDownloadedFile(id);
                if (u == null) {
                    Toast.makeText(MainActivity.this, "업데이트 다운로드 실패. 다시 시도해주세요.", Toast.LENGTH_LONG).show();
                    return;
                }
                install(u);
            }
        };
        IntentFilter dlFilter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(dlReceiver, dlFilter, Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(dlReceiver, dlFilter);
        }
        checkUpdate();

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

    private int currentCode() {
        try {
            PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= 28) return (int) pi.getLongVersionCode();
            return pi.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    private void checkUpdate() {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(REL + "version.json").openConnection();
                c.setInstanceFollowRedirects(true);
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                c.setUseCaches(false);
                String txt;
                try (InputStream in = c.getInputStream()) {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                    txt = out.toString(StandardCharsets.UTF_8.name());
                }
                JSONObject j = new JSONObject(txt);
                int vc = j.getInt("versionCode");
                String vn = j.optString("versionName", "");
                if (vc > currentCode()) {
                    runOnUiThread(() -> askUpdate(vn));
                }
            } catch (Exception ignored) {
            }
        }).start();
    }

    private void askUpdate(String vn) {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this)
                .setTitle("새 버전 v" + vn)
                .setMessage("업데이트할까요? 받는 데 몇 초 걸려요.")
                .setPositiveButton("업데이트", (d, w) -> downloadUpdate())
                .setNegativeButton("나중에", null)
                .show();
    }

    private void downloadUpdate() {
        try {
            File old = new File(getExternalFilesDir(null), "matjip.apk");
            if (old.exists()) old.delete();
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(REL + "matjip.apk"));
            r.setTitle("맛집평점 업데이트");
            r.setMimeType("application/vnd.android.package-archive");
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalFilesDir(this, null, "matjip.apk");
            DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            dlId = dm.enqueue(r);
            Toast.makeText(this, "업데이트 받는 중... 끝나면 설치 화면이 떠요", Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "업데이트 시작 실패", Toast.LENGTH_LONG).show();
        }
    }

    private void install(Uri u) {
        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            pendingInstall = u;
            Toast.makeText(this, "'이 출처 허용'을 켜고 뒤로 오세요", Toast.LENGTH_LONG).show();
            startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getPackageName())));
            return;
        }
        Intent in = new Intent(Intent.ACTION_VIEW);
        in.setDataAndType(u, "application/vnd.android.package-archive");
        in.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            startActivity(in);
        } catch (Exception e) {
            Toast.makeText(this, "설치 화면을 열 수 없어요", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (pendingInstall != null && (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls())) {
            Uri u = pendingInstall;
            pendingInstall = null;
            install(u);
        }
    }

    @Override
    protected void onDestroy() {
        stopCollect();
        try {
            if (dlReceiver != null) unregisterReceiver(dlReceiver);
        } catch (Exception ignored) {
        }
        super.onDestroy();
    }

    // ---------- 뒤에서 네이버 목록 받기 ----------
    private void makeColView() {
        if (colView != null) {
            try {
                rootView.removeView(colView);
                colView.destroy();
            } catch (Exception ignored) {
            }
        }
        colView = new WebView(this);
        WebSettings s = colView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setBlockNetworkImage(true);
        s.setSupportMultipleWindows(false);
        colView.addJavascriptInterface(new ColBridge(), "Col");
        colView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {
                if (view == colView) {
                    colView = null;
                    try {
                        rootView.removeView(view);
                        view.destroy();
                    } catch (Exception ignored) {
                    }
                    if (colRunning) colFinishOne(colGen, "멈춤");
                }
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
                return !(host.endsWith("place.naver.com") && path.contains("/list"));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (!colRunning || view != colView || colIdx < 0 || colIdx >= colQs.length) return;
                if (url != null && url.contains("place.naver.com") && url.contains("/list")) {
                    view.evaluateJavascript("window.__COLQ=" + JSONObject.quote(colQs[colIdx]) + ";" + colScript, null);
                }
            }
        });
        // 화면 뒤(맨 아래)에 깔아서 사용자에게는 안 보이게
        rootView.addView(colView, 0, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    }

    private void startCollect(String x, String y, String qs) {
        stopCollect();
        colGen++;
        colX = x;
        colY = y;
        colQs = qs.split(",");
        colIdx = -1;
        colRunning = true;
        makeColView();
        colNext(colGen);
    }

    private void colNext(int gen) {
        if (gen != colGen || !colRunning) return;
        colIdx++;
        if (colTimeout != null) handler.removeCallbacks(colTimeout);
        if (colIdx >= colQs.length) {
            colRunning = false;
            if (colView != null) colView.loadUrl("about:blank");
            web.evaluateJavascript("window.__nvColDone&&window.__nvColDone()", null);
            return;
        }
        if (colView == null) makeColView();
        final String q = colQs[colIdx];
        try {
            colView.loadUrl("https://m.place.naver.com/restaurant/list?query="
                    + java.net.URLEncoder.encode(q, "UTF-8") + "&x=" + colX + "&y=" + colY);
        } catch (Exception e) {
            colFinishOne(gen, "주소오류");
            return;
        }
        colTimeout = () -> colFinishOne(gen, "시간초과");
        handler.postDelayed(colTimeout, 75000);
    }

    private void colFinishOne(int gen, String err) {
        if (gen != colGen || !colRunning || colIdx < 0 || colIdx >= colQs.length) return;
        String q = colQs[colIdx];
        web.evaluateJavascript("window.__nvColStat&&window.__nvColStat(" + JSONObject.quote(q) + ",-1,-1,"
                + JSONObject.quote(err == null ? "" : err) + ")", null);
        colNext(gen);
    }

    private void stopCollect() {
        colRunning = false;
        colGen++;
        if (colTimeout != null) handler.removeCallbacks(colTimeout);
        if (colView != null) {
            try {
                colView.stopLoading();
                colView.loadUrl("about:blank");
            } catch (Exception ignored) {
            }
        }
    }

    private boolean isCurrentQ(String q) {
        return colRunning && colIdx >= 0 && colIdx < colQs.length && colQs[colIdx].equals(q);
    }

    class AppBridge {
        @JavascriptInterface
        public void collect(String x, String y, String qs) {
            runOnUiThread(() -> startCollect(x, y, qs));
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(MainActivity.this::stopCollect);
        }
    }

    class ColBridge {
        @JavascriptInterface
        public void push(String q, String json) {
            final String js = "window.__nvColPush&&window.__nvColPush(" + JSONObject.quote(q) + "," + JSONObject.quote(json) + ")";
            runOnUiThread(() -> {
                if (isCurrentQ(q)) web.evaluateJavascript(js, null);
            });
        }

        @JavascriptInterface
        public void stat(String q, int pages, int n) {
            runOnUiThread(() -> {
                if (isCurrentQ(q)) web.evaluateJavascript("window.__nvColStat&&window.__nvColStat("
                        + JSONObject.quote(q) + "," + pages + "," + n + ",'')", null);
            });
        }

        @JavascriptInterface
        public void done(String q, int pages, int n, String err) {
            final int gen = colGen;
            runOnUiThread(() -> {
                if (!isCurrentQ(q) || gen != colGen) return;
                web.evaluateJavascript("window.__nvColStat&&window.__nvColStat(" + JSONObject.quote(q) + ","
                        + pages + "," + n + "," + JSONObject.quote(err == null ? "" : err) + ")", null);
                colNext(gen);
            });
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
