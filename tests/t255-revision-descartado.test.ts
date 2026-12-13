// T-255: la revisión del avance solo no le pide pasos a un frente descartado; a uno sin terminar sin nada por hacer, sí.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Documentos } from '../src/main/app/documentos'
import { revisionDe } from '../src/main/app/mapa'

const ESTADO =
  '# Estado\n\n## Hito actual\n10 — Operación — en curso\n\n' +
  '## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n' +
  '| Pantallas (`modulos/pantallas/estado.md`) | sección | 2. Definición | descartado (D-9) |\n' +
  '| Tablero (`modulos/tablero/estado.md`) | sección | 7. Construcción | en curso |\n' +
  '| Editor (`modulos/editor/estado.md`) | sección | 9. Lanzamiento | hecho |\n\n' +
  '## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

const FRENTE = (nombre: string) =>
  `# Estado del módulo: ${nombre}\n\n**Toca:** \`src/${nombre.toLowerCase()}/\`\n\n## Ruta\n- [x] Lo primero\n- [-] Lo que no va\n`

describe('la revisión y los frentes descartados (T-255)', () => {
  let dir: string
  const escribir = async (ruta: string, texto: string) => {
    const archivo = join(dir, ruta)
    await mkdir(dirname(archivo), { recursive: true })
    await writeFile(archivo, texto)
  }

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t255-'))
    await escribir('docs/README.md', '# Docs\n\n**Framework:** 2026-12-10\n')
    await escribir('docs/estado.md', ESTADO)
    await escribir('docs/trabajo.md', '# Trabajo\n')
    for (const n of ['Pantallas', 'Tablero', 'Editor'])
      await escribir(`docs/modulos/${n.toLowerCase()}/estado.md`, FRENTE(n))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('pide pasos solo al frente sin terminar: ni al descartado ni al hecho', async () => {
    const r = revisionDe(await new Documentos().de(dir), { ruta: dir, nombre: 'Alfa' })
    expect(r.sinPasos).toEqual(['Tablero'])
  })
})
