# Propuesta del módulo: Agentes

**Fecha:** 2026-12-13
**Tipo:** sección (el agente que revisa, prueba y critica lo que hizo la IA, y cómo se ven sus críticas)

## Qué problema resuelve
La IA que hace el trabajo juzga mal lo suyo, sobre todo en diseño: tiende a darlo por bueno. El evaluador aparte (D-341, PR-I4 en Preguntas) ya comprueba cada iteración con la app antes de tu prueba, pero solo mira si anda, no si se entiende o si se ve bien. Y lo que encuentra no se ve fuera del informe.

## Por qué ahora
Con el evaluador andando, la pregunta siguiente es cuánto más crítica vale la pena y cuánto cuesta (charla del 2026-12-13, D-342). Las pruebas tuyas que fallaron (Q-491) fueron por entender o gustar: justo lo que un crítico de UI/UX vería antes que vos.

## Cómo encaja en el producto
- **Un solo crítico con lentes** (D-342): funcional siempre; UI/UX si la iteración tocó una pantalla; el código (la DX de la próxima IA) al cerrar un frente, en su paso de Calidad; y una línea para las pruebas («¿cada criterio tiene una prueba automática que fallaría si se rompe?»).
- **Por lo que pasa, nunca por reloj:** una iteración con algo para ver, el cierre de un frente, la ronda de UX. Así no gasta cuota de más.
- **A la vista como el avance solo:** cada pasada queda en una conversación propia y en el registro del avance solo, con un chip de color que lo identifica como el agente de revisiones, pruebas y críticas.
- **Calibrado por vos:** cuando una prueba tuya falla en algo que el crítico dio por bueno, eso vuelve a su lista.
- **Con Diseño:** la lista de UI/UX se apoya en el design system y, cuando exista, en el repositorio de referencias de Diseño.
- Trabaja siempre una IA por vez: el crítico no reparte el trabajo, lo mira.

## Por qué es un módulo y no una funcionalidad
- [x] Dominio propio que requiere investigación (`research/desarrollo-con-agentes-2026.md`, `research/subagentes-y-paralelo.md`)
- [x] Flujos de UX propios (la conversación del crítico, su chip, el registro)
- [x] Ritmo de avance propio (primero se mide, después crece)
- [ ] Se activa, instala o distribuye por separado

## Alternativas
- Críticos separados (UI/UX, DX, pruebas), cada uno con su disparador: más caros y se pisan (D-342 › B).
- Quedarse con el evaluador de hoy: es lo que se mide primero; el frente crece solo si los números lo justifican.

## Decisión
Seguir (D-342): primero medir el evaluador, después el crítico con la lista de UI/UX y sus críticas a la vista.
