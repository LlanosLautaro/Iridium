// FS-I3: lo que lee el tablero Frentes (D-180, D-181): las preguntas de cada frente (por el nombre de la tabla o la
// carpeta), las del Núcleo (sin frente o con uno que no está), las de un frente por empezar, la fecha de cada frente y el
// código al pie de cada paso. Y lo que sigue en la tarjeta: el primero que la IA puede hacer, si no el que te espera.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  frentesConAvance,
  frentesSiPrendiera,
  motivoSinAvance,
  queSigue,
  tieneParaSola,
} from '../src/compartido/frentes'
import type { PasoCamino, TamanoPaso } from '../src/compartido/puente'
import { Documentos } from '../src/main/app/documentos'
import { mapaDe } from '../src/main/app/mapa'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { AJUSTE_AVANCE_INICIAL, NINGUNO_APAGADO } from '../src/main/core/avance'

let raiz: string

async function escribir(ruta: string, texto: string) {
  await mkdir(join(raiz, ruta, '..'), { recursive: true })
  await writeFile(join(raiz, ruta), texto)
}

const ESTADO = `# Estado del proyecto

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 10 | Operación | en curso | \`10-operacion.md\` |

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |
| Avisos (\`modulos/avisos/estado.md\`) | sección | 8. Calidad | en pausa |
| Exportar (T-20) | sección | 1. Propuesta | pendiente |

## Preguntas abiertas
- **Q-5 — Elegí cómo se ve la galería**
  Tipo: decisión · Frente: Galería
  Opciones: A) Grilla · B) Lista
- **Q-6 — Probá el sonido**
  Tipo: prueba · Frente: avisos
- **Q-7 — ¿PDF o HTML?**
  Tipo: decisión · Frente: Exportar
  Opciones: A) PDF · B) HTML
- **Q-8 — Probá el arranque**
  Tipo: prueba
- **Q-9 — Una de un frente que ya no está**
  Tipo: prueba · Frente: Viejo

## Próximo paso
Seguir.
`

const GALERIA = `# Estado del módulo: Galería

**Última actualización:** 2026-11-20

## Ruta
- [x] Mostrar las fotos (GA-I1)
- [ ] Elegir la forma (Q-5)
- [ ] Ordenar por fecha (T-11, chico, sola)
  - [ ] Agrupar por mes (mediano)
`

const AVISOS = `# Estado del módulo: Avisos

**Última actualización:** 2026-11-21

## Ruta
- [x] Avisar cuando termina
- [ ] Sonar al terminar (Q-6)
`

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-fs3-'))
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/README.md', '# Docs\n\n**Framework:** 2026-11-17\n')
  await escribir(
    'docs/trabajo.md',
    '# Trabajo\n\n## T-11 — Ordenar por fecha\nEstado: pendiente · Frente: Galería · Fecha: 2026-11-17\n',
  )
  await escribir('docs/modulos/galeria/estado.md', GALERIA)
  await escribir('docs/modulos/avisos/estado.md', AVISOS)
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

async function mapa() {
  const m = mapaDe(await new Documentos().de(raiz), await leerPreguntasAbiertas(raiz))
  if (m.tipo !== 'mapa') throw new Error(m.tipo)
  return m
}

