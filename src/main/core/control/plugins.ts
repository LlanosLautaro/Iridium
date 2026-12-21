// Las fichas de los plugins (frente Plugins, PG-I1; D-092): cada `.iridium/plugins/<carpeta>/plugin.json` carga como
// la lee Iridium (`compartido/plugins.ts`). El código no se revisa: si falla, lo dice el plugin al correr.
import { ARCHIVO_FICHA, CARPETA_PLUGINS, problemasDeFicha } from '../../../compartido/plugins'
import type { Regla } from './tipos'

export const reglaPlugins: Regla = (a) =>
  (a.plugins ?? []).flatMap((p) => {
    const archivo = `${CARPETA_PLUGINS}/${p.carpeta}/${ARCHIVO_FICHA}`
    if (p.texto === null)
      return [
        { regla: 'plugins', archivo, linea: null, texto: `falta la ficha del plugin (\`${ARCHIVO_FICHA}\`)` },
      ]
    const disco = p.conCodigo === undefined ? undefined : { conCodigo: p.conCodigo, fondo: p.fondo ?? null }
    return problemasDeFicha(p.carpeta, p.texto, disco).map((texto) => ({
      regla: 'plugins',
      archivo,
      linea: null,
      texto: `el plugin ${texto}`,
    }))
  })
