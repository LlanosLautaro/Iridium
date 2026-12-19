// Mascotas (MS-I1, `modulos/mascotas/diseno-tecnico.md` › Pruebas): qué animación va en cada momento del turno, el
// repaso de lo que sobra, lo que se agrega al servir, la elegida rota en config.json y los dibujos de Iridium.
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ANIMACIONES,
  animacionDelPaso,
  animacionDelTurno,
  animacionDeReemplazo,
  direccionMascota,
  type MomentoTurno,
  mascotaParaMostrar,
} from '../src/compartido/mascotas'
import { REGLA_QUIETA, repasarMascota, servirMascota, temaParaMascota } from '../src/main/core/mascota'
import { ArchivoConfig } from '../src/main/infra/config'
import { dibujoPedido, dibujosDeIridium, listaMascotas, mascotasDeIridium } from '../src/main/infra/mascotas'

const TURNO: MomentoTurno = {
  trabajando: true,
  paso: null,
  delegando: false,
  esperando: false,
  fin: 'bien',
  recien: false,
  preguntaSinResponder: false,
}

describe('qué animación va (animacionDelTurno)', () => {
  it('cada paso de T-141 cae en la suya; uno que no está, Afuera', () => {
    expect(animacionDelPaso('Leyendo')).toBe('leyendo')
    expect(animacionDelPaso('Buscando en la web')).toBe('leyendo')
    expect(animacionDelPaso('Mirando Git')).toBe('leyendo')
    expect(animacionDelPaso('Editando código')).toBe('escribiendo')
    expect(animacionDelPaso('Anotando una pregunta')).toBe('escribiendo')
    expect(animacionDelPaso('Usando la consola')).toBe('consola')
    expect(animacionDelPaso('Armando la app')).toBe('consola')
    expect(animacionDelPaso('Corriendo las pruebas')).toBe('probando')
    expect(animacionDelPaso('Revisando los formatos')).toBe('probando')
    expect(animacionDelPaso('Delegando en un agente')).toBe('delegando')
    expect(animacionDelPaso('Guardando en Git')).toBe('festeja')
    expect(animacionDelPaso('En el navegador')).toBe('afuera')
    expect(animacionDelPaso('Usando la PC')).toBe('afuera')
    expect(animacionDelPaso('Un paso que todavía no existe')).toBe('afuera')
  })

  it('trabajando sin herramienta, esperando la PC o reintentando: Pensando', () => {
    expect(animacionDelTurno(TURNO)).toBe('pensando')
    expect(animacionDelTurno({ ...TURNO, paso: 'Leyendo', esperando: true })).toBe('pensando')
    expect(animacionDelTurno({ ...TURNO, paso: 'Leyendo' })).toBe('leyendo')
  })

  it('un subagente trabajando: Delegando, aunque el paso sea otro', () => {
    expect(animacionDelTurno({ ...TURNO, paso: 'Leyendo', delegando: true })).toBe('delegando')
  })

  it('al terminar: Festeja unos segundos si se vio, Te espera con una pregunta, si no Dormida', () => {
    const fin = { ...TURNO, trabajando: false }
    expect(animacionDelTurno({ ...fin, recien: true })).toBe('festeja')
    expect(animacionDelTurno(fin)).toBe('dormida')
    expect(animacionDelTurno({ ...fin, recien: true, preguntaSinResponder: true })).toBe('espera')
    expect(animacionDelTurno({ ...fin, preguntaSinResponder: true })).toBe('espera')
  })

  it('si falló o se detuvo, Dormida, sin festejar ni esperar', () => {
    const fin = { ...TURNO, trabajando: false, recien: true, preguntaSinResponder: true }
    expect(animacionDelTurno({ ...fin, fin: 'detenida' })).toBe('dormida')
    expect(animacionDelTurno({ ...fin, fin: 'error' })).toBe('dormida')
  })

  it('si falta una animación se ve Pensando, y si falta también Pensando, Dormida', () => {
    expect(animacionDeReemplazo(['delegando'])).toBe('pensando')
    expect(animacionDeReemplazo(['delegando', 'pensando'])).toBe('dormida')
  })
})

