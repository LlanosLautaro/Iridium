# Investigación del módulo: Skills

**Fecha:** 2026-10-30; completa el 2026-10-31 (Proyectos atrasados, D-068)

## Dónde están las skills en esta PC
- `C:\Users\usuario\.claude\skills\`:
  - `gestor-proyectos` y `hitos-desarrollo-app`: **enlaces** a `Skills/skills/`. Son las propias.
  - `impeccable`: **carpeta real**, copia de un tercero; llega además como complemento (`impeccable:impeccable`). Es la copia doble de D-014.
  - `synced/`: las que **bajan de la cuenta**; no se copian ni se editan.
  - `.trash/`: lo que se borró; no se muestra.
- `C:\Users\usuario\.claude\plugins\`: los **complementos** (`design`, `engineering`, `impeccable`…) con sus skills adentro; el catálogo está en `plugin-catalog-cache.json`.
- Cada skill es una carpeta con `SKILL.md`, que empieza con `name` y `description`: alcanza para la lista y para «qué hace».

## Lo que da Claude Code (Agent SDK 0.3.309, el que usa Iridium)
- Al empezar una sesión, el SDK informa las skills que cargó (`skills` y `plugins` en el mensaje de inicio). Sirve para comprobar la lista que arma Iridium leyendo carpetas, y para las que llegan de la cuenta sin que haya que entender su carpeta interna.
- `reload_skills`: vuelve a leer las skills en una sesión abierta; un cambio hecho en `Skills` se ve sin reiniciar.

## Apagar una skill en un proyecto
Existe: el ajuste `skillOverrides` (por nombre de skill: `on`, `name-only`, `user-invocable-only`, `off`). Puesto en `.claude/settings.json` del proyecto, apaga o esconde una skill solo ahí. Queda anotado para cuando el usuario quiera elegir skills por proyecto (fuera de la primera tanda, Q-83).

## Proyectos atrasados
La guía no tiene un número de formato, pero sí una **fecha**: desde el 2026-10-29 cada proyecto anota `**Formato de la guía:** AAAA-MM-DD` en su `docs/README.md`, y el `SKILL.md` dice cuál es el vigente («El formato vigente de esta guía es el del **2026-10-29**», en "Formato de la documentación"). Además, un proyecto atrasado se puede marcar a mano con el bloque «Actualización de formato pendiente» en su `CLAUDE.md` (`actualizar-formato.md` de la guía).

Lo que hay en la carpeta de proyectos (2026-10-31):
| Proyecto | `docs/estado.md` | Formato en `docs/README.md` | Bloque en `CLAUDE.md` | Ficha |
|---|---|---|---|---|
| otra app | sí | 2026-10-16 | no | en desarrollo |
| otra app | sí | 2026-10-16 | no | en desarrollo |
| otro proyecto | sí | — | sí | idea |
| Centro de Desarrollo (Iridium) | sí | 2026-10-29 | no | en desarrollo |
| el gestor anterior | sí | 2026-10-16 | no | descontinuado, archivado |
| otro proyecto | sí | — | sí | reemplazado por otro proyecto |
| Ideas, otros proyectos, otro proyecto, Scripts, Skills, otro proyecto | no | — | — | — |

Opciones que se le ofrecieron al usuario (Q-89): un número de formato, comparar con la plantilla o solo el bloque a mano. Eligió el número, pero en un archivo que lea la app y no la IA al empezar. La línea de `docs/README.md` ya es eso, con una fecha en lugar de un número (D-068): sin cambiar la guía, hoy salen atrasados otras apps y otro proyecto (el Gestor y otro proyecto no, porque están archivados o reemplazados).

## Qué se puede traer a la carpeta Skills (2026-12-05, T-44)
Repaso de lo que hoy baja de la cuenta y de la copia local, con la licencia de cada una (el `LICENSE.txt` de la copia en la PC y el del repositorio público de su autor, mirados hoy). Lo que se trae es una copia local en `Skills/skills/`, enlazada desde la carpeta de Claude como antes eran las propias; después se quita de la cuenta.

**Cambió desde D-014:** las skills de Word, PDF, PowerPoint y Excel ya no son «todos los derechos reservados». Su `LICENSE.txt` en la PC y en el repositorio público de Anthropic (`github.com/anthropics/skills`) es Apache 2.0: se pueden traer como las demás.

| Skill | De dónde baja hoy | Licencia | Propuesta |
|---|---|---|---|
| `impeccable` | dos copias: la local (4.5.0) y el complemento de la cuenta (4.13.1, con agentes y hook) | Apache 2.0 (Paul Bakaus) | **Traer** la 4.13.1 del repositorio y dejar una sola copia |
| `skill-creator` | la cuenta | Apache 2.0 | **Traer** |
| `docx`, `pdf`, `pptx`, `xlsx` | la cuenta | Apache 2.0 (ahora) | **Traer** |
| De `engineering`: `debug`, `testing-strategy`, `tech-debt`, `architecture`, `system-design`, `documentation` | complemento de la cuenta | Apache 2.0 (`github.com/anthropics/knowledge-work-plugins`) | **Traer**: sirven a la IA en cualquier proyecto. `architecture` y `testing-strategy` se cruzan con los hitos 5 y 8, pero el framework manda (dice el formato) y ellas aportan el cómo |
| De `engineering`: `code-review`, `standup`, `incident-response`, `deploy-checklist` | complemento de la cuenta | Apache 2.0 | **No**: `code-review` ya viene en Claude Code; las otras son de equipos y de conectores (Slack, Linear, PagerDuty) que no usás |
| De `design`: `accessibility-review` | complemento de la cuenta | Apache 2.0 | **Traer**: la revisión de accesibilidad no la cubre `impeccable` con tanto detalle |
| De `design`: `design-critique`, `design-system`, `ux-copy`, `design-handoff`, `user-research`, `research-synthesis` | complemento de la cuenta | Apache 2.0 | **No**: las tres primeras hacen lo mismo que `impeccable` (dos formas de hacer lo mismo); las otras son para pasarle el diseño a otro equipo o entrevistar usuarios |
| `chrome-browser`, `computer-use`, `built-in-browser`, `artifact-emulator` | la cuenta | Anthropic, todos los derechos reservados: prohíbe sacar copias | **No se pueden traer**: siguen desde la cuenta (la excepción de D-014). Las dos últimas solo sirven en la app de escritorio de Claude o en la nube, no en Iridium |
| `deep-research`, `docs` | la cuenta | sin licencia (todos los derechos reservados) | **No**: dependen de subagentes de la nube y del conector Claude Docs; D-014 ya las sacaba |

Lo que queda para traerlas (T-44, en la carpeta Skills): copiar cada una con su `LICENSE.txt` y la fecha y el origen en el `README.md` de Skills, enlazarlas desde la carpeta de Claude, sacar la `impeccable` 4.5.0 y pedirte que quites de la cuenta los complementos `design`, `engineering` e `impeccable` y las skills traídas, para que no bajen dos veces.
