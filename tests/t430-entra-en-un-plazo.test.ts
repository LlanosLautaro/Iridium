// T-430 (ajusta D-122): una versión lista entra sola en un plazo, sin cortar trabajo, y si no puede lo dice. Acá las
// reglas y la vuelta de `EntradaVersion` con el reloj de mentira; con la app abierta, `tests/e2e/t430-*.spec.ts`.
import { describe, expect, it } from 'vitest'
import {
  type EntradaVista,
  type FaltaParaEntrar,
  PLAZOS_ENTRADA,
  queHacerSolo,
  textoDeEntrada,
  textoDelAvisoDeEntrada,
} from '../src/compartido/actualizar'
import type { SinArmar, VersionNueva } from '../src/compartido/puente'
import { EntradaVersion } from '../src/main/app/entrada-version'
import { esperarVersion } from '../src/main/core/avance'

const MIN = 60_000
const version = (commit: string): VersionNueva => ({
  fecha: '2026-12-31T10:00:00',
  commit,
  mensaje: 'x',
  sinGuardar: false,
  noEntro: null,
})
const nadaPorArmar: SinArmar = {
  carpeta: 'C:\\P\\Iridium',
  pendiente: null,
  armando: false,
  desde: null,
  fallo: null,
  limpio: true,
  retenido: null,
}
const IA: FaltaParaEntrar = { que: 'ia', nombre: 'Alfa (armas)' }

function armar(mas: { ultimoReinicio?: number | null } = {}) {
  const m = {
    ahora: 1_000 * MIN,
    version: null as VersionNueva | null,
    sinArmar: { ...nadaPorArmar } as SinArmar,
    faltan: [] as FaltaParaEntrar[],
    sinUso: 3600,
    armados: 0,
    reinicios: 0,
    sueltas: 0,
    alAquietar: () => {},
    prueba: false,
    registro: [] as string[],
    noEntro: [] as string[],
    entrada: null as unknown as EntradaVersion,
    async pasar(min: number, cada = 1) {
      for (let i = 0; i < min; i += cada) {
        m.ahora += cada * MIN
        await m.entrada.mirar()
      }
    },
  }
  m.entrada = new EntradaVersion({
    solo: { esperaMs: MIN, quietoSeg: 180, plazos: PLAZOS_ENTRADA },
    sinArmar: () => m.sinArmar,
    version: () => m.version,
    faltan: () => m.faltan,
    iaIridiumOcupada: () => false,
    segundosSinUso: () => m.sinUso,
    ultimoReinicio: mas.ultimoReinicio ?? null,
    armar: async () => {
      m.armados++
    },
    quietos: async () => m.alAquietar(),
    reiniciar: async () => {
      m.reinicios++
      return true
    },
    alCambiar: () => {},
    alSoltar: () => {
      m.sueltas++
    },
    alNoEntrar: (motivo) => m.noEntro.push(motivo),
    registrar: (t) => m.registro.push(t),
    ahora: () => m.ahora,
    usuarioPrueba: () => m.prueba,
  })
  return m
}

