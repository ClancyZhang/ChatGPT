package io.github.clancyzhang.staratlas;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.os.Build;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;
import org.json.JSONObject;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.util.concurrent.atomic.AtomicReference;

@CapacitorPlugin(name = "AtlasFiles", permissions = @Permission(alias = "alerts", strings = {"android.permission.POST_NOTIFICATIONS"}))
public class AtlasFiles extends Plugin {
    private static final String CHANNEL = "observations";
    private static final int FLAGS = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;

    public static class Reminder extends BroadcastReceiver {
        @Override public void onReceive(Context ctx, Intent event) {
            NotificationManager nm = ctx.getSystemService(NotificationManager.class);
            if (!nm.areNotificationsEnabled()) return;
            String title = event.getStringExtra("title");
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ?
                    new Notification.Builder(ctx, CHANNEL) : new Notification.Builder(ctx);
            b.setSmallIcon(ctx.getApplicationInfo().icon).setContentTitle("星野 · Star Atlas")
                    .setContentText(title).setStyle(new Notification.BigTextStyle().bigText(title))
                    .setAutoCancel(true).setContentIntent(PendingIntent.getActivity(ctx, 0,
                            new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), FLAGS));
            try { nm.notify(event.getIntExtra("key", 0), b.build()); }
            catch (SecurityException ignored) { /* permission revoked */ }
        }
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        JSONArray rows = call.getArray("rows");
        if (rows == null || rows.length() > 400) { call.reject("Invalid list"); return; }
        if (rows.length() > 0 && Build.VERSION.SDK_INT >= 33 && getPermissionState("alerts") != PermissionState.GRANTED) {
            requestPermissionForAlias("alerts", call, "setAlerts");
        } else setAlerts(call);
    }

    @PermissionCallback
    private synchronized void setAlerts(PluginCall call) {
        Context ctx = getContext();
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        AlarmManager alarm = ctx.getSystemService(AlarmManager.class);
        JSONArray rows = call.getArray("rows");
        try {
            if (rows.length() > 0) {
                if (!nm.areNotificationsEnabled()) { call.reject("Notifications disabled"); return; }
                if (Build.VERSION.SDK_INT >= 26) {
                    nm.createNotificationChannel(new NotificationChannel(CHANNEL, "天象 · Sky events", NotificationManager.IMPORTANCE_DEFAULT));
                    if (nm.getNotificationChannel(CHANNEL).getImportance() == NotificationManager.IMPORTANCE_NONE) {
                        call.reject("Channel disabled"); return;
                    }
                }
                for (int i = 0; i < rows.length(); i++) {
                    JSONObject row = rows.getJSONObject(i);
                    if (row.getLong("time") <= System.currentTimeMillis() || row.getString("title").length() > 256)
                        throw new IllegalArgumentException();
                }
            }
            android.content.SharedPreferences prefs = ctx.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE);
            int count = Math.max(rows.length(), prefs.getInt("count", 0));
            prefs.edit().putInt("count", count).apply();
            for (int i = 0; i < count; i++) {
                Intent event = new Intent(ctx, Reminder.class).putExtra("key", i);
                if (i < rows.length()) event.putExtra("title", rows.getJSONObject(i).getString("title"));
                PendingIntent pi = PendingIntent.getBroadcast(ctx, i, event, FLAGS);
                alarm.cancel(pi);
                if (i < rows.length()) alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, rows.getJSONObject(i).getLong("time"), pi);
            }
            prefs.edit().putInt("count", rows.length()).apply();
            call.resolve();
        } catch (Exception e) { call.reject("Alert scheduling failed"); }
    }

    // No storage permission. Write only to a location chosen in the system picker.
    private final AtomicReference<byte[]> pending = new AtomicReference<>();

    @PluginMethod
    public void save(PluginCall call) {
        String name = call.getString("name", "");
        String data = call.getString("data", "");
        call.getData().remove("data"); // Keep large payloads out of saved activity state.
        if (!name.matches("[a-zA-Z0-9-]{1,90}\\.(pdf|atlas|ics|png|txt)") ||
                data.length() == 0 || data.length() > 64 * 1024 * 1024) {
            call.reject("Invalid export");
            return;
        }
        byte[] bytes;
        try {
            bytes = Base64.decode(data, Base64.DEFAULT);
        } catch (IllegalArgumentException ex) {
            call.reject("Invalid data");
            return;
        }
        if (!pending.compareAndSet(null, bytes)) {
            call.reject("Export in progress");
            return;
        }
        String mime = name.endsWith(".png") ? "image/png" : name.endsWith(".txt") ? "text/plain" : name.endsWith(".pdf") ? "application/pdf" :
            name.endsWith(".ics") ? "text/calendar" : "application/octet-stream";
        Intent pick = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(mime)
            .putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(call, pick, "onSave");
        } catch (RuntimeException ex) {
            pending.set(null);
            call.reject("File picker unavailable");
        }
    }

    @ActivityCallback
    private void onSave(PluginCall call, ActivityResult result) {
        byte[] bytes = pending.getAndSet(null);
        if (call == null) return;
        Uri target = result.getData() == null ? null : result.getData().getData();
        if (bytes == null || result.getResultCode() != Activity.RESULT_OK ||
                target == null || !"content".equals(target.getScheme())) {
            call.reject("Export cancelled");
            return;
        }
        execute(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(target, "wt")) {
                if (out == null) throw new java.io.IOException();
                out.write(bytes);
            } catch (Exception ex) {
                call.reject("Could not write export");
                return;
            }
            call.resolve();
        });
    }
}
