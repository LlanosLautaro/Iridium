// PA-I28 (T-365, D-423): la entrega de un encargo tiene partes fijas, Iridium las revisa sin IA, y el chat del proyecto
// las recibe al lado de lo que encargó.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { instruccionDeCopia } from '../src/main/app/paralelo'
import {
  type Cierre,
  cierreEnTexto,
  conInforme,
  esDeSiempre,
  esRutaDeInforme,
  leerCierre,
  preguntasQueNombra,
} from '../src/main/core/cierre'
import { mensajeParaDespertar } from '../src/main/core/director'
import {
  anotarFuera,
  cerrar,
  type DatosEncargos,
  dejar,
  empezo,
  escribirEncargos,
  leerEncargos,
  SIN_ENCARGOS,
} from '../src/main/core/encargos'
import { leerBorrador, mensajeDeEncargo, novedadesEnTexto } from '../src/main/core/encargos-textos'
import { alCerrar, entrega } from './ayuda-cierre'

const P = 'D:/Alfa'
const cierreDe = (args: Record<string, unknown>): Cierre => {
  const r = leerCierre(args)
  if (!('cierre' in r)) throw new Error(r.falta.join())
  return r.cierre
}
function uno(mas: Record<string, unknown> = {}): DatosEncargos {
  const r = dejar(
    structuredClone(SIN_ENCARGOS),
    leerBorrador(
      {
        frente: 'armas',
        titulo: 'La Colt',
        lograr: 'Que dispare',
        comprobar: 'Suena',
        cambia: ['src/armas'],
        ...mas,
      },
      P,
    ),
    1,
  )
  if (!r.ok) throw new Error(r.falta.join())
  return empezo(r.datos, 'E-1', { copia: 'D:/copias/armas' }, 2)
}
const INFORME = `# Comprobado — E-1
**Quién:** otra IA
**Fecha:** 2026-12-26
**Cómo:** las pruebas
**Gasto:** 50 mil tokens en 5 min

- [x] Dispara
- [ ] Suena — falla: queda mudo
- [-] Se siente bien — necesita tu ojo
`

describe('las partes', () => {
  it('dice todas las que faltan juntas; vacías se aceptan, menos qué quedó', () => {
    const r = leerCierre({ resumen: 'listo' })
    expect('falta' in r && r.falta.join(' ')).toMatch(
      /hecho.*sinVolverAMirar.*noAnduvo.*falta.*paraElChat.*informe.*sinInforme/,
    )
    expect('falta' in leerCierre(alCerrar(' '))).toBe(true)
    expect(cierreDe(alCerrar('Listo', { falta: 'Nada.', noAnduvo: 'Con escala 1' }))).toMatchObject({
      falta: '',
      noAnduvo: 'Con escala 1',
    })
  })

  it('el informe se nombra con `docs/` o sin él, y solo dentro de `docs/evidencia/`', () => {
    expect(cierreDe(alCerrar('x', { informe: 'docs\\evidencia\\E-1.md' })).informe).toBe('evidencia/E-1.md')
    expect(esRutaDeInforme('evidencia/T-3/LEEME.md')).toBe(true)
    for (const r of ['evidencia/../estado.md', 'estado.md', 'C:/x/evidencia/a.md', 'evidencia/a.txt'])
      expect(esRutaDeInforme(r)).toBe(false)
  })

  it('lo que falla sale del informe, no de lo que diga la IA; uno mal escrito dice qué', () => {
    const c = cierreDe(alCerrar('x', { informe: 'evidencia/E-1.md' }))
    const bien = conInforme(c, INFORME, () => true)
    expect(bien.avisos).toEqual([])
    expect(bien.cierre).toMatchObject({
      fallan: ['Suena (falla: queda mudo)'],
      sinComprobar: ['Se siente bien (necesita tu ojo)'],
    })
    expect(bien.cierre.mismaIa).toBeUndefined()
    expect(conInforme(c, INFORME.replace('otra IA', 'la misma IA'), () => true).cierre.mismaIa).toBe(true)
    expect(conInforme(c, '# Nada', () => true).avisos.join()).toMatch(/Quién/)
  })

  it('las preguntas que nombra, una vez cada una', () => {
    expect(preguntasQueNombra('Espera Q-12 y Q-3; Q-12 frena. T-4')).toEqual(['Q-12', 'Q-3'])
  })
})

