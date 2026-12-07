// Cómo la app le habla a la Iridium de tu PC (frente Android, D-255 y D-297; `diseno-tecnico.md` › Qué expone): por
// HTTP en la Wi-Fi de la casa, con la clave que recibió al emparejar. Prueba las direcciones de la PC en orden (la que
// anduvo la última vez, primero) y se rinde a los cinco segundos; si ninguna contesta, la busca en la red (T-209,
// `buscar.ts`) por si cambió de dirección. Si tampoco aparece, la PC «no responde».
import type {
  AppEnLaPc,
  BandejaCelular,
  EventoCelular,
  IdeasCelular,
  MotivoEmparejar,
  PedidoIdea,
  PedidoRespuesta,
  PreguntaEntera,
  ProyectoAbierto,
  ProyectosCelular,
  RespuestaEmparejar,
  ResultadoIdeaCelular,
  ResultadoRespuesta,
  Yo,
} from '@iridium/src/compartido/celular'
import { buscarMiPc, buscarParaEmparejar } from './buscar'

/** El puerto de costumbre del servidor del celular (`PUERTO_CELULAR` en la PC). */
export const PUERTO = 47322
/** Las direcciones que recuerda: la nueva adelante y las viejas atrás, por si la PC vuelve a la de antes. */
const MAXIMO_DIRECCIONES = 4

/** Lo que espera cada pedido antes de probar la dirección siguiente (definición: con la PC, en menos de 5 s). */
const ESPERA_MS = 5000
/** Una idea con fotos tarda más en subir por la Wi-Fi. */
const ESPERA_FOTOS_MS = 30_000

/** Con quién está emparejado el celular: lo guarda `guardado.ts`. */
export interface Vinculo {
  /** `ip:puerto`, la que anduvo última primero. */
  direcciones: string[]
  clave: string
  /** El nombre de la PC. */
  pc: string | null
}

/** La PC no contestó en ninguna de sus direcciones. */
export class SinPc extends Error {
  constructor() {
    super('La PC no responde')
  }
}

/** La PC no aceptó lo que se mandó (la forma o el tamaño): reintentarlo no cambia nada. */
export class Rechazado extends Error {
  constructor(readonly estado: number) {
    super(`La PC no lo aceptó (${estado})`)
  }
}

/** La PC contestó que este celular ya no está emparejado (lo quitaron en Ajustes › Celular). */
export class NoEmparejado extends Error {
  constructor() {
    super('No emparejado')
  }
}

/** Lo que trae el QR de Ajustes › Celular: `iridium://emparejar?pc=ip:puerto,ip:puerto&codigo=…&nombre=…`. */
export function leerQr(
  texto: string,
): { direcciones: string[]; codigo: string; nombre: string | null } | null {
  const m = /^iridium:\/\/emparejar\?(.*)$/i.exec(texto.trim())
  if (!m) return null
  const datos = new URLSearchParams(m[1])
  const direcciones = (datos.get('pc') ?? '')
    .split(',')
    .map((d) => normalizarDireccion(d))
    .filter((d): d is string => d !== null)
  const codigo = normalizarCodigo(datos.get('codigo') ?? '')
  if (direcciones.length === 0 || codigo.length !== 6) return null
  return { direcciones, codigo, nombre: datos.get('nombre') }
}

/** Lo que escribió la persona como `ip:puerto` (sin puerto, el de costumbre); null si no parece una dirección. */
export function normalizarDireccion(texto: string): string | null {
  const t = texto
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
  const m = /^(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{1,5}))?$/.exec(t)
  if (!m?.[1]) return null
  if (m[1].split('.').some((n) => Number(n) > 255)) return null
  const puerto = m[2] ? Number(m[2]) : PUERTO
  if (puerto < 1 || puerto > 65535) return null
  return `${m[1]}:${puerto}`
}

/** El código como se compara: en mayúsculas y sin espacios ni guiones. */
export function normalizarCodigo(texto: string): string {
  return texto.toUpperCase().replace(/[\s-]+/g, '')
}

/** La dirección donde se encontró la PC en esta sesión (aunque el vínculo guardado todavía no la tenga). */
let encontrada: { clave: string; direccion: string } | null = null

/** Las direcciones a probar, en orden: la encontrada en esta sesión primero. */
export function direccionesDe(v: Vinculo): string[] {
  if (encontrada?.clave !== v.clave) return v.direcciones
  const d = encontrada.direccion
  return [d, ...v.direcciones.filter((x) => x !== d)]
}

/** El vínculo con `d` adelante (si ya estaba adelante, el mismo). */
function conPrimera(v: Vinculo, d: string): Vinculo {
  if (v.direcciones[0] === d) return v
  return { ...v, direcciones: [d, ...v.direcciones.filter((x) => x !== d)].slice(0, MAXIMO_DIRECCIONES) }
}

