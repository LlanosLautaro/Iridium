// T-176: las skills que Claude carga y Codex no, leídas del disco: los enlaces de `.claude/skills` (las propias del
// usuario) y las de `.claude/skills` de un proyecto.
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { skillsDelProyectoParaCodex, skillsPropiasParaCodex } from '../src/main/infra/skills'

let raiz = ''
afterEach(async () => {
  if (raiz) await rm(raiz, { recursive: true, force: true })
})

async function skill(carpeta: string) {
  await mkdir(carpeta, { recursive: true })
  await writeFile(join(carpeta, 'SKILL.md'), '---\nname: x\ndescription: y\n---\n')
}

describe('Las skills para Codex (T-176)', () => {
  it('las propias son los enlaces con su SKILL.md; las carpetas sueltas, rotas y la papelera no van', async () => {
    raiz = await mkdtemp(join(tmpdir(), 't176-'))
    const claude = join(raiz, 'claude')
    await skill(join(raiz, 'Skills', 'skills', 'mia'))
    await mkdir(join(raiz, 'Skills', 'skills', 'vacia'), { recursive: true })
    await skill(join(claude, 'skills', 'de-afuera'))
    await skill(join(claude, 'skills', '.trash', 'vieja'))
    await symlink(join(raiz, 'Skills', 'skills', 'mia'), join(claude, 'skills', 'mia'), 'junction')
    await symlink(join(raiz, 'Skills', 'skills', 'vacia'), join(claude, 'skills', 'vacia'), 'junction')
    await symlink(join(raiz, 'no-existe'), join(claude, 'skills', 'rota'), 'junction')
    expect(await skillsPropiasParaCodex(claude)).toEqual([join(claude, 'skills', 'mia')])
    expect(await skillsPropiasParaCodex(join(raiz, 'nada'))).toEqual([])
  })

  it('las del proyecto, solo si tiene alguna', async () => {
    raiz = await mkdtemp(join(tmpdir(), 't176-'))
    const alfa = join(raiz, 'Alfa')
    expect(await skillsDelProyectoParaCodex(alfa)).toBeNull()
    await mkdir(join(alfa, '.claude', 'skills', 'sin-skill'), { recursive: true })
    expect(await skillsDelProyectoParaCodex(alfa)).toBeNull()
    await skill(join(alfa, '.claude', 'skills', 'propia'))
    expect(await skillsDelProyectoParaCodex(alfa)).toBe(join(alfa, '.claude', 'skills'))
  })
})
