# Instrucciones para la IA

Este proyecto se trabaja desde Iridium con su framework (la skill `iridium`): el método, los formatos y el cierre de cada sesión están ahí. Toda la documentación está en `docs/`. Desde OR-I1 el framework vive en este repo (`recursos/plugins/iridium/skills/iridium/`) y es parte del producto; su `SKILL.md` es un índice con tope de tamaño: lo largo de un formato va en `formatos/` y el método, en `referencias/` (D-431).

## Al empezar cada sesión
1. Lee `docs/estado.md` y solo lo que indique su **Próximo paso**.
2. Antes de tocar código, lee `docs/05-arquitectura.md` y las decisiones vigentes en `docs/decisiones.md`.
3. Si vas a trabajar en un frente, lee también `docs/modulos/<nombre>/estado.md` y su diseño técnico.
4. Si vas a trabajar en un área con conocimiento de dominio, revisa `docs/research/`.

## Reglas propias de este proyecto
- Los estilos salen del design system: los tokens de `docs/diseno/tokens.css` (el negro, único tema, D-104) y las piezas de `docs/diseno/piezas.css`, que la app tiene en `src/renderer/estilos/piezas.css`; la base, en `src/renderer/estilos/base.css`. El control de estilos (`tests/estilos.test.ts`) marca un color escrito o una pieza rehecha en una sección.
- La lógica de dominio va separada de la interfaz, como define la arquitectura.
- Un pedido a la IA desde una sección nunca se manda solo ni con un cuadro propio: queda citado en la conversación del proyecto (`citar`) y lo manda el usuario, en ese chat o en uno nuevo (D-196).
- El framework (`recursos/plugins/iridium`) se cambia junto con lo que Iridium lee y su control (D-086, D-092): un formato nuevo o distinto va en el mismo cambio que el lector, el control y sus pruebas.
- Un error de formato que se repite se arregla en el framework y en el control, nunca con un parche en un proyecto.
- Al proponer herramientas o alternativas, primero las que corren en la PC; marcá lo que depende de la nube (el usuario prefiere todo local).
- Al cerrar un frente, subí el número del medio del `version` del `package.json` (1.0.0 → 1.1.0) en el mismo commit; el primero, solo con el ok del usuario (D-182).
- Los otros proyectos del usuario no se modifican desde acá sin que lo pida.
- El repo no nombra los otros proyectos del usuario ni su carpeta de proyectos (D-082): los proyectos que Iridium muestra son datos de quien lo usa, no parte del producto. Las pruebas y muestras usan nombres neutros (Alfa, Beta, Gamma…).

## Proyecto
- **Nombre:** Iridium (D-033); la carpeta se sigue llamando «Centro de Desarrollo».
- **Qué es:** una plataforma de desarrollo personal donde el usuario dirige con sus ideas y la IA desarrolla y lo orienta: proyectos, plan, diseño, preguntas pendientes y el puente PC–celular en un solo lugar.
- **Stack:** Electron + TypeScript + React (D-028; detalle en `docs/05-arquitectura.md`).
- **Scripts del usuario:** `docs/scripts.md`.
- **GitHub:** `LlanosLautaro/Iridium`, privado (D-070); empezó de nuevo con un solo commit el 2026-11-04 (D-084; el historial viejo está en `Respaldo de Iridium`, fuera de la carpeta de proyectos). Se trabaja en `dev` y se sube (`git push`) después de cada commit; `main` es lo que está en la app de uso diario. Las versiones para compartir se publican ahí con `pnpm publicar` (D-085).
- **Qué prueba cada encargo** (D-483): los tipos, el lint y las pruebas de lo que tocó, antes de cerrar; la suite completa no, y su evaluador tampoco la pide. Cuáles son: `node tools/pruebas-de-lo-tocado.mjs` mira lo que cambió desde `dev` y escribe la orden para `correr` (las pruebas que cambiaste y las que usan directo, o nombran, un archivo que cambiaste). Suma a mano las de lo que sabes que depende de tu cambio.
- **Las completas** (`pnpm test`) las corre Iridium sola cada 5 encargos juntados, o apenas se junta uno que cambió algo que usa toda la app: las rutas de `pruebas.antes` en `.proyecto.json` (las dependencias, la configuración de las pruebas y de los tipos, `tests/preparar/` y los pocos archivos de `src/` de los que depende casi todo y que casi nunca cambian). En rojo, repite solo lo que falló y, si vuelve a fallar, le encarga el arreglo al frente que lo rompió. Cuántos van y cómo salió la última: Frentes › Ahora.
- **Cómo correr los tests:** `pnpm test` (Vitest: reglas, casos de uso y disco; `pnpm cobertura`, lo mismo midiendo la cobertura; las de más de un minuto van en partes que corren a la vez: `npx vitest run tests/pa16-encargos` corre todas); `pnpm velocidad` (las que miden cuánto tarda algo, de a una: ahí se exige el tiempo y en `pnpm test` solo el resultado; con `sola: true` en `correr`, y si tocas lo que miden; una nueva usa `tests/preparar/velocidad.ts`); `pnpm e2e` (arma y abre la app con el motor falso, Playwright); `pnpm typecheck` y `pnpm lint`. Lo del celular (`movil/`), además en el teléfono emulado (`docs/herramientas-ia.md` › La app del celular).
- **Herramientas de la IA y variables para probar:** en `docs/herramientas-ia.md`; leelo antes de usar algo de `tools/` o de probar con variables (`IRIDIUM_…`).
