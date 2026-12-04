// Los plugins de un proyecto (frente Plugins, PG-I1; `modulos/plugins/diseno-tecnico.md`): reglas puras, las mismas en
// Iridium y en el control del framework. La ficha (`plugin.json`, contrato 1), lo que pide (la «huella»), si una ficha
// pide más que lo aprobado, de dónde vino (D-262: lo escrito en esta PC se prende solo; lo que llega por git, espera) y
// qué estado tiene cada plugin según lo que esta PC recuerda en `plugins.json`.
import { z } from 'zod'

/** Las versiones del contrato que sostiene esta Iridium (diseño técnico › Para plugins). */
export const CONTRATOS: readonly number[] = [1]

/** Donde viven los plugins de un proyecto: `.iridium/plugins/<carpeta>/plugin.json`. */
export const CARPETA_PLUGINS = '.iridium/plugins'
export const ARCHIVO_FICHA = 'plugin.json'

/** El ícono de un plugin que no elige uno, o elige uno que no existe. */
export const ICONO_PLUGIN = 'enchufe'

/** Los íconos de Iridium que puede elegir un plugin, por su nombre (los de `ui/Icono.tsx`; lo prueba `tests/plugins.test.ts`). */
export const ICONOS_PLUGIN: readonly string[] = [
  'enchufe',
  'check',
  'play',
  'scripts',
  'docs',
  'archivos',
  'archivo',
  'carpeta',
  'git',
  'mapa',
  'diseno',
  'ideas',
  'idea',
  'reloj',
  'nube',
  'pc',
  'estrella',
  'busca',
  'sync',
  'bajar',
  'robot',
  'atomo',
  'info',
  'ficha',
  'imagen',
  'revision',
  'compartir',
  'apagar',
  'eliminar',
  'skills',
  'biblioteca',
  'proyectos',
  'pendientes',
]

/** El nombre de la carpeta de un plugin: su identidad, en minúsculas y guiones (`pruebas`, `vista-en-vivo`). */
export const NOMBRE_CARPETA = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Un patrón de archivos dentro del proyecto (`src/**`): relativo, sin `..` ni letra de disco. */
const Patron = z
  .string()
  .min(1)
  .max(200)
  .refine((p) => !esRutaQueSale(p), 'un patrón sale del proyecto (va relativo, sin «..»)')

/** Un origen de red: `http://localhost:5173`, sin ruta. */
const Origen = z
  .string()
  .max(200)
  .refine(
    (o) => /^https?:\/\/[^/\s]+$/i.test(o),
    'una dirección de «red» va como origen: http://localhost:5173',
  )

const Boton = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'el id de un botón va en minúsculas y guiones')
      .max(40),
    texto: z.string().trim().min(1).max(60),
    comando: z.string().trim().min(1).max(1000).optional(),
    abrir: z.string().trim().min(1).max(1000).optional(),
  })
  .strict()
  .refine((b) => (b.comando === undefined) !== (b.abrir === undefined), {
    message: 'un botón lleva «comando» o «abrir», uno de los dos',
  })

/** La ficha, contrato 1 (diseño técnico › Datos). */
export const esquemaFicha = z
  .object({
    contrato: z.literal(1),
    nombre: z.string().trim().min(1).max(60),
    descripcion: z.string().trim().max(200).optional(),
    icono: z.string().max(40).optional(),
    botones: z.array(Boton).max(10).optional(),
    avisa: z.boolean().optional(),
    mira: z.array(Patron).max(50).optional(),
    lee: z.array(Patron).max(50).optional(),
    red: z.array(Origen).max(20).optional(),
    acceso: z.enum(['proyecto', 'completo']).optional(),
  })
  .strict()

export type Ficha = z.infer<typeof esquemaFicha>
export type BotonFicha = z.infer<typeof Boton>

/** Una ruta que sale del proyecto: absoluta, con letra de disco o con `..`. */
export function esRutaQueSale(ruta: string): boolean {
  const r = ruta.replaceAll('\\', '/')
  return r.startsWith('/') || /^[a-z]:/i.test(r) || r.split('/').includes('..')
}

export function esDireccionWeb(texto: string): boolean {
  return /^https?:\/\//i.test(texto.trim())
}

