// T-193 (frente Abrir, D-282): todas las apps de escritorio se ponen al día solas. La marca `armar · abierta` (la app
// sigue la receta «La app de escritorio se pone al día sola»): el lector y el control, la regla de cuándo toca armar y
// el vigía, que arma aunque la app esté abierta, dice «Versión nueva lista» y, al cerrarla, la da por puesta. La
// receta de la biblioteca, su línea en el índice y su novedad. Con un disco y un Windows de mentira.
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ActualizacionProyecto } from '../src/compartido/puente'
import { type DependenciasArmados, planDeArmado, VigiaArmados } from '../src/main/app/abrir'
import { armaConLaAppAbierta, porQueNoArma, type SituacionArmado } from '../src/main/core/abrir'
import { armadoParaElAviso } from '../src/main/core/arranque'
import { type ArchivosControl, correrControl } from '../src/main/core/control'
import { leerMarca, leerScripts } from '../src/main/core/visor/scripts'
import { ArchivoArmados } from '../src/main/infra/armados'

const SCRIPTS = `# Scripts

## Abrir Alfa
La que está instalada.
**Ejecutar:** \`%IRIDIUM_PRUEBA_INSTALADA%\\Alfa\\Alfa.exe\`
**Marca:** ejecutar · escritorio

## Actualizar Alfa
Arma la versión nueva; si Alfa está abierta, entra al cerrarla.
**Ejecutar:** \`npm run actualizar\`
**Marca:** armar · abierta
`

function control(scripts: string): string[] {
  const a: ArchivosControl = {
    estados: [],
    trabajo: '# Trabajo\n',
    respuestas: new Map(),
    documentos: [{ ruta: 'docs/scripts.md', texto: scripts }],
    frentes: [],
  }
  return correrControl(a)
    .filter((x) => x.regla === 'scripts')
    .map((x) => x.texto)
}

describe('la marca armar · abierta', () => {
  it('se lee con o sin comillas y mayúsculas; otra palabra no se entiende', () => {
    expect(leerMarca('armar · abierta')).toEqual({ tipo: 'armar', abierta: true })
    expect(leerMarca('`Armar · Abierta`')).toEqual({ tipo: 'armar', abierta: true })
    expect(leerMarca('armar')).toEqual({ tipo: 'armar', abierta: false })
    expect(leerMarca('armar · cerrada')).toBeNull()
    expect(leerMarca('armar · abierta · ya')).toBeNull()
  })

  it('el plan dice que se arma con la app abierta', () => {
    const scripts = leerScripts(SCRIPTS)
    expect(armaConLaAppAbierta(scripts)).toBe(true)
    expect(armaConLaAppAbierta(leerScripts(SCRIPTS.replace('armar · abierta', 'armar')))).toBe(false)
    const plan = planDeArmado('C:/P/Alfa', scripts, { IRIDIUM_PRUEBA_INSTALADA: 'C:/Instaladas' })
    expect(plan?.conLaAppAbierta).toBe(true)
  })

  it('el control: sin avisos con la app instalada; con la de la carpeta del proyecto, lo dice', () => {
    expect(control(SCRIPTS)).toEqual([])
    const enCarpeta = SCRIPTS.replace('%IRIDIUM_PRUEBA_INSTALADA%\\Alfa\\Alfa.exe', 'dist/Alfa.exe')
    const avisos = control(enCarpeta)
    expect(avisos).toHaveLength(1)
    expect(avisos[0]).toContain('`armar · abierta` es para la app que se usa instalada')
    expect(control(SCRIPTS.replace('armar · abierta', 'armar · cerrada'))[0]).toContain('no se entiende')
  })
})

const TOCA: SituacionArmado = {
  commit: 'b',
  armado: 'a',
  limpio: true,
  iaTrabajando: false,
  abierta: true,
  prendida: true,
  fallo: null,
}

describe('cuándo toca armar con la app abierta', () => {
  it('la que sigue la receta se arma abierta; la otra espera', () => {
    expect(porQueNoArma(TOCA)).toBe('abierta')
    expect(porQueNoArma({ ...TOCA, armaAbierta: true })).toBeNull()
    // Lo demás sigue mandando.
    expect(porQueNoArma({ ...TOCA, armaAbierta: true, iaTrabajando: true })).toBe('ia')
    expect(porQueNoArma({ ...TOCA, armaAbierta: true, limpio: false })).toBe('a-medias')
  })

  it('«lista» va al aviso al volver como lo que salió bien', () => {
    expect(armadoParaElAviso('lista', 600)).toBe(true)
    expect(armadoParaElAviso('lista', 10)).toBe(false)
  })
})

