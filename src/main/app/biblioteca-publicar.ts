// Publicar la Biblioteca desde la sección (PL-I30, T-372, D-430, D-447): qué cambió desde la última vez, el repaso y la
// subida. Todo mira la misma foto de la carpeta: si algo cambia después del repaso, no se sube.
import type {
  HechoPublicar,
  PorPublicar,
  RenglonPublicar,
  RepasoPublicar,
  TrozoCambio,
} from '../../compartido/biblioteca'
import { leerEntrada } from '../core/biblioteca'
import { diferencias, entradaDe, type Huellas, iguales } from '../core/biblioteca-cambios'
import { queCambio } from '../core/biblioteca-diferencias'
import { armarPublicada, type Publicada, repasarBiblioteca } from '../core/biblioteca-publicar'
import type { Privado } from '../core/repaso'
import type { FotoBiblioteca } from '../infra/biblioteca'
import type { BibliotecaPublicada } from '../infra/biblioteca-publicada'
import { NoSubio } from '../infra/biblioteca-subir'
import { huellasDe, marcaDe, mostrador, nombreDe, type ParaCambios } from './biblioteca-cambios'

export interface ParaPublicar extends ParaCambios {
  nube: BibliotecaPublicada
  /** Lo que no puede salir de esta PC. */
  privado: () => Promise<Privado>
  /** El texto de lo que trae la app: un nombre de proyecto que está ahí es una palabra común. */
  comunes: () => Promise<string>
  registrar: (t: string) => void
}

const SIN_CARPETA = 'La carpeta Biblioteca no está donde estaba. Prueba en un momento.'
const motivo = (e: unknown) => (e instanceof Error ? e.message : String(e))
const frase = (t: string) => `${(t[0]?.toUpperCase() ?? '') + t.slice(1)}${/[.?!]$/.test(t) ? '' : '.'}`

const textosPublicados = (p: Publicada | null): Map<string, string> =>
  new Map([...(p?.archivos ?? [])].map(([r, d]) => [r, d.toString('utf8')]))
const deEntrada = (textos: ReadonlyMap<string, string>, entrada: string) =>
  new Map([...textos].filter(([r]) => entradaDe(r) === entrada))

/** La última publicada: la guardada o, si esta PC no la tiene, la de GitHub. */
async function laUltima(p: ParaPublicar): Promise<Publicada | null | { motivo: string }> {
  const guardada = await p.nube.guardada()
  if (guardada) return guardada
  const m = await p.nube.mirar()
  if (m.tipo === 'nueva') return m.publicada
  // Sin saberlo se diría que es la primera vez, y no se vería qué cambia.
  return m.tipo === 'error' ? { motivo: `No se pudo ver qué hay publicado: ${m.motivo}.` } : null
}

/** Qué cambió desde la última vez, sin repasar todavía. */
export async function leerPorPublicar(p: ParaPublicar): Promise<PorPublicar> {
  const ultima = await laUltima(p)
  if (ultima && 'motivo' in ultima) return { tipo: 'error', motivo: ultima.motivo }
  const foto = await p.escritor.foto(p.carpeta)
  if (!foto) return { tipo: 'error', motivo: SIN_CARPETA }
  const publicada = ultima?.ficha.publicada ?? null
  const antes = textosPublicados(ultima)
  const cambios = (await p.escritor.cambios(p.carpeta)).filter((c) => !publicada || c.fecha > publicada)
  const titulos = new Map(
    [...antes, ...foto.textos].filter(([r]) => r.endsWith('.md')).map(([r, t]) => [r, tituloDe(r, t)]),
  )
  const ver = mostrador(p, cambios, titulos)
  const renglon = (d: { entrada: string; antes: Huellas | null; despues: Huellas | null }) => {
    const suyos = cambios.filter((c) => c.entrada === d.entrada)
    const ultimo = suyos.at(-1)
    return {
      ruta: d.entrada,
      titulo: titulos.get(d.entrada) ?? nombreDe(d.entrada),
      cuantos: suyos.length,
      ultimo: ultimo ? ver(ultimo) : null,
      programas: Object.entries(d.despues ?? {})
        .filter(([r, h]) => r.endsWith('.py') && d.antes?.[r] !== h)
        .map(([r]) => r.split('/').pop() ?? r),
    } satisfies RenglonPublicar
  }
  const todas = ultima ? diferencias(ultima.ficha.archivos, foto.huellas) : []
  return {
    tipo: 'ok',
    foto: marcaDe(foto.huellas),
    total: [...foto.textos.keys()].filter((r) => r.endsWith('.md')).length,
    publicada,
    nuevas: todas.filter((d) => !d.antes).map(renglon),
    corregidas: todas.filter((d) => d.antes && d.despues).map(renglon),
    borradas: todas.filter((d) => !d.despues).map(renglon),
  }
}
const tituloDe = (ruta: string, texto: string) => leerEntrada(texto).titulo ?? nombreDe(ruta)

