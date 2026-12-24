// Cómo la app le habla a la Iridium de tu PC (frente Android, D-255 y D-297; `diseno-tecnico.md` › Qué expone): por
// HTTPS en la Wi-Fi de la casa, con el certificado propio de la PC fijado por su huella (T-208, `cifrado.ts`) y la
// clave que recibió al emparejar. Prueba las direcciones de la PC en orden (la que anduvo la última vez, primero) y se
// rinde a los cinco segundos; si ninguna contesta, la busca en la red (T-209, `buscar.ts`) por si cambió de dirección.
// Si tampoco aparece, la PC «no responde»: también si alguien en la red se hace pasar por ella con otro certificado.
import type {
  AnterioresCelular,
  AppEnLaPc,
  AppsCelular,
  BandejaCelular,
  ConversacionCelular,
  DisenoCelular,
  EventoCelular,
  FrentesCelular,
  IdeaEntera,
  IdeasCelular,
  ImagenMaquetaCelular,
  LeidaCelular,
  MotivoEmparejar,
  PedidoAvance,
  PedidoConversacion,
  PedidoDecidirIdea,
  PedidoError,
  PedidoIdea,
  PedidoRespuesta,
  PreguntaEntera,
  ProyectoAbierto,
  ProyectosCelular,
  RespuestaEmparejar,
  ResultadoAvance,
  ResultadoConversacion,
  ResultadoDecidirIdea,
  ResultadoErrorCelular,
  ResultadoIdeaCelular,
  ResultadoRespuesta,
  Yo,
} from '@iridium/src/compartido/celular'
import { buscarMiPc, buscarParaEmparejar } from './buscar'
import { confiarEn, esHuella, huellaQuePresenta } from './cifrado'
import { escucharFlujo } from './escucha'
import { contesto, insistir } from './presencia'

/** El puerto de costumbre del servidor del celular (`PUERTO_CELULAR` en la PC). */
export const PUERTO = 47322
/** Las direcciones que recuerda: la nueva adelante y las viejas atrás, por si la PC vuelve a la de antes. */
const MAXIMO_DIRECCIONES = 4

/** Lo que espera cada pedido antes de probar la dirección siguiente (definición: con la PC, en menos de 5 s). */
const ESPERA_MS = 5000
/** Una idea entera trae sus fotos, que la PC achica al darlas (T-320). */
const ESPERA_IDEA_MS = 12_000
/** Una idea con fotos tarda más en subir por la Wi-Fi. */
const ESPERA_FOTOS_MS = 30_000
/** Un mensaje a la IA: la PC puede tardar hasta 15 s en mirar GitHub antes (D-172). */
const ESPERA_MENSAJE_MS = 20_000
/** Una maqueta que la PC dibuja por primera vez (T-274): puede esperar en la fila de las otras. */
const ESPERA_DIBUJO_MS = 40_000

