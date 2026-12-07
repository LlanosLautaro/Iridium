package ar.iridium.movil;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // La app se pone al día desde la PC (AN-I4).
        registerPlugin(ActualizarPlugin.class);
        // Encontrar la PC en la Wi-Fi aunque cambie de dirección (T-209).
        registerPlugin(BuscarPcPlugin.class);
        // Cifrar lo que viaja por la Wi-Fi, con el certificado propio de la PC (T-208).
        registerPlugin(CifradoPlugin.class);
        super.onCreate(savedInstanceState);
        // Los pedidos de la página aceptan solo el certificado de la PC emparejada.
        getBridge().setWebViewClient(new ClienteWeb(getBridge()));
        EdgeToEdge.enable(this);
    }
}
