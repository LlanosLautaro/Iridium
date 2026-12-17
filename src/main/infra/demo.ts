// `demo.json` en los datos de Iridium (frente Demo, D-264): si la demo ya se ofreció en esta PC y la que está a medio
// hacer. Roto, como si no hubiera demo en curso y sin volver a ofrecerla sola.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import type { DemoEnCurso } from '../../compartido/demo'
import { ESFUERZOS } from '../../compartido/puente'
import { escribirAtomico, leerDatos } from './escritura'

const EnCurso = z.object({
  paso: z.number().int().min(1).max(11),
  // Las de DE-I1 no lo tenían: eran en vivo.
  modo: z.enum(['vivo', 'grabada']).catch('vivo'),
  ruta: z.string().nullable(),
  modelo: z.string().nullable(),
  esfuerzo: z.enum(ESFUERZOS).nullable().catch(null),
  desde: z.number(),
  preguntas: z.array(z.string()).catch([]),
  prueba: z.string().nullable().catch(null),
})

const Archivo = z.object({
  version: z.literal(1),
  ofrecida: z.boolean().catch(true),
  enCurso: EnCurso.nullable().catch(null),
  // Las guías de cada sección que ya se vieron (T-216); las de antes no lo tenían.
  guias: z.array(z.string()).catch([]),
})

export interface DatosDemo {
  ofrecida: boolean
  enCurso: DemoEnCurso | null
  /** Las guías de cada sección que ya se vieron (T-216). Sin el campo, las que había. */
  guias?: string[]
}

export class ArchivoDemo {
  private escribiendo: Promise<void> = Promise.resolve()

  constructor(private readonly archivo: string) {}

  async leer(): Promise<DatosDemo> {
    // Si está roto, leerDatos guarda una copia y devuelve null: se ofrece como ya ofrecida (D-264).
    let roto = false
    const leido = await leerDatos(this.archivo, (t) => {
      roto = true
      const d = Archivo.parse(JSON.parse(t))
      roto = false
      return d
    }).catch(() => {
      roto = true
      return null
    })
    if (!leido) return { ofrecida: roto, enCurso: null, guias: [] }
    return { ofrecida: leido.ofrecida, enCurso: leido.enCurso, guias: leido.guias }
  }

  guardar(d: DatosDemo): Promise<void> {
    const paso = this.escribiendo.then(async () => {
      await mkdir(dirname(this.archivo), { recursive: true })
      await escribirAtomico(this.archivo, `${JSON.stringify({ version: 1, ...d }, null, 2)}\n`)
    })
    this.escribiendo = paso.catch(() => {})
    return paso
  }
}
