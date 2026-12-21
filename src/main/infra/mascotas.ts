// Las mascotas (frente Mascotas, D-352): las de Iridium salen de sus archivos de `docs/diseno/pantallas/` (los mismos
// que ven las maquetas), traídos al armar la app; cambiar un dibujo es cambiar ese archivo. `mascota-muestra.svg` es
// la «tuya» de ejemplo de las maquetas y queda afuera por nombre. Las propias (Crear la mía, MS-I2) son carpetas de
// `Mascotas` en la de Iridium (`diseno-tecnico.md` › Datos): `mascota.svg` lo escribe la IA y `limpia.svg`, la última
// versión que pasó el repaso, Iridium.
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  ANIMACIONES,
  ARCHIVO_LIMPIA,
  ARCHIVO_MASCOTA,
  CARPETA_MASCOTAS,
  type ListaMascotas,
  type MascotaVista,
  NOMBRE_MASCOTA_NUEVA,
} from '../../compartido/mascotas'
import {
  AGENTS_MASCOTA,
  estaLimpia,
  guiaDeMascota,
  NOMBRE_SIN_TITULO,
  type RepasoMascota,
  repasarMascota,
  TAMANO_MAXIMO,
} from '../core/mascota'

/**
 * Los dibujos los trae Vite al armar. Fuera de Vite (las herramientas de `tools/` con `npx jiti`) no hay
 * `import.meta.glob`: sin dibujos de Iridium, en vez de no poder cargar el motor.
 */
function archivosDeIridium(): Record<string, string> {
  try {
    return import.meta.glob<string>('../../../docs/diseno/pantallas/mascota-*.svg', {
      query: '?raw',
      import: 'default',
      eager: true,
    })
  } catch {
    return {}
  }
}
const ARCHIVOS = archivosDeIridium()

/** Las que no son de Iridium aunque estén en esa carpeta. */
const NO_SON_DE_IRIDIUM = new Set(['muestra'])

/** Las de Iridium por id (`brote`), con su dibujo; ordenadas por nombre. */
export function dibujosDeIridium(archivos: Record<string, string> = ARCHIVOS): Map<string, string> {
  const dibujos = new Map<string, string>()
  for (const [ruta, svg] of Object.entries(archivos)) {
    const id = /mascota-([a-z0-9-]+)\.svg$/.exec(ruta)?.[1]
    if (id && !NO_SON_DE_IRIDIUM.has(id)) dibujos.set(id, svg)
  }
  return dibujos
}