/** Cómo quedó leída una ficha: bien, con otra versión del contrato, o que no carga y por qué. */
export type FichaLeida =
  | { tipo: 'ok'; ficha: Ficha }
  | { tipo: 'otra-version'; contrato: number; nombre: string | null }
  | { tipo: 'no-carga'; motivo: string; nombre: string | null }

function nombreSuelto(json: unknown): string | null {
  if (typeof json !== 'object' || json === null) return null
  const n = (json as Record<string, unknown>).nombre
  return typeof n === 'string' && n.trim() ? n.trim().slice(0, 60) : null
}

/** Qué dice un error de zod, en palabras: «botones › 1: un botón lleva …». */
function motivoDe(error: z.ZodError): string {
  const i = error.issues[0]
  if (!i) return 'la ficha está mal escrita'
  const donde = i.path.map(String).join(' › ')
  const tipos: Record<string, string> = {
    string: 'un texto',
    number: 'un número',
    boolean: 'true o false',
    array: 'una lista [ … ]',
    object: 'un objeto { … }',
  }
  let que: string
  if (i.code === 'unrecognized_keys') que = `no se conoce ${i.keys.map((k) => `«${k}»`).join(', ')}`
  else if (i.code === 'invalid_type')
    que = /received undefined/.test(i.message) ? 'falta' : `tiene que ser ${tipos[i.expected] ?? i.expected}`
  else if (i.code === 'too_small') que = 'está vacío'
  else if (i.code === 'too_big') que = 'es demasiado largo'
  else if (i.code === 'invalid_value') que = `puede ser ${i.values.map((v) => `«${String(v)}»`).join(' o ')}`
  else if (i.code === 'invalid_format') que = 'no tiene la forma que se espera'
  else que = i.message
  return donde ? `${donde}: ${que}` : que
}

/** Lee el texto de un `plugin.json`. Lo que esta Iridium no sostiene queda como `otra-version`. */
export function leerFicha(texto: string): FichaLeida {
  let json: unknown
  try {
    json = JSON.parse(texto.replace(/^﻿/, ''))
  } catch {
    return { tipo: 'no-carga', motivo: 'la ficha no es un JSON válido', nombre: null }
  }
  if (typeof json !== 'object' || json === null || Array.isArray(json))
    return { tipo: 'no-carga', motivo: 'la ficha tiene que ser un objeto { … }', nombre: null }
  const contrato = (json as Record<string, unknown>).contrato
  if (typeof contrato === 'number' && Number.isInteger(contrato) && !CONTRATOS.includes(contrato))
    return { tipo: 'otra-version', contrato, nombre: nombreSuelto(json) }
  const r = esquemaFicha.safeParse(json)
  if (!r.success) return { tipo: 'no-carga', motivo: motivoDe(r.error), nombre: nombreSuelto(json) }
  const ids = new Set<string>()
  for (const b of r.data.botones ?? []) {
    if (ids.has(b.id))
      return { tipo: 'no-carga', motivo: `dos botones con el id «${b.id}»`, nombre: r.data.nombre }
    ids.add(b.id)
    if (b.abrir !== undefined && !esDireccionWeb(b.abrir) && esRutaQueSale(b.abrir))
      return {
        tipo: 'no-carga',
        motivo: `el botón «${b.id}» abre algo fuera del proyecto (va relativo o una dirección http)`,
        nombre: r.data.nombre,
      }
  }
  return { tipo: 'ok', ficha: r.data }
}

/** Lo que el control marca de una ficha (D-092): lo que no carga y lo que carga con un detalle mal (un ícono que no existe). */
export function problemasDeFicha(carpeta: string, texto: string): string[] {
  const r: string[] = []
  if (!NOMBRE_CARPETA.test(carpeta))
    r.push(`la carpeta del plugin va en minúsculas y guiones (\`${carpeta}\`)`)
  const l = leerFicha(texto)
  if (l.tipo === 'no-carga') r.push(`no carga: ${l.motivo}`)
  else if (l.tipo === 'otra-version')
    r.push(
      `pide la versión ${l.contrato} del contrato de plugins; esta Iridium sostiene ${CONTRATOS.join(', ')}`,
    )
  else if (l.ficha.icono !== undefined && !ICONOS_PLUGIN.includes(l.ficha.icono))
    r.push(`el ícono «${l.ficha.icono}» no existe (ver \`referencias/plugins.md\`); se usa «${ICONO_PLUGIN}»`)
  return r
}

