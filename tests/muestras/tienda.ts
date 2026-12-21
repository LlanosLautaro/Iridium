// Una Tienda de muestra en una carpeta (`IRIDIUM_TIENDA_MUESTRA`, `src/main/infra/tienda-muestra.ts`): el catálogo con
// dos apps de nombres neutros, sus íconos y capturas (PNG de verdad, dibujados acá), el `latest.yml` de cada una y el
// instalador de muestra de Alfa (un JSON que dice qué `.exe` deja, `src/main/infra/tienda-muestra.ts`). La usan las
// pruebas de la lectura y las de la app abierta.
import { createHash } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import { armarIndice } from '../../src/main/core/tienda'

const TABLA = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc(b: Buffer): number {
  let c = 0xffffffff
  for (const x of b) c = (TABLA[(c ^ x) & 0xff] ?? 0) ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function trozo(tipo: string, datos: Buffer): Buffer {
  const largo = Buffer.alloc(4)
  largo.writeUInt32BE(datos.length)
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos])
  const suma = Buffer.alloc(4)
  suma.writeUInt32BE(crc(cuerpo))
  return Buffer.concat([largo, cuerpo, suma])
}

/** Un PNG de `ancho`×`alto` con franjas de dos grises (una captura de muestra que se nota). */
export function png(ancho: number, alto: number, claro: number, oscuro: number): Buffer {
  const filas: Buffer[] = []
  for (let y = 0; y < alto; y++) {
    const fila = Buffer.alloc(1 + ancho * 3)
    for (let x = 0; x < ancho; x++) {
      const v = Math.floor((x + y) / 24) % 2 ? claro : oscuro
      fila.fill(v, 1 + x * 3, 4 + x * 3)
    }
    filas.push(fila)
  }
  const cab = Buffer.alloc(13)
  cab.writeUInt32BE(ancho, 0)
  cab.writeUInt32BE(alto, 4)
  cab[8] = 8
  cab[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozo('IHDR', cab),
    trozo('IDAT', deflateSync(Buffer.concat(filas))),
    trozo('IEND', Buffer.alloc(0)),
  ])
}

export const FICHA_ALFA = {
  version: 1,
  id: 'alfa',
  nombre: 'Alfa',
  descripcion: 'Ordena las fotos de la cámara por fecha y lugar',
  icono: 'icono.svg',
  capturas: ['captura-1.png', 'captura-2.png', 'captura-3.png'],
  versiones: 'muestra/alfa-versiones',
  instalada: { carpeta: 'Alfa', exe: 'Alfa.exe' },
  publica: 'muestra',
  cambios: 'Ahora agrupa por lugar aunque la foto no tenga fecha.',
  publicadaEl: '2026-12-02',
}
export const FICHA_BETA = {
  version: 1,
  id: 'beta',
  nombre: 'Beta',
  descripcion: 'Un temporizador para trabajar en tandas',
  capturas: [],
  versiones: 'muestra/beta-versiones',
  instalada: { carpeta: 'Beta', exe: 'Beta.exe' },
  publica: 'muestra',
  cambios: '',
  publicadaEl: '2026-12-05',
}
const ICONO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.6"><rect x="4" y="6" width="16" height="13" rx="2"/><circle cx="12" cy="12.5" r="3.5"/></svg>'
/** El instalador de muestra de Alfa: al «correrlo», deja `Programs\Alfa\Alfa.exe`. */
export const INSTALADOR_ALFA = JSON.stringify({ crea: 'Alfa/Alfa.exe' })
const SHA = createHash('sha512').update(INSTALADOR_ALFA).digest('base64')

/**
 * Arma la Tienda de muestra en `carpeta`: Alfa (con ícono, tres capturas y su versión 1.3.0) y Beta (sin ícono ni
 * capturas y sin versiones publicadas).
 */
export async function armarTiendaMuestra(carpeta: string): Promise<void> {
  const catalogo = join(carpeta, 'catalogo')
  const fichas = [FICHA_ALFA, FICHA_BETA]
  for (const f of fichas) {
    await mkdir(join(catalogo, 'apps', f.id), { recursive: true })
    await writeFile(join(catalogo, 'apps', f.id, 'ficha.json'), JSON.stringify(f))
  }
  await writeFile(join(catalogo, 'apps', 'alfa', 'icono.svg'), ICONO)
  const grises: [number, number][] = [
    [70, 40],
    [110, 60],
    [150, 90],
  ]
  for (const [i, [claro, oscuro]] of grises.entries())
    await writeFile(join(catalogo, 'apps', 'alfa', `captura-${i + 1}.png`), png(320, 200, claro, oscuro))
  const { indice } = armarIndice(
    fichas.map((f) => ({ carpeta: f.id, texto: JSON.stringify(f) })),
    new Date(2026, 11, 5),
  )
  await writeFile(join(catalogo, 'catalogo.json'), JSON.stringify(indice))
  const versiones = join(carpeta, 'versiones', 'muestra', 'alfa-versiones')
  await mkdir(versiones, { recursive: true })
  await writeFile(join(versiones, 'Alfa-1.3.0.exe'), INSTALADOR_ALFA)
  await writeFile(
    join(versiones, 'latest.yml'),
    `version: 1.3.0\nfiles:\n  - url: Alfa-1.3.0.exe\npath: Alfa-1.3.0.exe\nsha512: ${SHA}\nsize: 88080384\nreleaseDate: '2026-12-02T10:00:00.000Z'\n`,
  )
}

