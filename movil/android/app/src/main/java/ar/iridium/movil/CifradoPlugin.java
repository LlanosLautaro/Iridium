package ar.iridium.movil;

// Cifrar lo que viaja por la Wi-Fi (frente Android, T-208): la página le dice al lado nativo en qué certificado confiar
// (la huella de la PC emparejada) y, la primera vez sin QR, le pide la huella que presenta la PC. Quien hace cumplir la
// huella es `ClienteWeb` (los pedidos de la página) y `ActualizarPlugin` (la versión nueva).

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

@CapacitorPlugin(name = "Cifrado")
public class CifradoPlugin extends Plugin {

    /** Las huellas en las que se confía desde ahora (reemplaza las anteriores). */
    @PluginMethod
    public void confiar(PluginCall call) {
        JSArray lista = call.getArray("huellas");
        List<String> huellas = new ArrayList<>();
        try {
            if (lista != null) for (Object h : lista.toList()) if (h instanceof String) huellas.add((String) h);
        } catch (Exception e) {
            call.reject("Huellas mal formadas", "datos", e);
            return;
        }
        Certificados.confiar(huellas);
        call.resolve();
    }

    /** La huella del certificado que presenta `ip:puerto` ({ huella } o { huella: null } si no contesta cifrado). */
    @PluginMethod
    public void huellaDe(PluginCall call) {
        String direccion = call.getString("direccion");
        int i = direccion == null ? -1 : direccion.lastIndexOf(':');
        if (i <= 0) {
            call.reject("Dirección mal formada", "datos");
            return;
        }
        String host = direccion.substring(0, i);
        int puerto;
        try {
            puerto = Integer.parseInt(direccion.substring(i + 1));
        } catch (NumberFormatException e) {
            call.reject("Dirección mal formada", "datos");
            return;
        }
        int espera = call.getInt("esperaMs", 5000);
        new Thread(() -> {
            JSObject r = new JSObject();
            r.put("huella", Certificados.huellaDe(host, puerto, espera));
            call.resolve(r);
        }).start();
    }
}