/** Lo que hace un botón: `comando` o `abrir`. */
export function haceDe(b: BotonFicha): { tipo: 'comando' | 'abrir'; valor: string } {
  return b.comando !== undefined
    ? { tipo: 'comando', valor: b.comando }
    : { tipo: 'abrir', valor: b.abrir ?? '' }
}

/** Lo que pide un plugin: lo que se aprueba al prenderlo (sin los textos, que no dan acceso). */
export interface Pide {
  contrato: number
  botones: { id: string; texto: string; tipo: 'comando' | 'abrir'; valor: string }[]
  avisa: boolean
  /** Lo que lee; `['**']` es todo el proyecto. */
  lee: string[]
  red: string[]
  acceso: 'proyecto' | 'completo'
}

export function pideDe(f: Ficha): Pide {
  return {
    contrato: f.contrato,
    botones: (f.botones ?? []).map((b) => ({ id: b.id, texto: b.texto, ...haceDe(b) })),
    avisa: f.avisa ?? false,
    lee: f.lee && f.lee.length > 0 ? [...f.lee] : ['**'],
    red: [...(f.red ?? [])],
    acceso: f.acceso ?? 'proyecto',
  }
}

/** Un hash corto y estable (cyrb53): la huella no es una firma, solo dice «es lo mismo que se aprobó». */
function hash(texto: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
}

/** La huella de lo que pide: cambia si cambia un comando, lo que abre, avisa, lee, red o el acceso; no con un texto. */
export function huellaDe(p: Pide): string {
  return hash(
    JSON.stringify([
      p.contrato,
      p.botones.map((b) => [b.id, b.tipo, b.valor]),
      p.avisa,
      [...p.lee].sort(),
      [...p.red].sort(),
      p.acceso,
    ]),
  )
}

/** Lo que `ahora` pide de más sobre lo aprobado (`antes`), en palabras; vacío si pide lo mismo o menos. */
export function pideMas(antes: Pide, ahora: Pide): string[] {
  const r: string[] = []
  for (const b of ahora.botones) {
    const viejo = antes.botones.find((x) => x.id === b.id)
    const corre = b.tipo === 'comando' ? `corre «${b.valor}»` : `abre ${b.valor}`
    // Lo mismo que ya hacía otro botón no es más: solo cambió de nombre.
    if (antes.botones.some((x) => x.tipo === b.tipo && x.valor === b.valor)) continue
    if (!viejo) r.push(`un botón nuevo, «${b.texto}», que ${corre}`)
    else r.push(`el botón «${b.texto}» ahora ${corre}`)
  }
  if (ahora.avisa && !antes.avisa) r.push('dar avisos')
  const leeTodo = (l: string[]) => l.includes('**')
  if (!leeTodo(antes.lee)) {
    const nuevos = ahora.lee.filter((p) => !antes.lee.includes(p))
    if (nuevos.length > 0) r.push(leeTodo(ahora.lee) ? 'leer todo el proyecto' : `leer ${nuevos.join(', ')}`)
  }
  const red = ahora.red.filter((o) => !antes.red.includes(o))
  if (red.length > 0) r.push(`salir a ${red.join(', ')}`)
  if (ahora.acceso === 'completo' && antes.acceso !== 'completo')
    r.push('acceso completo a la PC: correr comandos y leer y escribir fuera del proyecto')
  if (ahora.contrato !== antes.contrato) r.push(`la versión ${ahora.contrato} del contrato`)
  return r
}

/**
 * De dónde vino un plugin (D-262, diseño técnico › Encontrar y prender › 3), con lo que leyó git:
 * - `conGit: false`: la carpeta no tiene git; todo lo que hay se escribió acá.
 * - `sinCommitear`: algún archivo del plugin está sin commitear (nuevo o cambiado): lo escribió esta PC.
 * - `commit`: el último commit que tocó su carpeta; null si ninguno (ignorada por git: tampoco llegó por git).
 * - `trajo`: el mensaje de la primera entrada del reflog de esta PC desde la que ese commit se ve; null si no hay.
 */
export type GitDePlugin =
  | { conGit: false }
  | { conGit: true; sinCommitear: boolean; commit: string | null; trajo: string | null }

export type Origen = 'aca' | 'afuera'

