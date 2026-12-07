// Encontrar la PC en la red de la casa (frente Android, T-209; `diseno-tecnico.md` › Encontrar la PC sola). Como
// LocalSend: la app pregunta por UDP a toda la Wi-Fi y cada Iridium que escucha le contesta. Si la PC cambió de
// dirección, la app la reconoce por la prueba (el reto firmado con la huella de su clave) antes de mandarle la clave;
// para emparejar sin escribir la dirección, sirve la PC que está mostrando un código.
//
// En el celular pregunta el complemento nativo `BuscarPc` (`BuscarPcPlugin.java`): una página no puede mandar UDP. En
// un navegador (las pruebas), lo hace `window.iridiumPruebaBuscar` si la prueba lo puso; si no, no encuentra nada.
import { registerPlugin, WebPlugin } from '@capacitor/core'
import { BuscarPc, GRUPO_BUSCAR, PcEncontrada } from '@iridium/src/compartido/celular'
import { PUERTO, type Vinculo } from './cliente'

/** Cuánto escucha respuestas cada búsqueda. */
const ESCUCHA_MS = 1500
/** Buscar la PC emparejada como mucho una vez cada tanto: sin la PC prendida, cada pedido fallaría y volvería a buscar. */
const ENTRE_BUSQUEDAS_MS = 15_000

/** Lo que llegó: de qué dirección y qué dijo. */
interface Contestacion {
  direccion: string
  texto: string
}

interface BuscarNativo {
  buscar(o: {
    mensaje: string
    puerto: number
    grupo: string
    esperaMs: number
  }): Promise<{ respuestas: Contestacion[] }>
}

declare global {
  interface Window {
    /** Las pruebas: manda la pregunta y devuelve lo que contestó la PC. */
    iridiumPruebaBuscar?: (mensaje: string, puerto: number) => Promise<Contestacion[]>
  }
}

class BuscarWeb extends WebPlugin {
  async buscar(o: { mensaje: string; puerto: number }) {
    const prueba = window.iridiumPruebaBuscar
    return { respuestas: prueba ? await prueba(o.mensaje, o.puerto) : [] }
  }
}

const Nativo = registerPlugin<BuscarNativo>('BuscarPc', { web: () => new BuscarWeb() })

/** Una PC que contestó, con la dirección donde escucha su servidor. */
export interface PcVista {
  direccion: string
  datos: PcEncontrada
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')

/** Un reto nuevo: 24 letras al azar. */
export function nuevoReto(): string {
  const b = crypto.getRandomValues(new Uint8Array(18))
  return btoa(String.fromCharCode(...b))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/** Lo que tiene que contestar la PC de este celular: HMAC-SHA256 del reto con la huella (SHA-256) de la clave. */
export async function pruebaEsperada(clave: string, reto: string): Promise<string> {
  const t = new TextEncoder()
  const huella = hex(await crypto.subtle.digest('SHA-256', t.encode(clave)))
  const llave = await crypto.subtle.importKey(
    'raw',
    t.encode(huella),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return hex(await crypto.subtle.sign('HMAC', llave, t.encode(reto)))
}

/** Lo que contestó cada una, leído con cuidado: lo que no es una respuesta de Iridium se descarta. */
export function leerContestaciones(lista: Contestacion[]): PcVista[] {
  const vistas: PcVista[] = []
  for (const c of lista) {
    if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(c.direccion)) continue
    try {
      const p = PcEncontrada.safeParse(JSON.parse(c.texto))
      if (!p.success) continue
      const direccion = `${c.direccion}:${p.data.puerto}`
      if (!vistas.some((v) => v.direccion === direccion)) vistas.push({ direccion, datos: p.data })
    } catch {
      // No era JSON: otra cosa en la red.
    }
  }
  return vistas
}

/** Pregunta a toda la red y devuelve las que contestaron; si algo falla, ninguna. */
async function preguntar(reto: string): Promise<PcVista[]> {
  const mensaje = JSON.stringify(BuscarPc.parse({ iridium: 'buscar', v: 1, reto }))
  try {
    const { respuestas } = await Nativo.buscar({
      mensaje,
      puerto: PUERTO,
      grupo: GRUPO_BUSCAR,
      esperaMs: ESCUCHA_MS,
    })
    return leerContestaciones(respuestas)
  } catch {
    return []
  }
}

/** La última búsqueda de la PC emparejada (o la que está en curso): la comparten los pedidos que fallan juntos. */
let ultima: { clave: string; cuando: number; resultado: Promise<string[]> } | null = null

/**
 * Busca la PC de este celular (la que prueba tener su clave) y devuelve dónde escucha; vacío si no está. Si se buscó
 * hace poco (o se está buscando), devuelve eso mismo sin volver a preguntar.
 */
export function buscarMiPc(v: Vinculo, ahora = Date.now()): Promise<string[]> {
  if (ultima && ultima.clave === v.clave && ahora - ultima.cuando < ENTRE_BUSQUEDAS_MS)
    return ultima.resultado
  const resultado = (async () => {
    const reto = nuevoReto()
    const vistas = await preguntar(reto)
    if (vistas.length === 0) return []
    const esperada = await pruebaEsperada(v.clave, reto)
    return vistas.filter((p) => p.datos.prueba === esperada).map((p) => p.direccion)
  })().catch(() => [])
  ultima = { clave: v.clave, cuando: ahora, resultado }
  return resultado
}

/** Las PC que están mostrando un código para emparejar, con su nombre. */
export async function buscarParaEmparejar(): Promise<PcVista[]> {
  return (await preguntar(nuevoReto())).filter((p) => p.datos.emparejando)
}
