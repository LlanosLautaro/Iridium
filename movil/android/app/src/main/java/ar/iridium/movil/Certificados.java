package ar.iridium.movil;

// El certificado propio de la PC (frente Android, T-208; `diseno-tecnico.md` › Cifrado). Como LocalSend: la PC firma su
// propio certificado y la app lo reconoce por su huella (SHA-256 del certificado), la que vino en el QR o la que vio la
// primera vez. Ni la autoridad, ni el nombre, ni la fecha: solo la huella. Sin nada de Android, para probarlo en la PC
// (`tests/cifrado-celular.test.ts` lo compila con el Java de `movil/.herramientas/` y lo usa contra el servidor real).

import java.net.InetSocketAddress;
import java.net.Socket;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.cert.Certificate;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import javax.net.ssl.HostnameVerifier;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

public final class Certificados {

    private Certificados() {}

    /** Las huellas en las que confía la app ahora: la de la PC emparejada (o la que se está probando al emparejar). */
    private static volatile Set<String> confiables = Collections.emptySet();

    /** Cambia las huellas en las que se confía (las anteriores dejan de valer). */
    public static void confiar(Iterable<String> huellas) {
        Set<String> nuevas = new HashSet<>();
        for (String h : huellas) if (esHuella(h)) nuevas.add(h.toLowerCase(Locale.ROOT));
        confiables = Collections.unmodifiableSet(nuevas);
    }

    public static boolean esConfiable(String huella) {
        return huella != null && confiables.contains(huella.toLowerCase(Locale.ROOT));
    }

    public static boolean esHuella(String h) {
        return h != null && h.matches("^[0-9a-fA-F]{64}$");
    }

    /** SHA-256 del certificado (DER), en hexadecimal: la misma que calcula la PC. */
    public static String huella(byte[] der) throws Exception {
        StringBuilder hex = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(der)) hex.append(String.format("%02x", b));
        return hex.toString();
    }

    public static String huella(Certificate c) throws Exception {
        return huella(c.getEncoded());
    }

    /** Acepta solo un servidor cuyo certificado tenga la huella `fija`. */
    private static X509TrustManager fijado(String fija) {
        return new X509TrustManager() {
            @Override
            public void checkClientTrusted(X509Certificate[] cadena, String tipo) throws CertificateException {
                throw new CertificateException("no se usa");
            }

            @Override
            public void checkServerTrusted(X509Certificate[] cadena, String tipo) throws CertificateException {
                if (cadena == null || cadena.length == 0) throw new CertificateException("sin certificado");
                String h;
                try {
                    h = huella(cadena[0]);
                } catch (Exception e) {
                    throw new CertificateException(e);
                }
                if (!h.equalsIgnoreCase(fija)) throw new CertificateException("no es el certificado de tu PC");
            }

            @Override
            public X509Certificate[] getAcceptedIssuers() {
                return new X509Certificate[0];
            }
        };
    }

    /** Con quién hablar cifrado a la PC de huella `fija` (bajar la versión nueva, AN-I4). */
    public static SSLSocketFactory fabricaFijada(String fija) throws Exception {
        SSLContext ctx = SSLContext.getInstance("TLS");
        ctx.init(null, new TrustManager[] { fijado(fija) }, new SecureRandom());
        return ctx.getSocketFactory();
    }

    /** El nombre no importa: el certificado de la PC ya se comprobó por su huella (la dirección cambia con el router). */
    public static final HostnameVerifier CUALQUIER_NOMBRE = (nombre, sesion) -> true;

    /**
     * La huella del certificado que presenta `host:puerto`, sin confiar en él todavía (para la primera vez, cuando no vino
     * en el QR). null si no contesta o no habla cifrado.
     */
    public static String huellaDe(String host, int puerto, int esperaMs) {
        final String[] vista = { null };
        X509TrustManager mirar = new X509TrustManager() {
            @Override
            public void checkClientTrusted(X509Certificate[] cadena, String tipo) throws CertificateException {
                throw new CertificateException("no se usa");
            }

            @Override
            public void checkServerTrusted(X509Certificate[] cadena, String tipo) throws CertificateException {
                try {
                    if (cadena != null && cadena.length > 0) vista[0] = huella(cadena[0]);
                } catch (Exception e) {
                    throw new CertificateException(e);
                }
            }

            @Override
            public X509Certificate[] getAcceptedIssuers() {
                return new X509Certificate[0];
            }
        };
        try (Socket crudo = new Socket()) {
            crudo.connect(new InetSocketAddress(host, puerto), esperaMs);
            crudo.setSoTimeout(esperaMs);
            SSLContext ctx = SSLContext.getInstance("TLS");
            ctx.init(null, new TrustManager[] { mirar }, new SecureRandom());
            try (SSLSocket s = (SSLSocket) ctx.getSocketFactory().createSocket(crudo, host, puerto, false)) {
                s.startHandshake();
            }
            return vista[0];
        } catch (Exception e) {
            return vista[0];
        }
    }
}