/** Las entradas del reflog que son cosas hechas en esta PC: un commit, un cherry-pick, un rebase o lo de una copia en paralelo. */
export function entradaDeAca(mensaje: string): boolean {
  const m = mensaje.trim()
  if (/^(commit( \((initial|amend|merge)\))?|cherry-pick|revert|rebase)\b/i.test(m)) return true
  // Las copias de En paralelo comparten el repo y se juntan con un avance rápido desde `paralelo/<frente>` (D-254).
  if (/^merge paralelo\//i.test(m)) return true
  return false
}

export function origenPlugin(g: GitDePlugin): Origen {
  if (!g.conGit) return 'aca'
  if (g.sinCommitear) return 'aca'
  if (g.commit === null) return 'aca'
  // Si no se puede saber (el reflog ya no lo tiene), de afuera: lo que no se sabe espera tu «Prender».
  if (g.trajo === null) return 'afuera'
  return entradaDeAca(g.trajo) ? 'aca' : 'afuera'
}

/** Lo que esta PC recuerda de un plugin (`plugins.json`). */
export interface EntradaPlugin {
  /** Lo que quiere el usuario: prendido, o apagado a mano. */
  prendido: boolean
  /** Lo aprobado (lo que se vio al prenderlo o lo de acá que se anotó solo); null si nunca se prendió. */
  aprobado: Pide | null
  /** La huella de lo aprobado. */
  huella: string | null
  /** La huella por la que ya salió un aviso en esta PC (de sumado, de nuevo o de pide más). */
  avisado: string | null
  fallas: number
  /** Se apagó solo (PG-I2), con el motivo. */
  apagadoSolo?: string | undefined
}

export const esquemaPide = z.object({
  contrato: z.number(),
  botones: z.array(
    z.object({ id: z.string(), texto: z.string(), tipo: z.enum(['comando', 'abrir']), valor: z.string() }),
  ),
  avisa: z.boolean(),
  lee: z.array(z.string()),
  red: z.array(z.string()),
  acceso: z.enum(['proyecto', 'completo']),
})

export const esquemaEntrada = z.object({
  prendido: z.boolean(),
  aprobado: esquemaPide.nullable(),
  huella: z.string().nullable(),
  avisado: z.string().nullable(),
  fallas: z.number().int().min(0),
  apagadoSolo: z.string().optional(),
})

/** `plugins.json` en los datos de Iridium: de esta PC, no viaja. */
export const esquemaArchivoPlugins = z.object({
  version: z.literal(1),
  proyectos: z.record(z.string(), z.record(z.string(), esquemaEntrada)),
})
export type ArchivoPlugins = z.infer<typeof esquemaArchivoPlugins>

export type EstadoPlugin = 'prendido' | 'apagado' | 'nuevo' | 'pide-mas' | 'no-carga' | 'otra-version'

/** El aviso que da Iridium al encontrar un plugin (W-4): sumado en esta PC, llegado por git o que pide más. */
export type AvisoEncontrado = 'sumado' | 'nuevo' | 'pide-mas'

export interface Decision {
  entrada: EntradaPlugin
  estado: Extract<EstadoPlugin, 'prendido' | 'apagado' | 'nuevo' | 'pide-mas'>
  /** Lo que pide de más sobre lo aprobado (solo en `pide-mas`). */
  nuevo: string[]
  aviso: AvisoEncontrado | null
}

/**
 * Qué pasa con un plugin que carga (diseño técnico › Encontrar y prender › 4): lo de acá se prende solo y se anota; lo
 * de afuera espera tu «Prender», y si pide más que lo aprobado, espera de nuevo. Uno apagado a mano sigue apagado.
 */
export function decidir(antes: EntradaPlugin | undefined, pide: Pide, origen: Origen): Decision {
  const huella = huellaDe(pide)
  if (!antes) {
    if (origen === 'aca')
      return {
        entrada: { prendido: true, aprobado: pide, huella, avisado: huella, fallas: 0 },
        estado: 'prendido',
        nuevo: [],
        aviso: 'sumado',
      }
    return {
      entrada: { prendido: false, aprobado: null, huella: null, avisado: huella, fallas: 0 },
      estado: 'nuevo',
      nuevo: [],
      aviso: 'nuevo',
    }
  }
  // Nunca prendido (llegó por git y no se prendió): sigue esperando, sin volver a avisar.
  if (antes.aprobado === null) return { entrada: antes, estado: 'nuevo', nuevo: [], aviso: null }
  if (!antes.prendido && antes.apagadoSolo === undefined)
    return { entrada: antes, estado: 'apagado', nuevo: [], aviso: null }
  if (antes.huella === huella) return { entrada: antes, estado: 'prendido', nuevo: [], aviso: null }
  const mas = pideMas(antes.aprobado, pide)
  if (origen === 'aca' || mas.length === 0)
    return { entrada: { ...antes, aprobado: pide, huella }, estado: 'prendido', nuevo: [], aviso: null }
  const avisar = antes.avisado !== huella
  return {
    entrada: avisar ? { ...antes, avisado: huella } : antes,
    estado: 'pide-mas',
    nuevo: mas,
    aviso: avisar ? 'pide-mas' : null,
  }
}

/** Prender (diseño técnico › 5): solo con la huella que se vio; si en el medio cambió, null (no se aprueba otra cosa). */
export function prender(
  antes: EntradaPlugin | undefined,
  pide: Pide,
  huellaVista: string,
): EntradaPlugin | null {
  const huella = huellaDe(pide)
  if (huella !== huellaVista) return null
  const { apagadoSolo: _a, ...resto } = antes ?? { avisado: huella, fallas: 0 }
  return { ...resto, prendido: true, aprobado: pide, huella, fallas: 0 }
}

/** Apagar a mano: sigue apagado aunque cambie (diseño técnico › 4). */
export function apagar(antes: EntradaPlugin): EntradaPlugin {
  const { apagadoSolo: _a, ...resto } = antes
  return { ...resto, prendido: false }
}

/** El id de la sección de un plugin en la barra del proyecto. */
export function seccionDePlugin(carpeta: string): `plugin:${string}` {
  return `plugin:${carpeta}`
}

/** Lo que ve la ventana de cada plugin de un proyecto. */
export interface PluginVista {
  carpeta: string
  /** El de la ficha o, si no carga, la carpeta. */
  nombre: string
  descripcion: string | null
  icono: string
  estado: EstadoPlugin
  /** Por qué no carga, o qué versión pide. */
  motivo: string | null
  origen: Origen
  /** Lo que pide ahora (lo que se aprueba con Prender); null si no carga. */
  pide: Pide | null
  huella: string | null
  /** En `pide-mas`: lo nuevo, en palabras. */
  nuevo: string[]
  /** Con `plugin.js` al lado (su código corre desde PG-I2). */
  conCodigo: boolean
}

export interface AvisoPlugin {
  ruta: string
  carpeta: string
  nombre: string
  descripcion: string | null
  tipo: AvisoEncontrado
  nuevo: string[]
}

/** El estado en palabras (`ux.md` › Ajustes › Plugins). */
export function palabraDeEstado(p: Pick<PluginVista, 'estado' | 'nuevo' | 'motivo'>): string {
  switch (p.estado) {
    case 'prendido':
      return 'Prendido'
    case 'apagado':
      return 'Apagado'
    case 'nuevo':
      return 'Nuevo · sin prender'
    case 'pide-mas':
      return p.nuevo.length === 1 ? `Pide más: ${p.nuevo[0]}` : `Pide más: ${p.nuevo.length} cosas`
    case 'no-carga':
      return `No carga: ${p.motivo ?? 'la ficha está mal escrita'}`
    case 'otra-version':
      return p.motivo ?? 'Pide otra versión del contrato'
  }
}

/** El pedido citado de Pedir arreglo o de ponerlo al día (D-196): lo manda el usuario. */
export function textoArreglo(p: Pick<PluginVista, 'carpeta' | 'nombre' | 'estado' | 'motivo'>): string {
  const carpeta = `${CARPETA_PLUGINS}/${p.carpeta}/`
  if (p.estado === 'otra-version')
    return `El plugin «${p.nombre}» (\`${carpeta}\`) ${p.motivo ?? 'pide otra versión del contrato'}. Ponelo al día con la versión ${CONTRATOS.at(-1)} del contrato, como dice \`referencias/plugins.md\` del framework.`
  return `El plugin «${p.nombre}» (\`${carpeta}\`) no carga: ${p.motivo ?? 'la ficha está mal escrita'}. Arreglá su \`plugin.json\` como dice \`referencias/plugins.md\` del framework.`
}
