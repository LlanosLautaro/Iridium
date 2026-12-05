// T-183: la IA de cada proyecto corre el control a mitad del turno con `iridium-control`. El comando de verdad
// (PowerShell, como lo corre Codex; y por Git Bash, como lo corre Claude) le pide a un Iridium de prueba, por su tubo,
// el mismo control del fin de turno sobre un proyecto en una carpeta temporal.
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import type { Server } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { controlarProyecto } from '../src/main/app/control'
import { textoDelComando } from '../src/main/core/control'
import {
  instruccionControl,
  nombreDeTubo,
  responderControl,
  servirControl,
} from '../src/main/infra/control-comando'
import { instalarComando } from '../src/main/infra/numeros'

const ORIGEN = resolve(import.meta.dirname, '..', 'recursos', 'herramientas')

let base: string
let herramientas: string
let tubo: string
let servidor: Server

async function escribir(carpeta: string, ruta: string, texto: string) {
  const destino = join(carpeta, ...ruta.split('/'))
  await mkdir(join(destino, '..'), { recursive: true })
  await writeFile(destino, texto)
}

/** Un proyecto con framework; con `mal`, una pregunta sin su línea «Tipo:». */
async function proyecto(nombre: string, mal: boolean): Promise<string> {
  const ruta = join(base, nombre)
  await escribir(ruta, 'docs/README.md', '# Docs\n\n**Framework:** 2026-12-05\n')
  const pregunta = mal ? '- **Q-3 — ¿Lista o grilla?**\n  Opciones: A) Lista · B) Grilla\n' : '(ninguna)\n'
  await escribir(
    ruta,
    'docs/estado.md',
    `# Estado del proyecto\n\n**Última actualización:** 2026-12-05\n\n## Hito actual\n0 — Idea cruda — en curso\n\n` +
      `## Progreso de hitos\n| # | Hito | Estado | Documento |\n|---|---|---|---|\n| 0 | Idea cruda | en curso | \`00-idea.md\` |\n\n` +
      `## En qué estamos ahora\nArrancando.\n\n## Preguntas abiertas\n${pregunta}\n## Próximo paso\nEscribir la idea.\n`,
  )
  await escribir(ruta, 'docs/trabajo.md', '# Trabajo\n')
  await escribir(ruta, 'docs/decisiones.md', '# Decisiones\n')
  return ruta
}

function correr(
  programa: string,
  args: string[],
  carpeta: string,
  env: NodeJS.ProcessEnv = { ...process.env, IRIDIUM_CONTROL: tubo },
): Promise<{ salida: string; error: string; codigo: number }> {
  return new Promise((listo) => {
    execFile(programa, args, { cwd: carpeta, encoding: 'utf8', windowsHide: true, env }, (e, salida, error) =>
      listo({ salida: salida.trim(), error: error.trim(), codigo: e ? Number(e.code ?? 1) : 0 }),
    )
  })
}

const porCmd = (carpeta: string, env?: NodeJS.ProcessEnv) =>
  correr('cmd.exe', ['/d', '/c', join(herramientas, 'iridium-control.cmd')], carpeta, env)

beforeAll(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-control-'))
  herramientas = join(base, 'datos', 'herramientas')
  await instalarComando(ORIGEN, herramientas)
  tubo = nombreDeTubo()
  servidor = await servirControl(tubo, controlarProyecto)
})
afterAll(async () => {
  await new Promise((r) => servidor.close(r))
  await rm(base, { recursive: true, force: true })
})

describe('lo que responde Iridium', () => {
  it('el mismo control del fin de turno, con su código de salida', async () => {
    const mal = await proyecto('Alfa', true)
    const avisos = (await controlarProyecto(mal)) ?? []
    expect(avisos.length).toBeGreaterThan(0)
    expect(await responderControl(mal, controlarProyecto)).toEqual({
      codigo: 1,
      texto: textoDelComando(avisos),
    })
    expect(await responderControl(await proyecto('Beta', false), controlarProyecto)).toEqual({
      codigo: 0,
      texto: 'El control de Iridium no encontró nada mal escrito.',
    })
  })

  it('no corre sin framework, sin carpeta o con una ruta que no es', async () => {
    const simple = join(base, 'Gamma')
    await escribir(simple, 'notas.txt', 'algo')
    expect((await responderControl(simple, controlarProyecto)).codigo).toBe(2)
    expect((await responderControl(join(base, 'NoEsta'), controlarProyecto)).codigo).toBe(2)
    expect((await responderControl('relativa\\carpeta', controlarProyecto)).codigo).toBe(2)
  })

  it('el texto cuenta cuántas son y dónde está cada una', () => {
    const t = textoDelComando([{ archivo: 'docs/estado.md', linea: 12, texto: 'falta «Tipo:»' } as never])
    expect(t).toBe(
      'El control de Iridium encontró una cosa mal escrita:\n\n- `docs/estado.md:12` — falta «Tipo:»',
    )
  })
})

describe('el comando iridium-control', { timeout: 60_000 }, () => {
  it('desde PowerShell (Codex): los avisos, con salida 1, y nada mal escrito con 0', async () => {
    const mal = await proyecto('Delta', true)
    const r = await porCmd(mal)
    expect(r.codigo).toBe(1)
    expect(r.salida).toBe(textoDelComando((await controlarProyecto(mal)) ?? []))
    // Con acentos y rayas: llegan enteros (UTF-8).
    expect(r.salida).toContain('encontró')
    expect(await porCmd(await proyecto('Épsilon', false))).toMatchObject({
      codigo: 0,
      salida: 'El control de Iridium no encontró nada mal escrito.',
    })
  })

  it('desde Git Bash (Claude), con la carpeta de la terminal', async () => {
    const bash = 'C:\\Program Files\\Git\\bin\\bash.exe'
    const existe = await readFile(bash).then(
      () => true,
      () => false,
    )
    if (!existe) return
    const mal = await proyecto('Zeta', true)
    const script = join(herramientas, 'iridium-control').replaceAll('\\', '/')
    const r = await correr(bash, ['-c', `"${script}"`], mal)
    expect(r.codigo).toBe(1)
    expect(r.salida).toContain('El control de Iridium encontró')
  })

  it('con otra carpeta como argumento', async () => {
    const mal = await proyecto('Eta', true)
    const r = await correr('cmd.exe', ['/d', '/c', join(herramientas, 'iridium-control.cmd'), mal], base, {
      ...process.env,
      IRIDIUM_CONTROL: tubo,
    })
    expect(r.codigo).toBe(1)
  })

  it('sin Iridium: lo dice y sale con 3', async () => {
    const carpeta = await proyecto('Theta', false)
    const sinVariable = { ...process.env }
    delete sinVariable.IRIDIUM_CONTROL
    const a = await porCmd(carpeta, sinVariable)
    expect(a.codigo).toBe(3)
    expect(a.error).toContain('IRIDIUM_CONTROL')
    const b = await porCmd(carpeta, { ...process.env, IRIDIUM_CONTROL: nombreDeTubo() })
    expect(b.codigo).toBe(3)
    expect(b.error).toContain('Iridium no responde')
  })
})

describe('lo que se le dice a la IA', () => {
  it('nombra el comando', () => {
    expect(instruccionControl()).toContain('`iridium-control`')
  })
})
