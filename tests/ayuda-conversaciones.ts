// Esperar a que una conversación de `Conversaciones` quede quieta (T-442): sin tiempos fijos, que con la PC cargada no
// alcanzaban y la prueba miraba el disco antes de que estuviera lo suyo.
import type { Conversaciones } from '../src/main/app/conversacion'
import { ArchivoSesiones } from '../src/main/infra/sesiones'

const TOPE_MS = 30_000

/** Espera a que quede guardado todo lo que se guarda detrás del turno, aunque la IA siga trabajando. */
export async function guardado(c: Conversaciones): Promise<void> {
  const { guardando } = c as unknown as { guardando: Set<Promise<unknown>> }
  do {
    await Promise.all([...guardando])
    // Lo que se encadena a lo guardado (sacarlo de la lista, otro guardado) corre recién acá.
    await new Promise((r) => setImmediate(r))
  } while (guardando.size > 0)
}

/** Espera a que la IA de esa carpeta termine y a que quede guardado todo lo de su turno. */
export async function quieta(c: Conversaciones, ruta: string): Promise<void> {
  const fin = Date.now() + TOPE_MS
  do {
    while (c.ocupadaEn(ruta)) {
      if (Date.now() > fin) throw new Error('No terminó')
      await new Promise((r) => setTimeout(r, 5))
    }
    await guardado(c)
  } while (c.ocupadaEn(ruta))
}

/**
 * Lo que quedó en el disco de una conversación, cuando ese registro termina de escribir. Se lee una sola vez: releer el
 * archivo cada pocos milisegundos lo deja tomado, y en Windows Iridium no lo puede reemplazar.
 */
export async function escrito(registro: ArchivoSesiones, archivo: string, id: string) {
  // Otra escritura de lo mismo va detrás de la que esté en curso.
  await (registro as unknown as { escribir: () => Promise<void> }).escribir()
  return new ArchivoSesiones(archivo).de(id)
}