describe('el plazo de una versión lista', () => {
  it('sin nada que se corte, entra en el acto', async () => {
    const m = armar()
    m.version = version('aaa1111')
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
    expect(m.entrada.ver()?.reiniciando).toBe(true)
  })

  it('con el usuario probando no entra, y sus 40 minutos no corren (T-472)', async () => {
    const m = armar()
    m.prueba = true
    m.version = version('aaa1111')
    await m.pasar(50)
    expect(m.reinicios).toBe(0)
    m.prueba = false
    await m.pasar(1)
    expect(m.reinicios).toBe(1)

    const n = armar()
    n.faltan = [IA]
    n.version = version('aaa1111')
    await n.pasar(20)
    n.prueba = true
    await n.pasar(60)
    n.prueba = false
    await n.pasar(9)
    expect(n.entrada.pausa).toBe(false)
    await n.pasar(3)
    expect(n.entrada.pausa).toBe(true)
  })

  it('cuenta desde la primera: una más nueva no lo vuelve a empezar', async () => {
    const m = armar()
    m.faltan = [IA]
    m.version = version('aaa1111')
    await m.pasar(20)
    // Se arma otra: por un rato no hay ninguna lista.
    m.version = null
    m.sinArmar = { ...nadaPorArmar, armando: true }
    await m.pasar(5)
    m.version = version('bbb2222')
    m.sinArmar = { ...nadaPorArmar }
    await m.pasar(5)
    expect(m.entrada.pausa).toBe(false)
    await m.pasar(1)
    expect(m.entrada.pausa).toBe(true)
    // Termina la que faltaba y entra.
    m.faltan = []
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
  })

  it('por entrar, los commits que faltan no la tapan ni se arma otra; antes, sí', async () => {
    const m = armar()
    m.faltan = [IA]
    m.version = version('aaa1111')
    m.sinArmar = { ...nadaPorArmar, pendiente: { commit: 'c1', mensaje: 'c' } }
    await m.pasar(3)
    expect(m.armados).toBe(1)
    await m.pasar(30)
    const antes = m.armados
    m.sinArmar = { ...nadaPorArmar, pendiente: { commit: 'c2', mensaje: 'c' } }
    await m.pasar(5)
    expect(m.armados).toBe(antes)
    m.faltan = []
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
  })

  it('a la hora avisa qué falta; si sigue, suelta el trabajo un rato y vuelve a probar', async () => {
    const m = armar()
    m.faltan = [IA]
    m.version = version('aaa1111')
    await m.pasar(59)
    expect(m.entrada.ver()).toMatchObject({ fase: 'entrando', aviso: false })
    await m.pasar(3)
    expect(m.entrada.ver()).toMatchObject({ fase: 'entrando', aviso: true, faltan: [IA] })
    // Cerrado, no vuelve a salir por la misma espera.
    m.entrada.visto()
    expect(m.entrada.ver()?.aviso).toBe(false)
    await m.pasar(10)
    expect(m.entrada.pausa).toBe(false)
    expect(m.entrada.suelta).toBe(true)
    expect(m.sueltas).toBe(1)
    await m.pasar(58)
    expect(m.entrada.suelta).toBe(true)
    await m.pasar(3)
    expect(m.entrada.pausa).toBe(true)
    expect(m.entrada.ver()?.aviso).toBe(false)
  })

  it('no reinicia encima de quien la usa, ni frena los encargos en vano; igual avisa', async () => {
    const m = armar()
    m.version = version('aaa1111')
    m.sinUso = 5
    await m.pasar(50)
    expect(m.reinicios).toBe(0)
    expect(m.entrada.pausa).toBe(false)
    expect(m.entrada.ver()).toMatchObject({ usando: true, aviso: false })
    await m.pasar(12)
    expect(m.entrada.ver()?.aviso).toBe(true)
    m.sinUso = 181
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
  })

  it('dos reinicios solos van separados por dos horas, y la barra dice desde cuándo', async () => {
    const m = armar({ ultimoReinicio: 1_000 * MIN - 30 * MIN })
    m.version = version('aaa1111')
    await m.pasar(88)
    expect(m.reinicios).toBe(0)
    expect(m.entrada.pausa).toBe(false)
    expect(m.entrada.separada).toBe(true)
    expect(m.entrada.ver()?.desdeCuando).toBe(1_090 * MIN)
    await m.pasar(2)
    expect(m.reinicios).toBe(1)
  })

  it('una hora de reinicio por venir (se cambió el reloj) no la deja esperando', async () => {
    const m = armar({ ultimoReinicio: 5_000 * MIN })
    m.version = version('aaa1111')
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
  })

  it('si algo empieza mientras se aquieta todo, no reinicia y lo demás sigue', async () => {
    const m = armar()
    m.version = version('aaa1111')
    m.alAquietar = () => {
      expect(m.entrada.pausa).toBe(true)
      m.faltan = [IA]
    }
    await m.pasar(1)
    expect(m.reinicios).toBe(0)
    expect(m.entrada.pausa).toBe(false)
    expect(m.sueltas).toBe(1)
  })

  it('una que ya no entró no espera nada: no frena a nadie', async () => {
    const m = armar()
    m.version = { ...version('aaa1111'), noEntro: { fecha: '2026-12-31T10:00:00', motivo: 'En uso.' } }
    await m.pasar(90)
    expect(m.reinicios).toBe(0)
    expect(m.entrada.pausa).toBe(false)
    expect(m.entrada.ver()).toBeNull()
  })

  it('si la versión se fue y no hay nada por armar, la cuenta empieza de nuevo', async () => {
    const m = armar()
    m.faltan = [IA]
    m.version = version('aaa1111')
    await m.pasar(25)
    m.version = null
    await m.pasar(3)
    m.version = version('bbb2222')
    await m.pasar(20)
    expect(m.entrada.pausa).toBe(false)
  })
})

