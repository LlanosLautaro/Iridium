// T-187: cuánto tarda leer la lista de proyectos y cada parte de una tarjeta, con la carpeta de proyectos real.
// Solo lee. Uso: npx jiti tools/medir-lista.ts <carpeta de proyectos>
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { controlarProyecto } from '../src/main/app/control'
import { listarProyectos } from '../src/main/app/proyectos'
import { leerUltimoCambio } from '../src/main/infra/ultimo-cambio'

const raiz = process.argv[2]
if (!raiz) throw new Error('Falta la carpeta de proyectos')
const ms = async <T>(f: () => Promise<T>) => {
  const d = performance.now()
  await f()
  return Math.round(performance.now() - d)
}
const total = await ms(() => listarProyectos(raiz))
console.log(`Lista entera: ${total} ms`)
const filas: string[] = []
for (const e of await readdir(raiz, { withFileTypes: true })) {
  if (!e.isDirectory() || e.name.startsWith('.')) continue
  const r = join(raiz, e.name)
  const control = await ms(() => controlarProyecto(r))
  const cambio = await ms(() => leerUltimoCambio(r))
  filas.push(
    `${String(control).padStart(6)} ms control · ${String(cambio).padStart(5)} ms último cambio · ${e.name}`,
  )
}
console.log(filas.sort().reverse().join('\n'))

// Con el recuerdo (T-187): la primera lee todo; después, un proyecto que cambió (el más pesado) y los demás recordados.
const { RecuerdoTarjetas } = await import('../src/main/core/recuerdo-tarjetas')
const recuerdo = new RecuerdoTarjetas<never>()
const primera = await ms(() => listarProyectos(raiz, '', undefined, recuerdo as never))
recuerdo.olvidar(join(raiz, 'Centro de Desarrollo'))
const una = await ms(() => listarProyectos(raiz, '', undefined, recuerdo as never))
const ninguna = await ms(() => listarProyectos(raiz, '', undefined, recuerdo as never))
console.log(
  `Con recuerdo: la primera ${primera} ms · cambió el proyecto más pesado ${una} ms · sin cambios ${ninguna} ms`,
)
