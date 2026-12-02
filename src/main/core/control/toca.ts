// Lo que toca cada frente (En paralelo, T-158, D-233): la línea `**Toca:**` bien escrita y, en un frente con algo por
// hacer (en curso, o con un paso que viene en su ruta), presente. Los frentes sin nada por hacer no se avisan: la
// reciben la próxima vez que se trabaje en ellos, como la ruta (D-139).
import { frenteDeEstado, leerFrentes } from '../mapa'
import { leerRuta, type PasoRuta } from '../ruta'
import { leerToca, TOCA_NADA } from '../toca'
import { type Aviso, type Regla, sinAcentos } from './tipos'

const viene = (ps: readonly PasoRuta[]): boolean => ps.some((p) => p.marca === 'viene' || viene(p.ramas))

export const reglaToca: Regla = (a) => {
  const avisos: Aviso[] = []
  const general = a.estados.find((e) => e.ruta === 'docs/estado.md')
  const filas = leerFrentes(general?.texto ?? '', true)
  for (const e of a.estados) {
    const carpeta = frenteDeEstado(e.ruta)
    if (!carpeta) continue
    const toca = leerToca(e.texto, carpeta)
    if (toca) {
      for (const texto of toca.problemas)
        avisos.push({ regla: 'toca', archivo: e.ruta, linea: toca.linea, texto })
      continue
    }
    const nombre = a.frentes.find((f) => f.carpeta === carpeta)?.nombre ?? carpeta
    const fila = filas.find(
      (f) =>
        f.carpeta === carpeta ||
        sinAcentos(f.nombre) === sinAcentos(nombre) ||
        sinAcentos(f.nombre) === carpeta,
    )
    if (fila?.estado === 'en curso' || viene(leerRuta(e.texto)?.pasos ?? []))
      avisos.push({
        regla: 'toca',
        archivo: e.ruta,
        linea: null,
        texto: `al frente le falta \`**Toca:**\` en su cabecera: las carpetas y archivos que suele cambiar, entre comillas invertidas y separados por « · », o «${TOCA_NADA}» (así Iridium sabe con qué frentes puede ir a la vez)`,
      })
  }
  return avisos
}
