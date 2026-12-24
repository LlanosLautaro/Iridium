// Las maquetas (frente Diseño, D-105; `modulos/diseno/diseno-tecnico.md` › El control): el índice, los tokens, que
// todo sea local y exista, sin colores escritos, que las direcciones y las versiones correspondan, y las fichas de las
// piezas (T-62, D-117) y las medidas fijas (T-63, D-119).
import { capturasDe, esCaptura, maquetaDeCaptura } from '../../../compartido/captura-juego'
import { tipoDeFicha } from '../../../compartido/tipos-proyecto'
import { diferenciaVariables } from '../diseno/direcciones'
import { COLUMNAS_INDICE, esSinPasar, FECHA_EN_LA_APP, leerIndice } from '../diseno/indice'
import {
  apuestaVacia,
  coloresEscritos,
  descripcionDe,
  esDeLaRed,
  estilosDe,
  medidasRepetidas,
  noEsArchivo,
  referenciasDe,
  resolverReferencia,
} from '../diseno/maquetas'
import { leerFichas, tokensUsados, variablesPropias } from '../diseno/piezas'
import { esMedida, leerTokens } from '../diseno/tokens'
import type { Aviso, Regla } from './tipos'

const BASE = 'docs/diseno/'

/** Las maquetas y hojas que se revisan: las pantallas, las versiones, las piezas y las direcciones. */
function esRevisado(ruta: string): boolean {
  return (
    /^(pantallas|versiones)\/.+\.html$/i.test(ruta) ||
    /^piezas\.(html|css)$/i.test(ruta) ||
    /^direcciones\/[^/]+\.css$/i.test(ruta)
  )
}

