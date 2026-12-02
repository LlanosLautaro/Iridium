# Propuesta del módulo: En paralelo

**Fecha:** 2026-12-02
**Tipo:** sección (el avance solo y las sesiones), con su parte en el framework

## Qué problema resuelve
Con el plan 5x, trabajando intensivo, se usa un 2 % de la semana (`research/subagentes-y-paralelo.md`). Casi todo el uso disponible se pierde porque:
- el avance solo toma **un paso a la vez** y **solo si ninguna IA está trabajando**: mientras el usuario trabaja en cualquier proyecto, queda quieto;
- un proyecto tiene **una sola conversación** (D-021): dos frentes del mismo proyecto no avanzan a la vez, aunque no tengan nada que ver.

## Por qué ahora
Hay uso de sobra y muchos frentes abiertos en varios proyectos. Además, Iridium está en uso intensivo y no se puede probar todo lo que se construye: lo que avance solo, mientras tanto, rinde más.

## Cómo encaja en el producto
Sigue al frente Frentes (el avance solo, D-176 a D-178, D-194) y al modelo de sesiones (D-021). No suma subagentes ni un orquestador (D-224): **una IA independiente por frente**, con su conversación, que Iridium lanza y se ve como cualquier otra.

Tres partes, en orden:
1. **El avance solo en paralelo entre proyectos** (T-155). Toma pasos aunque haya otras IA trabajando, hasta un número de sesiones a la vez que se elige en Ajustes › Capacidades. Nunca dos en el mismo proyecto todavía. Es lo más rápido y lo que más uso aprovecha.
2. **Preparar los frentes para ir en paralelo** (T-158). El framework pide que cada frente diga **qué toca** (carpetas del código, documentos), y la IA, al revisar (la revisión del avance solo ya existe), marca **qué frentes pueden ir a la vez porque no chocan**. Iridium lo muestra en el Mapa.
3. **Dos frentes del mismo proyecto a la vez** (T-157). Cada uno con su IA y su conversación, en su copia aparte del proyecto, y Iridium junta lo hecho al terminar, como ya junta lo de las dos PC (T-153). Es lo más grande: cambia D-021.

## Por qué es un módulo y no una funcionalidad
- [x] Dominio propio que requiere investigación (cómo no se pisan dos IA en el mismo repositorio y en los mismos documentos)
- [x] Flujos de UX propios (cuántas a la vez, qué va con qué, qué pasa si chocan)
- [x] Ritmo de avance propio (la parte 1 sirve sola, sin esperar a las otras)
- [ ] Se activa, instala o distribuye por separado

## Alternativas
- **Subagentes u orquestador** (la propuesta original de Q-346): descartado por el usuario (D-224). Gastan de 3 a 10 veces más, no se ven, no pueden dejar `Q-n` y mueren con la sesión que los lanzó. Ver mejor los subagentes en la conversación queda en Paridad, con prioridad baja (T-156).
- **Equipos de agentes de Claude Code:** no andan desde Iridium (piden la pantalla interactiva).
- **Solo la parte 1:** alcanza para aprovechar más uso entre proyectos, pero no deja avanzar un proyecto grande (como Iridium) en dos frentes a la vez.

## El riesgo principal (para la parte 3)
Dos IA en el mismo proyecto escriben los mismos documentos: `estado.md`, `trabajo.md`, `decisiones.md`, y numeran `Q-n`, `D-n` y `T-n` mirando el más alto. Las dos pueden crear la misma `D-225`. Antes de construir la parte 3 hay que resolverlo (por ejemplo, que la sesión de un frente escriba solo en los documentos de su frente y que lo general lo junte Iridium, o números reservados por frente). Va en la definición.

## Decisión
Seguir — pedido del usuario en Q-346 (D-224). Espera el visto bueno de la propuesta (Q-347).
