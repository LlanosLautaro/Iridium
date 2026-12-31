// Publica la app de uso diario como versión de GitHub (D-085, D-171, scripts.md › Publicar la versión para compartir):
// arma su instalador desde `release/win-unpacked` (`tools/instalador.ts`) y lo sube con su `.blockmap` y `latest.yml`.
// Las copias instaladas la bajan solas con electron-updater (solo lo que cambió) y la ponen al cerrar Iridium.
// Publica lo que marca `main` (lo que se armó por última vez, D-070); si `main` no está en GitHub, lo sube. Con
// `--commit`, ese: la app de uso diario se publica sola con el commit de la versión en uso (T-132).
// Después, borra de GitHub las versiones viejas: quedan las últimas 5 (Q-290 y Q-291, `versionesParaBorrar`).
// Con `--desde <carpeta>`, la versión armada en otra carpeta (`tools/actualizar.ps1 -Release <carpeta>`): la de
// `nueva`, con el commit de su `lista.json`, o, si ya se puso, la de `win-unpacked` con `--commit`. Sirve para publicar
// sin cambiar la app de uso diario.
// Antes de subir nada, repasa lo armado y las notas (T-205, `tools/repaso.ts`): si llevan la carpeta de proyectos, la
// de tu usuario, tu correo, el nombre de otro proyecto o una clave, no publica y dice qué y dónde (nunca el texto).
// Y antes de crear la versión, el mismo repaso que cualquier app que publica (D-304, la receta
// `recetas/actualizacion-sola.md`): `iridium-repaso` sobre el instalador ya armado, que mira también adentro de los
// `.exe` y los archivos con claves; si frena o no pudo repasar, no publica y termina con error.
// La versión lleva también la última Biblioteca publicada desde esta PC (PL-I30, D-430), adentro del instalador y al
// lado: así las demás copias la encuentran siempre en la última versión. Si falta o no pasa el repaso, va la de antes;
// sin ninguna, la app se publica igual con las entradas que trae.
// Al terminar deja cómo le fue en `release/publicar-resultado.json` (T-412): si no salió, Iridium lo avisa. Lleva la
// versión y la clase de motivo, nunca lo encontrado. Con `--resultado <archivo>`, en otro lado.
// `IRIDIUM_GITHUB=http://127.0.0.1:<puerto>` publica en un GitHub de mentira (las pruebas): sin la sesión ni `git push`.
// Con `--repaso`, solo los dos repasos (arma el instalador y no sube nada). Los nombres de otros proyectos en las
// notas se tapan («otro proyecto»).
// La sesión de GitHub es la de git (D-081): si no hay, git abre su ventana.
// Uso: node --experimental-strip-types tools/publicar.ts [--repo dueño/nombre] [--commit c] [--desde carpeta]
//      [--version número] [--repaso]
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, delimiter, join } from 'node:path'
import type { MotivoNoSalio, ResultadoPublicar } from '../src/compartido/actualizar.ts'
import { VERSIONES_PUBLICADAS, versionesParaBorrar } from '../src/compartido/versiones.ts'
import { describirHallazgo } from '../src/main/core/repaso.ts'
import { ponerEnLaVersion } from '../src/main/infra/biblioteca-subir.ts'
import { armarInstalador, bibliotecaPara, versionDeApp } from './instalador.ts'
import { repasarApp } from './repaso.ts'

/** El GitHub de mentira de las pruebas: solo en esta PC, y nunca recibe la sesión de verdad. */
const deMentira = process.env.IRIDIUM_GITHUB ?? null
if (deMentira && !/^http:\/\/127\.0\.0\.1:\d+$/.test(deMentira))
  throw new Error('IRIDIUM_GITHUB es solo para un GitHub de mentira en esta PC (http://127.0.0.1:puerto).')
const API = deMentira ?? 'https://api.github.com'
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()

/** Por qué no sale, con la clase de motivo que ve el usuario en el aviso (T-412). */
class NoSale extends Error {
  readonly motivo: MotivoNoSalio
  constructor(motivo: MotivoNoSalio, mensaje: string) {
    super(mensaje)
    this.motivo = motivo
  }
}
/** Un pedido a GitHub; sin conexión, el motivo es ese. */
async function pedir(url: string, opciones: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url, opciones)
  } catch (e) {
    throw new NoSale('internet', `No hubo conexión con GitHub: ${e instanceof Error ? e.message : e}`)
  }
}
const rechazo = (r: Response, mensaje: string) =>
  new NoSale(r.status === 401 || r.status === 403 ? 'sesion' : 'github', mensaje)

