// Arma el comando `iridium-repaso` (T-182, D-304) en un solo archivo que corre con Node, sin Iridium: el repaso de
// privacidad para el script de publicar de cada app (`src/main/herramientas/iridium-repaso.ts`). Lo usan
// `tools/armar-tienda.mjs` (a `out/tienda/`) y las pruebas.
import { join } from 'node:path'
import { build } from 'esbuild'

/** `iridium-repaso` en un archivo que corre con Node solo (lleva adentro `@electron/asar`). Lo usan también las pruebas. */
export async function armarRepaso(destino) {
  await build({
    entryPoints: [join(import.meta.dirname, '..', 'src', 'main', 'herramientas', 'iridium-repaso.ts')],
    outfile: destino,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    define: { __IRIDIUM_REPASO_COMANDO__: 'true' },
    // Lo de CommonJS que lleva adentro pide `require`: en un .mjs se arma con el de Node.
    banner: {
      js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
    },
    // Solo se pide dentro de Electron; con Node no se usa.
    external: ['original-fs'],
    legalComments: 'none',
    logLevel: 'warning',
  })
}
