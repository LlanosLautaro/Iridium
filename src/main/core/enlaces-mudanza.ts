// La mudanza a Enlaces (frente Enlaces, EN-13, D-380; `modulos/enlaces/diseno-tecnico.md` › La mudanza y › Las
// etiquetas): los enlaces del plugin «Enlaces» (su lista guardada en esta PC y los resúmenes de la IA) pasan a
// `enlaces.json` con su tipo y sus temas. Repetible sin duplicar: lo que ya está (por su clave) no se vuelve a sumar.
// Reglas puras: el disco lo lee `app/enlaces.ts`.
import {
  type ArchivoEnlaces,
  type CampoDeUsuario,
  claveDe,
  type Enlace,
  type EstadoEnlace,
  LARGO_NOTA,
  LARGO_RESUMEN,
  type ProyectoDeEnlace,
  type ProyectoElegible,
} from '../../compartido/enlaces'
import { nombreDeEnlace, partesDeEnlace } from '../../compartido/ideas'
import { buscarPorUrl, enlaceNuevo, fechaDe, proyectoPorNombre } from './enlaces'
import { limpiarTitulo, MOTIVO_RECHAZO } from './ideas'
import type { ItemTrabajo } from './trabajo'

/** El tipo de cada etiqueta vieja (diseño técnico › Las etiquetas), en el orden en que gana el primero. */
const TIPO_DE: readonly [string, string][] = [
  ['app-windows', 'App'],
  ['app-multiplataforma', 'App'],
  ['app-escritorio', 'App'],
  ['web', 'Herramienta web'],
  ['herramienta-dev', 'Herramienta web'],
  ['skill-ia', 'Complemento'],
  ['plugin-claude-code', 'Complemento'],
  ['mcp', 'Complemento'],
  ['extensión-navegador', 'Complemento'],
  ['plugin-obsidian', 'Complemento'],
  ['windhawk', 'Complemento'],
  ['biblioteca-código', 'Librería'],
  ['guía', 'Guía'],
  ['aprender', 'Guía'],
  ['recurso', 'Recurso'],
  ['descargas', 'Recurso'],
  ['fondos-escritorio', 'Recurso'],
  ['inspiración', 'Inspiración'],
  ['oficial', 'Referencia'],
  ['documentación', 'Referencia'],
  ['referencia', 'Referencia'],
  ['directorio', 'Referencia'],
]

/** Los temas de cada etiqueta vieja. Una que no está acá y no es de tipo ni de otro dato queda como tema, tal cual. */
const TEMAS_DE: Record<string, string[]> = {
  'agentes-ia': ['agentes'],
  'claude-code': ['agentes'],
  claude: ['agentes'],
  'skill-ia': ['agentes'],
  'plugin-claude-code': ['agentes'],
  mcp: ['agentes'],
  'uso-ia': ['agentes'],
  ia: ['ia'],
  'ia-local': ['ia', 'local'],
  voz: ['ia', 'audio'],
  'diseño-ui': ['diseño'],
  'design-system': ['diseño'],
  '3d': ['3d'],
  animación: ['animación'],
  imagen: ['imagen'],
  video: ['video'],
  audio: ['audio'],
  música: ['música'],
  juegos: ['juegos'],
  unity: ['juegos'],
  'personalizar-windows': ['windows'],
  'windows-utilidad': ['windows'],
  windows: ['windows'],
  windhawk: ['windows'],
  'escritorio-widgets': ['windows'],
  'fondos-escritorio': ['windows'],
  linux: ['linux'],
  mac: ['mac'],
  android: ['android'],
  'celular-pc': ['android'],
  autohospedado: ['autohospedado'],
  servidor: ['autohospedado'],
  archivos: ['archivos'],
  descargas: ['archivos'],
  notas: ['notas'],
  conocimiento: ['notas'],
  'plugin-obsidian': ['notas'],
  productividad: ['productividad'],
  lectura: ['lectura'],
  privacidad: ['privacidad'],
  pruebas: ['pruebas'],
  terminal: ['terminal'],
  arquitectura: ['arquitectura'],
  electrónica: ['electrónica'],
  navegador: ['navegador'],
  'extensión-navegador': ['navegador'],
  mascota: ['mascotas'],
  diagramas: ['diagramas'],
  visualización: ['diagramas'],
  'vida-personal': ['vida personal'],
  salud: ['vida personal'],
  finanzas: ['vida personal'],
  'herramienta-dev': ['desarrollo'],
  experimento: ['desarrollo'],
  investigación: ['desarrollo'],
  documentación: ['desarrollo'],
  aprender: ['aprender'],
}

