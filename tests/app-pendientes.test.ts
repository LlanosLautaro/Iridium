// Casos de uso de Pendientes (I-3) con un proyecto de verdad en una carpeta temporal: leer los pendientes con lo que
// citan, responder (sin pisar lo que cambió afuera), guardar a medias fuera del proyecto y ver un documento.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import { borradorVacio } from '../src/compartido/respuestas'
import { Pendientes } from '../src/main/app/pendientes'
import { ArchivoBorradores } from '../src/main/infra/borradores'

let carpeta: string
let datos: string
let pendientes: Pendientes

const ESTADO = `# Estado

## Preguntas abiertas
- **Q-7 — ¿La miniatura es 3D o plana?**
  Tipo: decisión
  Contexto: D-032 (miniaturas), \`04-ux.md\` › W-14. Opciones: A) 3D (recomendada) · B) plana.
- **Q-8 — ¿I-4 funciona?**
  Tipo: prueba · frena
  Contexto: sigue \`07-construccion.md\` › I-4.
  - [ ] Abre la app
  - [ ] Clasifica
- **Q-9 — ¿Qué nombre le ponemos?**
- **Q-5 — ¿Vieja?**

## Próximo paso
Seguir.
`

async function escribir(ruta: string, texto: string) {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), texto)
}

async function leer(): Promise<PendienteVista[]> {
  const r = await pendientes.proyecto(carpeta)
  if (r.tipo !== 'ok') throw new Error(r.mensaje)
  return r.pendientes
}

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-pend-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-pend-datos-'))
  pendientes = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')), () => 1000)
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/decisiones.md', '# Decisiones\n\n## D-032 — Miniaturas\nSe generan al importar.\n')
  await escribir('docs/04-ux.md', '# UX\n\n### W-14 — Galería\nGrilla de cuatro columnas.\n')
  await escribir('docs/07-construccion.md', '# Construcción\n\n### I-4 — Clasificar\nLa prueba.\n')
  await escribir('docs/respuestas/Q-5.md', '# Q-5 — ¿Vieja?\n\nSí.\n\n> Procesada el 2026-10-20 → D-1\n')
})

afterEach(async () => {
  await rm(carpeta, { recursive: true, force: true })
  await rm(datos, { recursive: true, force: true })
})

