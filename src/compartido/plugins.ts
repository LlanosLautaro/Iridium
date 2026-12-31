// Los plugins de un proyecto (frente Plugins, PG-I1; `modulos/plugins/diseno-tecnico.md`): reglas puras, las mismas en
// Iridium y en el control del framework. La ficha (`plugin.json`, contrato 1), lo que pide (la «huella»), si una ficha
// pide más que lo aprobado, de dónde vino (D-262: lo escrito en esta PC se prende solo; lo que llega por git, espera) y
// qué estado tiene cada plugin según lo que esta PC recuerda en `plugins.json`.
import { z } from 'zod'
import type { EstadoPieza, Pieza } from './plugins-piezas'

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
    /** `$.portapapeles()`: lee el texto copiado, solo mientras se ve su sección (T-283). */
    portapapeles: z.boolean().optional(),
    /** `$.abrir('https://…')`: abre una dirección web en el navegador (T-283). */
    navegador: z.boolean().optional(),
    /** Cómo se ve su panel (D-268): con las piezas de Iridium o con su propia página. No da acceso: no va en la huella. */
    vista: z.enum(['piezas', 'propia']).optional(),
    /**
     * Una parte de fondo con Node (`fondo.js`, D-373): solo con acceso completo y con `plugin.js` al lado. Queda
     * corriendo mientras el plugin está despierto, sin un clic: entra en la huella.
     */
    fondo: z.boolean().optional(),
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
  if (r.data.fondo && r.data.acceso !== 'completo')
    return {
      tipo: 'no-carga',
      motivo: '«fondo» va solo con "acceso": "completo": su parte de fondo corre con Node entero',
      nombre: r.data.nombre,
    }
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

/** Los archivos de código de la parte de fondo, en el orden en que se buscan (D-373). */
export const ARCHIVOS_FONDO = ['fondo.js', 'fondo.mjs'] as const
export type ArchivoFondo = (typeof ARCHIVOS_FONDO)[number]

/**
 * Lo que le falta en el disco a una ficha que carga (D-373): `"fondo": true` sin `plugin.js` (la parte de fondo no tiene
 * pantalla propia) o sin `fondo.js`. Null si no le falta nada.
 */
export function faltaParaFondo(
  ficha: Ficha,
  disco: { conCodigo: boolean; fondo: ArchivoFondo | null },
): string | null {
  if (!ficha.fondo) return null
  if (!disco.conCodigo)
    return '«fondo» necesita `plugin.js` al lado: la parte de fondo no tiene pantalla propia, la suya es `plugin.js`'
  if (!disco.fondo) return '«fondo»: true sin `fondo.js` (o `fondo.mjs`) en su carpeta'
  return null
}

/** Lo que el control marca de una ficha (D-092): lo que no carga y lo que carga con un detalle mal (un ícono que no existe). */
export function problemasDeFicha(
  carpeta: string,
  texto: string,
  disco?: { conCodigo: boolean; fondo: ArchivoFondo | null },
): string[] {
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
  if (l.tipo === 'ok' && disco) {
    const falta = faltaParaFondo(l.ficha, disco)
    if (falta) r.push(`no carga: ${falta}`)
  }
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
  /** Lee el portapapeles mientras se ve su sección (T-283); sin el campo, no. */
  portapapeles?: boolean | undefined
  /** Abre direcciones web en el navegador (T-283); sin el campo, no. */
  navegador?: boolean | undefined
  /** Corre una parte de fondo con Node mientras está despierto (D-373); sin el campo, no. */
  fondo?: boolean | undefined
}

