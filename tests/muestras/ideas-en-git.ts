// Lo compartido por las pruebas de T-435: un proyecto con git de verdad, una copia y quien guarda lo que escribe Iridium.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, vi } from 'vitest'
import { GuardadoDeIdeas } from '../../src/main/app/guardar-ideas'
import { type LugarIdeas, lugarDeProyecto } from '../../src/main/app/ideas'
import { pedirAIridium } from '../../src/main/app/mcp-iridium'
import { Paralelo } from '../../src/main/app/paralelo'
import type { Copia } from '../../src/main/core/paralelo'
import { crearCopia } from '../../src/main/infra/copias'
import { darNumero } from '../../src/main/infra/numeros'
import { repoModelo } from '../preparar/repo-modelo'

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 })

export const TRABAJO = '# Trabajo\n\n## T-1 — Algo\nEstado: nueva · Idea: IA\nTexto.\n'
/** Lo de cada prueba: la carpeta, el proyecto y lo que guarda. */
export const pc = {} as {
  raiz: string
  alfa: string
  datos: string
  cola: GuardadoDeIdeas
  paralelo: Paralelo
  registro: string[]
  ocupado: boolean
}

export const git = (carpeta: string, ...args: string[]) =>
  execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true, stdio: 'pipe' })
export const estado = () => git(pc.alfa, 'status', '--porcelain', '--untracked-files=all')
export const mensajes = () => git(pc.alfa, 'log', '--format=%s').trim().split(/\r?\n/)
export const enGit = (archivo = 'docs/trabajo.md', cual = 'HEAD:') =>
  git(pc.alfa, 'show', `${cual}${archivo}`)
export const delUltimo = () =>
  git(pc.alfa, 'show', '--name-only', '--format=', 'HEAD').split(/\r?\n/).filter(Boolean).sort()
export const escribir = async (carpeta: string, ruta: string, texto: string) => {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), texto)
}
export const leer = (carpeta = pc.alfa) => readFile(join(carpeta, 'docs/trabajo.md'), 'utf8')
export const veces = (texto: string, codigo: string) => texto.split(`## ${codigo} `).length - 1

export const LEJOS = { guardar: 600_000, nota: 600_000, reintentar: 600_000 }
export const libro = () => join(pc.datos, 'ideas-por-guardar.json')
export const crearCola = (ms = LEJOS) =>
  new GuardadoDeIdeas(
    {
      archivo: libro(),
      ocupado: async () => pc.ocupado,
      enFila: (ruta, f) => pc.paralelo.sinCruzarse(ruta, f),
      ramas: (ruta) => pc.paralelo.bases(ruta),
      numerar: (ruta) => darNumero(join(pc.datos, 'numeros'), ruta, 'T'),
      registrar: (t) => pc.registro.push(t),
    },
    ms,
  )
export const lugar = (): LugarIdeas => ({ ...lugarDeProyecto(pc.alfa), registro: pc.cola.registro(pc.alfa) })
export const pedir = (codigo = 'T-2') =>
  pedirAIridium(join(pc.raiz, 'Beta'), null, { titulo: 'Falta algo', texto: 'Hace falta.' }, undefined, {
    carpeta: pc.alfa,
    numerar: async () => codigo,
    nombres: { de: async () => ({}), anotar: async () => {} },
    registro: pc.cola.registro(pc.alfa),
  })
/** Una copia de un encargo que cambia `trabajo.md` y ya guardó lo suyo. */
export const copiaLista = async (): Promise<Copia> => {
  const c = await crearCopia(pc.datos, pc.alfa, 'biblioteca')
  await escribir(c.carpeta, 'docs/trabajo.md', `${TRABAJO}\n## T-9 — De la copia\nEstado: hecho\n`)
  git(c.carpeta, 'commit', '-qam', 'la copia')
  return c
}
/** Iridium se cierra de golpe y se vuelve a abrir. */
export const reabrir = () => {
  pc.cola.cerrar()
  pc.cola = crearCola()
}

const alfaDeMuestra = repoModelo(async (alfa) => {
  git(alfa, 'init', '-q', '-b', 'dev')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'core.autocrlf', 'false')
  await escribir(alfa, 'docs/README.md', '# Docs\n\n**Framework:** 2026-11-16\n')
  await escribir(alfa, 'docs/trabajo.md', TRABAJO)
  await escribir(alfa, 'src/lista.ts', 'export const a = 1\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-qm', 'inicio')
})

export function preparar(): void {
  beforeEach(async () => {
    pc.raiz = await mkdtemp(join(tmpdir(), 'iridium-t435-'))
    pc.alfa = join(pc.raiz, 'Alfa')
    pc.datos = join(pc.raiz, 'datos')
    pc.registro = []
    pc.ocupado = false
    await alfaDeMuestra(pc.alfa)
    pc.paralelo = new Paralelo({
      datos: pc.datos,
      trabajando: () => false,
      mandar: async () => {},
      aLaVez: async () => 2,
      alCambio: () => {},
      guardarLoEscrito: (r) => pc.cola.guardar(r),
      sinLoEscrito: (r, xs) => pc.cola.sinLosDeIridium(r, xs),
    })
    pc.cola = crearCola()
  })

  afterEach(async () => {
    pc.cola.cerrar()
    await rm(pc.raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })
}
