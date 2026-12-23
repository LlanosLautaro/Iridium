// Un proyecto de muestra con sus frentes en `docs/`, para las pruebas de Frentes en el celular (T-320): Galería en curso
// con una pregunta que frena, Paquetes que avanza solo, Avisos en pausa, Viejo sin nada por hacer, Exportar por empezar
// y trabajo del Núcleo.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { FrentesCelular } from '../../src/compartido/celular'
import { avanceDelFrente, motivoSinAvance } from '../../src/compartido/frentes'
import { frentesCelular } from '../../src/main/app/celular'
import { Documentos } from '../../src/main/app/documentos'
import { mapaDe } from '../../src/main/app/mapa'
import { leerPreguntasAbiertas } from '../../src/main/app/proyectos'
import { AJUSTE_AVANCE_INICIAL, NINGUNO_APAGADO } from '../../src/main/core/avance'

const estado = (hito: string) => `# Estado del proyecto

## Hito actual
${hito} — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 6 | UI | hecho | \`06-ui.md\` |
| 7 | Construcción | ${hito.startsWith('7') ? 'en curso' : 'hecho'} | \`07-construccion.md\` |
`

export const ESTADO = `${estado('10 — Operación')}
## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |
| Paquetes (\`modulos/paquetes/estado.md\`) | sección | 7. Construcción | en curso |
| Avisos (\`modulos/avisos/estado.md\`) | sección | 8. Calidad | en pausa |
| Viejo (\`modulos/viejo/estado.md\`) | sección | en operación | hecho |
| Exportar (T-20) | sección | 1. Propuesta | pendiente |

## Preguntas abiertas
- **Q-5 — ¿Las fotos van en grilla o en lista?**
  Tipo: decisión · frena · Frente: Galería
  Opciones: A) Grilla · B) Lista

## Próximo paso
Seguir.
`

const frente = (nombre: string, fecha: string, ruta: string) =>
  `# Estado del módulo: ${nombre}\n\n**Última actualización:** ${fecha}\n\n## Ruta\n${ruta}\n`

export const RUTA_GALERIA = `- [x] Leer la carpeta
- [x] Mostrar las fotos (GA-I1)
- [x] Abrir una foto
- [ ] Elegir cómo se ven las fotos (Q-5, chico)
  - [ ] Las miniaturas en carpetas grandes (chico)
- [-] Un visor aparte
- [ ] Compartir un álbum (grande, depende; cuando esté Exportar)
${Array.from({ length: 14 }, (_, i) => `- [ ] Un ajuste más de la galería, el número ${i + 1} (mediano)`).join('\n')}`

const ARCHIVOS: Record<string, string> = {
  'docs/README.md': '# Documentos\n\n**Framework:** 2026-12-01\n',
  'docs/estado.md': ESTADO,
  'docs/modulos/galeria/estado.md': frente('Galería', '2026-12-10', RUTA_GALERIA),
  'docs/modulos/paquetes/estado.md': frente(
    'Paquetes',
    '2026-12-20',
    '- [x] Leer los paquetes\n- [ ] Migrar los paquetes al formato nuevo (T-3, chico, sola)',
  ),
  'docs/modulos/avisos/estado.md': frente('Avisos', '2026-12-05', '- [ ] Elegir el sonido (chico, sola)'),
  'docs/modulos/viejo/estado.md': frente('Viejo', '2026-10-01', '- [x] Lo primero\n- [x] Lo último'),
  'docs/trabajo.md': `# Trabajo

## T-3 — Migrar los paquetes
Estado: pendiente · Frente: Paquetes · Fecha: 2026-12-01

## T-4 — Girar una foto
Estado: pendiente · Frente: Galería · Fecha: 2026-12-01

## T-7 — Ordenar los avisos por fecha
Estado: en curso · Fecha: 2026-12-01

## T-20 — Exportar un álbum
Estado: pendiente · Frente: Exportar · Fecha: 2026-12-01

## T-21 — Elegir el tamaño al exportar
Estado: pendiente · Frente: Exportar · Fecha: 2026-12-01
`,
}

export async function escribirFrentes(raiz: string, cambios: Record<string, string> = {}): Promise<void> {
  for (const [ruta, texto] of Object.entries({ ...ARCHIVOS, ...cambios })) {
    await mkdir(dirname(join(raiz, ruta)), { recursive: true })
    await writeFile(join(raiz, ruta), texto)
  }
}

/** Un proyecto que todavía no llegó a la operación, sin frentes: solo los hitos. */
export async function escribirHitos(raiz: string): Promise<void> {
  await mkdir(join(raiz, 'docs'), { recursive: true })
  await writeFile(join(raiz, 'docs/estado.md'), estado('7 — Construcción'))
  await writeFile(
    join(raiz, 'docs/07-construccion.md'),
    '# Construcción\n\n## Ruta\n- [x] El esqueleto\n- [ ] El editor (grande, sola)\n',
  )
}

/** Los frentes como los arma la PC, leídos de `raiz`. */
export async function frentesDe(raiz: string, trabajando: string[] = []): Promise<FrentesCelular> {
  const m = mapaDe(await new Documentos().de(raiz), await leerPreguntasAbiertas(raiz))
  if (m.tipo !== 'mapa') throw new Error(`sin mapa: ${m.tipo}`)
  const ajuste = { ...AJUSTE_AVANCE_INICIAL, prendido: true }
  return frentesCelular(m, {
    avance: (f) => ({
      avance: avanceDelFrente(f, raiz, ajuste, NINGUNO_APAGADO),
      motivo: motivoSinAvance(f, raiz, ajuste, NINGUNO_APAGADO),
    }),
    trabajando: new Set(trabajando),
  })
}
