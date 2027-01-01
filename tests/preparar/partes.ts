// T-442: un archivo de pruebas muy largo, repartido en partes que corren a la vez. Vitest da un proceso por archivo: con
// uno de siete minutos, la suite entera duraba siete minutos aunque todo lo demás hubiera terminado.
//
// Las pruebas están en `<nombre>.partes.ts` y cada `<nombre>.<n>.test.ts` corre una de cada tantas. Para sumar una parte
// alcanza con otro de esos archivos: cuántas son se cuenta en la carpeta, así ninguna prueba queda sin correr.
import { readdirSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { it as deVitest } from 'vitest'

let cual = 0
let cuantas = 0

/** La llama cada `<nombre>.<n>.test.ts` antes de traer las pruebas. */
export function estaParte(url: string): void {
  const archivo = fileURLToPath(url)
  const [, nombre] = /^(.+)\.\d+\.test\.ts$/.exec(basename(archivo)) ?? []
  if (!nombre) throw new Error(`${basename(archivo)} no se llama como una parte: <nombre>.<n>.test.ts`)
  const todas = readdirSync(dirname(archivo))
    .filter((a) => a.startsWith(`${nombre}.`) && /^\d+\.test\.ts$/.test(a.slice(nombre.length + 1)))
    .sort()
  cual = todas.indexOf(basename(archivo))
  cuantas = todas.length
}

let van = 0

type Prueba = (nombre: string, hacer: () => unknown, tope?: number) => void

const deEstaParte =
  (anotar: Prueba): Prueba =>
  (nombre, hacer, tope) => {
    if (!cuantas) throw new Error('Falta estaParte() en el archivo que trae estas pruebas')
    if (van++ % cuantas === cual) anotar(nombre, hacer, tope)
  }

/** Como `it`, pero solo anota las de esta parte: una de cada `cuantas`, en el orden en que están escritas. */
export const it = Object.assign(deEstaParte(deVitest), {
  runIf: (si: unknown) => deEstaParte(deVitest.runIf(si)),
})

/** Lo corto, que no vale la pena repartir: va entero en la primera parte, con el `it` de siempre. */
export function enLaPrimera(hacer: (it: typeof deVitest) => void): void {
  if (!cuantas) throw new Error('Falta estaParte() en el archivo que trae estas pruebas')
  if (cual === 0) hacer(deVitest)
}
