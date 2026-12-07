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
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