/** El vigía con un proyecto que sigue la receta: la app abierta o cerrada, y armados que terminan cuando se dice. */
async function mundo() {
  const datos = await mkdtemp(join(tmpdir(), 'iridium-t193-'))
  const archivo = new ArchivoArmados(join(datos, 'armados.json'))
  let git = { commit: 'c1', fecha: 1000, limpio: true }
  const estado = { abierta: false, fin: null as 'ok' | 'falla' | null, scripts: SCRIPTS }
  const lanzados: string[] = []
  const terminados: string[] = []
  const vivos = new Set<number>()
  let estados: Record<string, ActualizacionProyecto> = {}
  let pid = 100
  const d: DependenciasArmados = {
    proyectos: async () => ['C:/P/Alfa'],
    scripts: async () => leerScripts(estado.scripts),
    git: async () => git,
    iaTrabajando: async () => false,
    apagados: async () => [],
    archivo,
    carpeta: () => join(datos, 'armados', 'alfa'),
    lanzar: async (_c, comando) => {
      lanzados.push(comando)
      estado.fin = null
      pid += 1
      vivos.add(pid)
      return pid
    },
    fin: async () => estado.fin,
    vivo: (p) => vivos.has(p),
    cortar: async () => {},
    abierta: async () => estado.abierta,
    fechaExe: async () => 500,
    ahora: () => 10_000,
    excluida: null,
    alCambio: (e) => {
      estados = e
    },
    alTerminar: (_r, u) => terminados.push(u.resultado),
    registrar: () => {},
  }
  const vigia = new VigiaArmados(d)
  const mirar = async () => {
    await vigia.mirar()
    await vigia.mirar()
  }
  return {
    estado,
    lanzados,
    terminados,
    archivo,
    mirar,
    alfa: () => estados['C:/P/Alfa'],
    commit: (c: string) => {
      git = { commit: c, fecha: 2000, limpio: true }
    },
  }
}

describe('el vigía con la app abierta (T-193)', () => {
  // Las pruebas corren sin la variable: la ruta instalada sale de una carpeta de mentira.
  process.env.IRIDIUM_PRUEBA_INSTALADA ??= 'C:/Instaladas'

  it('arma aunque esté abierta y queda «Versión nueva lista» hasta que la cierran', async () => {
    const m = await mundo()
    m.estado.abierta = true
    await m.mirar()
    expect(m.lanzados).toEqual(['npm run actualizar'])
    expect(m.alfa()?.conLaAppAbierta).toBe(true)
    m.estado.fin = 'ok'
    await m.mirar()
    expect(m.alfa()).toMatchObject({
      armando: null,
      lista: true,
      fallo: false,
      ultimo: { resultado: 'lista' },
    })
    expect(m.terminados).toEqual(['lista'])
    // Cuenta como armada: no vuelve a armar con el mismo commit.
    expect((await m.archivo.de('C:/P/Alfa')).commit).toBe('c1')
    await m.mirar()
    expect(m.lanzados).toHaveLength(1)
    // La cierran: la app puso la versión nueva al cerrarse.
    m.estado.abierta = false
    await m.mirar()
    expect(m.alfa()).toMatchObject({ lista: false, ultimo: { resultado: 'ok' } })
    expect(m.lanzados).toHaveLength(1)
  })

  it('cerrada, termina bien como siempre', async () => {
    const m = await mundo()
    await m.mirar()
    m.estado.fin = 'ok'
    await m.mirar()
    expect(m.alfa()).toMatchObject({ lista: false, ultimo: { resultado: 'ok' } })
  })

  it('un commit nuevo con la versión lista sin poner arma otra encima, también abierta', async () => {
    const m = await mundo()
    m.estado.abierta = true
    await m.mirar()
    m.estado.fin = 'ok'
    await m.mirar()
    m.commit('c2')
    await m.mirar()
    expect(m.lanzados).toHaveLength(2)
    expect(m.alfa()?.lista).toBe(false)
    m.estado.fin = 'ok'
    await m.mirar()
    expect(m.alfa()?.lista).toBe(true)
  })

  it('si falla con la app abierta es una falla, no «ocupada»: su armado no toca la instalada', async () => {
    const m = await mundo()
    m.estado.abierta = true
    await m.mirar()
    m.estado.fin = 'falla'
    await m.mirar()
    expect(m.alfa()).toMatchObject({ fallo: true, lista: false, ultimo: { resultado: 'falla' } })
  })

  it('sin la marca, con la app abierta no arma (como antes)', async () => {
    const m = await mundo()
    m.estado.scripts = SCRIPTS.replace('armar · abierta', 'armar')
    m.estado.abierta = true
    await m.mirar()
    expect(m.lanzados).toEqual([])
    expect(m.alfa()?.conLaAppAbierta).toBe(false)
  })
})

const BIBLIOTECA = join(import.meta.dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'biblioteca')
const FRAMEWORK = join(import.meta.dirname, '..', 'recursos', 'plugins', 'iridium', 'skills', 'iridium')

describe('la receta en el framework', () => {
  it('la receta está en el índice y trae las dos piezas que se copian tal cual', async () => {
    const indice = await readFile(join(BIBLIOTECA, 'SKILL.md'), 'utf8')
    expect(indice).toContain('`recetas/actualizacion-en-esta-pc.md`')
    const receta = await readFile(join(BIBLIOTECA, 'recetas', 'actualizacion-en-esta-pc.md'), 'utf8')
    expect(receta).toContain('**Marca:** armar · abierta')
    expect(receta).toMatch(/```js\r?\n\/\/ actualizacion\.mjs/)
    expect(receta).toMatch(/```js\r?\n\/\/ actualizar\.mjs/)
  })

  it('el framework la nombra y su novedad les toca a las apps de escritorio', async () => {
    const scripts = await readFile(join(FRAMEWORK, 'formatos', 'scripts.md'), 'utf8')
    expect(scripts).toContain('armar · abierta')
    const novedades = await readFile(join(FRAMEWORK, 'novedades.md'), 'utf8')
    expect(novedades).toMatch(
      /## \d{4}-\d{2}-\d{2} — Toda app de escritorio se pone al día sola\r?\nSolo si: docs\/scripts\.md/,
    )
  })
})
