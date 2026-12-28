// Un candado entre procesos para una carpeta (E-83): dos Iridium abiertos a la vez (el instalado y el de desarrollo) no
// escriben juntos en ella. Es un nombre que solo un proceso puede tener (un «named pipe» de Windows) y que el sistema
// suelta solo cuando ese proceso termina, también si se cierra de golpe: nunca queda un candado abandonado, y no hay que
// adivinar por su fecha si el que lo tomó sigue vivo. No es un archivo: no traba mudar ni borrar la carpeta.
import { createHash } from 'node:crypto'
import { realpath } from 'node:fs/promises'
import { createServer } from 'node:net'
import { basename, dirname, join, resolve } from 'node:path'

/** Cuánto se espera a que el otro termine. Lo más largo, crear la carpeta entera, tarda unos segundos. */
const ESPERA_MS = 30_000

/** El otro Iridium no lo soltó a tiempo. */
export class CandadoTomado extends Error {}

/** La ruta de verdad de una carpeta, también si todavía no está: la misma para todos, entre por donde entre cada uno. */
async function rutaReal(carpeta: string): Promise<string> {
  const ruta = resolve(carpeta)
  try {
    return await realpath(ruta)
  } catch (e) {
    const arriba = dirname(ruta)
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT' || arriba === ruta) throw e
    return join(await rutaReal(arriba), basename(ruta))
  }
}

async function nombreDe(carpeta: string): Promise<string> {
  const id = createHash('sha256')
    .update((await rutaReal(carpeta)).toLowerCase())
    .digest('hex')
    .slice(0, 32)
  // Fuera de Windows, un socket «abstracto»: tampoco deja un archivo.
  return process.platform === 'win32' ? `\\\\.\\pipe\\iridium-carpeta-${id}` : `\0iridium-carpeta-${id}`
}

/** Toma el nombre si está libre, y devuelve cómo soltarlo; null si lo tiene otro. */
function tomar(nombre: string): Promise<(() => Promise<void>) | null> {
  return new Promise((listo, falla) => {
    // Nadie tiene nada que decir por acá: el que se conecta, se va.
    const servidor = createServer((s) => s.destroy())
    servidor.once('error', (e: NodeJS.ErrnoException) => {
      if (e.code === 'EADDRINUSE' || e.code === 'EACCES') listo(null)
      else falla(e)
    })
    servidor.listen(nombre, () => {
      servidor.on('error', () => {})
      listo(() => new Promise((r) => servidor.close(() => r())))
    })
  })
}

/** Corre algo con el candado de esa carpeta: si lo tiene otro proceso, espera a que lo suelte o a que se cierre. */
export async function conCandado<T>(
  carpeta: string,
  hacer: () => Promise<T>,
  espera = ESPERA_MS,
): Promise<T> {
  const nombre = await nombreDe(carpeta)
  const limite = Date.now() + espera
  for (;;) {
    const soltar = await tomar(nombre)
    if (soltar) {
      try {
        return await hacer()
      } finally {
        await soltar()
      }
    }
    if (Date.now() > limite) throw new CandadoTomado('otro Iridium está escribiendo ahí hace rato')
    // Al azar, para que dos que esperan no prueben siempre a la vez.
    await new Promise((r) => setTimeout(r, 10 + Math.random() * 30))
  }
}
