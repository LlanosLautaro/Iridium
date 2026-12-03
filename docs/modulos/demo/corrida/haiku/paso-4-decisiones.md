# Registro de decisiones

> Cada decisión relevante, con su contexto y su porqué. Las decisiones no se borran: si una cambia, se agrega una nueva que la reemplaza y se marca la anterior como "reemplazada por D-XXX".

> **Ámbito:** "general" si afecta al proyecto completo, o el nombre del módulo. Una decisión de un módulo que cambia algo del núcleo (design system, arquitectura, perfil) es de ámbito general.

## Índice
| ID | Fecha | Ámbito | Hito/paso | Decisión | Estado |
|---|---|---|---|---|---|
| D-1 | 2026-12-03 | general | 0 — Idea cruda | La lista guarda lo anotado en el propio navegador (Q-1: A) | vigente |

## D-1 — La lista guarda lo anotado en el navegador
**Fecha:** 2026-12-03 · **Ámbito:** general · **Hito/paso:** 0 — Idea cruda

**Decisión:** la lista de compras guarda sus productos en el almacenamiento del navegador, así al cerrar y volver a abrir `index.html` siguen los ítems.

**Por qué:** una lista de compras se usa en varias visitas y perder lo anotado obliga a recargarla. Guardarlo en el navegador no requiere instalar nada ni cuentas.

**Consecuencia:** los datos quedan en ese navegador y ese equipo; no se sincronizan entre dispositivos ni se respaldan. Si eso importa más adelante, es una decisión nueva que reemplaza esta.
