// El informe de avance (T-389): junta lo que pasó desde el último, y al terminar bien la respuesta anota que se recibió.
import type { InformeLeido, VistaInforme } from '../../compartido/informe'
import type { PreguntaNueva, RenglonArranqueVista } from '../../compartido/puente'
import { comienzoDelDia, DIAS_GUARDADOS } from '../core/arranque'
import type { DatosEncargos } from '../core/encargos'
import {
  conInforme,
  type Fuente,
  type Fuentes,
  type Junto,
  juntar,
  leerDecisiones,
  type PasoSolo,
  paraLaIa,
  paraRepetir,
  periodo,
  proximoNumero,
} from '../core/informe'
import { leerTrabajo } from '../core/trabajo'
import { leerSiExiste } from '../infra/documentos'
import { type ArchivoInformes, commitsDesde, comprobarJson, seRompioDesde } from '../infra/informes'

export interface DependenciasInformes {
  archivo: ArchivoInformes
  encargos: () => Promise<DatosEncargos | null>
  /** Los momentos del avance solo y del arranque, como los muestra Novedades, y cuándo terminó cada uno. */
  pasos: () => Promise<{ semana: RenglonArranqueVista[]; termino: (cuando: number) => number | undefined }>
  preguntas: (proyecto: string) => Promise<PreguntaNueva[]>
  /** Las conversaciones que trabajan ahora por fuera de los encargos y del avance solo, sin la que da el informe. */
  trabajando: (proyecto: string) => string[]
  mismoProyecto: (a: string, b: string) => boolean
  /** `encargos.json` y `arranques.json`, para saber si se dañaron. */
  archivos: { encargos: string; pasos: string }
  html: (proyecto: string) => Promise<(texto: string) => string>
  alCambio: (proyecto: string) => void
  ahora?: () => number
}

/** Lo que viaja con el pedido, y cómo anotar que se recibió. */
export interface InformePedido {
  texto: string
  terminar: (respuesta: string) => Promise<void>
}

const motivo = (e: unknown) => (e instanceof Error ? e.message : String(e))
const fuente = <T>(leer: () => Promise<T>): Promise<Fuente<T>> =>
  leer().then(
    (dato) => ({ dato }),
    (e: unknown) => ({ falla: motivo(e) }),
  )

export class Informes {
  private readonly ahora: () => number

  constructor(private readonly d: DependenciasInformes) {
    this.ahora = d.ahora ?? Date.now
  }

  private async juntar(proyecto: string): Promise<{ junto: Junto; n: number }> {
    const guardado = await this.d.archivo.de(proyecto)
    // La hora va antes de leer: lo que pase mientras se lee, o mientras la IA escribe, es del próximo.
    const hasta = this.ahora()
    const { desde } = periodo(guardado.marca, hasta)
    const { archivos } = this.d
    const [encargos, pasos, commits, trabajo, decisiones, preguntas, rotos] = await Promise.all([
      fuente(this.d.encargos),
      fuente(async () => {
        await comprobarJson(archivos.pasos)
        return this.pasos(proyecto)
      }),
      fuente(() => commitsDesde(proyecto, guardado.marca?.commit ?? null, desde)),
      fuente(async () => leerTrabajo((await leerSiExiste(proyecto, 'docs/trabajo.md'))?.texto ?? '').items),
      fuente(async () => leerDecisiones((await leerSiExiste(proyecto, 'docs/decisiones.md'))?.texto ?? '')),
      fuente(async () => {
        // El lector de la Bandeja da por vacío uno que no se puede leer: acá tiene que saberse.
        await leerSiExiste(proyecto, 'docs/estado.md')
        return this.d.preguntas(proyecto)
      }),
      Promise.all([
        seRompioDesde(archivos.encargos, desde),
        seRompioDesde(archivos.pasos, desde),
        seRompioDesde(this.d.archivo.archivo, desde),
      ]),
    ])
    const QUE = ['Los encargos', 'Los pasos del avance solo', 'Los informes anteriores']
    const fuentes: Fuentes = {
      encargos,
      pasos,
      pasosDesde: comienzoDelDia(hasta, DIAS_GUARDADOS),
      commits,
      trabajo,
      decisiones,
      preguntas,
      trabajando: this.d.trabajando(proyecto),
      avisos: QUE.filter((_, i) => rotos[i]).map(
        (q) =>
          `${q}: el archivo donde Iridium los guarda se dañó y empezó de nuevo, así que puede faltar algo.`,
      ),
    }
    return { junto: juntar(proyecto, fuentes, guardado.marca, hasta), n: proximoNumero(guardado) }
  }

