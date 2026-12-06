// Las reglas del celular (frente Android, D-255; `modulos/android/diseno-tecnico.md` › Emparejar): el código de
// emparejar, su vencimiento y sus intentos, la huella de la clave y quién puede hablarle al servidor. Sin disco, sin red
// y sin reloj propio: el reloj y el azar llegan de afuera, para probarlo.
import { createHash, timingSafeEqual } from 'node:crypto'
import { resolve } from 'node:path'

/** Sin los que se confunden (O, 0, I, 1): 24 letras y 8 números, 32 en total. */
export const ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const LARGO_CODIGO = 6
/** El código vale cinco minutos… */
export const VIGENCIA_CODIGO_MS = 5 * 60_000
/** …y aguanta cinco intentos fallidos: al quinto se borra. */
export const INTENTOS_CODIGO = 5
/** La clave del celular: 256 bits. */
export const BYTES_CLAVE = 32
/** El puerto del servidor del celular, solo en la PC (127.0.0.1). */
export const PUERTO_CELULAR = 47322

/** Un código nuevo con `azar` (bytes al azar; `randomBytes` de costumbre). 256 es múltiplo de 32: sin sesgo. */
export function nuevoCodigo(azar: (n: number) => Uint8Array): string {
  return [...azar(LARGO_CODIGO)].map((b) => ALFABETO_CODIGO[b % ALFABETO_CODIGO.length]).join('')
}

/** Lo que escribió la persona, como se compara: en mayúsculas y sin espacios ni guiones. */
export function normalizarCodigo(texto: string): string {
  return texto.toUpperCase().replace(/[\s-]+/g, '')
}

/** El código como se muestra en la PC: en dos grupos de tres («K7Q 4MZ»). */
export function codigoALaVista(codigo: string): string {
  return `${codigo.slice(0, 3)} ${codigo.slice(3)}`
}

/** El código que se está mostrando en la PC. Vive solo en memoria. */
export interface CodigoVigente {
  codigo: string
  /** Cuándo vence (ms desde 1970). */
  vence: number
  fallidos: number
}

export function codigoVigente(codigo: string, ahora: number): CodigoVigente {
  return { codigo, vence: ahora + VIGENCIA_CODIGO_MS, fallidos: 0 }
}

export type ResultadoCodigo =
  /** Coincide: se usa y se borra. */
  | { tipo: 'ok'; queda: null }
  /** No hay código (nadie tocó Emparejar, se canceló o ya se usó). */
  | { tipo: 'sin-codigo'; queda: null }
  | { tipo: 'vencido'; queda: null }
  /** No coincide: suma un intento; al quinto se borra (`queda` null). */
  | { tipo: 'equivocado'; queda: CodigoVigente | null }

/** Compara lo que mandó el celular con el código vigente y dice cómo queda el código. */
export function probarCodigo(vigente: CodigoVigente | null, texto: string, ahora: number): ResultadoCodigo {
  if (!vigente) return { tipo: 'sin-codigo', queda: null }
  if (ahora >= vigente.vence) return { tipo: 'vencido', queda: null }
  if (iguales(normalizarCodigo(texto), vigente.codigo)) return { tipo: 'ok', queda: null }
  const fallidos = vigente.fallidos + 1
  return { tipo: 'equivocado', queda: fallidos >= INTENTOS_CODIGO ? null : { ...vigente, fallidos } }
}

/** Lo que la PC guarda de la clave: su huella, nunca la clave. */
export function huellaDeClave(clave: string): string {
  return createHash('sha256').update(clave, 'utf8').digest('hex')
}

/** Si la clave que llegó es la del celular emparejado (sin dar pistas por el tiempo que tarda). */
export function claveValida(clave: string | null, huella: string | null): boolean {
  if (!clave || !huella) return false
  return iguales(huellaDeClave(clave), huella)
}

function iguales(a: string, b: string): boolean {
  const x = Buffer.from(a, 'utf8')
  const y = Buffer.from(b, 'utf8')
  return x.length === y.length && timingSafeEqual(x, y)
}

/** La clave de `Authorization: Bearer …`; null sin ella. */
export function claveDeCabecera(autorizacion: string | undefined): string | null {
  return /^Bearer\s+([A-Za-z0-9_-]{16,200})$/i.exec(autorizacion ?? '')?.[1] ?? null
}

/**
 * Si el pedido vino por `tailscale serve` desde tu misma cuenta: Tailscale agrega `Tailscale-User-Login` con la cuenta
 * de quien lo manda (y borra la que traiga el pedido). Sin la cuenta de esta PC no se acepta nada.
 */
export function vieneDeTuRed(cabecera: string | string[] | undefined, cuentaDeLaPc: string | null): boolean {
  if (!cuentaDeLaPc || typeof cabecera !== 'string') return false
  return cabecera.trim().toLowerCase() === cuentaDeLaPc.trim().toLowerCase()
}

/**
 * Los orígenes de la app del celular: Capacitor sirve sus pantallas desde `https://localhost` en Android. Un pedido de
 * otra página (con otro `Origin`) se rechaza; uno sin `Origin` (desde el código nativo) sigue.
 */
export const ORIGENES_APP = ['https://localhost', 'capacitor://localhost', 'http://localhost'] as const

export function origenPermitido(origen: string | undefined): boolean {
  return origen === undefined || (ORIGENES_APP as readonly string[]).includes(origen)
}

/** El identificador de un proyecto para el celular: la huella de su ruta, nunca la ruta (D-255 › 3). */
export function idDeProyecto(ruta: string): string {
  const clave = resolve(ruta)
    .replace(/[\\/]+$/, '')
    .toLowerCase()
  return createHash('sha256').update(clave, 'utf8').digest('hex').slice(0, 16)
}

/**
 * Los rechazos se frenan de a poco: pasados `LIMITE_RECHAZOS` en un minuto, todo lo que no traiga la clave buena
 * espera al minuto siguiente (contesta 429).
 */
export const LIMITE_RECHAZOS = 20

export class Freno {
  private inicio = 0
  private rechazos = 0
  constructor(private readonly reloj: () => number) {}
  private aldia(): void {
    const ahora = this.reloj()
    if (ahora - this.inicio >= 60_000) {
      this.inicio = ahora
      this.rechazos = 0
    }
  }
  frenado(): boolean {
    this.aldia()
    return this.rechazos >= LIMITE_RECHAZOS
  }
  sumar(): void {
    this.aldia()
    this.rechazos++
  }
}
