// Una idea abierta con lo que espera en la cola (T-320, `diseno-tecnico.md` › Sin la PC): lo decidido se ve enseguida,
// aunque la PC todavía no lo tenga. Sin nada de la pantalla ni de Capacitor.
import type { EstadoDecidible, IdeaCelular, IdeaEntera } from '../../src/compartido/celular'
import type { DecisionEnEspera, EnEspera } from './en-espera'

const deIdea = (e: EnEspera, lugar: string, codigo: string): e is DecisionEnEspera =>
  e.tipo === 'decision' && e.lugar === lugar && e.codigo === codigo

/** Lo que espera de una idea, en orden: lo que todavía va a salir y lo que la PC no aceptó (`problema`). */
export function decisionesDe(cola: readonly EnEspera[], lugar: string, codigo: string): DecisionEnEspera[] {
  return cola.filter((e) => deIdea(e, lugar, codigo))
}

/** El estado que se ve: el de la PC o el que se decidió y espera. */
export function estadoConCola(
  estado: IdeaCelular['estado'],
  decisiones: readonly DecisionEnEspera[],
): IdeaCelular['estado'] {
  return decisiones.reduce(
    (s, d) => (!d.problema && d.pedido.accion === 'estado' ? d.pedido.estado : s),
    estado,
  )
}

export interface IdeaConCola extends Omit<IdeaEntera, 'comentarios'> {
  comentarios: (IdeaEntera['comentarios'][number] & { espera?: true })[]
  /** Algo de esta idea todavía no salió. */
  enEspera: boolean
}

export function ideaConCola(idea: IdeaEntera, decisiones: readonly DecisionEnEspera[]): IdeaConCola {
  const salen = decisiones.filter((d) => !d.problema)
  const estado = estadoConCola(idea.estado, salen)
  const motivo = [...salen].reverse().find((d) => d.pedido.accion === 'motivo')?.pedido
  return {
    ...idea,
    estado,
    // La recomendación es para decidir: decidida, ya no va.
    ...(estado === idea.estado ? {} : { recomendacion: null, evaluacion: null }),
    motivo: motivo?.accion === 'motivo' ? motivo.motivo.trim() : estado === 'rechazada' ? idea.motivo : '',
    comentarios: [
      ...idea.comentarios,
      ...salen.flatMap((d) =>
        d.pedido.accion === 'comentar'
          ? [{ de: 'usuario' as const, fecha: '', texto: d.pedido.texto, espera: true as const }]
          : [],
      ),
    ],
    enEspera: salen.length > 0,
  }
}

/** Lo que pasa al tocar Aprobar o Rechazar: el mismo otra vez la deja sin evaluar, como en la PC. */
export const alTocar = (estado: IdeaCelular['estado'], boton: 'aprobada' | 'rechazada'): EstadoDecidible =>
  estado === boton ? 'sin-evaluar' : boton

/**
 * Suma una decisión a la cola. Un estado nuevo reemplaza al que esperaba (y a su porqué) y compara con lo que tenía la
 * idea antes de los dos; si vuelve a eso, no queda nada que mandar. Un porqué reemplaza al anterior; los comentarios se
 * suman. Lo que la PC no aceptó de esa idea se va con la decisión siguiente del mismo tipo.
 */
export function sumarDecision(cola: readonly EnEspera[], nueva: DecisionEnEspera): EnEspera[] {
  const p = nueva.pedido
  if (p.accion === 'comentar') return [...cola, nueva]
  const mismas = decisionesDe(cola, nueva.lugar, nueva.codigo)
  const cambia = (d: DecisionEnEspera) =>
    d.pedido.accion === 'motivo' || (p.accion === 'estado' && d.pedido.accion === 'estado')
  const quedan = cola.filter((e) => !(deIdea(e, nueva.lugar, nueva.codigo) && cambia(e)))
  if (p.accion === 'motivo') return [...quedan, nueva]
  const antes = mismas.find((d) => !d.problema && d.pedido.accion === 'estado')?.pedido
  const visto = antes?.accion === 'estado' ? antes.visto : p.visto
  return visto === p.estado ? quedan : [...quedan, { ...nueva, pedido: { ...p, visto } }]
}

/**
 * Anota por qué la PC no aceptó algo. Si es el estado de una idea, su porqué ya no tiene a qué ir: sale de la cola y
 * queda escrito en el mismo aviso, uno solo.
 */
export function conProblema(cola: readonly EnEspera[], id: string, problema: string): EnEspera[] {
  const e = cola.find((x) => x.id === id)
  if (e?.tipo !== 'decision' || e.pedido.accion !== 'estado')
    return cola.map((x) => (x.id === id ? { ...x, problema } : x))
  const motivo = decisionesDe(cola, e.lugar, e.codigo).find(
    (x) => !x.problema && x.pedido.accion === 'motivo',
  )
  const porQue = motivo?.pedido.accion === 'motivo' ? motivo.pedido.motivo.trim() : ''
  return cola
    .filter((x) => x !== motivo)
    .map((x) => (x === e ? { ...e, problema, ...(porQue ? { porQue } : {}) } : x))
}
