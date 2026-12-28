// Arma en `out/plugins/` el complemento que Iridium carga en sus conversaciones (D-086): `iridium`, con el framework
// (`recursos/plugins/iridium/skills/iridium`, D-092) y la puerta de la biblioteca (`skills/biblioteca`). Y en
// `out/biblioteca/`, la biblioteca con la que Iridium crea y pone al día la carpeta Biblioteca de cada PC (D-429): las
// entradas de `recursos/biblioteca` y su ficha, con la huella de cada archivo (la misma cuenta que `huellaDe`).
// Lo corre `pnpm build` (y `pnpm dist`, `pnpm e2e`); electron-builder lleva las dos a los recursos de la app.
import { createHash } from 'node:crypto'
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'

const salida = join('out', 'plugins')
await rm(salida, { recursive: true, force: true })
await mkdir(salida, { recursive: true })
await cp(join('recursos', 'plugins', 'iridium'), join(salida, 'iridium'), { recursive: true })

const origen = join('recursos', 'biblioteca')
const biblioteca = join('out', 'biblioteca')
await rm(biblioteca, { recursive: true, force: true })
const archivos = {}
for (const e of await readdir(origen, { withFileTypes: true, recursive: true })) {
  if (!e.isFile() || !/\.(?:md|css|py)$/.test(e.name)) continue
  const completa = join(e.parentPath, e.name)
  const ruta = relative(origen, completa).replaceAll('\\', '/')
  // Lo que Python deja al correr un medidor no es de la biblioteca.
  if (ruta.split('/').some((p) => p.startsWith('.') || p === '__pycache__')) continue
  const texto = (await readFile(completa, 'utf8')).replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
  archivos[ruta] = createHash('sha256').update(texto, 'utf8').digest('hex').slice(0, 32)
  await mkdir(dirname(join(biblioteca, ruta)), { recursive: true })
  await cp(completa, join(biblioteca, ruta))
}
const ficha = { formato: 1, publicada: new Date().toISOString(), archivos }
await writeFile(join(biblioteca, 'biblioteca.json'), `${JSON.stringify(ficha, null, 2)}\n`)
console.log(`Complementos: el framework de Iridium. Biblioteca: ${Object.keys(archivos).length} archivos.`)
