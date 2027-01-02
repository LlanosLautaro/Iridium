// Un aviso de Windows. Sale igual con Iridium en primer plano, minimizado o detrás de otra ventana, y queda en el centro
// de notificaciones. Las pruebas corren con datos aparte: no se lo muestran a quien usa la PC, lo anotan en
// `avisosDeWindows` del proceso principal para que la prueba lo vea (T-429).
import { Notification } from 'electron'

/** Los que se muestran: sin guardarlos, se podrían soltar antes de saber si Windows los aceptó. */
const vivos = new Set<Notification>()

/** Qué hace cada botón del aviso, y tocarlo en otra parte. */
export interface OpcionesDeAviso {
  botones?: { texto: string; hacer: () => void }[]
  alTocar?: () => void
}

export function avisarEnWindows(
  titulo: string,
  texto: string,
  registrar: (t: string) => void,
  { botones = [], alTocar }: OpcionesDeAviso = {},
): void {
  if (process.env.IRIDIUM_DATOS !== undefined) {
    const g = globalThis as { avisosDeWindows?: { titulo: string; texto: string; botones?: string[] }[] }
    g.avisosDeWindows = [
      ...(g.avisosDeWindows ?? []),
      { titulo, texto, ...(botones.length ? { botones: botones.map((b) => b.texto) } : {}) },
    ]
    return
  }
  if (!Notification.isSupported()) {
    registrar(`Aviso: Windows no muestra avisos (${titulo})`)
    return
  }
  const n = new Notification({
    title: titulo,
    body: texto,
    actions: botones.map((b) => ({ type: 'button', text: b.texto })),
  })
  vivos.add(n)
  const soltar = () => vivos.delete(n)
  n.on('close', soltar)
  n.on('click', () => {
    soltar()
    alTocar?.()
  })
  n.on('action', (e) => {
    soltar()
    botones[e.actionIndex]?.hacer()
  })
  n.on('failed', (_, error) => {
    soltar()
    registrar(`Aviso: Windows no lo mostró (${titulo}): ${error}`)
  })
  n.show()
}