/** Con quién está emparejado el celular: lo guarda `guardado.ts`. */
export interface Vinculo {
  /** `ip:puerto`, la que anduvo última primero. */
  direcciones: string[]
  clave: string
  /** El nombre de la PC. */
  pc: string | null
  /**
   * La huella del certificado de la PC (T-208): la app habla solo con la que la tiene. null en un vínculo de antes de
   * 0.6: se toma la que presenta la PC la primera vez.
   */
  certificado: string | null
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

/**
 * Lo que trae el QR de Ajustes › Celular: `iridium://emparejar?pc=ip:puerto,ip:puerto&codigo=…&nombre=…&cert=…`
 * (`cert`, la huella del certificado de la PC, T-208).
 */
export function leerQr(
  texto: string,
): { direcciones: string[]; codigo: string; nombre: string | null; certificado: string | null } | null {
  const m = /^iridium:\/\/emparejar\?(.*)$/i.exec(texto.trim())
  if (!m) return null
  const datos = new URLSearchParams(m[1])
  const direcciones = (datos.get('pc') ?? '')
    .split(',')
    .map((d) => normalizarDireccion(d))
    .filter((d): d is string => d !== null)
  const codigo = normalizarCodigo(datos.get('codigo') ?? '')
  if (direcciones.length === 0 || codigo.length !== 6) return null
  const cert = datos.get('cert')?.toLowerCase()
  return { direcciones, codigo, nombre: datos.get('nombre'), certificado: esHuella(cert) ? cert : null }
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

/** La huella que se aprendió en esta sesión para un vínculo de antes de 0.6 (sin la huella guardada). */
let aprendida: { clave: string; huella: string } | null = null

/** La huella del certificado de la PC de este vínculo; null si todavía no se sabe (un vínculo de antes de 0.6). */
export function certificadoDe(v: Vinculo): string | null {
  if (v.certificado) return v.certificado
  return aprendida?.clave === v.clave ? aprendida.huella : null
}

/** El vínculo con su huella (si ya la tenía, el mismo). */
function conCertificado(v: Vinculo, huella: string): Vinculo {
  return v.certificado === huella ? v : { ...v, certificado: huella }
}

/**
 * Antes de hablarle a `d`: la huella con la que se le habla (la del vínculo o, si no se sabe, la que presenta `d`, que
 * queda como la aprendida solo si la PC después acepta la clave). null si no contesta cifrado.
 */
async function prepararCifrado(v: Vinculo, d: string): Promise<string | null> {
  const h = certificadoDe(v) ?? (await huellaQuePresenta(d))
  if (!h) return null
  await confiarEn(h)
  return h
}

/** Como `recorrerLaRed`, insistiendo si lo que falló no dice que la PC se fue (T-324, `presencia.ts`). */
const porLaRed = <T>(v: Vinculo, intentar: (d: string) => Promise<T | undefined>) =>
  insistir(() => recorrerLaRed(v, intentar))

/**
 * Prueba `intentar` en cada dirección conocida; si ninguna contesta (`undefined`), busca la PC en la red y la prueba
 * en las que encontró. Devuelve lo que dio, dónde y con qué certificado, o null si la PC no aparece.
 */
async function recorrerLaRed<T>(
  v: Vinculo,
  intentar: (d: string) => Promise<T | undefined>,
): Promise<{ hecho: T; direccion: string; certificado: string } | null> {
  const una = async (d: string) => {
    const certificado = await prepararCifrado(v, d)
    if (!certificado) return null
    const hecho = await intentar(d).catch((e: unknown) => {
      // Contestó, aunque sea que no.
      contesto()
      throw e
    })
    if (hecho === undefined) return null
    contesto()
    if (!v.certificado) aprendida = { clave: v.clave, huella: certificado }
    return { hecho, direccion: d, certificado }
  }
  const probadas = direccionesDe(v)
  for (const d of probadas) {
    const r = await una(d)
    if (r) return r
  }
  for (const d of await buscarMiPc(v)) {
    if (probadas.includes(d)) continue
    const r = await una(d)
    if (r) {
      encontrada = { clave: v.clave, direccion: d }
      return r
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

/**
 * Manda el código a la PC (a cada dirección, en orden, hasta que una conteste). `certificado`: la huella del QR; sin
 * ella, la que presenta cada dirección (la primera vez, T-208).
 */
export async function emparejar(
  direcciones: string[],
  codigo: string,
  nombre: string,
  modelo: string | null,
  certificado: string | null = null,
): Promise<ResultadoEmparejar> {
  for (const d of direcciones) {
    const huella = certificado ?? (await huellaQuePresenta(d))
    if (!huella) continue
    let r: Response
    try {
      await confiarEn(huella)
      r = await conEspera(`https://${d}/api/emparejar`, {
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
          certificado: huella,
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
  certificado: string | null = null,
): Promise<ResultadoEmparejar> {
  if (direcciones.length > 0) {
    const r = await emparejar(direcciones, codigo, nombre, modelo, certificado)
    if (r.tipo === 'ok' || r.motivo !== 'sin-pc') return r
  }
  const vistas = (await buscarParaEmparejar()).filter((p) => !direcciones.includes(p.direccion))
  let ultimo: ResultadoEmparejar = { tipo: 'no', motivo: 'sin-pc' }
  for (const p of vistas) {
    ultimo = await emparejar([p.direccion], codigo, nombre, modelo, certificado)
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
async function pedir<T>(
  v: Vinculo,
  ruta: string,
  espera = ESPERA_MS,
): Promise<{ datos: T; vinculo: Vinculo }> {
  const r = await porLaRed(v, async (d) => {
    let r: Response
    try {
      r = await conEspera(`https://${d}${ruta}`, { headers: { Authorization: `Bearer ${v.clave}` } }, espera)
    } catch {
      return undefined
    }
    if (r.status === 401) throw new NoEmparejado()
    // Lo que la PC no tiene (una Iridium de antes que no conoce el pedido, o un proyecto que ya no está).
    if (r.status === 404) throw new Rechazado(404)
    if (!r.ok) throw new Error(`La PC contestó ${r.status}`)
    return (await r.json()) as T
  })
  if (!r) throw new SinPc()
  return { datos: r.hecho, vinculo: conCertificado(conPrimera(v, r.direccion), r.certificado) }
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
        `https://${d}${ruta}`,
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
const caminoDeIdea = (lugar: string, codigo: string) =>
  `/api/ideas/${encodeURIComponent(lugar)}/${encodeURIComponent(codigo)}`
/** Una idea entera (T-320); null si ya no está en la PC. */
export async function pedirIdea(v: Vinculo, lugar: string, codigo: string): Promise<IdeaEntera | null> {
  try {
    return (await pedir<IdeaEntera>(v, caminoDeIdea(lugar, codigo), ESPERA_IDEA_MS)).datos
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/** Aprobar, rechazar o comentar una idea (T-320). */
export const enviarDecision = (v: Vinculo, lugar: string, codigo: string, p: PedidoDecidirIdea) =>
  enviar<ResultadoDecidirIdea>(v, caminoDeIdea(lugar, codigo), p)
export const enviarRespuesta = (v: Vinculo, id: string, codigo: string, p: PedidoRespuesta) =>
  enviar<ResultadoRespuesta>(
    v,
    `/api/preguntas/${encodeURIComponent(id)}/${encodeURIComponent(codigo)}/respuesta`,
    p,
    p.fotos?.length ? ESPERA_FOTOS_MS : ESPERA_MS,
  )
export const enviarIdea = (v: Vinculo, p: PedidoIdea) =>
  enviar<ResultadoIdeaCelular>(v, '/api/ideas', p, p.fotos.length ? ESPERA_FOTOS_MS : ESPERA_MS)
/** Algo que falló en la app, al registro de la PC (T-226). */
export const enviarError = (v: Vinculo, p: PedidoError) => enviar<ResultadoErrorCelular>(v, '/api/errores', p)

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
/** Las apps de tus proyectos (T-236); una PC con Iridium de antes no las conoce: entonces `null`. */
export async function pedirApps(v: Vinculo): Promise<AppsCelular | null> {
  try {
    return (await pedir<AppsCelular>(v, '/api/apps')).datos
  } catch (e) {
    if (e instanceof NoEmparejado || e instanceof SinPc) throw e
    return null
  }
}
/** La conversación de un proyecto o, con `frente`, la de ese frente en paralelo (T-320). */
const caminoDeConversacion = (id: string, frente: string | null) =>
  `/api/conversaciones/${encodeURIComponent(id)}${frente === null ? '' : `/frentes/${encodeURIComponent(frente)}`}`
/**
 * La conversación de un proyecto (T-267); null si la Iridium de la PC todavía no la ofrece (o el proyecto ya no está).
 */
export async function pedirConversacion(
  v: Vinculo,
  id: string,
  frente: string | null = null,
): Promise<ConversacionCelular | null> {
  try {
    return (await pedir<ConversacionCelular>(v, caminoDeConversacion(id, frente))).datos
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/**
 * Las conversaciones guardadas de un proyecto, para el reloj (T-267); null si la Iridium de la PC todavía no las da (o
 * el proyecto ya no está).
 */
export async function pedirAnteriores(v: Vinculo, id: string): Promise<AnterioresCelular | null> {
  try {
    return (await pedir<AnterioresCelular>(v, `/api/conversaciones/${encodeURIComponent(id)}/anteriores`))
      .datos
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/** Otra conversación del proyecto, para leerla (T-267); null si ya no está (o la PC no la da). */
export async function pedirLeida(v: Vinculo, id: string, conversacion: string): Promise<LeidaCelular | null> {
  try {
    return (
      await pedir<LeidaCelular>(
        v,
        `/api/conversaciones/${encodeURIComponent(id)}/anteriores/${encodeURIComponent(conversacion)}`,
      )
    ).datos
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/**
 * Escribirle a la IA, Continuar, Detener, la cola (T-267), el modelo o seguir otra (T-320). Con fotos espera más, como
 * una idea; un mensaje también: antes, la PC pone al día el proyecto con GitHub o la copia del frente.
 */
export const enviarConversacion = (v: Vinculo, id: string, frente: string | null, p: PedidoConversacion) =>
  enviar<ResultadoConversacion>(
    v,
    caminoDeConversacion(id, frente),
    p,
    p.fotos?.length ? ESPERA_FOTOS_MS : p.accion === 'enviar' ? ESPERA_MENSAJE_MS : ESPERA_MS,
  )
/** Los frentes de un proyecto con su camino (T-320); null si la PC no los da (o el proyecto ya no está). */
export async function pedirFrentes(v: Vinculo, id: string): Promise<FrentesCelular | null> {
  try {
    return (await pedir<FrentesCelular>(v, `/api/frentes/${encodeURIComponent(id)}`)).datos
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/** Las maquetas de un proyecto (T-274); null si la Iridium de la PC todavía no las da (o el proyecto ya no está). */
export async function pedirDiseno(v: Vinculo, id: string): Promise<DisenoCelular | null> {
  try {
    return (await pedir<DisenoCelular>(v, `/api/diseno/${encodeURIComponent(id)}`)).datos
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/**
 * Una maqueta dibujada en la PC (T-274), chica para la lista o entera para mirarla; null si no se pudo dibujar o ya no
 * está. La PC puede tardar en dibujarla la primera vez: se la espera más.
 */
export async function pedirImagenMaqueta(
  v: Vinculo,
  id: string,
  archivo: string,
  tam: 'mini' | 'entera',
): Promise<string | null> {
  try {
    const r = await pedir<ImagenMaquetaCelular>(
      v,
      `/api/diseno/${encodeURIComponent(id)}/${tam}/${encodeURIComponent(archivo)}`,
      ESPERA_DIBUJO_MS,
    )
    return r.datos.imagen
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
/**
 * Una imagen o una maqueta que nombra la IA en una conversación (T-322), en chico o entera; null si la PC no la tiene o
 * no pudo. Una maqueta la dibuja la PC: se la espera más.
 */
export async function pedirImagenDelChat(
  v: Vinculo,
  id: string,
  frente: string | null,
  ruta: string,
  tam: 'mini' | 'entera',
): Promise<string | null> {
  try {
    const r = await pedir<ImagenMaquetaCelular>(
      v,
      `${caminoDeConversacion(id, frente)}/imagenes/${tam}/${encodeURIComponent(ruta)}`,
      ESPERA_DIBUJO_MS,
    )
    return r.datos.imagen
  } catch (e) {
    if (e instanceof Rechazado && e.estado === 404) return null
    throw e
  }
}
export const pedirProyecto = (v: Vinculo, id: string) =>
  pedir<ProyectoAbierto>(v, `/api/proyectos/${encodeURIComponent(id)}`)
/** Prender, apagar o frenar el avance solo de un proyecto (T-320). Frenar espera a que la IA se detenga. */
export const enviarAvance = (v: Vinculo, id: string, p: PedidoAvance) =>
  enviar<ResultadoAvance>(v, `/api/proyectos/${encodeURIComponent(id)}/avance`, p, ESPERA_MENSAJE_MS)

/**
 * Escucha lo que cambia en la PC (`/api/eventos`) mientras la app está abierta. Si se corta, o queda muerta sin
 * avisar (sin el latido de la PC), vuelve a intentar; al volver a conectar, `alConectado` (Q-470: lo que cambió en el
 * medio, como un «Trabajando», se perdía). Devuelve con qué dejar de escuchar.
 */
export function escucharCambios(
  v: Vinculo,
  alCambio: (e: EventoCelular) => void,
  alQuitado: () => void,
  alConectado: () => void = () => {},
  alCaido: () => void = () => {},
): () => void {
  return escucharFlujo<EventoCelular>({
    alCambio,
    alQuitado,
    alConectado,
    alCaido,
    abrir: async (corte) => {
      // Todavía sin la huella (un vínculo de antes de 0.6): la aprende el primer pedido; se reintenta después.
      const huella = certificadoDe(v)
      if (!huella) return null
      await confiarEn(huella)
      // La dirección de ahora: si la PC apareció en otra, la escucha la sigue ahí.
      return fetch(`https://${direccionesDe(v)[0]}/api/eventos`, {
        headers: { Authorization: `Bearer ${v.clave}` },
        signal: corte,
      })
    },
  })
}