/** Las etiquetas que no son ni tipo ni tema: se vuelven otro dato. */
const OTRO_DATO = new Set(['idea-iridium', 'duplicado', 'archivado'])
/** Las que solo dicen el tipo (no suman tema). */
const SOLO_TIPO = new Set([
  'app-windows',
  'app-multiplataforma',
  'app-escritorio',
  'web',
  'biblioteca-código',
  'guía',
  'recurso',
  'inspiración',
  'oficial',
  'referencia',
  'directorio',
])

export interface EtiquetasOrdenadas {
  tipo: string | null
  temas: string[]
  /** `idea-iridium`: el enlace va al proyecto Iridium. */
  iridium: boolean
  duplicado: boolean
  archivado: boolean
}

/** Las etiquetas viejas de un enlace en un tipo y temas (diseño técnico › Las etiquetas). */
export function ordenarEtiquetas(etiquetas: readonly string[]): EtiquetasOrdenadas {
  const set = new Set(etiquetas.map((e) => e.trim().toLowerCase()).filter(Boolean))
  const tipo = TIPO_DE.find(([e]) => set.has(e))?.[1] ?? null
  const temas: string[] = []
  for (const e of set) {
    if (OTRO_DATO.has(e)) continue
    const ts = TEMAS_DE[e] ?? (SOLO_TIPO.has(e) ? [] : [e])
    for (const t of ts) if (!temas.includes(t)) temas.push(t)
  }
  return {
    tipo,
    temas,
    iridium: set.has('idea-iridium'),
    duplicado: set.has('duplicado'),
    archivado: set.has('archivado'),
  }
}

/** Cada etiqueta vieja → cómo quedó, para «Ver los cambios de etiquetas» (EN-13). */
export function tablaDeEtiquetas(etiquetas: Iterable<string>): Record<string, string> {
  const r: Record<string, string> = {}
  for (const e of [...new Set(etiquetas)].sort((a, b) => a.localeCompare(b, 'es'))) {
    const o = ordenarEtiquetas([e])
    const partes = [o.tipo, ...o.temas].filter(Boolean) as string[]
    r[e] = o.iridium
      ? 'el proyecto Iridium'
      : o.duplicado
        ? 'se junta con el repetido'
        : o.archivado
          ? 'descartado'
          : partes.join(' · ')
  }
  return r
}

/** Un enlace guardado por el plugin (`plugins-datos/<huella>/enlaces.json` › `guardado.enlaces`). */
export interface EnlaceDelPlugin {
  url: string
  cuando: number
  visto: boolean
  destino: string
  nota: string
  sugerido?: string
}

export interface ResumenDelPlugin {
  resumen: string
  etiquetas: string[]
}

