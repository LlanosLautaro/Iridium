// Iridium (o cualquier app Electron) y el navegador, para los guiones y las pruebas (T-432): `electron.launch` y
// `chromium.launch` como los de Playwright, que anotan lo que abren apenas se lanza, antes de esperar nada de él.
// `cerrarAbiertas` cierra todo lo anotado; va en el `finally` del guion o en el `afterEach` de la prueba, antes de
// borrar las carpetas. `tests/t432-guiones-terminan.test.ts` controla que nadie abra una app por otro lado.
import {
  type Browser,
  type ElectronApplication,
  chromium as elChromium,
  _electron as elElectron,
} from '@playwright/test'
import { type Abierta, abrirAnotada, cortarArbol, terminoProceso } from './guion.ts'

export { alTerminar, cerrarAbiertas, conTope, enPaso } from './guion.ts'

function deApp(app: ElectronApplication): Abierta {
  // En Windows, Playwright la lanza con una consola en el medio: `process()` es esa consola, y cortarla sola deja la
  // app viva. Por eso se corta con todo lo que abrió.
  const proceso = app.process()
  return {
    termino: () => terminoProceso(proceso),
    cerrar: async () => {
      // Con una IA o un script en marcha, Iridium pregunta antes de cerrarse: se cierra igual.
      void app
        .windows()[0]
        ?.evaluate(() =>
          (window as unknown as { iridium?: { cerrarIgual?(): Promise<void> } }).iridium?.cerrarIgual?.(),
        )
        .catch(() => {})
      await app.close()
    },
    cortar: () => cortarArbol(proceso.pid),
  }
}

function deNavegador(navegador: Browser): Abierta {
  // Playwright no dice cuál es su proceso; el navegador, sí.
  let pid: number | undefined
  void navegador
    .newBrowserCDPSession()
    .then((s) => s.send('SystemInfo.getProcessInfo'))
    .then((r) => {
      pid = r.processInfo.find((p) => p.type === 'browser')?.id
    })
    .catch(() => {})
  return {
    termino: () => !navegador.isConnected(),
    cerrar: () => navegador.close(),
    cortar: () => cortarArbol(pid),
  }
}

export const electron = {
  launch: (opciones?: Parameters<typeof elElectron.launch>[0]): Promise<ElectronApplication> =>
    abrirAnotada(() => elElectron.launch(opciones), deApp),
}

export const chromium = {
  launch: (opciones?: Parameters<typeof elChromium.launch>[0]): Promise<Browser> =>
    abrirAnotada(() => elChromium.launch(opciones), deNavegador),
}
