// D-083: la carpeta Iridium con Ideas y Skills, aparte de los proyectos; crearlas al abrir y mudar las de antes con
// lo que depende de su ruta (enlaces de las skills, conversaciones de Claude Code, lo que recuerda Iridium).
import { mkdir, mkdtemp, readdir, readFile, readlink, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listarProyectos } from '../src/main/app/proyectos'
import { carpetaDeConversaciones, rutaMudada } from '../src/main/core/carpeta-iridium'
import { instruccionGeneral } from '../src/main/core/sesiones'
import {
  moverCarpeta,
  moverConversaciones,
  prepararCarpetaIridium,
  reenlazarSkills,
} from '../src/main/infra/carpeta-iridium'
import { ArchivoEscritos } from '../src/main/infra/escritos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'

let base: string
let raiz: string
let iridium: string
/** Una carpeta de Iridium de antes (la de D-083 o el `.iridium` de otra carpeta de proyectos). */
let anterior: string

async function archivo(ruta: string, texto: string) {
  await mkdir(join(ruta, '..'), { recursive: true })
  await writeFile(ruta, texto)
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-d083-'))
  raiz = join(base, 'Proyectos')
  iridium = join(base, 'Iridium')
  anterior = join(base, 'Documentos', 'Iridium')
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
})
afterEach(async () => {
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

describe('prepararCarpetaIridium', () => {
  it('sin nada, crea Ideas y Skills con lo mínimo y no hay mudanza', async () => {
    const r = await prepararCarpetaIridium(iridium)
    expect(r).toEqual({
      // La Biblioteca (D-429) solo dice dónde va: la crea quien escribe en ella.
      rutas: {
        ideas: join(iridium, 'Ideas'),
        skills: join(iridium, 'Skills'),
        biblioteca: join(iridium, 'Biblioteca'),
      },
      mudanza: null,
      // La carpeta Tema (T-75) no se crea sola: recién al hacer el tema.
      tema: null,
      // Tampoco la de las mascotas propias (MS-I2): recién con Crear la mía.
      mascotas: [],
    })
    expect((await readdir(join(iridium, 'Ideas'))).sort()).toEqual(['AGENTS.md', 'sueltas.md'])
    expect((await readdir(join(iridium, 'Skills'))).sort()).toEqual(['AGENTS.md', 'skills'])
    expect(await readFile(join(iridium, 'Ideas', 'sueltas.md'), 'utf8')).toContain('# Ideas sueltas')
  })

  it('no pisa lo que ya está', async () => {
    await archivo(join(iridium, 'Ideas', 'AGENTS.md'), '# Mías\n')
    await prepararCarpetaIridium(iridium)
    expect(await readFile(join(iridium, 'Ideas', 'AGENTS.md'), 'utf8')).toBe('# Mías\n')
  })

  it('el CLAUDE.md de antes pasa a AGENTS.md con su texto (D-263); con los dos, no toca nada', async () => {
    await archivo(join(iridium, 'Ideas', 'CLAUDE.md'), '# Mías\n')
    await archivo(join(iridium, 'Skills', 'CLAUDE.md'), '# Viejo\n')
    await archivo(join(iridium, 'Skills', 'AGENTS.md'), '# Nuevo\n')
    await prepararCarpetaIridium(iridium)
    expect((await readdir(join(iridium, 'Ideas'))).sort()).toEqual(['AGENTS.md'])
    expect(await readFile(join(iridium, 'Ideas', 'AGENTS.md'), 'utf8')).toBe('# Mías\n')
    expect((await readdir(join(iridium, 'Skills'))).sort()).toEqual(['AGENTS.md', 'CLAUDE.md'])
    expect(await readFile(join(iridium, 'Skills', 'AGENTS.md'), 'utf8')).toBe('# Nuevo\n')
  })

  it('con las de una carpeta de Iridium anterior, las usa, ofrece mudarlas y no crea las nuevas', async () => {
    await archivo(join(anterior, 'Ideas', 'ideas.md'), '# Ideas\n')
    await archivo(join(anterior, 'Skills', 'CLAUDE.md'), '# Skills\n')
    const r = await prepararCarpetaIridium(iridium, true, [anterior])
    const viejas = { ideas: join(anterior, 'Ideas'), skills: join(anterior, 'Skills') }
    // La Biblioteca que todavía no hay va directo en la nueva: no se suma algo más para mover.
    expect(r.rutas).toEqual({ ...viejas, biblioteca: join(iridium, 'Biblioteca') })
    expect(r.mudanza).toEqual({ ...viejas, biblioteca: null })
    expect(await readdir(base)).not.toContain('Iridium')
  })

  it('si solo falta mudar una, la otra se crea en la carpeta Iridium', async () => {
    await archivo(join(anterior, 'Ideas', 'ideas.md'), '# Ideas\n')
    const r = await prepararCarpetaIridium(iridium, true, [anterior])
    expect(r.rutas).toMatchObject({ ideas: join(anterior, 'Ideas'), skills: join(iridium, 'Skills') })
    expect(r.mudanza).toEqual({ ideas: join(anterior, 'Ideas'), skills: null, biblioteca: null })
  })

  it('la Biblioteca de una carpeta anterior se usa y se ofrece mudar con las otras (D-429)', async () => {
    await archivo(join(anterior, 'Biblioteca', 'juegos', 'a.md'), '# A\n')
    const r = await prepararCarpetaIridium(iridium, true, [anterior])
    expect(r.rutas.biblioteca).toBe(join(anterior, 'Biblioteca'))
    expect(r.mudanza).toEqual({ ideas: null, skills: null, biblioteca: join(anterior, 'Biblioteca') })
    // Sin la carpeta de proyectos no se crea nada, tampoco ella.
    expect((await prepararCarpetaIridium(join(base, 'otra'), false)).rutas.biblioteca).toBeNull()
  })

  it('T-42: una carpeta Ideas en la carpeta de proyectos es un proyecto más, no la de antes', async () => {
    await archivo(join(raiz, 'Ideas', 'ideas.md'), '# Ideas\n')
    const r = await prepararCarpetaIridium(iridium)
    expect(r.rutas.ideas).toBe(join(iridium, 'Ideas'))
    expect(r.mudanza).toBeNull()
    const lista = await listarProyectos(raiz, iridium, r)
    if (lista.tipo !== 'lista') throw new Error(lista.tipo)
    expect(lista.proyectos.map((p) => p.nombre).sort()).toEqual(['Alfa', 'Ideas'])
  })

  it('D-087: con .iridium en la carpeta de proyectos, también ofrece traer las de una carpeta de Iridium anterior', async () => {
    const vault = join(raiz, '.iridium')
    await archivo(join(anterior, 'Ideas', 'ideas.md'), '# Ideas\n')
    await archivo(join(anterior, 'Skills', 'CLAUDE.md'), '# Skills\n')
    const r = await prepararCarpetaIridium(vault, true, [join(base, 'no-esta'), anterior])
    expect(r.mudanza).toEqual({
      ideas: join(anterior, 'Ideas'),
      skills: join(anterior, 'Skills'),
      biblioteca: null,
    })
    // Ya en .iridium, no hay nada para mudar aunque las viejas sigan.
    await archivo(join(vault, 'Ideas', 'ideas.md'), '# Ideas\n')
    await archivo(join(vault, 'Skills', 'CLAUDE.md'), '# Skills\n')
    expect((await prepararCarpetaIridium(vault, true, [anterior])).mudanza).toBeNull()
  })
})

describe('listarProyectos con la carpeta Iridium', () => {
  it('Ideas y Skills llegan aparte; las de antes no salen en la grilla', async () => {
    await archivo(join(anterior, 'Ideas', 'ideas.md'), '# Ideas\n')
    const enDisco = await prepararCarpetaIridium(iridium, true, [anterior])
    const lista = await listarProyectos(raiz, iridium, enDisco)
    if (lista.tipo !== 'lista') throw new Error(lista.tipo)
    expect(lista.proyectos.map((p) => p.nombre)).toEqual(['Alfa'])
    expect(lista.iridium.carpeta).toBe(iridium)
    expect(lista.iridium.ideas?.ruta).toBe(join(anterior, 'Ideas'))
    expect(lista.iridium.skills?.ruta).toBe(join(iridium, 'Skills'))
    expect(lista.iridium.mudanza).toEqual({ ideas: join(anterior, 'Ideas'), skills: null, biblioteca: null })
  })

  it('sin carpeta de proyectos, Ideas y Skills igual están', async () => {
    const enDisco = await prepararCarpetaIridium(iridium)
    const lista = await listarProyectos(join(base, 'no-existe'), iridium, enDisco)
    expect(lista.tipo).toBe('error')
    expect(lista.iridium.ideas?.ruta).toBe(join(iridium, 'Ideas'))
  })
})

describe('la mudanza', () => {
  it('mueve la carpeta entera y no pisa una que ya existe', async () => {
    await archivo(join(raiz, 'Ideas', '.git', 'HEAD'), 'ref: refs/heads/main\n')
    await archivo(join(raiz, 'Ideas', 'ideas.md'), '# Ideas\n')
    await moverCarpeta(join(raiz, 'Ideas'), join(iridium, 'Ideas'))
    expect((await readdir(join(iridium, 'Ideas'))).sort()).toEqual(['.git', 'ideas.md'])
    expect(await readdir(raiz)).toEqual(['Alfa'])
    await mkdir(join(raiz, 'Otra'))
    await expect(moverCarpeta(join(raiz, 'Otra'), join(iridium, 'Ideas'))).rejects.toThrow('Ya existe')
  })

  it('rehace los enlaces de las skills propias y deja los demás', async () => {
    const antes = join(anterior, 'Skills')
    const despues = join(iridium, 'Skills')
    const claude = join(base, '.claude')
    await archivo(join(antes, 'skills', 'guia', 'SKILL.md'), '# guía\n')
    await archivo(join(base, 'afuera', 'ajena', 'SKILL.md'), '# ajena\n')
    await mkdir(join(claude, 'skills'), { recursive: true })
    await symlink(join(antes, 'skills', 'guia'), join(claude, 'skills', 'guia'), 'junction')
    await symlink(join(base, 'afuera', 'ajena'), join(claude, 'skills', 'ajena'), 'junction')
    await moverCarpeta(antes, despues)
    expect(await reenlazarSkills(claude, antes, despues)).toEqual([])
    expect(await readlink(join(claude, 'skills', 'guia'))).toMatch(
      /Iridium[\\/]Skills[\\/]skills[\\/]guia[\\/]?$/,
    )
    expect(await readFile(join(claude, 'skills', 'guia', 'SKILL.md'), 'utf8')).toBe('# guía\n')
    expect(await readlink(join(claude, 'skills', 'ajena'))).toMatch(/afuera[\\/]ajena[\\/]?$/)
  })

  it('lleva las conversaciones de Claude Code; si ya había, las suma', async () => {
    const claude = join(base, '.claude')
    const antes = join(anterior, 'Ideas')
    const despues = join(iridium, 'Ideas')
    // Claude Code a veces guarda la letra del disco en minúscula.
    const vieja = carpetaDeConversaciones(antes).replace(/^./, (l) => l.toLowerCase())
    await archivo(join(claude, 'projects', vieja, 'a.jsonl'), '{}\n')
    await moverConversaciones(claude, antes, despues)
    expect(await readdir(join(claude, 'projects', carpetaDeConversaciones(despues)))).toEqual(['a.jsonl'])

    await archivo(join(claude, 'projects', vieja, 'b.jsonl'), '{}\n')
    await moverConversaciones(claude, antes, despues)
    expect((await readdir(join(claude, 'projects', carpetaDeConversaciones(despues)))).sort()).toEqual([
      'a.jsonl',
      'b.jsonl',
    ])
  })

  it('lo que recuerda Iridium pasa a la ruta nueva', async () => {
    const sesiones = new ArchivoSesiones(join(base, 'datos', 'sesiones.json'))
    const escritos = new ArchivoEscritos(join(base, 'datos', 'escritos.json'))
    const resumen = {
      ruta: 'C:/P/Ideas',
      empezadaEn: 'iridium' as const,
      ultimoUso: 1,
      detenida: false,
      ultimoEstado: 'terminada' as const,
      preguntas: [],
    }
    await sesiones.guardar('uno', resumen)
    await sesiones.guardar('dos', resumen)
    await sesiones.guardar('otra', { ...resumen, ruta: 'C:/P/Alfa' })
    await escritos.guardar('C:/P/Ideas', { texto: 'a medio escribir', adjuntos: [] })
    await sesiones.mudarRuta('C:/P/Ideas', 'C:/I/Ideas')
    await escritos.mudarRuta('C:/P/Ideas', 'C:/I/Ideas')
    const releidas = new ArchivoSesiones(join(base, 'datos', 'sesiones.json'))
    expect((await releidas.de('uno'))?.ruta).toBe('C:/I/Ideas')
    expect((await releidas.de('dos'))?.ruta).toBe('C:/I/Ideas')
    expect((await releidas.de('otra'))?.ruta).toBe('C:/P/Alfa')
    const todos = await new ArchivoEscritos(join(base, 'datos', 'escritos.json')).todos()
    expect([...todos]).toEqual([['C:/I/Ideas', { texto: 'a medio escribir', adjuntos: [] }]])
  })
})

describe('rutaMudada', () => {
  it('cambia lo que está adentro, sin distinguir mayúsculas, y deja lo de afuera', () => {
    expect(rutaMudada('D:\\P\\Skills vieja\\skills\\x', 'd:\\p\\skills vieja', 'D:\\I\\Skills')).toBe(
      join('D:\\I\\Skills', 'skills', 'x'),
    )
    expect(rutaMudada('D:\\P\\Skills vieja', 'D:\\P\\Skills vieja', 'D:\\I\\Skills')).toBe('D:\\I\\Skills')
    expect(rutaMudada('D:\\P\\Skills vieja 2\\x', 'D:\\P\\Skills vieja', 'D:\\I\\Skills')).toBeNull()
    expect(rutaMudada('E:\\otra\\x', 'D:\\P\\Skills vieja', 'D:\\I\\Skills')).toBeNull()
  })
})

describe('la instrucción del chat general', () => {
  it('dice dónde está la carpeta de proyectos', () => {
    expect(instruccionGeneral('D:\\Proyectos')).toContain('La carpeta de proyectos es D:\\Proyectos')
  })
})
