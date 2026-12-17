// T-283: lo guardado de un plugin tiene un respaldo por día en una carpeta aparte, antes del primer cambio del día, con
// los últimos 14 días; quitar el plugin no lo toca.
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { DatosDePlugins, RESPALDOS_POR_PLUGIN } from '../src/main/infra/plugins'

const DIA = 86_400_000

describe('respaldos de lo guardado por los plugins', () => {
  let base = ''
  afterEach(async () => {
    if (base) await rm(base, { recursive: true, force: true })
  })

  it('copia lo de antes una vez por día, deja los últimos días y sobrevive a quitar el plugin', async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-respaldos-'))
    let ahora = new Date(2026, 11, 1, 12).getTime()
    const datos = new DatosDePlugins(join(base, 'plugins-datos'), join(base, 'respaldos'), () => ahora)
    const ruta = 'D:Alfa'

    // El primer guardado no tiene nada que respaldar.
    await datos.guardar(ruta, 'enlaces', 'lista', ['a'])
    const carpetas = async () => {
      const [h] = await readdir(join(base, 'respaldos')).catch(() => [] as string[])
      return h ? join(base, 'respaldos', h, 'enlaces') : null
    }
    expect(await carpetas()).toBeNull()

    // Al día siguiente, antes de cambiar, copia lo que había; el segundo cambio del día no copia de nuevo.
    ahora += DIA
    await datos.guardar(ruta, 'enlaces', 'lista', ['a', 'b'])
    await datos.guardar(ruta, 'enlaces', 'lista', ['a', 'b', 'c'])
    const dir = (await carpetas()) as string
    expect(await readdir(dir)).toEqual(['2026-12-02.json'])
    const copia = JSON.parse(await readFile(join(dir, '2026-12-02.json'), 'utf8')) as {
      guardado: { lista: string[] }
    }
    expect(copia.guardado.lista).toEqual(['a'])

    // Con muchos días, quedan los últimos.
    for (let i = 0; i < RESPALDOS_POR_PLUGIN + 3; i++) {
      ahora += DIA
      await datos.guardar(ruta, 'enlaces', 'lista', [String(i)])
    }
    const quedan = await readdir(dir)
    expect(quedan).toHaveLength(RESPALDOS_POR_PLUGIN)
    expect(quedan.at(-1)).toBe('2026-12-19.json')

    // Quitar el plugin borra lo guardado, no los respaldos.
    await datos.borrar(ruta, 'enlaces')
    expect(await readdir(dir)).toHaveLength(RESPALDOS_POR_PLUGIN)
  })
})
