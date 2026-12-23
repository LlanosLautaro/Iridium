// `docs/scripts.md` (frente Abrir, D-156): la marca `**Marca:**` de lo que abre el proyecto y de cómo se arma. Un solo
// script de cada una, un tipo conocido, que vaya con su acción y `armar` solo con un `ejecutar · escritorio`.

import { unir } from '../visor/markdown'
import {
  esDireccionWeb,
  esRutaFija,
  leerScriptsYMarcas,
  RUTA_SCRIPTS,
  rutaConVariable,
} from '../visor/scripts'
import type { Aviso, Regla } from './tipos'

const TIPOS =
  '`ejecutar · escritorio`, `ejecutar · página`, `ejecutar · consola`, `armar` o `armar · abierta`'

export const reglaScripts: Regla = (a) => {
  const texto = a.documentos.find((d) => d.ruta === RUTA_SCRIPTS)?.texto
  if (!texto) return []
  const { scripts, sueltas, ilegibles } = leerScriptsYMarcas(texto)
  const avisos: Aviso[] = []
  const av = (linea: number, t: string) =>
    avisos.push({ regla: 'scripts', archivo: RUTA_SCRIPTS, linea: linea + 1, texto: t })
  for (const l of ilegibles)
    av(
      l.linea,
      l.falla === 'despues'
        ? `«${l.seccion}»: la línea **${l.tipo}:** no se lee: lleva solo el comando entre comillas invertidas; lo que sigue va en la descripción`
        : `«${l.seccion}»: la línea **${l.tipo}:** no se lee: el comando va entre comillas invertidas (\`npm start\`)`,
    )
  for (const s of sueltas)
    av(s.linea, `«${s.seccion}» tiene **Marca:** pero no una línea **Ejecutar:** o **Abrir:**`)
  let ejecutar: string | null = null
  let armar: string | null = null
  let escritorio = false
  let instalada = false
  let armaAbierta: { nombre: string; linea: number } | null = null
  for (const s of scripts) {
    const e = s.marcaEscrita
    if (!e) continue
    const m = s.marca
    if (!m) {
      av(e.linea, `«${s.nombre}»: la marca «${e.texto}» no se entiende (${TIPOS})`)
      continue
    }
    if (m.tipo === 'armar') {
      if (armar) av(e.linea, `«${s.nombre}»: ya marca \`armar\` «${armar}»; va en un solo script`)
      armar ??= s.nombre
      if (s.accion !== 'ejecutar') av(e.linea, `«${s.nombre}»: \`armar\` va con **Ejecutar:** y un comando`)
      if (m.abierta) armaAbierta ??= { nombre: s.nombre, linea: e.linea }
      continue
    }
    if (ejecutar) av(e.linea, `«${s.nombre}»: ya marca \`ejecutar\` «${ejecutar}»; va en un solo script`)
    ejecutar ??= s.nombre
    if (m.como === 'escritorio') {
      escritorio = true
      if (s.accion === 'ejecutar' && rutaConVariable(s.valor)) instalada = true
    }
    if (m.como === 'pagina' && s.accion !== 'abrir')
      av(
        e.linea,
        `«${s.nombre}»: \`ejecutar · página\` va con **Abrir:** y un archivo o una dirección https://`,
      )
    if (m.como !== 'pagina' && s.accion !== 'ejecutar')
      av(e.linea, `«${s.nombre}»: \`ejecutar · ${m.como}\` va con **Ejecutar:**`)
    if (m.como === 'escritorio' && s.accion === 'ejecutar' && esRutaFija(s.valor))
      av(
        s.linea,
        `«${s.nombre}»: una ruta fija no sirve en otra PC; un programa instalado fuera del proyecto empieza con una variable de Windows (\`%LOCALAPPDATA%\\…\`)`,
      )
  }
  for (const s of scripts)
    if (s.accion === 'ejecutar' && esDireccionWeb(s.valor))
      av(s.linea, `«${s.nombre}»: una dirección web va con **Abrir:**, no con **Ejecutar:**`)
  // T-302: lo que git ignora y hace falta para armar en la copia aparte.
  for (const s of scripts) {
    if (s.necesitaEn === null) continue
    if (s.marca?.tipo !== 'armar' || !s.marca.abierta)
      av(s.necesitaEn, `«${s.nombre}»: **Necesita:** va en el script marcado \`armar · abierta\``)
    if (s.necesita.length === 0)
      av(s.necesitaEn, `«${s.nombre}»: **Necesita:** no dice qué (\`app/recursos/ffmpeg\` · \`celular/apk\`)`)
    for (const r of s.necesita)
      if (esRutaFija(r) || !unir('', r))
        av(
          s.necesitaEn,
          `«${s.nombre}»: **Necesita:** «${r}» no es una ruta de adentro del proyecto (relativa a la raíz)`,
        )
  }
  if (armar && !escritorio) {
    const s = scripts.find((x) => x.marca?.tipo === 'armar')
    av(
      s?.marcaEscrita?.linea ?? 0,
      `«${armar}»: \`armar\` pide otro script marcado \`ejecutar · escritorio\``,
    )
  }
  // T-193 (D-282): armar con la app abierta es para la que se usa instalada; la de la carpeta del proyecto no se puede
  // reemplazar mientras corre.
  if (armaAbierta && escritorio && !instalada)
    av(
      armaAbierta.linea,
      `«${armaAbierta.nombre}»: \`armar · abierta\` es para la app que se usa instalada: su \`ejecutar · escritorio\` empieza con una variable de Windows (\`%LOCALAPPDATA%\\Programs\\…\`)`,
    )
  return avisos
}
