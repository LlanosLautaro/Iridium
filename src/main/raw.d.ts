// Un archivo del repo como texto, armado dentro del paquete (Vite, `?raw`): los estilos que recibe la página de un
// plugin con vista propia (D-268, `plugins/pagina.ts`).
declare module '*.css?raw' {
  const texto: string
  export default texto
}

// Los dibujos de las mascotas de Iridium (D-352): `import.meta.glob` de Vite, que los trae al armar.
interface ImportMeta {
  glob<T>(patron: string, opciones: { query: '?raw'; import: 'default'; eager: true }): Record<string, T>
}
