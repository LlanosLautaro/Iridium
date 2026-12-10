package ar.iridium.movil;

// La app se pone al día desde la PC (frente Android, AN-I4; `diseno-tecnico.md` › La app se pone al día). La PC tiene
// el APK nuevo; este complemento lo baja por la Wi-Fi de la casa con la clave del celular, compara su tamaño y su huella
// con lo que dijo la PC y abre el instalador de Android, el mismo de cualquier APK: «¿Quieres actualizar esta app?».
// Android solo lo acepta si está firmado con la misma firma que la instalada. La primera vez Android pide permitir que
// Iridium instale apps: se abre esa pantalla de Ajustes y, al volver, se toca Instalar de nuevo.
//
// Lo mismo sirve para las apps de tus proyectos (Apps, T-236): cada una se baja con su propio nombre de archivo
// (`archivo`), `instalada` dice qué versión hay en el celular (por su id de Android) y `abrir` la abre. Android deja ver
// las apps que se abren desde el inicio (`<queries>` del manifiesto), sin pedir ver todas.

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import java.security.MessageDigest;

@CapacitorPlugin(name = "Actualizar")
public class ActualizarPlugin extends Plugin {

    private static final String NOMBRE = "Iridium-nueva.apk";
    /** El nombre con que se guarda una app bajada: el de la app misma o uno corto de letras, números y guiones. */
    private static final java.util.regex.Pattern NOMBRE_VALIDO = java.util.regex.Pattern.compile("^[a-z0-9-]{1,40}\\.apk$");

    /** El archivo de `call` (`archivo`), o el de la app misma; null si el nombre no vale. */
    private String nombreDe(PluginCall call) {
        String n = call.getString("archivo");
        if (n == null) return NOMBRE;
        return NOMBRE_VALIDO.matcher(n).matches() ? n : null;
    }

    private File carpeta() {
        File c = new File(getContext().getCacheDir(), "actualizacion");
        if (!c.exists()) c.mkdirs();
        return c;
    }

    /** La versión instalada: el número de Android (`versionCode`) y la versión a la vista. */
    @PluginMethod
    public void version(PluginCall call) {
        try {
            PackageInfo info = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            long codigo = Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
            JSObject r = new JSObject();
            r.put("codigo", codigo);
            r.put("version", info.versionName);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("No se pudo leer la versión", e);
        }
    }

