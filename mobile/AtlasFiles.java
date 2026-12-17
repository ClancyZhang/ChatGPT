package io.github.clancyzhang.staratlas;

import android.app.Activity;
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

@CapacitorPlugin(name = "AtlasFiles")
public class AtlasFiles extends Plugin {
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
