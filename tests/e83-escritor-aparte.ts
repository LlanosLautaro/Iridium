// Un Iridium de mentira en su propio proceso, para `e83-biblioteca-guardar.test.ts`: el escritor de la Biblioteca de
// verdad, que hace lo que le mandan por un renglón de JSON y contesta con otro.
import { createInterface } from 'node:readline'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'

interface Orden {
  carpeta: string
  ruta: string
  texto: string
  huella: string | null
  /** A qué hora empieza: los dos procesos, a la vez. */
  cuando?: number
  /** Sigue escribiendo hasta que lo maten, cada vez sobre lo último que quedó. */
  sinParar?: boolean
}

const escritor = new CarpetaBiblioteca({ semilla: 'no-hay', registrar: () => {} })
const decir = (x: unknown) => process.stdout.write(`${JSON.stringify(x)}\n`)
createInterface({ input: process.stdin }).on('line', async (l) => {
  const o = JSON.parse(l) as Orden
  while (Date.now() < (o.cuando ?? 0)) await new Promise((r) => setImmediate(r))
  let huella = o.huella
  for (let i = 0; ; i++) {
    const texto = o.sinParar ? `${o.texto} ${i}\n` : o.texto
    const r = await escritor
      .guardar(o.carpeta, { ruta: o.ruta, texto, huella, de: 'ia', proyecto: 'Alfa', porque: 'prueba' })
      .catch((e: Error) => ({ tipo: 'fallo', texto: e.message, huella: null }))
    decir(r)
    if (!o.sinParar) return
    if ('huella' in r) huella = r.huella
  }
})
decir('listo')
