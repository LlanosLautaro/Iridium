// T-309: una conversación resumida se lee con su línea, no con el resumen en inglés como si lo hubiera escrito el usuario.
import type { SessionMessage } from '@anthropic-ai/claude-agent-sdk'
import { describe, expect, it } from 'vitest'
import { antesDelResumen, mensajesDeHistorial, textoDeUsuario } from '../src/main/motor/sdk'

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
