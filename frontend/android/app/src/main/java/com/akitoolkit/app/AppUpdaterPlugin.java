package com.akitoolkit.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Downloads a new AkiToolkit APK from an HTTPS URL and hands it to Android's
 * package installer. Keeping this in native code means the WebView needs no
 * CORS/CSP exceptions and the installer gets a proper FileProvider URI.
 */
@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {

    private static final int MAX_REDIRECTS = 6;
    private static final long MAX_BYTES = 150L * 1024L * 1024L; // 150 MB safety guard
    private static final int BUFFER_SIZE = 16 * 1024;

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());

    private boolean needsInstallPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return !getContext().getPackageManager().canRequestPackageInstalls();
        }
        return false;
    }

    /** Returns { granted: boolean } telling JS whether "Install unknown apps" is already allowed. */
    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject result = new JSObject();
        result.put("granted", !needsInstallPermission());
        call.resolve(result);
    }

    /** Opens the Android screen where the user can allow AkiToolkit to install updates. */
    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                Intent intent = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getContext().getPackageName())
                );
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open install settings", "SETTINGS_FAILED", e);
        }
    }

    /** Downloads the APK, verifies it belongs to this app, then opens the system package installer. */
    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        final String url = call.getString("url", "");
        final String requestedName = call.getString("fileName", "akitoolkit-update.apk");
        final Activity activity = getActivity();

        if (activity == null) {
            call.reject("App activity is not available", "NO_ACTIVITY");
            return;
        }
        if (url == null || !url.startsWith("https://")) {
            call.reject("Update URL must use HTTPS", "INVALID_URL");
            return;
        }
        if (needsInstallPermission()) {
            call.reject("Install permission is required", "PERMISSION_REQUIRED");
            return;
        }

        final Context context = getContext().getApplicationContext();

        executor.execute(() -> {
            String errorCode = "DOWNLOAD_FAILED";
            File partFile = null;
            try {
                File dir = new File(context.getCacheDir(), "updates");
                if (!dir.exists() && !dir.mkdirs()) {
                    throw new Exception("Could not create updates folder");
                }
                File[] stale = dir.listFiles();
                if (stale != null) {
                    for (File old : stale) {
                        if (old.isFile()) {
                            //noinspection ResultOfMethodCallIgnored
                            old.delete();
                        }
                    }
                }

                String safeName = (requestedName == null ? "" : requestedName).replaceAll("[^A-Za-z0-9._-]", "_");
                if (safeName.isEmpty()) safeName = "akitoolkit-update";
                if (!safeName.endsWith(".apk")) safeName = safeName + ".apk";
                File apkFile = new File(dir, safeName);
                partFile = new File(dir, safeName + ".part");

                HttpURLConnection conn = openFollowingRedirects(url);
                try {
                    int status = conn.getResponseCode();
                    if (status != HttpURLConnection.HTTP_OK) {
                        throw new Exception("Server returned HTTP " + status);
                    }
                    long total = (long) conn.getContentLength();
                    if (total > MAX_BYTES) {
                        throw new Exception("Update file is too large");
                    }

                    long loaded = 0;
                    long lastEmit = 0;
                    byte[] buffer = new byte[BUFFER_SIZE];
                    try (InputStream in = new BufferedInputStream(conn.getInputStream());
                         OutputStream out = new FileOutputStream(partFile)) {
                        int read;
                        while ((read = in.read(buffer)) != -1) {
                            loaded += read;
                            if (loaded > MAX_BYTES) {
                                throw new Exception("Update file is too large");
                            }
                            out.write(buffer, 0, read);
                            long now = System.currentTimeMillis();
                            if (now - lastEmit >= 150 || (total > 0 && loaded >= total)) {
                                lastEmit = now;
                                emitProgress(loaded, total, percentOf(loaded, total));
                            }
                        }
                        out.flush();
                    }
                    emitProgress(loaded, total > 0 ? total : loaded, 100);
                } finally {
                    conn.disconnect();
                }

                if (!partFile.renameTo(apkFile)) {
                    throw new Exception("Could not save the update file");
                }
                partFile = null;

                // Never hand something arbitrary to the package installer: it must be an AkiToolkit APK.
                PackageManager pm = context.getPackageManager();
                PackageInfo archive = pm.getPackageArchiveInfo(apkFile.getAbsolutePath(), 0);
                if (archive == null || !context.getPackageName().equals(archive.packageName)) {
                    errorCode = "INVALID_APK";
                    //noinspection ResultOfMethodCallIgnored
                    apkFile.delete();
                    throw new Exception("Downloaded file is not a valid AkiToolkit update");
                }

                Uri apkUri = FileProvider.getUriForFile(
                        context,
                        context.getPackageName() + ".fileprovider",
                        apkFile
                );

                final String doneName = apkFile.getName();
                main.post(() -> {
                    try {
                        Intent install = new Intent(Intent.ACTION_VIEW);
                        install.setDataAndType(apkUri, "application/vnd.android.package-archive");
                        install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        activity.startActivity(install);
                        JSObject result = new JSObject();
                        result.put("launched", true);
                        result.put("fileName", doneName);
                        call.resolve(result);
                    } catch (Exception e) {
                        call.reject("Could not open the package installer", "INSTALL_FAILED", e);
                    }
                });
            } catch (Exception e) {
                if (partFile != null && partFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    partFile.delete();
                }
                final String message = e.getMessage() != null ? e.getMessage() : "Update download failed";
                final String code = errorCode;
                main.post(() -> call.reject(message, code, e));
            }
        });
    }

    private static int percentOf(long loaded, long total) {
        if (total <= 0) return 0;
        return (int) Math.max(0, Math.min(100, Math.round((loaded * 100.0) / total)));
    }

    private HttpURLConnection openFollowingRedirects(String startUrl) throws Exception {
        String current = startUrl;
        for (int i = 0; i <= MAX_REDIRECTS; i++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(current).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(20000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream, */*");
            conn.setRequestProperty("User-Agent", "AkiToolkit-Updater");
            int code = conn.getResponseCode();
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.isEmpty()) {
                    throw new Exception("Redirect without a target");
                }
                current = new URL(new URL(current), location).toString();
                if (!current.startsWith("https://")) {
                    throw new Exception("Refusing to download over an insecure connection");
                }
                continue;
            }
            return conn;
        }
        throw new Exception("Too many redirects");
    }

    private void emitProgress(long loaded, long total, int percent) {
        JSObject data = new JSObject();
        data.put("loaded", loaded);
        data.put("total", total);
        data.put("percent", Math.max(0, Math.min(100, percent)));
        main.post(() -> notifyListeners("downloadProgress", data));
    }
}
