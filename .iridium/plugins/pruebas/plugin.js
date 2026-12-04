// «Pruebas», el plugin de ejemplo de Iridium (frente Plugins, PG-I2): sus dos botones corren `pnpm test` y
// `pnpm typecheck` en la consola de abajo; al terminar, lee lo que imprimieron y muestra cuántas pruebas fallan y
// cuáles (cada una abre su archivo), y avisa si algo falla. Lo último queda guardado para verse al instante.

/** Una prueba que falla, como la escribe Vitest: « FAIL  tests/x.test.ts > grupo > nombre». */
const FALLA = /^\s*(?:FAIL|×)\s+(\S+?\.test\.tsx?)(?:\s+>\s+(.+))?\s*$/

function leerPruebas(salida, ok) {
  const lineas = salida.split('\n')
  const resumen = lineas.find((l) => /^\s*Tests\s+\d/.test(l))
  const cuenta = (re) => Number((resumen?.match(re) ?? [])[1] ?? 0)
  const vistas = new Set()
  const filas = []
  for (const l of lineas) {
    const m = l.match(FALLA)
    if (!m || vistas.has(l.trim())) continue
    vistas.add(l.trim())
    filas.push({ texto: m[2] ?? m[1], detalle: m[1], estado: 'falla', abrir: m[1] })
  }
  return {
    ok,
    fallan: cuenta(/(\d+) failed/) || (ok ? 0 : filas.length),
    pasan: cuenta(/(\d+) passed/),
    filas: filas.slice(0, 50),
    cuando: Date.now(),
  }
}

function leerTipos(salida, ok) {
  const filas = salida
    .split('\n')
    .filter((l) => /error TS\d+/.test(l))
    .map((l) => {
      const m = l.match(/^(.+?)\((\d+),\d+\): error TS\d+: (.*)$/)
      return m
        ? { texto: m[3], detalle: `${m[1]}:${m[2]}`, estado: 'falla', abrir: m[1].replaceAll('\\', '/') }
        : { texto: l.trim(), estado: 'falla' }
    })
  return { ok, fallan: filas.length, pasan: 0, filas: filas.slice(0, 50), cuando: Date.now() }
}

function bloque(titulo, r, cuando) {
  if (!r) return { tipo: 'bloque', titulo, piezas: [{ tipo: 'estado', estado: 'sin-datos', texto: cuando }] }
  const piezas = [
    r.ok
      ? { tipo: 'estado', estado: 'bien', texto: r.pasan ? `Pasan las ${r.pasan}` : 'Sin errores' }
      : { tipo: 'estado', estado: 'falla', texto: r.fallan === 1 ? 'Falla 1' : `Fallan ${r.fallan}` },
    { tipo: 'hace', fecha: r.cuando },
  ]
  if (r.filas.length > 0) piezas.push({ tipo: 'lista', filas: r.filas })
  return { tipo: 'bloque', titulo, piezas }
}

async function panel($) {
  return [
    bloque('Pruebas', await $.recuperar('pruebas'), 'Todavía no corrieron: tocá «Correr las pruebas».'),
    bloque('Tipos', await $.recuperar('tipos'), 'Todavía no se revisaron.'),
  ]
}

export default function ($) {
  $.al('mostrar', async () => $.mostrar(await panel($)))
  $.al('boton', async (b) => {
    const r = b.id === 'tipos' ? leerTipos(b.salida, b.ok) : leerPruebas(b.salida, b.ok)
    await $.guardar(b.id === 'tipos' ? 'tipos' : 'pruebas', r)
    await $.mostrar(await panel($))
    if (r.ok) return
    const n = r.fallan
    const texto =
      b.id === 'tipos'
        ? n === 1
          ? 'Hay 1 error de tipos'
          : `Hay ${n || 'algunos'} errores de tipos`
        : n === 1
          ? 'Falla 1 prueba'
          : `Fallan ${n || 'algunas'} pruebas`
    await $.avisar(texto, 'falla')
  })
}
