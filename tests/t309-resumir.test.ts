// T-309: una conversación resumida se lee con su línea, no con el resumen en inglés como si lo hubiera escrito el usuario.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { SessionMessage } from '@anthropic-ai/claude-agent-sdk'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { antesDelResumen, crearMotorSdk, mensajesDeHistorial, textoDeUsuario } from '../src/main/motor/sdk'
import {
  CONVERSACION,
  dijo,
  escribio,
  escribioTrabajando,
  guardarMuestra,
  hora,
  RESUMIDA,
  resultado,
  resume,
  SESION,
  texto,
  usa,
} from './muestras/agentes-de-fondo'

const mensaje = (uuid: string, content: string) =>
  ({
    type: 'user',
    uuid,
    session_id: 's',
    parent_tool_use_id: null,
    message: { role: 'user', content },
  }) as unknown as SessionMessage

describe('una conversación resumida (T-309)', () => {
  it('el resumen es una línea y la respuesta de /compact no se muestra', () => {
    const historial = [
      mensaje(
        'a',
        'This session is being continued from a previous conversation that ran out of context. The summary below covers…\n\nSummary:\n1. Primary Request',
      ),
      mensaje('b', '<command-name>/compact</command-name>\n<command-args></command-args>'),
      mensaje('c', '<local-command-stdout>Compacted </local-command-stdout>'),
      mensaje('d', 'Sigue con lo otro'),
    ]
    expect(mensajesDeHistorial(historial, 'C:/x')).toEqual([
      { tipo: 'resumida' },
      { tipo: 'usuario', texto: '/compact', cuando: null },
      { tipo: 'usuario', texto: 'Sigue con lo otro', cuando: null },
    ])
  })

  it('la respuesta de otro comando sigue', () => {
    expect(textoDeUsuario('<local-command-stdout>42k tokens</local-command-stdout>')).toMatchObject({
      tipo: 'ia',
      texto: '42k tokens',
    })
  })
})

describe('lo hablado antes del resumen (PA-I20)', () => {
  const linea = (type: string, uuid: string, parentUuid: string | null, mas = {}) => ({
    type,
    uuid,
    parentUuid,
    message: { role: type, content: `dice ${uuid}` },
    ...mas,
  })
  const corte = (uuid: string, logicalParentUuid: string) => ({
    ...linea('system', uuid, null, { logicalParentUuid }),
    subtype: 'compact_boundary',
  })
  const archivo = [
    linea('user', 'a', null),
    linea('assistant', 'b', 'a'),
    linea('assistant', 'abandonada', 'a'),
    corte('c1', 'b'),
    linea('user', 'd', 'c1'),
    linea('user', 'meta', 'd', { isMeta: true }),
    linea('attachment', 'e', 'meta'),
    linea('assistant', 'f', 'e'),
    corte('c2', 'f'),
    linea('user', 'g', 'c2'),
    linea('assistant', 'h', 'g'),
  ]
  const jsonl = `${archivo.map((l) => JSON.stringify(l)).join('\n')}\n{"a medio`
  const historial = (...ids: string[]) =>
    archivo.filter((l) => ids.includes(l.uuid)) as unknown as Parameters<typeof antesDelResumen>[1]

  it('vuelve por la cadena, resumen tras resumen, sin ramas abandonadas ni lo interno', () => {
    expect(antesDelResumen(jsonl, historial('g', 'h')).map((m) => m.uuid)).toEqual(['a', 'b', 'd', 'f'])
  })
  it('sin resumen, o ya entera, no agrega nada', () => {
    expect(antesDelResumen(JSON.stringify(archivo[0]), historial('a'))).toEqual([])
    expect(antesDelResumen(jsonl, historial('a', 'b'))).toEqual([])
    expect(antesDelResumen(jsonl, [])).toEqual([])
  })
})

