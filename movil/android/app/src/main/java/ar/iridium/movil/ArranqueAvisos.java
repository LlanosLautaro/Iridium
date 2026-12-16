package ar.iridium.movil;

// Los avisos al celular (frente Android, AN-I3): si estaban activados, el servicio que escucha a la PC vuelve solo al
// prender el celular y después de actualizar la app (Android lo corta al instalar la versión nueva).

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class ArranqueAvisos extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) AvisosService.arrancar(c);
    }
}