describe('la que pide el Director (T-441)', () => {
  it('detiene ya, sin esperar el plazo ni las dos horas, y entra al terminar lo que se cortaría', async () => {
    const m = armar({ ultimoReinicio: 1_000 * MIN - MIN })
    m.faltan = [IA]
    m.version = version('aaa1111')
    await m.pasar(1)
    expect(m.entrada.pausa).toBe(false)
    expect(m.entrada.pedir()).toBeNull()
    expect(m.entrada.frena).toMatchObject({ pedida: true, faltan: ['que termine la IA de Alfa (armas)'] })
    expect(m.entrada.separada).toBe(false)
    await m.pasar(3)
    expect(m.reinicios).toBe(0)
    m.faltan = []
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
    expect(m.noEntro).toEqual([])
  })

  it('no reinicia encima de quien la está tocando, pero le alcanza con unos segundos', async () => {
    const m = armar()
    m.version = version('aaa1111')
    m.sinUso = 5
    m.entrada.pedir()
    await m.pasar(1)
    expect(m.reinicios).toBe(0)
    expect(m.entrada.frena?.faltan).toEqual(['que dejes de usar Iridium unos segundos'])
    m.sinUso = 25
    await m.pasar(1)
    expect(m.reinicios).toBe(1)
  })

  it('sin versión lista, o con una que ya no entró, no detiene nada y dice por qué', async () => {
    const m = armar()
    expect(m.entrada.pedir()).toContain('la que corre es la última')
    m.sinArmar = { ...nadaPorArmar, pendiente: { commit: 'c1', mensaje: 'c' } }
    expect(m.entrada.pedir()).toContain('cambios sin armar')
    m.version = { ...version('aaa1111'), noEntro: { fecha: '2026-12-31T10:00:00', motivo: 'En uso.' } }
    expect(m.entrada.pedir()).toContain('En uso.')
    expect(m.entrada.pausa).toBe(false)
    expect(m.entrada.frena).toBeNull()
  })

  it('si no llega a entrar, suelta todo y lo dice: por el tiempo, o porque la versión se fue o falló', async () => {
    const tarda = armar()
    tarda.faltan = [IA]
    tarda.version = version('aaa1111')
    tarda.entrada.pedir()
    await tarda.pasar(39)
    expect(tarda.entrada.pausa).toBe(true)
    await tarda.pasar(2)
    expect(tarda.entrada.pausa).toBe(false)
    expect(tarda.sueltas).toBe(1)
    expect(tarda.noEntro[0]).toContain('que termine la IA de Alfa (armas)')

    const falla = armar()
    falla.faltan = [IA]
    falla.version = version('aaa1111')
    falla.entrada.pedir()
    await falla.pasar(1)
    falla.version = { ...version('aaa1111'), noEntro: { fecha: '2026-12-31T10:00:00', motivo: 'En uso.' } }
    await falla.pasar(1)
    expect(falla.noEntro).toEqual(['En uso.'])
    expect(falla.entrada.pausa).toBe(false)
    expect(falla.sueltas).toBe(1)

    const seFue = armar()
    seFue.sinArmar = { ...nadaPorArmar, armando: true }
    expect(seFue.entrada.pedir()).toBeNull()
    await seFue.pasar(5)
    expect(seFue.entrada.pausa).toBe(true)
    seFue.sinArmar = { ...nadaPorArmar }
    await seFue.pasar(3)
    expect(seFue.entrada.pausa).toBe(false)
    expect(seFue.noEntro).toHaveLength(1)
  })

  it('se puede dejar de esperar', async () => {
    const m = armar()
    m.faltan = [IA]
    m.version = version('aaa1111')
    expect(m.entrada.soltar()).toBe(false)
    m.entrada.pedir()
    expect(m.entrada.soltar()).toBe(true)
    expect(m.entrada.pausa).toBe(false)
    await m.pasar(30)
    expect(m.entrada.pausa).toBe(false)
    expect(m.noEntro).toEqual([])
  })
})

