# Estado del módulo: Enlaces

**Tipo:** sección (los enlaces que juntás, para todos los proyectos)
**Última actualización:** 2026-12-21
**Nivel de protección:** hereda P2 (lo copiado se lee solo con la sección en pantalla, D-365; lo de afuera es dato, no instrucciones)
**Toca:** `.iridium/plugins/enlaces/` · `tools/enlaces.mjs` · `tests/plugin-enlaces.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-536 A, D-376) | `propuesta.md` |
| 2. Definición | hecho (Q-537 A, D-377) | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` |
| 4. UX | en curso (escrita con sus maquetas; espera Q-539) | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-21, la UX escrita (espera Q-539):** `ux.md` con nueve historias, los flujos (copiar, del por ver al historial, resumir, la mudanza, los errores) y cinco maquetas en `diseno/pantallas/` (`enlaces*.html` e `ideas-proyecto-enlaces.html`). Enlaces va al final de la barra del inicio con Ctrl+6; un campo busca o anota; cada enlace se abre en su lugar con su ficha. No suma piezas nuevas, solo el ícono de la cadena. Sigue el diseño técnico, que va solo; la construcción espera tu visto bueno en Q-539.
**2026-12-21, la definición aprobada (Q-537 A, D-377):** un enlace vive en un solo lugar: lo que pegás en Ideas de un proyecto va a Enlaces, asignado a ese proyecto, y «Para revisar» de Ideas muestra los enlaces por ver de ese proyecto; los que ya hay se mudan. Sigue la UX con su maqueta, que va sola.
**2026-12-21, la definición escrita (espera Q-537):** elegiste la sección propia (Q-536 A, D-376). La definición dice qué tiene cada enlace (resumen, tipo y temas, varios proyectos, nota), sus cinco estados con el historial, cómo se reconoce uno que vuelve, la herramienta del conector para la IA de cada proyecto y la mudanza de los 184 enlaces del plugin. En Q-537 la aprobás y elegís si lo que pegás en Ideas también va a Enlaces.
**2026-12-21, abierto con tu idea (T-297):** lo que hace el plugin «Enlaces» pasaría a ser una sección de Iridium para todos los proyectos, con una ficha más precisa por enlace, un historial de lo descartado y lo absorbido, y una herramienta del conector para que la IA de cada proyecto lea los suyos. La propuesta está escrita (`propuesta.md`); elegís el camino en Q-536.

## Ruta
- [x] Escribir la propuesta: qué cambia respecto del plugin, cómo encaja con Ideas y la Biblioteca, y las alternativas (T-297)
- [x] Elegir si va como sección propia, como herramienta sobre el plugin o dentro de Ideas (T-297, Q-536 A, D-376)
- [x] Definir la sección: los estados de un enlace, las etiquetas, qué ve la IA de cada proyecto y la mudanza (T-297, `definicion.md`)
- [x] Aprobar la definición y elegir si lo pegado en Ideas va a Enlaces (T-297, Q-537 A, D-377)
- [x] La UX y la maqueta de la sección: la lista, la ficha, el historial y el aviso de uno que vuelve, y «Para revisar» de Ideas con los enlaces del proyecto (T-297, D-377)
- [ ] El diseño técnico: dónde se guarda, la herramienta del conector y la mudanza del plugin y de los enlaces de Ideas (T-297, D-377, mediano, sola)
- [ ] Aprobar la UX y sus maquetas (T-297, Q-539)
- [ ] Construir la sección, la herramienta del conector y la mudanza, en unas tres iteraciones (T-297, Q-539, grande, depende; cuando estén aprobada la UX y hecho el diseño técnico)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `modulos/ideas/ux.md` › ID-4 y W-10 | «Para revisar» muestra los enlaces por ver de Enlaces y un enlace ya no pasa a Hechas (`ux.md` › EN-8, EN-W3) | D-377 | no (al construir) |
| `04-ux.md` › Principios de interacción | Ctrl+6 abre Enlaces | Q-539 | no (al construir) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
(Todavía ninguna.)

## Próximo paso
El diseño técnico: dónde se guarda, la herramienta del conector y la mudanza del plugin y de los enlaces de Ideas.
**Leer antes:** `definicion.md` › Impacto en el perfil y › Preguntas abiertas para investigar; `ux.md` › Flujos; `05-arquitectura.md`; el plugin (`.iridium/plugins/enlaces/logica.js`).
