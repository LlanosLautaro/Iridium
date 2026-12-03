// Lo que lee el tablero Frentes de un camino, sin la interfaz (D-181): para la tarjeta y sus pruebas.
import type {
  AjusteAvance,
  AvanceApagado,
  FrenteMapa,
  PasoCamino,
  TamanoPaso,
} from '../../../compartido/puente'

/** Todos los pasos de un camino, con sus ramas, en el orden en que se leen. */
export const enOrden = (pasos: PasoCamino[]): PasoCamino[] => pasos.flatMap((p) => [p, ...enOrden(p.ramas)])

/** Lo que sigue (FS-6): el primero sin hacer que la IA puede hacer; si no hay, el que te espera; si no queda nada, null. */
export function queSigue(pasos: PasoCamino[]): PasoCamino | null {
  const vienen = enOrden(pasos).filter((p) => p.marca === 'viene')
  return vienen.find((p) => p.espera === null) ?? vienen[0] ?? null
}

/**
 * Si el avance solo va a tomar algo de este camino (D-181 › 4): un paso que viene, `sola`, con un tamaño de los que
 * permite Ajustes y sin una pregunta que lo frene; como el motor (`pasosSolos`), que sin tamaño no lo toma.
 */
export function tieneParaSola(pasos: PasoCamino[], tamanos: readonly TamanoPaso[]): boolean {
  const puede = (p: PasoCamino) =>
    p.marca === 'viene' && p.espera === null && !!p.marcas?.sola && !!p.marcas.tamano
  const permitido = (p: PasoCamino) => puede(p) && tamanos.includes(p.marcas?.tamano as TamanoPaso)
  // Del camino, el motor solo ofrece el primero que se puede tomar, con sus ramas (D-243); las ramas de los de antes
  // también entran.
  for (const p of pasos) {
    if (enOrden(p.ramas).some(permitido)) return true
    if (puede(p)) return permitido(p)
  }
  return false
}

/**
 * Lo que dice el robot de un frente (D-181 › 4): `sola` si el avance solo va a tomar algo de él (prendido en Ajustes, en
 * el proyecto y en el frente, con un paso `sola` de un tamaño que Ajustes deja tomar), `apagada` si el usuario lo apagó
 * en ese frente; si no, null.
 */
export function avanceDelFrente(
  f: FrenteMapa,
  ruta: string,
  ajuste: AjusteAvance,
  apagados: AvanceApagado,
): 'sola' | 'apagada' | null {
  // Un frente hecho entra si le queda algo por hacer (D-193).
  if (f.error || (f.estado === 'en uso' && !queSigue(f.pasos))) return null
  if (apagados.frentes.some((x) => x.ruta === ruta && x.carpeta === f.clave)) return 'apagada'
  // Un frente en pausa lo pausó el usuario: el motor no lo toca (D-193).
  if (!ajuste.prendido || apagados.proyectos.includes(ruta) || f.estado === 'en pausa') return null
  return tieneParaSola(f.pasos, ajuste.tamanos) ? 'sola' : null
}

/** Cuántos frentes (sin archivar) tienen algo que el avance solo va a tomar: el robot de la pestaña Frentes (R-137). */
export const frentesConAvance = (
  frentes: FrenteMapa[],
  ruta: string,
  ajuste: AjusteAvance,
  apagados: AvanceApagado,
): number => frentes.filter((f) => avanceDelFrente(f, ruta, ajuste, apagados) === 'sola').length
