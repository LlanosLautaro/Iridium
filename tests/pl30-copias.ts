// Copias de Iridium para probar la Biblioteca publicada (PL-I30): cada una con su carpeta, sus datos y su semilla, contra
// un GitHub de mentira en la PC.
import { mkdir, mkdtemp, readdir, readFile, rm, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { type ParaPublicar, Publicador } from '../src/main/app/biblioteca-publicar'
import { huellaDe } from '../src/main/core/biblioteca-cambios'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { BibliotecaPublicada } from '../src/main/infra/biblioteca-publicada'
import { githubDePrueba, REPO_DE_PRUEBA } from '../src/main/infra/github-de-prueba'
import { apiDeGithub } from '../src/main/infra/instaladores-tienda'
import { GithubDeMentira } from './github-de-mentira'

export const entrada = (titulo: string, cuerpo = 'Uno.') =>
  [
    `# ${titulo}`,
    '',
    '**Resumen:** una entrada de prueba. Todos.',
    '**Clase:** guía',
    '**Para:** app, herramienta, juego',
    '**Se aplica:** al probar.',
    '**Fuente:** propia (D-1)',
    '**Revisada:** 2026-12-02',
    '',
    cuerpo,
    '',
    '## Dónde buscar más',
    '- Algo: https://ejemplo.com',
    '',
  ].join('\n')

export let base: string
export let github: GithubDeMentira
export let registro: string[]
export async function preparar() {
  base = await mkdtemp(join(tmpdir(), 'iridium-pl30-'))
  github = await new GithubDeMentira().abrir()
  registro = []
}
export async function limpiar() {
  await github.cerrar()
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
}

export const PRIVADO = {
  carpetaProyectos: 'D:\\Cosas\\PROYECTOS',
  usuario: 'perez.muestra',
  proyectos: ['Zafiro Nublado'],
}

export async function escribir(raiz: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(dirname(join(raiz, ruta)), { recursive: true })
    await writeFile(join(raiz, ruta), texto)
  }
}
export async function todo(raiz: string): Promise<Record<string, string>> {
  const r: Record<string, string> = {}
  for (const e of await readdir(raiz, { withFileTypes: true, recursive: true }))
    if (e.isFile()) {
      const ruta = join(e.parentPath, e.name)
      r[ruta.slice(raiz.length + 1).replaceAll('\\', '/')] = await readFile(ruta, 'utf8')
    }
  return r
}

/** Una copia de Iridium: su carpeta Biblioteca, sus datos y su semilla. */
export class Copia {
  readonly carpeta: string
  readonly datos: string
  readonly semilla: string
  readonly publicador = new Publicador()
  /** Null: la hora de verdad. */
  reloj: Date | null = new Date('2026-12-28T10:00:00.000Z')
  constructor(readonly nombre: string) {
    this.carpeta = join(base, nombre, 'Biblioteca')
    this.datos = join(base, nombre, 'datos', 'biblioteca')
    this.semilla = join(base, nombre, 'semilla')
  }
  get nube() {
    const falso = githubDePrueba(github.base)
    if (!falso) throw new Error('sin servidor')
    return new BibliotecaPublicada({
      carpeta: this.datos,
      repo: REPO_DE_PRUEBA,
      pedir: falso.pedir,
      api: apiDeGithub(REPO_DE_PRUEBA, falso),
      registrar: (t) => registro.push(t),
      ahora: () => this.reloj ?? new Date(),
      espera: 5,
    })
  }
  get escritor() {
    return new CarpetaBiblioteca({
      semilla: this.semilla,
      publicada: () => this.nube.guardada(),
      registrar: (t) => registro.push(t),
    })
  }
  async sembrar(archivos: Record<string, string>, publicada = '2026-12-20T10:00:00.000Z') {
    await rm(this.semilla, { recursive: true, force: true })
    await escribir(this.semilla, archivos)
    const huellas = Object.fromEntries(Object.entries(archivos).map(([r, t]) => [r, huellaDe(t)]))
    await writeFile(
      join(this.semilla, 'biblioteca.json'),
      JSON.stringify({ formato: 1, publicada, archivos: huellas }),
    )
  }
  abrir = () => this.escritor.abrir(this.carpeta)
  para = (x: Partial<ParaPublicar> = {}): ParaPublicar => ({
    escritor: this.escritor,
    carpeta: this.carpeta,
    fijas: new Set(),
    nube: this.nube,
    privado: async () => PRIVADO,
    comunes: async () => '',
    registrar: (t) => registro.push(t),
    ...x,
  })
  async publicar() {
    const p = this.para()
    const r = await this.publicador.repasar(p)
    if (r.tipo !== 'ok') throw new Error(r.motivo)
    return this.publicador.publicar(p, r.foto)
  }
  /** Lo que hace Iridium cada seis horas. */
  async ponerseAlDia() {
    const m = await this.nube.mirar()
    if (m.tipo === 'nueva') await this.escritor.traer(this.carpeta, m.publicada)
    return m
  }
  poner = (archivos: Record<string, string>) => escribir(this.carpeta, archivos)
  sacar = (ruta: string) => unlink(join(this.carpeta, ruta))
  async entradas() {
    return Object.fromEntries(
      Object.entries(await todo(this.carpeta)).filter(([r]) => !r.startsWith('.iridium/')),
    )
  }
  async esperan() {
    return [...(await this.escritor.esperan(this.carpeta)).textos.keys()].sort()
  }
}

export const A = 'juegos/a.md'
export const B = 'juegos/b.md'
export const C = 'diseno/c.md'
export const TRES = { [A]: entrada('Mapas'), [B]: entrada('Mundos'), [C]: entrada('Colores') }
export async function dosCopias(archivos: Record<string, string> = TRES, enHora = false) {
  const una = new Copia('una')
  if (enHora) una.reloj = null
  await una.sembrar(archivos)
  await una.abrir()
  const r = await una.publicar()
  if (r.tipo !== 'ok') throw new Error(JSON.stringify(r))
  const otra = new Copia('otra')
  await otra.sembrar(archivos)
  await otra.abrir()
  await otra.ponerseAlDia()
  if (!enHora) una.reloj = new Date('2026-12-29T10:00:00.000Z')
  return { una, otra }
}