function repoDeOrigin(): string {
  const url = git('remote', 'get-url', 'origin')
  const m = /github\.com[/:]([\w.-]+\/[\w.-]+?)(\.git)?$/.exec(url)
  if (!m?.[1]) throw new Error(`origin no es un repositorio de GitHub: ${url}`)
  return m[1]
}

function clave(): string {
  if (deMentira) return 'de-mentira'
  let salida = ''
  try {
    salida = execFileSync('git', ['credential', 'fill'], {
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
    })
  } catch {
    // Abajo: sin sesión.
  }
  const c = /^password=(.+)$/m.exec(salida)?.[1]?.trim()
  if (!c) throw new NoSale('sesion', 'No hay sesión de GitHub en git.')
  return c
}

const opcion = (nombre: string) => {
  const i = process.argv.indexOf(nombre)
  return i > 0 ? (process.argv[i + 1] ?? null) : null
}
const conRed = (hacer: () => string): string => {
  try {
    return hacer()
  } catch (e) {
    throw new NoSale('internet', `No se pudo hablar con GitHub: ${e instanceof Error ? e.message : e}`)
  }
}

/** La versión que se está publicando: la que dice Iridium o la de la app armada. */
let version = opcion('--version') ?? ''

/** Deja cómo terminó (T-412). Una que todavía no se intentó no borra el aviso de la que no salió. */
async function anotar(como: 'salio' | 'espera' | MotivoNoSalio): Promise<void> {
  const archivo = opcion('--resultado') ?? join('release', 'publicar-resultado.json')
  const antes = await readFile(archivo, 'utf8')
    .then((t) => (JSON.parse(t) as ResultadoPublicar).noSalio ?? null)
    .catch(() => null)
  const noSalio = como === 'salio' ? null : como === 'espera' ? antes : { version, motivo: como }
  const resultado: ResultadoPublicar = { version, fecha: Date.now(), noSalio }
  await writeFile(`${archivo}.nuevo`, JSON.stringify(resultado))
  await rename(`${archivo}.nuevo`, archivo)
}

