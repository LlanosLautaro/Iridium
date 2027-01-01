// Prueba real de la PC (frente Paridad, PA-I6; D-189 › 5) contra el Claude Code de la PC, con un Windows-MCP ya
// instalado (el de `%USERPROFILE%\.local\bin` o el que se pase con `--exe`). Sin `--gastar`, no gasta: abre una sesión
// con las opciones que pone Iridium con la PC prendida y dice el estado de `pc` y qué herramientas trae (sin PowerShell,
// archivos ni registro). Con `--gastar <carpeta vacía fuera de este repo>`, abre una conversación con Haiku que le pide
// a la IA sacar una captura de la pantalla y decir en una línea qué programa está adelante; gasta un poco de uso. Con
// `--navegador`, la sesión sin gastar lleva también el navegador (los dos juntos) y dice el estado de `claude-in-chrome`.
// Con `--turno`, la sesión sin gastar lleva el hook del turno de la PC (T-166) y dice si Claude Code lo aceptó; con
// `--gastar`, otra conversación tiene la PC los primeros 30 s: la captura de Haiku espera y sigue cuando la suelta.
// Uso: npx jiti tools/probar-pc.ts [--exe <windows-mcp.exe>] [--navegador] [--turno] [--gastar <carpeta>]
import { mkdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { query } from '@anthropic-ai/claude-agent-sdk'
import { TurnoPc } from '../src/main/app/turno-pc.ts'
import { INSTRUCCION_CENTRO } from '../src/main/core/sesiones.ts'
import type { EventoMotor } from '../src/main/motor/motor.ts'
import { crearMotorSdk, navegadorDeSesion, pcDeSesion, turnoPcDeSesion } from '../src/main/motor/sdk.ts'
import { alTerminar, anotar, conTope, enPaso } from './guion.ts'

conTope(6)
const terminar = alTerminar()
const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)
const arg = (n: string) => {
  const i = process.argv.indexOf(n)
  return i >= 0 ? (process.argv[i + 1] ?? '') : null
}
const ejecutable = arg('--exe') ?? join(homedir(), '.local', 'bin', 'windows-mcp.exe')
const carpeta = arg('--gastar')

if (carpeta === null) {
  enPaso('abrir una sesión de Claude, sin gastar')
  let soltar = () => {}
  const espera = new Promise<void>((r) => {
    soltar = r
  })
  // biome-ignore lint/correctness/useYield: no manda nada; solo espera a que se cierre.
  async function* entrada(): AsyncGenerator<never> {
    await espera
  }
  const q = query({
    prompt: entrada(),
    options: {
      cwd: homedir(),
      settingSources: ['user', 'project', 'local'],
      ...pcDeSesion({ ejecutable }),
      ...navegadorDeSesion(process.argv.includes('--navegador')),
      ...(process.argv.includes('--turno')
        ? turnoPcDeSesion(new TurnoPc(), { ejecutable }, 'prueba', homedir())
        : {}),
    },
  })
  // Cerrarla es soltar lo que espera; si no alcanza, se corta su Claude Code.
  let terminada = false
  anotar({ termino: () => terminada, cerrar: async () => soltar(), cortar: async () => q.close() })
  const termino = (async () => {
    for await (const _ of q) {
      // nada
    }
  })()
    .catch(() => {})
    .finally(() => {
      terminada = true
    })
  try {
    if (process.argv.includes('--turno')) {
      // Con `onFailure: 'block'`, el SDK no abre la sesión si Claude Code no acepta los hooks así.
      const r = await q.initializationResult()
      log('turno de la PC: la sesión abrió con el hook', JSON.stringify({ modelos: r.models?.length ?? 0 }))
    }
    let lista = await q.mcpServerStatus()
    while (lista.some((s) => s.status === 'pending') && Date.now() - t0 < 30_000) {
      await new Promise((r) => setTimeout(r, 500))
      lista = await q.mcpServerStatus()
    }
    const pc = lista.find((s) => s.name === 'pc')
    log(
      pc
        ? JSON.stringify({ estado: pc.status, error: pc.error, herramientas: pc.tools?.map((t) => t.name) })
        : 'sin pc',
    )
    if (process.argv.includes('--navegador')) {
      const chrome = lista.find((s) => s.name === 'claude-in-chrome')
      log(
        chrome
          ? JSON.stringify({ navegador: chrome.status, herramientas: chrome.tools?.length })
          : 'sin navegador',
      )
    }
  } finally {
    await terminar()
    await termino
  }
} else {
  if (!carpeta) throw new Error('Falta la carpeta de prueba')
  await mkdir(carpeta, { recursive: true })
  const turno = process.argv.includes('--turno')
    ? new TurnoPc({ alCambiar: (e) => log('turno de la PC:', JSON.stringify(e)) })
    : undefined
  if (turno) {
    await turno.pedir('otra', join(homedir(), 'Otra'))
    setTimeout(() => {
      log('la otra suelta la PC')
      turno.soltar('otra')
    }, 30000)
  }
  const motor = crearMotorSdk({ modelo: 'haiku', ...(turno ? { turnoPc: turno } : {}) })
  enPaso('una conversación con Haiku')
  let terminada = false
  try {
    await new Promise<void>((listo) => {
      const s = motor.abrir(
        {
          carpeta,
          conversacion: null,
          instruccion: INSTRUCCION_CENTRO,
          ajuste: { modelo: null, esfuerzo: null },
          tono: null,
          pc: { ejecutable },
        },
        (e: EventoMotor) => {
          if (e.tipo === 'mensaje') log(JSON.stringify(e.mensaje).slice(0, 300))
          else if (e.tipo === 'turno') log(JSON.stringify(e))
          if (e.tipo === 'cerrada') {
            terminada = true
            listo()
          }
        },
      )
      anotar({ termino: () => terminada, cerrar: async () => s.cerrar(), cortar: async () => s.cerrar() })
      s.enviar(
        'Usá las herramientas de la PC (las de `pc`, Windows-MCP) para sacar una captura de la pantalla y decime en una ' +
          'línea qué programa está adelante. Si no podés usar la PC, decí por qué en una línea.',
      )
    })
  } finally {
    await terminar()
  }
}
