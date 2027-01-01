// PA-I5 (En paralelo, parte 3; T-157, D-254 › 1, 5, 8 y 9): las copias. Cuándo un frente puede ir en paralelo y por
// qué no, `copias.json`, y con repositorios de verdad (Alfa con una copia): crear sin tocar el proyecto, juntar con
// `decisiones.md` y `trabajo.md` sumando, un choque de verdad que deja el proyecto intacto, el avance que espera a un
// cambio sin commit, terminar y descartar.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, vi } from 'vitest'
import { INSTRUCCION_OTRA_IA, Paralelo } from '../src/main/app/paralelo'
import {
  escribirCopias,
  leerCopias,
  lugarDeCopia,
  nombreSeguro,
  puedeIrEnParalelo,
  ramaDeCopia,
  rutasDeEstado,
  SIN_COPIAS,
} from '../src/main/core/paralelo'
import {
  borrarCopia,
  carpetaDeCopia,
  copiasDeGit,
  crearCopia,
  deQuien,
  faltaParaTerminar,
  guardarCopias,
  juntar,
  leerArchivoCopias,
  mismaRuta,
  sinGuardar,
  traerALaCopia,
} from '../src/main/infra/copias'
import { it } from './preparar/partes'
import { repoModelo } from './preparar/repo-modelo'

describe('cuándo un frente puede ir en paralelo (PA-6)', () => {
  const frentes = [
    { clave: 'biblioteca', nombre: 'Biblioteca', toca: ['src/biblioteca'], choques: [] },
    { clave: 'avisos', nombre: 'Avisos', toca: ['src/comun'], choques: [{ clave: 'ideas' }] },
    { clave: 'ideas', nombre: 'Ideas', toca: ['src/comun/ideas.ts'], choques: [{ clave: 'avisos' }] },
    { clave: 'skills', nombre: 'Skills', toca: null, choques: [] },
  ]

  it('puede, o ya está', () => {
    expect(puedeIrEnParalelo('biblioteca', frentes, [], 0, 2, [])).toEqual({ tipo: 'puede' })
    expect(puedeIrEnParalelo('biblioteca', frentes, ['biblioteca'], 1, 1, null)).toEqual({ tipo: 'ya' })
  })

  it('cada motivo, en las palabras de la UX', () => {
    const motivo = (...a: Parameters<typeof puedeIrEnParalelo>) => {
      const r = puedeIrEnParalelo(...a)
      return r.tipo === 'no' ? r.motivo : r.tipo
    }
    expect(motivo('skills', frentes, [], 0, 2, [])).toBe(
      'Para ir en paralelo, primero tiene que decir qué toca',
    )
    expect(motivo('ideas', frentes, ['avisos'], 1, 2, [])).toBe(
      'Cambia los mismos niveles, modelos o texturas que Avisos, que ya trabaja en paralelo',
    )
    expect(motivo('biblioteca', frentes, ['avisos'], 2, 2, [])).toBe(
      'Ya trabajan 2 en paralelo: es el máximo de Ajustes › Capacidades',
    )
    expect(motivo('biblioteca', frentes, [], 1, 1, [])).toBe(
      'Ya trabaja 1 en paralelo: es el máximo de Ajustes › Capacidades',
    )
    expect(motivo('biblioteca', frentes, [], 0, 2, null)).toBe(
      'Hace falta git: lo prepara Publicar en GitHub',
    )
    const sucio = 'Hay cambios sin guardar en lo que toca el frente: haz Commit primero'
    expect(motivo('biblioteca', frentes, [], 0, 2, ['src/biblioteca/lista.ts'])).toBe(sucio)
    expect(motivo('biblioteca', frentes, [], 0, 2, ['docs/modulos/biblioteca/estado.md'])).toBe(sucio)
    // Lo de otro frente o los documentos generales no frenan.
    expect(
      motivo('biblioteca', frentes, [], 0, 2, ['src/comun/x.ts', 'docs/estado.md', 'docs/trabajo.md']),
    ).toBe('puede')
    // Un frente que no choca con el que está en paralelo sí puede.
    expect(motivo('biblioteca', frentes, ['avisos'], 1, 2, [])).toBe('puede')
  })

  it('las rutas de git status, con renombres y comillas', () => {
    expect(
      rutasDeEstado(' M src/a.ts\n?? docs/b.md\nR  viejo.ts -> nuevo.ts\n?? "con espacio.md"\n'),
    ).toEqual(['src/a.ts', 'docs/b.md', 'nuevo.ts', 'con espacio.md'])
  })

  it('los nombres de carpeta y rama', () => {
    expect(nombreSeguro('Mi Frente Ñandú')).toBe('mi-frente-nandu')
    expect(nombreSeguro('***')).toBe('copia')
    expect(ramaDeCopia('Biblioteca')).toBe('paralelo/biblioteca')
  })
})

