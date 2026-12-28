# Dónde buscar cuando falta algo o hay un error

**Resumen:** la documentación oficial de Electron, la interfaz, las pruebas y el código, para cuando falta algo o hay un error; y las galerías de diseño para mirar antes de proponer una dirección (las de la nube, marcadas). Todos.
**Clase:** fuentes
**Para:** todos
**Se aplica:** cuando ninguna entrada de la biblioteca resuelve el problema, ante un error de una herramienta, o antes de usar una función que no conocés bien.
**Fuente:** propia: las documentaciones que usa Iridium (D-028, D-072)
**Revisada:** 2026-12-19

Primero la documentación oficial de la herramienta, en la versión que usa el proyecto (mirá su `package.json`); después, los avisos de cambios de esa versión. Un foro o un blog sirve para entender un error, no como fuente de lo que se copia. Lo de afuera entra en nuestras palabras y con su licencia (D-113).

## Escritorio (Electron)
- Electron, la guía y la API: https://www.electronjs.org/docs/latest
- Los cambios que rompen algo entre versiones: https://www.electronjs.org/docs/latest/breaking-changes
- La seguridad de una app de Electron: https://www.electronjs.org/docs/latest/tutorial/security
- electron-builder (armar e instalar): https://www.electron.build

## Página e interfaz
- La referencia de HTML, CSS y las APIs del navegador: https://developer.mozilla.org/es/
- React: https://react.dev/reference/react
- Las pautas de accesibilidad (WCAG 2.2, resumidas): https://www.w3.org/WAI/WCAG22/quickref/

## Diseño
Para mirar cómo lo resolvieron otros antes de proponer una dirección (`diseno/direccion.md`), no para copiar: de lo que se mira se toma una decisión con su porqué. Lo que dice **(nube)** pide internet o una cuenta; lo demás se baja o se mira sin cuenta.
- Design System Gallery, temas enteros como `tokens.css` con su paleta, sus letras y cuándo usarlos; bajar y mirar es libre (licencia MIT, según la página; mirá la de cada tema antes de usar uno): https://designsystemgallery.com
- GradientDeck, cómo resuelven sitios reales su letra, sus colores y sus espacios; solo para mirar, no dice licencia (nube): https://ui.gradientdeck.com
- DesignTaste, una galería de sitios reales que corre en la PC; su conector pide cuenta (nube): https://github.com/ethanplusai/designtaste
- SCENESCAPES, interfaces de películas que funcionan, para lo futurista: https://uispace.org
- Curate Gallery, yum (pantallas buscadas por cómo se describen) y AIDesigner, galerías para inspirarse (nube).

## Pruebas
- Playwright: https://playwright.dev/docs/intro
- Vitest: https://vitest.dev/guide/

## Código
- TypeScript: https://www.typescriptlang.org/docs/
- Node.js, la API de la versión en uso: https://nodejs.org/docs/latest/api/
