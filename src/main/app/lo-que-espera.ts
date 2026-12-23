// Lo que espera a la IA al abrir un chat de proyecto (frente Orden, T-148, D-215): lo que ya cuentan la Bandeja, la
// Revisión, Ideas y la tarjeta, con sus mismos lectores, para que la IA y el usuario vean lo mismo.
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { comentariosSinResponder } from '../../compartido/ideas'
import { tipoDeFicha } from '../../compartido/tipos-proyecto'
import { tieneFramework } from '../core/control'
import { novedadesDelProyecto } from '../core/novedades-framework'
import type { LoQueEspera } from '../core/sesiones'
import { fechaDelFramework, ultimaDelFramework } from '../core/skills'
import { leerTrabajo } from '../core/trabajo'
import { novedadesDelFramework } from '../infra/novedades-framework'

export interface DependenciasLoQueEspera {
  /** Las respuestas del usuario sin procesar que no son «Más tarde» (los códigos), como la Bandeja. */
  respuestas: (ruta: string) => Promise<string[]>
  /** Los comentarios de la Revisión abiertos (los códigos). */
  comentarios: (ruta: string) => Promise<string[]>
  /**
   * Es una copia en paralelo (Q-465): las respuestas y los comentarios los procesa la conversación de la carpeta del
   * proyecto, así que no se le cuentan (si no, las dos IA hacen lo mismo y la copia no se puede juntar).
   */
  enCopia?: boolean
}

async function textoSiExiste(ruta: string): Promise<string | null> {
  try {
    return await readFile(ruta, 'utf8')
  } catch {
    return null
  }
}

/** Lo que espera en el proyecto; una parte que no se puede leer cuenta como vacía. */
export async function leerLoQueEspera(ruta: string, d: DependenciasLoQueEspera): Promise<LoQueEspera> {
  const [respuestas, comentarios, trabajo, readme, todas, ficha] = await Promise.all([
    d.enCopia ? [] : d.respuestas(ruta).catch(() => []),
    d.enCopia ? [] : d.comentarios(ruta).catch(() => []),
    textoSiExiste(join(ruta, 'docs', 'trabajo.md')),
    textoSiExiste(join(ruta, 'docs', 'README.md')),
    novedadesDelFramework().catch(() => []),
    textoSiExiste(join(ruta, '.proyecto.json')),
  ])
  const items = trabajo === null ? [] : leerTrabajo(trabajo).items
  const ideas = items.filter((t) => t.estado === 'nueva').map((t) => t.codigo)
  // Los comentarios en las ideas (R-218), como los de la Revisión: en una copia los responde la carpeta del proyecto.
  const ideasComentadas = d.enCopia
    ? []
    : items.filter((t) => comentariosSinResponder(t.texto) > 0).map((t) => t.codigo)
  // Las novedades solo cuentan en un proyecto con framework, como en la tarjeta (T-64).
  const novedades =
    readme === null || !tieneFramework(readme)
      ? []
      : novedadesDelProyecto(
          todas,
          fechaDelFramework(readme),
          (r) => existsSync(join(ruta, ...r.split('/'))),
          ultimaDelFramework(readme),
          tipoDeFicha(ficha),
        ).map((n) => n.titulo)
  return {
    respuestas,
    comentarios,
    ...(ideasComentadas.length ? { ideasComentadas } : {}),
    ideas,
    novedades,
  }
}