export function pideDe(f: Ficha): Pide {
  return {
    contrato: f.contrato,
    botones: (f.botones ?? []).map((b) => ({ id: b.id, texto: b.texto, ...haceDe(b) })),
    avisa: f.avisa ?? false,
    lee: f.lee && f.lee.length > 0 ? [...f.lee] : ['**'],
    red: [...(f.red ?? [])],
    acceso: f.acceso ?? 'proyecto',
    ...(f.portapapeles ? { portapapeles: true } : {}),
    ...(f.navegador ? { navegador: true } : {}),
    ...(f.fondo ? { fondo: true } : {}),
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

/** La firma de la carpeta de un plugin (su ficha y su código): si cambia, la IA lo tocó y uno apagado solo vuelve a probar. */
export function firmaDe(textos: readonly string[]): string {
  return hash(textos.join('|'))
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
      // Solo si los pide: la huella de los plugins que ya estaban prendidos no cambia (T-283).
      ...(p.portapapeles ? ['portapapeles'] : []),
      ...(p.navegador ? ['navegador'] : []),
      ...(p.fondo ? ['fondo'] : []),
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
  if (ahora.portapapeles && !antes.portapapeles) r.push('leer lo que copias mientras ves su sección')
  if (ahora.navegador && !antes.navegador) r.push('abrir direcciones web en tu navegador')
  if (ahora.fondo && !antes.fondo) r.push('correr una parte de fondo con Node mientras está despierto')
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
  /** La firma de su carpeta cuando se apagó solo: si cambia (la IA lo arregló), vuelve a probar. */
  firma?: string | undefined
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
  portapapeles: z.boolean().optional(),
  navegador: z.boolean().optional(),
  fondo: z.boolean().optional(),
})

export const esquemaEntrada = z.object({
  prendido: z.boolean(),
  aprobado: esquemaPide.nullable(),
  huella: z.string().nullable(),
  avisado: z.string().nullable(),
  fallas: z.number().int().min(0),
  apagadoSolo: z.string().optional(),
  firma: z.string().optional(),
})

/** `plugins.json` en los datos de Iridium: de esta PC, no viaja. */
export const esquemaArchivoPlugins = z.object({
  version: z.literal(1),
  proyectos: z.record(z.string(), z.record(z.string(), esquemaEntrada)),
})
export type ArchivoPlugins = z.infer<typeof esquemaArchivoPlugins>

export type EstadoPlugin =
  | 'prendido'
  | 'apagado'
  | 'nuevo'
  | 'pide-mas'
  | 'no-carga'
  | 'otra-version'
  /** Se apagó solo: falló tres veces seguidas (PG-I2). */
  | 'fallo'

/** El aviso que da Iridium al encontrar un plugin (W-4): sumado en esta PC, llegado por git o que pide más. */
export type AvisoEncontrado = 'sumado' | 'nuevo' | 'pide-mas'

export interface Decision {
  entrada: EntradaPlugin
  estado: Extract<EstadoPlugin, 'prendido' | 'apagado' | 'nuevo' | 'pide-mas' | 'fallo'>
  /** Lo que pide de más sobre lo aprobado (solo en `pide-mas`). */
  nuevo: string[]
  aviso: AvisoEncontrado | null
}

/**
 * Qué pasa con un plugin que carga (diseño técnico › Encontrar y prender › 4): lo de acá se prende solo y se anota; lo
 * de afuera espera tu «Prender», y si pide más que lo aprobado, espera de nuevo. Uno apagado a mano sigue apagado. Uno
 * que se apagó solo (PG-I2) sigue así hasta que cambie su carpeta (`firma`): ahí vuelve a probar (diseño técnico › Fallas).
 */
export function decidir(
  previa: EntradaPlugin | undefined,
  pide: Pide,
  origen: Origen,
  firma?: string,
): Decision {
  const huella = huellaDe(pide)
  let antes = previa
  if (antes?.apagadoSolo !== undefined) {
    if (firma === undefined || antes.firma === firma)
      return { entrada: antes, estado: 'fallo', nuevo: [], aviso: null }
    const { apagadoSolo: _a, firma: _f, ...resto } = antes
    antes = { ...resto, prendido: true, fallas: 0 }
  }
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
  const { apagadoSolo: _a, firma: _f, ...resto } = antes ?? { avisado: huella, fallas: 0 }
  return { ...resto, prendido: true, aprobado: pide, huella, fallas: 0 }
}

/** Apagar a mano: sigue apagado aunque cambie (diseño técnico › 4). */
export function apagar(antes: EntradaPlugin): EntradaPlugin {
  const { apagadoSolo: _a, firma: _f, ...resto } = antes
  return { ...resto, prendido: false }
}

/** Con tres fallas seguidas se apaga solo (diseño técnico › Fallas). */
export const MAX_FALLAS = 3

/**
 * Una falla más (cargar, un evento que no terminó en 5 s, un error sin atrapar): a la tercera seguida se apaga solo, con
 * el motivo y la firma de su carpeta (si la carpeta cambia, vuelve a probar).
 */
export function conFalla(
  antes: EntradaPlugin,
  motivo: string,
  firma: string,
): { entrada: EntradaPlugin; seApago: boolean } {
  const fallas = antes.fallas + 1
  if (fallas < MAX_FALLAS || !antes.prendido) return { entrada: { ...antes, fallas }, seApago: false }
  return {
    entrada: { ...antes, fallas, prendido: false, apagadoSolo: motivo, firma },
    seApago: true,
  }
}

/** Lo que salió bien deja la cuenta en cero. */
export function sinFallas(antes: EntradaPlugin): EntradaPlugin {
  return antes.fallas === 0 ? antes : { ...antes, fallas: 0 }
}

/** Un patrón de `lee` o `mira` (`src/**`, `docs/*.md`) como expresión: `**` cruza carpetas, `*` y `?` no. */
export function patronARegex(patron: string): RegExp {
  let p = patron.replaceAll('\\', '/').replace(/^\.\//, '')
  if (p.endsWith('/')) p += '**'
  let r = ''
  for (let i = 0; i < p.length; i++) {
    const c = p[i] as string
    if (c === '*' && p[i + 1] === '*') {
      const antes = i === 0 || p[i - 1] === '/'
      const despues = p[i + 2] === '/' || i + 2 === p.length
      i++
      if (antes && p[i + 1] === '/') {
        r += '(?:.*/)?'
        i++
      } else if (antes && despues && r.endsWith('/')) {
        r = `${r.slice(0, -1)}(?:/.*)?`
      } else r += '.*'
    } else if (c === '*') r += '[^/]*'
    else if (c === '?') r += '[^/]'
    else r += c.replace(/[.+^${}()|[\]\\]/g, '\\$&')
  }
  return new RegExp(`^${r}$`, 'i')
}

/** Si una ruta del proyecto (relativa, con «/») entra en un patrón. */
export function coincide(patron: string, relativa: string): boolean {
  return patronARegex(patron).test(relativa.replaceAll('\\', '/'))
}

/** `.git/` no se lee nunca (diseño técnico › Datos › `lee`). */
function enGit(relativa: string): boolean {
  return relativa.replaceAll('\\', '/').split('/')[0]?.toLowerCase() === '.git'
}

/** Si un plugin sin acceso completo puede leer ese archivo del proyecto (relativo, ya resuelto y dentro de él). */
export function puedeLeer(lee: readonly string[], relativa: string): boolean {
  if (enGit(relativa) || esRutaQueSale(relativa)) return false
  return lee.some((p) => p === '**' || coincide(p, relativa))
}

/**
 * Si puede listar esa carpeta del proyecto (`''` es la de arriba): la que entra en `lee` o una en el camino de un patrón
 * (para llegar a `src/` con `lee: ["src/**"]` hay que poder listar la de arriba).
 */
export function puedeListar(lee: readonly string[], carpeta: string): boolean {
  const c = carpeta.replaceAll('\\', '/').replace(/\/+$/, '')
  if (c !== '' && (enGit(c) || esRutaQueSale(c))) return false
  if (c === '') return true
  return lee.some((p) => {
    if (p === '**' || coincide(p, c)) return true
    const fijo = p.replaceAll('\\', '/').split('/')
    const partes = c.split('/')
    return partes.every(
      (x, i) => fijo[i] !== undefined && (fijo[i] === '**' || coincide(fijo[i] as string, x)),
    )
  })
}

/** Los avisos de un plugin: hasta 3 por minuto (diseño técnico › Fallas › Los avisos); los de más van al registro. */
export const AVISOS_POR_MINUTO = 3

export class TopeAvisos {
  private dados = new Map<string, number[]>()

  /** Si ese plugin puede dar otro aviso ahora; si puede, lo cuenta. */
  puede(clave: string, ahora = Date.now()): boolean {
    const recientes = (this.dados.get(clave) ?? []).filter((t) => ahora - t < 60_000)
    if (recientes.length >= AVISOS_POR_MINUTO) {
      this.dados.set(clave, recientes)
      return false
    }
    recientes.push(ahora)
    this.dados.set(clave, recientes)
    return true
  }
}

/** Lo que despierta a un plugin con código (diseño técnico › `$` › `al`). */
export type EventoPlugin =
  /** `vuelve`: su sección estaba oculta con la página viva y se ve de nuevo; solo le llega a uno que escucha `ocultar`. */
  | { evento: 'mostrar'; dato?: { vuelve: true } }
  /** Su sección dejó de verse (otra sección, otro proyecto, Inicio) y su página puede seguir viva (T-356). */
  | { evento: 'ocultar' }
  | { evento: 'boton'; dato: { id: string; ok: boolean; codigo: number; salida: string } }
  | { evento: 'accion'; dato: { accion: string; fila: string } }
  | { evento: 'archivos'; dato: { rutas: string[] } }
  /** Lo que su parte de fondo le manda sin que lo pida (`$.pantalla` del fondo, D-373). */
  | { evento: 'fondo'; dato: unknown }
  /** Qué mostrar: lo que nombró la IA y el usuario tocó (T-369). Un dato, tal como está en la cita. */
  | { evento: 'ver'; dato: { que: string } }

/** Hasta cuántas letras lleva lo que se le pide mostrar a un plugin (T-369). */
export const MAX_QUE_VER = 300

/**
 * Cómo terminó pedirle a un plugin que muestre algo (T-369): lo mostró; no recibe el pedido (uno de antes); no lo tiene;
 * no está prendido; o falló (lo dice su panel).
 */
export type ResultadoVer = 'ok' | 'no-sabe' | 'no-esta' | 'apagado' | 'fallo'

/** Lo que un plugin le pide a Iridium por `$` (contrato 1). El anfitrión lo revisa con este esquema antes de atenderlo. */
export const esquemaPedido = z.discriminatedUnion('que', [
  z.object({ que: z.literal('leer'), ruta: z.string().min(1).max(1000) }).strict(),
  z.object({ que: z.literal('listar'), carpeta: z.string().max(1000) }).strict(),
  z.object({ que: z.literal('mostrar'), piezas: z.unknown() }).strict(),
  z
    .object({
      que: z.literal('avisar'),
      texto: z.string().trim().min(1).max(300),
      estado: z.enum(['bien', 'falla', 'corriendo', 'sin-datos']).optional(),
    })
    .strict(),
  z.object({ que: z.literal('guardar'), clave: z.string().min(1).max(100), valor: z.unknown() }).strict(),
  z.object({ que: z.literal('recuperar'), clave: z.string().min(1).max(100) }).strict(),
  z
    .object({
      que: z.literal('correr'),
      comando: z.string().min(1).max(8000),
      shell: z.enum(['cmd', 'powershell']).optional(),
      carpeta: z.string().max(1000).optional(),
    })
    .strict(),
  z.object({ que: z.literal('escribir'), ruta: z.string().min(1).max(1000), texto: z.string() }).strict(),
  z.object({ que: z.literal('proyecto') }).strict(),
  // D-268: el cuadro de confirmación de Iridium y abrir un archivo del proyecto en Archivos.
  z
    .object({
      que: z.literal('confirmar'),
      texto: z.string().trim().min(1).max(300),
      detalle: z.string().trim().max(600).optional(),
      boton: z.string().trim().min(1).max(40).optional(),
      peligro: z.boolean().optional(),
    })
    .strict(),
  z.object({ que: z.literal('abrir'), ruta: z.string().min(1).max(1000) }).strict(),
  // T-283: el texto copiado, solo con "portapapeles": true y mientras se ve su sección.
  z.object({ que: z.literal('portapapeles') }).strict(),
  // D-373: un pedido a su parte de fondo (lo atiende el anfitrión, nunca llega de proceso a proceso).
  z.object({ que: z.literal('fondo'), dato: z.unknown() }).strict(),
])

/** Lo que puede pedir la parte de fondo por su `$` (D-373): lo demás lo hace con Node. */
export const PEDIDOS_DEL_FONDO: readonly PedidoPlugin['que'][] = [
  'avisar',
  'guardar',
  'recuperar',
  'proyecto',
]

/**
 * Los mensajes del arranque de fondo al anfitrión (D-373, `diseno-tecnico.md` › La parte de fondo con Node › 7): el
 * anfitrión revisa cada uno con este esquema antes de hacerle caso.
 */
export const esquemaDesdeFondo = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('listo') }).strict(),
  z.object({ tipo: z.literal('fallo'), motivo: z.string().max(8000) }).strict(),
  z.object({ tipo: z.literal('latido') }).strict(),
  z
    .object({
      tipo: z.literal('respuesta'),
      id: z.number().int(),
      ok: z.boolean(),
      valor: z.unknown().optional(),
      error: z.string().max(8000).optional(),
    })
    .strict(),
  z.object({ tipo: z.literal('pedir'), id: z.number().int(), pedido: z.unknown() }).strict(),
  z.object({ tipo: z.literal('pantalla'), dato: z.unknown() }).strict(),
])
export type DesdeFondo = z.infer<typeof esquemaDesdeFondo>

