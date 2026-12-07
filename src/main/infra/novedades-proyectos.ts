// Lo visto de Novedades en cada proyecto (frente Novedades, T-214): `novedades-proyectos.json` en los datos de
// Iridium, de esta PC (lo visto es de cada PC y no viaja). Por proyecto, el momento del último renglón visto. Lo que
// muestra la sección sale del arranque (`arranques.json`, lo mismo que el cartel «Mientras no estabas»); acá solo se
// guarda hasta dónde se miró. El archivo de NV-I2 (`version: 1`, con commits) se lee vacío.
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import { claveDeRuta } from '../../compartido/novedades-proyecto'
import { escribirAtomico, leerDatos } from './escritura'

const Archivo = z.object({ version: z.literal(2), vistos: z.record(z.string(), z.number()) })
type Datos = z.infer<typeof Archivo>

const VACIO = (): Datos => ({ version: 2, vistos: {} })

export function archivoNovedadesProyectos(archivo: string) {
  // Una escritura a la vez: dos secciones pueden anotar juntas.
  let cola: Promise<unknown> = Promise.resolve()
  const leer = async (): Promise<Datos> =>
    (await leerDatos(archivo, (t) => {
      const j = JSON.parse(t)
      return j?.version === 1 ? VACIO() : Archivo.parse(j)
    }).catch(() => null)) ?? VACIO()

  return {
    /** Hasta cuándo se vio cada proyecto. */
    async leer(): Promise<Record<string, number>> {
      return (await leer()).vistos
    },
    /** Al abrir la sección: lo que pasó hasta `hasta` queda visto (nunca vuelve atrás). */
    vistas(proyecto: string, hasta: number): Promise<void> {
      const hecho = cola.then(async () => {
        const datos = await leer()
        const clave = claveDeRuta(proyecto)
        if ((datos.vistos[clave] ?? Number.NEGATIVE_INFINITY) >= hasta) return
        datos.vistos[clave] = hasta
        // Lo de un proyecto que ya no está se limpia.
        for (const c of Object.keys(datos.vistos)) if (!existsSync(c)) delete datos.vistos[c]
        await mkdir(dirname(archivo), { recursive: true })
        await escribirAtomico(archivo, `${JSON.stringify(datos, null, 2)}\n`)
      })
      cola = hecho.catch(() => {})
      return hecho
    },
  }
}

export type NovedadesProyectos = ReturnType<typeof archivoNovedadesProyectos>
