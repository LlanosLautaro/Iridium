// T-375 (frente Biblioteca): los ejemplos que el framework da para los casos que antes había que adivinar pasan por el
// lector, el conector y el control como los escribiría la IA. Si el código cambia, el texto tiene que cambiar con él.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { leerPregunta } from '../src/main/core/anotar'
import { type ArchivosControl, correrControl } from '../src/main/core/control'
import { partesDelContexto } from '../src/main/core/responder'
import { leerPreguntas } from '../src/main/core/visor/preguntas'

const MARCO = join(import.meta.dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')
const leer = (rel: string) => readFileSync(join(MARCO, rel), 'utf8').replace(/\r\n/g, '\n')
/** El bloque de ejemplo, sin la sangría del ítem, que sigue a un título en negrita del archivo. */
const ejemplo = (rel: string, titulo: string) => {
  const desde = leer(rel).split(`- **${titulo}`)[1] ?? ''
  const bloque = /^ {2}```markdown\n([\s\S]*?)^ {2}```/m.exec(desde)?.[1] ?? ''
  return bloque.replace(/^ {2}/gm, '')
}

const PREGUNTAS = ejemplo('formatos/preguntas.md', 'Consultas y formularios')
const RUTA = ejemplo('formatos/ruta.md', 'Elegir entre muestras')

const control = (preguntas: string, ruta: string) => {
  const archivos: ArchivosControl = {
    estados: [
      {
        ruta: 'docs/estado.md',
        texto: `# Estado\n\n**Última actualización:** 2026-12-30\n\n## Módulos\n| Frente | Estado |\n|---|---|\n| Clima | en curso |\n\n## Preguntas abiertas\n${preguntas}\n## Próximo paso\nHacer las lluvias.\n`,
      },
      {
        ruta: 'docs/modulos/clima/estado.md',
        texto: `# Estado del módulo: Clima\n\n**Última actualización:** 2026-12-30\n\n## Ruta\n${ruta}`,
      },
    ],
    trabajo: '# Trabajo\n\n## T-9 — La lluvia\nEstado: en curso · Frente: Clima · Fecha: 2026-12-30\n',
    respuestas: new Map(),
    documentos: [],
    frentes: [{ carpeta: 'clima', nombre: 'Clima' }],
  }
  return correrControl(archivos)
    .filter((a) => a.regla === 'preguntas' || a.regla === 'ruta')
    .map((a) => a.texto)
}

describe('los ejemplos del framework (T-375)', () => {
  it('una consulta y un formulario: el control no marca nada y se contestan escribiendo, sin casillas', () => {
    const qs = leerPreguntas(`## Preguntas abiertas\n${PREGUNTAS}`)
    expect(qs.map((q) => /Tipo: (\S+)/.exec(q.contexto)?.[1])).toEqual(['consulta', 'formulario'])
    for (const q of qs) {
      expect(partesDelContexto(q.contexto).puntos).toEqual([])
      expect(q.opciones).toEqual([])
    }
    expect(control(PREGUNTAS, RUTA)).toEqual([])
  })

  it('el conector pide lo mismo: ni casillas ni «decide»', () => {
    for (const tipo of ['consulta', 'formulario']) {
      const base = { titulo: 'Los datos', tipo, contexto: 'Hacen falta: 1) uno; 2) dos.' }
      expect(leerPregunta(base)).toHaveProperty('ok')
      expect(leerPregunta({ ...base, casillas: ['Uno'] })).toHaveProperty('error')
      expect(leerPregunta({ ...base, decide: 'Algo.' })).toHaveProperty('error')
    }
  })

  it('elegir entre muestras: con las muestras hechas, el control pide cambiar el depende por la pregunta', () => {
    expect(RUTA).toContain('depende')
    const hechas = RUTA.replace('[ ]', '[x]').replace(', mediano, sola', '')
    expect(control('', hechas).join()).toContain('CL-I2')
    const q12 = '- **Q-12 — ¿Qué lluvia va?**\n  Tipo: consulta\n  Contexto: las tres.\n'
    expect(
      control(
        q12,
        hechas.replace('(T-9, chico, depende; cuando estén las lluvias, CL-I2)', '(Q-12, T-9, chico)'),
      ),
    ).toEqual([])
  })

  it('la plantilla de decisiones escribe el código como el formato', () => {
    expect(leer('plantillas/decisiones.md')).toContain('## D-n — ')
    expect(leer('plantillas/decisiones.md')).not.toMatch(/D-(0|X)/)
  })
})
