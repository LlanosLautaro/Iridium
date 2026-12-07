package ar.iridium.movil;

// Encontrar la PC en la red de la casa (frente Android, T-209; `diseno-tecnico.md` › Encontrar la PC sola). Como
// LocalSend: manda la pregunta de la app por UDP al grupo de multicast de Iridium y a la difusión de la Wi-Fi, y junta
// lo que contestan las PC durante un rato. No decide nada: la app lee las respuestas y reconoce a su PC por la prueba.
// Para mandar no hace falta ningún permiso; las respuestas llegan directo a este celular, sin multicast.

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@CapacitorPlugin(name = "BuscarPc")
public class BuscarPcPlugin extends Plugin {

    /** Lo más que se lee de una respuesta. */
    private static final int MAXIMO = 2048;
    /** Lo más que espera, aunque la app pida más. */
    private static final int ESPERA_MAXIMA_MS = 5000;

    /** Los destinos: el grupo, la difusión general y la de cada red del celular (algunos routers solo pasan esa). */
    private List<InetAddress> destinos(String grupo) {
        List<InetAddress> d = new ArrayList<>();
        try {
            d.add(InetAddress.getByName(grupo));
        } catch (Exception ignorado) {
            // Sin grupo válido, queda la difusión.
        }
        try {
            d.add(InetAddress.getByName("255.255.255.255"));
        } catch (Exception ignorado) {
            // No pasa.
        }
        try {
            for (NetworkInterface i : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!i.isUp() || i.isLoopback()) continue;
                for (InterfaceAddress a : i.getInterfaceAddresses()) {
                    InetAddress b = a.getBroadcast();
                    if (b != null && !d.contains(b)) d.add(b);
                }
            }
        } catch (Exception ignorado) {
            // Sin la lista de redes, alcanzan las de arriba.
        }
        return d;
    }

    /** Manda `mensaje` a `puerto` y devuelve { respuestas: [{ direccion, texto }] } tras `esperaMs`. */
    @PluginMethod
    public void buscar(PluginCall call) {
        String mensaje = call.getString("mensaje");
        Integer puerto = call.getInt("puerto");
        String grupo = call.getString("grupo", "224.0.0.167");
        int espera = Math.min(ESPERA_MAXIMA_MS, Math.max(200, call.getInt("esperaMs", 1500)));
        if (mensaje == null || puerto == null) {
            call.reject("Falta el mensaje o el puerto");
            return;
        }
        new Thread(() -> {
            JSArray respuestas = new JSArray();
            try (DatagramSocket s = new DatagramSocket()) {
                s.setBroadcast(true);
                byte[] datos = mensaje.getBytes(StandardCharsets.UTF_8);
                List<InetAddress> destinos = destinos(grupo);
                // Dos veces, por si la Wi-Fi pierde la primera.
                for (int vez = 0; vez < 2; vez++) {
                    for (InetAddress d : destinos) {
                        try {
                            s.send(new DatagramPacket(datos, datos.length, d, puerto));
                        } catch (Exception ignorado) {
                            // Un destino que no se puede usar no corta los otros.
                        }
                    }
                    if (vez == 0) Thread.sleep(150);
                }
                long hasta = System.currentTimeMillis() + espera;
                byte[] buffer = new byte[MAXIMO];
                while (true) {
                    long falta = hasta - System.currentTimeMillis();
                    if (falta <= 0) break;
                    s.setSoTimeout((int) falta);
                    DatagramPacket p = new DatagramPacket(buffer, buffer.length);
                    try {
                        s.receive(p);
                    } catch (SocketTimeoutException fin) {
                        break;
                    }
                    JSObject r = new JSObject();
                    r.put("direccion", p.getAddress().getHostAddress());
                    r.put("texto", new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8));
                    respuestas.put(r);
                }
            } catch (Exception e) {
                // Sin red: no encontró nada (la app sigue con lo que sabe).
            }
            JSObject r = new JSObject();
            r.put("respuestas", respuestas);
            call.resolve(r);
        }).start();
    }
}
