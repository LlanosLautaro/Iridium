// Los pedidos a la IA de la sección Diseño (`modulos/diseno/diseno-tecnico.md` › Los pedidos a la IA). Citan el
// framework en vez de repetir el formato: así un cambio de formato va en un solo lugar (D-086).

/** Los archivos de la raíz que no cuentan como código: la ficha, su ícono, las instrucciones y los de Git. */
const NO_ES_CODIGO =
  /^(\.proyecto\.json|\.proyecto-icono\.\w+|CLAUDE\.md|AGENTS\.md|README\.md|\.git|\.gitignore|\.gitattributes|docs)$/i

/** Si el proyecto tiene código: algo en su raíz fuera de `docs/`, la ficha, su ícono, las instrucciones de la IA y lo de Git. */
export function tieneCodigo(entradasRaiz: readonly string[]): boolean {
  return entradasRaiz.some((e) => !NO_ES_CODIGO.test(e))
}

/** DS-1: empezar el diseño de un proyecto que todavía no tiene `docs/diseno/`. */
export function pedidoEmpezar(conCodigo: boolean): string {
  const desde = conCodigo
    ? 'Dibuja las pantallas como están hoy en la app: salen de su código y de `docs/06-ui.md` (si está).'
    : 'Dibuja las pantallas desde `docs/04-ux.md` (las pantallas, sus estados y los wireframes) y la dirección visual de `docs/06-ui.md`, si está.'
  return [
    'Arma el diseño de este proyecto en `docs/diseno/`, como dice el framework (`referencias/06-ui.md` › Maquetas): el índice, los tokens, las piezas y una maqueta por pantalla y por estado.',
    desde,
    'Guarda cada maqueta apenas esté lista: aparecen de a una en Iridium › Diseño.',
  ].join('\n\n')
}

/** Una opción que ya se vio, para que la IA no la repita: su letra, su nombre y por qué apostaba. */
export interface OpcionVista {
  letra: string
  frase: string | null
  apuesta: string | null
}

/** Cómo se escribe cada opción: lo mismo para los cuatro pedidos de opciones. */
function comoSeEscribe(maqueta: string, archivos: readonly string[]): string {
  const donde = archivos.map((a) => `\`docs/diseno/${a}\``).join(', ')
  const cada = archivos.length === 1 ? 'Es una maqueta más' : 'Cada una es una maqueta más'
  const escribe = archivos.length === 1 ? 'Escríbela' : 'Escríbelas'
  return `${escribe} en ${donde}, como dice el framework (\`referencias/06-ui.md\` › Maquetas › Tres opciones). ${cada}, con las hojas a dos carpetas (\`../../tokens.css\`, \`../../piezas.css\`), en \`<meta name="descripcion" content="…">\` su nombre en pocas palabras y en \`<meta name="apuesta" content="…">\` por qué apuesta, en una línea («Apuesta por la densidad: todos los frentes entran sin bajar»). Usan los tokens y las piezas de hoy. No cambies \`docs/diseno/${maqueta}\`, el índice ni \`tokens.css\`: Iridium las muestra lado a lado y el usuario elige con cuál quedarse.`
}

/** Las opciones que ya se vieron, en una lista, o nada. */
function yaVistas(vistas: readonly OpcionVista[]): string | null {
  if (vistas.length === 0) return null
  const lineas = vistas.map(
    (v) => `- ${v.letra}: ${v.frase ?? 'sin nombre'}${v.apuesta ? ` (${v.apuesta})` : ''}`,
  )
  return `Ya se vieron estas; no repitas sus apuestas:\n${lineas.join('\n')}`
}

/**
 * Tres opciones de una maqueta (DI-I5, D-363), y Otras tres cuando ya hay: la IA piensa más de las que muestra, descarta
 * las parecidas y trae tres que apuestan por algo distinto. Va citado en la conversación (D-196): lo que el usuario
 * quiere ver lo escribe después de la cita.
 */
export function pedidoTresOpciones(
  maqueta: string,
  archivos: readonly string[],
  vistas: readonly OpcionVista[],
): string {
  return [
    `Trae ${archivos.length === 3 ? 'tres opciones' : `${archivos.length} opciones`} de la maqueta \`docs/diseno/${maqueta}\` para elegir mirándolas, con lo que te pido después de esta cita; si no pido nada, elige tú qué probar. Piensa antes cinco a siete y quédate con las más distintas entre sí: cada una apuesta por algo distinto (qué se ve primero, cómo se acomoda, cuánto entra, dónde va el color, cómo se parte la pantalla), no son la misma con retoques.`,
    yaVistas(vistas),
    comoSeEscribe(maqueta, archivos),
  ]
    .filter((p): p is string => p !== null)
    .join('\n\n')
}

/** Más como esta (DI-I5): otras tres a partir de una opción, que conservan lo suyo y prueban variantes. */
export function pedidoMasComoEsta(
  maqueta: string,
  base: { archivo: string; letra: string },
  archivos: readonly string[],
  vistas: readonly OpcionVista[],
): string {
  return [
    `Trae otras tres opciones de la maqueta \`docs/diseno/${maqueta}\` a partir de la ${base.letra} (\`docs/diseno/${base.archivo}\`): conservan lo que la hace distinta y cada una prueba una variante propia. Lo que me gustó de ella te lo digo después de esta cita.`,
    yaVistas(vistas),
    comoSeEscribe(maqueta, archivos),
  ]
    .filter((p): p is string => p !== null)
    .join('\n\n')
}

/** Mezclar dos (DI-I5): una opción nueva que junta lo que el usuario elija de cada una. */
export function pedidoMezclar(
  maqueta: string,
  dos: readonly [{ archivo: string; nombre: string }, { archivo: string; nombre: string }],
  archivo: string,
): string {
  const [a, b] = dos
  return [
    `Junta en una opción nueva de la maqueta \`docs/diseno/${maqueta}\` la ${a.nombre} (\`docs/diseno/${a.archivo}\`) y la ${b.nombre} (\`docs/diseno/${b.archivo}\`). Qué tomar de cada una te lo digo después de esta cita; si no digo nada, toma lo más fuerte de cada una y dilo en la apuesta.`,
    comoSeEscribe(maqueta, [archivo]),
  ].join('\n\n')
}

/**
 * DS-5: una dirección nueva para todas las maquetas. Va citado en la conversación (D-196): lo que se prueba lo escribe
 * el usuario después de la cita. El nombre lo pone la IA, distinto de los que hay; Iridium la pone sobre el lienzo
 * apenas aparece. `tokens.css`, las piezas y las maquetas no se tocan: el usuario la elige o la descarta.
 */
export function pedidoDireccion(existentes: readonly string[]): string {
  const hay = existentes.length
    ? ` Ya están ${existentes.map((n) => `\`${n}\``).join(', ')}: usa otro nombre.`
    : ''
  return [
    `Escribe una dirección nueva para todas las maquetas en \`docs/diseno/direcciones/<nombre>.css\`, como dice el framework (\`referencias/06-ui.md\` › Maquetas), con lo que te pido después de esta cita; si no pido nada, prueba una distinta de la de hoy.`,
    `Es un \`tokens.css\` entero, con las mismas variables y su uso, y otros valores. El nombre, dos o tres palabras en minúscula con guiones que digan la dirección (\`negro-azul-apagado\`).${hay} En la primera línea, un comentario con una frase corta de lo que prueba: \`/* Negro con un azul apagado. */\`.`,
    'No cambies `tokens.css`, `piezas.css` ni las maquetas: Iridium la pone sobre todas apenas la guardes y el usuario la elige o la descarta.',
  ].join('\n\n')
}