describe('lo que queda anotado', () => {
  it('se guarda y se vuelve a leer; uno de antes conserva su resumen', () => {
    const r = cerrar(uno({ sinEvaluador: 'son documentos' }), 'E-1', entrega('Dispara'), false, 9)
    if (!r.ok) throw new Error()
    const d = leerEncargos(escribirEncargos(anotarFuera(r.datos, 'E-1', ['src/ui.ts'])))
    expect(d.encargos[0]).toMatchObject({
      resumen: 'Dispara',
      cierre: entrega('Dispara'),
      fuera: ['src/ui.ts'],
      sinEvaluador: 'son documentos',
    })
    const viejo = structuredClone(r.datos)
    delete viejo.encargos[0]?.cierre
    expect(leerEncargos(escribirEncargos(viejo)).encargos[0]?.cierre).toBeUndefined()
    expect(novedadesEnTexto(viejo, P, viejo.encargos)).toContain('ya está junto: Dispara')
  })

  it('de más: ni lo suyo ni lo que tocan todos, y sin repetir', () => {
    const d = anotarFuera(uno(), 'E-1', [
      'src/armas/colt.ts',
      'docs/modulos/armas/estado.md',
      'docs/evidencia/E-1.md',
      'docs/trabajo.md',
      'docs/estado.md',
      'src/ui.ts',
    ])
    expect(d.encargos[0]?.fuera).toEqual(['docs/estado.md', 'src/ui.ts'])
    expect(anotarFuera(d, 'E-1', ['SRC/ui.ts'])).toBe(d)
    // Lo guardado mientras tenía la carpeta va aparte: puede ser de otro.
    const m = anotarFuera(d, 'E-1', ['src/ui.ts', 'src/motor.ts'], 'mientras')
    expect(m.encargos[0]).toMatchObject({
      fuera: ['docs/estado.md', 'src/ui.ts'],
      mientras: ['src/motor.ts'],
    })
    expect(leerEncargos(escribirEncargos(m)).encargos[0]?.mientras).toEqual(['src/motor.ts'])
    expect(esDeSiempre('armas', 'docs/modulos/armas-viejas/estado.md')).toBe(false)
  })
})

describe('lo que lee cada uno', () => {
  it('el chat del proyecto, lo entregado al lado de lo encargado, y nada de lo que quedó vacío', () => {
    const cierre = entrega('Dispara', { fallan: ['Suena'], sinVolverAMirar: 'El cargador' })
    const t = cierreEnTexto({
      lograr: 'Que\n\ndispare',
      comprobar: 'Suena',
      cierre,
      fuera: ['src/ui.ts'],
      mientras: ['src/motor.ts'],
    }).join('\n')
    expect(t).toContain('Le encargaste: Que dispare')
    expect(t).toContain('NO lo miró: es una prueba')
    expect(t).toContain('sin que nadie lo volviera a mirar: El cargador')
    expect(t).toContain('Cambió archivos que el encargo no nombraba: `src/ui.ts`')
    expect(t).toContain('suyos o de otro: `src/motor.ts`')
    expect(t).not.toMatch(/no anduvo|Falta|Te toca/)
    const { sinInforme: _, ...sin } = cierre
    expect(
      cierreEnTexto({ lograr: 'x', comprobar: '', cierre: { ...sin, informe: 'evidencia/E-1.md' } }).join(
        '\n',
      ),
    ).toContain('FALLA: Suena')
  })

  it('al despertarlo por algo terminado, primero compara; si solo se frenó, no', () => {
    const [e] = uno().encargos
    if (!e) throw new Error()
    expect(mensajeParaDespertar({ terminaron: [e], frenados: [] })).toContain('compara cada entrega')
    // El motor falso simula un error con esa palabra.
    expect(mensajeParaDespertar({ terminaron: [e], frenados: [] })).not.toMatch(/falla/i)
    expect(mensajeParaDespertar({ terminaron: [], frenados: [e] })).not.toContain('compara cada entrega')
  })

  it('el frente sabe si lleva evaluador', () => {
    const m = (d: DatosEncargos) => d.encargos[0] && mensajeDeEncargo(d.encargos[0], { proyecto: P })
    expect(m(uno())).toContain('lo mira un evaluador aparte antes de cerrar')
    expect(m(uno({ sinEvaluador: 'son documentos' }))).toContain('No lleva evaluador aparte: son documentos')
  })

  it('la guía corta, solo en un encargo y si está; lo que cita existe', async () => {
    const framework = 'recursos/plugins/iridium/skills/iridium'
    const copia = { proyecto: P, frente: 'armas', carpeta: 'D:/c', rama: 'r', base: 'dev', desde: 1 }
    expect(instruccionDeCopia({ ...copia, encargo: 'E-1' }, framework)).toMatch(/lee `.*encargo\.md`/)
    expect(instruccionDeCopia(copia, framework)).not.toContain('encargo.md')
    expect(instruccionDeCopia({ ...copia, encargo: 'E-1' }, 'no-existe')).not.toContain('encargo.md')

    const guia = await readFile(join(framework, 'referencias/encargo.md'), 'utf8')
    const titulos = [...(await readFile(join(framework, 'SKILL.md'), 'utf8')).matchAll(/^#+ (.+)$/gm)].map(
      (x) => (x[1] as string).replace(/`/g, ''),
    )
    const citas = [...guia.matchAll(/`SKILL\.md` › ([^.\n]+?)(?:\.|$)/gm)].map((x) =>
      (x[1] as string).replace(/`/g, ''),
    )
    expect(citas.length).toBeGreaterThan(1)
    for (const c of citas) expect(titulos.some((t) => t.startsWith(c))).toBe(true)
    expect(guia.length).toBeLessThan(8000)
  })
})
