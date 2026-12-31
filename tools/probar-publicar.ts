// Prueba el camino entero de `tools/publicar.ts` con la app armada, sin subir nada (T-412): levanta un GitHub de mentira
// en esta PC, corre la publicación contra él y dice qué versión y qué archivos saldrían. Se corre desde la carpeta que
// tiene `release/` (tarda uno o dos minutos: arma y repasa el instalador de verdad).
// Uso: node --experimental-strip-types tools/probar-publicar.ts [lo mismo que publicar.ts]
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

interface Archivo {
  id: number
  name: string
  size: number
}
const version: { tag_name?: string; draft?: boolean; body?: string; assets: Archivo[] } = { assets: [] }
let id = 1

const servidor = createServer((q, s) => {
  const partes: Buffer[] = []
  q.on('data', (d: Buffer) => partes.push(d))
  q.on('end', () => {
    const cuerpo = Buffer.concat(partes)
    const url = new URL(q.url ?? '/', 'http://127.0.0.1')
    const responder = (estado: number, d?: unknown) => {
      s.writeHead(estado, { 'Content-Type': 'application/json' })
      s.end(d === undefined ? '' : JSON.stringify(d))
    }
    const cual = Number(/\/assets\/(\d+)$/.exec(url.pathname)?.[1])
    const yo = `http://${q.headers.host}`
    if (url.pathname.includes('/tags/')) responder(404, {})
    else if (q.method === 'GET') responder(200, url.pathname.endsWith('/releases') ? [] : version)
    else if (q.method === 'POST' && url.pathname.endsWith('/assets')) {
      const archivo = { id: id++, name: url.searchParams.get('name') ?? '', size: cuerpo.length }
      version.assets.push(archivo)
      responder(201, archivo)
    } else if (q.method === 'POST') {
      Object.assign(version, JSON.parse(cuerpo.toString()))
      responder(201, { id: 1, upload_url: `${yo}${url.pathname}/1/assets{?name,label}` })
    } else if (q.method === 'PATCH') {
      const archivo = version.assets.find((a) => a.id === cual)
      Object.assign(archivo ?? version, JSON.parse(cuerpo.toString()))
      responder(200, { html_url: `${yo}/de-mentira` })
    } else {
      version.assets = version.assets.filter((a) => a.id !== cual)
      responder(204)
    }
  })
})
await new Promise<void>((l) => servidor.listen(0, '127.0.0.1', l))
const carpeta = await mkdtemp(join(tmpdir(), 'iridium-probar-publicar-'))
const resultado = join(carpeta, 'resultado.json')
const codigo = await new Promise<number | null>((listo) => {
  const p = spawn(
    process.execPath,
    [
      '--experimental-strip-types',
      join(import.meta.dirname, 'publicar.ts'),
      ...process.argv.slice(2),
      '--resultado',
      resultado,
    ],
    {
      stdio: 'inherit',
      windowsHide: true,
      env: { ...process.env, IRIDIUM_GITHUB: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}` },
    },
  )
  p.on('close', listo)
})
servidor.close()
console.log('')
console.log(`Terminó con ${codigo}. Queda anotado: ${await readFile(resultado, 'utf8').catch(() => 'nada')}`)
if (version.tag_name && version.draft === false) {
  console.log(`Saldría ${version.tag_name}, con:`)
  for (const a of version.assets) console.log(`  ${a.name} (${(a.size / 1024 / 1024).toFixed(1)} MB)`)
} else console.log('No saldría ninguna versión.')
await rm(carpeta, { recursive: true, force: true })
process.exitCode = codigo ?? 1