/** Los `docs/scripts.md` de una app de escritorio: la marca que pide Publicar en la tienda. */
export const SCRIPTS_ESCRITORIO = `# Scripts

## Abrir la app
**Ejecutar:** \`dist/Gamma.exe\`
**Marca:** ejecutar · escritorio
`

/**
 * El catálogo de muestra como repo de git (Publicar y Sacar suben ahí): `receive.denyCurrentBranch=updateInstead`, así
 * un push pone al día los archivos que lee la Tienda de muestra.
 */
export async function catalogoConGit(carpeta: string): Promise<void> {
  const { execFileSync } = await import('node:child_process')
  const catalogo = join(carpeta, 'catalogo')
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: catalogo, stdio: 'ignore' })
  git('init', '-q', '-b', 'main')
  git('config', 'receive.denyCurrentBranch', 'updateInstead')
  git('add', '-A')
  git(
    '-c',
    'user.name=muestra',
    '-c',
    'user.email=muestra@ejemplo.com',
    'commit',
    '-q',
    '-m',
    'Catálogo de muestra',
  )
}

/**
 * Gamma, un proyecto con una app de escritorio que se arma en esta PC con la receta (D-338): su versión 2.0.0 lista en
 * `<local>\gamma-versiones`. `local` hace de `%LOCALAPPDATA%`. `repaso`: lo que encuentra el repaso de muestra en su
 * instalador (`limpio`, `frena` o `terceros`).
 */
