// T-398: un paréntesis dentro del de las marcas de un paso le borra el tamaño, `sola` y `depende`. El control lo avisa y
// dice cómo escribirlo; no se lee igual, para que el avance solo tome lo mismo. En Frentes el nombre se lee entero.
import { describe, expect, it } from 'vitest'
import { correrControl } from '../src/main/core/control'
import { leerRuta, marcasDe, marcasPerdidas, textoEntero } from '../src/main/core/ruta'

const ARCHIVO = 'docs/modulos/alfa/estado.md'
const TRABAJO =
  '# Trabajo\n\n## T-7 — El plano\nEstado: hecho · Fecha: 2026-12-01\n\n## T-8 — Las luces\nEstado: pendiente · Fecha: 2026-12-01\n'
const GENERAL =
  '# Estado\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n' +
  '| Alfa (`modulos/alfa/estado.md`) | sección | 7 | en curso |\n'

const avisos = (pasos: string) =>
  correrControl({
    estados: [
      { ruta: 'docs/estado.md', texto: GENERAL },
      { ruta: ARCHIVO, texto: `# Estado del módulo: Alfa\n\n## Ruta\n${pasos}\n` },
    ],
    trabajo: TRABAJO,
    respuestas: new Map(),
    documentos: [],
    frentes: [{ carpeta: 'alfa', nombre: 'Alfa' }],
  }).filter((a) => a.regla === 'ruta')

const EJEMPLO = 'Paso (chico, depende; después de T-7 (el plano) y T-8)'

describe('el control avisa de las marcas que se pierden', () => {
  it('una sola vez, con su archivo, su línea y cómo escribirlo', () => {
    const r = avisos(`- [x] Antes\n- [ ] ${EJEMPLO}`)
    expect(r.map((a) => [a.archivo, a.linea])).toEqual([[ARCHIVO, 5]])
    expect(r[0]?.texto).toContain('pierda `chico`, `depende`')
    expect(r[0]?.texto).toContain('`(chico, depende; después de T-7 «el plano» y T-8)`')
  })

  it('también en una rama', () => {
    expect(avisos(`- [x] Antes\n  - [ ] ${EJEMPLO}`).map((a) => a.linea)).toEqual([5])
  })

  it('no en uno hecho o descartado, ni por un paréntesis fuera del de las marcas', () => {
    expect(avisos(`- [x] ${EJEMPLO}\n- [-] ${EJEMPLO}`)).toEqual([])
    for (const p of [
      'Pintar el puente (el largo (de piedra)) de noche (T-8, chico, sola)',
      'Pintar el puente (el largo (de piedra)) (T-8, chico, sola)',
      'Pintar el puente (el grande) de noche (T-8, chico, sola)',
      'Pintar el puente (el largo (de piedra))',
      'Hacer la versión (la del norte (grande))',
      'Pintar el puente (la versión (grande) del norte)',
      'Pintar :( el puente (T-8, chico, sola)',
    ])
      expect(avisos(`- [ ] ${p}`), p).toEqual([])
  })

  it.each([
    ['Paso (T-8, chico (una tarde), sola)', ['chico', 'sola']],
    ['Paso (T-8, mediano, sola; con [el plano](a.md) (viejo))', ['mediano', 'sola']],
    ['Paso (chico, sola; usa `abrir(x)`)', ['chico', 'sola']],
    ['Paso (chico, depende; después de T-7 (el plano (viejo)) y T-8)', ['chico', 'depende']],
    ['Paso (chico, depende; después de T-7 (el grande del medio) y T-8)', ['chico', 'depende']],
    ['Paso (chico, depende; después de T-7 (el plano y T-8)', ['chico', 'depende']],
    ['Paso (después de T-7 (chico, depende))', ['chico', 'depende']],
  ])('%s: como lo escribe el aviso, las marcas vuelven', (paso, marcas) => {
    const r = marcasPerdidas(paso)
    expect(r?.marcas).toEqual(marcas)
    const bien = `Paso ${r?.bien}`
    expect(marcasPerdidas(bien)).toBeNull()
    const { tamanos, sola, depende } = marcasDe(bien)
    expect([...tamanos, ...(sola ? ['sola'] : []), ...(depende ? ['depende'] : [])]).toEqual(marcas)
  })
})

describe('el nombre en Frentes se lee entero', () => {
  it.each([
    ['Paso (T-9, chico, depende; después de T-7 y T-8)', 'Paso (después de T-7 y T-8)'],
    ['Paso (chico, depende; después de T-7, T-8 y T-9)', 'Paso (después de T-7, T-8 y T-9)'],
    ['Paso (chico, depende; después de AR-I1, de Armas)', 'Paso (después de AR-I1, de Armas)'],
    ['Paso (chico, depende; cuando esté el cielo, CL-I1)', 'Paso (cuando esté el cielo, CL-I1)'],
    ['La torre, después de T-8 (chico, depende)', 'La torre, después de T-8'],
    [EJEMPLO, 'Paso (después de T-7 (el plano) y T-8)'],
    ['Pintar (después de T-7 y T-8) (chico, sola)', 'Pintar (después de T-7 y T-8)'],
    ['Pintar cuando esté T-8 (chico, sola)', 'Pintar cuando esté T-8'],
    ['Pintar, necesita T-8 y T-9 (chico, depende)', 'Pintar, necesita T-8 y T-9'],
    ['Unir T-7 con T-8 (chico, sola)', 'Unir T-7 con T-8'],
    ['T-7 y T-8 en uno solo (chico)', 'T-7 y T-8 en uno solo'],
    // Lo que no es parte de una frase sigue sin mostrarse.
    ['Paso (T-9, D-3, chico, sola)', 'Paso'],
    ['Medir Orden (OR-I4 y Q-146)', 'Medir Orden'],
    ['Definir (D-141; antes del hito 10)', 'Definir (antes del hito 10)'],
    ['Medir (antes del martes, T-5, chico, sola)', 'Medir (antes del martes)'],
    ['PG-I4: construir la parte aparte (T-294)', 'Construir la parte aparte'],
    ['MA-I1 Dibujar el camino (T-5) nuevo (chico)', 'Dibujar el camino nuevo'],
    ['Hacer la versión (grande) del norte (chico)', 'Hacer la versión (grande) del norte'],
  ])('%s', (crudo, entero) => {
    expect(textoEntero(crudo)).toBe(entero)
  })

  it('lo que usa el avance solo queda como estaba', () => {
    const p = leerRuta(
      `## Ruta\n- [ ] ${EJEMPLO}\n- [ ] Paso (T-9, chico, depende; después de T-7 y T-8)\n`,
    )?.pasos
    expect(p?.map((x) => [x.texto, x.tamano, x.sola, x.depende])).toEqual([
      ['Paso (chico, depende; después de (el plano) y)', null, false, false],
      ['Paso (después de y)', 'chico', false, true],
    ])
  })
})