export const reglaDiseno: Regla = (a) => {
  const d = a.diseno
  if (!d) return []
  const avisos: Aviso[] = []
  const av = (archivo: string, linea: number | null, texto: string) =>
    avisos.push({ regla: 'diseno', archivo: BASE + archivo, linea, texto })
  const texto = new Map(d.textos.map((t) => [t.ruta, t.texto]))

  // 1–3: el índice.
  const readme = texto.get('README.md')
  if (readme === undefined)
    av(
      'README.md',
      null,
      'falta el índice: `## Pantallas` con la tabla Pantalla | Sección | Archivo | En la app',
    )
  else {
    const indice = leerIndice(readme)
    if (!indice.tieneTabla)
      av('README.md', null, 'falta `## Pantallas` con la tabla Pantalla | Sección | Archivo | En la app')
    else if (indice.faltan.length)
      av(
        'README.md',
        null,
        `a la tabla de Pantallas le falta la columna ${indice.faltan.join(', ')} (${COLUMNAS_INDICE.join(' | ')})`,
      )
    else {
      const enTabla = new Set<string>()
      // En un juego, una pantalla puede ser solo la captura del motor (T-347, D-413).
      const juego = tipoDeFicha(a.ficha) === 'juego'
      for (const p of indice.pantallas) {
        enTabla.add(p.archivo)
        if (!/^pantallas\/[^/]+\.html$/i.test(p.archivo) && !(juego && esCaptura(p.archivo)))
          av(
            'README.md',
            p.linea,
            `«${p.archivo}» va dentro de \`pantallas/\` (relativo a \`docs/diseno/\`)${juego ? ' o, si es solo una captura del juego, `app-hoy/<nombre>.jpg`' : ''}`,
          )
        else if (!d.existentes.has(p.archivo)) av('README.md', p.linea, `«${p.archivo}» no existe`)
        if (!esSinPasar(p.enLaAppTexto) && !FECHA_EN_LA_APP.test(p.enLaAppTexto))
          av('README.md', p.linea, `«En la app» es \`—\` o \`AAAA-MM-DD HH:MM\`, no «${p.enLaAppTexto}»`)
      }
      for (const f of d.existentes)
        if (/^pantallas\/[^/]+\.html$/i.test(f) && !enTabla.has(f))
          av('README.md', null, `\`${f}\` no está en la tabla de Pantallas`)
      if (juego)
        for (const f of d.existentes) {
          const maqueta = maquetaDeCaptura(f)
          if (!maqueta || enTabla.has(f)) continue
          if (!enTabla.has(maqueta))
            av(
              'README.md',
              null,
              `la captura \`${f}\` no tiene pantalla: ponle el nombre de su maqueta o súmala a la tabla de Pantallas`,
            )
          else if (capturasDe(maqueta, d.existentes)[0] !== f)
            av(f, null, `\`${maqueta}\` tiene más de una captura en \`app-hoy/\`: deja una sola`)
        }
    }
  }

  // 4: los tokens.
  const tokensCss = texto.get('tokens.css')
  const tokens = tokensCss === undefined ? null : leerTokens(tokensCss)
  if (!tokens) av('tokens.css', null, 'falta `tokens.css` con los tokens como variables en `:root`')
  else if (!tokens.tieneRaiz || tokens.tokens.length === 0)
    av('tokens.css', null, 'los tokens van como variables (`--nombre: valor;`) en un bloque `:root`')
  else {
    // Cada token con su uso (D-114): la IA elige el color por lo que dice, no por cómo se ve.
    const sinUso = tokens.tokens.filter((x) => !x.uso)
    const primero = sinUso[0]
    if (primero)
      av(
        'tokens.css',
        primero.linea,
        `${sinUso.length === 1 ? 'un token sin' : `${sinUso.length} tokens sin`} su uso (${sinUso
          .slice(0, 5)
          .map((x) => x.nombre)
          .join(
            ', ',
          )}${sinUso.length > 5 ? '…' : ''}): uno por línea, con \`/* para qué se usa */\` después del \`;\``,
      )
    // Los estilos de texto (T-61, D-116): el atajo `font`, con tokens que existen.
    for (const e of tokens.tokens.filter((x) => x.grupo === 'estilos' && !x.muestra))
      av(
        'tokens.css',
        e.linea,
        `\`${e.nombre}\` no se entiende como estilo de texto: va como \`peso tamaño/interlineado letra\` (\`600 var(--tam-titulo)/1.3 var(--ui)\`), con tokens que existan`,
      )
    // Las medidas fijas (T-63, D-119): una sola medida, sin cuentas.
    for (const m of tokens.tokens.filter((x) => x.grupo === 'medidas' && !esMedida(x.valor)))
      av(
        'tokens.css',
        m.linea,
        `\`${m.nombre}\` no se entiende como medida fija: va una sola medida (\`36px\`), sin cuentas ni otros tokens`,
      )
  }

  // 5–6: todo local y existente, sin colores escritos.
  for (const t of d.textos) {
    if (!esRevisado(t.ruta)) continue
    const html = t.ruta.toLowerCase().endsWith('.html')
    for (const r of referenciasDe(t.texto, html ? 'html' : 'css')) {
      if (noEsArchivo(r.valor)) continue
      if (esDeLaRed(r.valor)) {
        av(
          t.ruta,
          r.linea,
          `«${r.valor.slice(0, 60)}» es de la red: las maquetas son todo local (letras del sistema o archivos de \`docs/diseno/\`)`,
        )
        continue
      }
      const destino = resolverReferencia(t.ruta, r.valor)
      if (destino === null)
        av(
          t.ruta,
          r.linea,
          `«${r.valor.slice(0, 60)}» sale de \`docs/diseno/\`: usa una ruta relativa dentro de la carpeta`,
        )
      else if (!d.existentes.has(destino)) av(t.ruta, r.linea, `«${r.valor.slice(0, 60)}» no existe`)
    }
    const hojas = t.ruta === 'piezas.css' ? [{ css: t.texto, linea: 1 }] : html ? estilosDe(t.texto) : []
    for (const h of hojas)
      for (const c of coloresEscritos(h.css, h.linea))
        av(
          t.ruta,
          c.linea,
          `color escrito (${c.valor}): usa un token, \`var(--…)\`, para que cambiar \`tokens.css\` cambie todas`,
        )
  }

  // 7: las direcciones y las versiones.
  if (tokens?.tieneRaiz) {
    const nombres = new Set(tokens.tokens.map((x) => x.nombre))
    for (const t of d.textos) {
      if (!/^direcciones\/[^/]+\.css$/i.test(t.ruta)) continue
      const dif = diferenciaVariables(nombres, t.texto)
      if (!dif) continue
      const { faltan, sobran } = dif
      av(
        t.ruta,
        null,
        `una dirección tiene las mismas variables que \`tokens.css\`${faltan.length ? `; le faltan ${faltan.slice(0, 5).join(', ')}` : ''}${sobran.length ? `; sobran ${sobran.slice(0, 5).join(', ')}` : ''}`,
      )
    }
  }
  // 8: las fichas de las piezas y los tokens que nombra `piezas.css`.
  const piezasCss = texto.get('piezas.css')
  if (piezasCss !== undefined) {
    const fichas = leerFichas(piezasCss)
    if (fichas.length === 0)
      av(
        'piezas.css',
        null,
        'las piezas no tienen su ficha: el comentario que encabeza cada una suma `Grupo:`, `Para qué:` y `Estados:` (una por línea)',
      )
    for (const f of fichas.filter((x) => !x.grupo || !x.paraQue))
      av(
        'piezas.css',
        f.linea,
        `la ficha de «${f.nombre}» no tiene ${!f.grupo ? '`Grupo:` (acciones, navegación, avisos…)' : 'lo que dice `Para qué:`'}`,
      )
    if (tokens?.tieneRaiz) {
      const conocidos = new Set([...tokens.tokens.map((x) => x.nombre), ...variablesPropias(piezasCss)])
      const sinComentarios = piezasCss.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
      const faltan = tokensUsados(sinComentarios).filter((n) => !conocidos.has(n))
      for (const n of faltan) {
        const linea = sinComentarios.slice(0, sinComentarios.indexOf(`var(${n}`)).split('\n').length
        av(
          'piezas.css',
          linea,
          `\`var(${n})\` no está en \`tokens.css\`: súmalo con su uso o usa uno que exista`,
        )
      }
    }
    // Una medida repetida escrita a mano (T-63, D-119): la barra, un control o un panel van como token.
    const medidas = tokens?.tieneRaiz ? tokens.tokens.filter((x) => x.grupo === 'medidas') : []
    for (const r of medidasRepetidas(piezasCss)) {
      const token = medidas.find((x) => x.valor === r.valor)
      av(
        'piezas.css',
        r.lineas[0] ?? null,
        `\`${r.valor}\` escrito a mano en ${r.lineas.length} reglas (líneas ${r.lineas.join(', ')}): ${
          token
            ? `usa \`var(${token.nombre})\``
            : 'hazlo una medida fija en `tokens.css` (`--alto-…` o `--ancho-…`, con su uso) y úsala'
        }`,
      )
    }
  }

  const carpetas = new Set([...d.existentes].flatMap((f) => /^versiones\/([^/]+)\//i.exec(f)?.[1] ?? []))
  for (const c of carpetas)
    if (!d.existentes.has(`pantallas/${c}.html`))
      av(`versiones/${c}/`, null, `son versiones de \`pantallas/${c}.html\`, que no existe`)
  // Cada versión dice con qué frase se pidió: Iridium la muestra arriba de ella, lado a lado (DI-I4).
  for (const t of d.textos)
    if (/^versiones\/[^/]+\/[^/]+\.html?$/i.test(t.ruta) && !descripcionDe(t.texto))
      av(
        t.ruta,
        null,
        'a la versión le falta la frase con que se pidió: `<meta name="descripcion" content="…">` en su `<head>`',
      )
  // La apuesta de una opción (DI-I5, D-363) es opcional, pero vacía no dice nada: Iridium no tendría qué mostrar.
  for (const t of d.textos)
    if (/^versiones\/[^/]+\/[^/]+\.html?$/i.test(t.ruta) && apuestaVacia(t.texto))
      av(
        t.ruta,
        null,
        'la apuesta de la opción está vacía: escribe en `<meta name="apuesta" content="…">` por qué apuesta, en una línea, o sácala',
      )
  return avisos
}
