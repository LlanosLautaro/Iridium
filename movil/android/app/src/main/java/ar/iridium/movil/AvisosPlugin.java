package ar.iridium.movil;

// Los avisos al celular (frente Android, AN-I3, D-360): la página los activa y los apaga, y le dice al servicio con quién
// hablar (`AvisosService`). Activar pide el permiso de avisos de Android 13 en adelante y después que Android no frene
// a Iridium para ahorrar batería (si no, con la pantalla apagada deja de escuchar). Tocar un aviso abre la app: lo que
// abre llega a la página con el evento `abrir`, que espera si la página todavía no escucha.

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "Avisos",
    permissions = { @Permission(alias = "avisos", strings = { Manifest.permission.POST_NOTIFICATIONS }) }
)
public class AvisosPlugin extends Plugin {

    private static AvisosPlugin activo;
    /** Lo que abrió un aviso antes de que existiera el complemento. */
    private static String pendiente;

    @Override
    public void load() {
        activo = this;
        if (pendiente != null) {
            emitir(pendiente);
            pendiente = null;
        }
    }

    /** Un aviso tocado (`MainActivity`): lo que abre va a la página. */
    static void recibir(Intent intent) {
        if (intent == null || !AvisosService.ACCION_ABRIR.equals(intent.getAction())) return;
        String abre = intent.getStringExtra(AvisosService.EXTRA_ABRE);
        intent.setAction(null);
        if (abre == null) return;
        if (activo != null) activo.emitir(abre);
        else pendiente = abre;
    }

    private void emitir(String abre) {
        try {
            notifyListeners("abrir", new JSObject(abre), true);
        } catch (Exception e) {
            // Un aviso mal formado no abre nada.
        }
    }

    private boolean permitidos() {
        return NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
    }

    private boolean sinAhorro() {
        PowerManager pm = getContext().getSystemService(PowerManager.class);
        return pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName());
    }

    private JSObject estadoAhora() {
        JSObject r = new JSObject();
        r.put("activos", AvisosService.prefs(getContext()).getBoolean("activos", false));
        r.put("permiso", permitidos());
        r.put("sinAhorro", sinAhorro());
        return r;
    }

    /** { activos, permiso, sinAhorro }. */
    @PluginMethod
    public void estado(PluginCall call) {
        call.resolve(estadoAhora());
    }

    /** Guarda con quién hablar: { direcciones, clave, certificado, pc }. false si falta algo. */
    private boolean guardar(PluginCall call) {
        JSArray direcciones = call.getArray("direcciones");
        String clave = call.getString("clave");
        String certificado = call.getString("certificado");
        if (direcciones == null || direcciones.length() == 0 || clave == null || !Certificados.esHuella(certificado)) return false;
        AvisosService.prefs(getContext())
            .edit()
            .putString("direcciones", direcciones.toString())
            .putString("clave", clave)
            .putString("certificado", certificado)
            .putString("pc", call.getString("pc"))
            .apply();
        return true;
    }

    /** Activa los avisos: el permiso, que Android no la frene por batería y el servicio. */
    @PluginMethod
    public void activar(PluginCall call) {
        if (!guardar(call)) {
            call.reject("Falta con quién hablar", "datos");
            return;
        }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("avisos") != PermissionState.GRANTED) {
            requestPermissionForAlias("avisos", call, "trasPermiso");
            return;
        }
        prender(call);
    }

    @PermissionCallback
    private void trasPermiso(PluginCall call) {
        if (getPermissionState("avisos") != PermissionState.GRANTED) {
            call.resolve(estadoAhora());
            return;
        }
        prender(call);
    }

    private void prender(PluginCall call) {
        Context c = getContext();
        AvisosService.prefs(c).edit().putBoolean("activos", true).remove("vistos").apply();
        AvisosService.arrancar(c);
        if (!sinAhorro()) {
            try {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + c.getPackageName()));
                getActivity().startActivity(i);
            } catch (Exception e) {
                // Sin ese diálogo, los avisos llegan igual con la pantalla prendida.
            }
        }
        call.resolve(estadoAhora());
    }

    /** Pone al día con quién hablar (otra dirección de la PC) y, si están activados, prende el servicio. */
    @PluginMethod
    public void configurar(PluginCall call) {
        if (!guardar(call)) {
            call.reject("Falta con quién hablar", "datos");
            return;
        }
        if (permitidos()) AvisosService.arrancar(getContext());
        call.resolve(estadoAhora());
    }

    @PluginMethod
    public void desactivar(PluginCall call) {
        Context c = getContext();
        AvisosService.prefs(c).edit().putBoolean("activos", false).remove("vistos").apply();
        c.stopService(new Intent(c, AvisosService.class));
        call.resolve(estadoAhora());
    }

    /** Abre los ajustes de avisos de Iridium en Android (si se negó el permiso). */
    @PluginMethod
    public void abrirAjustes(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudo abrir", e);
        }
    }
}
