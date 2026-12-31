// Los `Idea: enlace` de antes de Enlaces (EN-I3, D-380; `modulos/enlaces/diseno-tecnico.md` › La mudanza, paso 2): leerlos
// del `trabajo.md` de un proyecto (o de `sueltas.md`) con el título de su vista previa y, cuando ya están guardados en
// Enlaces, cerrarlos ahí. No se borra ninguno: otras ideas los citan.
import type { ProyectoDeEnlace } from '../../compartido/enlaces'
import { diaDe, leerNotas } from '../../compartido/notas'
import { tieneFramework } from '../core/control'
import type { FuenteIdeas } from '../core/enlaces-mudanza'
import { cambiarEstado, esEnlaceDeAntes, sumarLinea } from '../core/ideas'
import { leerTrabajo } from '../core/trabajo'
import { leerSiExiste } from '../infra/documentos'
import { cambiarConCuidado } from '../infra/trabajo'
import type { LugarIdeas } from './ideas'

/** Los enlaces de un lugar de ideas; null si no tiene ninguno (o el proyecto no sigue el framework). */
export async function enlacesDeAntes(
  l: LugarIdeas,
  proyecto: ProyectoDeEnlace | null,
): Promise<FuenteIdeas | null> {
  const texto = (await leerSiExiste(l.carpeta, l.archivo))?.texto
  if (!texto || !/enlace/i.test(texto)) return null
  if (l.framework && !tieneFramework((await leerSiExiste(l.carpeta, 'docs/README.md'))?.texto ?? null))
    return null
  const items = leerTrabajo(texto).items.filter(esEnlaceDeAntes)
  if (!items.length) return null
  const titulos: Record<string, string> = {}
  for (const i of items) {
    const nota = (await leerSiExiste(l.carpeta, `${l.notas}/${i.codigo}.md`).catch(() => null))?.texto ?? ''
    const vista = leerNotas(nota).find((b) => b.tipo === 'vista')
    if (vista?.tipo === 'vista') titulos[i.codigo] = vista.titulo
  }
  return { proyecto, items, titulos }
}

/** Pasa a `hecho` los que ya están en Enlaces y seguían abiertos, con «pasó a Enlaces». Lanza si no se pudo escribir. */
export async function cerrarMudados(
  l: LugarIdeas,
  codigos: readonly string[],
  hoy = new Date(),
): Promise<void> {
  const cambiar = (texto: string) => {
    const abiertos = new Set(
      leerTrabajo(texto)
        .items.filter((i) => esEnlaceDeAntes(i) && i.estado !== 'hecho' && i.estado !== 'descartado')
        .map((i) => i.codigo),
    )
    let t = texto
    for (const c of codigos) {
      if (!abiertos.has(c)) continue
      const hecho = cambiarEstado(t, c, 'hecho')
      t = (hecho && sumarLinea(hecho, c, `Hecho el ${diaDe(hoy)}: pasó a Enlaces.`)) ?? t
    }
    return { texto: t, dato: null }
  }
  const r = await cambiarConCuidado(l.carpeta, l.archivo, cambiar, l.registro?.antes)
  if (r.tipo === 'error') throw new Error(r.mensaje)
}
