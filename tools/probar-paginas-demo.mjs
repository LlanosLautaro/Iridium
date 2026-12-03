// Frente Demo, la investigación: prueba en Edge (sin ventana) la página que dejó cada IA en tools/probar-demo.ts:
// agrega «Leche», la tacha, recarga y mira que siga; guarda una captura en tools/salida/demo/<ia>-pagina.png.
// Uso: node tools/probar-paginas-demo.mjs (después de las dos corridas)

import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const navegador = await chromium.launch({ channel: 'msedge' })
for (const ia of ['claude', 'codex']) {
  const ctx = await navegador.newContext()
  const p = await ctx.newPage()
  const errores = []
  p.on('pageerror', (e) => errores.push(String(e)))
  await p.goto(pathToFileURL(resolve(`tools/salida/demo/${ia}/paso-4/index.html`)).href)
  const campo = p.locator('input[type=text], input:not([type])').first()
  await campo.fill('Leche')
  await campo.press('Enter')
  await p.waitForTimeout(200)
  const visto = await p.getByText('Leche', { exact: true }).count()
  // Tachar: un checkbox si hay, si no un clic en el texto.
  const casilla = p.locator('input[type=checkbox]').first()
  if (await casilla.count()) await casilla.check()
  else await p.getByText('Leche', { exact: true }).first().click()
  await p.waitForTimeout(200)
  const tachado = await p.evaluate(() => {
    const el = [...document.querySelectorAll('*')].find(
      (e) => e.childElementCount === 0 && e.textContent.trim() === 'Leche',
    )
    let n = el
    while (n) {
      const s = getComputedStyle(n)
      if (s.textDecorationLine.includes('line-through')) return true
      n = n.parentElement
    }
    return false
  })
  await p.reload()
  await p.waitForTimeout(200)
  const sigue = await p.getByText('Leche', { exact: true }).count()
  await p.screenshot({ path: `tools/salida/demo/${ia}-pagina.png` })
  console.log(ia, JSON.stringify({ visto, tachado, sigueAlRecargar: sigue, errores }))
}
await navegador.close()
