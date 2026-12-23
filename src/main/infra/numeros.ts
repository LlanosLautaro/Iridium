// Los números los da Iridium (En paralelo, parte 3: T-157, D-254 punto 4). Dos cosas:
// - el comando `iridium-numero` que corre cualquier IA desde su terminal: Iridium copia el script a sus datos
//   (`herramientas/`) y pone esa carpeta en el PATH de las sesiones;
// - lo mismo desde el código de Iridium, para los `T-n` que escribe (las ideas): el mismo candado y el mismo archivo
//   que el script, así los dos se turnan y nunca dan el mismo número.
// El script es PowerShell y no Node con el ejecutable de Iridium: la versión armada no corre como Node (D-076).
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { delimiter, join, win32 } from 'node:path'
import {
  escribirDados,
  leerDados,
  mayorEscrito,
  numeroDeRespuesta,
  siguienteNumero,
  type TipoNumero,
} from '../core/paralelo'
import { escribirAtomico } from './escritura'

export const NOMBRE_COMANDO = 'iridium-numero'
/** Cuánto se espera el candado y cuándo uno se da por abandonado, como en el script. */
const ESPERA_CANDADO_MS = 5_000
const CANDADO_ABANDONADO_MS = 10_000
const PAUSA_MS = 40

/** Cómo se lee una ruta para identificar el proyecto: igual que `Normalizar` del script. */
export function normalizarRuta(r: string): string {
  return win32.resolve(r.replaceAll('/', '\\')).replace(/\\+$/, '').toLowerCase()
}

/** El id de la cuenta de un proyecto: los 16 primeros del SHA-1 de su repositorio común (o su carpeta, sin git). */
export function idDeCuenta(clave: string): string {
  return createHash('sha1').update(normalizarRuta(clave), 'utf8').digest('hex').slice(0, 16)
}

function git(carpeta: string, args: string[]): Promise<string | null> {
  return new Promise((listo) => {
    execFile(
      'git',
      ['-C', carpeta, ...args],
      { encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } },
      (e, salida) => listo(e ? null : salida),
    )
  })
}

/** El repositorio común y las carpetas donde mirar lo escrito (el proyecto y cada copia). */
async function cuentaDe(carpeta: string): Promise<{ id: string; raices: string[] }> {
  const comun = (await git(carpeta, ['rev-parse', '--path-format=absolute', '--git-common-dir']))?.trim()
  const lista = comun ? await git(carpeta, ['worktree', 'list', '--porcelain']) : null
  const raices = (lista ?? '')
    .split(/\r?\n/)
    .flatMap((l) => (l.startsWith('worktree ') ? [l.slice(9).trim()] : []))
  return { id: idDeCuenta(comun || carpeta), raices: raices.length ? raices : [carpeta] }
}

async function texto(ruta: string): Promise<string | null> {
  return readFile(ruta, 'utf8').catch(() => null)
}