    /**
     * Baja el APK de `url` con la clave y lo deja listo para instalar si su tamaño y su huella son los que dijo la PC.
     * Avisa el avance con el evento `progreso` ({ bajado, total }).
     */
    @PluginMethod
    public void descargar(PluginCall call) {
        String url = call.getString("url");
        String clave = call.getString("clave");
        String sha256 = call.getString("sha256");
        // El tamaño llega como Integer si cabe en uno (un APK de 37 MB) y `getLong` solo acepta Long: se lee como número
        // (Q-440: con `getLong` la 0.3.0 a 0.6.0 no pudieron bajar ninguna versión).
        Object crudo = call.getData().opt("bytes");
        Long bytes = crudo instanceof Number ? Long.valueOf(((Number) crudo).longValue()) : null;
        // La huella del certificado de la PC (T-208): por HTTPS, solo se baja de ella.
        String certificado = call.getString("certificado");
        if (url == null || clave == null || sha256 == null || bytes == null) {
            call.reject("Faltan datos para bajarla", "datos");
            return;
        }
        if (url.startsWith("https:") && !Certificados.esHuella(certificado)) {
            call.reject("Faltan datos para bajarla", "datos");
            return;
        }
        String nombre = nombreDe(call);
        if (nombre == null) {
            call.reject("Faltan datos para bajarla", "datos");
            return;
        }
        new Thread(() -> {
            File destino = new File(carpeta(), nombre);
            File parcial = new File(carpeta(), nombre + ".parcial");
            HttpURLConnection con = null;
            try {
                con = (HttpURLConnection) new URL(url).openConnection();
                if (con instanceof HttpsURLConnection) {
                    HttpsURLConnection cifrada = (HttpsURLConnection) con;
                    cifrada.setSSLSocketFactory(Certificados.fabricaFijada(certificado));
                    cifrada.setHostnameVerifier(Certificados.CUALQUIER_NOMBRE);
                }
                con.setConnectTimeout(5000);
                con.setReadTimeout(30000);
                con.setRequestProperty("Authorization", "Bearer " + clave);
                int estado = con.getResponseCode();
                if (estado == 401) {
                    call.reject("No emparejado", "no-emparejado");
                    return;
                }
                if (estado != 200) {
                    call.reject("La PC contestó " + estado, "pc");
                    return;
                }
                MessageDigest huella = MessageDigest.getInstance("SHA-256");
                long bajado = 0;
                long ultimoAviso = 0;
                try (InputStream entra = con.getInputStream(); FileOutputStream sale = new FileOutputStream(parcial)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = entra.read(buf)) != -1) {
                        sale.write(buf, 0, n);
                        huella.update(buf, 0, n);
                        bajado += n;
                        if (bajado > bytes) break;
                        if (bajado - ultimoAviso >= 256 * 1024 || bajado == bytes) {
                            ultimoAviso = bajado;
                            JSObject p = new JSObject();
                            p.put("bajado", bajado);
                            p.put("total", bytes);
                            notifyListeners("progreso", p);
                        }
                    }
                }
                StringBuilder hex = new StringBuilder();
                for (byte b : huella.digest()) hex.append(String.format("%02x", b));
                if (bajado != bytes || !hex.toString().equals(sha256)) {
                    parcial.delete();
                    call.reject("El archivo llegó distinto de lo que dijo la PC", "distinto");
                    return;
                }
                destino.delete();
                if (!parcial.renameTo(destino)) {
                    call.reject("No se pudo guardar", "guardar");
                    return;
                }
                call.resolve();
            } catch (Exception e) {
                parcial.delete();
                call.reject("Se cortó la descarga", "sin-pc", e);
            } finally {
                if (con != null) con.disconnect();
            }
        }).start();
    }

    /**
     * Abre el instalador de Android con el APK bajado. Si Iridium todavía no puede instalar apps, abre esa pantalla de
     * Ajustes y contesta `permiso`; si no hay nada bajado, `sin-archivo`; si abrió el instalador, `abierto`.
     */
    @PluginMethod
    public void instalar(PluginCall call) {
        JSObject r = new JSObject();
        String nombre = nombreDe(call);
        File apk = nombre == null ? null : new File(carpeta(), nombre);
        if (apk == null || !apk.exists()) {
            r.put("tipo", "sin-archivo");
            call.resolve(r);
            return;
        }
        if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
            Intent ajustes = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName()));
            ajustes.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(ajustes);
            r.put("tipo", "permiso");
            call.resolve(r);
            return;
        }
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
        Intent instalar = new Intent(Intent.ACTION_VIEW);
        instalar.setDataAndType(uri, "application/vnd.android.package-archive");
        instalar.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(instalar);
        r.put("tipo", "abierto");
        call.resolve(r);
    }

    /** Borra lo bajado (al abrir la app ya actualizada, o si se descarta); con `archivo`, el de esa app. */
    @PluginMethod
    public void limpiar(PluginCall call) {
        String nombre = nombreDe(call);
        if (nombre != null) {
            new File(carpeta(), nombre).delete();
            new File(carpeta(), nombre + ".parcial").delete();
        }
        call.resolve();
    }

    /** La versión instalada de otra app por su id de Android (`paquete`); `version` y `codigo` null si no está. */
    @PluginMethod
    public void instalada(PluginCall call) {
        String paquete = call.getString("paquete");
        JSObject r = new JSObject();
        if (paquete == null || paquete.isEmpty()) {
            call.reject("Falta el paquete", "datos");
            return;
        }
        try {
            PackageInfo info = getContext().getPackageManager().getPackageInfo(paquete, 0);
            long codigo = Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
            r.put("codigo", codigo);
            r.put("version", info.versionName);
        } catch (PackageManager.NameNotFoundException e) {
            r.put("codigo", JSObject.NULL);
            r.put("version", JSObject.NULL);
        }
        call.resolve(r);
    }

    /** Abre otra app instalada por su id de Android; `abierta` false si no está o no se abre desde el inicio. */
    @PluginMethod
    public void abrir(PluginCall call) {
        String paquete = call.getString("paquete");
        JSObject r = new JSObject();
        Intent abrir = paquete == null ? null : getContext().getPackageManager().getLaunchIntentForPackage(paquete);
        if (abrir == null) {
            r.put("abierta", false);
            call.resolve(r);
            return;
        }
        abrir.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(abrir);
        r.put("abierta", true);
        call.resolve(r);
    }
}
