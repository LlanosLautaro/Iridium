# Propuesta del módulo: Enlaces

**Fecha:** 2026-12-21
**Tipo:** sección

## Qué problema resuelve
El plugin «Enlaces» (T-283, D-365) anota cada enlace que copiás y te deja revisarlos de a uno y asignarlos a un proyecto. Pero vive dentro del proyecto Iridium y sus datos quedan encerrados ahí:

- **Muchos enlaces son de otros proyectos** (de los 184 guardados el 2026-12-21, 64 ya están asignados, y la mayoría a proyectos que no son Iridium), y la IA de esos proyectos no los ve: para usarlos hay que copiarlos a mano.
- **El resumen y las etiquetas son cortos y sueltos** (`resumenes.json`, que escribe la IA cuando se le pide): sirven para reconocer un enlace, no para decidir si sirve sin abrirlo.
- **Borrar es perder.** Un enlace que se descartó o que ya se usó desaparece; si vuelve a aparecer meses después, no hay forma de saber que ya se miró ni qué se concluyó.

## Qué propone
Una sección de Iridium, en el inicio (al lado de Ideas y la Biblioteca), que reemplaza al plugin:

1. **Capturar como hoy:** con la sección en pantalla, cada enlace copiado se anota (el mismo cuidado de D-365: fuera de la pantalla no lee lo copiado).
2. **Cada enlace con su ficha:** un resumen de mediana intensidad (qué es, qué tiene de útil, en qué se parece a lo que ya hay), etiquetas de un vocabulario común (tipo: herramienta, guía, inspiración, librería…; tema: diseño, agentes, 3D…), uno o varios proyectos, la nota tuya y de dónde salió.
3. **Lo consultan todos los proyectos:** el conector suma una herramienta (como `biblioteca_buscar`) para que la IA de cualquier proyecto pida «los enlaces de este proyecto» o «los de tal etiqueta». Así, la IA de un proyecto que tiene enlaces asignados los lee directamente al diseñar o investigar, sin que se los pases.
4. **Un historial que no se borra:** cada enlace tiene un estado (por ver, visto, en uso, absorbido —ya se sacó lo que servía, a qué idea o decisión fue—, descartado —con el porqué—). Lo absorbido y lo descartado sale de la lista de todos los días pero sigue en la búsqueda; si copiás un enlace que ya estuvo, la sección te dice «ya lo tuviste: descartado el 2026-12-20 porque…».
5. **El resumen lo escribe la IA cuando vos lo pedís:** un botón «Resumir los nuevos» que deja el pedido citado en una conversación (D-196), para que gaste uso solo cuando vos lo decidís.

## Por qué ahora
El capturador ya se usa (184 enlaces en cuatro días) y la asignación a proyectos ya está: cuanto más crece, más cuesta mudarlo y más se pierde lo que no tiene historial.

## Cómo encaja en el producto
- **Con Ideas:** Ideas tiene «Para revisar» por proyecto (`Idea: enlace` en su `trabajo.md`). Hay que decidir si esos enlaces también entran a la sección nueva (un solo lugar para todos los enlaces) o siguen aparte. Lo propone la definición.
- **Con la Biblioteca:** la Biblioteca es lo que Iridium sabe, curado y probado; Enlaces es lo que vos juntás, sin curar. Un enlace puede «absorberse» en una entrada de la Biblioteca.
- **Con Plugins:** el plugin «Enlaces» se retira cuando la sección lo reemplace, con sus enlaces, notas, proyectos y resúmenes mudados. Los dos permisos que sumó (portapapeles y navegador) siguen sirviendo a otros plugins.
- **Dónde se guarda:** fuera del repo (D-082: los enlaces y los proyectos son datos tuyos), en la carpeta de datos de Iridium o en la carpeta `Ideas`, como las ideas sueltas. Lo decide el diseño técnico.

## Por qué es un módulo y no una funcionalidad
- [ ] Dominio propio que requiere investigación
- [x] Flujos de UX propios (capturar, revisar, resumir, asignar, archivar, buscar)
- [x] Ritmo de avance propio
- [ ] Se activa, instala o distribuye por separado

## Alternativas
- **Sumar al plugin solo la herramienta del conector** que lea `resumenes.json`: lo más rápido (una iteración chica), pero los enlaces siguen dentro del proyecto Iridium, sin historial y sin vocabulario común.
- **Meterlo en Ideas:** los enlaces del capturador pasan a «Para revisar» de cada proyecto. Sin sección nueva, pero los enlaces sin proyecto no tienen dónde ir, cada enlace vive en un solo proyecto y no hay búsqueda entre todos.
- **Herramientas de afuera** (Raindrop, Pocket, Linkwarden): guardan y etiquetan bien, pero son de la nube o de un servidor aparte, no hablan con la IA de tus proyectos y vos preferís todo local.

## Decisión
Pendiente: la elegís en la pregunta del frente.
