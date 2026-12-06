# Estado del módulo: Apariencia y ajustes

**Tipo:** sección
**Última actualización:** 2026-12-05
**Nivel de protección:** hereda P2 (no suma nada que salga de la PC).
**Toca:** `src/renderer/marco/ajustes/Apariencia.tsx` · `src/renderer/estilos/base.css` · `docs/diseno/tokens.css`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-84) | `propuesta.md` |
| 2. Definición | hecho (D-065) | `definicion.md` |
| 3. Investigación | descartado (alcanza con mirar las apps de referencia en la UX) | — |
| 4. UX | hecho (maqueta `docs/ui/vista-ajustes.html`) | `ux.md` |
| 5. Diseño técnico | hecho | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho: tema Carbón (D-066) y la ventana flotante | `06-ui.md`, `DESIGN.md`, `docs/ui/tokens.css` |
| 7. Construcción | hecho (AP-I1 aprobada, Q-88) | `07-construccion.md` › AP-I1 |
| 8. Calidad | hecho (con el hito 8, `08-calidad.md`; portón aprobado en Q-108) | este archivo |
| 9. Lanzamiento | hecho (con el hito 9, `09-lanzamiento.md`; portón aprobado en Q-111) | este archivo |

## En qué estamos ahora
AP-I1 está aprobada (Q-88): la ventana de Ajustes, los dos temas, los nombres y el tono funcionan, y las descripciones de Conciso y Proactivo quedaron bien. La construcción terminó y la calidad pasó con el hito 8 (los dos temas revisados, Q-108). Lanzado con el hito 9 (Q-111, 2026-11-02): el módulo está en uso y sigue con la operación del proyecto (hito 10).
**2026-12-05:** la maqueta del tema propio (T-75, D-134) está en Diseño, sección Apariencia (propuesta), en sus tres estados: sin tema (**Hacer mi tema con la IA**), activo (**Editar con la IA** y **Quitar**; el Acento queda apagado porque lo elige el tema) y con un aviso de contraste (los colores que no se leen se ven como en el negro, con **Pedirle a la IA que lo arregle**, que lo deja citado en la conversación del tema, D-196). Espera tu visto bueno en Q-418; después se construye.

## Ruta
- [x] Elegir el tamaño de la letra y el zoom
- [x] Poner tu nombre y el de la IA
- [x] Pasar Iridium al negro, como único tema
- [x] La maqueta de Ajustes › Tu tema, para que apruebes cómo se ve (T-75, Q-418)
- [ ] Hacer tu propio tema con tokens, desde Ajustes, con un interruptor para prenderlo y apagarlo (T-75, D-298, grande, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `06-ui.md`, `DESIGN.md`, `docs/ui/tokens.css` | De un solo tema a dos: Iridium y Carbón (reemplaza esa parte de D-029) | D-066 | sí |
| `05-arquitectura.md` › Modelo de datos, La interfaz `Motor` y Abrir la app | `config.json` suma `tema`, `nombreUsuario`, `nombreIa` y `tono`; los estilos y el tono en el motor; el tema antes de la primera pintura | D-065, D-067 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| AP-I1 | La ventana de Ajustes (⚙ y `Ctrl+,`) con Perfil, IA (nombre y tono) y Apariencia (Iridium o Carbón), guardada en `config.json`, el tema sin parpadeo al abrir y el tono en las sesiones (AJ-1 a AJ-3) | hecho, aprobada por el usuario (Q-88) |

## Próximo paso
Construir el tema propio (T-75), con un interruptor en lugar de Quitar (Q-418 B, D-298): la carpeta `Tema` con `tema.css`, la guía armada de `tokens.css` y sus instrucciones para la IA, y Ajustes › Apariencia › Tu tema como en la maqueta.
**Leer antes:** `decisiones.md` › D-134, `docs/diseno/pantallas/ajustes-tema*.html` y la respuesta de Q-418.
