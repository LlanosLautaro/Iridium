// Lo que se lee de un proyecto que trabaja por encargos para armar la lista de lo que se podría repartir (PA-I21): los
// mismos documentos y las mismas cuentas que el avance solo, más los comentarios de la Revisión. No escribe nada.
import type { AvanceApagado, PreguntaNueva } from '../../compartido/puente'
import type { TipoProyecto } from '../../compartido/tipos-proyecto'
import type { AlDiaSolo, RespuestasSolas } from '../core/avance'
import { leerTipo } from '../core/pendientes'
import type { Comentario } from '../core/revision/comentario'
import { compartido } from '../core/toca'
import type { LecturaParaRepartir } from './avance'
import { mapaDe, pasosMirados, revisionDe } from './mapa'
import type { DocumentosProyecto } from './visor'

export function leerParaRepartir(p: {
  proyecto: { ruta: string; nombre: string }
  tipo: TipoProyecto | undefined
  documentos: DocumentosProyecto
  /** Las `Q-n` sin responder. */
  preguntas: PreguntaNueva[]
  /** Las respuestas sin procesar (`candidatosDe`). */
  respuestas: RespuestasSolas | null
  /** Los abiertos (`Comentarios.losAbiertos`). */
  comentarios: readonly Comentario[]
  alDia: AlDiaSolo | null
  apagados: AvanceApagado
  afuera: boolean
  ahora?: number
}): LecturaParaRepartir {
  const mapa = mapaDe(p.documentos, p.preguntas, p.tipo)
  const frentes = mapa.tipo === 'mapa' ? mapa.frentes : []
  const igual = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0
  const comoFrente = (f: (typeof frentes)[number]) => ({ nombre: f.nombre, carpeta: f.clave })
  const frenteDe: LecturaParaRepartir['frenteDe'] = {}
  for (const { documento, pregunta } of p.documentos.preguntasLeidas()) {
    // El que dice la pregunta o, si no lo dice, el del documento donde está.
    const dicho = leerTipo(pregunta.contexto).frente
    const f = frentes.find((x) =>
      dicho ? igual(x.nombre, dicho) || igual(x.clave, dicho) : x.documento === documento,
    )
    if (f) frenteDe[pregunta.codigo] = comoFrente(f)
    else if (dicho) frenteDe[pregunta.codigo] = { nombre: dicho, carpeta: '' }
  }
  return {
    ...p.proyecto,
    pasos: pasosMirados(p.documentos, p.preguntas, p.proyecto, p.tipo),
    respuestas: p.respuestas,
    frenteDe,
    comentarios: p.comentarios.map((c) => {
      // Un comentario no dice su frente: se sabe si el archivo que señala lo toca uno solo.
      const archivo = c.archivo?.ruta.replace(/\\/g, '/')
      const suyos = archivo ? frentes.filter((f) => f.toca && compartido(f.toca, [archivo]).length > 0) : []
      const f = suyos.length === 1 ? suyos[0] : undefined
      return { codigo: c.codigo, titulo: c.titulo, frente: f ? comoFrente(f) : null }
    }),
    revision: revisionDe(p.documentos, p.proyecto, p.preguntas, p.ahora, p.tipo),
    alDia: p.alDia,
    apagados: p.apagados,
    afuera: p.afuera,
  }
}
