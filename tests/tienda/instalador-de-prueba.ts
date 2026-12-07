// Un instalador chico para las pruebas del repaso (T-182): un `app.asar` armado a mano y un 7z pegado detrás de unos
// bytes, como el de NSIS que arma electron-builder. Lo usan `repaso-instalador.test.ts` e `iridium-repaso.test.ts`.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export function escribir(ruta: string, contenido: string | Buffer) {
  mkdirSync(dirname(ruta), { recursive: true })
  writeFileSync(ruta, contenido)
}

/**
 * Un `app.asar` con los archivos de `fuente`, escrito de una vez. `asar.createPackage` avisa que terminó antes de
 * cerrar el archivo y 7-Zip lo encontraba vacío. El formato: el largo del encabezado, el encabezado (un JSON con el
 * tamaño y el lugar de cada archivo) y los archivos uno detrás del otro.
 */
export function armarAsar(fuente: string, destino: string) {
  const contenidos: Buffer[] = []
  let lugar = 0
  const carpeta = (dir: string): { files: Record<string, unknown> } => {
    const files: Record<string, unknown> = {}
    for (const d of readdirSync(dir, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) {
      if (d.isDirectory()) files[d.name] = carpeta(join(dir, d.name))
      else {
        const bytes = readFileSync(join(dir, d.name))
        files[d.name] = { size: bytes.length, offset: String(lugar) }
        lugar += bytes.length
        contenidos.push(bytes)
      }
    }
    return { files }
  }
  const json = Buffer.from(JSON.stringify(carpeta(fuente)))
  const relleno = (4 - (json.length % 4)) % 4
  const encabezado = Buffer.alloc(8 + json.length + relleno)
  encabezado.writeUInt32LE(4 + json.length + relleno, 0)
  encabezado.writeInt32LE(json.length, 4)
  json.copy(encabezado, 8)
  const largo = Buffer.alloc(8)
  largo.writeUInt32LE(4, 0)
  largo.writeUInt32LE(encabezado.length, 4)
  escribir(destino, Buffer.concat([largo, encabezado, ...contenidos]))
}

/** Un 7z de `carpeta`, pegado detrás de unos bytes que empiezan con «MZ» y seguido de una cola, como el de NSIS. */
export function armarInstalador(z: string, carpeta: string, salida: string) {
  const siete = `${salida}.7z`
  execFileSync(z, ['a', '-t7z', siete, '.'], { cwd: carpeta, stdio: 'ignore' })
  const cabeza = Buffer.alloc(4096, 7)
  cabeza.write('MZ', 0)
  writeFileSync(salida, Buffer.concat([cabeza, readFileSync(siete), Buffer.alloc(512, 3)]))
  rmSync(siete)
}