/** Los mensajes del anfitrión al arranque de fondo. */
export type HaciaFondo =
  | { tipo: 'iniciar'; archivo: string; latidoMs: number; proyecto: { nombre: string; carpeta: string } }
  | { tipo: 'pedido'; id: number; dato: unknown }
  | { tipo: 'respuesta'; id: number; ok: boolean; valor?: unknown; error?: string }
  | { tipo: 'apagar' }

/** Los tiempos de la parte de fondo (D-373): 10 s para cargar, un latido cada 2 s (sin latido por 10 s se corta), 30 s por pedido, 2 s de gracia al cortar. */
export const TIEMPO_CARGA_FONDO_MS = 10_000
export const LATIDO_FONDO_MS = 2000
export const SIN_LATIDO_FONDO_MS = 10_000
export const TIEMPO_PEDIDO_FONDO_MS = 30_000
export const GRACIA_FONDO_MS = 2000
/** Cada mensaje entre la pantalla y su parte de fondo, hasta 1 MB pasado a JSON. */
export const MAX_MENSAJE_FONDO = 1024 * 1024
/** Lo que imprimió la parte de fondo que se guarda para el registro y Pedir arreglo. */
export const LINEAS_FONDO = 200

/** El tamaño de un mensaje pasado a JSON, o null si no se puede pasar (una función, un ciclo). */
export function tamanoJson(dato: unknown): number | null {
  try {
    const t = JSON.stringify(dato === undefined ? null : dato)
    return t === undefined ? null : t.length
  } catch {
    return null
  }
}

