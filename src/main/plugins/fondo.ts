// La parte de fondo de un plugin en Electron (frente Plugins, PG-I4, D-373; `modulos/plugins/diseno-tecnico.md` › La
// parte de fondo con Node › 2). Un `utilityProcess` de Electron (no el Node de la PC, que puede no estar, ni
// `ELECTRON_RUN_AS_NODE`, que el fusible apaga) que corre el arranque de fondo de Iridium (`fondo-arranque.ts`), en la
// carpeta del proyecto, con el entorno de la PC sin las variables internas de Iridium. Lo que imprime va al registro
// (las últimas 200 líneas, para cuando se cae). Cortarlo es cortar su árbol: en Windows, `taskkill /T /F`, para que no
// queden sueltos los programas que lanzó. Lo único de `main/plugins/` que abre procesos de Node.
import { spawn, spawnSync } from 'node:child_process'
import { utilityProcess } from 'electron'
import { LINEAS_FONDO } from '../../compartido/plugins'
import type { AbrirFondo, Fondo } from './anfitrion'

/** El entorno de la PC sin lo de Iridium y Electron (D-373 › 2), con su plugin y su proyecto. */
export function entornoDeFondo(
  base: NodeJS.ProcessEnv,
  carpeta: string,
  proyecto: string,
): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [k, v] of Object.entries(base)) {
    if (v === undefined) continue
    const K = k.toUpperCase()
    if (K.startsWith('ELECTRON_') || K.startsWith('IRIDIUM_') || K.startsWith('CLAUDE_CODE_')) continue
    if (K === 'CLAUDE_CONFIG_DIR' || K === 'NODE_OPTIONS') continue
    env[k] = v
  }
  env.IRIDIUM_PLUGIN = carpeta
  env.IRIDIUM_PROYECTO = proyecto
  return env
}

/**
 * Corta un proceso con todo lo que lanzó (sus hijos y los hijos de ellos). `esperar`: al cerrar Iridium, que termine
 * antes de seguir. `despues` corre cuando `taskkill` terminó: cortar el proceso antes deja sueltos a sus nietos (Windows
 * ya no los encuentra desde él; lo vio el evaluador de PG-I4 con un `cmd /c ping`).
 */
export function cortarArbol(pid: number, esperar: boolean, despues: () => void = () => {}): void {
  if (process.platform !== 'win32') {
    try {
      process.kill(-pid, 'SIGKILL')
    } catch {
      // Sin grupo propio: solo él.
    }
    try {
      process.kill(pid, 'SIGKILL')
    } catch {
      // Ya no estaba.
    }
    despues()
    return
  }
  const args = ['/PID', String(pid), '/T', '/F']
  if (esperar) {
    spawnSync('taskkill', args, { windowsHide: true, stdio: 'ignore', timeout: 5000 })
    despues()
    return
  }
  let hecho = false
  const una = () => {
    if (hecho) return
    hecho = true
    despues()
  }
  const t = spawn('taskkill', args, { windowsHide: true, stdio: 'ignore' })
  t.on('error', una)
  t.on('exit', una)
}

/** Abre las partes de fondo con Electron. `arranque` es `out/main/fondo-arranque.js`. */
export function abrirFondoElectron(arranque: string, registrar?: (t: string) => void): AbrirFondo {
  return (p, desde) => {
    const nombre = p.nombre ?? p.carpeta
    const hijo = utilityProcess.fork(arranque, [], {
      cwd: p.ruta,
      serviceName: `Iridium · ${nombre}`,
      stdio: 'pipe',
      env: entornoDeFondo(process.env, p.carpeta, p.ruta),
    })
    const lineas: string[] = []
    let resto = ''
    const leer = (trozo: Buffer) => {
      const texto = resto + trozo.toString('utf8')
      const partes = texto.split(/\r?\n/)
      resto = partes.pop() ?? ''
      for (const l of partes) {
        lineas.push(l)
        registrar?.(`Plugins: ${p.carpeta} (fondo) › ${l.slice(0, 1000)}`)
      }
      if (lineas.length > LINEAS_FONDO) lineas.splice(0, lineas.length - LINEAS_FONDO)
    }
    hijo.stdout?.on('data', leer)
    hijo.stderr?.on('data', leer)
    // Lo que se manda antes de que arranque espera (el `iniciar`).
    const cola: unknown[] = []
    let vivo = false
    let terminado = false
    hijo.once('spawn', () => {
      vivo = true
      for (const m of cola.splice(0)) hijo.postMessage(m)
    })
    let cortando = false
    hijo.on('message', (m: unknown) => {
      // Terminó su `apagar`: se corta ya con su árbol (si saliera solo, lo que lanzó quedaría suelto).
      if (cortando) {
        if ((m as { tipo?: unknown } | null)?.tipo === 'apagado') matar(false)
        return
      }
      desde.mensaje(m)
    })
    hijo.once('exit', (codigo) => {
      terminado = true
      if (resto) lineas.push(resto)
      desde.salio(codigo, lineas.join('\n'))
    })
    const matar = (esperar: boolean) => {
      if (terminado) return
      const pid = hijo.pid
      // Primero el árbol entero; recién después (si quedó) el proceso.
      if (pid) cortarArbol(pid, esperar, () => hijo.kill())
      else hijo.kill()
    }
    const fondo: Fondo = {
      enviar(m) {
        if (terminado) return
        if (vivo) hijo.postMessage(m)
        else cola.push(m)
      },
      cortar(graciaMs) {
        if (terminado) return
        if (graciaMs <= 0 || !vivo) return matar(graciaMs <= 0)
        cortando = true
        hijo.postMessage({ tipo: 'apagar' })
        const reloj = setTimeout(() => matar(false), graciaMs)
        hijo.once('exit', () => clearTimeout(reloj))
      },
    }
    return fondo
  }
}
