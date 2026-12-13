// Q-465: en una copia en paralelo, los comentarios de la Revisión y las respuestas del usuario los procesa solo la
// conversación de la carpeta del proyecto. La copia no los recibe en «Lo que te espera», su instrucción lo dice y el
// control marca uno cambiado desde la copia (y el `estado.md` general). Con git de verdad: lo que cambió la copia, sin
// lo que trajo del proyecto.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { leerLoQueEspera } from '../src/main/app/lo-que-espera'
import { instruccionDeCopia } from '../src/main/app/paralelo'
import { type ArchivosControl, correrControl } from '../src/main/core/control'
import { reglaCopia } from '../src/main/core/control/copia'
import { reglaRevision } from '../src/main/core/control/revision'
import { cambiadosEnLaCopia, crearCopia, traerALaCopia } from '../src/main/infra/copias'

const vacio: ArchivosControl = {
  estados: [],
  trabajo: '# Trabajo\n\n## T-5 — Algo\nEstado: hecho · Fecha: 2026-12-01\n',
  respuestas: new Map(),
  documentos: [
    {
      ruta: 'docs/revision/R-7.md',
      texto:
        '# R-7 — algo\n\n**Estado:** anotado\n\n## Comentario\nalgo\n\n## Historia\n- 2026-12-01 10:00 — dejado\n' +
        '- 2026-12-01 11:00 — anotado por la IA: T-5 (después)\n',
    },
  ],
  frentes: [],
}

describe('el control en una copia (Q-465)', () => {
  const copia = (cambiados: string[]) => ({ frente: 'biblioteca', base: 'dev', cambiados })

  it('marca un comentario, una respuesta o el estado.md general cambiados desde la copia', () => {
    const avisos = reglaCopia({
      ...vacio,
      copia: copia([
        'docs/revision/R-7.md',
        'docs/revision/R-7.png',
        'docs/respuestas/Q-3.md',
        'docs/estado.md',
        'docs/modulos/biblioteca/estado.md',
        'docs/trabajo.md',
        'src/lista.ts',
      ]),
    })
    expect(avisos.map((a) => a.archivo)).toEqual([
      'docs/revision/R-7.md',
      'docs/revision/R-7.png',
      'docs/respuestas/Q-3.md',
      'docs/estado.md',
    ])
    expect(avisos[0]?.texto).toContain(
      'en una copia del frente biblioteca cambiaste un comentario de la Revisión',
    )
    expect(avisos[0]?.texto).toContain('`git checkout dev -- docs/revision/R-7.md`')
    expect(avisos[2]?.texto).toContain('una respuesta del usuario')
    expect(avisos[3]?.texto).toContain('el `estado.md` general')
  })

  it('fuera de una copia no dice nada, y lo del frente no cuenta', () => {
    expect(reglaCopia(vacio)).toEqual([])
    expect(reglaCopia({ ...vacio, copia: copia(['docs/modulos/biblioteca/estado.md', 'src/a.ts']) })).toEqual(
      [],
    )
  })

  it('en una copia no pide cerrar un comentario anotado con su T-n hecho: es de la carpeta', () => {
    expect(reglaRevision(vacio).length).toBeGreaterThan(0)
    expect(reglaRevision({ ...vacio, copia: copia([]) })).toEqual([])
    // El control entero en la copia: sin aviso de la revisión, solo el de la copia.
    const reglas = correrControl({ ...vacio, copia: copia(['docs/revision/R-7.md']) }).map((a) => a.regla)
    expect(reglas).toContain('copia')
    expect(reglas).not.toContain('revision')
  })
})

describe('lo que le espera a una copia (Q-465)', () => {
  it('sin las respuestas ni los comentarios; la carpeta, con todo', async () => {
    const carpeta = await mkdtemp(join(tmpdir(), 'iridium-q465-'))
    try {
      const d = { respuestas: async () => ['Q-3'], comentarios: async () => ['R-7'] }
      const enLaCarpeta = await leerLoQueEspera(carpeta, d)
      expect(enLaCarpeta).toMatchObject({ respuestas: ['Q-3'], comentarios: ['R-7'] })
      const enLaCopia = await leerLoQueEspera(carpeta, { ...d, enCopia: true })
      expect(enLaCopia).toMatchObject({ respuestas: [], comentarios: [] })
    } finally {
      await rm(carpeta, { recursive: true, force: true })
    }
  })

  it('su instrucción dice que no son suyos', () => {
    const t = instruccionDeCopia({
      proyecto: 'D:/Alfa',
      frente: 'biblioteca',
      carpeta: 'D:/datos/copias/alfa/biblioteca',
      rama: 'paralelo/biblioteca',
      base: 'dev',
      desde: 1,
    })
    expect(t).toContain('Los comentarios de la Revisión y las respuestas del usuario no son tuyos')
  })
})

// ── Con git de verdad ─────────────────────────────────────────────────────────────────────────────────────────

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

let raiz: string
let alfa: string

function git(carpeta: string, ...args: string[]): string {
  return execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
}

async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}

function commit(carpeta: string, mensaje: string): void {
  git(carpeta, 'add', '-A')
  git(carpeta, 'commit', '-qm', mensaje)
}

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-q465-'))
  alfa = join(raiz, 'Alfa')
  await mkdir(alfa)
  git(alfa, 'init', '-q', '-b', 'dev')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'core.autocrlf', 'false')
  await escribir(alfa, 'docs/estado.md', '# Estado\n')
  await escribir(alfa, 'docs/revision/R-1.md', '# R-1\n\n**Estado:** abierto\n')
  await escribir(alfa, 'src/lista.ts', 'export const a = 1\n')
  commit(alfa, 'inicio')
})

afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

describe('lo que cambió la copia', () => {
  it('lo commiteado y lo sin commit, sin lo que trajo del proyecto', async () => {
    const c = await crearCopia(join(raiz, 'datos'), alfa, 'biblioteca')
    expect(await cambiadosEnLaCopia(c)).toEqual([])
    // El proyecto cierra R-1 y la copia lo trae: no es de la copia.
    await escribir(alfa, 'docs/revision/R-1.md', '# R-1\n\n**Estado:** cerrado\n')
    commit(alfa, 'cierra R-1')
    expect(await traerALaCopia(c)).toMatchObject({ resultado: 'juntado' })
    expect(await cambiadosEnLaCopia(c)).toEqual([])
    // La copia trabaja su frente y además toca una respuesta, sin commit.
    await escribir(c.carpeta, 'src/biblioteca.ts', 'export const b = 2\n')
    commit(c.carpeta, 'la copia')
    await escribir(c.carpeta, 'docs/respuestas/Q-2.md', 'A\n')
    expect((await cambiadosEnLaCopia(c)).sort()).toEqual(['docs/respuestas/Q-2.md', 'src/biblioteca.ts'])
  })
})
