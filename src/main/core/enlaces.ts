// Enlaces (frente Enlaces, D-379; `modulos/enlaces/diseno-tecnico.md`): las reglas puras de `enlaces.json`. Leer con
// tolerancia, anotar sin repetir, los pasos entre estados con su historia, lo que el usuario cambia a mano, emparejar los
// proyectos que cambiaron de carpeta y juntar dos copias (otra PC que sincroniza la carpeta Ideas). Sin disco ni red.
import {
  type ArchivoEnlaces,
  type CambioEnlace,
  type CampoDeUsuario,
  claveDe,
  Enlace,
  type EstadoEnlace,
  enHistorial,
  LARGO_NOTA,
  LARGO_RESUMEN,
  MAX_TEMAS,
  type MudanzaEnlaces,
  type ProyectoDeEnlace,
  type ProyectoElegible,
  plano,
  queFue,
  type ResultadoAnotar,
  sinResumen,
  TIPOS_DE_PARTIDA,
  tituloDe,
} from '../../compartido/enlaces'

export const mudanzaVacia = (): MudanzaEnlaces => ({
  plugin: null,
  ideas: [],
  avisoVisto: false,
  etiquetas: {},
  cuentas: { plugin: 0, ideas: 0 },
})

export function archivoVacio(): ArchivoEnlaces {
  return {
    version: 1,
    vocabulario: { tipos: [...TIPOS_DE_PARTIDA], temas: [] },
    mudanza: mudanzaVacia(),
    enlaces: [],
  }
}

