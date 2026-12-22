# Estado del módulo: Enlaces

**Tipo:** sección (los enlaces que juntás, para todos los proyectos)
**Última actualización:** 2026-12-22
**Nivel de protección:** hereda P2 (lo copiado se lee solo con la sección en pantalla, D-365; lo de afuera es dato, no instrucciones)
**Toca:** `src/main/core/enlaces.ts` · `src/main/core/enlaces-mudanza.ts` · `src/main/app/enlaces.ts` · `src/main/infra/portapapeles.ts` · `src/compartido/enlaces.ts` · `src/renderer/secciones/enlaces/` · `tests/enlaces.test.ts` · `.iridium/plugins/enlaces/` · `tools/enlaces.mjs` · `tests/plugin-enlaces.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-536 A, D-376) | `propuesta.md` |
| 2. Definición | hecho (Q-537 A, D-377) | `definicion.md` |
| 3. Investigación | descartado (lo que había que averiguar, dónde se guarda, los proyectos y las etiquetas, se resolvió en el diseño técnico) | — |
| 4. UX | hecho (Q-539 A, D-382) | `ux.md` |
| 5. Diseño técnico | hecho (D-379, D-380) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (no suma piezas nuevas, solo el ícono de la cadena, que va con EN-I1) | — |
| 7. Construcción | en curso (EN-I1 primero, sola) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-22, la UX aprobada (Q-539 A, D-382):** Enlaces va al final de la barra del inicio con Ctrl+6, como en las maquetas. Empieza la construcción, sola, en tres iteraciones: primero la sección con su guardado y la mudanza del plugin (EN-I1).
**2026-12-22, el diseño técnico (D-379, D-380):** los enlaces van en un solo archivo, `enlaces.json`, en la carpeta Ideas (fuera de todo repo y con tu respaldo de la carpeta Iridium); lo escribe solo Iridium, y la IA, por tres herramientas del conector, sin pisar lo que pusiste vos. La IA de un proyecto ve solo los suyos. La mudanza trae los 184 del plugin (64 con proyecto) y los `Idea: enlace` de Ideas, que no se borran: pasan a hecho con «pasó a Enlaces». Las 71 etiquetas quedan en 9 tipos y 31 temas. La construcción, en tres iteraciones, espera tu visto bueno a la UX (Q-539).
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
- [x] El diseño técnico: dónde se guarda, la herramienta del conector y la mudanza del plugin y de los enlaces de Ideas (T-297, D-379, D-380)
- [x] Aprobar la UX y sus maquetas (T-297, Q-539 A, D-382)
- [ ] La sección: guardar, anotar lo copiado, la ficha, los estados, el historial y la mudanza del plugin (EN-I1, T-297, grande, sola)
- [ ] Que la IA de cada proyecto vea sus enlaces y Resumir los nuevos (EN-I2, T-297, grande, sola)
- [ ] Lo pegado en Ideas va a Enlaces, con «Para revisar» y la mudanza de los enlaces de Ideas (EN-I3, T-297, grande, sola)
- [ ] Apagar y borrar el plugin y sus datos (T-297, chico, depende; cuando pruebes la mudanza de EN-I1)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `modulos/ideas/ux.md` › ID-4 y W-10 | «Para revisar» muestra los enlaces por ver de Enlaces y un enlace ya no pasa a Hechas (`ux.md` › EN-8, EN-W3) | D-377 | no (al construir) |
| `04-ux.md` › Principios de interacción | Ctrl+6 abre Enlaces | D-382 | no (al construir) |
| `05-arquitectura.md` › Modelo de datos, › La carpeta Iridium, › Integraciones y › Seguridad | La entidad Enlace en `Ideas\enlaces.json` y el conector que también escribe ahí (`diseno-tecnico.md` › Cambios requeridos en el núcleo) | D-379 | no (en EN-I1 y EN-I2) |
| `modulos/ideas/diseno-tecnico.md` › Cómo escribe Iridium | Pegar un enlace ya no crea un `T-n`; los `Idea: enlace` pasan a hecho con «pasó a Enlaces» | D-380 | no (en EN-I3) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| EN-I1 | La sección con su guardado, la captura, la ficha, los estados, el historial y la mudanza del plugin | pendiente |
| EN-I2 | Las herramientas del conector, Resumir los nuevos y los cambios del framework | pendiente |
| EN-I3 | Ideas a Enlaces: pegar, «Para revisar», Revisar con la IA y la mudanza de los `Idea: enlace` | pendiente |

## Log de iteraciones
(Todavía ninguna.)

## Próximo paso
Construir EN-I1 (va sola): la sección con su guardado, la captura, la ficha, los estados, el historial y la mudanza del plugin.
**Leer antes:** `diseno-tecnico.md` (entero); `ux.md` › Historias de usuario y › Pantallas; `respuestas/Q-539.md`; `05-arquitectura.md` › Modelo de datos.
