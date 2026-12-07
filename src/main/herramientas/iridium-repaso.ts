// El comando `iridium-repaso` (T-182, D-304): el repaso de privacidad de la Tienda para el script de publicar de cada
// app (la receta `recetas/actualizacion-sola.md`): antes de subir una versión, abre su instalador sin instalarlo y
// busca lo que no tiene que salir (la carpeta de proyectos, la del usuario, el correo de git, los nombres de los otros
// proyectos, claves). Lo propio frena; lo de las dependencias solo avisa. Nunca muestra lo encontrado: qué y dónde.
//
// Corre fuera de Iridium, con el Node del proyecto: `tools/armar-tienda.mjs` lo arma en un solo archivo
// (`out/tienda/iridium-repaso.mjs`) e Iridium lo copia con su 7-Zip a `herramientas/repaso/`, junto a los comandos de
// las IA, en el PATH de lo que corre (`infra/numeros.ts`).
//
// Uso: iridium-repaso <instalador.exe> [--notas <texto>] [--repo <carpeta>] [--7za <ruta>]
// Salida: 0 nada frena (puede haber avisos), 1 frena (no se publica), 2 no se pudo repasar (tampoco se publica).
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  describirHallazgo,
  type Hallazgo,
  proyectosDistintivos,
  reglasDeRepaso,
  repasar,
} from '../core/repaso'
import { datosDeLaPC, nombresDeProyectos, raizDelRepo } from '../infra/privado-de-la-pc'
import { ErrorDeInstalador, repasarInstalador } from '../infra/repaso-instalador'

export const SALIDA_REPASO = { limpio: 0, frena: 1, noCorre: 2 } as const

export interface PedidoDeRepaso {
  instalador: string
  notas?: string
  repo: string
  sieteZip: string
}

/** Lee los argumentos; `{ error }` con el porqué si algo no va. */
export function leerArgumentos(
  args: string[],
  o: { carpeta: string; sieteZip: string },
): PedidoDeRepaso | { error: string } {
  let instalador: string | undefined
  let notas: string | undefined
  let repo: string | undefined
  let sieteZip = o.sieteZip
  for (let i = 0; i < args.length; i++) {
    const a = args[i] ?? ''
    const valor = () => {
      const v = args[++i]
      if (v === undefined) throw new Error(`falta el valor de ${a}`)
      return v
    }
    try {
      if (a === '--notas') notas = valor()
      else if (a === '--repo') repo = valor()
      else if (a === '--7za') sieteZip = valor()
      else if (a.startsWith('--')) return { error: `no conozco la opción ${a}` }
      else if (instalador === undefined) instalador = a
      else return { error: `sobra ${a}: va un solo instalador` }
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) }
    }
  }
  if (!instalador) return { error: 'falta el instalador (el .exe que se va a publicar)' }
  return {
    instalador: resolve(o.carpeta, instalador),
    ...(notas !== undefined ? { notas } : {}),
    repo: raizDelRepo(resolve(o.carpeta, repo ?? '.')),
    sieteZip,
  }
}

/** Repasa y dice qué encontró: el código de salida y las líneas para la consola. */
export async function correrRepaso(p: PedidoDeRepaso): Promise<{ codigo: number; lineas: string[] }> {
  if (!existsSync(p.instalador))
    return {
      codigo: SALIDA_REPASO.noCorre,
      lineas: [`iridium-repaso: no existe el instalador ${p.instalador}`],
    }
  const privado = datosDeLaPC(p.repo)
  const nombres = nombresDeProyectos(p.repo)
  const inicio = Date.now()
  let hallazgos: Hallazgo[]
  let archivos: number
  try {
    const r = await repasarInstalador({
      instalador: p.instalador,
      sieteZip: p.sieteZip,
      privado,
      proyectos: nombres,
    })
    hallazgos = r.hallazgos
    archivos = r.archivos
  } catch (e) {
    const porque =
      e instanceof ErrorDeInstalador && e.motivo === 'sin-7zip'
        ? 'falta el 7-Zip de Iridium (abre Iridium una vez para que lo deje)'
        : e instanceof Error
          ? e.message
          : String(e)
    return { codigo: SALIDA_REPASO.noCorre, lineas: [`iridium-repaso: no se pudo repasar: ${porque}.`] }
  }
  // Las notas de la versión salen tal cual en GitHub: frenan como lo propio.
  if (p.notas?.trim())
    hallazgos.push(
      ...repasar(
        [{ archivo: 'las notas de la versión', texto: p.notas }],
        reglasDeRepaso({ ...privado, proyectos: proyectosDistintivos(nombres, '') }),
      ),
    )
  const frenan = hallazgos.filter((h) => h.frena)
  const lineas = [...frenan, ...hallazgos.filter((h) => !h.frena)].map(
    (h) => `${h.frena ? 'Frena' : 'Aviso'}: ${describirHallazgo(h)}`,
  )
  const segundos = Math.round((Date.now() - inicio) / 1000)
  if (frenan.length) {
    lineas.push(
      `No se publica: lo armado lleva algo privado (${frenan.length} ${frenan.length === 1 ? 'lugar' : 'lugares'}, arriba). ` +
        'Sácalo del código, commitéalo y arma de nuevo.',
    )
    return { codigo: SALIDA_REPASO.frena, lineas }
  }
  lineas.push(`El repaso no encontró nada que frene (${archivos} archivos en ${segundos} s).`)
  return { codigo: SALIDA_REPASO.limpio, lineas }
}

/** Correr como comando: el 7-Zip está al lado del archivo armado. */
async function principal(): Promise<void> {
  const aca = dirname(fileURLToPath(import.meta.url))
  const pedido = leerArgumentos(process.argv.slice(2), {
    carpeta: process.cwd(),
    sieteZip: join(aca, '7za.exe'),
  })
  if ('error' in pedido) {
    console.error(`iridium-repaso: ${pedido.error}.`)
    console.error('Uso: iridium-repaso <instalador.exe> [--notas <texto>] [--repo <carpeta>]')
    process.exit(SALIDA_REPASO.noCorre)
  }
  const { codigo, lineas } = await correrRepaso(pedido)
  for (const l of lineas) (codigo === SALIDA_REPASO.limpio ? console.log : console.error)(l)
  process.exit(codigo)
}

// Solo como comando (el armado lo marca); importado en las pruebas, no corre.
declare const __IRIDIUM_REPASO_COMANDO__: boolean | undefined
if (typeof __IRIDIUM_REPASO_COMANDO__ !== 'undefined' && __IRIDIUM_REPASO_COMANDO__) void principal()