/** `AAAA-MM-DDTHH:MM:SS` de esta PC. */
export function fechaDe(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export type Lectura =
  | { tipo: 'ok'; archivo: ArchivoEnlaces; saltados: number }
  | { tipo: 'roto'; motivo: string }

const lista = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : []

/**
 * Lee `enlaces.json` con tolerancia (diseño técnico › Datos): un enlace roto se salta (y se cuenta) sin perder los
 * demás; un archivo que no es JSON, o no tiene la forma, es `roto` y no se pisa.
 */
export function leerEnlaces(texto: string): Lectura {
  let j: unknown
  try {
    j = JSON.parse(texto)
  } catch {
    return { tipo: 'roto', motivo: 'no es JSON' }
  }
  if (!j || typeof j !== 'object' || !Array.isArray((j as { enlaces?: unknown }).enlaces))
    return { tipo: 'roto', motivo: 'no tiene la lista de enlaces' }
  const o = j as Record<string, unknown>
  const base = archivoVacio()
  const voc = (o.vocabulario ?? {}) as Record<string, unknown>
  const mud = (o.mudanza ?? {}) as Record<string, unknown>
  const cuentas = (mud.cuentas ?? {}) as Record<string, unknown>
  const etiquetas: Record<string, string> = {}
  if (mud.etiquetas && typeof mud.etiquetas === 'object')
    for (const [k, v] of Object.entries(mud.etiquetas)) if (typeof v === 'string') etiquetas[k] = v
  const archivo: ArchivoEnlaces = {
    version: 1,
    vocabulario: {
      tipos: lista(voc.tipos).length ? lista(voc.tipos) : base.vocabulario.tipos,
      temas: lista(voc.temas),
    },
    mudanza: {
      plugin: typeof mud.plugin === 'string' ? mud.plugin : null,
      ideas: lista(mud.ideas),
      avisoVisto: mud.avisoVisto === true,
      etiquetas,
      cuentas: {
        plugin: typeof cuentas.plugin === 'number' ? cuentas.plugin : 0,
        ideas: typeof cuentas.ideas === 'number' ? cuentas.ideas : 0,
      },
    },
    enlaces: [],
  }
  let saltados = 0
  const vistos = new Set<string>()
  for (const e of (o as { enlaces: unknown[] }).enlaces) {
    const r = Enlace.safeParse(e)
    if (!r.success || vistos.has(r.data.id)) {
      saltados++
      continue
    }
    vistos.add(r.data.id)
    archivo.enlaces.push(r.data)
  }
  return { tipo: 'ok', archivo, saltados }
}

export const escribirEnlaces = (a: ArchivoEnlaces): string => `${JSON.stringify(a, null, 1)}\n`

let contador = 0
/** Un id corto que no se repite: el momento, un contador y algo al azar. */
export function idNuevo(ahora: number): string {
  contador = (contador + 1) % 1296
  return `${ahora.toString(36)}-${contador.toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function enlaceNuevo(url: string, ahora: number, proyectos: ProyectoDeEnlace[] = []): Enlace {
  const f = fechaDe(ahora)
  return {
    id: idNuevo(ahora),
    url: url.trim(),
    titulo: null,
    estado: 'por-ver',
    anotado: f,
    cambio: f,
    visto: null,
    resumen: null,
    noLeido: null,
    tipo: null,
    temas: [],
    proyectos,
    nota: '',
    fue: null,
    porque: null,
    historia: [],
    deUsuario: proyectos.length ? ['proyectos'] : [],
    propuesto: null,
  }
}

export const buscarPorUrl = (a: ArchivoEnlaces, url: string): Enlace | undefined => {
  const k = claveDe(url)
  return a.enlaces.find((e) => claveDe(e.url) === k)
}

function reemplazar(a: ArchivoEnlaces, e: Enlace): ArchivoEnlaces {
  return { ...a, enlaces: a.enlaces.map((x) => (x.id === e.id ? e : x)) }
}

const conUsuario = (e: Enlace, campos: CampoDeUsuario[]): CampoDeUsuario[] => [
  ...new Set([...e.deUsuario, ...campos]),
]

/**
 * Anota una dirección (EN-1, EN-2): nueva, primera en «Por ver»; si ya está en la lista o en el historial, no anota
 * otra y dice dónde está. Con `proyecto` (pegar en Ideas de un proyecto, EN-8), uno que ya estaba suma ese proyecto.
 */
export function anotar(
  a: ArchivoEnlaces,
  url: string,
  ahora: number,
  proyecto?: ProyectoDeEnlace,
): { archivo: ArchivoEnlaces; resultado: ResultadoAnotar } {
  const ya = buscarPorUrl(a, url)
  if (ya) {
    let e = ya
    if (proyecto && !ya.proyectos.some((p) => p.carpeta === proyecto.carpeta)) {
      e = {
        ...ya,
        proyectos: [...ya.proyectos, proyecto],
        deUsuario: conUsuario(ya, ['proyectos']),
        cambio: fechaDe(ahora),
      }
      a = reemplazar(a, e)
    }
    return { archivo: a, resultado: { tipo: enHistorial(e) ? 'historial' : 'ya-estaba', enlace: e } }
  }
  const e = enlaceNuevo(url, ahora, proyecto ? [proyecto] : [])
  return { archivo: { ...a, enlaces: [e, ...a.enlaces] }, resultado: { tipo: 'nuevo', enlace: e } }
}

/**
 * Pegar un enlace en Ideas (EN-8): como `anotar`, y además lo escrito con él va a su nota (debajo de la que tenga) y uno
 * ya visto vuelve a por ver, que es lo que se pide al pegarlo ahí. Uno en uso o del historial no cambia de estado. null si
 * la nota junta no entra: no se corta lo escrito.
 */
export function anotarDeIdeas(
  a: ArchivoEnlaces,
  url: string,
  descripcion: string,
  ahora: number,
  proyecto?: ProyectoDeEnlace,
): { archivo: ArchivoEnlaces; resultado: Exclude<ResultadoAnotar, { tipo: 'no-es' }> } | null {
  const r = anotar(a, url, ahora, proyecto)
  if (r.resultado.tipo === 'no-es') return null
  const { id, nota: antes, estado } = r.resultado.enlace
  let archivo = r.archivo
  const suma = descripcion.trim()
  if (suma && !antes.includes(suma)) {
    const nota = [antes.trim(), suma].filter(Boolean).join('\n\n')
    if (nota.length > LARGO_NOTA) return null
    archivo = cambiar(archivo, id, { nota }, ahora)
  }
  if (estado === 'visto') archivo = cambiarEstado(archivo, id, 'por-ver', ahora)
  const enlace = archivo.enlaces.find((e) => e.id === id) ?? r.resultado.enlace
  return { archivo, resultado: { ...r.resultado, enlace } }
}

/** Lo que cambia el usuario en la ficha (EN-4): queda en `deUsuario` y la IA ya no lo pisa. */
export function cambiar(a: ArchivoEnlaces, id: string, c: CambioEnlace, ahora: number): ArchivoEnlaces {
  const e = a.enlaces.find((x) => x.id === id)
  if (!e) return a
  const campos = Object.keys(c).filter((k) => c[k as keyof CambioEnlace] !== undefined) as CampoDeUsuario[]
  if (!campos.length) return a
  const temas = c.temas ? [...new Set(c.temas.map((t) => t.trim()).filter(Boolean))] : undefined
  const n: Enlace = { ...e, deUsuario: conUsuario(e, campos), cambio: fechaDe(ahora) }
  if (c.titulo !== undefined) n.titulo = c.titulo?.trim() || null
  if (c.resumen !== undefined) n.resumen = c.resumen?.trim() || null
  if (c.tipo !== undefined) n.tipo = c.tipo?.trim() || null
  if (temas) n.temas = temas
  if (c.proyectos) n.proyectos = c.proyectos
  if (c.nota !== undefined) n.nota = c.nota
  // Un tema o un tipo nuevo se suma al vocabulario común.
  const voc = { ...a.vocabulario }
  if (n.tipo && !voc.tipos.includes(n.tipo)) voc.tipos = [...voc.tipos, n.tipo]
  const nuevos = n.temas.filter((t) => !voc.temas.includes(t))
  if (nuevos.length) voc.temas = [...voc.temas, ...nuevos]
  return { ...reemplazar(a, n), vocabulario: voc }
}

/** Solo el título del sitio, si nadie lo cambió a mano (EN-10, paso 3). */
export function ponerTitulo(a: ArchivoEnlaces, id: string, titulo: string): ArchivoEnlaces {
  const e = a.enlaces.find((x) => x.id === id)
  const t = titulo.trim().slice(0, 300)
  if (!e || !t || e.titulo || e.deUsuario.includes('titulo')) return a
  return reemplazar(a, { ...e, titulo: t })
}

/** Los pasos que se pueden dar (EN-11). Volver a por ver y Borrar del todo van aparte. */
export function sePuede(desde: EstadoEnlace, hacia: EstadoEnlace): boolean {
  if (desde === hacia) return false
  if (hacia === 'por-ver') return true
  if (enHistorial({ estado: desde })) return false
  return true
}

/**
 * Cambia el estado (EN-5, EN-11) con su fecha: a visto guarda cuándo; al historial (absorbido o descartado), a dónde fue
 * o por qué, y queda en la historia; volver a por ver no borra las fechas de antes (están en la historia).
 */
export function cambiarEstado(
  a: ArchivoEnlaces,
  id: string,
  hacia: EstadoEnlace,
  ahora: number,
  texto?: string | null,
): ArchivoEnlaces {
  const e = a.enlaces.find((x) => x.id === id)
  if (!e || !sePuede(e.estado, hacia)) return a
  const f = fechaDe(ahora)
  const t = texto?.trim().slice(0, 300) || null
  const n: Enlace = { ...e, estado: hacia, cambio: f }
  if (hacia === 'visto' && !e.visto) n.visto = f
  if (hacia === 'absorbido') n.fue = t
  if (hacia === 'descartado') n.porque = t
  // «En uso» también deja su fecha (EN-9); sacarlo de En uso a mano la quita: fue marcarlo de más.
  if (e.estado === 'en-uso' && hacia === 'visto' && e.historia.at(-1)?.estado === 'en-uso')
    n.historia = e.historia.slice(0, -1)
  if (hacia === 'en-uso' || enHistorial({ estado: hacia }) || enHistorial(e))
    n.historia = [...e.historia, { cuando: f, estado: hacia, ...(t ? { porque: t } : {}) }].slice(-200)
  return reemplazar(a, n)
}

/** Dónde se usa uno que ya estaba en uso (EN-9): va en su último paso «en uso», o en uno nuevo si no tenía. */
export function anotarUso(a: ArchivoEnlaces, id: string, fue: string, ahora: number): ArchivoEnlaces {
  const e = a.enlaces.find((x) => x.id === id)
  const t = fue.trim().slice(0, 300)
  if (e?.estado !== 'en-uso' || !t) return a
  const f = fechaDe(ahora)
  const ultimo = e.historia.at(-1)
  if (ultimo?.estado === 'en-uso' && ultimo.porque === t) return a
  const historia =
    ultimo?.estado === 'en-uso' && !ultimo.porque
      ? [...e.historia.slice(0, -1), { ...ultimo, porque: t }]
      : [...e.historia, { cuando: f, estado: 'en-uso' as const, porque: t }].slice(-200)
  return reemplazar(a, { ...e, historia, cambio: f })
}

/** Abrir un enlace (Abrir o Abrir el siguiente, EN-5): uno por ver pasa a visto; los demás no cambian. */
export function marcarAbierto(a: ArchivoEnlaces, id: string, ahora: number): ArchivoEnlaces {
  const e = a.enlaces.find((x) => x.id === id)
  if (e?.estado !== 'por-ver') return a
  return cambiarEstado(a, id, 'visto', ahora)
}

export function borrar(a: ArchivoEnlaces, id: string): ArchivoEnlaces {
  return { ...a, enlaces: a.enlaces.filter((e) => e.id !== id) }
}

/**
 * Los proyectos que cambiaron de carpeta (diseño técnico › Los proyectos de un enlace): para cada carpeta que ya no está,
 * si un solo proyecto se llama igual (sin mayúsculas ni tildes), se cambia la carpeta. Si no hay ninguno o hay dos,
 * queda como está («ya no está»). Devuelve el archivo y si cambió algo.
 */
export function emparejar(
  a: ArchivoEnlaces,
  proyectos: readonly (ProyectoElegible & { otroNombre?: string })[],
): { archivo: ArchivoEnlaces; cambio: boolean } {
  const carpetas = new Set(proyectos.map((p) => p.carpeta))
  let cambio = false
  const enlaces = a.enlaces.map((e) => {
    if (e.proyectos.every((p) => carpetas.has(p.carpeta))) return e
    const nuevos = e.proyectos.map((p) => {
      if (carpetas.has(p.carpeta)) return p
      const c = proyectoPorNombre(proyectos, p.nombre) ?? proyectoPorNombre(proyectos, p.carpeta)
      if (!c || e.proyectos.some((x) => x.carpeta === c.carpeta)) return p
      cambio = true
      return { ...p, carpeta: c.carpeta, nombre: c.nombre }
    })
    return { ...e, proyectos: nuevos }
  })
  return { archivo: cambio ? { ...a, enlaces } : a, cambio }
}

/** El único proyecto con ese nombre (el de la ficha o el de la carpeta), o null si hay ninguno o más de uno. */
export function proyectoPorNombre(
  proyectos: readonly (ProyectoElegible & { otroNombre?: string })[],
  nombre: string,
): ProyectoElegible | null {
  const n = plano(nombre)
  if (!n) return null
  const iguales = proyectos.filter(
    (p) => plano(p.nombre) === n || plano(p.carpeta) === n || (p.otroNombre && plano(p.otroNombre) === n),
  )
  return iguales.length === 1 ? (iguales[0] ?? null) : null
}

/**
 * Junta lo de esta PC con lo que llegó al disco (otra PC que sincroniza la carpeta Ideas, diseño técnico › Datos):
 * enlace por enlace gana el `cambio` más nuevo; los que solo están en uno quedan, salvo que este los haya borrado
 * (`borrados`). La mudanza y el vocabulario se suman.
 */
export function juntar(
  local: ArchivoEnlaces,
  disco: ArchivoEnlaces,
  borrados: ReadonlySet<string>,
): ArchivoEnlaces {
  const porId = new Map(local.enlaces.map((e) => [e.id, e]))
  for (const d of disco.enlaces) {
    if (borrados.has(d.id)) continue
    const l = porId.get(d.id)
    if (!l || d.cambio > l.cambio) porId.set(d.id, d)
  }
  return {
    version: 1,
    vocabulario: {
      tipos: [...new Set([...local.vocabulario.tipos, ...disco.vocabulario.tipos])],
      temas: [...new Set([...local.vocabulario.temas, ...disco.vocabulario.temas])],
    },
    mudanza: {
      plugin: local.mudanza.plugin ?? disco.mudanza.plugin,
      ideas: [...new Set([...local.mudanza.ideas, ...disco.mudanza.ideas])],
      avisoVisto: local.mudanza.avisoVisto || disco.mudanza.avisoVisto,
      etiquetas: { ...disco.mudanza.etiquetas, ...local.mudanza.etiquetas },
      cuentas: local.mudanza.plugin ? local.mudanza.cuentas : disco.mudanza.cuentas,
    },
    enlaces: [...porId.values()].sort((a, b) => b.anotado.localeCompare(a.anotado)),
  }
}

// ───────── Lo que pide la IA por el conector (EN-I2, diseño técnico › El conector) ─────────

/** Desde dónde pide la IA: la conversación del inicio ve todos los enlaces; la de un proyecto, solo los suyos. */
export type AlcanceIa = { tipo: 'inicio' } | { tipo: 'proyecto'; carpeta: string }

export interface PedidoBuscar {
  texto?: string | undefined
  etiqueta?: string | undefined
  historial?: boolean | undefined
  sinResumen?: boolean | undefined
}

/** Cuántos enlaces devuelve `enlaces_buscar` como mucho. */
export const MAXIMO_ENLACES_IA = 30

const alcanza = (e: Enlace, alcance: AlcanceIa) =>
  alcance.tipo === 'inicio' || e.proyectos.some((p) => p.carpeta === alcance.carpeta)

/** Los enlaces que pide la IA, lo más nuevo arriba: cada palabra buscada tiene que estar en alguna parte. */
export function buscarParaIa(a: ArchivoEnlaces, p: PedidoBuscar, alcance: AlcanceIa): Enlace[] {
  const palabras = plano(p.texto ?? '')
    .split(/\s+/)
    .filter(Boolean)
  const etiqueta = plano(p.etiqueta ?? '')
  return a.enlaces
    .filter((e) => {
      if (!alcanza(e, alcance) || (enHistorial(e) && !p.historial)) return false
      if (p.sinResumen && !sinResumen(e)) return false
      if (etiqueta && ![e.tipo ?? '', ...e.temas].some((t) => plano(t) === etiqueta)) return false
      const donde = plano(
        [e.titulo, e.resumen, e.nota, e.url, e.tipo, ...e.temas, e.fue, e.porque].filter(Boolean).join(' '),
      )
      return palabras.every((x) => donde.includes(x))
    })
    .sort((x, y) => y.anotado.localeCompare(x.anotado))
}

const NOMBRE_ESTADO: Record<EstadoEnlace, string> = {
  'por-ver': 'por ver',
  visto: 'visto',
  'en-uso': 'en uso',
  absorbido: 'absorbido',
  descartado: 'descartado',
}

const enUnaLinea = (t: string) => t.replace(/\s+/g, ' ').trim()

/** La ficha corta de un enlace. Desde un proyecto no se nombran los otros a los que está asignado (D-082). */
export function fichaParaIa(e: Enlace, alcance: AlcanceIa): string {
  const datos = [enHistorial(e) ? queFue(e) : NOMBRE_ESTADO[e.estado], e.tipo, e.temas.join(', ')]
  const l = [
    `- ${enUnaLinea(tituloDe(e))} — ${e.url}`,
    `  ${[...datos, `anotado ${e.anotado.slice(0, 10)}`]
      .filter(Boolean)
      .map((x) => enUnaLinea(x ?? ''))
      .join(' · ')}`,
  ]
  if (alcance.tipo === 'inicio') {
    if (e.proyectos.length)
      l.push(
        `  Proyectos: ${e.proyectos.map((p) => (p.detalle ? `${p.nombre} · ${p.detalle}` : p.nombre)).join(', ')}`,
      )
  } else {
    const detalle = e.proyectos.find((p) => p.carpeta === alcance.carpeta)?.detalle
    if (detalle) l.push(`  Para: ${enUnaLinea(detalle)}`)
  }
  if (e.resumen) l.push(`  Resumen: ${enUnaLinea(e.resumen)}`)
  else if (e.noLeido) l.push(`  No se pudo leer: ${enUnaLinea(e.noLeido)}`)
  if (e.nota.trim()) l.push(`  Nota del usuario: ${enUnaLinea(e.nota)}`)
  return l.join('\n')
}

/** El enlace con esa dirección, si la conversación lo puede ver. */
export function enlaceParaIa(a: ArchivoEnlaces, url: string, alcance: AlcanceIa): Enlace | null {
  const e = buscarPorUrl(a, url)
  return e && alcanza(e, alcance) ? e : null
}

export interface FichaIa {
  resumen?: string | undefined
  tipo?: string | undefined
  temas?: string[] | undefined
  proyecto?: string | undefined
  noLeido?: string | undefined
}

/** La etiqueta que ya existe con ese nombre (sin mirar mayúsculas ni tildes), o la nueva tal cual. */
const conocida = (t: string, hay: readonly string[]) => {
  const n = enUnaLinea(t).slice(0, 60)
  return hay.find((x) => plano(x) === plano(n)) ?? n
}

/**
 * Lo que escribió la IA de un enlace (EN-7, EN-12): no pisa nada de `deUsuario`; el proyecto se pone solo si no tiene
 * ninguno, y uno propuesto que el usuario sacó no vuelve (otro distinto, sí). Dice qué puso y qué no, y por qué.
 */
export function aplicarFicha(
  a: ArchivoEnlaces,
  id: string,
  f: FichaIa,
  proyectos: readonly (ProyectoElegible & { otroNombre?: string })[],
  ahora: number,
): { archivo: ArchivoEnlaces; puesto: string[]; no: string[] } {
  const e = a.enlaces.find((x) => x.id === id)
  if (!e) return { archivo: a, puesto: [], no: [] }
  const puesto: string[] = []
  const no: string[] = []
  const n: Enlace = { ...e }
  const libre = (campo: CampoDeUsuario, nombre: string) => {
    if (!e.deUsuario.includes(campo)) return true
    no.push(`${nombre}: lo puso el usuario`)
    return false
  }
  const resumen = f.resumen?.trim()
  if (resumen && libre('resumen', 'el resumen')) {
    n.resumen = resumen.slice(0, LARGO_RESUMEN)
    n.noLeido = null
    puesto.push('el resumen')
  }
  const noLeido = f.noLeido?.trim()
  if (noLeido) {
    if (n.resumen) no.push('que no se pudo leer: ya tiene resumen')
    else {
      n.noLeido = enUnaLinea(noLeido).slice(0, 300)
      puesto.push('que no se pudo leer')
    }
  }
  if (f.tipo?.trim() && libre('tipo', 'el tipo')) {
    n.tipo = conocida(f.tipo, a.vocabulario.tipos)
    puesto.push('el tipo')
  }
  const temas = [
    ...new Set((f.temas ?? []).filter((t) => t.trim()).map((t) => conocida(t, a.vocabulario.temas))),
  ]
  if (temas.length && libre('temas', 'los temas')) {
    n.temas = temas.slice(0, MAX_TEMAS)
    puesto.push('los temas')
  }
  if (f.proyecto?.trim()) {
    const p = proyectoPorNombre(proyectos, f.proyecto)
    // Lo propuesto por el plugin viejo puede traer el detalle: «Alfa · Diseño».
    const antes = [...(e.propuestosAntes ?? []), ...(e.propuesto ? [e.propuesto] : [])]
    const yaPropuesto = (x: ProyectoElegible) =>
      antes.some((a) => [plano(x.nombre), plano(x.carpeta)].includes(plano(a.split('·')[0] ?? '')))
    if (e.proyectos.length) no.push('el proyecto: ya tiene')
    else if (!p) no.push(`el proyecto: no hay uno solo que se llame «${enUnaLinea(f.proyecto)}»`)
    else if (yaPropuesto(p)) no.push('el proyecto: el usuario ya lo sacó')
    else {
      n.proyectos = [{ carpeta: p.carpeta, nombre: p.nombre }]
      if (e.propuesto) n.propuestosAntes = antes.slice(-50)
      n.propuesto = p.nombre
      puesto.push('el proyecto')
    }
  }
  if (!puesto.length) return { archivo: a, puesto, no }
  n.cambio = fechaDe(ahora)
  const voc = { ...a.vocabulario }
  if (n.tipo && !voc.tipos.includes(n.tipo)) voc.tipos = [...voc.tipos, n.tipo]
  const nuevos = n.temas.filter((t) => !voc.temas.includes(t))
  if (nuevos.length) voc.temas = [...voc.temas, ...nuevos]
  return { archivo: { ...reemplazar(a, n), vocabulario: voc }, puesto, no }
}
