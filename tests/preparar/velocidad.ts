// T-442: las pruebas que miden cuánto tarda algo. Con la suite entera en marcha un número mide la carga de la PC y no a
// Iridium, así que ahí se comprueba el resultado y no el tiempo. El tiempo se exige con `pnpm velocidad`, que corre
// estos archivos de a uno y sin nada más.
import { expect } from 'vitest'

export const MIDE_VELOCIDAD = Boolean(process.env.IRIDIUM_VELOCIDAD)

/** Lo que tardó, en milisegundos, tiene que estar por debajo de `tope`. Solo se exige en `pnpm velocidad`. */
export function tardaMenosDe(ms: number, tope: number): void {
  if (MIDE_VELOCIDAD) expect(ms, 'milisegundos').toBeLessThan(tope)
}
