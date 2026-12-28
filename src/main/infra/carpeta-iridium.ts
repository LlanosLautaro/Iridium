// La carpeta Iridium en el disco (D-083): crear Ideas y Skills si faltan, decir dónde va la Biblioteca (D-429), y mudarlas con lo que depende de su ruta
// (los enlaces de las skills propias y las conversaciones de Claude Code).
import { lstat, mkdir, readdir, readlink, rename, symlink, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { CARPETA_TEMA } from '../../compartido/puente'
import {
  CUALES,
  type Cual,
  carpetaDeConversaciones,
  INICIALES,
  rutaMudada,
  rutasIridium,
} from '../core/carpeta-iridium'
import { borrarTodo, copiarTodo } from './fs-sin-asar'
import { carpetasDeMascotas } from './mascotas'
import { existeCarpeta } from './raiz'

export interface CarpetasEnDisco {
  /** La carpeta que se usa para cada una; null si no está ni se pudo crear. */
  rutas: Record<Cual, string | null>
  /** Las de antes que faltan mudar. */
  mudanza: Record<Cual, string | null> | null
  /** La carpeta del tema propio (T-75), si ya se hizo: no se crea sola ni se muda. */
  tema?: string | null
  /** Las carpetas de las mascotas propias (frente Mascotas, MS-9): no se crean solas ni se mudan. */
  mascotas?: string[]
}

/** Crea una de las dos con lo que lleva al empezar. Si ya existe, no toca nada. */
async function crear(ruta: string, cual: Exclude<Cual, 'biblioteca'>): Promise<void> {
  await mkdir(ruta, { recursive: true })
  for (const [archivo, texto] of Object.entries(INICIALES[cual]))
    await writeFile(join(ruta, archivo), texto, { flag: 'wx' }).catch((e: NodeJS.ErrnoException) => {
      if (e.code !== 'EEXIST') throw e
    })
  if (cual === 'skills') await mkdir(join(ruta, 'skills'), { recursive: true })
}

/**
 * Las reglas de Ideas y Skills pasan de `CLAUDE.md` a `AGENTS.md`, que leen Claude y Codex (D-263): si está solo el de
 * antes, se renombra con su texto. Con los dos, o si no se puede, no toca nada.
 */
export async function pasarAAgents(ruta: string): Promise<void> {
  const nuevo = join(ruta, 'AGENTS.md')
  if (
    await lstat(nuevo).then(
      () => true,
      () => false,
    )
  )
    return
  await rename(join(ruta, 'CLAUDE.md'), nuevo).catch(() => undefined)
}

/**
 * Qué carpeta se usa para Ideas, para Skills y para la Biblioteca: la de `carpeta`; si falta y hay una de antes (en otra carpeta de
 * Iridium, `anteriores`), esa, y se ofrece mudarla; si no hay ninguna, se crea la nueva. La Biblioteca solo se
 * dice dónde va: la crea el único que escribe en ella (`infra/biblioteca.ts`).
 */
export async function prepararCarpetaIridium(
  carpeta: string,
  crearSiFalta = true,
  anteriores: string[] = [],
): Promise<CarpetasEnDisco> {
  const nuevas = rutasIridium(carpeta)
  const rutas: Record<Cual, string | null> = { ideas: null, skills: null, biblioteca: null }
  const mudanza: Record<Cual, string | null> = { ideas: null, skills: null, biblioteca: null }
  for (const cual of CUALES) {
    let vieja: string | null = null
    for (const posible of anteriores.map((a) => rutasIridium(a)[cual]))
      if (!vieja && (await existeCarpeta(posible))) vieja = posible
    if (await existeCarpeta(nuevas[cual])) rutas[cual] = nuevas[cual]
    else if (vieja) rutas[cual] = mudanza[cual] = vieja
    else if (cual === 'biblioteca') rutas[cual] = crearSiFalta ? nuevas[cual] : null
    else if (crearSiFalta)
      rutas[cual] = await crear(nuevas[cual], cual).then(
        () => nuevas[cual],
        () => null,
      )
    const ruta = rutas[cual]
    if (ruta && cual !== 'biblioteca') await pasarAAgents(ruta)
  }
  const tema = join(carpeta, CARPETA_TEMA)
  return {
    rutas,
    mudanza: CUALES.some((c) => mudanza[c]) ? mudanza : null,
    tema: (await existeCarpeta(tema)) ? tema : null,
    mascotas: await carpetasDeMascotas(carpeta),
  }
}

/** Mueve una carpeta entera; entre discos distintos, copia y después borra la de origen. */
export async function moverCarpeta(origen: string, destino: string): Promise<void> {
  if (await existeCarpeta(destino)) throw new Error(`Ya existe ${destino}`)
  await mkdir(dirname(destino), { recursive: true })
  try {
    await rename(origen, destino)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EXDEV') throw e
    await copiarTodo(origen, destino, { errorOnExist: true, force: false, preserveTimestamps: true })
    await borrarTodo(origen, { maxRetries: 3 })
  }
}

/**
 * Los enlaces de `.claude\skills` que apuntaban adentro de `antes` pasan a apuntar adentro de `despues`. Devuelve
 * los que no se pudieron rehacer.
 */
export async function reenlazarSkills(
  carpetaClaude: string,
  antes: string,
  despues: string,
): Promise<string[]> {
  const carpeta = join(carpetaClaude, 'skills')
  const fallas: string[] = []
  let nombres: string[]
  try {
    nombres = await readdir(carpeta)
  } catch {
    return fallas
  }
  for (const nombre of nombres) {
    const enlace = join(carpeta, nombre)
    try {
      if (!(await lstat(enlace)).isSymbolicLink()) continue
      const nuevo = rutaMudada(await readlink(enlace), antes, despues)
      if (!nuevo) continue
      await unlink(enlace)
      await symlink(nuevo, enlace, 'junction')
    } catch {
      fallas.push(nombre)
    }
  }
  return fallas
}

/**
 * Las conversaciones de Claude Code de `antes` (`.claude\projects\<ruta con guiones>`) pasan a las de `despues`, así
 * se pueden seguir desde Iridium. Si ya había conversaciones en `despues`, se suman archivo por archivo.
 */
export async function moverConversaciones(
  carpetaClaude: string,
  antes: string,
  despues: string,
): Promise<void> {
  const proyectos = join(carpetaClaude, 'projects')
  let nombres: string[]
  try {
    nombres = await readdir(proyectos)
  } catch {
    return
  }
  const buscada = carpetaDeConversaciones(antes).toLowerCase()
  const vieja = nombres.find((n) => n.toLowerCase() === buscada)
  if (!vieja) return
  const nueva = join(proyectos, carpetaDeConversaciones(despues))
  if (!(await existeCarpeta(nueva))) return rename(join(proyectos, vieja), nueva)
  for (const archivo of await readdir(join(proyectos, vieja)))
    await rename(join(proyectos, vieja, archivo), join(nueva, archivo)).catch(() => {})
}