export async function armarGamma(
  raiz: string,
  local: string,
  repaso: 'limpio' | 'frena' | 'terceros' = 'limpio',
): Promise<string> {
  const ruta = join(raiz, 'Gamma')
  await mkdir(join(ruta, 'docs'), { recursive: true })
  await writeFile(
    join(ruta, '.proyecto.json'),
    JSON.stringify({
      version: 1,
      descripcion: 'Convierte documentos a PDF sin internet',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
  )
  await writeFile(join(ruta, 'docs', 'scripts.md'), SCRIPTS_ESCRITORIO)
  await writeFile(join(ruta, 'package.json'), JSON.stringify({ name: 'gamma', version: '2.0.0' }))
  await writeFile(join(ruta, 'electron-builder.yml'), 'appId: com.muestra.gamma\nproductName: Gamma\n')
  await versionDeGamma(local, '2.0.0', repaso)
  return ruta
}

/**
 * Arma (en esta PC de muestra) otra versión de Gamma, como la receta: su instalador y `lista.json` en
 * `<local>\gamma-versiones`, con lo que encuentra su repaso.
 */
export async function versionDeGamma(
  local: string,
  version: string,
  repaso: 'limpio' | 'frena' | 'terceros',
): Promise<void> {
  const versiones = join(local, 'gamma-versiones')
  await mkdir(versiones, { recursive: true })
  const instalador = JSON.stringify({ crea: 'gamma/Gamma.exe', repaso, version })
  await writeFile(join(versiones, `Gamma-Setup-${version}.exe`), instalador)
  await writeFile(
    join(versiones, 'lista.json'),
    JSON.stringify({ version, instalador: `Gamma-Setup-${version}.exe` }),
  )
}

/**
 * Delta, una app pública de escritorio de otra cuenta (la ficha versión 2, D-338) con su versión en el repo de
 * instaladores de muestra: su instalador y su `latest.yml`. Llamarla otra vez con otra versión la pone al día.
 */
export async function deltaPublica(muestra: string, version: string): Promise<void> {
  const ficha = {
    version: 2,
    id: 'delta',
    nombre: 'Delta',
    descripcion: 'Un cuaderno de notas sin internet',
    capturas: [],
    instaladores: 'muestra/iridium-tienda-apps',
    escritorio: { instalada: { carpeta: 'delta', exe: 'Delta.exe' } },
    ultima: { escritorio: version },
    publica: 'otra',
    cambios: '',
    publicadaEl: '2026-12-14',
  }
  const catalogo = join(muestra, 'catalogo')
  await mkdir(join(catalogo, 'apps', 'delta'), { recursive: true })
  await writeFile(join(catalogo, 'apps', 'delta', 'ficha.json'), JSON.stringify(ficha))
  const fichas = [FICHA_ALFA, FICHA_BETA, ficha]
  const { indice } = armarIndice(
    fichas.map((f) => ({ carpeta: f.id, texto: JSON.stringify(f) })),
    new Date(2026, 11, 14),
  )
  await writeFile(join(catalogo, 'catalogo.json'), JSON.stringify(indice))
  const release = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'delta')
  await rm(release, { recursive: true, force: true })
  await mkdir(release, { recursive: true })
  const instalador = JSON.stringify({ crea: 'delta/Delta.exe', version })
  const sha = createHash('sha512').update(instalador).digest('base64')
  await writeFile(join(release, `Delta-Setup-${version}.exe`), instalador)
  await writeFile(
    join(release, 'latest.yml'),
    `version: ${version}\npath: Delta-Setup-${version}.exe\nsha512: ${sha}\nsize: ${instalador.length}\nreleaseDate: '2026-12-14T10:00:00.000Z'\n`,
  )
}

/**
 * Zeta, una app solo de Android que publicó otra cuenta (D-338): su ficha 2 en el catálogo, junto a Alfa y Beta, y su
 * APK con `android.json` en su versión del repo de instaladores. Para Mandar al celular desde otra PC.
 */
export async function zetaParaElCelular(muestra: string, version: string): Promise<Buffer> {
  return androidParaElCelular(muestra, version, { id: 'zeta', nombre: 'Zeta', paquete: 'ar.zeta.app' })
}

/**
 * La app de Iridium del celular publicada en la Tienda (T-257): para bajarla con el QR en una PC que no la arma (T-282).
 */
export async function iridiumParaElCelular(muestra: string, version: string): Promise<Buffer> {
  return androidParaElCelular(muestra, version, {
    id: 'iridium',
    nombre: 'Iridium',
    paquete: 'ar.iridium.movil',
  })
}

/** Una app solo de Android en el catálogo, junto a Alfa y Beta, con su APK y `android.json` en el repo de instaladores. */
async function androidParaElCelular(
  muestra: string,
  version: string,
  a: { id: string; nombre: string; paquete: string },
): Promise<Buffer> {
  const ficha = {
    version: 2,
    id: a.id,
    nombre: a.nombre,
    descripcion: 'Una lista de compras para el celular',
    capturas: [],
    instaladores: 'muestra/iridium-tienda-apps',
    android: { paquete: a.paquete },
    ultima: { android: version },
    publica: 'otra',
    cambios: '',
    publicadaEl: '2026-12-15',
  }
  const catalogo = join(muestra, 'catalogo')
  await mkdir(join(catalogo, 'apps', a.id), { recursive: true })
  await writeFile(join(catalogo, 'apps', a.id, 'ficha.json'), JSON.stringify(ficha))
  const { indice } = armarIndice(
    [FICHA_ALFA, FICHA_BETA, ficha].map((f) => ({ carpeta: f.id, texto: JSON.stringify(f) })),
    new Date(2026, 11, 15),
  )
  await writeFile(join(catalogo, 'catalogo.json'), JSON.stringify(indice))
  const release = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', a.id)
  await rm(release, { recursive: true, force: true })
  await mkdir(release, { recursive: true })
  const apk = Buffer.alloc(80 * 1024, version.length)
  apk.write(`PK ${a.id} ${version}`, 0)
  const archivo = `${a.nombre}-${version}.apk`
  await writeFile(join(release, archivo), apk)
  await writeFile(
    join(release, 'android.json'),
    JSON.stringify({
      paquete: a.paquete,
      version,
      codigo: Number(version.replaceAll('.', '')),
      archivo,
      sha256: createHash('sha256').update(apk).digest('hex'),
      bytes: apk.length,
    }),
  )
  return apk
}

/**
 * El diseño de Gamma: el índice con dos pantallas (una de ellas, sin su archivo) y la maqueta de la lista, que se dibuja
 * de un color parejo para reconocerla en la captura.
 */
export async function disenoDeGamma(ruta: string): Promise<void> {
  const diseno = join(ruta, 'docs', 'diseno')
  await mkdir(join(diseno, 'pantallas'), { recursive: true })
  await writeFile(
    join(diseno, 'README.md'),
    '# Diseño\n\n## Pantallas\n| Pantalla | Sección | Archivo | En la app |\n|---|---|---|---|\n| La lista | Inicio | pantallas/lista.html | — |\n| El ajuste | Ajustes | pantallas/ajuste.html | — |\n',
  )
  await writeFile(
    join(diseno, 'pantallas', 'lista.html'),
    '<!doctype html><html><head><meta charset="utf-8"><title>La lista</title></head><body style="margin:0;background:rgb(40,120,200)"><h1 style="color:white">Gamma</h1></body></html>',
  )
}
