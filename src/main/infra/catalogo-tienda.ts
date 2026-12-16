// Publicar y Sacar de la Tienda (T-182, D-295 › Publicar en la tienda y Sacar de la tienda): el clon del catálogo en
// los datos de Iridium (`tienda/clon/`). Cada cambio trae lo último del remoto, escribe (o borra) la carpeta de la app,
// rehace el índice y el `LEEME.md` a partir de todas las fichas, hace un commit y lo sube con la sesión de git (el
// Administrador de credenciales; Iridium no guarda ninguna clave). Si el push choca porque otro cambio llegó en el
// medio, vuelve a traer, rehace y prueba una vez más; si vuelve a chocar, deja el clon como el remoto y lo dice.
// El commit va con la cuenta de GitHub y su correo `noreply`: el correo de git no sale en un repo público.
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { armarIndice, leemeDelCatalogo } from '../core/tienda'
import { borrarTodo } from './fs-sin-asar'

/** Lo que puede tardar el inicio de sesión en la ventana de git, o subir las capturas. */
const ESPERA_MS = 5 * 60_000

/** El remoto del catálogo: de dónde se clona y adónde se sube, y cómo se crea la primera vez. */
export interface RemotoCatalogo {
  /** `https://github.com/<dueño>/<repo>.git` (en las pruebas, una carpeta). */
  url: string
  /** Crea el repo público del catálogo, vacío. Si ya existe, no hace nada. */
  crear(): Promise<void>
}

/** El push chocó dos veces con otro cambio del catálogo: no se publicó y el clon quedó como el remoto. */
export class ChoqueEnElCatalogo extends Error {
  constructor() {
    super('No se pudo publicar: el catálogo cambió en el medio')
  }
}

const RECHAZADO = /\[rejected\]|fetch first|non-fast-forward|failed to push some refs/i

function correrGit(carpeta: string, args: string[]): Promise<string> {
  return new Promise((listo, fallo) => {
    execFile(
      'git',
      ['-c', 'core.quotepath=off', '-c', 'core.autocrlf=false', '--no-pager', ...args],
      {
        cwd: carpeta,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
        timeout: ESPERA_MS,
        // Sin preguntas en una consola que no existe; la ventana del Administrador de credenciales sí puede abrirse.
        env: { ...process.env, LC_ALL: 'C', LANGUAGE: 'C', GIT_TERMINAL_PROMPT: '0' },
      },
      (e, texto, error) => {
        if (!e) return listo(texto)
        if ((e as NodeJS.ErrnoException).code === 'ENOENT')
          return fallo(new Error('No se encontró git en la PC.'))
        fallo(new Error(error.trim() || e.message))
      },
    )
  })
}

/** Los archivos de una app en el catálogo: la ficha, el ícono y las capturas, con su nombre. */
export interface ArchivosDeApp {
  id: string
  archivos: { nombre: string; bytes: Buffer | string }[]
}

export class ClonCatalogo {
  constructor(
    /** `tienda/clon/` en los datos de Iridium. */
    private readonly carpeta: string,
    private readonly remoto: RemotoCatalogo,
  ) {}

  private git(args: string[]): Promise<string> {
    return correrGit(this.carpeta, args)
  }

  /** Si el remoto tiene ya su rama `main`. */
  private async hayMain(): Promise<boolean> {
    try {
      await this.git(['rev-parse', '--verify', '--quiet', 'refs/remotes/origin/main'])
      return true
    } catch {
      return false
    }
  }

  /** Deja el clon igual al remoto: lo clona si no está; si está, trae y descarta todo lo local. */
  async traer(): Promise<void> {
    if (!existsSync(join(this.carpeta, '.git'))) {
      await borrarTodo(this.carpeta).catch(() => undefined)
      await mkdir(this.carpeta, { recursive: true })
      await this.git(['clone', '--quiet', '--', this.remoto.url, '.'])
    } else {
      await this.git(['remote', 'set-url', 'origin', this.remoto.url])
      await this.git(['fetch', '--quiet', '--prune', 'origin'])
    }
    if (await this.hayMain()) {
      await this.git(['checkout', '--quiet', '-B', 'main', 'origin/main'])
      await this.git(['reset', '--quiet', '--hard', 'origin/main'])
    } else {
      // El catálogo recién creado está vacío: la rama empieza con el primer commit.
      await this.git(['symbolic-ref', 'HEAD', 'refs/heads/main'])
      await this.git(['rm', '-r', '-q', '--cached', '--ignore-unmatch', '.'])
    }
    await this.git(['clean', '-q', '-f', '-d', '-x'])
  }

  /** Las fichas de todas las apps del clon, para rehacer el índice. */
  private async fichas(): Promise<{ carpeta: string; texto: string }[]> {
    const apps = join(this.carpeta, 'apps')
    let carpetas: string[] = []
    try {
      carpetas = (await readdir(apps, { withFileTypes: true }))
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    } catch {
      return []
    }
    const r: { carpeta: string; texto: string }[] = []
    for (const c of carpetas)
      try {
        r.push({ carpeta: c, texto: await readFile(join(apps, c, 'ficha.json'), 'utf8') })
      } catch {
        // Una carpeta sin ficha no entra al índice.
      }
    return r
  }