/** Repasa, arma y sube. «espera»: todavía no toca publicarla. */
async function publicar(): Promise<'salio' | 'espera'> {
  const repo = opcion('--repo') ?? repoDeOrigin()
  const desde = opcion('--desde')
  const lista = desde ? join(desde, 'nueva', 'lista.json') : null
  const conLista = lista !== null && existsSync(lista)
  const app = desde ? join(desde, conLista ? 'nueva' : '', 'win-unpacked') : join('release', 'win-unpacked')
  if (!existsSync(join(app, 'Iridium.exe'))) throw new Error(`No está la app armada (${app}).`)
  const armada = versionDeApp(app)
  version ||= armada

  const ref =
    lista && conLista
      ? (JSON.parse((await readFile(lista, 'utf8')).replace(/^﻿/, '')) as {
          commit: string
          sinGuardar: boolean
        })
      : null
  if (ref?.sinGuardar)
    throw new Error('Esa versión se armó con cambios sin commitear: commitealos y armala de nuevo.')
  if (desde && !ref && !opcion('--commit')) throw new Error('Sin nueva/lista.json, falta --commit.')
  const base = ref?.commit ?? opcion('--commit') ?? 'main'
  const commit = git('rev-parse', '--short', base)
  const largo = git('rev-parse', base)
  const { hallazgos, notas: mensaje } = repasarApp({
    repo: process.cwd(),
    app,
    notas: git('log', '-1', '--format=%s', base),
  })
  const frenan = hallazgos.filter((h) => h.frena)
  for (const h of hallazgos) console.log(`${h.frena ? 'Frena' : 'Aviso'}: ${describirHallazgo(h)}`)
  if (frenan.length)
    throw new NoSale(
      'privado',
      `No se publica: lo armado lleva algo privado (${frenan.length} ${frenan.length === 1 ? 'lugar' : 'lugares'}, arriba). Sacalo del código, commitealo y armá de nuevo.`,
    )

  /**
   * El repaso del instalador que se va a subir (D-304), con el comando `iridium-repaso`: el que lleva la app que se
   * publica (con su 7-Zip al lado) o, si se armó antes de tenerlo, el que Iridium deja en su carpeta de herramientas
   * (en el PATH de lo que corre). Si frena (1) o no pudo repasar (2), tira: no se publica.
   */
  function repasarInstalador(exe: string): void {
    const repaso = [
      join(app, 'resources', 'tienda', 'iridium-repaso.mjs'),
      ...(process.env.PATH ?? '').split(delimiter).map((d) => join(d, 'repaso', 'iridium-repaso.mjs')),
    ].find((f) => existsSync(f))
    if (!repaso)
      throw new Error('No está el repaso de privacidad de Iridium (iridium-repaso): armá la app de nuevo.')
    // Sin las notas: ya las miró `repasarApp`, que descarta los nombres que son palabras de las dependencias («Scripts»).
    // El comando no los descarta en las notas, y frenaba versiones por el mensaje de su commit (T-412).
    const r = spawnSync(process.execPath, [repaso, exe, '--repo', process.cwd()], { stdio: 'inherit' })
    if (r.status !== 0)
      throw new NoSale(
        r.status === 1 ? 'privado' : 'otro',
        'No se publica: mirá arriba lo que encontró el repaso del instalador.',
      )
  }

  if (process.argv.includes('--repaso')) {
    const temporal = await mkdtemp(join(tmpdir(), 'iridium-repaso-'))
    try {
      console.log('Armando el instalador para repasarlo…')
      const instalador = await armarInstalador({ app, trabajo: temporal, repo, commit, mensaje })
      repasarInstalador(instalador.exe)
    } finally {
      await rm(temporal, { recursive: true, force: true })
    }
    return 'espera'
  }
  // Con `--version` (la que se publica sola, T-132): desde D-198 `win-unpacked` puede tener un armado que el Iridium
  // instalado todavía no puso. Se publica lo que está en uso, así que ese espera a entrar.
  if (version !== armada) {
    console.log(
      `La versión armada (${armada}) todavía no es la que está en uso (${version}): se publica cuando entre.`,
    )
    return 'espera'
  }
  // Las versiones armadas antes de D-171 no tienen número: electron-updater no sabría si es más nueva.
  if (version === '0.1.0')
    throw new Error('Esa app se armó sin número de versión: armala de nuevo (pnpm actualizar).')
  // electron-updater busca el .blockmap de la versión anterior cambiando el número en la dirección: la etiqueta es él.
  const etiqueta = `v${version}`
  const fecha = new Date()
  console.log(`Publicando ${commit} («${mensaje}») en ${repo} como ${etiqueta}…`)

  const token = clave()
  const encabezados = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'User-Agent': 'Iridium',
    'X-GitHub-Api-Version': '2022-11-28',
  }

  /** Borra las versiones que pasan de las últimas 5 (la etiqueta queda); si no puede, lo dice y sigue: la nueva ya salió. */
  const borrarViejas = () =>
    borrarLasQueSobran().catch((e) => console.log(`No se pudieron borrar las versiones viejas: ${e}`))
  async function borrarLasQueSobran(): Promise<void> {
    const r = await pedir(`${API}/repos/${repo}/releases?per_page=100`, { headers: encabezados })
    if (!r.ok) return console.log(`No se pudieron ver las versiones viejas: ${r.status}`)
    const viejas = versionesParaBorrar(
      (await r.json()) as {
        id: number
        tag_name: string
        draft: boolean
        published_at: string | null
      }[],
    )
    for (const v of viejas) {
      const b = await pedir(`${API}/repos/${repo}/releases/${v.id}`, {
        method: 'DELETE',
        headers: encabezados,
      })
      console.log(b.ok ? `     Borrada ${v.tag_name}` : `     No se pudo borrar ${v.tag_name}: ${b.status}`)
    }
    if (viejas.length) console.log(`Quedan las últimas ${VERSIONES_PUBLICADAS} versiones.`)
  }

  // La etiqueta apunta al commit publicado: tiene que estar en GitHub. Con `--commit` y sin `--desde` (la app de uso
  // diario la publica sola, T-132), el commit de la versión en uso, que `main` ya puede haber pasado.
  if (deMentira) console.log('1/4  GitHub de mentira: no se sube el código.')
  else if (!desde && largo === git('rev-parse', 'main')) {
    const remoto = conRed(() => git('ls-remote', 'origin', 'refs/heads/main')).split('\t')[0]
    if (remoto !== largo) {
      console.log('1/4  Subiendo main a GitHub…')
      conRed(() => git('push', 'origin', 'main:refs/heads/main'))
    } else console.log('1/4  main ya está en GitHub.')
  } else {
    const ramas = git('branch', '-r', '--contains', largo)
    if (!ramas) throw new NoSale('codigo', `El commit ${commit} no está en GitHub: subilo antes (git push).`)
    console.log(`1/4  ${commit} ya está en GitHub.`)
  }

  // La misma versión no se publica dos veces.
  const ya = await pedir(`${API}/repos/${repo}/releases/tags/${etiqueta}`, { headers: encabezados })
  if (ya.ok) {
    console.log(`Esa versión ya está publicada (${etiqueta}). Nada que subir.`)
    await borrarViejas()
    return 'salio'
  }

  console.log('2/4  Armando el instalador…')
  const temporal = await mkdtemp(join(tmpdir(), 'iridium-publicar-'))
  try {
    const instalador = await armarInstalador({ app, trabajo: temporal, repo, commit, mensaje })
    const mb = async (archivo: string) => `${((await stat(archivo)).size / 1024 / 1024).toFixed(0)} MB`
    console.log(`     ${basename(instalador.exe)}: ${await mb(instalador.exe)}`)
    repasarInstalador(instalador.exe)

    // Se crea como borrador y se publica al final: mientras se sube, las copias instaladas no la ven.
    console.log('3/4  Creando la versión en GitHub…')
    const r = await pedir(`${API}/repos/${repo}/releases`, {
      method: 'POST',
      headers: encabezados,
      body: JSON.stringify({
        tag_name: etiqueta,
        target_commitish: largo,
        name: `Iridium · ${fecha.toLocaleDateString('es-AR')} · ${commit}`,
        body: mensaje,
        draft: true,
      }),
    })
    if (!r.ok) throw rechazo(r, `GitHub no creó la versión: ${r.status} ${await r.text()}`)
    const creada = (await r.json()) as { id: number; upload_url: string }
    const borrar = () =>
      pedir(`${API}/repos/${repo}/releases/${creada.id}`, { method: 'DELETE', headers: encabezados })

    console.log('4/4  Subiendo el instalador…')
    const subir = async (archivo: string, tipo: string) => {
      const nombre = basename(archivo)
      const cuerpo = await readFile(archivo)
      const url = creada.upload_url.replace(/\{.*\}$/, `?name=${encodeURIComponent(nombre)}`)
      const s = await pedir(url, {
        method: 'POST',
        headers: { ...encabezados, 'Content-Type': tipo, 'Content-Length': String(cuerpo.length) },
        body: cuerpo,
      })
      if (s.ok) return
      // Sin todo lo suyo la versión no sirve: se borra el borrador.
      await borrar()
      throw rechazo(s, `No se pudo subir ${nombre}: ${s.status} ${await s.text()}`)
    }
    await subir(instalador.exe, 'application/octet-stream')
    await subir(instalador.blockmap, 'application/octet-stream')
    await subir(instalador.latest, 'text/yaml')
    // La de ahora: pudo salir otra mientras se armaba. Si no se puede subir, la app se publica igual.
    let biblioteca = await bibliotecaPara(app)
    const conBiblioteca = async () => {
      if (!biblioteca) return
      try {
        await ponerEnLaVersion(
          {
            repo,
            id: creada.id,
            encabezados,
            ...(deMentira
              ? {
                  pedir: (url: string, o: RequestInit) =>
                    pedir(url.replace(/^https:\/\/(?:api|uploads)\.github\.com/, deMentira), o),
                }
              : {}),
          },
          biblioteca,
        )
        console.log(`     Con la biblioteca publicada el ${biblioteca.ficha.publicada}.`)
      } catch (e) {
        console.log(
          `     La biblioteca no se pudo subir: ${e instanceof Error ? e.message : e}. Entra a Biblioteca › Publicar para subirla.`,
        )
      }
    }
    await conBiblioteca()
    const p = await pedir(`${API}/repos/${repo}/releases/${creada.id}`, {
      method: 'PATCH',
      headers: encabezados,
      body: JSON.stringify({ draft: false, make_latest: 'true' }),
    })
    if (!p.ok) {
      await borrar()
      throw rechazo(p, `GitHub no publicó la versión: ${p.status} ${await p.text()}`)
    }
    const publicada = (await p.json()) as { html_url: string }
    // Si justo se tocó Publicar en la Biblioteca, fue a la versión de antes: se pasa a esta.
    const subida = biblioteca?.ficha.huella
    biblioteca = await bibliotecaPara(app)
    if (biblioteca?.ficha.huella !== subida) await conBiblioteca()
    console.log('')
    console.log(`Listo: ${publicada.html_url}`)
    console.log(
      'Las copias instaladas la bajan solas (al abrir y cada seis horas) y la ponen al cerrar Iridium.',
    )
    await borrarViejas()
  } finally {
    // Un antivirus puede tener algo tomado: no cambia si la versión salió.
    await rm(temporal, { recursive: true, force: true, maxRetries: 5 }).catch((e) => console.log(`${e}`))
  }
  return 'salio'
}

const soloRepaso = process.argv.includes('--repaso')
try {
  const como = await publicar()
  if (!soloRepaso) await anotar(como)
} catch (e) {
  if (!soloRepaso) await anotar(e instanceof NoSale ? e.motivo : 'otro').catch((x) => console.log(`${x}`))
  throw e
}