describe('lo que no se puede armar no tapa la que está lista', () => {
  it('con cambios a medias en el código, la lista entra', () => {
    const sinArmar = { ...nadaPorArmar, limpio: false, pendiente: { commit: 'c1', mensaje: 'c' } }
    const d = { sinArmar, version: version('aaa1111'), iaIridiumOcupada: false, fallido: null }
    expect(queHacerSolo({ ...d, algunaOcupada: false })).toBe('reiniciar')
    expect(queHacerSolo({ ...d, algunaOcupada: true })).toBeNull()
  })
})

describe('el avance solo mientras la versión está por entrar', () => {
  it('no vence a la media hora: el límite lo pone Actualizar', () => {
    const d = { enCamino: true, enCursoSuyos: 0, porEntrar: true }
    const e = esperarVersion({ sigueHasta: 500 * MIN }, { ...d, ahora: 100 * MIN })
    expect(e).toEqual({ espera: 100 * MIN })
    expect(esperarVersion(e, { ...d, ahora: 139 * MIN })).toEqual(e)
  })
})

describe('lo que dice', () => {
  const v: EntradaVista = {
    fase: 'libre',
    faltan: [IA],
    usando: false,
    desdeCuando: null,
    reintenta: null,
    aviso: false,
    reiniciando: false,
  }
  it('la barra nombra lo primero y cuenta lo demás', () => {
    expect(textoDeEntrada(v)?.corto).toBe('espera que termine la IA de Alfa (armas)')
    const consola: FaltaParaEntrar = { que: 'consola', nombre: 'Servidor' }
    const e = textoDeEntrada({ ...v, fase: 'entrando', faltan: [IA, consola], usando: true })
    expect(e?.corto).toBe('por entrar: espera que termine la IA de Alfa (armas) y 2 más')
    expect(e?.largo).toContain('que termine la consola «Servidor» y que dejes de usar Iridium')
    expect(e?.largo).toContain('los encargos y el avance solo no empiezan nada nuevo')
    expect(textoDeEntrada({ ...v, faltan: [] })).toBeNull()
    const nueve = new Date(2026, 11, 31, 9, 5).getTime()
    expect(textoDeEntrada({ ...v, desdeCuando: nueve })?.corto).toBe('entra sola desde las 9:05')
    expect(textoDeEntrada({ ...v, fase: 'suelta', reintenta: nueve })?.largo).toContain('a las 9:05')
  })
  it('el aviso dice qué falta y que se pregunta antes de cortar', () => {
    const a = textoDelAvisoDeEntrada({ ...v, aviso: true })
    expect(a.que).toBe('Falta que termine la IA de Alfa (armas).')
    expect(a.hacer).toContain('te pregunta antes de cortar')
  })
})