describe('copias.json', () => {
  it('lee lo que entiende y deja afuera lo que no', () => {
    const d = leerCopias(
      `\uFEFF${JSON.stringify({
        version: 1,
        copias: [
          {
            proyecto: 'D:/Alfa',
            frente: 'biblioteca',
            carpeta: 'D:/datos/copias/alfa/biblioteca',
            rama: 'paralelo/biblioteca',
            base: 'dev',
            desde: 5,
            juntado: { cuando: 9, commits: 2 },
            choca: { cuando: 10, archivos: ['docs/x.md', 3] },
          },
          { proyecto: 'D:/Alfa', frente: '' },
          'roto',
        ],
        terminadas: [{ proyecto: 'D:/Alfa', frente: 'avisos', carpeta: 'D:/c', cuando: 3 }, {}],
      })}`,
    )
    expect(d.copias).toHaveLength(1)
    expect(d.copias[0]?.juntado).toEqual({ cuando: 9, commits: 2 })
    expect(d.copias[0]?.choca).toEqual({ cuando: 10, archivos: ['docs/x.md'] })
    expect(d.terminadas).toHaveLength(1)
    expect(leerCopias(escribirCopias(d))).toEqual(d)
    expect(() => leerCopias('roto')).toThrow()
    expect(leerCopias('{}')).toEqual(SIN_COPIAS)
  })

  it('deQuien reconoce la carpeta de una copia escrita de cualquier forma', () => {
    const d = leerCopias(
      JSON.stringify({
        copias: [
          {
            proyecto: 'D:\\Alfa',
            frente: 'b',
            carpeta: 'D:\\datos\\c\\b',
            rama: 'paralelo/b',
            base: 'main',
            desde: 1,
          },
        ],
      }),
    )
    expect(deQuien(d, 'd:/DATOS/c/b/')?.proyecto).toBe('D:\\Alfa')
    expect(deQuien(d, 'D:\\Alfa')).toBeNull()
    expect(mismaRuta('D:/a/b', 'd:\\A\\B\\')).toBe(true)
  })
})

// Con git de verdad cada prueba tarda unos segundos; con toda la suite junta, más.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

// ── Con repositorios de verdad ──────────────────────────────────────────────────────────────────────────────────

let raiz: string
let alfa: string
let datos: string

function git(carpeta: string, ...args: string[]): string {
  return execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
}

async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}

function commit(carpeta: string, mensaje: string): void {
  git(carpeta, 'add', '-A')
  git(carpeta, 'commit', '-qm', mensaje)
}