describe('Pendientes', () => {
  it('lee los pendientes en el orden de W-5, con tipo, opciones, puntos y lo que citan (H-9)', async () => {
    const ps = await leer()
    // Primero la que frena; las procesadas no están.
    expect(ps.map((p) => p.codigo)).toEqual(['Q-8', 'Q-7', 'Q-9'])
    const [q8, q7, q9] = ps
    expect(q8).toMatchObject({ tipo: 'prueba', frena: true, puntos: ['Abre la app', 'Clasifica'] })
    expect(q8?.borrador.marcas).toEqual([false, false])
    expect(q7?.opciones.map((o) => o.letra)).toEqual(['A', 'B'])
    expect(q7?.contextoHtml).toContain('data-codigo="D-32"')
    expect(q7?.contextoHtml).not.toContain('Tipo:')
    expect(q7?.citas).toMatchObject([
      { tipo: 'seccion', etiqueta: 'D-032', titulo: 'D-032 — Miniaturas', cortada: false },
      { tipo: 'seccion', etiqueta: '04-ux.md › W-14', ruta: 'docs/04-ux.md', ancla: 'w-14' },
    ])
    expect(q7?.citas[0]?.tipo === 'seccion' && q7.citas[0].html).toContain('Se generan al importar.')
    expect(q9).toMatchObject({ tipo: 'consulta', frena: false, estado: 'sin-responder', huella: '' })
  })

  it('los scripts citados en el contexto o en una casilla vienen para correrlos; otra sección de scripts.md, no (T-169)', async () => {
    await escribir(
      'docs/scripts.md',
      '# Scripts\n\n## Armar la app\nLa arma.\n**Ejecutar:** `pnpm armar`\n\n## Notas\nSin línea para ejecutar.\n\n## Ver la salida\n**Abrir:** `salida`\n',
    )
    await escribir(
      'docs/estado.md',
      ESTADO.replace(
        '- **Q-9 — ¿Qué nombre le ponemos?**',
        [
          '- **Q-9 — ¿Qué nombre le ponemos?**',
          '  Tipo: prueba',
          '  Contexto: con la versión nueva (`scripts.md` › Armar la app); ver `scripts.md` › Notas y `scripts.md` › Otro.',
          '  - [ ] Abre `scripts.md` › Ver la salida y mira el archivo',
          '  - [ ] Arma de nuevo (`scripts.md` › Armar la app)',
        ].join('\n'),
      ),
    )
    const q9 = (await leer()).find((p) => p.codigo === 'Q-9')
    // El del contexto, arriba; el de una casilla, en ella, sin repetir el que ya está arriba (T-401).
    expect(q9?.scripts).toMatchObject([
      { nombre: 'Armar la app', modo: 'comando', valor: 'pnpm armar', falta: null },
    ])
    expect(q9?.junto.puntos.map((x) => x.scripts)).toMatchObject([
      [{ nombre: 'Ver la salida', modo: 'abrir', valor: 'salida' }],
      [],
    ])
    // Las citas del contexto siguen igual, con Notas y la que no está.
    expect(q9?.citas.map((c) => c.etiqueta)).toEqual([
      'scripts.md › Armar la app',
      'scripts.md › Notas',
      'scripts.md › Otro',
    ])
    expect((await leer()).find((p) => p.codigo === 'Q-7')?.scripts).toEqual([])
  })

  it.each([
    ['«Ver la salida» (`scripts.md`)', true],
    ['Scripts › Ver la salida (`docs/scripts.md`)', true],
    ['Scripts › «Ver la salida»', true],
    ['`scripts.md` › «ver la salida»', true],
    ['quiero ver la salida de siempre', false],
    ['Scripts › Ver la salida vieja', false],
    ['Scripts › «Notas»', false],
  ])('el botón del script nombrado como %s: %s (T-400)', async (cita, sale) => {
    await escribir(
      'docs/scripts.md',
      '# Scripts\n\n## Notas\nNada.\n\n## Ver la salida\n**Abrir:** `salida`\n',
    )
    for (const cuerpo of [
      `  Contexto: mira ${cita}.`,
      `  Decide: si alcanza con ${cita}.`,
      `  - [ ] Con ${cita}.`,
    ]) {
      await escribir('docs/estado.md', `## Preguntas abiertas\n- **Q-9 — Mira**\n  Tipo: prueba\n${cuerpo}\n`)
      const q9 = (await leer()).find((p) => p.codigo === 'Q-9')
      const suyos = [...(q9?.scripts ?? []), ...(q9?.junto.puntos ?? []).flatMap((x) => x.scripts)]
      expect(suyos.map((s) => s.nombre)).toEqual(sale ? ['Ver la salida'] : [])
    }
  })

  it('responder escribe respuestas/Q-n.md con el formato de la guía y pasa a «respondida» (H-10)', async () => {
    const q7 = (await leer()).find((p) => p.codigo === 'Q-7')
    const r = await pendientes.responder(carpeta, {
      codigo: 'Q-7',
      borrador: { ...borradorVacio(0), opcion: 'A', nota: 'Con sombra.' },
      huella: q7?.huella ?? '',
      forzar: false,
    })
    expect(r).toMatchObject({ tipo: 'guardado', pendiente: { estado: 'respondida' } })
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-7.md'), 'utf8')).toBe(
      '# Q-7 — ¿La miniatura es 3D o plana?\n\n**Opción:** A) 3D\n\nCon sombra.\n',
    )
    // Sin temporales a medio escribir.
    expect((await readdir(join(carpeta, 'docs/respuestas'))).sort()).toEqual(['Q-5.md', 'Q-7.md'])
    const otra = (await leer()).find((p) => p.codigo === 'Q-7')
    expect(otra?.borrador).toMatchObject({ opcion: 'A', nota: 'Con sombra.' })
    // Las respondidas van al final.
    expect((await leer()).at(-1)?.codigo).toBe('Q-7')
  })

  it('una imagen pegada va a respuestas/Q-n/ y la respuesta la cita; una procesada no recibe (R-158)', async () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    )
    const pegada = await pendientes.pegarImagen(carpeta, 'Q-9', 'image/png', png.toString('base64'))
    expect(pegada).toMatchObject({
      tipo: 'ok',
      ruta: expect.stringMatching(/^Q-9\/\d{4}-\d{2}-\d{2}-1\.png$/),
    })
    if (pegada.tipo !== 'ok') return
    expect(await readFile(join(carpeta, 'docs/respuestas', pegada.ruta))).toEqual(png)
    // A medias, la imagen viene con la pregunta, lista para verse.
    const conImagen = { ...borradorVacio(0), nota: 'Así se ve.', imagenes: [pegada.ruta] }
    await pendientes.aMedias(carpeta, 'Q-9', conImagen, '')
    const aMedias = (await leer()).find((p) => p.codigo === 'Q-9')
    expect(aMedias?.imagenes[pegada.ruta]).toMatch(/^data:image\/png;base64,/)
    const q9 = (await leer()).find((p) => p.codigo === 'Q-9')
    await pendientes.responder(carpeta, {
      codigo: 'Q-9',
      borrador: { ...borradorVacio(0), nota: 'Así se ve.', imagenes: [pegada.ruta] },
      huella: q9?.huella ?? '',
      forzar: false,
    })
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-9.md'), 'utf8')).toBe(
      `# Q-9 — ¿Qué nombre le ponemos?

Así se ve.

![imagen 1](${pegada.ruta})
`,
    )
    const respondida = (await leer()).find((p) => p.codigo === 'Q-9')
    expect(respondida?.borrador).toMatchObject({ nota: 'Así se ve.', imagenes: [pegada.ruta] })
    expect(respondida?.imagenes[pegada.ruta]).toMatch(/^data:image\/png;base64,/)
    // Una ya procesada, otra cosa que no es una imagen o una pregunta que no está: no se guarda.
    expect(await pendientes.pegarImagen(carpeta, 'Q-5', 'image/png', png.toString('base64'))).toMatchObject({
      tipo: 'error',
    })
    expect(await pendientes.pegarImagen(carpeta, 'Q-9', 'text/plain', 'aG9sYQ==')).toMatchObject({
      tipo: 'error',
    })
    expect(await pendientes.pegarImagen(carpeta, 'Q-99', 'image/png', png.toString('base64'))).toMatchObject({
      tipo: 'error',
    })
  })

  it('la de afuera con otro título llega tal cual, y no se pisa (T-334)', async () => {
    const texto = '# Q-7 — ¿Otra cosa?\n\n**Opción:** B) plana\n'
    await writeFile(join(carpeta, 'docs/respuestas/Q-7.md'), texto)
    const r = await pendientes.responder(carpeta, {
      codigo: 'Q-7',
      borrador: { ...borradorVacio(0), opcion: 'A' },
      huella: '',
      forzar: false,
    })
    expect(r).toMatchObject({
      tipo: 'cambio',
      pendiente: { estado: 'sin-responder', sinContar: { texto, deOtra: true } },
    })
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-7.md'), 'utf8')).toBe(texto)
  })

  it('al reabrir, dice si el archivo no es el que se veía al dejarlo a medias (T-335)', async () => {
    const reabrir = async () => {
      const otra = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')))
      const r = await otra.proyecto(carpeta)
      return r.tipo === 'ok' ? r.pendientes.find((p) => p.codigo === 'Q-7') : undefined
    }
    const borrador = { ...borradorVacio(0), opcion: 'A' }
    await pendientes.aMedias(carpeta, 'Q-7', borrador, '')
    expect((await reabrir())?.escritoAntes).toBeUndefined()
    // Se escribió con Iridium cerrada, y no cuenta como respuesta.
    await escribir('docs/respuestas/Q-7.md', '# Q-7 — ¿Otra cosa?\n\n**Opción:** B) plana\n')
    const mala = await reabrir()
    expect(mala).toMatchObject({ estado: 'a-medias', escritoAntes: { borrador, huella: '' } })
    // Eligió seguir con lo suyo: ese archivo ya lo vio.
    await pendientes.aMedias(carpeta, 'Q-7', borrador, mala?.huella ?? '')
    expect((await reabrir())?.escritoAntes).toBeUndefined()
    // Una que sí responde tampoco tapa lo que estaba a medias sin decirlo.
    await escribir('docs/respuestas/Q-7.md', '# Q-7 — ¿La miniatura es 3D o plana?\n\n**Opción:** B) plana\n')
    const valida = await reabrir()
    expect(valida).toMatchObject({
      estado: 'respondida',
      borrador: { opcion: 'B' },
      escritoAntes: { borrador },
    })
    // La eligió: lo suyo se borra.
    await pendientes.aMedias(carpeta, 'Q-7', borradorVacio(0), valida?.huella ?? '')
    expect((await reabrir())?.escritoAntes).toBeUndefined()
  })

  it('la corrección sin enviar de una respondida se guarda y vuelve al reabrir (T-336)', async () => {
    const pregunta = '¿La miniatura es 3D o plana?'
    const texto = `# Q-7 — ${pregunta}\n\n**Opción:** B) plana\n`
    await escribir('docs/respuestas/Q-7.md', texto)
    const reabrir = async () => {
      pendientes = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')))
      return (await leer()).find((p) => p.codigo === 'Q-7')
    }
    const correccion = { ...borradorVacio(0), opcion: 'A' }
    const enviada = await reabrir()
    expect(enviada?.correccion).toBeUndefined()
    await pendientes.aMedias(carpeta, 'Q-7', correccion, enviada?.huella ?? '', true)
    const v = await reabrir()
    expect(v).toMatchObject({ estado: 'respondida', borrador: { opcion: 'B' }, correccion })
    expect(v?.escritoAntes).toBeUndefined()
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-7.md'), 'utf8')).toBe(texto)
    // Vaciarla también es corregir.
    await pendientes.aMedias(carpeta, 'Q-7', borradorVacio(0), enviada?.huella ?? '', true)
    expect((await reabrir())?.correccion).toEqual(borradorVacio(0))
    await pendientes.aMedias(carpeta, 'Q-7', correccion, enviada?.huella ?? '', true)
    // Alguien la cambió con Iridium cerrada: avisa, y sabe que era una corrección.
    await escribir('docs/respuestas/Q-7.md', `${texto}\nMejor así.\n`)
    const cambiada = await reabrir()
    expect(cambiada?.correccion).toBeUndefined()
    expect(cambiada?.escritoAntes).toEqual({ borrador: correccion, huella: enviada?.huella, corrige: true })
    // Cancelada, no queda nada.
    await pendientes.aMedias(carpeta, 'Q-7', borradorVacio(0), cambiada?.huella ?? '')
    expect((await reabrir())?.escritoAntes).toBeUndefined()
  })

  it('un borrador de antes, sin huella, avisa solo si Enviar pisaría el archivo (T-335)', async () => {
    const pregunta = '¿La miniatura es 3D o plana?'
    const borrador = { ...borradorVacio(0), opcion: 'A' }
    const archivo = new ArchivoBorradores(join(datos, 'borradores.json'))
    await archivo.guardar(carpeta, 'Q-7', { pregunta, borrador, guardado: 1 })
    pendientes = new Pendientes(archivo)
    const q7 = async () => (await leer()).find((p) => p.codigo === 'Q-7')
    await escribir('docs/respuestas/Q-7.md', '')
    expect((await q7())?.escritoAntes).toEqual({ borrador, huella: '', corrige: false })
    await escribir('docs/respuestas/Q-7.md', `# Q-7 — ${pregunta}\n\n**Opción:** B) plana\n`)
    expect((await q7())?.escritoAntes).toBeUndefined()
  })

  it('una prueba se responde punto por punto (H-11)', async () => {
    await pendientes.responder(carpeta, {
      codigo: 'Q-8',
      borrador: { ...borradorVacio(2), marcas: [true, false], notas: ['', 'no clasifica'] },
      huella: '',
      forzar: false,
    })
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-8.md'), 'utf8')).toBe(
      '# Q-8 — ¿I-4 funciona?\n\n- [x] Abre la app\n- [ ] Clasifica — no clasifica\n',
    )
  })

  it('Aprobar provisionalmente escribe la respuesta con todo marcado como bien, que le dice a la IA qué hacer (T-164, R-143)', async () => {
    const r = await pendientes.responder(carpeta, {
      codigo: 'Q-8',
      borrador: { ...borradorVacio(2), marcas: [true, false] },
      huella: '',
      forzar: false,
      provisional: true,
    })
    expect(r).toMatchObject({
      tipo: 'guardado',
      pendiente: { estado: 'respondida', provisional: true, paraProbar: false },
    })
    const texto = await readFile(join(carpeta, 'docs/respuestas/Q-8.md'), 'utf8')
    expect(texto).toMatch(
      /^# Q-8 — ¿I-4 funciona\?\n\n\*\*Opción:\*\* Aprobada provisionalmente: sigue como si anduviera todo/,
    )
    expect(texto).toContain('`provisional` en su línea `Tipo:`')
    expect(texto).toContain('- [x] Abre la app\n- [x] Clasifica\n')
    // Respondida normalmente, no es provisional.
    const q7 = await pendientes.responder(carpeta, {
      codigo: 'Q-7',
      borrador: { ...borradorVacio(0), opcion: 'A' },
      huella: '',
      forzar: false,
    })
    expect(q7).toMatchObject({ tipo: 'guardado', pendiente: { provisional: false } })
  })

  it('procesada, la provisional queda al final para probar con el uso y se contesta de verdad (D-230)', async () => {
    await pendientes.responder(carpeta, {
      codigo: 'Q-8',
      borrador: borradorVacio(2),
      huella: '',
      forzar: false,
      provisional: true,
    })
    // La IA la procesa y deja la prueba abierta con `provisional` en su Tipo.
    const ruta = join(carpeta, 'docs/respuestas/Q-8.md')
    await writeFile(ruta, `${await readFile(ruta, 'utf8')}\n> Procesada el 2026-12-02 → provisional\n`)
    await escribir(
      'docs/estado.md',
      ESTADO.replace('Tipo: prueba · frena', 'Tipo: prueba · frena · provisional'),
    )
    const ps = await leer()
    expect(ps.map((p) => p.codigo)).toEqual(['Q-7', 'Q-9', 'Q-8'])
    expect(ps.at(-1)).toMatchObject({ estado: 'sin-responder', paraProbar: true, provisional: false })
    expect(ps.at(-1)?.borrador.marcas).toEqual([false, false])
    // Se contesta como siempre: la respuesta de verdad reemplaza a la provisional y la IA la procesa.
    const r = await pendientes.responder(carpeta, {
      codigo: 'Q-8',
      borrador: { ...borradorVacio(2), marcas: [true, true] },
      huella: ps.at(-1)?.huella ?? '',
      forzar: false,
    })
    expect(r).toMatchObject({ tipo: 'guardado', pendiente: { estado: 'respondida', paraProbar: false } })
    expect(await readFile(ruta, 'utf8')).toBe(
      '# Q-8 — ¿I-4 funciona?\n\n- [x] Abre la app\n- [x] Clasifica\n',
    )
    // Una procesada de verdad sigue sin poder cambiarse.
    expect(
      await pendientes.responder(carpeta, {
        codigo: 'Q-5',
        borrador: borradorVacio(0),
        huella: '',
        forzar: true,
      }),
    ).toEqual({ tipo: 'procesada' })
  })

  it('cada pregunta dice de qué frente es: el núcleo (null) o el nombre de su módulo (D-063)', async () => {
    await escribir(
      'docs/modulos/skills/estado.md',
      '# Estado del módulo: Skills\n\n## Preguntas abiertas\n- **Q-11 — ¿Qué skills se ven?**\n  Tipo: decisión\n',
    )
    const ps = await leer()
    expect(ps.find((p) => p.codigo === 'Q-11')?.frente).toBe('Skills')
    expect(ps.find((p) => p.codigo === 'Q-8')?.frente).toBeNull()
  })

  it('si la respuesta cambió afuera desde que se leyó, no la pisa: pregunta y trae la de afuera', async () => {
    const q9 = (await leer()).find((p) => p.codigo === 'Q-9')
    await escribir('docs/respuestas/Q-9.md', '# Q-9 — ¿Qué nombre le ponemos?\n\nOsmio (desde el Gestor).\n')
    const pedido = {
      codigo: 'Q-9',
      borrador: { ...borradorVacio(0), nota: 'Iridium.' },
      huella: q9?.huella ?? '',
      forzar: false,
    }
    const r = await pendientes.responder(carpeta, pedido)
    expect(r).toMatchObject({ tipo: 'cambio', pendiente: { borrador: { nota: 'Osmio (desde el Gestor).' } } })
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-9.md'), 'utf8')).toContain('Osmio')
    // «Reemplazar con la mía».
    expect(await pendientes.responder(carpeta, { ...pedido, forzar: true })).toMatchObject({
      tipo: 'guardado',
    })
    expect(await readFile(join(carpeta, 'docs/respuestas/Q-9.md'), 'utf8')).toContain('Iridium.')
  })

  it('una respuesta ya procesada no se cambia; una pregunta que ya no está, tampoco', async () => {
    await escribir(
      'docs/respuestas/Q-9.md',
      '# Q-9 — ¿Qué nombre le ponemos?\n\nX.\n\n> Procesada el 2026-10-25\n',
    )
    const base = { borrador: { ...borradorVacio(0), nota: 'Y' }, huella: '', forzar: true }
    expect(await pendientes.responder(carpeta, { codigo: 'Q-9', ...base })).toEqual({ tipo: 'procesada' })
    expect(await pendientes.responder(carpeta, { codigo: 'Q-99', ...base })).toEqual({ tipo: 'no-esta' })
  })

  it('a medias se guarda fuera del proyecto, la IA no lo ve, y Enviar lo borra (W-6, D-039)', async () => {
    const borrador = { ...borradorVacio(2), marcas: [true, false] }
    const v = await pendientes.aMedias(carpeta, 'Q-8', borrador, '')
    expect(v).toMatchObject({ estado: 'a-medias', borrador: { marcas: [true, false] } })
    await expect(readdir(join(carpeta, 'docs/respuestas'))).resolves.toEqual(['Q-5.md'])
    expect(JSON.parse(await readFile(join(datos, 'borradores.json'), 'utf8')).borradores).toHaveProperty(
      `${carpeta}|Q-8`,
    )
    // Otra instancia (la app reabierta) lo sigue viendo.
    const reabierta = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')))
    const r = await reabierta.proyecto(carpeta)
    expect(r.tipo === 'ok' && r.pendientes.find((p) => p.codigo === 'Q-8')?.estado).toBe('a-medias')

    await pendientes.responder(carpeta, { codigo: 'Q-8', borrador, huella: '', forzar: false })
    expect(JSON.parse(await readFile(join(datos, 'borradores.json'), 'utf8')).borradores).toEqual({})
  })

  it('si la IA cambia la pregunta, lo guardado a medias ya no es de ella', async () => {
    await pendientes.aMedias(carpeta, 'Q-9', { ...borradorVacio(0), nota: 'algo' }, '')
    await escribir('docs/estado.md', ESTADO.replace('¿Qué nombre le ponemos?', '¿Qué ícono le ponemos?'))
    expect((await leer()).find((p) => p.codigo === 'Q-9')?.estado).toBe('sin-responder')
  })

  it('«Ver entero» da el documento entero; una ruta fuera de la carpeta, no', async () => {
    const ok = await pendientes.documento(carpeta, 'docs/04-ux.md')
    expect(ok.tipo === 'ok' && ok.html).toContain('id="w-14"')
    expect(await pendientes.documento(carpeta, '../otro/secreto.md')).toEqual({ tipo: 'noExiste' })
    // El estado se ve con sus preguntas como texto, no con lugares vacíos para tarjetas.
    const estado = await pendientes.documento(carpeta, 'docs/estado.md')
    expect(estado.tipo === 'ok' && estado.html).toContain('¿Qué nombre le ponemos?')
  })

  it('un proyecto sin docs/ no tiene pendientes', async () => {
    const vacia = await mkdtemp(join(tmpdir(), 'iridium-pend-vacia-'))
    try {
      expect(await pendientes.proyecto(vacia)).toEqual({ tipo: 'ok', ruta: vacia, pendientes: [] })
    } finally {
      await rm(vacia, { recursive: true, force: true })
    }
  })
})
