// T-442: un repositorio de muestra se arma una vez por archivo de pruebas y cada prueba recibe su copia. Armarlo son
// seis o siete pedidos a git antes de cada una; copiarlo, uno.
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * `armar` deja lo suyo en la carpeta que recibe; `repo` es dónde queda el repositorio adentro (sin él, ahí mismo). Lo
 * que devuelve copia todo eso a `destino`.
 */
export function repoModelo(
  armar: (carpeta: string) => Promise<void>,
  repo = '.',
): (destino: string) => Promise<void> {
  let modelo: Promise<string> | null = null
  return async (destino) => {
    modelo ??= (async () => {
      const carpeta = await mkdtemp(join(tmpdir(), 'iridium-modelo-'))
      await armar(carpeta)
      // Los ejemplos que pone git no corren nunca.
      await rm(join(carpeta, repo, '.git', 'hooks'), { recursive: true, force: true })
      return carpeta
    })()
    await cp(await modelo, destino, { recursive: true, preserveTimestamps: true })
    // Los archivos son otros: que git los reconozca como los que guardó.
    execFileSync('git', ['update-index', '-q', '--refresh'], { cwd: join(destino, repo), stdio: 'ignore' })
  }
}