/** Lo que Ajustes muestra de cada una: solo las que pasan el repaso (una que falla no entra, y su prueba dice qué). */
export function mascotasDeIridium(dibujos: Map<string, string> = dibujosDeIridium()): MascotaVista[] {
  const lista: MascotaVista[] = []
  for (const [id, svg] of dibujos) {
    const r = repasarMascota(svg)
    if (!estaLimpia(r)) continue
    lista.push({
      de: 'iridium',
      id,
      nombre: r.nombre ?? NOMBRE_SIN_TITULO,
      sePuedeMostrar: true,
      faltan: r.faltan.filter((a) => ANIMACIONES.includes(a)),
      sobra: [],
      detalle: [],
      roto: false,
      vacia: false,
      carpeta: null,
      creada: 0,
      version: 0,
      versionActual: 0,
    })
  }
  return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

/** El nombre de la carpeta de una propia que se puede pedir: `Mascota 3`, sin barras ni `..`. */
const NOMBRE_CARPETA = /^Mascota \d{1,4}$/

/** Las carpetas de las propias (las que tienen el nombre que les da Iridium), de la más vieja a la más nueva. */
export async function carpetasDeMascotas(carpetaIridium: string): Promise<string[]> {
  const base = join(carpetaIridium, CARPETA_MASCOTAS)
  const entradas = await readdir(base, { withFileTypes: true }).catch(() => [])
  const con = await Promise.all(
    entradas
      .filter((e) => e.isDirectory() && NOMBRE_CARPETA.test(e.name))
      .map(async (e) => {
        const ruta = join(base, e.name)
        const st = await stat(ruta).catch(() => null)
        return { ruta, creada: st ? st.birthtimeMs || st.ctimeMs : 0, n: Number(e.name.slice(8)) }
      }),
  )
  return con.sort((a, b) => a.creada - b.creada || a.n - b.n).map((c) => c.ruta)
}

/** El dibujo de Iridium que va de ejemplo en la guía (el primero por nombre). */
function ejemploDeGuia(dibujos: Map<string, string> = dibujosDeIridium()): string {
  const [primero] = mascotasDeIridium(dibujos)
  return (primero && dibujos.get(primero.id)) ?? ''
}

/** La guía y las reglas al día; si ya dicen lo mismo, no se escriben (no despiertan a quien vigila la carpeta). */
export async function ponerGuiaMascota(carpeta: string, version: string): Promise<void> {
  const archivos: [string, string][] = [
    ['GUIA.md', guiaDeMascota(ejemploDeGuia(), version)],
    ['AGENTS.md', AGENTS_MASCOTA],
  ]
  for (const [nombre, texto] of archivos) {
    const ruta = join(carpeta, nombre)
    const antes = await readFile(ruta, 'utf8').catch(() => null)
    if (antes !== texto) await writeFile(ruta, texto, 'utf8')
  }
}

/** Donde se anota el último número usado: una borrada no se reusa (sus conversaciones siguen guardadas por carpeta). */
const ARCHIVO_ULTIMA = '.ultima'

/**
 * Crea `Mascotas\Mascota N` con su guía y sus reglas, sin dibujo, y devuelve la carpeta. N es el primer número que no
 * se usó nunca: si se reusara el de una borrada, la nueva abriría con la conversación de aquella.
 */
export async function crearMascota(carpetaIridium: string, version: string): Promise<string> {
  const base = join(carpetaIridium, CARPETA_MASCOTAS)
  await mkdir(base, { recursive: true })
  const ultima = Number.parseInt(await readFile(join(base, ARCHIVO_ULTIMA), 'utf8').catch(() => '0'), 10)
  for (let n = (Number.isFinite(ultima) ? ultima : 0) + 1; n < 10_000; n++) {
    const carpeta = join(base, `Mascota ${n}`)
    try {
      await mkdir(carpeta)
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'EEXIST') continue
      throw e
    }
    await writeFile(join(base, ARCHIVO_ULTIMA), String(n), 'utf8')
    await ponerGuiaMascota(carpeta, version)
    return carpeta
  }
  throw new Error('No hay un número libre para la mascota')
}

/** Lee un archivo de la carpeta de una propia; null si no está o es demasiado grande para mostrarse. */
async function leerDibujo(ruta: string): Promise<{ texto: string; cambio: number } | null> {
  const st = await stat(ruta).catch(() => null)
  if (!st?.isFile()) return null
  if (st.size > TAMANO_MAXIMO) return { texto: ' '.repeat(TAMANO_MAXIMO + 1), cambio: st.mtimeMs }
  const texto = await readFile(ruta, 'utf8').catch(() => null)
  return texto === null ? null : { texto, cambio: st.mtimeMs }
}

/**
 * Lo que se sabe de una propia, con su repaso. Si el dibujo de la IA pasa el repaso y no es igual a la última versión
 * limpia, se guarda como la nueva limpia (así la elegida sigue con ella si después la IA la deja con algo de más).
 */
