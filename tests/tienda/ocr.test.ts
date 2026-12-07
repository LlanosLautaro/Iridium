// T-182 — El texto de las capturas (D-295): el OCR de Windows lee una captura armada acá (un texto grande sobre fondo
// blanco, dibujado con Windows PowerShell) y lo que encuentra el repaso solo avisa. Lo que devuelve el script se revisa
// antes de usarlo; una imagen que no se puede leer se dice aparte.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { reglasDeRepaso } from '../../src/main/core/repaso'
import { leerCapturas, leerSalidaDelOcr, repasarCapturas, rutaDelOcr } from '../../src/main/infra/ocr'

const enWindows = process.platform === 'win32'
const SCRIPT = join('recursos', 'tienda', 'ocr.ps1')
let base = ''

/** Una captura de 1200 × 300 con `texto` en negro, como la de una app. */
function captura(ruta: string, texto: string) {
  const dibujo = [
    'Add-Type -AssemblyName System.Drawing',
    '$b = New-Object System.Drawing.Bitmap 1200, 300',
    '$g = [System.Drawing.Graphics]::FromImage($b)',
    '$g.Clear([System.Drawing.Color]::White)',
    '$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias',
    "$f = New-Object System.Drawing.Font 'Segoe UI', 40",
    `$g.DrawString($env:TEXTO, $f, [System.Drawing.Brushes]::Black, 30, 100)`,
    `$b.Save($env:RUTA, [System.Drawing.Imaging.ImageFormat]::Png)`,
  ].join('; ')
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', dibujo], {
    env: { ...process.env, TEXTO: texto, RUTA: ruta },
    stdio: 'ignore',
  })
}

beforeAll(() => {
  if (!enWindows) return
  base = mkdtempSync(join(tmpdir(), 'iridium-prueba-ocr-'))
  captura(join(base, 'captura-1.png'), 'Proyecto Alfa Studio abierto')
  captura(join(base, 'captura-2.png'), 'Hola mundo')
}, 60_000)

afterAll(() => {
  if (base) rmSync(base, { recursive: true, force: true })
})

describe('lo que devuelve el script', () => {
  it('toma el texto de cada captura y separa las que no se leyeron', () => {
    const salida = JSON.stringify({
      idioma: 'es-AR',
      capturas: [
        { imagen: 'a.png', texto: 'Hola' },
        { imagen: 'b.png', error: 'No se pudo abrir' },
      ],
    })
    expect(leerSalidaDelOcr(`${String.fromCharCode(0xfeff)}${salida}\r\n`)).toEqual([
      { imagen: 'a.png', texto: 'Hola' },
      { imagen: 'b.png', error: 'No se pudo abrir' },
    ])
  })

  it('no confía en lo que no tiene la forma esperada', () => {
    expect(leerSalidaDelOcr('')).toBeNull()
    expect(leerSalidaDelOcr('Sin motor de OCR')).toBeNull()
    expect(leerSalidaDelOcr('{"capturas":"x"}')).toBeNull()
    expect(leerSalidaDelOcr('{"capturas":[1,{"texto":"sin imagen"},{"imagen":"c.png","texto":3}]}')).toEqual([
      { imagen: 'c.png', error: '' },
    ])
  })

  it('busca el script en los recursos de la app armada y en recursos/tienda sin armar', () => {
    expect(rutaDelOcr({ armada: true, recursos: 'R', app: 'A' })).toBe(join('R', 'tienda', 'ocr.ps1'))
    expect(rutaDelOcr({ armada: false, recursos: 'R', app: 'A' })).toBe(
      join('A', 'recursos', 'tienda', 'ocr.ps1'),
    )
  })
})

describe.runIf(enWindows)('el OCR de Windows', () => {
  it('lee el texto de las capturas en una sola llamada', async () => {
    const r = await leerCapturas([join(base, 'captura-1.png'), join(base, 'captura-2.png')], SCRIPT)
    expect(r.disponible).toBe(true)
    if (!r.disponible) return
    expect(r.textos).toHaveLength(2)
    expect(r.textos[0]?.texto).toMatch(/Alfa Studio/)
    expect(r.textos[1]?.texto).toMatch(/Hola mundo/)
    expect(r.sinLeer).toEqual([])
  }, 60_000)

  it('lo que encuentra en una captura solo avisa, con el nombre de la captura y sin su ruta', async () => {
    const r = await repasarCapturas({
      imagenes: [join(base, 'captura-1.png'), join(base, 'captura-2.png')],
      script: SCRIPT,
      reglas: reglasDeRepaso({ proyectos: ['Alfa Studio'] }),
      nombre: (imagen) => basename(imagen),
    })
    expect(r).toEqual({
      hallazgos: [{ tipo: 'proyecto', archivo: 'captura-1.png', veces: 1, frena: false }],
      ocr: true,
    })
  }, 60_000)

  it('una imagen que no se puede leer se dice aparte y las demás se leen', async () => {
    const rota = join(base, 'rota.png')
    writeFileSync(rota, 'no es una imagen')
    const r = await leerCapturas([rota, join(base, 'captura-2.png')], SCRIPT)
    expect(r.disponible && r.sinLeer).toEqual([rota])
    expect(r.disponible && r.textos.map((t) => basename(t.imagen))).toEqual(['captura-2.png'])
  }, 60_000)

  it('sin el script, dice que no pudo leer las capturas y no falla', async () => {
    const r = await repasarCapturas({
      imagenes: [join(base, 'captura-1.png')],
      script: join(base, 'no-esta.ps1'),
      reglas: reglasDeRepaso({ proyectos: ['Alfa Studio'] }),
      nombre: basename,
    })
    expect(r).toEqual({ hallazgos: [], ocr: false, motivo: 'Esta PC no pudo leer el texto de las capturas' })
  }, 60_000)
})
