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
 * El registro de siempre, que además recuerda lo que se está guardando: lo que Iridium guarda sin esperarlo (al volver a
 * abrir una conversación cortada) también se puede esperar desde la prueba. No mira adentro de `ArchivoSesiones`: antes
 * esperaba un campo privado, T-455 lo sacó y la prueba pasó a leer el disco antes de tiempo sin que nada avisara (T-465).
 */
export class RegistroQueSeEspera extends ArchivoSesiones {
  private readonly pendientes = new Set<Promise<unknown>>()

  override guardar(...datos: Parameters<ArchivoSesiones['guardar']>): ReturnType<ArchivoSesiones['guardar']> {
    const guardar = super.guardar(...datos)
    this.pendientes.add(guardar)
    const sacar = () => this.pendientes.delete(guardar)
    void guardar.then(sacar, sacar)
    return guardar
  }

  /** Espera a que esté en el disco todo lo que se pidió guardar; si algo no se pudo, falla con su error. */
  async escrito(): Promise<void> {
    while (this.pendientes.size > 0) await Promise.all([...this.pendientes])
  }
}

/**
 * Lo que quedó en el disco de una conversación, cuando ese registro termina de escribir. Se lee una sola vez: releer el
 * archivo cada pocos milisegundos lo deja tomado, y en Windows Iridium no lo puede reemplazar.
 */
export async function escrito(registro: RegistroQueSeEspera, archivo: string, id: string) {
  await registro.escrito()
  return new ArchivoSesiones(archivo).de(id)
}
