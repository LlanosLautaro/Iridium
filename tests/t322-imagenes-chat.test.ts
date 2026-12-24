// Lo que nombra la IA en el chat se ve debajo del renglón (T-322): una imagen o una maqueta del proyecto, y nada de afuera.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { htmlParaCelular, textoPlano } from '../src/main/app/celular'
import { maquetaParaDibujar } from '../src/main/app/diseno'
import { Documentos } from '../src/main/app/documentos'
import { rutasQueSeMiran, TOPE_EN_EL_CHAT } from '../src/main/core/citado'
import { estaDentro } from '../src/main/infra/diseno/protocolo'
import { ImagenesDeDocs } from '../src/main/infra/imagenes-docs'

let raiz: string
let alfa: string
beforeAll(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t322-'))
  alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs/capturas'), { recursive: true })
  await mkdir(join(alfa, 'docs/diseno/pantallas'), { recursive: true })
  await writeFile(join(alfa, 'docs/estado.md'), '# Estado\n')
  await writeFile(join(alfa, 'docs/pagina.html'), '<p>No es una maqueta</p>')
  await writeFile(join(alfa, 'docs/diseno/pantallas/Inicio.html'), '<h1>Inicio</h1>')
  await writeFile(join(alfa, 'docs/diseno/pantallas/rota.html'), '<link rel="stylesheet" href="no.css">')
  for (let i = 0; i < 12; i++) await writeFile(join(alfa, `docs/capturas/c${i}.png`), 'png')
  await writeFile(join(alfa, 'docs/capturas/un claro.png'), 'png')
  await writeFile(join(raiz, 'afuera.png'), 'x')
})
afterAll(() => rm(raiz, { recursive: true, force: true }))

const armar = async () => {
  const im = new ImagenesDeDocs({
    viva: (_, archivo) => `maqueta://abc/${archivo}`,
    dibujar: async (_, archivo) => (archivo === 'pantallas/Inicio.html' ? Buffer.from('jpg') : null),
  })
  const docs = new Documentos(
    (c) => im.de(c),
    (c) => im.mirar(c),
  )
  return { im, d: await docs.de(alfa) }
}
const rutas = (html: string) => [...html.matchAll(/data-ruta="([^"]+)"/g)].map((m) => m[1])

describe('las rutas que se miran', () => {
  it('en código vale entera; en el texto, con su carpeta; una dirección de internet no', () => {
    expect(rutasQueSeMiran('docs/un claro.png', true)).toEqual(['docs/un claro.png'])
    expect(rutasQueSeMiran('D:\\Alfa\\docs\\a.png', true)).toEqual(['D:/Alfa/docs/a.png'])
    for (const no of ['https://ejemplo.org/a.png', 'docs/estado.md', '*.png', 'src/a.ts'])
      expect(rutasQueSeMiran(no, true)).toEqual([])
    expect(rutasQueSeMiran('Mira docs/a.png, ./docs/b.jpg y c.png.', false)).toEqual([
      'docs/a.png',
      'docs/b.jpg',
    ])
    expect(rutasQueSeMiran('https://ejemplo.org/x/a.png y docs/a.pngs', false)).toEqual([])
  })
})

describe('en el chat de la PC', () => {
  it('va debajo del renglón que la nombra, una vez, también sin docs/ o con la ruta completa', async () => {
    const { d } = await armar()
    const html = d.htmlDelChat(
      `- La primera: \`docs/capturas/c1.png\`\n- La segunda: \`capturas/c2.png\`\n- Otra vez docs/capturas/c1.png\n\nY \`docs/capturas/un claro.png\` y \`${join(alfa, 'docs/capturas/c3.png')}\`.`,
    )
    expect(rutas(html)).toEqual([
      'docs/capturas/c1.png',
      'docs/capturas/c2.png',
      'docs/capturas/un claro.png',
      'docs/capturas/c3.png',
    ])
    expect(html).toMatch(
      /<code>docs\/capturas\/c1\.png<\/code><span class="mirar-chat"><img [^>]+><\/span><\/li>/,
    )
  })
  it('una maqueta va dibujada y se abre viva; un HTML cualquiera, no', async () => {
    const { im, d } = await armar()
    const html = d.htmlDelChat('Quedó `diseno/pantallas/Inicio.html` y `docs/pagina.html`.')
    expect(rutas(html)).toEqual(['docs/diseno/pantallas/Inicio.html'])
    expect(html).toContain('data-maqueta="maqueta://abc/pantallas/Inicio.html"')
    const src = /src="([^"]+)"/.exec(html)?.[1] ?? ''
    const r = await im.responder(src)
    expect([r.status, r.headers.get('content-type'), await r.text()]).toEqual([200, 'image/jpeg', 'jpg'])
    expect((await im.responder(src.replace('Inicio', 'rota'))).status).toBe(404)
  })
  it('lo que no está o es de afuera queda como su ruta, y en Docs no cambia nada', async () => {
    const { d } = await armar()
    const texto = 'Mira `docs/no.png`, `../afuera.png` y `docs/diseno/pantallas/no.html`.'
    expect(d.htmlDelChat(texto)).toBe(d.html(texto, ''))
    expect(rutas(d.html('Mira `docs/capturas/c1.png`.', ''))).toEqual([])
  })
  it('una ruta de otra PC de la red no se busca', async () => {
    const { im } = await armar()
    expect(estaDentro(alfa, '\\\\equipo\\carpeta\\a.png')).toBe(false)
    expect(im.mirar(alfa)('//equipo/carpeta/a.png')).toBeNull()
  })
  it('no repite la que el mensaje ya muestra, y hay un tope', async () => {
    const { d } = await armar()
    expect(rutas(d.htmlDelChat('![x](docs/capturas/c1.png)\n\nEs `docs/capturas/c1.png`.'))).toHaveLength(1)
    const muchas = Array.from({ length: 12 }, (_, i) => `- \`docs/capturas/c${i}.png\``).join('\n')
    expect(rutas(d.htmlDelChat(muchas))).toHaveLength(TOPE_EN_EL_CHAT)
  })
})

it('para dibujar una maqueta alcanza con que esté: sin índice, y sin mirar las mayúsculas', async () => {
  expect(await maquetaParaDibujar(alfa, 'pantallas/inicio.html')).toMatchObject({
    archivo: 'pantallas/Inicio.html',
  })
  expect(await maquetaParaDibujar(alfa, 'pantallas/rota.html')).toBeNull()
  expect(await maquetaParaDibujar(alfa, 'pantallas/no.html')).toBeNull()
})

it('al celular va el lugar de cada una, sin la dirección de la ventana', async () => {
  const { d } = await armar()
  const enPc = d.htmlDelChat('La `docs/capturas/c1.png`.\n\n![x](docs/capturas/c2.png)')
  const html = htmlParaCelular(enPc)
  expect(html).not.toContain('<img')
  expect(html).not.toContain('imagen-doc')
  expect(html).toMatch(
    /<span class="mirar-chat"><span data-ver="docs\/capturas\/c1\.png" data-v="\d+"><\/span><\/span>/,
  )
  expect(html).toMatch(
    /<span data-ver="docs\/capturas\/c2\.png" data-v="\d+">Imagen: docs\/capturas\/c2\.png<\/span>/,
  )
  expect(textoPlano(enPc)).toBe('La docs/capturas/c1.png.')
})
