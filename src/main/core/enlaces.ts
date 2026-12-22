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
  type MudanzaEnlaces,
  type ProyectoDeEnlace,
  type ProyectoElegible,
  plano,
  type ResultadoAnotar,
  TIPOS_DE_PARTIDA,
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
  if (enHistorial({ estado: hacia }) || enHistorial(e))
    n.historia = [...e.historia, { cuando: f, estado: hacia, ...(t ? { porque: t } : {}) }].slice(-200)
  return reemplazar(a, n)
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