  private async pasos(proyecto: string): Promise<PasoSolo[]> {
    const { semana, termino } = await this.d.pasos()
    return semana.flatMap((r): PasoSolo[] => {
      if (r.resultado !== 'arranco' || !r.proyecto || !this.d.mismoProyecto(r.proyecto.ruta, proyecto))
        return []
      const fin = termino(r.cuando)
      const { estado, ultimo, preguntas } = r.proyecto
      return [
        {
          cuando: r.cuando,
          ...(fin !== undefined ? { termino: fin } : {}),
          que: r.avance
            ? `${r.avance.frente}: ${r.avance.texto}`
            : r.avance === null
              ? 'procesó las respuestas del usuario'
              : 'abrió el período de uso y siguió el Próximo paso',
          estado: fin !== undefined && ultimo ? ultimo : estado,
          preguntas,
          ...(r.agotado ? { agotado: true } : {}),
          ...(r.sinJuntar ? { sinJuntar: true } : {}),
        },
      ]
    })
  }

  /** Para el chat: cuándo fue el último y qué hay nuevo. */
  async vista(proyecto: string): Promise<VistaInforme> {
    const { marca, informes } = await this.d.archivo.de(proyecto)
    const { junto } = await this.juntar(proyecto)
    return {
      ultimo: marca?.hasta ?? null,
      nuevas: junto.nuevas,
      resumen: junto.resumen,
      anteriores: informes.map(({ n, desde, hasta }) => ({ n, desde, hasta })).reverse(),
    }
  }

  async leer(proyecto: string, n: number): Promise<InformeLeido | null> {
    const i = (await this.d.archivo.de(proyecto)).informes.find((x) => x.n === n)
    if (!i) return null
    const html = await this.d.html(proyecto)
    return {
      n,
      desde: i.desde,
      hasta: i.hasta,
      html: html(i.respuesta),
      listaHtml: html(i.lista),
    }
  }

  /** La lista para la IA. `repetir`: la de uno anterior, que no mueve la marca. */
  async pedir(proyecto: string, repetir: number | null): Promise<InformePedido> {
    if (repetir !== null) {
      const { informes } = await this.d.archivo.de(proyecto)
      const i = informes.find((x) => x.n === repetir)
      return {
        texto: i
          ? paraRepetir(i)
          : `No está el informe nº ${repetir}. ${
              informes.length
                ? `Los que guarda Iridium: del nº ${informes[0]?.n} al nº ${informes.at(-1)?.n}.`
                : 'Este proyecto todavía no tuvo ninguno.'
            } Díselo.`,
        terminar: async () => {},
      }
    }
    const { junto, n } = await this.juntar(proyecto)
    return {
      texto: paraLaIa(n, junto.lista),
      terminar: async (respuesta) => {
        await this.d.archivo.cambiar(proyecto, (d) =>
          conInforme(
            d,
            {
              n: proximoNumero(d),
              desde: junto.desde,
              hasta: junto.hasta,
              ...(junto.primero ? { primero: true as const } : {}),
              lista: junto.lista,
              respuesta,
            },
            junto.marca,
          ),
        )
        this.d.alCambio(proyecto)
      },
    }
  }
}