// Con el lector de verdad: Claude Code devuelve el resumen y, debajo, lo que conservó.
describe('un resumen que conserva los últimos mensajes (T-406)', () => {
  const temporales: string[] = []
  afterEach(async () => {
    vi.unstubAllEnvs()
    for (const c of temporales.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
  })
  const abrir = async (conversacion: Parameters<typeof guardarMuestra>[2]) => {
    const config = await mkdtemp(join(tmpdir(), 'iridium-t406-'))
    const carpeta = await mkdtemp(join(tmpdir(), 'iridium-t406-p-'))
    temporales.push(config, carpeta)
    await guardarMuestra(config, carpeta, conversacion)
    vi.stubEnv('CLAUDE_CONFIG_DIR', config)
    return crearMotorSdk().mensajes(carpeta, SESION)
  }
  const dicho = (ms: Awaited<ReturnType<typeof abrir>>) =>
    ms.map((m) => ('texto' in m ? m.texto : m.tipo === 'resumida' ? '— resumen —' : m.tipo))
  const charla = [
    escribio(0, 'uno'),
    dijo(1, [texto('dos')], true),
    escribio(2, 'tres'),
    dijo(3, [texto('cuatro')], true),
  ]
  const sigue = [escribio(20, 'cinco'), dijo(21, [texto('seis')], true)]
  const ENTERA = ['uno', 'dos', 'tres', 'cuatro', '— resumen —', 'cinco', 'seis']

  for (const pedido of [true, false])
    for (const conserva of [0, 1, 3])
      it(`${pedido ? 'con /compact' : 'solo'}, conserva ${conserva}: todo, en orden y una vez`, async () => {
        expect(dicho(await abrir([...charla, ...resume(10, charla, conserva, pedido), ...sigue]))).toEqual(
          ENTERA,
        )
      })

  for (const pedido of [true, false])
    it(`dos resúmenes ${pedido ? 'con /compact' : 'solos'}: lo de antes de cada uno y sus dos líneas`, async () => {
      const uno = [...charla, ...resume(10, charla, 1, pedido), ...sigue]
      const dos = [
        ...uno,
        ...resume(30, uno, 1, pedido),
        escribio(40, 'siete'),
        dijo(41, [texto('ocho')], true),
      ]
      expect(dicho(await abrir(dos))).toEqual([...ENTERA, '— resumen —', 'siete', 'ocho'])
    })

  it('las herramientas que la IA usó a la vez están todas', async () => {
    const [a, b] = [
      dijo(1, [usa('h1', 'Read', { file_path: 'a.md' })]),
      dijo(1, [usa('h2', 'Read', { file_path: 'b.md' })]),
    ]
    const deA = { ...(a.message as object), id: 'msg_junto' }
    const deB = { ...(b.message as object), id: 'msg_junto' }
    // Lo que sigue cuelga del resultado de la primera: la segunda queda afuera de la cadena.
    const [ra, rb] = [resultado(2, 'h1'), resultado(3, 'h2')]
    const juntas = [
      escribio(0, 'uno'),
      { ...a, message: deA },
      { ...b, message: deB },
      { ...ra, parentUuid: a.uuid },
      { ...rb, parentUuid: b.uuid },
      { ...dijo(4, [texto('dos')], true), parentUuid: ra.uuid },
    ]
    const ms = await abrir([...juntas, ...resume(10, juntas, 1), ...sigue])
    expect(ms.map((m) => m.tipo)).toEqual([
      'usuario',
      'herramienta',
      'herramienta',
      'ia',
      'resumida',
      'usuario',
      'ia',
    ])
  })

  it('lo que se escribió con la IA trabajando también está, conservado o no', async () => {
    const conCola = [
      escribio(0, 'uno'),
      dijo(1, [texto('dos')]),
      escribioTrabajando(2, 'y esto'),
      dijo(3, [texto('tres')], true),
    ]
    for (const conserva of [0, 1, 3]) {
      const ms = await abrir([...conCola, ...resume(10, conCola, conserva), ...sigue])
      expect(dicho(ms)).toEqual(['uno', 'dos', 'y esto', 'tres', '— resumen —', 'cinco', 'seis'])
      expect(ms[2]).toMatchObject({ tipo: 'usuario', cuando: Date.parse(hora(2)) })
    }
  })

  it('el evaluador de fondo de antes de dos resúmenes sigue completo', async () => {
    const [entera, resumida] = [await abrir(CONVERSACION), await abrir(RESUMIDA)]
    expect(resumida.slice(0, entera.length)).toEqual(entera)
    expect(dicho(resumida.slice(entera.length))).toEqual([
      '— resumen —',
      'Ahora el menú',
      'Miro el menú.',
      'El menú quedó listo.',
      '— resumen —',
      '¿Qué falta?',
      'No falta nada.',
    ])
  })
})
