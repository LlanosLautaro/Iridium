# Propuesta del módulo: OpenAI

**Fecha:** 2026-12-02
**Tipo:** sección (un segundo motor detrás de la misma frontera, D-025)
**Origen:** T-175 (pedido del 2026-12-02, para ya)

## Qué problema resuelve
Hoy Iridium trabaja solo con Claude. Si se agota su uso, si un trabajo sale mejor con otro modelo o si otra persona usa Iridium con su cuenta de ChatGPT, no hay alternativa. Se trata de poder elegir **Codex (OpenAI)** en un chat de proyecto y que trabaje **como trabaja Claude**: lee `estado.md`, sigue el framework, deja sus `Q-n`, pasa el control, avanza solo y usa la PC.

## Por qué ahora
Lo pidió el usuario para ahora o mañana. Y empuja otra cosa que ya estaba en camino: que lo que sabe Iridium (el framework y la biblioteca) no dependa de una IA (T-176).

## Cómo encaja en el producto
- La arquitectura ya lo previó: todo lo de Claude está detrás de la **frontera del motor** (`main/motor/`, D-007, D-025), y lo exclusivo de Claude está listado. Codex entra como un segundo motor detrás de la misma interfaz; las secciones no cambian.
- El framework llega igual: las skills de Iridium cargan en Codex (S-10) y la instrucción de Iridium va como instrucción de la sesión.
- Paridad (T-140) gana algo gratis: Codex marca qué texto es «en el camino» y cuál es la respuesta final.

## Por qué es un módulo y no una funcionalidad
- [x] Dominio propio que requiere investigación (otro protocolo, otra cuenta, otro uso)
- [ ] Flujos de UX propios (pocos: elegir la IA y ver con cuál se habla)
- [x] Ritmo de avance propio
- [x] Se activa por separado (solo aparece si hay una cuenta de ChatGPT en la PC)

## Alternativas
| Opción | Ventajas | Desventajas |
|---|---|---|
| **A) Codex con la cuenta de ChatGPT** (el App Server, recomendada) | Usa la suscripción, como Claude; es el mismo agente que la app de Codex (lee, edita, corre comandos, conectores, uso de la PC); da el uso, los modelos y las conversaciones sin gastar; no hay que instalar nada aparte | Su protocolo se marca experimental: se fija la versión y se prueba al subirla |
| B) La API de OpenAI con una clave | Estable y documentada | Pago por uso; no es un agente: Iridium tendría que hacer él mismo leer, editar y correr comandos. Semanas, no días |
| C) El Codex SDK (la librería chica) | Lo más simple | No da el uso, los modelos, iniciar sesión ni frenar con prolijidad: habría que pasar al App Server igual |

Detalle y prueba: `../../research/codex-app-server.md` (S-10).

## Decisión
Seguir con A, si el usuario lo aprueba (Q-363).
