// Qué sobra o qué falta en la cabeza de una pregunta o de un trabajo que no se lee (T-180): el control no dice solo «no
// empieza con…», nombra lo que hay que cambiar. Un modelo chico no encontraba el «(decisión)» que sobraba al final de
// `**Q-1 — título** (decisión)` con el aviso general. Sin disco.

const PALABRA_DE_TIPO =
  /^[([]?\s*(decisi[oó]n|consulta|prueba|tarea|formulario|frena|en pausa|provisional|frente:)/i

/** Lo que sobra después del cierre de la negrita, y adónde va. */
function sobraDespues(extra: string): string {
  const donde = PALABRA_DE_TIPO.test(extra)
    ? 'el tipo va en la línea `Tipo:` de abajo'
    : /^[—–-]/.test(extra)
      ? 'todo el título va dentro de la negrita'
      : 'lo demás va en las líneas de abajo, con sangría (`Contexto:`)'
  return `sobra «${extra}» después de la negrita: ${donde}`
}

/** La raya entre el código y el título: qué tiene de distinto a « — ». */
function problemaDeRaya(separador: string | undefined, conEspacios: boolean): string | null {
  if (!separador) return 'falta la raya larga « — » entre el código y el título'
  if (separador !== '—') return `entre el código y el título va una raya larga « — », no «${separador}»`
  return conEspacios ? null : 'la raya larga va con un espacio a cada lado'
}

/**
 * El ítem de «Preguntas abiertas» que no es `**Q-n — título**`: qué le sobra o le falta, en una frase para el
 * control. `cabeza` es el texto del ítem sin el guion de la lista.
 */
export function queFallaEnPregunta(cabeza: string): string {
  const general = 'el ítem no empieza con `**Q-n — título**` (en negrita, con raya larga)'
  const problemas: string[] = []
  let resto = cabeza.trim()
  const abre = resto.startsWith('**') ? '**' : resto.startsWith('__') ? '__' : ''
  if (abre === '__') problemas.push('la negrita va con asteriscos, `**…**`')
  resto = resto.slice(abre.length)
  const codigo = /^\s*Q(-?)0*(\d{1,4})\b/i.exec(resto)
  if (!codigo) {
    return `${general}: falta el código al principio (el número, con \`iridium-numero Q\` o el más alto + 1)`
  }
  if (!abre) problemas.push(`falta la negrita: \`**Q-${codigo[2]} — título**\``)
  if (codigo[1] === '' || !resto.trimStart().startsWith('Q'))
    problemas.push(`el código va así: \`Q-${codigo[2]}\``)
  resto = resto.slice(codigo[0].length)
  let cerrada = false
  if (abre && resto.startsWith(abre)) {
    problemas.push(
      'la negrita cierra después del código: el código y el título van juntos, `**Q-n — título**`',
    )
    resto = resto.slice(abre.length)
    cerrada = true
  }
  const raya = /^(\s*)(—|–|-|:|\.)?(\s*)/.exec(resto)
  const mal = problemaDeRaya(raya?.[2], raya?.[1] === ' ' && raya?.[3] === ' ')
  if (mal) problemas.push(mal)
  resto = resto.slice(raya?.[0].length ?? 0)
  let titulo = resto
  if (abre && !cerrada) {
    const cierre = resto.indexOf(abre)
    if (cierre < 0) problemas.push('falta cerrar la negrita al final del título: `**`')
    else {
      titulo = resto.slice(0, cierre)
      const extra = resto.slice(cierre + abre.length).trim()
      if (extra) problemas.push(sobraDespues(extra))
    }
  }
  if (titulo.trim() === '') problemas.push('falta el título después de la raya')
  return problemas.length ? `${general}: ${problemas.join('; ')}` : general
}

/** El título `## …` de `trabajo.md` que no es `T-n — título`: qué le sobra o le falta. */
export function queFallaEnTrabajo(titulo: string): string {
  const general = 'el título no empieza con `T-n — `'
  const problemas: string[] = []
  let resto = titulo.trim()
  const negrita = /^(\*\*|__)/.exec(resto)?.[1]
  if (negrita) {
    problemas.push('el título va sin negrita')
    resto = resto.slice(2).replace(/(\*\*|__)\s*$/, '')
  }
  const codigo = /^T(-?)0*(\d{1,4})\b/i.exec(resto)
  if (!codigo) {
    return `${general}: falta el código al principio (el número, con \`iridium-numero T\` o el más alto + 1)`
  }
  if (codigo[1] === '' || !resto.startsWith('T')) problemas.push(`el código va así: \`T-${codigo[2]}\``)
  resto = resto.slice(codigo[0].length)
  const raya = /^\s*(—|–|-|:)?\s*/.exec(resto)
  if (!raya?.[1]) problemas.push('falta la raya « — » entre el código y el título')
  if (resto.slice(raya?.[0].length ?? 0).trim() === '') problemas.push('falta el título después de la raya')
  return problemas.length ? `${general}: ${problemas.join('; ')}` : general
}