const LIMPIO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>Pancho</title>
<style>.estado{display:none}.estado:target{display:inline}</style>
${ANIMACIONES.map((a) => `<g class="estado" id="${a}"><circle cx="32" cy="32" r="20"/></g>`).join('\n')}
</svg>`

describe('el repaso de lo que sobra', () => {
  it('uno limpio pasa, con su nombre y sin faltantes', () => {
    const r = repasarMascota(LIMPIO)
    expect(r).toMatchObject({ legible: true, sobra: [], faltan: [], nombre: 'Pancho' })
  })

  it('el SVG malo de S-15: un programa, un enlace y una imagen de afuera, un estilo de afuera y una página', () => {
    const malo = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
<style>@import url("https://ejemplo.com/a.css"); .x { background: url(https://ejemplo.com/b.png) }</style>
<script>fetch('https://ejemplo.com')</script>
<rect onload="alert(1)" width="1" height="1"/>
<image href="https://ejemplo.com/c.png"/>
<a xlink:href="https://ejemplo.com"><text>hola</text></a>
<foreignObject><iframe src="https://ejemplo.com"/></foreignObject>
<use href="#bien"/>
<animate attributeName="x"/>
</svg>`
    const r = repasarMascota(malo)
    expect(r.legible).toBe(true)
    expect(r.sobra).toEqual(
      expect.arrayContaining([
        'un programa',
        'un enlace a una página de afuera',
        'una imagen de afuera',
        'un estilo de afuera',
        'una página dentro del dibujo',
        'una animación que no es CSS',
      ]),
    )
    expect(r.detalle).toContain('el elemento <script>')
    expect(r.detalle).toContain('el atributo onload de <rect>')
    // `#bien` es del mismo dibujo: no sobra.
    expect(r.detalle.join(' ')).not.toContain('#bien')
  })

  it('uno a medio escribir no se puede leer', () => {
    expect(repasarMascota('<svg xmlns="http://www.w3.org/2000/svg"><g class="estado" id="pens').legible).toBe(
      false,
    )
    expect(repasarMascota('no es un dibujo').legible).toBe(false)
  })

  it('uno sin dos animaciones dice cuáles faltan; sin title, no tiene nombre', () => {
    const sinDos = LIMPIO.replace(/<g class="estado" id="(delegando|afuera)">.*<\/g>\n/g, '').replace(
      '<title>Pancho</title>',
      '',
    )
    const r = repasarMascota(sinDos)
    expect(r.faltan).toEqual(['afuera', 'delegando'])
    expect(r.nombre).toBeNull()
  })

  it('un nombre largo se corta a 40 letras', () => {
    const r = repasarMascota(LIMPIO.replace('Pancho', 'Un nombre larguísimo para una mascota muy querida'))
    expect(r.nombre?.length).toBe(40)
    expect(r.nombre?.endsWith('…')).toBe(true)
  })

  it('más de 256 KB es demasiado grande', () => {
    const grande = LIMPIO.replace('</svg>', `<desc>${'x'.repeat(260 * 1024)}</desc></svg>`)
    expect(repasarMascota(grande).sobra).toEqual(['un dibujo demasiado grande'])
  })

  // Calidad del frente: casos raros de cómo puede llegar el archivo de la IA.
  it('miles de grupos uno dentro de otro no rompen el repaso: no se muestra y dice por qué', () => {
    const hondo = LIMPIO.replace('</svg>', `${'<g>'.repeat(20_000)}${'</g>'.repeat(20_000)}</svg>`)
    const r = repasarMascota(hondo)
    expect(r.legible).toBe(true)
    expect(r.sobra).toEqual(['un dibujo con demasiados niveles'])
    expect(r.nombre).toBe('Pancho')
    // Unos pocos niveles de más, como los de un dibujo de verdad, pasan.
    expect(
      repasarMascota(LIMPIO.replace('</svg>', `${'<g>'.repeat(20)}${'</g>'.repeat(20)}</svg>`)).sobra,
    ).toEqual([])
  })

  it('con la marca de UTF-8, la declaración XML o renglones de Windows se lee igual', () => {
    for (const v of [
      `\uFEFF${LIMPIO}`,
      `<?xml version="1.0" encoding="UTF-8"?>\n${LIMPIO}`,
      LIMPIO.replace(/\n/g, '\r\n'),
    ])
      expect(repasarMascota(v)).toMatchObject({ legible: true, sobra: [], nombre: 'Pancho' })
  })

  it('un programa en otro espacio de nombres sobra igual; una entidad de un archivo de afuera no se lee', () => {
    const otro = LIMPIO.replace(
      '</svg>',
      '<h:script xmlns:h="http://www.w3.org/1999/xhtml">x()</h:script></svg>',
    )
    expect(repasarMascota(otro).sobra).toEqual(['un programa'])
    const ext = `<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///C:/Windows/win.ini">]>${LIMPIO.replace('Pancho', '&x;')}`
    expect(repasarMascota(ext).legible).toBe(false)
  })
})

