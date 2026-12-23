// La página de la app dentro del teléfono emulado, para manejarla con Playwright como cualquier otra. El Android del
// emulador deja mirar adentro de las apps; el APK es el mismo que se instala en un celular.
import { _android, type AndroidDevice, type Page } from '@playwright/test'
import { PAQUETE, PUERTO_ADB, SERIE } from '../../tools/telefono.ts'

export async function conectar(): Promise<{ telefono: AndroidDevice; pagina: Page }> {
  const telefono = (await _android.devices({ port: PUERTO_ADB, omitDriverInstall: true })).find(
    (t) => t.serial() === SERIE,
  )
  if (!telefono) throw new Error('El teléfono emulado no está prendido: tools/telefono.ts prender')
  telefono.setDefaultTimeout(30_000)
  const pagina = await (await telefono.webView({ pkg: PAQUETE })).page()
  pagina.setDefaultTimeout(15_000)
  return { telefono, pagina }
}
