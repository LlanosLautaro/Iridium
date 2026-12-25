// El pedido para juntar una copia que choca con el proyecto (En paralelo, PA-8; T-285): lo usan «Juntar con la IA» de
// la ventana y el avance solo, cuando una copia que abrió él quedó sin poder juntarse.

/** Lo que se le pide a la IA de la copia: traer lo del proyecto, resolver lo que choca y cerrar con un commit. */
export function pedidoJuntarChoca(archivos: readonly string[], base: string): string {
  return (
    `Iridium no pudo juntar esta copia con el proyecto: las dos cambiaron ${archivos.map((a) => `\`${a}\``).join(', ')}. ` +
    `Trae a la copia lo del proyecto con \`git merge ${base}\`, resuelve lo que choca conservando lo de las dos, compila y prueba que ande todo junto y cierra con un commit.`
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