/** El mayor de ese tipo escrito en una carpeta: sus `estado.md`, `decisiones.md`, `trabajo.md` y `respuestas/`. */
async function escritoEn(raiz: string, tipo: TipoNumero): Promise<number> {
  const docs = join(raiz, 'docs')
  const rutas = ['estado.md', 'decisiones.md', 'trabajo.md'].map((a) => join(docs, a))
  for (const m of await readdir(join(docs, 'modulos'), { withFileTypes: true }).catch(() => []))
    if (m.isDirectory()) rutas.push(join(docs, 'modulos', m.name, 'estado.md'))
  const textos = (await Promise.all(rutas.map(texto))).filter((t): t is string => t !== null)
  let mayor = mayorEscrito(textos, tipo)
  if (tipo === 'Q')
    for (const n of await readdir(join(docs, 'respuestas')).catch(() => [] as string[]))
      mayor = Math.max(mayor, numeroDeRespuesta(n))
  return mayor
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Toma el candado o falla a los 5 s; uno de más de 10 s se borra. Es un archivo creado con `wx` (CreateNew: lo crea
 * de un solo golpe o falla si ya está), como en el script.
 */
async function tomarCandado(candado: string): Promise<void> {
  const limite = Date.now() + ESPERA_CANDADO_MS
  for (;;) {
    try {
      await writeFile(candado, '', { flag: 'wx' })
      return
    } catch (e) {
      const codigo = (e as NodeJS.ErrnoException).code
      // Windows da EPERM si otro lo está soltando justo ahora (borrado a medias): se espera igual que uno tomado (T-327).
      // Si sigue así hasta el límite, es un permiso de verdad y se dice ese error.
      if (codigo !== 'EEXIST' && (codigo !== 'EPERM' || Date.now() > limite)) throw e
    }
    // El archivo queda vacío: su fecha de cambio es la de cuando se tomó (el script mira la misma).
    const desde = await stat(candado).then(
      (s) => s.mtimeMs,
      () => null,
    )
    if (desde !== null && Date.now() - desde > CANDADO_ABANDONADO_MS) {
      await rm(candado, { force: true })
      continue
    }
    if (Date.now() > limite) throw new Error('otro pedido de número tiene el candado hace rato')
    await esperar(PAUSA_MS)
  }
}

/**
 * Da el siguiente número de ese tipo para el proyecto de esa carpeta (o una copia suya) y lo anota: `T-180`.
 * @param carpetaNumeros `numeros/` de los datos de Iridium.
 */
export async function darNumero(carpetaNumeros: string, carpeta: string, tipo: TipoNumero): Promise<string> {
  const { id, raices } = await cuentaDe(carpeta)
  await mkdir(carpetaNumeros, { recursive: true })
  const candado = join(carpetaNumeros, `${id}.lock`)
  const archivo = join(carpetaNumeros, `${id}.json`)
  await tomarCandado(candado)
  try {
    const dados = leerDados(await texto(archivo))
    const escrito = Math.max(0, ...(await Promise.all(raices.map((r) => escritoEn(r, tipo)))))
    const n = siguienteNumero(dados, escrito, tipo)
    await escribirAtomico(archivo, escribirDados({ ...dados, [tipo]: n }))
    return `${tipo}-${n}`
  } finally {
    await rm(candado, { force: true }).catch(() => {})
  }
}

/**
 * Los comandos de las IA: el de los números, el del control a pedido (T-183, `infra/control-comando.ts`) y el repaso de
 * privacidad para el script de publicar de cada app (T-182, D-304; lo que corre lo copia `instalarRepaso`).
 */
export const COMANDOS = [NOMBRE_COMANDO, 'iridium-control', 'iridium-repaso'] as const

/** Lo que `iridium-repaso` necesita al lado, en `herramientas/repaso/`: lo arma `tools/armar-tienda.mjs` en `out/tienda/`. */
export const ARCHIVOS_DEL_REPASO = ['iridium-repaso.mjs', '7za.exe', '7za-licencia.txt'] as const

/** Copia el repaso armado y su 7-Zip a `herramientas/repaso/`; solo lo que cambió. Sin el armado, no copia nada. */
export async function instalarRepaso(origen: string, herramientas: string): Promise<void> {
  const destino = join(herramientas, 'repaso')
  await mkdir(destino, { recursive: true })
  for (const nombre of ARCHIVOS_DEL_REPASO) {
    const nuevo = await readFile(join(origen, nombre))
    const actual = await readFile(join(destino, nombre)).catch(() => null)
    if (!actual?.equals(nuevo)) await writeFile(join(destino, nombre), nuevo)
  }
}

/** Los tres archivos de cada comando: el script y cómo lo corren cmd/PowerShell (Codex) y Git Bash (Claude). */
export async function instalarComando(origen: string, herramientas: string): Promise<void> {
  const fin = (t: string, eol: string) => t.replace(/\r?\n/g, eol)
  const archivos: [string, string][] = []
  for (const comando of COMANDOS)
    archivos.push(
      [`${comando}.ps1`, fin(await readFile(join(origen, `${comando}.ps1`), 'utf8'), '\r\n')],
      [`${comando}.cmd`, fin(await readFile(join(origen, `${comando}.cmd`), 'utf8'), '\r\n')],
      // Git Bash no lee un script con CRLF: va con LF aunque git lo haya traído con CRLF.
      [comando, fin(await readFile(join(origen, comando), 'utf8'), '\n')],
    )
  await mkdir(herramientas, { recursive: true })
  for (const [nombre, contenido] of archivos) {
    const destino = join(herramientas, nombre)
    if ((await texto(destino)) !== contenido) await writeFile(destino, contenido, 'utf8')
  }
}

/** Suma la carpeta al PATH de Iridium: las sesiones (Claude y Codex) lo heredan. */
export function ponerEnPath(herramientas: string, env: NodeJS.ProcessEnv = process.env): void {
  const actual = env.PATH ?? ''
  const partes = actual.split(delimiter).map((p) => normalizarRuta(p || '.'))
  if (!partes.includes(normalizarRuta(herramientas)))
    env.PATH = actual ? `${herramientas}${delimiter}${actual}` : herramientas
}

/** Lo que se le dice a la IA de un proyecto (D-254 › 4): el comando por su nombre y, si no anda, su ruta. */
export function instruccionNumeros(herramientas: string): string {
  return (
    'Los números nuevos (Q-n, D-n, T-n) te los da Iridium, para que no se repitan con otra IA que trabaje en el ' +
    `proyecto: corre \`${NOMBRE_COMANDO} Q\` (o D, o T) en la carpeta del proyecto y usa el que devuelve; ` +
    `si la terminal no lo encuentra, está en ${herramientas} (\`${NOMBRE_COMANDO}.cmd\` para cmd y PowerShell, ` +
    `\`${NOMBRE_COMANDO}\` para Git Bash).`
  )
}