/** Lo que decía lo publicado de una entrada y lo que va a decir. */
export async function leerQueSePublica(p: ParaPublicar, entrada: string): Promise<TrozoCambio[] | null> {
  const [ultima, foto] = await Promise.all([p.nube.guardada(), p.escritor.foto(p.carpeta)])
  if (!foto) return null
  return queCambio(deEntrada(textosPublicados(ultima), entrada), deEntrada(foto.textos, entrada))
}

/** Lo que cambiaron los programas se compara con lo publicado o, la primera vez, con lo que trajo la app. */
const programasVistos = (ultima: Publicada | null, foto: FotoBiblioteca) =>
  ultima ? ultima.ficha.archivos : foto.base

export class Publicador {
  /** El último repaso: solo se sube lo que pasó. */
  private repasada: { foto: string; frena: boolean } | null = null
  private subiendo = false

  /**
   * El repaso. Antes mira GitHub: si otra PC publicó algo más nuevo, entra primero, para no volverlo atrás.
   */
  async repasar(p: ParaPublicar): Promise<RepasoPublicar> {
    this.repasada = null
    const m = await p.nube.mirar()
    if (m.tipo === 'nueva') await p.escritor.traer(p.carpeta, m.publicada)
    const foto = await p.escritor.foto(p.carpeta)
    if (!foto) return { tipo: 'error', motivo: SIN_CARPETA }
    const ultima = await p.nube.guardada()
    const [privado, comunes, espera] = await Promise.all([
      p.privado(),
      p.comunes(),
      p.escritor.esperan(p.carpeta),
    ])
    const hallados = await repasarBiblioteca({
      textos: foto.textos,
      privado,
      comunes,
      fijas: p.fijas,
      esperan: [...new Set([...espera.textos.keys()].map(entradaDe))],
      programas: programasVistos(ultima, foto),
      respiro: () => new Promise((r) => setImmediate(r)),
    })
    const marca = marcaDe(foto.huellas)
    const frena = hallados.some((h) => h.frena)
    this.repasada = { foto: marca, frena }
    return { tipo: 'ok', foto: marca, hallados, falta: m.tipo === 'ninguna' && ultima !== null }
  }

  /** Sube lo que se repasó. `foto`: la marca de lo que se miró. */
  async publicar(p: ParaPublicar, foto: string): Promise<HechoPublicar> {
    if (this.subiendo) return { tipo: 'error', motivo: 'Ya se está subiendo.', aMedias: false }
    this.subiendo = true
    try {
      const ahora = await p.escritor.foto(p.carpeta)
      if (!ahora) return { tipo: 'error', motivo: SIN_CARPETA, aMedias: false }
      const marca = marcaDe(huellasDe(ahora.textos))
      if (!this.repasada || this.repasada.frena || this.repasada.foto !== foto || marca !== foto)
        return { tipo: 'cambio' }
      const ultima = await p.nube.guardada()
      // Con el reloj atrasado, lo nuevo parecería más viejo y nadie lo bajaría.
      const fecha = new Date(
        Math.max(p.nube.ahora().getTime(), Date.parse(ultima?.ficha.publicada ?? '') + 1 || 0),
      ).toISOString()
      // Lo mismo que ya se subió y no está en la última versión sale tal cual.
      const nueva =
        ultima && iguales(ultima.ficha.archivos, ahora.huellas) ? ultima : armarPublicada(ahora.textos, fecha)
      await p.nube.subir(nueva)
      await p.escritor.publicada(p.carpeta, nueva.ficha)
      const entradas = [...nueva.archivos.keys()].filter((r) => r.endsWith('.md')).length
      p.registrar(`Biblioteca publicada: ${entradas} entradas, ${Math.ceil(nueva.zip.length / 1024)} KB`)
      return { tipo: 'ok', publicada: nueva.ficha.publicada, entradas }
    } catch (e) {
      const aMedias = e instanceof NoSubio && e.aMedias
      p.registrar(`Biblioteca publicada: no se pudo subir${aMedias ? ', quedó a medias' : ''} — ${motivo(e)}`)
      return { tipo: 'error', motivo: frase(motivo(e)), aMedias }
    } finally {
      this.subiendo = false
    }
  }
}
