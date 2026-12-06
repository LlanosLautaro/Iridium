# Estado del módulo: Tienda

**Tipo:** sección (una tienda pública para las apps hechas con Iridium; T-182)
**Última actualización:** 2026-12-06
**Nivel de protección:** hereda P2 (puede subir: publica hacia afuera; se ve en la propuesta)
**Toca:** nada fuera de su carpeta

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (D-281) | `propuesta.md` |
| 2. Definición | en curso (escrita; espera Q-433) | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-04 (D-272)** con T-182: un lugar público donde cada proyecto hecho con Iridium publica su app (su ficha, capturas y la versión para bajar) y una sección para verlas e instalarlas. Empieza por la propuesta.

**2026-12-05, la propuesta** (avance solo): escrita en `propuesta.md`, con cuatro cosas para elegir: qué se publica (la app armada, también el proyecto o también plugins), dónde vive (un repo público que es solo el catálogo, todo en ese repo o adentro del de Iridium), quién sube (solo el usuario, otros con su visto bueno o cualquiera) y cómo se cuida lo privado (nada sale solo, vista previa y un repaso automático que frena si encuentra rutas, nombres de otros proyectos o claves). Recomendado: la app armada, un repo-catálogo y solo el usuario. Espera Q-409.

**2026-12-05, el avance solo tomó la definición antes de Q-409**: el paso no nombraba la pregunta y por eso parecía libre. No la escribí (el alcance es tuyo); ahora el paso cita Q-409 y espera tu respuesta: con ella, va solo.

**2026-12-06, la definición** (avance solo): escrita en `definicion.md` con el mínimo de D-281. Must: el repo-catálogo público (se crea una vez, con tu ok), **Publicar en la tienda** desde cada app de escritorio que ya publica sus versiones (si no, cita el pedido a la IA del proyecto), con vista previa y el repaso de privacidad que frena sin «publicar igual»; la sección **Tienda** con **Instalar** (comprueba la huella del instalador) y **Sacar de la tienda**. Sigue P2, con condiciones para Instalar. Tres términos nuevos al glosario. Falta tu visto bueno y quién ve la sección: Q-433.

## Ruta
- [x] Escribir la propuesta: qué se publica (la app armada, el proyecto o también plugins), dónde vive, quién sube y cómo se cuida que no salga nada privado (D-082), con opciones (T-182)
- [x] Elegir el alcance de la tienda: el mínimo (T-182, Q-409, D-281)
- [x] Escribir la definición con el alcance elegido (T-182, Q-409)
- [ ] Investigar cómo guardan sus fichas otros catálogos y cómo revisar un instalador por dentro (T-182, mediano, sola)
- [ ] Diseñar cómo se publica con vista previa y cómo se ve la Tienda (T-182, Q-433, mediano, sola)
- [ ] Escribir el diseño técnico: la ficha del catálogo, el repaso y la instalación (T-182, mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Tienda, Ficha de la tienda, Repaso de privacidad | D-281 | sí (2026-12-06) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones

## Próximo paso
Puede ir solo: investigar cómo guardan sus fichas otros catálogos en GitHub y cómo revisar un instalador por dentro (`definicion.md` › Preguntas abiertas para investigar), con las notas en `docs/research/`; la UX espera Q-433 (visto bueno de la definición).
**Leer antes:** `definicion.md`, `propuesta.md` › Las cuatro cosas para elegir.
