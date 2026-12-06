// Lo que ve el celular (frente Android, D-255 › 3): las respuestas en su formato, armadas con lo mismo que usa la
// pantalla de la PC. Sin rutas: cada proyecto va con su identificador (`idDeProyecto`).
import type {
  BorradorCelular,
  IdeaCelular,
  IdeasCelular,
  PreguntaEntera,
  ProyectoAbierto,
  ProyectoCelular,
  ProyectosCelular,
} from '../../compartido/celular'
import { type IdeasDeProyecto, nombreDeEnlace } from '../../compartido/ideas'
import type {
  ListaProyectos,
  PendientesProyecto,
  PendienteVista,
  TarjetaProyecto,
} from '../../compartido/puente'
import { idDeProyecto } from '../core/celular'

/** Lo que el celular muestra de las preguntas: sin las que están en pausa ni las aprobadas a probar con el uso. */
const seMuestra = (q: PendienteVista) => !q.enPausa && !q.paraProbar

/** Lo que dice la fila debajo del nombre, como la tarjeta (W-2): el frente y su paso, el hito o el Próximo paso. */
export function detalleDeTarjeta(t: TarjetaProyecto): string | null {
  const h = t.hito
  if (!h) return t.descripcion || null
  if (h.frente) return h.frente.paso ? `${h.frente.nombre} · ${h.frente.paso}` : h.frente.nombre
  if (h.numero !== null && h.nombre) return `${h.numero} — ${h.nombre}`
  return h.proximoPaso
}

export function proyectoCelular(t: TarjetaProyecto): ProyectoCelular {
  return {
    id: idDeProyecto(t.ruta),
    nombre: t.nombre,
    inicial: t.inicial,
    estado: t.estado,
    detalle: detalleDeTarjeta(t),
    preguntas: { sinResponder: t.preguntas.sinResponder, frenan: t.preguntas.frenan },
    archivado: t.archivado,
  }
}

/** Un proyecto por dentro: su fila, el Próximo paso y lo que te espera (sin lo ya procesado ni lo que está en pausa). */
export function proyectoAbierto(t: TarjetaProyecto, p: PendientesProyecto): ProyectoAbierto {
  const pendientes = p.tipo === 'ok' ? p.pendientes : []
  return {
    proyecto: proyectoCelular(t),
    proximoPaso: t.hito?.proximoPaso ?? null,
    preguntas: pendientes.filter(seMuestra).map((q) => ({
      codigo: q.codigo,
      pregunta: q.pregunta,
      tipo: q.tipo,
      frena: q.frena,
      estado: q.estado,
      frente: q.frente,
    })),
  }
}

/** La grilla de la PC para el celular, en el mismo orden; sin la carpeta de proyectos, vacía. */
export function proyectosCelular(lista: ListaProyectos): ProyectosCelular {
  return { proyectos: lista.tipo === 'lista' ? lista.proyectos.map(proyectoCelular) : [] }
}

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }

/** El HTML seguro del contexto (el de la Bandeja de la PC) en texto: los párrafos y las listas, en renglones. */
export function textoPlano(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|div|h\d|pre|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTIDADES[e] ?? '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Una casilla en texto: sin las marcas de Markdown que se verían como símbolos. */
export function sinMarcas(texto: string): string {
  return texto
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim()
}

function borradorCelular(q: PendienteVista): BorradorCelular {
  const b = q.borrador
  return { opcion: b.opcion, otro: b.otro, nota: b.nota, marcas: b.marcas, notas: b.notas }
}

/** Una pregunta entera para contestarla en el celular. */
export function preguntaEntera(t: TarjetaProyecto, q: PendienteVista): PreguntaEntera {
  return {
    codigo: q.codigo,
    pregunta: q.pregunta,
    tipo: q.tipo,
    frena: q.frena,
    estado: q.estado,
    frente: q.frente,
    proyecto: { id: idDeProyecto(t.ruta), nombre: t.nombre },
    contexto: textoPlano(q.contextoHtml),
    opciones: q.opciones.map((o) => ({ letra: o.letra, texto: o.texto, recomendada: o.recomendada })),
    puntos: q.puntos.map(sinMarcas),
    borrador: borradorCelular(q),
    huella: q.huella,
    provisional: q.provisional,
  }
}

/** Las preguntas de un proyecto que muestra el celular, enteras; ninguna si no se pudieron leer. */
export function preguntasEnteras(t: TarjetaProyecto, p: PendientesProyecto): PreguntaEntera[] {
  return p.tipo === 'ok' ? p.pendientes.filter(seMuestra).map((q) => preguntaEntera(t, q)) : []
}

/**
 * El orden de la Bandeja del celular (`movil-bandeja`): primero las que frenan, después las sin responder (y las a
 * medias), y al final las respondidas sin procesar; en cada grupo, en el orden de la grilla y por número.
 */
export function ordenBandeja(qs: PreguntaEntera[]): PreguntaEntera[] {
  const grupo = (q: PreguntaEntera) => (q.estado === 'respondida' ? 2 : q.frena ? 0 : 1)
  return qs
    .map((q, i) => ({ q, i }))
    .sort((a, b) => grupo(a.q) - grupo(b.q) || a.i - b.i)
    .map((x) => x.q)
}

/** Las ideas de un lugar como las lista el celular, en el orden de Ideas de la PC (las más nuevas primero). */
export function ideasCelular(r: IdeasDeProyecto): IdeasCelular {
  if (r.tipo === 'sin-framework') return { ideas: [], sinFramework: true }
  if (r.tipo === 'error') throw new Error(r.mensaje)
  const ideas: IdeaCelular[] = r.ideas.map((i) => ({
    codigo: i.codigo,
    titulo: i.titulo,
    de: i.de,
    estado: i.estado,
    fecha: i.fecha,
    sitio: i.enlace ? nombreDeEnlace(i.enlace).sitio : null,
  }))
  return { ideas, sinFramework: false }
}