const alfaDeMuestra = repoModelo(async (en) => {
  git(en, 'init', '-q', '-b', 'dev')
  git(en, 'config', 'user.name', 'Prueba')
  git(en, 'config', 'user.email', 'prueba@ejemplo.com')
  git(en, 'config', 'core.autocrlf', 'false')
  await escribir(en, '.gitignore', 'node_modules/\n')
  await escribir(en, 'docs/estado.md', '# Estado\n\n## Preguntas abiertas\n')
  await escribir(en, 'docs/decisiones.md', '# Decisiones\n\n## D-1 — inicio\n')
  await escribir(en, 'docs/trabajo.md', '# Trabajo\n\n- **T-1 — algo**\n')
  await escribir(en, 'docs/modulos/biblioteca/estado.md', '# Biblioteca\n\n## En qué estamos\nNada.\n')
  await escribir(en, 'src/lista.ts', 'export const a = 1\n')
  commit(en, 'inicio')
})

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-pa5-'))
  alfa = join(raiz, 'Alfa')
  datos = join(raiz, 'datos')
  await alfaDeMuestra(alfa)
})

afterEach(async () => {
  // Windows tarda en soltar las carpetas que git acaba de usar.
  await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

describe('crear la copia', () => {
  it('es un worktree en los datos con su rama, y el proyecto no cambia', async () => {
    const antes = git(alfa, 'status', '--porcelain')
    const c = await crearCopia(datos, alfa, 'biblioteca', 1000)
    expect(c).toMatchObject({
      proyecto: alfa,
      frente: 'biblioteca',
      rama: 'paralelo/biblioteca',
      base: 'dev',
      desde: 1000,
    })
    expect(mismaRuta(c.carpeta, carpetaDeCopia(datos, alfa, 'biblioteca'))).toBe(true)
    expect(c.carpeta.startsWith(join(datos, 'copias'))).toBe(true)
    expect(await readFile(join(c.carpeta, 'src/lista.ts'), 'utf8')).toBe('export const a = 1\n')
    expect(git(c.carpeta, 'branch', '--show-current').trim()).toBe('paralelo/biblioteca')
    expect(git(alfa, 'branch', '--show-current').trim()).toBe('dev')
    expect(git(alfa, 'status', '--porcelain')).toBe(antes)
    expect((await copiasDeGit(alfa)).map((x) => mismaRuta(x, c.carpeta))).toEqual([true])
    // merge=union en info/attributes, sin commitear nada.
    const atributos = await readFile(join(alfa, '.git', 'info', 'attributes'), 'utf8')
    expect(atributos).toContain('docs/decisiones.md merge=union')
    expect(atributos).toContain('docs/trabajo.md merge=union')
  })

  it('no deja nada a medias si no puede', async () => {
    git(alfa, 'branch', 'paralelo/biblioteca')
    await expect(crearCopia(datos, alfa, 'biblioteca')).rejects.toThrow(
      /Ya hay una rama paralelo\/biblioteca/,
    )
    expect(existsSync(carpetaDeCopia(datos, alfa, 'biblioteca'))).toBe(false)
    const sinGitCarpeta = join(raiz, 'Beta')
    await mkdir(sinGitCarpeta)
    await expect(crearCopia(datos, sinGitCarpeta, 'x')).rejects.toThrow('El proyecto no tiene git.')
    expect(await sinGuardar(sinGitCarpeta)).toBeNull()
  })

  it('guarda y lee copias.json en los datos', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await guardarCopias(datos, { version: 1, copias: [c], terminadas: [] })
    expect((await leerArchivoCopias(datos)).copias).toEqual([c])
    expect(await leerArchivoCopias(join(raiz, 'otra'))).toEqual(SIN_COPIAS)
  })
})

describe('juntar (PA-8)', () => {
  it('suma decisiones.md y trabajo.md de las dos, trae lo del proyecto y el proyecto avanza', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    // La copia trabaja en su frente y agrega al final.
    await escribir(c.carpeta, 'src/biblioteca.ts', 'export const b = 2\n')
    await writeFile(
      join(c.carpeta, 'docs/decisiones.md'),
      '# Decisiones\n\n## D-1 — inicio\n\n## D-2 — de la copia\n',
    )
    await writeFile(
      join(c.carpeta, 'docs/trabajo.md'),
      '# Trabajo\n\n- **T-1 — algo**\n- **T-2 — de la copia**\n',
    )
    commit(c.carpeta, 'la copia')
    // El chat del proyecto también.
    await writeFile(
      join(alfa, 'docs/decisiones.md'),
      '# Decisiones\n\n## D-1 — inicio\n\n## D-3 — del proyecto\n',
    )
    await writeFile(
      join(alfa, 'docs/trabajo.md'),
      '# Trabajo\n\n- **T-1 — algo**\n- **T-3 — del proyecto**\n',
    )
    commit(alfa, 'el proyecto')

    const r = await juntar(c)
    expect(r).toMatchObject({ resultado: 'juntado', commits: 2 }) // el de la copia y el merge
    expect(r.resultado === 'juntado' && r.hechos).toHaveLength(2)
    const decisiones = await readFile(join(alfa, 'docs/decisiones.md'), 'utf8')
    expect(decisiones).toContain('## D-2 — de la copia')
    expect(decisiones).toContain('## D-3 — del proyecto')
    const trabajo = await readFile(join(alfa, 'docs/trabajo.md'), 'utf8')
    expect(trabajo).toContain('T-2 — de la copia')
    expect(trabajo).toContain('T-3 — del proyecto')
    expect(existsSync(join(alfa, 'src/biblioteca.ts'))).toBe(true)
    expect(git(alfa, 'status', '--porcelain')).toBe('')
    // Ya juntada, no hay nada más.
    expect(await juntar(c)).toEqual({ resultado: 'al-dia' })
  })

  it('antes de cada turno la copia recibe lo nuevo del proyecto (una respuesta de la Bandeja)', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await escribir(alfa, 'docs/respuestas/Q-4.md', 'A\n')
    commit(alfa, 'respuesta')
    expect(await traerALaCopia(c)).toEqual({ resultado: 'juntado', commits: 1 })
    expect(existsSync(join(c.carpeta, 'docs/respuestas/Q-4.md'))).toBe(true)
    expect(await traerALaCopia(c)).toEqual({ resultado: 'al-dia' })
  })

  it('un choque de verdad no toca el proyecto ni deja la copia a medias', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await writeFile(join(c.carpeta, 'src/lista.ts'), 'export const a = 2\n')
    commit(c.carpeta, 'la copia cambia a')
    await writeFile(join(alfa, 'src/lista.ts'), 'export const a = 3\n')
    commit(alfa, 'el proyecto cambia a')
    const cabeza = git(alfa, 'rev-parse', 'HEAD')

    expect(await juntar(c)).toEqual({ resultado: 'choca', archivos: ['src/lista.ts'] })
    expect(git(alfa, 'rev-parse', 'HEAD')).toBe(cabeza)
    expect(git(alfa, 'status', '--porcelain')).toBe('')
    expect(await readFile(join(alfa, 'src/lista.ts'), 'utf8')).toBe('export const a = 3\n')
    expect(git(c.carpeta, 'status', '--porcelain')).toBe('')
    expect(existsSync(join(alfa, '.git', 'worktrees'))).toBe(true)
  })

  it('espera si el proyecto tiene cambios sin commit en lo que trae, y junta cuando se guardan', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await writeFile(join(c.carpeta, 'src/lista.ts'), 'export const a = 2\n')
    commit(c.carpeta, 'la copia cambia a')
    await writeFile(join(alfa, 'src/lista.ts'), 'export const a = 1 // a medias\n')
    const r = await juntar(c)
    expect(r.resultado).toBe('espera')
    expect(r.resultado === 'espera' && r.motivo).toBe(
      'El proyecto tiene cambios sin guardar en lo que trae la copia',
    )
    expect(await readFile(join(alfa, 'src/lista.ts'), 'utf8')).toBe('export const a = 1 // a medias\n')
    git(alfa, 'checkout', '--', 'src/lista.ts')
    expect(await juntar(c)).toMatchObject({ resultado: 'juntado', commits: 1 })
  })

  it('espera si el proyecto está en otra rama, o la copia ya no está', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await escribir(c.carpeta, 'src/b.ts', 'b\n')
    commit(c.carpeta, 'b')
    git(alfa, 'checkout', '-q', '-b', 'otra')
    expect(await juntar(c)).toEqual({
      resultado: 'espera',
      motivo: 'El proyecto está en la rama otra, no en dev',
    })
    expect(await juntar({ ...c, carpeta: join(raiz, 'no-esta') })).toEqual({
      resultado: 'espera',
      motivo: 'La copia ya no está',
    })
  })
})

