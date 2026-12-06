// Cómo se llama este celular, para que la PC lo muestre en Ajustes › Celular («Pixel de Ana (Pixel 8)»).
import { Device } from '@capacitor/device'

export async function nombreDelCelular(): Promise<{ nombre: string; modelo: string | null }> {
  try {
    const i = await Device.getInfo()
    const modelo = i.model?.trim() || null
    const nombre = (i.name?.trim() || modelo || 'Celular').slice(0, 60)
    return { nombre, modelo: modelo?.slice(0, 60) ?? null }
  } catch {
    return { nombre: 'Celular', modelo: null }
  }
}

/** «10:42» o «ayer 18:05» o «3 dic 09:10»: de cuándo es lo que se ve. */
export function horaDe(ms: number, ahora = Date.now()): string {
  const d = new Date(ms)
  const hhmm = d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
  const hoy = new Date(ahora)
  if (d.toDateString() === hoy.toDateString()) return hhmm
  const ayer = new Date(ahora - 86_400_000)
  if (d.toDateString() === ayer.toDateString()) return `ayer ${hhmm}`
  return `${d.toLocaleDateString('es', { day: 'numeric', month: 'short' })} ${hhmm}`
}
