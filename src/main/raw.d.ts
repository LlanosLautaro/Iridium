// Un archivo del repo como texto, armado dentro del paquete (Vite, `?raw`): los estilos que recibe la página de un
// plugin con vista propia (D-268, `plugins/pagina.ts`).
declare module '*.css?raw' {
  const texto: string
  export default texto
}