export async function leerPropia(carpeta: string, creada = 0): Promise<MascotaVista> {
  const id = carpeta.split(/[\\/]/).pop() ?? ''
  const actual = await leerDibujo(join(carpeta, ARCHIVO_MASCOTA))
  let limpia = await leerDibujo(join(carpeta, ARCHIVO_LIMPIA))
  const repaso: RepasoMascota | null = actual ? repasarMascota(actual.texto) : null
  if (actual && repaso && estaLimpia(repaso) && limpia?.texto !== actual.texto) {
    const ok = await writeFile(join(carpeta, ARCHIVO_LIMPIA), actual.texto, 'utf8').then(
      () => true,
      () => false,
    )
    if (ok) limpia = await leerDibujo(join(carpeta, ARCHIVO_LIMPIA))
  }
  const repasoLimpia = limpia ? repasarMascota(limpia.texto) : null
  const mostrable = repasoLimpia !== null && estaLimpia(repasoLimpia)
  const nombre =
    (repaso?.legible ? repaso.nombre : null) ??
    repasoLimpia?.nombre ??
    (actual || limpia ? NOMBRE_SIN_TITULO : NOMBRE_MASCOTA_NUEVA)
  const faltan = (repaso && estaLimpia(repaso) ? repaso : (repasoLimpia ?? repaso))?.faltan ?? []
  return {
    de: 'propia',
    id,
    nombre,
    sePuedeMostrar: mostrable,
    faltan: faltan.filter((a) => ANIMACIONES.includes(a)),
    sobra: repaso?.legible ? repaso.sobra : [],
    detalle: repaso?.legible ? repaso.detalle : [],
    roto: repaso !== null && !repaso.legible,
    vacia: actual === null,
    carpeta,
    creada,
    version: mostrable && limpia ? Math.round(limpia.cambio) : 0,
    versionActual: actual ? Math.round(actual.cambio) : 0,
  }
}

/** Todas las que se pueden elegir: las de Iridium y, con la carpeta de Iridium, las propias. */
export async function listaMascotas(carpetaIridium: string | null = null): Promise<ListaMascotas> {
  const iridium = mascotasDeIridium()
  if (!carpetaIridium) return { iridium, propias: [] }
  const carpetas = await carpetasDeMascotas(carpetaIridium)
  const propias = await Promise.all(carpetas.map((c, i) => leerPropia(c, i + 1)))
  return { iridium, propias }
}

/** El nombre de la pestaña de una propia (MS-9): el de su dibujo, «Mascota nueva» hasta que tenga uno. */
export async function nombreDePropia(carpeta: string): Promise<string> {
  const actual = await leerDibujo(join(carpeta, ARCHIVO_MASCOTA))
  if (!actual) return NOMBRE_MASCOTA_NUEVA
  const r = repasarMascota(actual.texto)
  if (r.legible && r.nombre) return r.nombre
  const limpia = await leerDibujo(join(carpeta, ARCHIVO_LIMPIA))
  return (limpia && repasarMascota(limpia.texto).nombre) || NOMBRE_SIN_TITULO
}

/**
 * El dibujo que pide una dirección `mascota://…`, o null (404). Las de Iridium, por id exacto; las propias, por el
 * nombre de su carpeta en `Mascotas` (nada más del disco): `limpia.svg`, o con `actual=1` (la vista previa)
 * `mascota.svg`, y solo si pasa el repaso.
 */
export async function dibujoPedido(
  url: string,
  carpetaIridium: string | null = null,
  dibujos: Map<string, string> = dibujosDeIridium(),
): Promise<string | null> {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  const archivo = /^\/([^/]+)\.svg$/.exec(u.pathname)?.[1]
  if (!archivo) return null
  let id: string
  try {
    id = decodeURIComponent(archivo)
  } catch {
    return null
  }
  if (u.hostname === 'iridium') return /^[a-z0-9-]+$/.test(id) ? (dibujos.get(id) ?? null) : null
  if (u.hostname !== 'propia' || !carpetaIridium || !NOMBRE_CARPETA.test(id)) return null
  const carpeta = join(carpetaIridium, CARPETA_MASCOTAS, id)
  const actual = u.searchParams.get('actual') === '1'
  const leido = await leerDibujo(join(carpeta, actual ? ARCHIVO_MASCOTA : ARCHIVO_LIMPIA))
  if (!leido || !estaLimpia(repasarMascota(leido.texto))) return null
  return leido.texto
}
