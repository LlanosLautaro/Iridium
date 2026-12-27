// Lo que dice la IA de un encargo al cerrarlo (PA-I28), para las pruebas a las que no les importa el detalle.
import type { Cierre } from '../src/main/core/cierre'

/** Lo que le pasa a `encargo_cerrar`. */
export const alCerrar = (hecho: string, mas: Record<string, unknown> = {}): Record<string, unknown> => ({
  hecho,
  sinInforme: 'es una prueba',
  sinVolverAMirar: '',
  noAnduvo: '',
  falta: '',
  paraElChat: '',
  ...mas,
})

/** Lo que queda anotado. */
export const entrega = (hecho: string, mas: Partial<Cierre> = {}): Cierre => ({
  hecho,
  sinInforme: 'es una prueba',
  fallan: [],
  sinComprobar: [],
  sinVolverAMirar: '',
  noAnduvo: '',
  falta: '',
  paraElChat: '',
  ...mas,
})