/**
 * Prueba `intentar` en cada dirección conocida; si ninguna contesta (`undefined`), busca la PC en la red y la prueba
 * en las que encontró. Devuelve lo que dio y dónde, o null si la PC no aparece.
 */
async function porLaRed<T>(
  v: Vinculo,
  intentar: (d: string) => Promise<T | undefined>,
): Promise<{ hecho: T; direccion: string } | null> {
  const probadas = direccionesDe(v)
  for (const d of probadas) {
    const hecho = await intentar(d)
    if (hecho !== undefined) return { hecho, direccion: d }
  }
  for (const d of await buscarMiPc(v)) {
    if (probadas.includes(d)) continue
    const hecho = await intentar(d)
    if (hecho !== undefined) {
      encontrada = { clave: v.clave, direccion: d }
      return { hecho, direccion: d }
    }
  }
  return null
}

async function conEspera(url: string, o: RequestInit, espera = ESPERA_MS): Promise<Response> {
  const corte = new AbortController()
  const t = setTimeout(() => corte.abort(), espera)
  try {
    return await fetch(url, { ...o, signal: corte.signal, cache: 'no-store' })
  } finally {
    clearTimeout(t)
  }
}

export type ResultadoEmparejar =
  | { tipo: 'ok'; vinculo: Vinculo }
  | { tipo: 'no'; motivo: MotivoEmparejar | 'sin-pc' | 'frenado' }

/** Manda el código a la PC (a cada dirección, en orden, hasta que una conteste). */
export async function emparejar(
  direcciones: string[],
  codigo: string,
  nombre: string,
  modelo: string | null,
): Promise<ResultadoEmparejar> {
  for (const d of direcciones) {
    let r: Response
    try {
      r = await conEspera(`http://${d}/api/emparejar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo, nombre, ...(modelo ? { modelo } : {}) }),
      })
    } catch {
      continue
    }
    if (r.status === 429) return { tipo: 'no', motivo: 'frenado' }
    const cuerpo = (await r.json().catch(() => ({}))) as Partial<RespuestaEmparejar> & {
      motivo?: MotivoEmparejar
    }
    if (r.ok && cuerpo.clave)
      return {
        tipo: 'ok',
        vinculo: {
          direcciones: [d, ...direcciones.filter((x) => x !== d)],
          clave: cuerpo.clave,
          pc: cuerpo.pc ?? null,
        },
      }
    return { tipo: 'no', motivo: cuerpo.motivo ?? 'equivocado' }
  }
  return { tipo: 'no', motivo: 'sin-pc' }
}

/**
 * Emparejar con las direcciones que se conocen (las del QR o la escrita) y, si ninguna contesta o no hay ninguna,
 * con la PC que está mostrando un código en la red (T-209).
 */
export async function emparejarBuscando(
  direcciones: string[],
  codigo: string,
  nombre: string,
  modelo: string | null,
): Promise<ResultadoEmparejar> {
  if (direcciones.length > 0) {
    const r = await emparejar(direcciones, codigo, nombre, modelo)
    if (r.tipo === 'ok' || r.motivo !== 'sin-pc') return r
  }
  const vistas = (await buscarParaEmparejar()).filter((p) => !direcciones.includes(p.direccion))
  let ultimo: ResultadoEmparejar = { tipo: 'no', motivo: 'sin-pc' }
  for (const p of vistas) {
    ultimo = await emparejar([p.direccion], codigo, nombre, modelo)
    if (ultimo.tipo === 'ok')
      return { tipo: 'ok', vinculo: { ...ultimo.vinculo, pc: ultimo.vinculo.pc ?? p.datos.nombre } }
    // Con dos PC mostrando un código, el equivocado de una no corta: se prueba la otra.
    if (ultimo.motivo === 'frenado') return ultimo
  }
  return ultimo
}

/**
 * Un pedido con la clave. Devuelve lo que contestó la PC y, si anduvo con otra dirección que la primera, el vínculo
 * con esa adelante (para guardarlo).
 */
async function pedir<T>(v: Vinculo, ruta: string): Promise<{ datos: T; vinculo: Vinculo }> {
  const r = await porLaRed(v, async (d) => {
    let r: Response
    try {
      r = await conEspera(`http://${d}${ruta}`, { headers: { Authorization: `Bearer ${v.clave}` } })
    } catch {
      return undefined
    }
    if (r.status === 401) throw new NoEmparejado()
    if (!r.ok) throw new Error(`La PC contestó ${r.status}`)
    return (await r.json()) as T
  })
  if (!r) throw new SinPc()
  return { datos: r.hecho, vinculo: conPrimera(v, r.direccion) }
}