describe('El tablero Frentes (FS-I3)', () => {
  it('cada pregunta va a su frente, por el nombre o la carpeta; sin frente o con uno que no está, al Núcleo', async () => {
    const m = await mapa()
    const de = (clave: string) => m.frentes.find((f) => f.clave === clave)?.preguntas.map((q) => q.codigo)
    expect(de('galeria')).toEqual(['Q-5'])
    expect(de('avisos')).toEqual(['Q-6'])
    expect(m.porEmpezar.frentes.map((f) => [f.nombre, f.preguntas.map((q) => q.codigo)])).toEqual([
      ['Exportar', ['Q-7']],
    ])
    expect(m.nucleo.map((q) => q.codigo)).toEqual(['Q-8', 'Q-9'])
    expect(m.frentes[0]?.preguntas[0]).toEqual({
      codigo: 'Q-5',
      titulo: 'Elegí cómo se ve la galería',
      tipo: 'decisión',
      frena: false,
    })
  })

  it('la fecha de cada frente, para ordenar las tarjetas', async () => {
    const m = await mapa()
    expect(m.frentes.map((f) => [f.clave, f.actualizado])).toEqual([
      ['galeria', '2026-11-20'],
      ['avisos', '2026-11-21'],
    ])
  })

  it('el código al pie de cada paso: su iteración o su primer T-n', async () => {
    const pasos = (await mapa()).frentes[0]?.pasos ?? []
    expect(pasos.map((p) => p.codigo ?? null)).toEqual(['GA-I1', null, 'T-11'])
    expect(pasos[2]?.marcas).toEqual({ tamano: 'chico', sola: true })
  })

  it('lo que sigue en la tarjeta: el primero que la IA puede hacer; si todos esperan, el que te espera', async () => {
    const m = await mapa()
    expect(queSigue(m.frentes[0]?.pasos ?? [])?.texto).toBe('Ordenar por fecha')
    expect(queSigue(m.frentes[1]?.pasos ?? [])?.texto).toBe('Sonar al terminar')
    expect(queSigue([])).toBeNull()
  })

  it('el robot solo si el motor lo tomaría: con tamaño, uno que Ajustes deja y sin pregunta (paso 8)', async () => {
    const m = await mapa()
    const galeria = m.frentes[0]?.pasos ?? []
    expect(tieneParaSola(galeria, ['chico', 'mediano', 'grande'])).toBe(true)
    // Ajustes deja solo lo mediano: el único `sola` de Galería es chico, el motor no lo toma.
    expect(tieneParaSola(galeria, ['mediano'])).toBe(false)
    expect(tieneParaSola(galeria, [])).toBe(false)
    // `sola` sin tamaño: el control lo marca y el motor no lo toma; tampoco lleva robot.
    const sinTamano = galeria.map((p) => (p.marcas ? { ...p, marcas: { tamano: null, sola: true } } : p))
    expect(tieneParaSola(sinTamano, ['chico', 'mediano', 'grande'])).toBe(false)
    // Uno que espera una pregunta no cuenta.
    const espera = galeria.map((p) => (p.marcas?.sola ? { ...p, espera: 'Q-5' } : p))
    expect(tieneParaSola(espera, ['chico', 'mediano', 'grande'])).toBe(false)
  })

  it('el robot sigue el orden de la ruta, como el motor (D-243)', () => {
    const p = (texto: string, tamano: 'chico' | 'grande' | null, ramas: PasoCamino[] = []): PasoCamino => ({
      texto,
      marca: 'viene',
      espera: null,
      destino: null,
      ...(tamano ? { marcas: { tamano, sola: true } } : {}),
      ramas,
    })
    // El primero que se puede tomar es grande y Ajustes deja solo lo chico: el motor no salta al chico de después.
    expect(tieneParaSola([p('Construir', 'grande'), p('La calidad', 'chico')], ['chico'])).toBe(false)
    // Una rama del primero sí entra.
    expect(tieneParaSola([p('Construir', 'grande', [p('Una rama', 'chico')])], ['chico'])).toBe(true)
    // Un paso sin `sola` antes no frena.
    expect(tieneParaSola([p('Probar con tus manos', null), p('La calidad', 'chico')], ['chico'])).toBe(true)
  })

  it('el robot de la pestaña Frentes cuenta los frentes que el avance solo va a tomar (R-137)', async () => {
    const m = await mapa()
    const ajuste = {
      ...AJUSTE_AVANCE_INICIAL,
      prendido: true,
      tamanos: ['chico', 'mediano', 'grande'] as TamanoPaso[],
    }
    // Galería tiene un paso `sola` chico; Avisos, ninguno.
    expect(frentesConAvance(m.frentes, raiz, ajuste, NINGUNO_APAGADO)).toBe(1)
    // Con el avance solo apagado en Ajustes, en el proyecto o en ese frente, no hay robot.
    expect(frentesConAvance(m.frentes, raiz, { ...ajuste, prendido: false }, NINGUNO_APAGADO)).toBe(0)
    expect(frentesConAvance(m.frentes, raiz, ajuste, { proyectos: [raiz], frentes: [] })).toBe(0)
    expect(
      frentesConAvance(m.frentes, raiz, ajuste, {
        proyectos: [],
        frentes: [{ ruta: raiz, carpeta: 'galeria' }],
      }),
    ).toBe(0)
    // Si Ajustes no deja tomar lo chico, tampoco.
    expect(frentesConAvance(m.frentes, raiz, { ...ajuste, tamanos: ['grande'] }, NINGUNO_APAGADO)).toBe(0)
  })

  it('la tarjeta dice por qué un frente no avanza solo (T-179)', async () => {
    const m = await mapa()
    const galeria = m.frentes.find((f) => f.clave === 'galeria')!
    const avisos = m.frentes.find((f) => f.clave === 'avisos')!
    const ajuste = { ...AJUSTE_AVANCE_INICIAL, prendido: true, tamanos: ['chico', 'mediano'] as TamanoPaso[] }
    const motivo = (f = galeria, a = ajuste, ap = NINGUNO_APAGADO) => motivoSinAvance(f, raiz, a, ap)
    // Avanza sola: no hay motivo.
    expect(motivo()).toBeNull()
    // Apagado en Ajustes, en el proyecto o en el frente; en pausa.
    expect(motivo(galeria, { ...ajuste, prendido: false })).toMatch(/apagado en Ajustes/)
    expect(motivo(galeria, ajuste, { proyectos: [raiz], frentes: [] })).toMatch(/apagado en este proyecto/)
    expect(motivo(galeria, ajuste, { proyectos: [], frentes: [{ ruta: raiz, carpeta: 'galeria' }] })).toMatch(
      /la apagaste en este frente/,
    )
    expect(motivo(avisos)).toMatch(/en pausa/)
    // De un tamaño que Ajustes no deja.
    expect(motivo(galeria, { ...ajuste, tamanos: ['grande'] })).toBe(
      'No avanza sola: «Ordenar por fecha» es chico y Ajustes deja tomar solo lo grande',
    )
    // Lo que sigue te necesita (con tamaño, sin `sola`), está sin evaluar (sin tamaño) o espera una pregunta.
    const con = (marcas: PasoCamino['marcas'], espera: string | null = null) => ({
      ...galeria,
      pasos: galeria.pasos.map((p): PasoCamino => {
        if (!p.marcas?.sola) return { ...p, ramas: [] }
        const { marcas: _, ...sin } = p
        return { ...sin, ...(marcas ? { marcas } : {}), espera, ramas: [] }
      }),
    })
    expect(motivo(con({ tamano: 'chico', sola: false }))).toBe(
      'No avanza sola: «Ordenar por fecha» te necesita',
    )
    // D-283: el que espera otro frente o algo que tiene que pasar lo dice, en lugar de «te necesita».
    const depende = con({ tamano: 'grande', sola: false, depende: true })
    const soloDepende = { ...depende, pasos: depende.pasos.filter((p) => !p.espera) }
    expect(motivo(soloDepende)).toBe('No avanza sola: «Ordenar por fecha» depende de otra cosa')
    // D-398: uno que depende de otra cosa no tapa la pregunta que te espera.
    expect(motivo(depende)).toMatch(/«Elegir la forma» espera tu respuesta a Q-5/)
    expect(queSigue(depende.pasos)?.texto).toBe('Elegir la forma')
    expect(motivo(con(undefined))).toMatch(/«Ordenar por fecha» está sin evaluar/)
    expect(motivo(con({ tamano: 'chico', sola: true }, 'Q-9'))).toMatch(
      /«Elegir la forma» espera tu respuesta a Q-5/,
    )
    // T-249: respondida sin procesar, espera a la IA; ni el robot ni lo que sigue la cuentan como libre.
    const procesar = {
      ...galeria,
      pasos: [{ ...(galeria.pasos.at(-1) as PasoCamino), procesar: 'Q-5', ramas: [] }],
    }
    expect(motivo(procesar)).toBe(
      'No avanza sola: «Ordenar por fecha» espera que la IA procese tu respuesta a Q-5',
    )
    expect(tieneParaSola(procesar.pasos, ['chico'])).toBe(false)
    // Sin nada por hacer, nada que decir.
    expect(motivo({ ...galeria, estado: 'en uso', pasos: [] })).toBeNull()
  })

  it('un frente parado por una pregunta de otro la muestra (D-398)', async () => {
    await escribir(
      'docs/modulos/avisos/estado.md',
      AVISOS.replace('## Ruta\n', '## Ruta\n- [ ] Seguir (Q-5, chico)\n'),
    )
    const avisos = (await mapa()).frentes.find((f) => f.clave === 'avisos')
    expect(avisos?.preguntas.map((q) => q.codigo)).toEqual(['Q-6', 'Q-5'])
  })

  it('el aviso de apagado cuenta los frentes que tomaría prendido (T-179)', async () => {
    const m = await mapa()
    const apagado = { ...AJUSTE_AVANCE_INICIAL, prendido: false }
    expect(frentesSiPrendiera(m.frentes, raiz, apagado, NINGUNO_APAGADO)).toBe(1)
    expect(
      frentesSiPrendiera(m.frentes, raiz, AJUSTE_AVANCE_INICIAL, { proyectos: [raiz], frentes: [] }),
    ).toBe(1)
    // Lo apagado en un frente se respeta.
    expect(
      frentesSiPrendiera(m.frentes, raiz, apagado, {
        proyectos: [],
        frentes: [{ ruta: raiz, carpeta: 'galeria' }],
      }),
    ).toBe(0)
  })
})