describe('servir una mascota', () => {
  it('agrega los colores del tema antes del cierre y no toca el resto', () => {
    const servida = servirMascota(LIMPIO, ':root{--bien:#00ff00}', false)
    expect(servida.startsWith(LIMPIO.slice(0, LIMPIO.lastIndexOf('</svg>')))).toBe(true)
    expect(servida).toMatch(/<style><!\[CDATA\[:root\{--bien:#00ff00\}\]\]><\/style><\/svg>$/)
    expect(servida).not.toContain(REGLA_QUIETA)
  })

  it('con menos movimiento suma la regla quieta, y sigue siendo un dibujo que se lee', () => {
    const servida = servirMascota(LIMPIO, ':root{--x:a<b&c}', true)
    expect(servida).toContain(REGLA_QUIETA)
    expect(repasarMascota(servida).legible).toBe(true)
  })

  it('los colores: el acento elegido, y el tema propio si está prendido (con su acento, si lo elige)', () => {
    expect(temaParaMascota(':root{--a:1}', 'verde', null)).toBe(
      ':root{--a:1}:root{--acento:var(--acento-verde)}',
    )
    expect(
      temaParaMascota(':root{--a:1}', 'verde', { css: ':root{--fondo:#111}', cambiaAcento: false }),
    ).toBe(':root{--a:1}:root{--acento:var(--acento-verde)}:root{--fondo:#111}')
    expect(temaParaMascota(':root{--a:1}', 'verde', { css: ':root{--acento:red}', cambiaAcento: true })).toBe(
      ':root{--a:1}:root{--acento:red}',
    )
  })

  it('la dirección lleva la huella, quieta y la animación al final', () => {
    const d = direccionMascota(
      { de: 'iridium', id: 'brote' },
      { animacion: 'leyendo', huella: 'cian', quieta: true },
    )
    expect(d).toBe('mascota://iridium/brote.svg?t=cian&quieta=1#leyendo')
  })

  it('el protocolo sirve solo las de Iridium, por id exacto', async () => {
    const dibujos = new Map([['brote', LIMPIO]])
    expect(await dibujoPedido('mascota://iridium/brote.svg?t=x#leyendo', null, dibujos)).toBe(LIMPIO)
    expect(await dibujoPedido('mascota://iridium/otra.svg', null, dibujos)).toBeNull()
    expect(await dibujoPedido('mascota://iridium/..%2F..%2Fsecreto.svg', null, dibujos)).toBeNull()
    expect(await dibujoPedido('mascota://propia/brote.svg', null, dibujos)).toBeNull()
    expect(await dibujoPedido('no es una dirección', null, dibujos)).toBeNull()
  })
})

describe('los dibujos de Iridium (docs/diseno/pantallas/mascota-*.svg)', () => {
  const dibujos = dibujosDeIridium()

  it('están las cuatro y la de ejemplo de las maquetas queda afuera', () => {
    expect([...dibujos.keys()].sort()).toEqual(['brote', 'chispa', 'nube', 'tecla'])
  })

  for (const [id, svg] of dibujos)
    it(`${id}: pasa el repaso, tiene las diez y su nombre`, () => {
      const r = repasarMascota(svg)
      expect(r.legible, `${id} no se puede leer`).toBe(true)
      expect(r.detalle, `${id} trae algo que no es dibujo`).toEqual([])
      expect(r.faltan, `a ${id} le faltan animaciones`).toEqual([])
      expect(r.nombre, `${id} no tiene <title>`).not.toBeNull()
    })

  it('Ajustes las ofrece por nombre; un dibujo que no pasa el repaso no entra', async () => {
    expect((await listaMascotas()).iridium.map((m) => m.nombre)).toEqual(['Brote', 'Chispa', 'Nube', 'Tecla'])
    const conUnoMalo = new Map([...dibujos, ['mala', LIMPIO.replace('</svg>', '<script>x</script></svg>')]])
    expect(mascotasDeIridium(conUnoMalo).map((m) => m.id)).not.toContain('mala')
  })

  it('la elegida se muestra solo si está en la lista', async () => {
    const lista = await listaMascotas()
    expect(mascotaParaMostrar({ de: 'iridium', id: 'nube' }, lista)?.nombre).toBe('Nube')
    expect(mascotaParaMostrar({ de: 'iridium', id: 'borrada' }, lista)).toBeNull()
    expect(mascotaParaMostrar({ de: 'propia', id: 'Mascota 1' }, lista)).toBeNull()
    expect(mascotaParaMostrar(null, lista)).toBeNull()
  })
})

describe('config.json: la mascota', () => {
  const leerCon = async (mascota: unknown) => {
    const carpeta = await mkdtemp(join(tmpdir(), 'iridium-mascota-'))
    const archivo = join(carpeta, 'config.json')
    await writeFile(archivo, JSON.stringify({ version: 1, mascota }))
    return (await new ArchivoConfig(archivo).leer()).mascota
  }

  it('sin el campo, Ninguna', async () => {
    expect(await leerCon(undefined)).toBeNull()
  })

  it('una elegida se lee como estaba', async () => {
    expect(await leerCon({ de: 'iridium', id: 'brote' })).toEqual({ de: 'iridium', id: 'brote' })
    expect(await leerCon({ de: 'propia', id: 'Mascota 2' })).toEqual({ de: 'propia', id: 'Mascota 2' })
  })

  it('rota, vuelve a Ninguna y lo demás sigue', async () => {
    expect(await leerCon({ de: 'otra', id: 'x' })).toBeNull()
    expect(await leerCon({ de: 'propia', id: '..\\..\\Windows' })).toBeNull()
    expect(await leerCon('brote')).toBeNull()
  })
})