/** Hasta cuánto texto copiado le llega a un plugin (`$.portapapeles`). */
export const MAX_PORTAPAPELES = 20_000

/** Lo que pide `$.confirmar` (D-268), como lo dibuja la ventana. */
export interface ConfirmarPlugin {
  id: number
  ruta: string
  carpeta: string
  nombre: string
  texto: string
  detalle: string | null
  boton: string
  peligro: boolean
}
export type PedidoPlugin = z.infer<typeof esquemaPedido>

/** Topes de `$` (diseño técnico › Datos): leer hasta 2 MB por archivo, guardar hasta 1 MB en total. */
export const MAX_LEER = 2 * 1024 * 1024
export const MAX_GUARDADO = 1024 * 1024
/** Un evento tiene 5 s (sin contar lo que espera un `correr`); un `correr`, hasta 10 minutos y las últimas 2000 líneas. */
export const TIEMPO_EVENTO_MS = 5000
export const TIEMPO_CORRER_MS = 10 * 60_000
export const LINEAS_CORRER = 2000
/** Lo que recibe el plugin de un botón: las últimas 200 líneas. */
export const LINEAS_BOTON = 200

/** Lo que imprimió una consola, sin colores ni retornos de carro, en sus últimas `n` líneas. */
export function ultimasLineas(texto: string, n: number): string {
  const limpio = texto
    // biome-ignore lint/suspicious/noControlCharactersInRegex: son los códigos de color de la consola.
    .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
    // biome-ignore lint/suspicious/noControlCharactersInRegex: los títulos de ventana de la consola.
    .replace(/\u001b\][^\u0007]*(\u0007|\u001b\\)/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
  const lineas = limpio.split('\n')
  while (lineas.length > 0 && lineas.at(-1)?.trim() === '') lineas.pop()
  return lineas.slice(-n).join('\n')
}

