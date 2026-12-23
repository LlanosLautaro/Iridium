package ar.iridium.movil;

// Compartir con Iridium desde otra app (frente Android, AN-I17, T-9): Android abre Iridium con un texto, un enlace o
// fotos, y la página abre Anotar con eso puesto. Acá se lee lo que mandó la otra app y se avisa con el evento
// `recibido`, que espera si la página todavía no escucha. Las fotos se copian de a una cuando la página las pide
// (`leer`), a la memoria temporal de la app, y se borran apenas las leyó (`soltar`).
// Lo que llega es de afuera: solo se leen fotos que la otra app presta (`content://`), nunca un archivo por su ruta ni
// lo que guarda Iridium, y con tope de tamaño.

import android.content.ContentResolver;
import android.content.Intent;
import android.net.Uri;
import android.os.Parcelable;
import android.widget.Toast;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@CapacitorPlugin(name = "Compartir")
public class CompartirPlugin extends Plugin {

    /** Las que van en una idea (`MAXIMO_FOTOS`): las de más se cuentan, no se leen. */
    private static final int MAXIMO_FOTOS = 5;
    private static final long MAXIMO_BYTES = 60L * 1024 * 1024;
    /** Lo que entra en una idea; la página dice que se cortó. */
    private static final int MAXIMO_TEXTO = 40_000;

    private static CompartirPlugin activo;
    /** Lo compartido antes de que existiera el complemento. */
    private static Intent pendiente;

    /** Las fotos de lo compartido que la página todavía no leyó. */
    private final Map<String, Uri> fotos = new ConcurrentHashMap<>();

    @Override
    public void load() {
        activo = this;
        // Lo que quedó de una vez anterior (la app se cerró en el medio) sobra.
        File[] viejas = carpeta().listFiles();
        if (viejas != null) for (File f : viejas) f.delete();
        if (pendiente != null) {
            Intent i = pendiente;
            pendiente = null;
            emitir(i);
        }
    }

    /** Lo que trajo `MainActivity`; lo que no es algo compartido se deja pasar. */
    static void recibir(Intent intent) {
        if (intent == null) return;
        String accion = intent.getAction();
        if (!Intent.ACTION_SEND.equals(accion) && !Intent.ACTION_SEND_MULTIPLE.equals(accion)) return;
        // Abierta de nuevo desde las recientes, Android repite el pedido con el que se abrió: ya se atendió.
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        Intent copia = new Intent(intent);
        intent.setAction(null);
        if (activo != null) activo.emitir(copia);
        else pendiente = copia;
    }

    private void emitir(Intent intent) {
        JSObject r = new JSObject();
        try {
            r.put("texto", cortar(intent.getCharSequenceExtra(Intent.EXTRA_TEXT)));
            r.put("asunto", cortar(intent.getCharSequenceExtra(Intent.EXTRA_SUBJECT)));
            JSArray claves = new JSArray();
            int demas = 0;
            for (Uri u : adjuntos(intent)) {
                if (claves.length() >= MAXIMO_FOTOS) {
                    demas++;
                    continue;
                }
                String clave = UUID.randomUUID().toString();
                fotos.put(clave, u);
                claves.put(clave);
            }
            r.put("fotos", claves);
            r.put("demas", demas);
        } catch (RuntimeException e) {
            // Un pedido mal armado por la otra app: se abre Anotar vacío, que lo dice.
            r = new JSObject();
        }
        notifyListeners("recibido", r, true);
    }

    private static String cortar(CharSequence t) {
        if (t == null) return "";
        return t.length() > MAXIMO_TEXTO ? t.subSequence(0, MAXIMO_TEXTO).toString() : t.toString();
    }

    @SuppressWarnings("deprecation")
    private static List<Uri> adjuntos(Intent intent) {
        List<Uri> r = new ArrayList<>();
        if (Intent.ACTION_SEND_MULTIPLE.equals(intent.getAction())) {
            List<Parcelable> varias = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (varias != null) for (Parcelable p : varias) if (p instanceof Uri) r.add((Uri) p);
        } else {
            Parcelable una = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (una instanceof Uri) r.add((Uri) una);
        }
        return r;
    }

    private File carpeta() {
        return new File(getContext().getCacheDir(), "compartido");
    }

    /** Copia una foto para la página: { clave } → { ruta, mime }. Rechaza la que no se puede leer. */
    @PluginMethod
    public void leer(PluginCall call) {
        String clave = call.getString("clave", "");
        Uri u = fotos.remove(clave);
        if (u == null) {
            call.reject("Esa foto ya no está", "no-esta");
            return;
        }
        // Aparte: una foto que la otra app baja de internet puede tardar.
        new Thread(() -> copiar(call, clave, u)).start();
    }

    private void copiar(PluginCall call, String clave, Uri u) {
        File destino = new File(carpeta(), clave);
        try {
            String propia = getContext().getPackageName();
            String quien = u.getAuthority();
            if (!ContentResolver.SCHEME_CONTENT.equals(u.getScheme()) || quien == null || quien.contains(propia)) {
                call.reject("Eso no es una foto prestada por otra app", "no-se-puede");
                return;
            }
            ContentResolver r = getContext().getContentResolver();
            String mime = r.getType(u);
            if (mime == null || !mime.startsWith("image/")) {
                call.reject("Eso no es una foto", "no-es-foto");
                return;
            }
            carpeta().mkdirs();
            long total = 0;
            try (InputStream de = r.openInputStream(u); OutputStream a = new FileOutputStream(destino)) {
                if (de == null) throw new java.io.IOException("sin contenido");
                byte[] parte = new byte[64 * 1024];
                for (int n; (n = de.read(parte)) > 0; ) {
                    total += n;
                    if (total > MAXIMO_BYTES) throw new java.io.IOException("muy grande");
                    a.write(parte, 0, n);
                }
            }
            JSObject o = new JSObject();
            o.put("ruta", destino.getAbsolutePath());
            o.put("mime", mime);
            call.resolve(o);
        } catch (Exception e) {
            destino.delete();
            call.reject("No se pudo leer la foto", "no-se-puede", e);
        }
    }

    /** Dice en un cartel de Android que quedó anotado: { texto }. Se ve también si ya volviste a la otra app. */
    @PluginMethod
    public void avisar(PluginCall call) {
        String texto = call.getString("texto", "");
        getActivity().runOnUiThread(() -> Toast.makeText(getContext(), texto, Toast.LENGTH_LONG).show());
        call.resolve();
    }

    /** La página ya la leyó: { clave }. */
    @PluginMethod
    public void soltar(PluginCall call) {
        String clave = call.getString("clave", "");
        // Solo las que se copiaron acá: una clave es un identificador, nunca una ruta.
        if (clave.matches("[0-9a-f-]{36}")) new File(carpeta(), clave).delete();
        call.resolve();
    }
}