/** Lee la lista guardada del plugin con tolerancia: lo que no tiene dirección se salta. */
export function enlacesDelPlugin(datos: unknown): EnlaceDelPlugin[] {
  const g = (datos as { guardado?: { enlaces?: unknown } } | null)?.guardado?.enlaces
  if (!Array.isArray(g)) return []
  const r: EnlaceDelPlugin[] = []
  for (const x of g) {
    if (!x || typeof x !== 'object') continue
    const o = x as Record<string, unknown>
    if (typeof o.url !== 'string' || !/^https?:\/\//i.test(o.url)) continue
    r.push({
      url: o.url,
      cuando: typeof o.cuando === 'number' ? o.cuando : Date.now(),
      visto: o.visto === true,
      destino: typeof o.destino === 'string' ? o.destino.trim() : '',
      nota: typeof o.nota === 'string' ? o.nota : '',
      ...(typeof o.sugerido === 'string' && o.sugerido ? { sugerido: o.sugerido } : {}),
    })
  }
  return r
}

/** Los resúmenes de `resumenes.json` del plugin, por la clave de su dirección. */
export function resumenesDelPlugin(texto: string | null): Map<string, ResumenDelPlugin> {
  const r = new Map<string, ResumenDelPlugin>()
  if (!texto) return r
  let j: unknown
  try {
    j = JSON.parse(texto)
  } catch {
    return r
  }
  const enlaces = (j as { enlaces?: unknown } | null)?.enlaces
  if (!enlaces || typeof enlaces !== 'object') return r
  for (const [url, v] of Object.entries(enlaces)) {
    const o = v as { resumen?: unknown; etiquetas?: unknown } | null
    if (!o || typeof o.resumen !== 'string' || !o.resumen.trim()) continue
    const etiquetas = Array.isArray(o.etiquetas)
      ? o.etiquetas.filter((e): e is string => typeof e === 'string')
      : []
    r.set(claveDe(url), { resumen: o.resumen.trim(), etiquetas })
  }
  return r
}

/** «Alfa · Diseño» → el proyecto de la grilla y el detalle; null si no se empareja. */
export function proyectoDeDestino(
  destino: string,
  proyectos: readonly (ProyectoElegible & { otroNombre?: string })[],
): ProyectoDeEnlace | null {
  const [nombre = '', ...resto] = destino.split('·').map((x) => x.trim())
  const p = proyectoPorNombre(proyectos, nombre)
  if (!p) return null
  const detalle = resto.join(' · ').trim()
  return { carpeta: p.carpeta, nombre: p.nombre, ...(detalle ? { detalle: detalle.slice(0, 120) } : {}) }
}

const ORDEN_ESTADO: Record<EstadoEnlace, number> = {
  'por-ver': 0,
  visto: 1,
  'en-uso': 2,
  absorbido: 3,
  descartado: 3,
}

/** Junta un enlace que llega con uno que ya está (EN-13 › Juntar repetidos): sin perder proyectos ni notas. */
export function juntarRepetido(ya: Enlace, llega: Enlace): Enlace {
  const proyectos = [...ya.proyectos]
  for (const p of llega.proyectos) if (!proyectos.some((x) => x.carpeta === p.carpeta)) proyectos.push(p)
  const notas = [ya.nota, llega.nota].map((n) => n.trim()).filter(Boolean)
  const nota = [...new Set(notas)].join('\n\n').slice(0, LARGO_NOTA)
  const gana = ORDEN_ESTADO[llega.estado] > ORDEN_ESTADO[ya.estado] ? llega : ya
  return {
    ...ya,
    estado: gana.estado,
    fue: gana.fue ?? ya.fue,
    porque: gana.porque ?? ya.porque,
    visto: ya.visto ?? llega.visto,
    // Fechas como texto `AAAA-MM-DDTHH:MM:SS`: se comparan como texto (Math.min no sirve).
    // biome-ignore lint/complexity/useMathMinMax: son textos, no números.
    anotado: ya.anotado < llega.anotado ? ya.anotado : llega.anotado,
    titulo: ya.titulo ?? llega.titulo,
    resumen: ya.resumen ?? llega.resumen,
    tipo: ya.tipo ?? llega.tipo,
    temas: [...new Set([...ya.temas, ...llega.temas])],
    proyectos,
    nota,
    deUsuario: [...new Set([...ya.deUsuario, ...llega.deUsuario])],
    historia: [...ya.historia, ...llega.historia],
  }
}

export interface FuentePlugin {
  /** La lista guardada del plugin (el JSON de sus datos). */
  datos: unknown
  /** El texto de `.iridium/plugins/enlaces/resumenes.json`, o null. */
  resumenes: string | null
}

/**
 * Muda los enlaces del plugin (EN-13, paso 1): cada uno con su fecha, su visto, su nota, su resumen y su proyecto
 * («Alfa · Diseño» se empareja con la grilla por nombre o carpeta; si no aparece, la nota suma «Era: …»). Las etiquetas
 * pasan por la tabla. Los repetidos se juntan. Devuelve el archivo nuevo y cuántos llegaron.
 */
export function mudarPlugin(
  a: ArchivoEnlaces,
  fuentes: readonly FuentePlugin[],
  proyectos: readonly (ProyectoElegible & { otroNombre?: string })[],
  ahora: number,
): { archivo: ArchivoEnlaces; llegaron: number } {
  const iridium = proyectoPorNombre(proyectos, 'Iridium')
  const porClave = new Map(a.enlaces.map((e) => [claveDe(e.url), e]))
  const etiquetasVistas = new Set<string>()
  const temas = new Set(a.vocabulario.temas)
  const tipos = new Set(a.vocabulario.tipos)
  let llegaron = 0
  for (const f of fuentes) {
    const resumenes = resumenesDelPlugin(f.resumenes)
    for (const v of enlacesDelPlugin(f.datos)) {
      const k = claveDe(v.url)
      const r = resumenes.get(k)
      for (const e of r?.etiquetas ?? []) etiquetasVistas.add(e)
      const o = ordenarEtiquetas(r?.etiquetas ?? [])
      const proyectosDe: ProyectoDeEnlace[] = []
      const notas: string[] = v.nota.trim() ? [v.nota.trim()] : []
      const deUsuario: CampoDeUsuario[] = v.nota.trim() ? ['nota'] : []
      if (v.destino) {
        const p = proyectoDeDestino(v.destino, proyectos)
        if (p) proyectosDe.push(p)
        else notas.push(`Era: ${v.destino}`)
        // Uno que vino de la propuesta de la IA no es del usuario: la IA lo puede cambiar.
        if (p && v.sugerido !== v.destino) deUsuario.push('proyectos')
      }
      if (o.iridium && iridium && !proyectosDe.some((p) => p.carpeta === iridium.carpeta))
        proyectosDe.push({ carpeta: iridium.carpeta, nombre: iridium.nombre })
      if (o.duplicado && !porClave.has(k)) notas.push('Marcado como duplicado')
      const base = enlaceNuevo(v.url, v.cuando, proyectosDe)
      const fecha = fechaDe(v.cuando)
      const e: Enlace = {
        ...base,
        estado: o.archivado ? 'descartado' : v.visto ? 'visto' : 'por-ver',
        visto: v.visto ? fecha : null,
        porque: o.archivado ? 'Archivado en el plugin' : null,
        historia: o.archivado
          ? [{ cuando: fechaDe(ahora), estado: 'descartado', porque: 'Archivado en el plugin' }]
          : [],
        resumen: r ? r.resumen.slice(0, LARGO_RESUMEN) : null,
        tipo: o.tipo,
        temas: o.temas,
        nota: notas.join('\n').slice(0, LARGO_NOTA),
        deUsuario: [...new Set(deUsuario)],
        propuesto: v.sugerido ?? null,
        cambio: fechaDe(ahora),
      }
      if (e.tipo) tipos.add(e.tipo)
      for (const t of e.temas) temas.add(t)
      const ya = porClave.get(k)
      if (ya) {
        // Ya mudado antes (repetible): no se duplica; si era de esta misma mudanza, se junta.
        if (ya.anotado === e.anotado && ya.url === e.url) continue
        porClave.set(k, juntarRepetido(ya, e))
        continue
      }
      porClave.set(k, e)
      llegaron++
    }
  }
  const enlaces = [...porClave.values()].sort((x, y) => y.anotado.localeCompare(x.anotado))
  return {
    archivo: {
      ...a,
      vocabulario: { tipos: [...tipos], temas: [...temas].sort((x, y) => x.localeCompare(y, 'es')) },
      mudanza: {
        ...a.mudanza,
        plugin: fechaDe(ahora).slice(0, 10),
        etiquetas: { ...a.mudanza.etiquetas, ...tablaDeEtiquetas(etiquetasVistas) },
        cuentas: { ...a.mudanza.cuentas, plugin: a.mudanza.cuentas.plugin + llegaron },
      },
      enlaces,
    },
    llegaron,
  }
}

/** Los `Idea: enlace` de un proyecto o, sin `proyecto`, los de las ideas sueltas. */
export interface FuenteIdeas {
  proyecto: ProyectoDeEnlace | null
  items: readonly ItemTrabajo[]
  /** El título de la vista previa de cada uno, si la tiene. */
  titulos: Readonly<Record<string, string>>
}

/** Lo que queda anotado en `mudanza.ideas`: `<carpeta>:T-n`; las sueltas, sin carpeta. */
const origenDe = (f: FuenteIdeas, codigo: string) => `${f.proyecto?.carpeta ?? ''}:${codigo}`

const estaCerrado = (i: Pick<ItemTrabajo, 'estado'>) => i.estado === 'hecho' || i.estado === 'descartado'

/** La línea con que se cierran al mudarse: uno que la tiene ya pasó, aunque sea en otra PC. */
const YA_PASO = /^Hecho el \d{4}-\d{2}-\d{2}: pasó a Enlaces\.$/m

/** Un `Idea: enlace` como enlace de Enlaces (EN-13, paso 2). */
function enlaceDeIdea(i: ItemTrabajo, f: FuenteIdeas, ahora: number): Enlace {
  const url = i.enlace ?? ''
  const base = enlaceNuevo(url, ahora, f.proyecto ? [f.proyecto] : [])
  const hoy = fechaDe(ahora)
  const propio = i.titulo !== limpiarTitulo(nombreDeEnlace(url).nombre)
  const escrito = partesDeEnlace(i.texto.replace(/^(\s*)\\#/gm, '$1#')).escrito
  const rechazado = i.estado === 'descartado'
  const motivo = escrito === MOTIVO_RECHAZO ? '' : escrito
  const nota = rechazado ? '' : escrito.slice(0, LARGO_NOTA)
  const porque = rechazado ? motivo.replace(/\s+/g, ' ').slice(0, 300) || null : null
  const anotado = i.fecha ? `${i.fecha}T00:00:00` : hoy
  return {
    ...base,
    titulo: (propio ? i.titulo : (f.titulos[i.codigo] ?? i.titulo)).slice(0, 300),
    estado: rechazado ? 'descartado' : i.estado === 'hecho' ? 'visto' : 'por-ver',
    anotado,
    cambio: hoy,
    visto: i.estado === 'hecho' ? anotado : null,
    // Un motivo más largo de lo que entra en el porqué queda entero en la nota.
    nota: rechazado && motivo.length > 300 ? motivo.slice(0, LARGO_NOTA) : nota,
    porque,
    historia: rechazado ? [{ cuando: anotado, estado: 'descartado', ...(porque ? { porque } : {}) }] : [],
    deUsuario: [
      ...base.deUsuario,
      ...(nota ? (['nota'] as const) : []),
      ...(propio ? (['titulo'] as const) : []),
    ],
  }
}

/**
 * Muda los `Idea: enlace` (EN-13, paso 2; D-380): los abiertos quedan por ver; los hechos, vistos; los rechazados,
 * descartados con su motivo. Repetible: cada origen queda anotado. `cerrar` son los que siguen abiertos en su
 * `trabajo.md`, para pasarlos a `hecho` recién cuando `enlaces.json` está guardado. Sin nada nuevo, el mismo archivo.
 */
export function mudarIdeas(
  a: ArchivoEnlaces,
  fuentes: readonly FuenteIdeas[],
  ahora: number,
): { archivo: ArchivoEnlaces; llegaron: number; cerrar: { fuente: FuenteIdeas; codigos: string[] }[] } {
  const ya = new Set(a.mudanza.ideas)
  const origenes: string[] = []
  const cerrar: { fuente: FuenteIdeas; codigos: string[] }[] = []
  let enlaces = a.enlaces
  let llegaron = 0
  for (const f of fuentes) {
    const codigos: string[] = []
    for (const i of f.items) {
      const cerrado = estaCerrado(i)
      const origen = origenDe(f, i.codigo)
      if (!cerrado) codigos.push(i.codigo)
      const esta = buscarPorUrl({ ...a, enlaces }, i.enlace ?? '')
      // Mudado antes: uno que se borró de Enlaces no vuelve, salvo que siga abierto (se cortó antes de cerrarlo).
      if (ya.has(origen) && (cerrado || esta)) continue
      if (cerrado && YA_PASO.test(i.texto)) continue
      if (!ya.has(origen)) origenes.push(origen)
      ya.add(origen)
      const e = enlaceDeIdea(i, f, ahora)
      if (esta) {
        const junto = { ...juntarRepetido(esta, e), cambio: e.cambio }
        enlaces = enlaces.map((x) => (x.id === esta.id ? junto : x))
      } else {
        enlaces = [e, ...enlaces]
        llegaron++
      }
    }
    if (codigos.length) cerrar.push({ fuente: f, codigos })
  }
  if (enlaces === a.enlaces && !origenes.length) return { archivo: a, llegaron: 0, cerrar }
  // El aviso (EN-13) sale una vez por lo que llegó: si el del plugin ya se vio, este cuenta solo lo de Ideas.
  const m = a.mudanza
  const visto = m.avisoVisto && llegaron > 0
  return {
    archivo: {
      ...a,
      enlaces: [...enlaces].sort((x, y) => y.anotado.localeCompare(x.anotado)),
      mudanza: {
        ...m,
        ideas: [...m.ideas, ...origenes],
        avisoVisto: llegaron > 0 ? false : m.avisoVisto,
        cuentas: visto
          ? { plugin: 0, ideas: llegaron }
          : { plugin: m.cuentas.plugin, ideas: m.cuentas.ideas + llegaron },
      },
    },
    llegaron,
    cerrar,
  }
}
