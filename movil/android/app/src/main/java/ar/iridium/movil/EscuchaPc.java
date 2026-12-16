package ar.iridium.movil;

// Los avisos al celular (frente Android, AN-I3, D-360): escuchar a la PC desde el servicio de Android, con la app
// cerrada. Abre `GET /api/eventos` (la misma escucha de la app abierta), cifrado y solo con la PC de la huella
// emparejada (T-208), y avisa cada cambio; si se corta, prueba cada dirección conocida y espera cada vez un poco más
// (hasta cinco minutos), salvo que alguien la despierte (volvió la Wi-Fi). Si la PC dice que la clave no vale (quitaron
// el celular en Ajustes › Celular), deja de escuchar. Sin nada de Android, para probarlo en la PC contra el servidor
// real (`tests/avisos-celular.test.ts`).

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import javax.net.ssl.HttpsURLConnection;

public final class EscuchaPc {

    /** Lo que pasa con la escucha. Se llama desde el hilo de `correr`. */
    public interface Oyente {
        /** Abrió la escucha con la PC en `direccion`. */
        void conectada(String direccion);
        /** Algo cambió en la PC (y también apenas se conecta: lo del medio se perdió). */
        void cambio();
        /** Ninguna dirección contesta: espera y vuelve a probar. */
        void sinPc();
        /** La PC ya no reconoce la clave: la escucha termina. */
        void noEmparejado();
    }

    /** Lo que espera entre una vuelta sin la PC y la siguiente, y el máximo. */
    static final long[] ESPERAS_MS = { 15_000, 30_000, 60_000, 120_000, 300_000 };
    /** La PC manda un latido cada 25 s: sin nada en este tiempo, la conexión está muerta. */
    static final int LECTURA_MS = 70_000;
    static final int CONEXION_MS = 5_000;

    /** La clave no vale: se cortó. */
    public static final class NoEmparejado extends IOException {
        NoEmparejado() {
            super("no emparejado");
        }
    }

    private volatile List<String> direcciones = Collections.emptyList();
    private volatile String clave = "";
    private volatile String huella = "";
    private volatile boolean viva = true;
    private volatile HttpsURLConnection abierta;
    private final Object despertador = new Object();
    private boolean despierta;
    private final long[] esperas;

    public EscuchaPc() {
        this(ESPERAS_MS);
    }

    /** Las pruebas esperan menos. */
    public EscuchaPc(long[] esperas) {
        this.esperas = esperas;
    }

    /** Con quién hablar: las direcciones `ip:puerto` (la que anduvo última primero), la clave y la huella de la PC. */
    public void configurar(List<String> direcciones, String clave, String huella) {
        this.direcciones = Collections.unmodifiableList(new ArrayList<>(direcciones));
        this.clave = clave;
        this.huella = huella;
        despertar();
    }

    /** Vuelve a probar ya (volvió la red, o cambió con quién hablar). */
    public void despertar() {
        synchronized (despertador) {
            despierta = true;
            despertador.notifyAll();
        }
        HttpsURLConnection c = abierta;
        if (c != null) c.disconnect();
    }

    public void detener() {
        viva = false;
        despertar();
    }

    public boolean viva() {
        return viva;
    }

    private HttpsURLConnection abrir(String direccion, String camino, int lecturaMs) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection) URI.create("https://" + direccion + camino).toURL().openConnection();
        c.setSSLSocketFactory(Certificados.fabricaFijada(huella));
        c.setHostnameVerifier(Certificados.CUALQUIER_NOMBRE);
        c.setRequestProperty("Authorization", "Bearer " + clave);
        c.setConnectTimeout(CONEXION_MS);
        c.setReadTimeout(lecturaMs);
        c.setUseCaches(false);
        return c;
    }

    /** Pide `camino` a la PC (la primera dirección que contesta) y devuelve el cuerpo; un error si ninguna contesta. */
    public String pedir(String camino) throws IOException {
        IOException ultimo = new IOException("sin direcciones");
        for (String d : direcciones) {
            HttpsURLConnection c = null;
            try {
                c = abrir(d, camino, 15_000);
                int estado = c.getResponseCode();
                if (estado == 401) throw new NoEmparejado();
                if (estado != 200) throw new IOException("la PC contestó " + estado);
                try (InputStream in = c.getInputStream()) {
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        if (b.size() > 2_000_000) throw new IOException("respuesta demasiado grande");
                        b.write(buf, 0, n);
                    }
                    return b.toString(StandardCharsets.UTF_8.name());
                }
            } catch (NoEmparejado e) {
                throw e;
            } catch (Exception e) {
                ultimo = e instanceof IOException ? (IOException) e : new IOException(e);
            } finally {
                if (c != null) c.disconnect();
            }
        }
        throw ultimo;
    }

    /** Escucha hasta `detener()` (o hasta que la clave no valga). Bloquea: va en su propio hilo. */
    public void correr(Oyente o) {
        int vueltas = 0;
        while (viva) {
            boolean anduvo = false;
            for (String d : direcciones) {
                if (!viva) return;
                HttpsURLConnection c = null;
                try {
                    c = abrir(d, "/api/eventos", LECTURA_MS);
                    abierta = c;
                    int estado = c.getResponseCode();
                    if (estado == 401) {
                        viva = false;
                        o.noEmparejado();
                        return;
                    }
                    if (estado != 200) continue;
                    anduvo = true;
                    vueltas = 0;
                    o.conectada(d);
                    o.cambio();
                    try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.UTF_8))) {
                        String linea;
                        while (viva && (linea = r.readLine()) != null) {
                            if (linea.startsWith("event:")) o.cambio();
                        }
                    }
                } catch (Exception e) {
                    // Se cortó o no contesta: la siguiente dirección, o esperar.
                } finally {
                    abierta = null;
                    if (c != null) c.disconnect();
                }
                if (anduvo) break;
            }
            if (!viva) return;
            long espera;
            if (anduvo) {
                // Se cortó una conexión que anduvo: se vuelve a probar enseguida, pero no en un círculo sin pausa.
                espera = 1_000;
            } else {
                o.sinPc();
                espera = esperas[Math.min(vueltas, esperas.length - 1)];
                vueltas++;
            }
            synchronized (despertador) {
                if (!despierta) {
                    try {
                        despertador.wait(espera);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        return;
                    }
                }
                despierta = false;
            }
        }
    }
}