describe('terminar y descartar (PA-9)', () => {
  it('con todo juntado borra la copia y la rama, aunque tenga dependencias instaladas', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await escribir(c.carpeta, 'node_modules/x/index.js', 'x\n')
    // Un enlace de carpeta a algo de afuera (como `npm link`; pnpm arma los suyos hacia `node_modules/.pnpm`): al
    // borrar la copia se va el enlace, nunca lo que hay del otro lado (`git worktree remove` lo borraba).
    const afuera = join(raiz, 'afuera')
    await escribir(afuera, 'paquete/index.js', 'no se toca\n')
    await symlink(join(afuera, 'paquete'), join(c.carpeta, 'node_modules', 'enlazado'), 'junction')
    await escribir(c.carpeta, 'src/b.ts', 'b\n')
    commit(c.carpeta, 'b')
    expect(await faltaParaTerminar(c)).toBe('Queda 1 commit sin juntar')
    await expect(borrarCopia(datos, c)).rejects.toThrow('Queda 1 commit sin juntar')
    await juntar(c)
    expect(await faltaParaTerminar(c)).toBeNull()
    await borrarCopia(datos, c)
    expect(existsSync(c.carpeta)).toBe(false)
    expect(git(alfa, 'branch', '--list', 'paralelo/*').trim()).toBe('')
    expect(await copiasDeGit(alfa)).toEqual([])
    expect(existsSync(join(alfa, 'src/b.ts'))).toBe(true)
    expect(await readFile(join(afuera, 'paquete/index.js'), 'utf8')).toBe('no se toca\n')
  })

  it('con cambios sin guardar no borra; descartar sí, con lo sin juntar', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await escribir(c.carpeta, 'src/b.ts', 'b\n')
    expect(await faltaParaTerminar(c)).toBe('Hay cambios sin guardar en la copia')
    commit(c.carpeta, 'b')
    await escribir(c.carpeta, 'src/c.ts', 'c\n')
    git(c.carpeta, 'add', '-A')
    git(c.carpeta, 'commit', '-qm', 'c')
    expect(await faltaParaTerminar(c)).toBe('Quedan 2 commits sin juntar')
    await escribir(c.carpeta, 'src/d.ts', 'd\n')
    await borrarCopia(datos, c, true)
    expect(existsSync(c.carpeta)).toBe(false)
    expect(git(alfa, 'branch', '--list', 'paralelo/*').trim()).toBe('')
    expect(existsSync(join(alfa, 'src/b.ts'))).toBe(false)
  })

  it('una copia borrada a mano se descarta igual', async () => {
    const c = await crearCopia(datos, alfa, 'biblioteca')
    await rm(c.carpeta, { recursive: true, force: true })
    await borrarCopia(datos, c, true)
    expect(git(alfa, 'branch', '--list', 'paralelo/*').trim()).toBe('')
    expect(await copiasDeGit(alfa)).toEqual([])
  })
})

