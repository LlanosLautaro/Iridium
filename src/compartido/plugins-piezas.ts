// Lo que muestra un plugin con código (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Datos › Las piezas,
// `investigacion.md` › Las piezas): un arreglo de piezas que Iridium revisa antes de dibujar y dibuja con su diseño. Sin
// HTML ni color propio. Una pieza mal formada se cambia por una de error que dice cuál; las demás se dibujan. Reglas
// puras, las mismas en el proceso principal (que revisa) y en la ventana (que dibuja).
import { z } from 'zod'
import { esRutaQueSale } from './plugins'

/** Topes (diseño técnico › Las piezas): hasta 500 piezas, 2000 letras por texto, 200 filas por lista, tres niveles. */
export const MAX_PIEZAS = 500
export const MAX_LETRAS = 2000
export const MAX_FILAS = 200
export const MAX_NIVELES = 3
export const MAX_ACCIONES = 5

export const ESTADOS_PIEZA = ['bien', 'falla', 'corriendo', 'sin-datos'] as const
export type EstadoPieza = (typeof ESTADOS_PIEZA)[number]

const Texto = z.string().transform((t) => (t.length > MAX_LETRAS ? `${t.slice(0, MAX_LETRAS - 1)}…` : t))
const TextoCorto = z.string().trim().min(1).max(60)
const Id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'un id va en minúsculas y guiones')
  .max(60)
const Estado = z.enum(ESTADOS_PIEZA)

const Accion = z.object({ id: Id, texto: TextoCorto, peligro: z.boolean().optional() }).strict()

const Fila = z
  .object({
    id: Id.optional(),
    texto: Texto,
    detalle: Texto.optional(),
    estado: Estado.optional(),
    abrir: z
      .string()
      .max(500)
      .refine((r) => !esRutaQueSale(r), 'una fila abre algo del proyecto (relativo, sin «..»)')
      .optional(),
    acciones: z.array(Accion).max(MAX_ACCIONES).optional(),
  })
  .strict()
  .refine((f) => !f.acciones?.length || f.id !== undefined, 'una fila con acciones lleva su id')

const Simple = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('titulo'), texto: Texto }).strict(),
  z.object({ tipo: z.literal('texto'), texto: Texto }).strict(),
  z.object({ tipo: z.literal('estado'), estado: Estado, texto: Texto }).strict(),
  z
    .object({
      tipo: z.literal('numero'),
      valor: z.number().finite(),
      texto: Texto,
      estado: Estado.optional(),
    })
    .strict(),
  // Las filas se cuentan antes (se cortan en 200); acá llegan ya cortadas.
  z.object({ tipo: z.literal('lista'), filas: z.array(Fila).min(1) }).strict(),
  z.object({ tipo: z.literal('boton'), boton: Id }).strict(),
  z.object({ tipo: z.literal('hace'), fecha: z.union([z.number().finite(), z.string().max(40)]) }).strict(),
])

export type FilaPieza = z.infer<typeof Fila>
export type AccionPieza = z.infer<typeof Accion>

/** Una pieza ya revisada, como la dibuja la ventana. `error` es de Iridium: la que vino mal formada. */
export type Pieza =
  | Exclude<z.infer<typeof Simple>, { tipo: 'lista' } | { tipo: 'hace' }>
  | { tipo: 'lista'; filas: FilaPieza[]; mas: number }
  | { tipo: 'hace'; fecha: number }
  | { tipo: 'bloque'; titulo: string | null; piezas: Pieza[] }
  | { tipo: 'error'; texto: string }

/** Qué tiene mal una pieza, en palabras, para la pieza de error («Pieza mal formada: una lista sin filas»). */
function queTieneMal(dato: unknown, error: z.ZodError): string {
  const tipo = typeof dato === 'object' && dato !== null ? (dato as Record<string, unknown>).tipo : undefined
  const i = error.issues[0]
  const donde = i ? i.path.map(String).join(' › ') : ''
  if (typeof tipo !== 'string') return 'una pieza sin «tipo»'
  if (!['titulo', 'texto', 'estado', 'numero', 'lista', 'boton', 'hace', 'bloque'].includes(tipo))
    return `no hay piezas de tipo «${tipo}»`
  if (tipo === 'lista' && i?.code === 'too_small' && donde === 'filas') return 'una lista sin filas'
  const msj = i?.message && !/^(Invalid|Expected|Unrecognized)/i.test(i.message) ? i.message : null
  if (i?.code === 'unrecognized_keys')
    return `${tipo}: no se conoce ${i.keys.map((k) => `«${k}»`).join(', ')}`
  if (i?.code === 'invalid_type' && /received undefined/.test(i.message))
    return `${tipo}: falta ${donde ? `«${donde}»` : 'un campo'}`
  return `${tipo}${donde ? ` › ${donde}` : ''}: ${msj ?? 'no tiene la forma que se espera'}`
}

/** Una fecha de `hace`: milisegundos o un texto que `Date` entienda; null si no. */
function fechaDe(f: number | string): number | null {
  const ms = typeof f === 'number' ? f : Date.parse(f)
  return Number.isFinite(ms) ? ms : null
}

interface Cuenta {
  piezas: number
  cortadas: number
}

