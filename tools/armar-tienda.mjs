// Arma en `out/tienda/` lo que la Tienda necesita en la app armada (T-182, D-295): el `7za.exe` de electron-builder con
// su licencia (LGPL; va como programa aparte) para abrir un instalador sin instalarlo, y el script del OCR de Windows
// para leer las capturas, y el comando `iridium-repaso` (D-304) en un solo archivo, para que el script de publicar de
// cada app lo corra con su Node (`src/main/herramientas/iridium-repaso.ts`). Lo corre `pnpm build` (y `pnpm dist`, `pnpm e2e`); electron-builder lleva `out/tienda` a los
// recursos de la app.
import { copyFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { armarRepaso } from './armar-repaso.mjs'
import { rutaDe7za } from './siete-zip.mjs'

const salida = join('out', 'tienda')
await rm(salida, { recursive: true, force: true })
await mkdir(salida, { recursive: true })
const sieteZip = await rutaDe7za()
await copyFile(sieteZip, join(salida, '7za.exe'))
await copyFile(join(dirname(dirname(sieteZip)), 'LICENSE.txt'), join(salida, '7za-licencia.txt'))
await copyFile(join('recursos', 'tienda', 'ocr.ps1'), join(salida, 'ocr.ps1'))
await armarRepaso(join(salida, 'iridium-repaso.mjs'))
console.log('Tienda: el 7-Zip, el OCR de las capturas y el comando iridium-repaso.')
