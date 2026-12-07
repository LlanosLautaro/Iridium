// La ficha Demo (D-269 › 3): el formato que le pasa a la IA, completado como lo haría ella, lo lee el mismo lector de
// preguntas que la Bandeja (una decisión con su recomendada y una prueba con tres casillas).
import { describe, expect, it } from 'vitest'
import { leerCitas, mensajeConCitas } from '../src/compartido/citas'
import { CITA_DEMO, TEXTO_FICHA_DEMO } from '../src/compartido/demo-pedidos'
import { partesDelContexto } from '../src/main/core/responder'
import { leerPreguntas } from '../src/main/core/visor/preguntas'

/** Las líneas de un molde de la ficha, completadas: Q-n por un número y lo de corchetes por un texto. */
function completar(desde: string, numero: number): string {
  const lineas = TEXTO_FICHA_DEMO.split('\n')
  const i = lineas.findIndex((l) => l.startsWith(desde))
  const molde: string[] = []
  for (const l of lineas.slice(i)) {
    if (!l.trim()) break
    molde.push(l)
  }
  return molde
    .join('\n')
    .replace('Q-n', `Q-${numero}`)
    .replace(/\[[^\]]{2,}\]/g, 'algo')
}

describe('La ficha Demo', () => {
  it('su formato, completado, se lee como una decisión con recomendada y una prueba con tres casillas', () => {
    const estado = [
      '# Estado',
      '',
      '## Preguntas abiertas',
      completar('- **Q-n — [la pregunta', 1),
      completar('- **Q-n — Prueba', 2),
      '',
    ].join('\n')
    const [decision, prueba] = leerPreguntas(estado)
    expect(decision?.codigo).toBe('Q-1')
    expect(decision?.opciones.map((o) => o.letra)).toEqual(['A', 'B'])
    expect(decision?.opciones[0]?.recomendada).toBe(true)
    expect(prueba?.codigo).toBe('Q-2')
    expect(partesDelContexto(prueba?.contexto ?? '').puntos).toHaveLength(3)
  })

  it('viaja como cita con su etiqueta y deja lo escrito por la persona después', () => {
    const mensaje = mensajeConCitas([CITA_DEMO], 'Una página para la panadería de mi barrio')
    const leido = leerCitas(mensaje)
    expect(leido.etiquetas).toEqual([{ tipo: 'Demo', nombre: 'Algo chico, para probar' }])
    expect(leido.citas[0]).toBe(TEXTO_FICHA_DEMO)
    expect(leido.texto).toBe('Una página para la panadería de mi barrio')
  })
})
