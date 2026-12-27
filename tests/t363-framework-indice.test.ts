// T-363 (frente Biblioteca): el framework carga lo justo. `SKILL.md` entra entero en cada conversación, así que lleva lo
// que vale siempre y el índice; el método de cada tipo y los formatos se leen al usarlos. Si el índice no nombra un
// archivo, o una cita lleva a un título que no está, la IA no se entera de esa regla.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TIPOS_PROYECTO } from '../src/compartido/tipos-proyecto'

const SKILLS = join(import.meta.dirname, '..', 'recursos', 'plugins', 'iridium', 'skills')
const MARCO = join(SKILLS, 'iridium')
const leer = (rel: string) => readFileSync(join(MARCO, rel), 'utf8')
const de = (carpeta: string) =>
  readdirSync(join(MARCO, carpeta))
    .filter((a) => a.endsWith('.md'))
    .map((a) => `${carpeta}/${a}`)
const skill = leer('SKILL.md')
const limpio = (t: string) => t.replace(/[`*]/g, '').trim()
/** Los títulos de un archivo y los comienzos en negrita de sus ítems («- **Lo que toca:**»), sin los de los ejemplos. */
const anclas = (texto: string) =>
  [...texto.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^(?:#+ (.+)|\s*- \*\*(.+?)\*\*.*)$/gm)].map((m) =>
    limpio(m[1] ?? m[2] ?? ''),
  )

describe('el índice del framework', () => {
  it('lo que entra en cada conversación no vuelve a crecer', () => {
    expect(skill.length).toBeLessThan(30_000)
  })

  it('nombra cada formato y cada guía', () => {
    const hito = /referencias\/\d{2}-/
    for (const a of [...de('formatos'), ...de('referencias')])
      if (!hito.test(a)) expect(skill, a).toContain(`\`${a}\``)
    expect(skill).toContain('`referencias/00-idea.md` … `referencias/10-operacion.md`')
  })

  it('cada tipo de proyecto tiene su fila con el método que lee', () => {
    const tabla = skill.split('## Qué leer y cuándo')[1]?.split('**2.')[0] ?? ''
    const metodo: Record<string, string> = {
      app: 'app',
      herramienta: 'app',
      juego: 'juego',
      espacio: 'espacio',
    }
    for (const t of TIPOS_PROYECTO) {
      const fila = tabla
        .split('\n')
        .find((l) => l.startsWith('|') && l.includes(t === 'app' ? 'sin el campo' : `\`${t}\``))
      expect(fila, t).toContain(`referencias/${metodo[t]}.md`)
    }
  })

  it('cada cita a un archivo del framework existe, y su título también', () => {
    const malas: string[] = []
    let vistas = 0
    // Las novedades son historia, pero se siguen leyendo al ponerse al día: sus citas también tienen que llevar a algo.
    for (const a of ['SKILL.md', 'novedades.md', ...de('formatos'), ...de('referencias')])
      for (const m of leer(a).matchAll(
        /`((?:formatos|referencias)\/[\w-]+\.md|SKILL\.md)`(?: › ([^›.,;:)»|\n]+))?/g,
      )) {
        const [, archivo = '', titulo] = m
        vistas++
        if (!existsSync(join(MARCO, archivo))) malas.push(`${a}: ${archivo}`)
        else if (titulo) {
          const t = limpio(titulo).replace(/ y$/, '')
          // Lo que sigue al título en la frase no es parte de él: basta con que uno empiece igual.
          const hay = anclas(leer(archivo)).some(
            (x) => t.startsWith(x.replace(/[:.]$/, '')) || x.startsWith(t),
          )
          if (!hay) malas.push(`${a}: ${archivo} › ${t}`)
        }
      }
    expect(vistas).toBeGreaterThan(60)
    expect(malas).toEqual([])
  })
})