describe('Paralelo: cuándo se junta y qué se le dice a la IA', () => {
  const frentes = [{ clave: 'biblioteca', nombre: 'Biblioteca', toca: ['src/biblioteca'], choques: [] }]

  function armar(trabajando = new Set<string>()) {
    const mandados: { ruta: string; texto: string; nueva: boolean }[] = []
    const cambios: string[] = []
    const juntados: string[] = []
    const p = new Paralelo({
      datos,
      trabajando: (r) => [...trabajando].some((t) => mismaRuta(t, r)),
      mandar: async (ruta, texto, nueva) => void mandados.push({ ruta, texto, nueva }),
      aLaVez: async () => 2,
      alCambio: (r) => cambios.push(r),
      alJuntar: (r) => juntados.push(r),
      ahora: () => 7,
    })
    return { p, mandados, cambios, juntados, trabajando }
  }

  it('empezar crea la copia, la anota y le manda el Próximo paso del frente', async () => {
    const { p, mandados, cambios } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    expect(mandados).toEqual([
      {
        ruta: c.carpeta,
        texto:
          'En paralelo: sigue con el Próximo paso del frente biblioteca (`docs/modulos/biblioteca/estado.md`). Es una copia nueva: si el proyecto usa dependencias, instálalas primero (`scripts.md`).',
        nueva: true,
      },
    ])
    expect(cambios).toEqual([alfa])
    expect(p.deQuien(c.carpeta)?.proyecto).toBe(alfa)
    expect(await p.instruccion(c.carpeta)).toContain(
      'Trabajas en una copia del proyecto para el frente biblioteca',
    )
    // Al proyecto, con una copia abierta, solo que otra IA trabaja a la vez (D-274 › 9).
    expect(await p.instruccion(alfa)).toBe(INSTRUCCION_OTRA_IA)
    expect(p.mensajeContinuar(c.carpeta)).toBe(
      'En paralelo: sigue con el Próximo paso del frente biblioteca (`docs/modulos/biblioteca/estado.md`).',
    )
    // Otra instancia (Iridium reabierto) la ve igual.
    const otra = armar().p
    await otra.iniciar()
    expect((await otra.vista(alfa)).map((v) => [v.frente, v.falta])).toEqual([['biblioteca', false]])
    expect((await p.puede(alfa, frentes)).get('biblioteca')).toEqual({ tipo: 'ya' })
    await expect(p.empezar(alfa, 'biblioteca', frentes)).rejects.toThrow('Ese frente ya trabaja en paralelo')
  })

  it('no empieza con cambios sin guardar en lo que toca el frente', async () => {
    const { p, mandados } = armar()
    await escribir(alfa, 'src/biblioteca/a.ts', 'a\n')
    await expect(p.empezar(alfa, 'biblioteca', frentes)).rejects.toThrow('Hay cambios sin guardar')
    expect(mandados).toEqual([])
  })

  it('al terminar un turno junta, pero espera si alguna de las dos IA trabaja', async () => {
    const { p, juntados, trabajando } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await escribir(c.carpeta, 'src/biblioteca/a.ts', 'a\n')
    commit(c.carpeta, 'a')
    trabajando.add(alfa)
    await p.alTerminarTurno(c.carpeta)
    expect(existsSync(join(alfa, 'src/biblioteca/a.ts'))).toBe(false)
    trabajando.delete(alfa)
    await p.vuelta()
    expect(existsSync(join(alfa, 'src/biblioteca/a.ts'))).toBe(true)
    expect(juntados).toEqual([alfa])
    expect((await leerArchivoCopias(datos)).copias[0]?.juntado).toEqual({ cuando: 7, commits: 1 })
  })

  it('un choque queda anotado y se va al juntar bien', async () => {
    const { p } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await writeFile(join(c.carpeta, 'src/lista.ts'), 'export const a = 2\n')
    commit(c.carpeta, 'copia')
    await writeFile(join(alfa, 'src/lista.ts'), 'export const a = 3\n')
    commit(alfa, 'proyecto')
    await p.alTerminarTurno(c.carpeta)
    expect((await p.vista(alfa))[0]?.choca).toEqual({ cuando: 7, archivos: ['src/lista.ts'] })
    // La IA del frente lo resuelve en su copia.
    git(c.carpeta, 'merge', '-q', 'dev', '-X', 'ours', '-m', 'resuelto')
    await p.alTerminarTurno(c.carpeta)
    expect((await p.vista(alfa))[0]?.choca).toBeNull()
    expect(await readFile(join(alfa, 'src/lista.ts'), 'utf8')).toBe('export const a = 2\n')
  })

  it('terminar junta lo último y borra; con la IA trabajando no', async () => {
    const { p, trabajando } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await escribir(c.carpeta, 'src/biblioteca/a.ts', 'a\n')
    commit(c.carpeta, 'a')
    trabajando.add(c.carpeta)
    await expect(p.terminar(c.carpeta)).rejects.toThrow('La IA del frente está trabajando')
    trabajando.delete(c.carpeta)
    await p.terminar(c.carpeta)
    expect(existsSync(c.carpeta)).toBe(false)
    expect(existsSync(join(alfa, 'src/biblioteca/a.ts'))).toBe(true)
    expect(await p.vista(alfa)).toEqual([])
    expect(await p.terminadas(alfa)).toEqual([{ frente: 'biblioteca', carpeta: c.carpeta }])
    // Su pestaña del chat la muestra una vez, y no mientras el frente tenga otra copia abierta (T-354).
    expect((await p.ultimasTerminadas(alfa)).map((t) => [t.frente, t.carpeta])).toEqual([
      ['biblioteca', c.carpeta],
    ])
    const otra = await p.empezar(alfa, 'biblioteca', frentes)
    expect(await p.ultimasTerminadas(alfa)).toEqual([])
    await p.terminar(otra.carpeta)
    expect((await p.ultimasTerminadas(alfa)).map((t) => t.carpeta)).toEqual([otra.carpeta])
  })

  it('terminar con el chat del proyecto trabajando dice lo sin juntar; descartar lo pierde', async () => {
    const { p, trabajando } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await escribir(c.carpeta, 'src/biblioteca/a.ts', 'a\n')
    commit(c.carpeta, 'a')
    trabajando.add(alfa)
    await expect(p.terminar(c.carpeta)).rejects.toThrow('Queda 1 commit sin juntar')
    await p.terminar(c.carpeta, true)
    expect(existsSync(join(alfa, 'src/biblioteca/a.ts'))).toBe(false)
    expect(await p.vista(alfa)).toEqual([])
  })

  it('antes de cada turno la copia trae lo del proyecto', async () => {
    const { p } = armar()
    const c = await p.empezar(alfa, 'biblioteca', frentes)
    await escribir(alfa, 'docs/respuestas/Q-4.md', 'A\n')
    commit(alfa, 'respuesta')
    await p.antesDeTurno(c.carpeta)
    expect(existsSync(join(c.carpeta, 'docs/respuestas/Q-4.md'))).toBe(true)
    await p.antesDeTurno(alfa) // un proyecto no es una copia: nada
  })
})

describe('la conversación de una copia que ya no está (T-225)', () => {
  const carpeta = 'C:/datos/copias/alfa-galeria'
  it('se lee enseguida aunque su carpeta no esté: no espera a la lista de proyectos', () => {
    expect(lugarDeCopia(carpeta, false, false)).toEqual({ tipo: 'copia', carpeta })
  })
  it('seguirla dice enseguida que ya no está', () => {
    expect(lugarDeCopia(carpeta, false, true)).toEqual({ tipo: 'ya-no-esta' })
  })
  it('con la carpeta, se lee y se sigue', () => {
    expect(lugarDeCopia(carpeta, true, false)).toEqual({ tipo: 'copia', carpeta })
    expect(lugarDeCopia(carpeta, true, true)).toEqual({ tipo: 'copia', carpeta })
  })
})
