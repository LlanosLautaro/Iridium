# S-16 — Pasar una grabación larga a texto en la PC, sin nube

**Fecha:** 2026-12-22 · **Frente:** Android, T-298 (`docs/modulos/android/investigacion.md` › 6) · Prototipo descartable.

## Pregunta
¿Se puede pasar un rato largo de habla en español a texto en la PC, sin nube, desde el Electron de Iridium, sin perder frases y en un tiempo razonable?

## Cómo
- **Audio:** 49 frases distintas de FLEURS `es_419` (español latinoamericano, voces reales leyendo; Google, CC BY 4.0), unidas con 1,2 s de pausa: 617 s, 1163 palabras, con su texto de referencia. Otra copia con ruido agregado (10 dB). No va al repo.
- **Error:** palabras cambiadas, de más o de menos sobre las de la referencia, sin mayúsculas ni signos. Un número escrito con letras («catorce» por «14») cuenta como error, así que está algo inflado para todos.
- **PC:** Ryzen 7 5700, 32 GB, Radeon RX 6700 XT. Una corrida de cada uno.
- `main.cjs` es el que quedó (Parakeet con `sherpa-onnx-node` 2.0.4), corrido con `ELECTRON_RUN_AS_NODE=1` y el Electron del repo; sus argumentos, en la primera línea. Whisper, con `whisper-cli` 1.8.4 para Vulkan.

## Resultado
| Qué | Error | Tarda (617 s de audio) |
|---|---|---|
| **Parakeet TDT 0.6B v3 int8, procesador, trozos de 25 s, en Electron 44** | **5,7 %** | **21 s**, más 2 s de carga; 1,3 GB de memoria |
| Lo mismo, con ruido agregado | 15,2 % | 21 s |
| Parakeet, un trozo por frase | 6,0 %; dos frases salieron en parte en inglés | 26 s |
| Whisper large-v3-turbo q5, placa de video, mejor de cuatro ajustes | 11,1 % | 44 s |
| Whisper large-v3-turbo q5, placa de video, de fábrica con detector de voz | 19,3 %: se saltea frases enteras | 41 s |
| Whisper small q5, placa de video | 54,5 % | 31 s |
| Whisper large-v3-turbo q5, procesador | sin comparar | 51 s para 120 s de audio |

## Conclusión
- Va **Parakeet con sherpa-onnx**, en el procesador: menos errores, no se saltea frases, no depende de la placa de video y entra en Electron como paquete de npm (24 MB).
- **Lo hablado se junta hasta 25 s** antes de pasarlo: con trozos cortos el modelo a veces cambia de idioma, y no hay cómo fijarle el español.
- En Electron, `vad.front(false)`: no admite memoria de afuera. El archivo se lee de a pedazos.

## Lo que no se probó
Alguien hablando suelto (dudas, frases cortadas), el micrófono de un celular y una grabación de una hora entera (los 2 minutos salen de la cuenta).
