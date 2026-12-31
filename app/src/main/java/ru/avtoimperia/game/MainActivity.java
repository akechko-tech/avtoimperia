package ru.avtoimperia.game;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.MotionEvent;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Locale;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsOk = false;
    private volatile boolean ttsInit = false;
    private volatile Locale ttsLang = new Locale("ru", "RU");

    private void setTtsLang() {
        if (!ttsInit || tts == null) return;
        int r = tts.setLanguage(ttsLang);
        ttsOk = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
    }

    private static final int PICK_SAVE = 4801, PICK_IMAGE = 4802;
    private String imageTag = "";

    /** 0.80 (ТЗ 8.45, 8.53): код сохранения — файлом. share: файл в кэш и окно «Поделиться»; pick: выбрать файл с кодом,
     *  его текст вернётся в игру вызовом window.onAndroidSaveFile(текст). */
    public class Files {
        @JavascriptInterface public boolean share(String name, String text) {
            try {
                String n = String.valueOf(name).replaceAll("[^\\p{L}\\p{N}._ -]", "_");
                if (n.isEmpty()) n = "avtoimperia.txt";
                File f = new File(ShareProvider.dir(MainActivity.this), n);
                FileOutputStream o = new FileOutputStream(f);
                o.write(String.valueOf(text).getBytes("UTF-8"));
                o.close();
                Uri u = new Uri.Builder().scheme("content").authority(getPackageName() + ".share").appendPath(n).build();
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.putExtra(Intent.EXTRA_SUBJECT, n);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                Intent ch = Intent.createChooser(i, "Код сохранения");
                ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(ch);
                return true;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean pick() {
            try {
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.setType("*/*");
                i.addCategory(Intent.CATEGORY_OPENABLE);
                startActivityForResult(Intent.createChooser(i, "Файл с кодом сохранения"), PICK_SAVE);
                return true;
            } catch (Exception e) { return false; }
        }
        /** 0.88 (ТЗ 88.4): своё фото из галереи. Снимок уменьшается здесь и возвращается вызовом window.onAndroidImage(метка, dataURL);
         *  с устройства он не уходит. */
        @JavascriptInterface public boolean pickImage(String tag) {
            try {
                imageTag = String.valueOf(tag);
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.setType("image/*");
                i.addCategory(Intent.CATEGORY_OPENABLE);
                startActivityForResult(Intent.createChooser(i, "Выберите фото"), PICK_IMAGE);
                return true;
            } catch (Exception e) { return false; }
        }
        /** 0.88: снимок фоторежима или плакат — через «Поделиться» (в галерею, мессенджер, почту). */
        @JavascriptInterface public boolean shareImage(String name, String dataUrl) {
            try {
                int k = dataUrl.indexOf(";base64,");
                if (!dataUrl.startsWith("data:image/") || k < 0) return false;
                boolean png = dataUrl.startsWith("data:image/png");
                String n = String.valueOf(name).replaceAll("[^\\p{L}\\p{N}_ -]", "_");
                if (n.isEmpty()) n = "avtoimperia";
                n += png ? ".png" : ".jpg";
                FileOutputStream o = new FileOutputStream(new File(ShareProvider.dir(MainActivity.this), n));
                o.write(Base64.decode(dataUrl.substring(k + 8), Base64.DEFAULT));
                o.close();
                Uri u = new Uri.Builder().scheme("content").authority(getPackageName() + ".share").appendPath(n).build();
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(png ? "image/png" : "image/jpeg");
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.setClipData(ClipData.newRawUri(n, u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                Intent ch = Intent.createChooser(i, "Снимок");
                ch.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(ch);
                return true;
            } catch (Exception e) { return false; }
        }
    }

    private InputStream openImage(Uri u) throws java.io.IOException {
        InputStream in = getContentResolver().openInputStream(u);
        if (in == null) throw new java.io.IOException("empty");
        return in;
    }

    /** Фото любого размера → не больше 1600 точек по длинной стороне, повёрнутое как снято; прозрачность (PNG) сохраняется. */
    private String readImage(Uri u) {
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            try (InputStream in = openImage(u)) { BitmapFactory.decodeStream(in, null, o); }
            int side = Math.max(o.outWidth, o.outHeight);
            if (side <= 0) return "";
            int s = 1;
            while (side / (s * 2) >= 1600) s *= 2;
            BitmapFactory.Options d = new BitmapFactory.Options();
            d.inSampleSize = s;
            Bitmap b;
            try (InputStream in = openImage(u)) { b = BitmapFactory.decodeStream(in, null, d); }
            if (b == null) return "";
            Matrix m = new Matrix();
            float k = Math.min(1f, 1600f / Math.max(b.getWidth(), b.getHeight()));
            m.postScale(k, k);
            try (InputStream in = openImage(u)) {
                switch (new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
                    case ExifInterface.ORIENTATION_ROTATE_90: m.postRotate(90); break;
                    case ExifInterface.ORIENTATION_ROTATE_180: m.postRotate(180); break;
                    case ExifInterface.ORIENTATION_ROTATE_270: m.postRotate(270); break;
                    case ExifInterface.ORIENTATION_FLIP_HORIZONTAL: m.postScale(-1, 1); break;
                    default: break;
                }
            } catch (Exception e) { /* у снимка нет отметки о повороте */ }
            Bitmap r = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            boolean png = r.hasAlpha();
            r.compress(png ? Bitmap.CompressFormat.PNG : Bitmap.CompressFormat.JPEG, 88, bo);
            return "data:image/" + (png ? "png" : "jpeg") + ";base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
        } catch (Exception | OutOfMemoryError e) { return ""; }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK_IMAGE) {
            if (res != RESULT_OK || data == null || data.getData() == null) return;
            final Uri u = data.getData();
            final String tag = imageTag;
            new Thread(() -> {
                final String js = "window.onAndroidImage&&window.onAndroidImage(" + JSONObject.quote(tag) + "," + JSONObject.quote(readImage(u)) + ")";
                runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
            }).start();
            return;
        }
        if (req != PICK_SAVE || res != RESULT_OK || data == null || data.getData() == null) return;
        String text = "";
        try {
            InputStream in = getContentResolver().openInputStream(data.getData());
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n, total = 0;
            while ((n = in.read(buf)) > 0 && total < 8 * 1024 * 1024) { bo.write(buf, 0, n); total += n; }
            in.close();
            text = bo.toString("UTF-8");
        } catch (Exception e) { text = ""; }
        final String js = "window.onAndroidSaveFile&&window.onAndroidSaveFile(" + JSONObject.quote(text) + ")";
        web.post(() -> web.evaluateJavascript(js, null));
    }

    /** Голос диктора для кинохроники: WebView не умеет Web Speech, поэтому говорит системный синтезатор речи. */
    // 0.83 (83.37): пальцы на экране — напрямую от Android. Отмена касания внутри WebView гасила «Газ» под пальцем до 3,9 с
    private volatile boolean raceTouch = false;
    private long touchSent = 0;

    public class Touch {
        @JavascriptInterface public void on(boolean v) { raceTouch = v; }
        // нагрев: 0 — нет, 1 — лёгкий, 2 — средний, 3 и выше — сильный; −1 — система не сообщает
        @JavascriptInterface public int thermal() {
            if (Build.VERSION.SDK_INT < 29) return -1;
            try {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                return pm == null ? -1 : pm.getCurrentThermalStatus();
            } catch (Exception e) { return -1; }
        }
    }

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        if (raceTouch && web != null) sendTouches(e);
        return super.dispatchTouchEvent(e);
    }

    private void sendTouches(MotionEvent e) {
        int a = e.getActionMasked();
        long now = e.getEventTime();
        if (a == MotionEvent.ACTION_MOVE && now - touchSent < 24) return;
        touchSent = now;
        int[] at = new int[2];
        web.getLocationInWindow(at);
        float d = getResources().getDisplayMetrics().density;
        int up = a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_POINTER_UP ? e.getActionIndex() : -1;
        StringBuilder b = new StringBuilder("window.__nt&&__nt('");
        if (a != MotionEvent.ACTION_CANCEL)
            for (int i = 0; i < e.getPointerCount(); i++) {
                if (i == up) continue;
                b.append(e.getPointerId(i)).append(',').append(Math.round((e.getX(i) - at[0]) / d)).append(',').append(Math.round((e.getY(i) - at[1]) / d)).append(';');
            }
        b.append("',").append(a).append(')');
        web.evaluateJavascript(b.toString(), null);
    }

    public class Voice {
        @JavascriptInterface public boolean ttsReady() { return ttsOk; }
        // 0.88 (88.9): английская сборка просит английский голос
        @JavascriptInterface public void lang(String l) { ttsLang = "en".equals(l) ? Locale.UK : new Locale("ru", "RU"); setTtsLang(); }
        @JavascriptInterface public void speak(String text) {
            if (ttsOk && tts != null) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "reel");
        }
        @JavascriptInterface public void stop() { if (tts != null) tts.stop(); }
        @JavascriptInterface public boolean speaking() { return tts != null && tts.isSpeaking(); }
    }

    private void fitOrientation(Configuration c) {
        boolean tablet = c.smallestScreenWidthDp >= 600;
        setRequestedOrientation(tablet ? ActivityInfo.SCREEN_ORIENTATION_FULL_USER : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
    }

    // складной аппарат: раскрыли — стал планшетом, закрыли — снова телефон
    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        fitOrientation(c);
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // 0.61 (слово автора 5 декабря: «на планшете игра не переворачивается»): телефон — только вертикально, как раньше;
        // планшет (короткая сторона от 600 dp) — как держит хозяин, в обе стороны. Поворот страницу не перезагружает (configChanges).
        fitOrientation(getResources().getConfiguration());
        getWindow().setStatusBarColor(Color.parseColor("#0d2136"));
        getWindow().setNavigationBarColor(Color.parseColor("#0a1a2b"));
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); // экран не гаснет во время гонок
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0d2136"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // сохранения игры
        s.setCacheMode(WebSettings.LOAD_DEFAULT); // фото кэшируются и работают офлайн
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);                    // системный размер шрифта не ломает вёрстку
        // Ссылки наружу (Википедия, Wikimedia Commons, авторы записей) — во внешнем браузере: игра остаётся на месте
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) { return openOutside(req.getUrl()); }
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return openOutside(Uri.parse(url)); }
        });
        try {
            tts = new TextToSpeech(this, status -> {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    ttsInit = true;
                    setTtsLang();
                    tts.setSpeechRate(0.95f);
                    tts.setPitch(0.9f);
                }
            });
        } catch (Exception e) { tts = null; }
        web.addJavascriptInterface(new Voice(), "AndroidTTS");
        web.addJavascriptInterface(new Files(), "AndroidFiles");
        web.addJavascriptInterface(new Touch(), "AndroidTouch");
        if (state != null) { web.restoreState(state); imageTag = state.getString("imageTag", ""); }
        else web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
    }

    /** Всё, что не сама игра, открывается во внешнем браузере (или в приложении Википедии). */
    private boolean openOutside(Uri u) {
        String sc = u == null ? "" : String.valueOf(u.getScheme());
        if (sc.equals("file") || sc.equals("about") || sc.equals("data") || sc.equals("blob") || sc.equals("javascript")) return false;
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) { /* нет браузера — просто остаёмся в игре */ }
        return true;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
        out.putString("imageTag", imageTag);
    }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); if (tts != null) tts.stop(); }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); tts = null; }
        super.onDestroy();
    }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    public void onBackPressed() {
        // Если WebView всё же ушёл со страницы игры (старые сохранённые ссылки) — «Назад» возвращает в игру
        String cur = web.getUrl();
        if (cur != null && !cur.startsWith("file:///android_asset/") && web.canGoBack()) { web.goBack(); return; }
        // Игра сама закрывает окна и газеты; если закрывать нечего — выходим
        web.evaluateJavascript("(window.androidBack&&window.androidBack())?'1':'0'", v -> {
            if (!"\"1\"".equals(v)) MainActivity.super.onBackPressed();
        });
    }
}
