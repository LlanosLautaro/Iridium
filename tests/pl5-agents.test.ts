// D-263: las instrucciones de cada proyecto van en `AGENTS.md`, que leen Claude y Codex. El framework, su plantilla,
// Pasar al framework, la novedad para los proyectos de antes y lo que Iridium crea.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { INICIALES } from '../src/main/core/carpeta-iridium'
import { ARCHIVO_INSTRUCCIONES } from '../src/main/core/creacion'
import { leerNovedades, novedadesDelProyecto } from '../src/main/core/novedades-framework'
import { INSTRUCCION_GENERAL, INSTRUCCION_SKILLS } from '../src/main/core/sesiones'

const FRAMEWORK = join(__dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')
const leer = (archivo: string) => readFile(join(FRAMEWORK, archivo), 'utf8')

describe('el framework habla de AGENTS.md', () => {
  it('la plantilla se guarda como AGENTS.md y Nuevo proyecto la escribe con ese nombre', async () => {
    expect(await leer('plantillas/instrucciones-ia.md')).toContain(
      'Guardar en la raíz del repo como `AGENTS.md`',
    )
    expect(ARCHIVO_INSTRUCCIONES).toBe('AGENTS.md')
  })

  it('SKILL.md: el proyecto nuevo, las reglas del chat general y las herramientas de la IA, en AGENTS.md', async () => {
    const skill = await leer('SKILL.md')
    expect(skill).toContain('el `AGENTS.md` de la raíz')
    expect(skill).toContain('`instrucciones-ia.md`, como `AGENTS.md`')
    expect(skill).toContain('Las reglas, en el `AGENTS.md` de esa carpeta.')
    expect(skill).toContain('Las herramientas que usa solo la IA van en el `AGENTS.md`.')
    // `CLAUDE.md` solo aparece para decir que un proyecto no lo lleva.
    const conClaude = skill.split('\n').filter((l) => l.includes('CLAUDE.md'))
    expect(conClaude).toHaveLength(1)
    expect(conClaude[0]).toContain('Un proyecto no lleva `CLAUDE.md`')
    // La IA puede ser Claude o Codex.
    expect(skill).toContain('o Codex, con su cuenta de ChatGPT')
  })

  it('Pasar al framework lleva el CLAUDE.md a AGENTS.md y lo crea si falta', async () => {
    const pasar = await leer('referencias/pasar-al-framework.md')
    expect(pasar).toContain('**`AGENTS.md` de la raíz**')
    expect(pasar).toContain('su texto pasa a `AGENTS.md` y `CLAUDE.md` se borra')
    expect(pasar).toContain('- [ ] `AGENTS.md`, ficha e ícono, si faltan.')
  })

  it('la novedad les toca solo a los proyectos que todavía tienen CLAUDE.md', async () => {
    const { novedades } = leerNovedades(await leer('novedades.md'))
    const novedad = novedades.find((n) => n.titulo === 'Las instrucciones de la IA van en AGENTS.md')
    expect(novedad?.fecha).toBe('2026-12-03')
    if (!novedad) return
    expect(novedadesDelProyecto([novedad], '2026-12-02', (r) => r === 'CLAUDE.md')).toHaveLength(1)
    expect(novedadesDelProyecto([novedad], '2026-12-02', (r) => r === 'AGENTS.md')).toEqual([])
  })
})

describe('las carpetas de Iridium', () => {
  it('Ideas y Skills se crean con AGENTS.md y los chats lo nombran', () => {
    expect(Object.keys(INICIALES.ideas)).toContain('AGENTS.md')
    expect(Object.keys(INICIALES.skills)).toContain('AGENTS.md')
    expect(Object.keys({ ...INICIALES.ideas, ...INICIALES.skills })).not.toContain('CLAUDE.md')
    expect(INICIALES.ideas['sueltas.md']).toContain('ver `AGENTS.md`')
    expect(INSTRUCCION_GENERAL).toContain('AGENTS.md de esta carpeta')
    expect(INSTRUCCION_SKILLS).toContain('AGENTS.md de esta carpeta')
  })
})