/** Lo que dice el botón que abre un plugin en lo que nombró la IA (T-369), en el chat y en la Bandeja. */
export const textoDeVer = (nombre: string, plugin: string): string => `Ver ${nombre} en ${plugin}`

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
  /** Cómo se ve su panel (D-268): con las piezas o con su propia página, en un `webview` de la sección. */
  vista: 'piezas' | 'propia'
  /** Con su parte de fondo con Node (D-373). */
  conFondo?: boolean
}

export interface AvisoPlugin {
  ruta: string
  carpeta: string
  nombre: string
  descripcion: string | null
  /**
   * Los de Iridium al encontrarlo; `propio`, el que da el plugin con `$.avisar`; `apagado`, se apagó solo (PG-I2);
   * `sin-abrir` y `no-hay`, no se puede mostrar lo que nombró la IA: está sin prender o no existe (T-369).
   */
  tipo: AvisoEncontrado | 'propio' | 'apagado' | 'sin-abrir' | 'no-hay'
  nuevo: string[]
  /** El texto del aviso de un plugin, o el motivo del apagado. */
  texto?: string
  estado?: EstadoPieza
}

/** El panel de un plugin con código, como lo ve la ventana (`ux.md` › El panel › Estados). */
export interface PanelPluginVista {
  /** Lo último que mostró (al instante, aunque esté dormido); null si nunca mostró nada. */
  piezas: Pieza[] | null
  fecha: number | null
  /** Lo que falló la última vez («No respondió en 5 s» o el error); null si anduvo. */
  error: string | null
  /** Está despertando para mostrar y no hay nada guardado. */
  cargando: boolean
  /** La acción de una fila que está haciendo («Desinstalando…»). */
  haciendo: { fila: string; texto: string } | null
}

