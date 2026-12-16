package ar.iridium.movil;

// Los avisos al celular (frente Android, AN-I3, D-360): qué avisos son nuevos. La PC dice qué merece un aviso hoy
// (`GET /api/avisos`, cada uno con un id que no cambia); el celular avisa una vez cada id. La primera vez (recién
// activados) los anota todos sin avisar: lo que ya estaba no es nuevo. Un id que deja de estar se recuerda unos días,
// por si vuelve (una lectura que falló en la PC no lo hace avisar de nuevo). Sin nada de Android, para probarlo en la PC
// (`tests/avisos-celular.test.ts` lo compila con el Java de `movil/.herramientas/`).

import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class Avisador {

    /** Cuánto se recuerda un aviso que la PC ya no da. */
    public static final long RECORDAR_MS = 3L * 24 * 60 * 60 * 1000;

    /** Los ids vistos y la última vez que la PC los dio. */
    private final Map<String, Long> vistos = new LinkedHashMap<>();
    /** Todavía no vio ninguna lista: la primera se anota sin avisar. */
    private boolean primera;

    /** Lo guardado por `guardar()`; null o vacío, recién activados. */
    public Avisador(String guardado) {
        primera = true;
        if (guardado == null || !guardado.startsWith("v1\n")) return;
        primera = false;
        for (String linea : guardado.substring(3).split("\n")) {
            int tab = linea.indexOf('\t');
            if (tab <= 0) continue;
            try {
                vistos.put(linea.substring(tab + 1), Long.parseLong(linea.substring(0, tab)));
            } catch (NumberFormatException e) {
                // Una línea rota no tira lo demás.
            }
        }
    }

    /** Los ids de `ids` que no se vieron antes, en su orden; anota todos como vistos `ahora`. */
    public List<String> nuevos(List<String> ids, long ahora) {
        // Lo que se fue hace más de unos días ya se olvidó: si vuelve, es nuevo.
        for (Iterator<Map.Entry<String, Long>> it = vistos.entrySet().iterator(); it.hasNext(); ) {
            if (ahora - it.next().getValue() > RECORDAR_MS) it.remove();
        }
        List<String> nuevos = new ArrayList<>();
        for (String id : ids) {
            if (id == null || id.isEmpty() || id.indexOf('\n') >= 0 || id.indexOf('\t') >= 0) continue;
            if (!primera && !vistos.containsKey(id) && !nuevos.contains(id)) nuevos.add(id);
            vistos.put(id, ahora);
        }
        primera = false;
        return nuevos;
    }

    public String guardar() {
        StringBuilder s = new StringBuilder("v1\n");
        for (Map.Entry<String, Long> e : vistos.entrySet()) s.append(e.getValue()).append('\t').append(e.getKey()).append('\n');
        return s.toString();
    }
}
