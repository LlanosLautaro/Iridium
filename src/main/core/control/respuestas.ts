// Cada respuesta de una pregunta que ya salió de «Preguntas abiertas» deja su rastro (A-17):
// `> Procesada el AAAA-MM-DD → D-n`. Y una prueba aprobada provisionalmente que la IA ya procesó sigue abierta con
// `provisional` en su `Tipo:` (T-164, D-230); esa palabra no va en otra.
import { PROVISIONAL } from '../../../compartido/respuestas'
import { esProvisional } from '../pendientes'
import { leerPreguntas } from '../visor/preguntas'
import { estadoDe, leerRespuestaDe } from '../visor/respuestas'
import type { Aviso, Regla } from './tipos'

export const reglaRespuestas: Regla = (a) => {
  const avisos: Aviso[] = []
  const abiertas = new Set<string>()
  for (const e of a.estados) {
    for (const q of leerPreguntas(e.texto)) {
      abiertas.add(q.codigo)
      const leida = leerRespuestaDe(a.respuestas.get(q.codigo) ?? null, q.codigo, q.pregunta)
      const estado = estadoDe(leida)
      const marcada = esProvisional(q.contexto)
      const av = (texto: string) =>
        avisos.push({
          regla: 'respuestas',
          archivo: e.ruta,
          linea: q.linea + 1,
          texto: `${q.codigo}: ${texto}`,
        })
      if (estado === 'procesada' && leida?.opcion === PROVISIONAL && !marcada)
        av(
          'el usuario la aprobó provisionalmente y ya la procesaste: sigue abierta con `provisional` en su «Tipo:»',
        )
      else if (marcada && leida?.opcion !== PROVISIONAL && estado !== 'respondida')
        av('`provisional` va solo en una prueba que el usuario aprobó provisionalmente desde la Bandeja')
    }
  }
  for (const [codigo, texto] of a.respuestas) {
    if (abiertas.has(codigo) || /^\s*>\s*Procesada\b/im.test(texto)) continue
    avisos.push({
      regla: 'respuestas',
      archivo: `docs/respuestas/${codigo}.md`,
      linea: null,
      texto: `${codigo} ya no está en «Preguntas abiertas» y su respuesta no tiene la línea «> Procesada el AAAA-MM-DD → …»`,
    })
  }
  return avisos
}