export const PANEL_VACIO: PanelPluginVista = {
  piezas: null,
  fecha: null,
  error: null,
  cargando: false,
  haciendo: null,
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
    case 'fallo':
      return `Se apagó: ${p.motivo ?? `falló ${MAX_FALLAS} veces seguidas`}`
  }
}

/** El pedido citado de Pedir arreglo o de ponerlo al día (D-196): lo manda el usuario. */
export function textoArreglo(p: Pick<PluginVista, 'carpeta' | 'nombre' | 'estado' | 'motivo'>): string {
  const carpeta = `${CARPETA_PLUGINS}/${p.carpeta}/`
  if (p.estado === 'otra-version')
    return `El plugin «${p.nombre}» (\`${carpeta}\`) ${p.motivo ?? 'pide otra versión del contrato'}. Ponlo al día con la versión ${CONTRATOS.at(-1)} del contrato, como dice \`referencias/plugins.md\` del framework.`
  if (p.estado === 'fallo' || p.estado === 'prendido')
    return `El plugin «${p.nombre}» (\`${carpeta}\`) falla al correr: ${p.motivo ?? 'no respondió'}. El detalle está en el registro de Iridium de hoy. Arregla su \`${/parte de fondo/i.test(p.motivo ?? '') ? 'fondo.js' : 'plugin.js'}\` como dice \`referencias/plugins.md\` del framework; al guardarlo, Iridium lo vuelve a probar.`
  return `El plugin «${p.nombre}» (\`${carpeta}\`) no carga: ${p.motivo ?? 'la ficha está mal escrita'}. Arregla su \`plugin.json\` como dice \`referencias/plugins.md\` del framework.`
}
