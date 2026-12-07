// El 7-Zip que trae electron-builder (7-Zip 24.09, `7za.exe`): con él Iridium abre un instalador para el repaso de
// privacidad de la Tienda (T-182, D-295). electron-builder lo baja a su caché la primera vez que arma; acá se pide
// por su misma función, así el armado no depende de una ruta escrita a mano. Lo usan `tools/armar-tienda.mjs` y las
// pruebas de `tests/tienda/`.
import { createRequire } from 'node:module'

/** La ruta de `7za.exe` (lo baja electron-builder si su caché no lo tiene). */
export async function rutaDe7za() {
  const requerir = createRequire(createRequire(import.meta.url).resolve('electron-builder'))
  const { getPath7za } = requerir('app-builder-lib/out/toolsets/7zip.js')
  return getPath7za()
}