  /** Escribe `catalogo.json` y `LEEME.md` a partir de las fichas; devuelve las carpetas que no entraron. */
  private async rehacerIndice(ahora: Date): Promise<string[]> {
    const { indice, saltadas } = armarIndice(await this.fichas(), ahora)
    await writeFile(join(this.carpeta, 'catalogo.json'), `${JSON.stringify(indice, null, 2)}\n`, 'utf8')
    await writeFile(join(this.carpeta, 'LEEME.md'), leemeDelCatalogo(indice), 'utf8')
    return saltadas
  }

  /**
   * Un cambio del catálogo: trae lo último, aplica `cambio` sobre el clon, rehace el índice, hace el commit con
   * `mensaje` y lo sube. Si el push choca, una vez más desde lo último; si vuelve a chocar, `ChoqueEnElCatalogo`.
   * Cualquier error deja el clon como el remoto. `cuenta`: la de GitHub, para el autor del commit.
   */
  async cambiar(o: {
    mensaje: string
    cuenta: string
    cambio: (clon: string) => Promise<void>
    ahora: () => Date
  }): Promise<void> {
    const autor = [
      '-c',
      `user.name=${o.cuenta}`,
      '-c',
      `user.email=${o.cuenta}@users.noreply.github.com`,
      '-c',
      'commit.gpgsign=false',
    ]
    for (let intento = 0; ; intento++) {
      await this.traer()
      try {
        await o.cambio(this.carpeta)
        await this.rehacerIndice(o.ahora())
        await this.git(['add', '-A'])
        const cambiado = (await this.git(['status', '--porcelain'])).trim()
        if (!cambiado) return
        await this.git([...autor, 'commit', '--quiet', '--no-verify', '-m', o.mensaje])
        await this.git(['push', '--quiet', 'origin', 'HEAD:refs/heads/main'])
        // Que el clon sepa lo que subió (la próxima vez trae solo lo nuevo).
        await this.git(['fetch', '--quiet', 'origin']).catch(() => undefined)
        return
      } catch (e) {
        const choco = e instanceof Error && RECHAZADO.test(e.message)
        await this.traer().catch(() => undefined)
        if (!choco) throw e
        if (intento >= 1) throw new ChoqueEnElCatalogo()
      }
    }
  }

  /** Publica (o pone al día) una app: reemplaza su carpeta entera por estos archivos. */
  async publicar(app: ArchivosDeApp, mensaje: string, cuenta: string, ahora: () => Date): Promise<void> {
    await this.cambiar({
      mensaje,
      cuenta,
      ahora,
      cambio: async (clon) => {
        const carpeta = join(clon, 'apps', app.id)
        await rm(carpeta, { recursive: true, force: true })
        await mkdir(carpeta, { recursive: true })
        for (const a of app.archivos) await writeFile(join(carpeta, a.nombre), a.bytes)
      },
    })
  }

  /**
   * Una versión nueva que subió sola (D-339): en la ficha 2 de esa app cambia solo `ultima` (lo que trae `ultima`) y
   * vacía «qué cambió», que hablaba de la versión de antes; lo demás (el nombre, el ícono, las capturas) queda como está.
   * Si la app ya no está en el catálogo, falla.
   */
  async ponerUltima(
    id: string,
    ultima: { escritorio?: string; android?: string },
    mensaje: string,
    cuenta: string,
    ahora: () => Date,
  ): Promise<void> {
    await this.cambiar({
      mensaje,
      cuenta,
      ahora,
      cambio: async (clon) => {
        const archivo = join(clon, 'apps', id, 'ficha.json')
        const ficha = JSON.parse(await readFile(archivo, 'utf8')) as Record<string, unknown>
        if (ficha.version !== 2) throw new Error('esa app no tiene la ficha 2')
        const antes = (ficha.ultima ?? {}) as Record<string, unknown>
        ficha.ultima = { ...antes, ...ultima }
        ficha.cambios = ''
        await writeFile(archivo, `${JSON.stringify(ficha, null, 2)}\n`)
      },
    })
  }

  /** Saca una app: borra su carpeta (las versiones siguen en su repo). */
  async sacar(id: string, mensaje: string, cuenta: string, ahora: () => Date): Promise<void> {
    await this.cambiar({
      mensaje,
      cuenta,
      ahora,
      cambio: (clon) => rm(join(clon, 'apps', id), { recursive: true, force: true }),
    })
  }
}

/**
 * Las cuentas de GitHub con sesión en git, sin abrir ninguna ventana (`git credential-manager github list`, el
 * Administrador de credenciales de Git para Windows). Sin él, ninguna: Publicar no aparece.
 */
export function cuentasDeGithub(): Promise<string[]> {
  return new Promise((listo) => {
    execFile(
      'git',
      ['credential-manager', 'github', 'list'],
      {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 15_000,
        env: { ...process.env, GCM_INTERACTIVE: 'never', GIT_TERMINAL_PROMPT: '0' },
      },
      (e, texto) =>
        listo(
          e
            ? []
            : texto
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter((l) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(l)),
        ),
    )
  })
}

/** El remoto de verdad: `https://github.com/<catálogo>.git`, creado la primera vez con la sesión de git. */
export function remotoDeGithub(catalogo: string, crear: (nombre: string) => Promise<void>): RemotoCatalogo {
  const nombre = catalogo.split('/')[1] ?? catalogo
  return {
    url: `https://github.com/${catalogo}.git`,
    crear: async () => {
      try {
        await crear(nombre)
      } catch (e) {
        // Ya existe (se creó antes y no llegó a tener el índice): se sigue con ese.
        if (!(e instanceof Error && /Ya tienes un repositorio/.test(e.message))) throw e
      }
    },
  }
}
