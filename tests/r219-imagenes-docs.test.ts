// Las capturas de un documento se ven en Docs y en el chat (R-219), y por ahí no sale nada más del disco.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Documentos } from '../src/main/app/documentos'
import { ImagenesDeDocs } from '../src/main/infra/imagenes-docs'

let raiz: string
let alfa: string
beforeAll(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-r219-'))
  alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs/research/capturas'), { recursive: true })
  await writeFile(join(alfa, 'docs/research/capturas/un claro.png'), 'png')
  await writeFile(join(alfa, 'docs/research/motores.md'), '# M\n\n![Un claro](<capturas/un claro.png>)\n')
  await writeFile(join(alfa, 'docs/estado.md'), '# Estado\n')
  await writeFile(join(alfa, 'secreto.txt'), 'x')
  await writeFile(join(raiz, 'afuera.png'), 'x')
})
afterAll(() => rm(raiz, { recursive: true, force: true }))

const src = (html: string) => /<img src="([^"]+)"/.exec(html)?.[1]

describe('las imágenes de los documentos', () => {
  it('la dirección sale del documento y se sirve', async () => {
    const im = new ImagenesDeDocs()
    const d = await new Documentos((c) => im.de(c)).de(alfa)
    const url = src(d.html('![x](<capturas/un claro.png>)', 'docs/research/motores.md'))
    expect(url).toMatch(/^imagen-doc:\/\/[0-9a-f]{12}\/docs\/research\/capturas\/un%20claro\.png\?v=\d+$/)
    const r = await im.responder(url ?? '')
    expect([r.status, r.headers.get('content-type'), await r.text()]).toEqual([200, 'image/png', 'png'])
  })
  it('en el chat, desde la raíz del proyecto o con la ruta completa', async () => {
    const im = new ImagenesDeDocs()
    const d = await new Documentos((c) => im.de(c)).de(alfa)
    expect(src(d.html('![x](<docs/research/capturas/un claro.png>)', ''))).toBeTruthy()
    if (process.platform === 'win32') {
      const completa = join(alfa, 'docs/research/capturas/un claro.png').replace(/\\/g, '/')
      expect(src(d.html(`![x](<${completa}>)`, ''))).toBeTruthy()
    }
  })
  it('la que no está, lo que no es una imagen y lo de afuera, no', async () => {
    const im = new ImagenesDeDocs()
    const de = im.de(alfa)
    for (const r of ['docs/no.png', 'secreto.txt', '../afuera.png', join(raiz, 'afuera.png'), 'docs'])
      expect(de(r)).toBeNull()
    const id = /\/\/([^/]+)/.exec(de('docs/research/capturas/un claro.png') ?? '')?.[1]
    for (const u of [
      `imagen-doc://${id}/secreto.txt`,
      `imagen-doc://${id}/..%2Fafuera.png`,
      `imagen-doc://${id}/..%5Cafuera.png`,
      'imagen-doc://000000000000/docs/research/capturas/un%20claro.png',
      'nada',
    ])
      expect((await im.responder(u)).status).toBe(404)
  })
})
