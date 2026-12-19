// La biblioteca de Iridium (frente Biblioteca, D-228): en el repo que la trae, cada entrada con sus datos y en su área,
// y el índice que nombra todas y ninguna de más.
import { RUTA_BIBLIOTECA_EN_REPO, revisarBiblioteca } from '../biblioteca'
import type { Regla } from './tipos'

export const reglaBiblioteca: Regla = (a) => {
  if (!a.biblioteca) return []
  return revisarBiblioteca(a.biblioteca.indice, a.biblioteca.entradas, a.biblioteca.archivos ?? []).map(
    (p) => ({
      regla: 'biblioteca',
      archivo: `${RUTA_BIBLIOTECA_EN_REPO}/${p.archivo}`,
      linea: p.linea,
      texto: p.texto,
    }),
  )
}