/**
 * Un envío con la clave (contestar, anotar). Lo que la PC contesta con 200 o 409 es su respuesta («guardada» o por qué
 * no); otra cosa que no sea «no emparejado» es un rechazo que no se arregla reintentando.
 */
async function enviar<T>(v: Vinculo, ruta: string, cuerpo: unknown, espera = ESPERA_MS): Promise<T> {
  const texto = JSON.stringify(cuerpo)
  const r = await porLaRed(v, async (d) => {
    let r: Response
    try {
      r = await conEspera(
        `http://${d}${ruta}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${v.clave}`, 'Content-Type': 'application/json' },
          body: texto,
        },
        espera,
      )
    } catch {
      return undefined
    }
    if (r.status === 401) throw new NoEmparejado()
    if (r.ok || r.status === 409) return (await r.json()) as T
    // Mucho que esperar (la PC frena los rechazos) o un error suyo: se reintenta después.
    if (r.status === 429 || r.status >= 500) throw new SinPc()
    throw new Rechazado(r.status)
  })
  if (!r) throw new SinPc()
  return r.hecho
}

export const pedirYo = (v: Vinculo) => pedir<Yo>(v, '/api/yo')
export const pedirBandeja = (v: Vinculo) => pedir<BandejaCelular>(v, '/api/bandeja')
export const pedirPregunta = (v: Vinculo, id: string, codigo: string) =>
  pedir<PreguntaEntera>(v, `/api/preguntas/${encodeURIComponent(id)}/${encodeURIComponent(codigo)}`)
/** Las ideas de un proyecto, o las sueltas (`sueltas`). */
export const pedirIdeas = (v: Vinculo, id: string) =>
  pedir<IdeasCelular>(v, `/api/ideas/${encodeURIComponent(id)}`)
export const enviarRespuesta = (v: Vinculo, id: string, codigo: string, p: PedidoRespuesta) =>
  enviar<ResultadoRespuesta>(
    v,
    `/api/preguntas/${encodeURIComponent(id)}/${encodeURIComponent(codigo)}/respuesta`,
    p,
  )
export const enviarIdea = (v: Vinculo, p: PedidoIdea) =>
  enviar<ResultadoIdeaCelular>(v, '/api/ideas', p, p.fotos.length ? ESPERA_FOTOS_MS : ESPERA_MS)

/** Un identificador para cada envío: si la PC lo recibe dos veces, lo hace una. */
export function nuevoIdPedido(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}
export const pedirProyectos = (v: Vinculo) => pedir<ProyectosCelular>(v, '/api/proyectos')
/** La versión de la app que tiene la PC (AN-I4); una PC con Iridium viejo no la conoce: entonces no hay ninguna. */
export async function pedirApp(v: Vinculo): Promise<AppEnLaPc> {
  try {
    return (await pedir<AppEnLaPc>(v, '/api/app')).datos
  } catch (e) {
    if (e instanceof NoEmparejado || e instanceof SinPc) throw e
    return { app: null }
  }
}
export const pedirProyecto = (v: Vinculo, id: string) =>
  pedir<ProyectoAbierto>(v, `/api/proyectos/${encodeURIComponent(id)}`)

/**
 * Escucha lo que cambia en la PC (`/api/eventos`) mientras la app está abierta y, si se corta, vuelve a intentar cada
 * diez segundos. Devuelve con qué dejar de escuchar.
 */
export function escucharCambios(
  v: Vinculo,
  alCambio: (e: EventoCelular) => void,
  alQuitado: () => void,
): () => void {
  let vivo = true
  let corte: AbortController | null = null
  const una = async () => {
    corte = new AbortController()
    // La dirección de ahora: si la PC apareció en otra, la escucha la sigue ahí.
    const r = await fetch(`http://${direccionesDe(v)[0]}/api/eventos`, {
      headers: { Authorization: `Bearer ${v.clave}` },
      signal: corte.signal,
    })
    if (r.status === 401) {
      alQuitado()
      vivo = false
      return
    }
    const lector = r.body?.getReader()
    if (!r.ok || !lector) return
    const texto = new TextDecoder()
    let resto = ''
    for (;;) {
      const { value, done } = await lector.read()
      if (done) return
      resto += texto.decode(value, { stream: true })
      const partes = resto.split('\n\n')
      resto = partes.pop() ?? ''
      for (const p of partes) {
        const datos = /^data: (.*)$/m.exec(p)?.[1]
        if (/^event: cambio$/m.test(p) && datos) {
          try {
            alCambio(JSON.parse(datos) as EventoCelular)
          } catch {
            // Un evento roto no corta la escucha.
          }
        }
      }
    }
  }
  void (async () => {
    while (vivo) {
      await una().catch(() => {})
      if (!vivo) return
      await new Promise((listo) => setTimeout(listo, 10_000))
    }
  })()
  return () => {
    vivo = false
    corte?.abort()
  }
}
