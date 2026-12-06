// T-76: la vista previa de unos sitios de verdad, como la bajaría Iridium al pegar el enlace en una idea (la página, lo
// que se lee de ella y la imagen), sin abrir la app ni escribir nada. Con `npx jiti tools/probar-vista-previa.ts
// [direcciones…]`; sin direcciones, unas de muestra.
import { leerVistaPrevia } from '../src/main/core/vista-previa'
import { traerImagen, traerPagina } from '../src/main/infra/vista-previa'

const MUESTRA = [
  'https://github.com/tldraw/tldraw',
  'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  'https://es.wikipedia.org/wiki/Electr%C3%B3n',
  'https://www.reddit.com/r/programming/',
]

async function main() {
  const direcciones = process.argv.slice(2).length ? process.argv.slice(2) : MUESTRA
  for (const url of direcciones) {
    const desde = Date.now()
    try {
      const pagina = await traerPagina(url)
      const v = leerVistaPrevia(pagina.html, pagina.url)
      let imagen = 'sin imagen'
      if (v.imagen) {
        try {
          const i = await traerImagen(v.imagen)
          imagen = `${i.mime}, ${Math.round(i.bytes.length / 1024)} KB`
        } catch (e) {
          imagen = `la imagen no se bajó: ${(e as Error).message}`
        }
      }
      console.log(`\n${url} (${Date.now() - desde} ms)`)
      console.log(`  título: ${v.titulo ?? '—'}`)
      console.log(`  descripción: ${v.descripcion ?? '—'}`)
      console.log(`  imagen: ${v.imagen ?? '—'} (${imagen})`)
    } catch (e) {
      console.log(`\n${url}: sin vista previa (${(e as Error).message})`)
    }
  }
}

void main()
