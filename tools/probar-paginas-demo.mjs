// Frente Demo: abre en Edge (sin ventana) la página que dejó cada corrida de tools/probar-demo.ts (la de
// `tools/salida/demo/<ia>-<nombre>/paso-6/index.html`), anota los errores de JavaScript y guarda una captura de la
// página entera en `tools/salida/demo/<ia>-<nombre>/pagina.png`. Las casillas de cada prueba se miran en la captura:
// con una idea libre cada página es distinta. (La de D-258, que agregaba y tachaba «Leche», está en el historial.)
// Uso: node tools/probar-paginas-demo.mjs (después de las corridas)

import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { alTerminar, chromium, conTope, enPaso } from './abiertas.ts'

const base = resolve('tools/salida/demo')
conTope(3)
const terminar = alTerminar()
try {
  enPaso('abrir Edge')
  const navegador = await chromium.launch({ channel: 'msedge' })
  for (const corrida of readdirSync(base)) {
    const pagina = join(base, corrida, 'paso-6', 'index.html')
    if (!existsSync(pagina)) continue
    enPaso(corrida)
    const ctx = await navegador.newContext({ viewport: { width: 1100, height: 800 } })
    const p = await ctx.newPage()
    const errores = []
    p.on('pageerror', (e) => errores.push(String(e)))
    p.on('console', (m) => m.type() === 'error' && errores.push(m.text()))
    await p.goto(pathToFileURL(pagina).href)
    await p.waitForTimeout(500)
    await p.screenshot({ path: join(base, corrida, 'pagina.png'), fullPage: true })
    console.log(corrida, errores.length ? `errores: ${errores.join(' | ')}` : 'sin errores')
    await ctx.close()
  }
} finally {
  await terminar()
}
