// El pedido para juntar una copia que choca con el proyecto (En paralelo, PA-8; T-285): lo usan «Juntar con la IA» de
// la ventana y el avance solo, cuando una copia que abrió él quedó sin poder juntarse.

const listaCorta = (xs: readonly string[]) =>
  xs.length > 12 ? `${xs.slice(0, 12).join(', ')} y ${xs.length - 12} más` : xs.join(', ')

/** Traer lo del proyecto a mano: sin mirar el final de línea, o las listas quedan enteras dos veces (T-385). */
export const traerAMano = (base: string) => `git merge ${base} -Xignore-cr-at-eol`

/** Cómo sigue la IA cuando la unión dejaría códigos repetidos (T-385). */
export function comoSacarRepetidos(
  archivos: readonly string[],
  repetidos: readonly string[],
  base: string,
): string {
  return (
    `al juntar tu copia con el proyecto quedarían códigos repetidos en ${archivos.map((a) => `\`${a}\``).join(' y ')}: ` +
    `${listaCorta(repetidos)}. No entró nada. Mira cada uno en tu copia y en el proyecto ` +
    `(${archivos.map((a) => `\`git show ${base}:${a}\``).join(' y ')}). Si son dos cosas distintas, dale otro número a la tuya, con ` +
    '`iridium-numero`, también donde la citas. Si es la misma, trae lo del proyecto a tu copia con ' +
    `\`${traerAMano(base)}\` y deja una sola, con lo que cambió cada lado. Guarda con un commit`
  )
}

/** Por qué no se juntó una copia, para la ventana. */
export function porQueNoSeJunto(c: { archivos: readonly string[]; repetidos?: readonly string[] }): string {
  return c.repetidos?.length
    ? `quedarían códigos repetidos (${listaCorta(c.repetidos)})`
    : `las dos cambiaron ${c.archivos.map((a) => `«${a}»`).join(', ')}`
}

/** Lo que se le pide a la IA de la copia: traer lo del proyecto, resolver lo que choca y cerrar con un commit. */
export function pedidoJuntarChoca(
  archivos: readonly string[],
  base: string,
  repetidos: readonly string[] = [],
): string {
  if (repetidos.length)
    return `Iridium no pudo juntar esta copia: ${comoSacarRepetidos(archivos, repetidos, base)}: Iridium la junta con el proyecto.`
  return (
    `Iridium no pudo juntar esta copia con el proyecto: las dos cambiaron ${archivos.map((a) => `\`${a}\``).join(', ')}. ` +
    `Trae a la copia lo del proyecto con \`${traerAMano(base)}\`, resuelve lo que choca conservando lo de las dos, compila y prueba que ande todo junto y cierra con un commit.`
  )
}

/**
 * Lo que se le pide a la IA de una copia que ya tiene lo nuevo del proyecto (D-415). El commit es la señal de que se
 * probó: sin él, la copia no entra.
 */
export function pedidoProbarJunto(archivos: readonly string[]): string {
  const cuales = archivos.slice(0, 8).map((a) => `\`${a}\``)
  const mas = archivos.length > 8 ? ` y ${archivos.length - 8} más` : ''
  return (
    `Mientras trabajabas, el proyecto cambió por otro lado (${cuales.join(', ')}${mas}) e Iridium ya lo trajo a esta copia. ` +
    'Compila y prueba que lo de las dos ande junto, y corrige lo que falle. No empieces otro paso. Cierra siempre con un ' +
    'commit que diga qué probaste, aunque no haya nada que corregir (`git commit --allow-empty`): con él, Iridium la ' +
    'junta con el proyecto.'
  )
}