function revisarUna(
  dato: unknown,
  nivel: number,
  cuenta: Cuenta,
  botones: ReadonlySet<string>,
): Pieza | null {
  if (cuenta.piezas >= MAX_PIEZAS) {
    cuenta.cortadas++
    return null
  }
  cuenta.piezas++
  if (typeof dato === 'object' && dato !== null && (dato as Record<string, unknown>).tipo === 'bloque') {
    const b = dato as Record<string, unknown>
    const extra = Object.keys(b).filter((k) => !['tipo', 'titulo', 'piezas'].includes(k))
    if (extra.length > 0)
      return { tipo: 'error', texto: `Pieza mal formada: bloque: no se conoce «${extra[0]}»` }
    if (b.titulo !== undefined && typeof b.titulo !== 'string')
      return { tipo: 'error', texto: 'Pieza mal formada: bloque › titulo: tiene que ser un texto' }
    if (!Array.isArray(b.piezas))
      return { tipo: 'error', texto: 'Pieza mal formada: un bloque sin «piezas» [ … ]' }
    if (nivel >= MAX_NIVELES)
      return { tipo: 'error', texto: `Pieza mal formada: bloques de más de ${MAX_NIVELES} niveles` }
    const piezas: Pieza[] = []
    for (const p of b.piezas) {
      const r = revisarUna(p, nivel + 1, cuenta, botones)
      if (r) piezas.push(r)
    }
    return {
      tipo: 'bloque',
      titulo: typeof b.titulo === 'string' ? (Texto.parse(b.titulo) as string) : null,
      piezas,
    }
  }
  // Las filas de más se cortan antes de revisar (una lista de 5000 no se revisa entera).
  let mas = 0
  let paraRevisar = dato
  if (typeof dato === 'object' && dato !== null && (dato as Record<string, unknown>).tipo === 'lista') {
    const filas = (dato as Record<string, unknown>).filas
    if (Array.isArray(filas) && filas.length > MAX_FILAS) {
      mas = filas.length - MAX_FILAS
      paraRevisar = { ...(dato as object), filas: filas.slice(0, MAX_FILAS) }
    }
  }
  const r = Simple.safeParse(paraRevisar)
  if (!r.success) return { tipo: 'error', texto: `Pieza mal formada: ${queTieneMal(dato, r.error)}` }
  const p = r.data
  if (p.tipo === 'boton' && !botones.has(p.boton))
    return { tipo: 'error', texto: `Pieza mal formada: el botón «${p.boton}» no está en la ficha` }
  if (p.tipo === 'lista') {
    const ids = new Set<string>()
    for (const f of p.filas) {
      if (f.id === undefined) continue
      if (ids.has(f.id)) return { tipo: 'error', texto: `Pieza mal formada: dos filas con el id «${f.id}»` }
      ids.add(f.id)
    }
    return { tipo: 'lista', filas: p.filas, mas }
  }
  if (p.tipo === 'hace') {
    const fecha = fechaDe(p.fecha)
    if (fecha === null)
      return { tipo: 'error', texto: `Pieza mal formada: hace: «${p.fecha}» no es una fecha` }
    return { tipo: 'hace', fecha }
  }
  return p
}

export interface PanelRevisado {
  piezas: Pieza[]
  /** Las que vinieron mal formadas (para el registro). */
  malas: string[]
  /** Las que no entraron por el tope de 500. */
  cortadas: number
}

/**
 * Revisa lo que manda `$.mostrar` (diseño técnico › Despertar › 6): cada pieza por su lado, con los topes. `botones`,
 * los `id` de la ficha aprobada: un `boton` que no está ahí es una pieza mal formada.
 */
export function revisarPiezas(dato: unknown, botones: Iterable<string>): PanelRevisado {
  const lista = Array.isArray(dato) ? dato : [dato]
  const cuenta: Cuenta = { piezas: 0, cortadas: 0 }
  const ids = new Set(botones)
  const piezas: Pieza[] = []
  for (const p of lista) {
    const r = revisarUna(p, 1, cuenta, ids)
    if (r) piezas.push(r)
  }
  const malas: string[] = []
  const juntar = (ps: Pieza[]) => {
    for (const p of ps) {
      if (p.tipo === 'error') malas.push(p.texto)
      else if (p.tipo === 'bloque') juntar(p.piezas)
    }
  }
  juntar(piezas)
  return { piezas, malas, cortadas: cuenta.cortadas }
}

/** La fila de una lista del panel con ese id, en cualquier nivel. */
export function filaDelPanel(piezas: readonly Pieza[], fila: string): FilaPieza | null {
  for (const p of piezas) {
    if (p.tipo === 'lista') {
      const f = p.filas.find((x) => x.id === fila)
      if (f) return f
    } else if (p.tipo === 'bloque') {
      const f = filaDelPanel(p.piezas, fila)
      if (f) return f
    }
  }
  return null
}

/**
 * Una acción tocada (diseño técnico › Una acción de una fila › 2): solo vale si esa fila con esa acción está en el último
 * panel que mostró el plugin. Así el plugin no puede inventarse un clic.
 */
export function accionDelPanel(
  piezas: readonly Pieza[],
  fila: string,
  accion: string,
): { fila: FilaPieza; accion: AccionPieza } | null {
  const f = filaDelPanel(piezas, fila)
  const a = f?.acciones?.find((x) => x.id === accion)
  return f && a ? { fila: f, accion: a } : null
}

/** Un número con puntos de miles, como se escribe acá (`ux.md` › El panel › Extremos). */
export function numeroConPuntos(n: number): string {
  return n.toLocaleString('es-AR', { maximumFractionDigits: 2 })
}
