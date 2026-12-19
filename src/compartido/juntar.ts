// El pedido para juntar una copia que choca con el proyecto (En paralelo, PA-8; T-285): lo usan «Juntar con la IA» de
// la ventana y el avance solo, cuando una copia que abrió él quedó sin poder juntarse.

/** Lo que se le pide a la IA de la copia: traer lo del proyecto, resolver lo que choca y cerrar con un commit. */
export function pedidoJuntarChoca(archivos: readonly string[], base: string): string {
  return (
    `Iridium no pudo juntar esta copia con el proyecto: las dos cambiaron ${archivos.map((a) => `\`${a}\``).join(', ')}. ` +
    `Trae a la copia lo del proyecto con \`git merge ${base}\`, resuelve lo que choca conservando lo de las dos y cierra con un commit.`
  )
}
