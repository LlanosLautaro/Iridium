package ar.iridium.movil;

// Los avisos al celular (frente Android, AN-I3, D-360; `diseno-tecnico.md` › Los avisos). Un servicio de Android en
// primer plano: con la app cerrada sigue escuchando a la PC por la Wi-Fi de la casa (`EscuchaPc`) y, cuando algo cambia,
// le pide los avisos (`GET /api/avisos`) y muestra los nuevos (`Avisador`): una pregunta que frena, un paso del avance
// solo que terminó y un APK listo. Tocar uno abre la app en esa pregunta, ese proyecto o Apps. Mientras escucha, Android
// muestra su aviso fijo, chiquito, que dice si la PC responde. Lo prende y lo apaga la app (`AvisosPlugin`); vuelve solo
// al prender el celular y después de actualizar la app (`ArranqueAvisos`).

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.net.Network;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

public class AvisosService extends Service {

    static final String PREFS = "iridium-avisos";
    static final String ACCION_ABRIR = "ar.iridium.movil.AVISO";
    static final String EXTRA_ABRE = "abre";

    private static final int ID_FIJO = 1;
    private static final String CANAL_FIJO = "escuchando";
    private static final String CANAL_ESPERA = "te-espera";
    private static final String CANAL_AVANZO = "avanzo-solo";
    private static final String CANAL_APPS = "apps";
    /** Más avisos nuevos que estos de una vez se juntan en uno. */
    private static final int MAXIMO_DE_UNA_VEZ = 5;
    /** Cada cuánto se piden los avisos aunque no llegue ningún cambio (un APK nuevo no siempre avisa). */
    private static final long CADA_MS = 5 * 60_000;
    /** Varios cambios seguidos se piden una vez. */
    private static final long JUNTAR_MS = 3_000;

    private final EscuchaPc escucha = new EscuchaPc();
    private ScheduledExecutorService tareas;
    private ScheduledFuture<?> pendiente;
    private Thread hilo;
    private ConnectivityManager.NetworkCallback red;
    private String pc;

