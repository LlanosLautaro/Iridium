package ar.iridium.movil;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private boolean creada = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // La app se pone al día desde la PC (AN-I4).
        registerPlugin(ActualizarPlugin.class);
        // Encontrar la PC en la Wi-Fi aunque cambie de dirección (T-209).
        registerPlugin(BuscarPcPlugin.class);
        // Cifrar lo que viaja por la Wi-Fi, con el certificado propio de la PC (T-208).
        registerPlugin(CifradoPlugin.class);
        // Los avisos al celular (AN-I3).
        registerPlugin(AvisosPlugin.class);
        // Compartir con Iridium desde otra app (AN-I17).
        registerPlugin(CompartirPlugin.class);
        super.onCreate(savedInstanceState);
        // Los pedidos de la página aceptan solo el certificado de la PC emparejada.
        getBridge().setWebViewClient(new ClienteWeb(getBridge()));
        EdgeToEdge.enable(this);
        // Atrás (el gesto o el botón) vuelve a la pantalla de antes, que la página guarda en su historia; en la primera,
        // deja la app atrás sin cerrarla. Sin esto, Android la cerraba desde cualquier pantalla.
        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        WebView pagina = getBridge().getWebView();
                        if (pagina.canGoBack()) pagina.goBack();
                        else moveTaskToBack(true);
                    }
                }
            );
        creada = true;
        // La app se abrió tocando un aviso o compartiendo algo desde otra app. Si Android la había sacado de la memoria
        // y la rehace (desde las recientes o con su ícono), el pedido es el mismo de antes: ya se atendió.
        if (savedInstanceState == null) recibir(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // Capacitor llama acá también mientras se crea, con el pedido con el que se abrió: de ese se ocupa `onCreate`.
        if (creada) recibir(intent);
    }

    private static void recibir(Intent intent) {
        AvisosPlugin.recibir(intent);
        CompartirPlugin.recibir(intent);
    }
}
