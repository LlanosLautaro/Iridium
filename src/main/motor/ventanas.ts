// La ventana de contexto de cada modelo (T-325, D-394): con cuánto resume Claude Code la conversación. Hasta que el
// modelo contesta en una sesión, Claude Code da el límite del modelo (1M con Haiku 5.5) y no la ventana con la que
// trabaja (400k): no se le cree a una sesión que todavía no respondió, y lo aprendido se recuerda en
// `ventanas-contexto.json`. Se puede rehacer: si falta o está roto, se aprende de nuevo con el primer turno.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import type { ContextoConversacion } from '../../compartido/puente'
import { escribirAtomico, leerDatos } from '../infra/escritura'

const Archivo = z.object({
  version: z.literal(1),
  modelos: z.record(z.string(), z.number().int().positive()),
})

/** El modelo sin su fecha ni su variante: `claude-haiku-4-5-20251001` y `claude-opus-5-6[1m]` son el de siempre. */
export function claveDeModelo(modelo: string): string {
  return modelo.replace(/\[[^\]]*\]$/, '').replace(/-\d{8}$/, '')
}

export class VentanasDeContexto {
  private modelos: Promise<Map<string, number>> | null = null
  private cola: Promise<unknown> = Promise.resolve()

  /** Sin archivo (las pruebas a mano), se recuerdan solo mientras corre. */
  constructor(private readonly archivo?: string) {}

  private leer(): Promise<Map<string, number>> {
    this.modelos ??= (async () => {
      if (!this.archivo) return new Map<string, number>()
      const leido = await leerDatos(this.archivo, (t) => Archivo.parse(JSON.parse(t)))
      return new Map(leido ? Object.entries(leido.modelos) : [])
    })()
    return this.modelos
  }

  /** La ventana aprendida de un modelo; null si todavía no contestó nunca en Iridium. */
  async de(modelo: string | null): Promise<number | null> {
    return modelo ? ((await this.leer()).get(claveDeModelo(modelo)) ?? null) : null
  }

  /** Lo que dijo una sesión en la que ese modelo ya contestó. */
  async aprender(modelo: string, ventana: number): Promise<void> {
    if (!Number.isInteger(ventana) || ventana <= 0) return
    const modelos = await this.leer()
    const clave = claveDeModelo(modelo)
    if (modelos.get(clave) === ventana) return
    modelos.set(clave, ventana)
    const { archivo } = this
    if (!archivo) return
    this.cola = this.cola
      .then(async () => {
        await mkdir(dirname(archivo), { recursive: true })
        await escribirAtomico(
          archivo,
          `${JSON.stringify({ version: 1, modelos: Object.fromEntries(modelos) }, null, 2)}\n`,
        )
      })
      .catch(() => {
        // Sin guardarla no se frena nada: se aprende de nuevo la próxima vez.
      })
    await this.cola
  }
}

/** El mismo contexto sobre otra ventana: cambian el porcentaje y lo libre; lo usado y la reserva quedan. */
export function conVentana(c: ContextoConversacion, maximo: number): ContextoConversacion {
  if (c.maximo === maximo) return c
  const reserva = (c.categorias ?? []).filter((x) => x.clase === 'reserva').reduce((s, x) => s + x.tokens, 0)
  return {
    ...c,
    maximo,
    porcentaje: Math.round((c.usados / maximo) * 100),
    categorias:
      c.categorias?.map((x) =>
        x.clase === 'libre' ? { ...x, tokens: Math.max(0, maximo - c.usados - reserva) } : x,
      ) ?? null,
  }
}