    /** Lo que se guardó al activarlos: si están prendidos y con quién hablar. */
    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** Prende (o vuelve a configurar) el servicio, si los avisos están activados. */
    static void arrancar(Context c) {
        if (!prefs(c).getBoolean("activos", false)) return;
        try {
            ContextCompat.startForegroundService(c, new Intent(c, AvisosService.class));
        } catch (Exception e) {
            // Android no deja arrancarlo ahora (la app en segundo plano): vuelve al abrir la app o al prender el celular.
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        crearCanales();
        tareas = Executors.newSingleThreadScheduledExecutor();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        ponerFijo(false);
        SharedPreferences p = prefs(this);
        List<String> direcciones = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(p.getString("direcciones", "[]"));
            for (int i = 0; i < a.length(); i++) direcciones.add(a.getString(i));
        } catch (Exception e) {
            // Sin direcciones no hay con quién hablar.
        }
        String clave = p.getString("clave", "");
        String huella = p.getString("certificado", "");
        pc = p.getString("pc", null);
        if (!p.getBoolean("activos", false) || direcciones.isEmpty() || clave.isEmpty() || !Certificados.esHuella(huella)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        escucha.configurar(direcciones, clave, huella);
        if (hilo == null) {
            hilo = new Thread(() -> escucha.correr(oyente), "iridium-avisos");
            hilo.setDaemon(true);
            hilo.start();
            tareas.scheduleWithFixedDelay(this::pedirAvisos, CADA_MS, CADA_MS, TimeUnit.MILLISECONDS);
            escucharRed();
        }
        return START_STICKY;
    }

    private final EscuchaPc.Oyente oyente = new EscuchaPc.Oyente() {
        @Override
        public void conectada(String direccion) {
            ponerFijo(true);
        }

        @Override
        public void cambio() {
            synchronized (AvisosService.this) {
                if (pendiente != null && !pendiente.isDone()) return;
                pendiente = tareas.schedule(AvisosService.this::pedirAvisos, JUNTAR_MS, TimeUnit.MILLISECONDS);
            }
        }

        @Override
        public void sinPc() {
            ponerFijo(false);
        }

        @Override
        public void noEmparejado() {
            apagarPorQuitado();
        }
    };

    /** Pide los avisos a la PC y muestra los nuevos. */
    private void pedirAvisos() {
        try {
            String cuerpo = escucha.pedir("/api/avisos?app=" + versionInstalada());
            JSONArray lista = new JSONObject(cuerpo).getJSONArray("avisos");
            List<String> ids = new ArrayList<>();
            Map<String, JSONObject> porId = new HashMap<>();
            for (int i = 0; i < lista.length(); i++) {
                JSONObject a = lista.getJSONObject(i);
                String id = a.optString("id", "");
                if (id.isEmpty()) continue;
                ids.add(id);
                porId.put(id, a);
            }
            SharedPreferences p = prefs(this);
            Avisador avisador;
            List<String> nuevos;
            synchronized (AvisosService.class) {
                avisador = new Avisador(p.getString("vistos", null));
                nuevos = avisador.nuevos(ids, System.currentTimeMillis());
                p.edit().putString("vistos", avisador.guardar()).apply();
            }
            mostrar(nuevos, porId);
        } catch (EscuchaPc.NoEmparejado e) {
            apagarPorQuitado();
        } catch (Exception e) {
            // La PC no respondió o contestó algo raro: se vuelve a pedir con el próximo cambio.
        }
    }

    private void mostrar(List<String> nuevos, Map<String, JSONObject> porId) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null || nuevos.isEmpty()) return;
        int muestra = nuevos.size() > MAXIMO_DE_UNA_VEZ ? MAXIMO_DE_UNA_VEZ - 1 : nuevos.size();
        for (int i = 0; i < muestra; i++) {
            String id = nuevos.get(i);
            JSONObject a = porId.get(id);
            if (a == null) continue;
            String tipo = a.optString("tipo");
            String canal = "pregunta".equals(tipo) ? CANAL_ESPERA : "paso".equals(tipo) ? CANAL_AVANZO : CANAL_APPS;
            JSONObject abre = a.optJSONObject("abre");
            Notification n = new NotificationCompat.Builder(this, canal)
                .setSmallIcon(R.drawable.ic_aviso)
                .setContentTitle(a.optString("titulo"))
                .setContentText(a.optString("texto"))
                .setStyle(new NotificationCompat.BigTextStyle().bigText(a.optString("texto")))
                .setContentIntent(alTocar(id, abre == null ? "{\"tipo\":\"proyectos\"}" : abre.toString()))
                .setAutoCancel(true)
                .setCategory("pregunta".equals(tipo) ? NotificationCompat.CATEGORY_REMINDER : NotificationCompat.CATEGORY_STATUS)
                .setPriority("pregunta".equals(tipo) ? NotificationCompat.PRIORITY_HIGH : NotificationCompat.PRIORITY_DEFAULT)
                .build();
            nm.notify(id, 2, n);
        }
        int resto = nuevos.size() - muestra;
        if (resto > 0) {
            Notification n = new NotificationCompat.Builder(this, CANAL_ESPERA)
                .setSmallIcon(R.drawable.ic_aviso)
                .setContentTitle("Iridium")
                .setContentText(resto + " avisos más: ábrela para verlos")
                .setContentIntent(alTocar("resto", "{\"tipo\":\"proyectos\"}"))
                .setAutoCancel(true)
                .build();
            nm.notify("resto", 2, n);
        }
    }

    /** Lo que abre la app al tocar un aviso: `abre` (JSON) viaja a la página por `AvisosPlugin`. */
    private PendingIntent alTocar(String id, String abre) {
        Intent i = new Intent(this, MainActivity.class)
            .setAction(ACCION_ABRIR)
            .putExtra(EXTRA_ABRE, abre)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(this, id.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** El aviso fijo de Android mientras escucha: si la PC responde o no. */
    private void ponerFijo(boolean conectada) {
        Intent abrir = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        String texto = conectada
            ? (pc != null && !pc.isEmpty() ? "Escuchando a " + pc + ". Te aviso cuando algo te espere." : "Escuchando a tu PC. Te aviso cuando algo te espere.")
            : "Tu PC no responde: vuelvo a probar sola. Los avisos llegan en la Wi-Fi de tu casa.";
        Notification n = new NotificationCompat.Builder(this, CANAL_FIJO)
            .setSmallIcon(R.drawable.ic_aviso)
            .setContentTitle("Avisos de Iridium")
            .setContentText(texto)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(texto))
            .setOngoing(true)
            .setShowWhen(false)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setContentIntent(PendingIntent.getActivity(this, 0, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .build();
        int tipo = Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0;
        ServiceCompat.startForeground(this, ID_FIJO, n, tipo);
    }

    private void crearCanales() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        NotificationChannel fijo = new NotificationChannel(CANAL_FIJO, "Escuchando a tu PC", NotificationManager.IMPORTANCE_MIN);
        fijo.setDescription("El aviso fijo mientras Iridium escucha a tu PC. Puedes ocultarlo: los avisos siguen llegando.");
        fijo.setShowBadge(false);
        NotificationChannel espera = new NotificationChannel(CANAL_ESPERA, "Te espera", NotificationManager.IMPORTANCE_HIGH);
        espera.setDescription("Una pregunta que frena un proyecto.");
        NotificationChannel avanzo = new NotificationChannel(CANAL_AVANZO, "Avanzó solo", NotificationManager.IMPORTANCE_DEFAULT);
        avanzo.setDescription("Un paso del avance solo que terminó o se cortó.");
        NotificationChannel apps = new NotificationChannel(CANAL_APPS, "Apps listas", NotificationManager.IMPORTANCE_DEFAULT);
        apps.setDescription("Un APK nuevo de tus proyectos, o una versión nueva de Iridium.");
        nm.createNotificationChannel(fijo);
        nm.createNotificationChannel(espera);
        nm.createNotificationChannel(avanzo);
        nm.createNotificationChannel(apps);
    }

    /** Al volver la red (otra vez en la Wi-Fi de casa), se prueba enseguida en vez de esperar. */
    private void escucharRed() {
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        if (cm == null) return;
        red = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) {
                escucha.despertar();
            }
        };
        try {
            cm.registerDefaultNetworkCallback(red);
        } catch (Exception e) {
            red = null;
        }
    }

    private long versionInstalada() {
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    /** La PC quitó este celular: los avisos se apagan (al abrir la app, vuelve a Emparejar). */
    private void apagarPorQuitado() {
        prefs(this).edit().putBoolean("activos", false).remove("vistos").apply();
        escucha.detener();
        stopSelf();
    }

    @Override
    public void onDestroy() {
        escucha.detener();
        if (tareas != null) tareas.shutdownNow();
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        if (cm != null && red != null) {
            try {
                cm.unregisterNetworkCallback(red);
            } catch (Exception e) {
                // Ya no estaba.
            }
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
