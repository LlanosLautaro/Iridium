// Dos motores detrás de la misma frontera (frente OpenAI, D-241): Claude, como siempre, y Codex. Una conversación
// sigue con la IA con la que empezó (su id dice de cuál es); una nueva va con la IA del modelo elegido. Lo que no es
// de una conversación (comandos, conectores, estilos, el uso de 5 horas) lo sigue dando Claude.

import { esDeCodex, type ModeloIa, PREFIJO_CODEX } from '../../compartido/puente'
import type { MotorCodex } from './codex'
import type { Motor, OpcionesSesion } from './motor'

/** A quién va una sesión: la conversación manda; sin conversación, el modelo elegido. */
export function deCodex(o: Pick<OpcionesSesion, 'conversacion' | 'ajuste'>): boolean {
  return o.conversacion ? esDeCodex(o.conversacion) : esDeCodex(o.ajuste.modelo)
}

export function crearMotorRepartidor(claude: Motor, codex: MotorCodex | null): Motor {
  if (!codex) return claude
  return {
    capacidades: () => claude.capacidades(),
    comandos: (c) => claude.comandos(c),
    // Los conectores de Codex se suman a los de Claude, con su prefijo (OA-I3); si Codex no responde, solo los de Claude.
    async capacidadesSesion() {
      const [de, dc] = await Promise.all([claude.capacidadesSesion(), codex.capacidades().catch(() => [])])
      return { ...de, conectores: [...de.conectores, ...dc] }
    },
    conectar: (n) => (esDeCodex(n) ? codex.conectar(n) : claude.conectar(n)),
    iniciarSesion: () => claude.iniciarSesion(),
    uso: () => claude.uso(),
    estilos: () => claude.estilos(),
    mudarConversaciones: (a, d) => claude.mudarConversaciones(a, d),

    async verificar() {
      const [v, cuenta] = await Promise.all([claude.verificar(), codex.cuenta().catch(() => undefined)])
      if (v.estado.tipo !== 'listo') return v
      // Codex responde, pero sin cuenta de ChatGPT: Capacidades ofrece iniciar sesión (OA-I3).
      if (cuenta === null) return { ...v, estado: { ...v.estado, codexSinSesion: true } }
      if (!cuenta || cuenta.modelos.length === 0) return v
      const { modelos, ...vista } = cuenta
      return { ...v, estado: { ...v.estado, modelos: [...v.estado.modelos, ...modelos], codex: vista } }
    },

    contexto: (carpeta, id) => (esDeCodex(id) ? Promise.resolve(null) : claude.contexto(carpeta, id)),

    abrir(o, alEvento) {
      if (deCodex(o)) return codex.abrir(o, alEvento)
      // Una conversación de Claude con un modelo de Codex elegido: sigue con Claude, con su modelo de siempre.
      const ajuste = esDeCodex(o.ajuste.modelo) ? { modelo: null, esfuerzo: null } : o.ajuste
      const apagados = o.apagados?.filter((n) => !esDeCodex(n))
      const sesion = claude.abrir({ ...o, ajuste, ...(apagados ? { apagados } : {}) }, alEvento)
      return {
        ...sesion,
        enviar: (t, f) => sesion.enviar(t, f),
        detener: () => sesion.detener(),
        cerrar: () => sesion.cerrar(),
        ponerTono: (t) => sesion.ponerTono(t),
        ajustar: (a) => {
          if (!esDeCodex(a.modelo)) sesion.ajustar(a)
        },
      }
    },

    async conversaciones(carpeta) {
      const [de, dc] = await Promise.all([
        claude.conversaciones(carpeta),
        codex.conversaciones(carpeta).catch(() => []),
      ])
      return [...de, ...dc].sort((a, b) => b.modificada - a.modificada)
    },

    mensajes: (carpeta, id) => (esDeCodex(id) ? codex.mensajes(carpeta, id) : claude.mensajes(carpeta, id)),
  }
}

/**
 * Un Codex hecho con otro motor (el falso, para las pruebas con la app abierta: `IRIDIUM_FALSO_CODEX=1`): sus
 * conversaciones y sus modelos llevan el prefijo de Codex.
 */
export function codexDesdeMotor(
  m: Motor,
  modelos: ModeloIa[],
  opciones: { plan?: string; sinSesion?: boolean; alAbrir?: (o: OpcionesSesion) => void } = {},
): MotorCodex {
  const con = (id: string) => `${PREFIJO_CODEX}${id}`
  const sin = (id: string) => id.slice(PREFIJO_CODEX.length)
  let conSesion = !opciones.sinSesion
  /** Cada turno suma 2 puntos al uso, como el Claude falso: así se ve que el uso se pone al día (OA-I3). */
  let usado = 3
  const notion: { estado: 'falta-sesion' | 'conectado' } = { estado: 'falta-sesion' }
  return {
    cuenta: async () =>
      conSesion
        ? { plan: opciones.plan ?? 'free', uso: { usado, libera: null, agotada: false }, modelos }
        : null,
    capacidades: async () => [
      { nombre: `${PREFIJO_CODEX}notion`, estado: notion.estado },
      { nombre: `${PREFIJO_CODEX}github`, estado: 'conectado' },
    ],
    conectar: async () => {
      notion.estado = 'conectado'
    },
    iniciarSesion: async () => {
      conSesion = true
      return true
    },
    abrir: (o, alEvento) => {
      opciones.alAbrir?.(o)
      return m.abrir({ ...o, conversacion: o.conversacion ? sin(o.conversacion) : null }, (e) => {
        if (e.tipo === 'turno') usado = Math.min(100, usado + 2)
        alEvento(e.tipo === 'conversacion' ? { tipo: 'conversacion', id: con(e.id) } : e)
      })
    },
    conversaciones: async (c) => (await m.conversaciones(c)).map((x) => ({ ...x, id: con(x.id) })),
    mensajes: (c, id) => m.mensajes(c, sin(id)),
    cerrar: () => {},
  }
}
