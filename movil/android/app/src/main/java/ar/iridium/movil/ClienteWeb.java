package ar.iridium.movil;

// Los pedidos de la página a la PC van cifrados (frente Android, T-208). El certificado de la PC es propio, no de una
// autoridad: el WebView avisa que no lo conoce y acá se lo acepta solo si su huella es la de la PC emparejada
// (`Certificados.confiar`). Cualquier otro (alguien en la red haciéndose pasar por la PC) se corta: para la app, la PC
// «no responde», y la clave nunca sale.

import android.net.http.SslCertificate;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.webkit.SslErrorHandler;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.security.cert.Certificate;
import java.security.cert.CertificateFactory;

public class ClienteWeb extends BridgeWebViewClient {

    public ClienteWeb(Bridge bridge) {
        super(bridge);
    }

    @Override
    public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
        String huella = null;
        try {
            huella = huellaDe(error.getCertificate());
        } catch (Exception e) {
            // Sin poder leerlo, no se confía.
        }
        if (Certificados.esConfiable(huella)) handler.proceed();
        else handler.cancel();
    }

    private static String huellaDe(SslCertificate c) throws Exception {
        if (c == null) return null;
        if (Build.VERSION.SDK_INT >= 29) {
            Certificate x = c.getX509Certificate();
            return x == null ? null : Certificados.huella(x);
        }
        // Antes de Android 10, el certificado viaja guardado en un Bundle.
        Bundle b = SslCertificate.saveState(c);
        byte[] der = b == null ? null : b.getByteArray("x509-certificate");
        if (der == null) return null;
        Certificate x = CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(der));
        return Certificados.huella(x);
    }
}
