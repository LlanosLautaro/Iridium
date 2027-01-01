// T-250 (frente Preguntas): lo citado a la vista llega al celular. La PC le manda, con cada pregunta, las maquetas por su
// nombre (la que falta, marcada) y los sitios con la vista previa que ya tiene; los diagramas quedan para la PC. Una
// vista previa que tarda no frena la respuesta: va la dirección sola.
import { describe, expect, it } from 'vitest'
import type { PendienteVista, TarjetaProyecto, VistaDeSitio } from '../src/compartido/puente'
import { citadoCelular, preguntaEntera, preguntasEnteras, sitiosDePreguntas } from '../src/main/app/celular'
import { vistasConEspera } from '../src/main/puente/celular'
import { tardaMenosDe } from './preparar/velocidad'

const tarjeta: TarjetaProyecto = {
  nombre: 'Alfa',
  ruta: 'C:ProyectosAlfa',
  inicial: 'Al',
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
  preguntas: { sinResponder: 1, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
}

const pendiente = (
  codigo: string,
  citado: Partial<PendienteVista['citado']> = {},
  o: Partial<PendienteVista> = {},
) =>
  ({
    codigo,
    pregunta: '¿Cuál?',
    tipo: 'decisión',
    frena: false,
    estado: 'sin-responder',
    contextoHtml: '',
    decideHtml: '',
    citas: [],
    opciones: [],
    puntos: [],
    puntosHtml: [],
    scripts: [],
    seDecide: null,
    citado: { maquetas: [], capturas: [], dibujos: [], sitios: [], plugins: [], ...citado },
    borrador: { opcion: null, otro: '', nota: '', marcas: [], notas: [] },
    imagenes: {},
    huella: '',
    frente: null,
    provisional: false,
    paraProbar: false,
    enPausa: false,
    ...o,
  }) as unknown as PendienteVista

const OK: VistaDeSitio = {
  tipo: 'ok',
  titulo: 'Tailscale',
  descripcion: 'Una red privada entre tus equipos',
  sitio: 'tailscale.com',
  imagen: 'data:image/png;base64,AAAA',
}

describe('lo citado en el celular (T-250)', () => {
  it('sin nada que se mire, la pregunta no lleva citado', () => {
    const q = pendiente('Q-1', {
      dibujos: [
        { tipo: 'diagrama', etiqueta: 'x.md › Flujo', ruta: 'docs/x.md', ancla: 'flujo', html: '<pre/>' },
      ],
    })
    expect(citadoCelular(q, new Map())).toBeNull()
    expect(preguntaEntera(tarjeta, q)).not.toHaveProperty('citado')
  })

  it('las maquetas van por su nombre y su archivo, para verlas (T-320); la que falta, marcada', () => {
    const q = pendiente('Q-2', {
      maquetas: [
        { archivo: 'pantallas/tienda.html', nombre: 'Tienda', falta: false },
        { archivo: 'pantallas/vieja.html', nombre: 'vieja', falta: true },
      ],
    })
    expect(preguntaEntera(tarjeta, q).citado).toEqual({
      maquetas: [
        { nombre: 'Tienda', falta: false, archivo: 'pantallas/tienda.html' },
        { nombre: 'vieja', falta: true },
      ],
      sitios: [],
    })
  })

  it('un sitio va con la vista previa que la PC tiene; sin ella, la dirección sola', () => {
    const q = pendiente('Q-3', {
      sitios: [
        { url: 'https://tailscale.com/download', sitio: 'tailscale.com' },
        { url: 'https://ejemplo.org/x', sitio: 'ejemplo.org' },
      ],
    })
    const vistas = new Map<string, VistaDeSitio>([
      ['https://tailscale.com/download', OK],
      ['https://ejemplo.org/x', { tipo: 'nada' }],
    ])
    expect(preguntaEntera(tarjeta, q, vistas).citado?.sitios).toEqual([
      {
        url: 'https://tailscale.com/download',
        sitio: 'tailscale.com',
        titulo: 'Tailscale',
        descripcion: 'Una red privada entre tus equipos',
        imagen: 'data:image/png;base64,AAAA',
      },
      { url: 'https://ejemplo.org/x', sitio: 'ejemplo.org' },
    ])
  })

  it('se piden los sitios de las preguntas que ve el celular, sin repetir ni las en pausa', () => {
    const s = (url: string) => ({ url, sitio: 'a.com' })
    const p = {
      tipo: 'ok' as const,
      ruta: tarjeta.ruta,
      pendientes: [
        pendiente('Q-4', { sitios: [s('https://a.com/1'), s('https://a.com/2')] }),
        pendiente('Q-5', { sitios: [s('https://a.com/1')] }),
        pendiente('Q-6', { sitios: [s('https://a.com/pausa')] }, { enPausa: true }),
      ],
    }
    expect(sitiosDePreguntas([p, { tipo: 'error', ruta: 'x', mensaje: 'no' }])).toEqual([
      'https://a.com/1',
      'https://a.com/2',
    ])
    expect(preguntasEnteras(tarjeta, p).map((q) => q.codigo)).toEqual(['Q-4', 'Q-5'])
  })

  it('la vista previa que tarda o falla no frena la respuesta: va sin ella', async () => {
    const sitio = (url: string): Promise<VistaDeSitio> =>
      url.endsWith('/rapido')
        ? Promise.resolve(OK)
        : url.endsWith('/falla')
          ? Promise.reject(new Error('sin internet'))
          : new Promise(() => {})
    const antes = Date.now()
    const r = await vistasConEspera(
      ['https://a.com/rapido', 'https://a.com/lento', 'https://a.com/falla'],
      sitio,
      50,
    )
    tardaMenosDe(Date.now() - antes, 1000)
    expect([...r.keys()]).toEqual(['https://a.com/rapido'])
  })
})

// D-356 (frente Preguntas, T-277): lo que comprobó otra IA no llega al celular; la prueba trae solo las casillas.
describe('lo comprobado no va al celular (D-356)', () => {
  it('una prueba lleva sus casillas y nada del informe', () => {
    const q = pendiente('Q-2', {}, { tipo: 'prueba', puntos: ['Se entiende'], puntosHtml: ['Se entiende'] })
    const e = preguntaEntera(tarjeta, q)
    expect(e.puntos).toEqual(['Se entiende'])
    expect(e).not.toHaveProperty('comprobado')
  })
})
