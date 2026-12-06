// Con qué se armó esta versión (`__ARMADO__`, que `electron.vite.config.ts` pone en la ventana y en el proceso
// principal): cuándo, el commit, si había cambios sin commitear y los últimos commits.
import { execSync } from 'node:child_process'
import { numeroDeVersion } from '../src/compartido/versiones.ts'
import { taparProyectos } from '../src/main/core/repaso.ts'
import { privadoDeEstaPC, textoDeDependencias } from './repaso.ts'

/** Donde un archivo nuevo sin commitear entra en la app armada; `tools/actualizar.ps1` usa la misma lista. */
export const CARPETAS_DE_LA_APP = ['src', 'recursos', 'extension', 'build']

/** Acerca de lo muestra (CO-I5) y publicar lo mira (D-191). Sin git, sin commit ni cambios. */
export function armado(carpeta = process.cwd()) {
  const git = (comando: string) => {
    try {
      return execSync(`git ${comando}`, {
        cwd: carpeta,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        maxBuffer: 32 * 1024 * 1024,
      }).trim()
    } catch {
      return ''
    }
  }
  const [commit = '', mensaje = ''] = git('log -1 --format=%h%n%s').split('\n')
  // Cuenta lo que entra en la app (D-191): un archivo del repo cambiado, salvo en `docs/` (una respuesta o una idea), y
  // uno nuevo solo donde se arma la app (`CARPETAS_DE_LA_APP`). Un archivo suelto de una herramienta (la caché de
  // `.impeccable/`, la configuración armada de electron-vite) no cambia lo armado y frenaba publicar: tres veces, la
  // última del 2026-12-04 al 2026-12-05.
  const cambiados = git('status --porcelain --untracked-files=no -- . ":(exclude)docs"')
  const nuevos = git(`ls-files --others --exclude-standard -- ${CARPETAS_DE_LA_APP.join(' ')}`)
  const sinGuardar = cambiados !== '' || nuevos !== ''
  // Los mensajes que lleva la app no nombran los otros proyectos del usuario (D-082, T-205): se tapan.
  const proyectos = (() => {
    try {
      return privadoDeEstaPC(carpeta, textoDeDependencias(carpeta)).proyectos
    } catch {
      return []
    }
  })()
  const cambios = cambiosArmados(git).map((c) => ({ ...c, mensaje: taparProyectos(c.mensaje, proyectos) }))
  return { fecha: Date.now(), commit, mensaje: taparProyectos(mensaje, proyectos), sinGuardar, cambios }
}

/** Cuántos commits lleva la versión: alcanzan para «Versiones anteriores» en Acerca de (NV-I1, D-253). */
export const CAMBIOS_ARMADOS = 300

/**
 * Los últimos commits que cambian la app (fuera de `docs/`: las respuestas y el plan no entran, NV-H1), del más nuevo
 * al más viejo, con el mensaje entero y el número de la versión que los trajo: la que se armaría en ese commit, con la
 * misma cuenta de `tools/version.ts` (los commits desde el último que cambió el `version` del `package.json`).
 */
function cambiosArmados(git: (comando: string) => string) {
  const numeros = numerosDeVersion(git)
  return git(`log -${CAMBIOS_ARMADOS} --format=%h%x1f%ct%x1f%B%x1e -- . ":(exclude)docs"`)
    .split('\x1e')
    .map((r) => r.replace(/^\s+/, '').split('\x1f'))
    .filter((c): c is [string, string, string] => c.length === 3 && c[0] !== '')
    .map(([commit, fecha, mensaje]) => ({
      commit,
      fecha: Number(fecha) * 1000,
      mensaje: mensaje.trim(),
      version: numeros.get(commit) ?? '',
    }))
}

/** El número de versión de cada commit de la rama (por su código corto), recorriéndola del más viejo al más nuevo. */
function numerosDeVersion(git: (comando: string) => string): Map<string, string> {
  // Los commits que cambiaron el `version`, con su diff en una sola llamada: el número nuevo es la línea `+ "version"`.
  // `version.:` (el punto, por las comillas): así el comando no depende de cómo escapa comillas la consola.
  const base = new Map<string, string>()
  for (const bloque of git('log --format=%x1e%h -U0 -G"version.:" -p -- package.json').split('\x1e')) {
    const h = bloque.split('\n', 1)[0]?.trim()
    const numero = /^\+\s*"version"\s*:\s*"([^"]+)"/m.exec(bloque)?.[1]
    if (h && numero) base.set(h, numero)
  }
  const numeros = new Map<string, string>()
  let actual = '1.0.0'
  let cuenta = 0
  for (const h of git('log --reverse --format=%h').split('\n').filter(Boolean)) {
    const nuevo = base.get(h)
    if (nuevo) {
      actual = nuevo
      cuenta = 0
    } else cuenta++
    numeros.set(h, numeroDeVersion(actual, cuenta))
  }
  return numeros
}
