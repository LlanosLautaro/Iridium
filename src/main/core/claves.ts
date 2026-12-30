// Reconocer una clave escrita en un texto (E-83, E-87, D-443): por su forma («ghp_…»), o porque algo dice que lo es
// («La clave es …», `DB_PASSWORD=…`, `--password …`). Lo segundo se decide mirando el nombre y el valor por separado: el
// código común (`password: z.string()`, `token = leerToken()`) y los ejemplos (`<clave>`, `tu-contraseña`) no son claves.
// Límite aceptado al guardar: una contraseña de solo letras dentro de una frase («La contraseña es caballogris») no se
// distingue de «La contraseña es obligatoria», y entra. Sola en su renglón (`password: caballogris`) no entra.
// Al publicar (PL-I30) la duda frena: `REGLAS_EN_DUDA` suma lo que podría ser una clave y al guardar se deja pasar.
// Una contraseña de solo letras se distingue de una palabra por las `Conocidas` (E-138): las que ya usa la biblioteca que
// trae la app. «clave: velocidad» es un texto; «clave: medusaverde», al publicar, una duda.

export interface ReglaDeClave {
  re: RegExp
  /** Si lo encontrado es de verdad una clave; sin él, siempre. */
  vale?: (m: RegExpMatchArray, conocidas: Conocidas) => boolean
}
/** Las palabras que ya usa la biblioteca que trae la app, en minúsculas. */
export type Conocidas = ReadonlySet<string>
export const palabrasConocidas = (texto: string): Conocidas =>
  new Set(texto.toLowerCase().match(/(?<![\p{L}\p{N}_])\p{L}{3,}(?![\p{L}\p{N}_])/gu) ?? [])

// ---------- Los valores ----------

/** Lo que nombra a la clave y no la dice: `tu-contraseña`, `<token>`, `newPassword`, `changeme`. */
const DE_EJEMPLO = /ejemplo|example|change[-_]?me|c[áa]mbi[ae](?:me|l[ao])|placeholder|x{3,}|\*{3,}|\.{3}|…/i
const EMPIEZA_DE_EJEMPLO = /^(?:tus?|mis?|your|my|una?|the|el|la|lo)[-_ ]/i
const NOMBRA_LA_CLAVE =
  /contrase|passw|passphrase|passcode|^pwd|^pass$|clave|secret|token|api[-_]?key|credenc|credential/i
/** Lo que se escribe donde va un tipo, un estado o un texto de relleno. */
const PALABRAS_DE_CODIGO =
  /^(?:string|str|text|texto|varchar|char|boolean|number|required|optional|hidden|visible|undefined|nullable|valor|value|input|hash\w*|encrypt\w*|cifrad[ao]|encriptad[ao]|opcional|requerid[ao]|buffer|bcrypt|argon2\w*|scrypt|pbkdf2|bearer|escape|enter|space|shift|siempre|ningun[ao]|nuev[ao]|usuario|admin|postgres|obligatori[ao]|incorrect[ao]|invalid[ao]?|vac[ií][ao])$/i
/** Con números y letras, y no es una clave: una medida, una versión, un código del proyecto, un algoritmo, una tecla. */
const CONOCIDO =
  /^(?:[a-z]{1,4}-\d+[a-z]?|v?\d+(?:\.\d+)+[\w.-]*|\d+x\d+(?:x\d+)?|\d+[a-z%]{1,4}|(?:depth|sha|md|aes|rsa|base|utf|bcrypt|argon2|argon|scrypt|pbkdf|hs|rs|es|oauth|http|ipv|mp|h|f|win|ue|web|p)-?\d+[a-z]*(?:-\w+)?|direct[23]d\d*|directx\d*|(?:ctrl|alt|shift|cmd|win|mayús|control|tab)\+.*|\p{L}+(?:128|256|512|1024|2048|4096)|wpa\d?(?:-\w+)*|hkey_.*|\d{4}-\d\d(?:-\d\d.*)?)$/iu

/** Las que todos ponen de muestra: `password123`, `test1234`, `12345678`. No dicen nada de nadie. */
const DE_SIEMPRE =
  /^(?:hunter2|(?:password|secret|contraseña|clave|test|demo|admin|user|usuario|abc|qwerty)?[-_]?1(?:2(?:3(?:4(?:5(?:6(?:7(?:89?)?)?)?)?)?)?)?!?)$/i

const esEjemplo = (v: string) =>
  DE_SIEMPRE.test(v) ||
  // `!vault |`, de YAML.
  /^!\p{L}+$/u.test(v) ||
  /^[<{$%[(*]/.test(v) ||
  DE_EJEMPLO.test(v) ||
  EMPIEZA_DE_EJEMPLO.test(v) ||
  (NOMBRA_LA_CLAVE.test(v) && !/\d/.test(v))

/** `leer(`, `form.clave`, `process.env.CLAVE`, `campos[0]`, `Array<string>`, `${x}`. */
const esCodigo = (v: string) =>
  /^[\p{L}_$][\w$.?!]*[([]/u.test(v) ||
  /^[A-Za-z_$][\w$]*(?:[?!]?\.[A-Za-z_$][\w$]*)+$/.test(v) ||
  /^[A-Za-z_$][\w$.]*<\w/.test(v) ||
  /\$\{|\{\{|=>/.test(v)

const conLetraYNumero = (t: string) => /\p{L}/u.test(t) && /\d/.test(t)
/** Los pedazos de un valor: `juegos/mapas-2` son palabras, y ninguna mezcla letras y números. */
const pedazos = (v: string) => v.split(/[-_./:+=,|~]+/)
/** `proyecto1`, `Forward2`, `Mapa2D`: un nombre con su número. */
const PALABRA_NUMERADA = /^\p{L}+\d\p{Lu}?$/u

/** Una palabra que mezcla letras con números como una contraseña, y no un nombre de código ni una medida. */
const mezclado = (v: string) =>
  !CONOCIDO.test(v) &&
  (pedazos(v).some(
    (t) => t.length >= 6 && conLetraYNumero(t) && !PALABRA_NUMERADA.test(t) && !CONOCIDO.test(t),
  ) ||
    (/[!#%&*?@^$]/.test(v) && conLetraYNumero(v) && v.length >= 6))

/** Un pedazo largo hecho al azar, como los de una llave de un servicio. */
const alAzar = (v: string) =>
  v.length >= 12 &&
  !CONOCIDO.test(v) &&
  pedazos(v).some((t) => t.length >= 8 && conLetraYNumero(t) && !/^\p{L}\p{Ll}+\d{1,4}$/u.test(t))

/** `Perro2024`, `Azul#Luna9`: con mayúsculas, minúsculas y varios números o un signo, aunque sea corta. */
const deMemoria = (v: string) =>
  mezclado(v) &&
  /\p{Lu}/u.test(v) &&
  /\p{Ll}/u.test(v) &&
  ((v.match(/\d/g)?.length ?? 0) > 1 || (v.length >= 8 && /[!#%&*?@^$]/.test(v)))
/** `trompo99x`, `kiwi77azul`, `perro2024`: en minúsculas. */
const enMinusculas = (v: string) =>
  /^(?=.{8})\p{Ll}{4,}[!#%&*?@$]?(?:\d{2,}\p{Ll}+|\d{4,})[!#%&*?@$]?$/u.test(v)

/** `Unity2022`, `GDC2024`: un programa, una charla o una norma con su año. */
const CON_SU_ANIO =
  /^(?:unity|unreal|windows|blender|office|visual\w*|vs|maya|3?dsmax|photoshop|illustrator|direct\w*|android|chrome|firefox|edge|safari|node|python|java|swift|kotlin|godot|houdini|substance|sql\w*|excel|word|iso|rfc|ecma\w*|es|gdc|siggraph|cve|wcag|ubuntu|debian|fedora|cryengine|hasta|desde|version|versi[oó]n|a[ñn]o)\d/i
/** `Perro2024` en medio de una frase: una contraseña de las que se recuerdan, y no un programa con su año. */
const suena = (v: string) =>
  (deMemoria(v) || enMinusculas(v) || EN_PARTES.test(v)) &&
  !CONOCIDO.test(v) &&
  !CON_SU_ANIO.test(v) &&
  !esEjemplo(v) &&
  !esCodigo(v)
/** `Perro-2024`, `perro_2024!`: la misma, con un separador en el medio. */
const PARTIDA = /^\p{L}{4,}[-_.]\d{4,}[!#%&*?@$]*$/u
/** `Sol-Marino-42`, `luna.2024.Mar`: varias palabras con un número; no el nombre de un archivo (`Mapa.02.png`). */
const EN_PARTES =
  /^(?=.*\p{Lu})(?=.*[-.]\d{2,}(?:[-.]|$))(?!.*\.(?:md|css|js|ts|tsx|json|py|cs|cpp|html?|png|jpe?g|webp|svg|wav|ogg|mp3|mp4|fbx|glb|gltf|blend|tscn|tres|uasset|umap|exe|dll|zip|pdf|ya?ml|txt)$)\p{L}{3,}(?:[-.][\p{L}\d]+){2,}$/u
const partida = (v: string) => (PARTIDA.test(v) || EN_PARTES.test(v)) && !CONOCIDO.test(v)
const IDENTIFICADOR = /^(?!0{8})[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i

// ---------- Los nombres ----------

const sinPuntas = (t: string) => t.replace(/^[-_]+|[-_]+$/g, '')
/** `password`, `DB_PASSWORD`, `dbPassword`, `contraseña`. */
const DE_CONTRASENA =
  /(?:password|pass?word|pass?wd|wachtwoord|heslo|parola|cotnrase[ñn]a|passwd|psswd|passw|passphrase|passcode|passwort|kennwort|cont?r?ase(?:ñ|n|ni|nh)as?|(?:store|key|require)pass|frase_(?:secreta|de_(?:paso|acceso|contrase[ñn]a)))\d?$|(?:^|[-_])(?:pwd|pswd|psw|pw|psk|senha|passe|пароль|密码|keymaterial)$|[a-z]Pwd$/i
/** `pass` solo, o de alguien: `next_pass` y `renderPass` son de un motor gráfico. */
const DE_PASS =
  /^(?:(?:[a-z]+[-_])*(?:user|wifi|db|admin|root|smtp|ftp|ssh|mysql|mail|my|login|sudo|become)[-_]?)?pass$/i
const DE_CLAVE = /(?:^|[-_])(?:claves?|llaves?|credencial(?:es)?|credentials?)$/i
/** `clave_wifi`, `claveMaestra`, `passwordWifi`; no `password_hash` ni `claveId`, que dicen otra cosa de ella. */
const CLAVE_DE_ALGO =
  /^(?:clave|llave|contrase[ñn]a|password)(?![-_]?(?:[Hh]ash|[Ii]d|[Ll]en|[Ll]argo|[Mm][ai][xn]|[Ff]ield|[Tt]ype|[Tt]ipo|[Ii]nput|[Pp]olicy|[Rr]eset|[Pp]rim|[Pp]úb|[Pp]ub|[Ff]or))(?:[-_]\p{L}+|\p{Lu}\p{Ll}+)+$/u
/** `PASSWORD_ADMIN`, `PASS_DB`; no `PASSWORD_MIN_LENGTH`, que dice otra cosa de ella. */
const CLAVE_DE_ALGO_EN_MAYUSCULAS =
  /^(?:CLAVE|LLAVE|CONTRASE[ÑN]A|PASSWORD|PASSWD|PASS|PWD)_(?!HASH|ID|LEN|LARGO|MIN|MAX|FIELD|TYPE|TIPO|INPUT|POLICY|RESET|URL|FILE|PATH|FOR)[A-Z\d_]+$/
const DE_SECRETO =
  /(?:sess(?:ion)?[-_]?id|(?:^|[-_])(?:sid|jwt|cookie|session)|^authorization|secret|secreto|token|api[-_]?key|(?:access|account|secret|private|auth|encryption|signing|master|license|session|subscription)[-_]?key)$/i

type Clase = 'contrasena' | 'pass' | 'clave' | 'secreto'
function claseDe(nombre: string): Clase | null {
  const n = sinPuntas(nombre)
  if (DE_CONTRASENA.test(n)) return 'contrasena'
  if (DE_PASS.test(n)) return 'pass'
  if (DE_CLAVE.test(n) || CLAVE_DE_ALGO.test(n) || CLAVE_DE_ALGO_EN_MAYUSCULAS.test(n)) return 'clave'
  return DE_SECRETO.test(n) ? 'secreto' : null
}

/** `a1b2c3d4`: letras y números que se alternan, aunque sea corta. */
const alternada = (v: string) => v.length >= 8 && /^(?:\p{L}+\d+){3,}\p{L}*$|^(?:\d+\p{L}+){3,}\d*$/u.test(v)

/** `zorro-gris-47`, `Zx-Qw-88`: palabras con un número al final; no `nivel-02` ni `mapa-grande-02`. */
const PALABRAS_Y_NUMERO = /^\p{L}+(?:[-.]\p{L}+)+[-.][1-9]\d+$/u
/** `correct-horse-battery-staple`. */
const CUATRO_PALABRAS = /^\p{Ll}{3,}(?:-\p{Ll}{3,}){3,}$/u
/** Lo que dibuja un motor gráfico en una pasada: `pass=transparent`. */
const DE_UNA_PASADA =
  /caustic|wirefram|occlus|tessell|godray|volum|raym|raytr|vignet|transluc|skybox|outline|decal|reflect|ambient|gbuffer|composit|shadow|light|opaque|transpar|post|depth|bloom|geometry|forward|deferred|colou?r|render|sombra|luz|through|blur|ssao|fxaa|mesh|half/i
/** `shadow-map-2`, `blur3x3`: el nombre de una pasada, y no una clave con esa palabra. */
const nombraUnaPasada = (v: string) => DE_UNA_PASADA.test(v) && !/\p{Lu}|\d\d|[!#%&*?@^$]/u.test(v)
/** `medusa verde 88`: palabras y un número al final. */
const VARIAS_Y_NUMERO = /^(?:\p{L}{3,} ){1,4}\d{2,6}$/u
/** Los números que no son una clave: un año, uno redondo, un tamaño. */
const NUMERO_COMUN = /0{2}$|^(?:19|20)\d\d$|^(?:1024|2048|4096|8192)$/

interface Valor {
  texto: string
  /** Entre comillas: es un texto, no el nombre de otra cosa del código. */
  citado: boolean
}

/** El valor que empieza ahí: entre comillas, entero; suelto, hasta el espacio y sin la puntuación que lo sigue. */
function valorDe(crudo: string, hastaEt = false): Valor | null {
  // En un bloque de código, en uno de YAML (`password: |`) o en una lista, el renglón de abajo.
  const resto = crudo
    .replace(/^\s*```\w*\n\s*/, '')
    .replace(/^[|>][-+]?[ \t]*\n\s*/, '')
    .replace(/^[-•]\s+/, '')
  const citado = /^[*_]*(?:"([^"\n]*)"|'([^'\n]*)'|`([^`\n]*)`|«([^»\n]*)»|“([^”\n]*)”)/.exec(resto)
  if (citado) {
    const texto = (citado.slice(1).find((x) => x !== undefined) ?? '').trim()
    return texto ? { texto, citado: true } : null
  }
  const suelto = /^(?:\*\*|__|[("'`«“])*([^\s"'`«»“”<|]+)/.exec(resto)?.[1]
  if (!suelto) return null
  const texto = (hastaEt ? (suelto.split('&')[0] ?? '') : suelto).replace(/[)\],.;:!?*}\\]+$/, '')
  return texto ? { texto, citado: false } : null
}

/**
 * `signo`: qué hay entre el nombre y el valor. `pegado` es `password=caballo`; `solo`, los dos sin nada más en su renglón
 * (`password: caballogris`).
 */
function esClave(clase: Clase, v: Valor, signo: 'pegado' | 'solo' | 'suelto' | 'frase' | 'nada'): boolean {
  const t = v.texto
  // Con espacios suele ser un texto para quien mira: «Mínimo 8 caracteres». «Perro 2024 azul» no.
  if (/\s/.test(t)) {
    const palabras = t.split(/\s+/)
    return (
      clase === 'contrasena' &&
      signo !== 'nada' &&
      palabras.length <= 5 &&
      !NOMBRA_LA_CLAVE.test(t) &&
      !DE_EJEMPLO.test(t) &&
      (palabras.some((p) => /^\d{4,}$/.test(p) || mezclado(p)) ||
        (VARIAS_Y_NUMERO.test(t) && !DE_LARGO.test(t) && !CON_SU_ANIO.test(t)))
    )
  }
  // `String("Perro2024")`: lo de adentro; lo que se lee de otro lado no es la clave.
  const adentro = v.citado
    ? null
    : /^(?!\w*(?:env|get|input|prompt|read|leer|pedir))\w+\(["'`]([^"'`\s]+)["'`]\)?$/i.exec(t)
  if (adentro?.[1]) return suena(adentro[1])
  if (esEjemplo(t) || (!v.citado && esCodigo(t)) || /^[\w.$]+\(.*\)$/.test(t)) return false
  if (clase === 'secreto')
    return (
      alAzar(t) ||
      suena(t) ||
      deMemoria(t) ||
      IDENTIFICADOR.test(t) ||
      alternada(t) ||
      // `SECRET_KEY=medusaverde`
      (signo === 'pegado' && /^\p{Ll}{8,}$/u.test(t) && !DICE_COMO_ES.test(t) && !PALABRAS_DE_CODIGO.test(t))
    )
  // De solo números, una clave de seis o más; no un millón ni una fecha.
  if (clase === 'clave' && signo !== 'nada' && /^\d{6,}$/.test(t))
    return !/0{4}$/.test(t) && !/^(?:19|20)\d\d(?:0\d|1[0-2])[0-3]\d$/.test(t)
  if (signo === 'nada') return mezclado(t) || EN_PARTES.test(t)
  if (clase === 'clave') {
    if (mezclado(t) || partida(t) || PALABRAS_Y_NUMERO.test(t)) return true
    // `clave="medusaverde"`
    if (signo === 'pegado' && v.citado) return /^\p{Ll}{8,}$/u.test(t) && !DICE_COMO_ES.test(t)
    // Sola en su renglón, como en una configuración: `clave: 7391`, `clave: caballogris`. Con un solo número
    // (`clave: nube7`) no se distingue del nombre de algo (`clave: mapa2`): eso frena al publicar.
    if (signo !== 'solo' || CONOCIDO.test(t) || PALABRAS_DE_CODIGO.test(t) || CON_SU_ANIO.test(t))
      return false
    if (/^\d{4,5}$/.test(t)) return !NUMERO_COMUN.test(t)
    return /^\p{Ll}{4,}\d{2,}$/u.test(t) || (/^(?:\p{Ll}{8,}|\p{Lu}{7,})$/u.test(t) && !DICE_COMO_ES.test(t))
  }
  if (CONOCIDO.test(t) || PALABRAS_DE_CODIGO.test(t)) return false
  if (clase === 'contrasena' && CUATRO_PALABRAS.test(t)) return true
  // `pass=caballogris`
  if (clase === 'pass' && nombraUnaPasada(t)) return false
  if (clase === 'pass' && (signo === 'pegado' || signo === 'solo') && /^\p{Ll}{8,}$/u.test(t))
    return !DE_UNA_PASADA.test(t) && !DICE_COMO_ES.test(t)
  if (clase === 'pass')
    return t.length >= 6 && /\p{L}/u.test(t) && /[\d!#%&*?@^$]/.test(t) && !PALABRA_NUMERADA.test(t)
  if (/^\d{4,}$/.test(t)) return true
  // `password: next2`, el nombre de otra cosa.
  if ((signo === 'suelto' || signo === 'solo') && !v.citado && /^\p{Ll}+\d$/u.test(t)) return false
  if (/\p{L}/u.test(t) && /[\d!#%&*+?@^~$]/.test(t)) return t.length >= 5
  // De solo letras: solo si está claro que es un valor (`password=caballo`, `password: "caballo"`).
  if (signo === 'solo' && !v.citado) return /^\p{L}\p{Ll}{5,}$/u.test(t)
  return (signo === 'pegado' || (v.citado && signo !== 'frase')) && /^\p{L}{6,}$/u.test(t)
}

// ---------- Las reglas ----------

/** Una palabra suelta de una frase, sin la puntuación que la sigue. */
const limpio = (v = '') => v.replace(/[),.;:!?*}\]\\]+$/, '')

const NOMBRES_EN_FRASE =
  'frase (?:secreta|de (?:paso|acceso|contrase[ñn]a))|cont?r?ase(?:[ñn]|ni|nh)as?|password|passwd|passphrase|passcode|pass|clave|llave|token|secreto|secret|api[ -]?key|access[ -]key|credenciales'
const resto = (m: RegExpMatchArray) =>
  (m.input ?? '').slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 300)

/** Si el nombre y el valor están solos en su renglón, como en una configuración; con una coma al final es código. */
function solos(m: RegExpMatchArray, v: Valor): boolean {
  const texto = m.input ?? ''
  const desde = m.index ?? 0
  const antes =
    texto
      .slice(Math.max(0, desde - 80), desde)
      .split('\n')
      .at(-1) ?? ''
  const despues = resto(m).split('\n')[0] ?? ''
  return /^[\s>*+-]*["'`]?$/.test(antes) && !m[0].includes('\n') && despues.replace(/\.?\s*$/, '') === v.texto
}

const celdas = (fila: string) =>
  fila
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim())
/** Una fila de una tabla con una clave bajo su columna: «Contraseña», «Clave de acceso». */
function claveEnLaTabla(
  m: RegExpMatchArray,
  es = (clase: Clase, celda: string) => {
    const v = valorDe(celda)
    return !!v && esClave(clase, v, 'suelto')
  },
): boolean {
  const arriba = (m.input ?? '')
    .slice(Math.max(0, (m.index ?? 0) - 10_000), m.index)
    .split('\n')
    .reverse()
  const raya = arriba.findIndex((l) => l !== '' && !l.trim().startsWith('|'))
  const tabla = (raya < 0 ? arriba : arriba.slice(0, raya)).filter((l) => l !== '')
  const i = tabla.findIndex((l) => /^[\s|:-]+$/.test(l) && l.includes('-'))
  const titulos = celdas(tabla[i + 1] ?? '')
  if (i < 0) return false
  return celdas(m[0]).some((c, n) => {
    const nombre = new RegExp(`(?<![\\p{L}\\p{N}])(?:${NOMBRES_EN_FRASE})(?![\\p{L}\\p{N}])`, 'iu').exec(
      titulos[n] ?? '',
    )
    const clase = nombre && claseDe(nombre[0].replace(/\s/g, '_'))
    return !!clase && es(clase, c)
  })
}

/** Lo que dice un `Basic …`: `usuario:clave` en base64. */
const enBase64 = (t: string) => Buffer.from(t, 'base64').toString('latin1')

/** `ghp_xxxxxxxx…`: la forma de una clave, sin la clave. */
export const deMuestra = (t: string) => /x{6,}|\*{3}|\.{3}/i.test(t)

/** Las de un servicio, que se conocen por cómo empiezan. */
const CON_FORMA = [
  'AIza[\\w-]{35}',
  'ya29\\.[\\w-]{20,}',
  'GOCSPX-[\\w-]{20,}',
  'xox[abeoprs]-[\\w-]{10,}',
  'xapp-\\d-[\\w-]{10,}',
  'gh[opsur]_[A-Za-z\\d]{30,}',
  'gl(?:pat|dt|rt|ptt|soat|cbt)-[\\w-]{20,}',
  'npm_[A-Za-z\\d]{36}',
  'pypi-[\\w-]{30,}',
  'rubygems_[a-f\\d]{40,}',
  'dckr_pat_[\\w-]{20,}',
  '(?:sk|rk|pk)_(?:live|test)_[A-Za-z\\d]{16,}',
  'whsec_[A-Za-z\\d+/=]{20,}',
  'sk-(?:proj|or|ant)-[\\w-]{16,}',
  'hf_[A-Za-z\\d]{30,}',
  'gsk_[A-Za-z\\d]{40,}',
  'xai-[A-Za-z\\d]{40,}',
  'r8_[A-Za-z\\d]{30,}',
  'pplx-[A-Za-z\\d]{40,}',
  'tvly-[\\w-]{20,}',
  '(?:AKIA|ASIA)[A-Z\\d]{16}',
  'do[opr]_v1_[a-f\\d]{40,}',
  'shp(?:at|ca|pa|ss)_[a-fA-F\\d]{32}',
  'SG\\.[\\w-]{16,}\\.[\\w-]{16,}',
  'fig[dou]_[\\w-]{20,}',
  'lin_api_[A-Za-z\\d]{30,}',
  'ntn_[A-Za-z\\d]{30,}',
  'secret_[A-Za-z\\d]{40,}',
  'sb[ps]_[A-Za-z\\d_]{30,}',
  'vc[pikar]_[A-Za-z\\d]{20,}',
  'nvapi-[\\w-]{40,}',
  'gl(?:sa|c)_[A-Za-z\\d_]{30,}',
  'sq0(?:atp|csp)-[\\w-]{20,}',
  'ATATT3[\\w=-]{40,}',
  'tskey-[a-z]+-[\\w-]{20,}',
  '1//0[\\w-]{35,}',
  'EAA[A-Za-z\\d]{80,}',
  '[ps]k\\.eyJ[\\w-]{10,}\\.[\\w-]{15,}',
  'key-[a-f\\d]{32}',
  'SK[a-f\\d]{32}',
  'PMAK-[a-f\\d]{20,}-[a-f\\d]{30,}',
  'AGE-SECRET-KEY-1[A-Z\\d]{50,}',
  '\\d{8,10}:AA[\\w-]{32,}',
  '[MNO][\\w-]{23,27}\\.[\\w-]{6}\\.[\\w-]{27,}',
  'eyJ[\\w-]{10,}\\.eyJ[\\w-]{10,}(?:\\.[\\w-]+)?',
].join('|')

export const REGLAS_DE_CLAVE: readonly ReglaDeClave[] = [
  { re: new RegExp(`(?<![\\w-])(?:${CON_FORMA})`, 'g'), vale: (m) => !deMuestra(m[0]) },
  { re: /-----BEGIN (?:[A-Z\d]+ )*PRIVATE KEY(?: BLOCK)?-----\s*(?:[\w-]+: [^\n]*\s+)*[A-Za-z\d+/=]{20}/g },
  { re: /hooks\.slack\.com\/(?:services|workflows)\/T[\w/]{15,}/g },
  { re: /discord(?:app)?\.com\/api\/webhooks\/\d{10,}\/[\w-]{20,}/g },
  { re: /[?&](?:sig|signature|X-Amz-Signature)=[\w%/+-]{20,}/gi, vale: (m) => /\d/.test(m[0]) },
  // Con un signo: `DB_PASSWORD=…`, `"clientSecret": "…"`, `| clave | … |`, `<password>…</password>`, `clave → …`.
  {
    re: /(?<![\p{L}\p{N}_-])(?<nombre>[\p{L}\p{N}_-]{2,60})["'`*\])]*(?:[ \t]*\([^()\n]{1,30}\))?(?<signo>[ \t]*(?::=|=>|->|[=:|→>])[ \t*]*|[ \t]+[–—-][ \t]+)(?:\r?\n[ \t]*)?/gu,
    vale: (m) => {
      const clase = claseDe(m.groups?.nombre ?? '')
      const signo = m.groups?.signo ?? ''
      const v = clase && valorDe(resto(m), signo === '=')
      return !!clase && !!v && esClave(clase, v, signo === '=' ? 'pegado' : solos(m, v) ? 'solo' : 'suelto')
    },
  },
  // En una frase: «La clave es …», «la contraseña del servidor es: …».
  {
    re: new RegExp(
      `(?<![\\p{L}\\p{N}])(?<nombre>${NOMBRES_EN_FRASE})["'\`*»]*(?:\\s+[\\p{L}\\p{N}.'-]{1,20}){0,6}?(?:\\s*(?:→|->|=>)|\\s*:|\\s*=|\\s+(?:es|son|fue|era|será|sea|is|was|qued[óa] en|qued[óa]|pas[óa] a ser|cambi[óo] a)(?:\\s*:|(?=\\s)))[\\s*]*`,
      'giu',
    ),
    vale: (m) => {
      // `password: …`, sin nada en el medio, ya lo miró la regla de arriba.
      if (/^\S+\s*[:=][\s*]*$/.test(m[0])) return false
      const clase = claseDe((m.groups?.nombre ?? '').replace(/\s/g, '_'))
      const v = clase && valorDe(resto(m))
      return !!clase && !!v && esClave(clase, v, 'frase')
    },
  },
  { re: /^[ \t]*\|[^\n]{3,2000}$/gm, vale: (m) => claveEnLaTabla(m) },
  // Al lado: «entra con la contraseña Perro2024», «cambié la clave por `Tr0mp0`».
  {
    re: /(?<![\p{L}\p{N}])(?<nombre>contrase[ñn]a|password|passphrase|passcode|clave|llave|token|credenciales)["'`*]*(?:\s+(?:nueva|vieja|actual|temporal|anterior))?\s+(?:(?:por|a|como|con|de|to|with|as)\s+)?/giu,
    vale: (m) => {
      const clase = claseDe(m.groups?.nombre ?? '')
      const v = clase && valorDe(resto(m))
      return !!clase && !!v && esClave(clase, v, 'nada')
    },
  },
  // Con otras palabras en el medio: «la contraseña del wifi, Perro2024,», «la contraseña es ahora Perro2024».
  {
    re: /(?<![\p{L}\p{N}])(?:contrase[ñn]as?|password|passphrase|passcode|passwort|senha|mot de passe|frase de (?:paso|acceso)|credenciales)["'`*»)]*(?:[\s,:(]+[\p{L}.'-]{1,20}){0,7}?[\s,:;(?!*"'`«“]+(?<valor>(?=[^\s"'`»”]{0,40}\d)[^\s"'`«»“”()<>|]{6,60})/giu,
    vale: (m) => suena(limpio(m.groups?.valor)),
  },
  // «la clave del servidor Perro2024».
  {
    re: /(?<![\p{L}\p{N}])(?:clave|llave|pass)\s+(?:del?|para)\s+(?:(?:la|el|mi)\s+)?(?:servidor|wi-?fi|router|panel|hosting|vpn|ftp|ssh|correo|mail|cuenta|usuario|base|admin\p{L}*|sitio|web|banco|pc|compu\p{L}*|red|root)[\s,:(]+(?:\p{L}{1,15}\s+){0,3}?["'`*«“]*(?<valor>(?=[^\s"'`»”]{0,40}\d)[^\s"'`«»“”()<>|]{6,60})/giu,
    vale: (m) => suena(limpio(m.groups?.valor)),
  },
  // Como se le dice: «la contra es Perro2024».
  {
    re: /(?<![\p{L}\p{N}])contra\s*(?::|=|\s(?:es|era|fue)\s)[\s*]*/giu,
    vale: (m) => {
      const v = valorDe(resto(m))
      return !!v && esClave('clave', v, 'frase')
    },
  },
  {
    re: /(?:🔑|🔐|🗝)\uFE0F?\s*[:=-]?\s*(?<valor>[^\s"'`«»()<>|]{6,60})/gu,
    vale: (m) => suena(limpio(m.groups?.valor)),
  },
  // El usuario y su clave: «usuario: pepe / Perro2024», «login: pepe:Perro2024».
  {
    re: /(?<![\p{L}\p{N}])(?:usuario|user(?:name)?|login|cuenta|account|acceso|wi-?fi|ssid)(?![\p{L}\p{N}.])["'`*]*\s*(?:[:=]\s*|\s(?:es|is)\s+)?["'`*]*[^\s/|,;:"'`]{2,60}["'`*]*\s*(?:[/|,;:–—-]|\sy\s|\n)\s*["'`*]*(?<valor>[^\s"'`«»()<>|]{6,60})/giu,
    vale: (m) => suena(limpio(m.groups?.valor)),
  },
  {
    re: /(?<![\p{L}\p{N}])(?:entr(?:a|o|as|ar|é|á|e|en|ás)|acced\p{L}{1,4}|log(?:in|ueas?|uearse|ged in)|inici\p{L}{1,4} sesi[óo]n|autentic\p{L}{1,5})(?:\s+[\p{L}\p{N}@.'-]{1,30}){0,4}?\s+(?:con|usando|with|using)\s+(?:[\p{L}\p{N}@.'-]{1,30}\s+(?:y|and|\/)\s+)?["'`*«]*(?<valor>[^\s"'`«»()<>|]{6,60})/giu,
    vale: (m) => suena(limpio(m.groups?.valor)),
  },
  // Pares: `{"key": "password", "value": "…"}`.
  {
    re: /["'](?<nombre>[\p{L}\p{N}_-]{3,60})["']\s*,?\s*["']?(?:value|valor)["']?\s*[:=]\s*/giu,
    vale: (m) => {
      const clase = claseDe(m.groups?.nombre ?? '')
      const v = clase && valorDe(resto(m))
      return !!clase && !!v && esClave(clase, v, 'nada')
    },
  },
  // `auth=('pepe', '…')`, `login("pepe", "…")`.
  {
    re: /(?:auth|login|sign_?in|authenticate|connect|credentials?|logon|conectar|entrar)\w{0,20}["']?\s*[=:]?\s*[([]\s*["'][^"'\n]{1,60}["']\s*,\s*["'](?<valor>[^"'\s]{5,60})["']/gi,
    vale: (m) => !esEjemplo(m.groups?.valor ?? '') && mezclado(m.groups?.valor ?? ''),
  },
  {
    re: /(?:\bidentified\s+by|\bConvertTo-SecureString(?:\s+-String)?)\s+["'](?<valor>[^"'\s$]{4,60})["']/gi,
    vale: (m) => !esEjemplo(m.groups?.valor ?? ''),
  },
  // `servidor:5432:base:pepe:…`, el archivo de claves de Postgres.
  {
    re: /(?<![^\s"'`])[\w.*-]{1,100}:(?:\d{2,5}|\*):[\w*-]{1,60}:[\w-]{1,60}:(?<valor>[^\s"'`:]{5,60})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? '') && mezclado(m.groups?.valor ?? ''),
  },
  // El código de una alarma o de una puerta, y las palabras con las que se recupera una cuenta.
  {
    re: /(?<![\p{L}\p{N}])(?:c[óo]digo\s+(?:de|del)\s+(?:(?:la|el|mi|tu|su)\s+)?(?:acceso|entrada|desbloqueo|seguridad|verificaci[óo]n|alarma|puerta|port[óo]n|caja|celular|tel[ée]fono)|(?:access|unlock|security|alarm|door|verification)\s+code)(?:\s+[\p{L}]{1,15}){0,3}?\s*(?:[:=]|\s(?:es|is)\s)?[\s*"'`«]*\d{4,8}(?!\d)/giu,
  },
  {
    re: /(?:frase\s+(?:semilla|secreta|de\s+(?:recuperaci[óo]n|respaldo))|seed\s+phrase|recovery\s+phrase|mnemonic|mnem[óo]nico)[^\n:=]{0,40}[:=]\s*["'`]?(?:\p{Ll}{3,8}[\s,]+){11}\p{Ll}{3,8}/giu,
  },
  // Los códigos con los que se recupera una cuenta y la semilla de la verificación en dos pasos.
  {
    re: /(?<![\p{L}\p{N}])(?:c[óo]digos?\s+de\s+(?:respaldo|recuperaci[óo]n|emergencia|un\s+solo\s+uso)|(?:recovery|backup|emergency|scratch)\s+(?:codes?|keys?)|clave\s+de\s+(?:recuperaci[óo]n|respaldo))["'`*»)]*(?:\s+[\p{L}.'-]{1,20}){0,5}?\s*(?::|=|\s(?:es|son|is|are)\s)[\s*"'`«•-]*(?<valor>[A-Za-z\d]{3,10}(?:[- ][A-Za-z\d]{3,10}){1,9}|[A-Za-z\d]{6,40})(?![\p{L}\p{N}])/giu,
    vale: (m) => {
      const v = m.groups?.valor ?? ''
      return (
        /\d/.test(v) &&
        !/x{3,}|(.)\1{3}/i.test(v) &&
        v.split(/[- ]/).every((t) => /\d/.test(t) || t.length === 4)
      )
    },
  },
  {
    re: /(?<![\p{L}\p{N}])(?:2FA|MFA|T?OTP|dos\s+pasos|dos\s+factores|two[- ]factor|authenticator|autenticador)(?![\p{L}\p{N}])[^\n:=]{0,40}[:=]\s*["'`*]*(?<valor>[A-Z2-7]{4}(?: ?[A-Z2-7]{4}){3,15})(?![\p{L}\p{N}])/gu,
    vale: (m) => /[2-7]/.test(m.groups?.valor ?? '') && /[A-Z]/.test(m.groups?.valor ?? ''),
  },
  // El código QR de un wifi.
  { re: /\bWIFI:(?=[^\n]{0,200}?\bP:[^;\s<]{4,})[^\n]{0,200}?;;/g },
  { re: /otpauth:\/\/\S*[?&]secret=[A-Z2-7]{16,}/gi },
  // La de un programa comprado: `A1B2C-D3E4F-…`.
  {
    re: /(?<![\w-])[A-Z\d]{5}(?:-[A-Z\d]{5}){3,5}(?![\w-])/g,
    vale: (m) => /\d/.test(m[0]) && /[A-Z]/.test(m[0]) && !/X{4}|(.)\1{3}|12345/.test(m[0]),
  },
  // De a dos: «Usuario y contraseña: pepe / Perro2024».
  {
    re: /(?<![\p{L}\p{N}])(?<nombre>contrase[ñn]a|password|clave|credenciales)["'`*]*\s*:[\s*"'`]*[^\s/|,"'`]{2,60}["'`]?\s*(?:[/|,]|\sy\s)\s*/giu,
    vale: (m) => {
      const v = valorDe(resto(m))
      return !!v && esClave('clave', v, 'nada')
    },
  },
  // El nombre y el valor uno al lado del otro en el código: `define('DB_PASSWORD', '…')`, `storePassword '…'`.
  {
    re: /(?<![\p{L}\p{N}_-])(?<nombre>[\p{L}\p{N}_-]{3,60})(?:["'`][ \t]*,|["'`]?[ \t])[ \t]*(?=["'])/gu,
    vale: (m) => {
      const clase = claseDe(m.groups?.nombre ?? '')
      const v = clase && valorDe(resto(m))
      return !!clase && !!v && !/\s/.test(v.texto) && esClave(clase, v, 'nada')
    },
  },
  // Al revés: «usa Perro2024 como contraseña», «Perro2024 es la clave», «Perro2024 (la contraseña del wifi)».
  {
    re: /(?<![^\s"'`«“*])(?<valor>[^\s"'`«»“”*()]{6,60})["'`»”*]*\s*\(\s*(?:(?:la|mi|the|my)\s+)?(?:contrase[ñn]a|password|clave|pass)(?![\p{L}\p{N}])/giu,
    vale: (m) => suena(m.groups?.valor ?? ''),
  },
  {
    re: /(?<![^\s"'`«“*(])(?<valor>[^\s"'`«»“”*()]{6,60})["'`»”*)]*\s+(?:como|es|era|fue|de|is|as|was)\s+(?:(?:la|el|mi|su|tu|una|the|my|a)\s+)?(?:nueva\s+)?(?:contrase[ñn]a|password|clave|passphrase)(?![\p{L}\p{N}])/giu,
    vale: (m) => {
      const texto = m.groups?.valor ?? ''
      return !esEjemplo(texto) && !esCodigo(texto) && (mezclado(texto) || EN_PARTES.test(texto))
    },
  },
  {
    re: /(?<![^\s"'`«“*(])(?<valor>[^\s"'`«»“”*()]{6,60})["'`»”*)]*\s+(?:en|in|into|para|for)\s+(?:(?:la|el|the)\s+)?(?:campo\s+(?:de\s+)?)?(?:contrase[ñn]a|password|clave|passphrase)(?![\p{L}\p{N}])/giu,
    vale: (m) => suena(m.groups?.valor ?? ''),
  },
  // Con un espacio en el medio, sola en su renglón: `Contraseña: Lagarto 2025`.
  {
    re: /^[ \t>*+-]*(?:(?:contrase[ñn]a|password|passphrase)[*"'`]*\s*[:=][ \t*]*(?<valor>(?:\p{L}{3,20} ){1,4}\d{2,6})|clave[*"'`]*\s*[:=][ \t*]*(?<otro>\p{L}{3,20} (?:\p{L}{3,20} \d{2}|\d{4})))[.*]*[ \t]*$/gimu,
    vale: (m) => {
      const v = m.groups?.valor ?? m.groups?.otro ?? ''
      // «Clave: Medusa Verde 88»; «clave: tomar la llave 12» es una frase.
      const nombre = m.groups?.valor !== undefined || / \d{4}$/.test(v) || /^\p{Lu}\p{Ll}+ \p{Lu}/u.test(v)
      return nombre && !CON_SU_ANIO.test(v.replace(' ', '')) && !DE_LARGO.test(v)
    },
  },
  // En la consola: `--password …`, `-u usuario:clave`, `sshpass -p …`, `mysql -p…`.
  {
    re: /(?<![\w-])--?(?<nombre>[a-z][\w-]*)(?:=|[ \t]+)/gi,
    vale: (m) => {
      const clase = claseDe(m.groups?.nombre ?? '')
      const v = clase && valorDe(resto(m))
      return !!clase && !!v && esClave(clase, v, 'pegado')
    },
  },
  {
    re: /\b(?:curl|wget)\b[^\n]{0,300}?\s(?:-u|--user)[ =]?["']?(?<quien>[^\s:"'<$]+):(?<valor>[^\s"'<$]+)/g,
    vale: (m) => !deEjemplo(m.groups?.quien, m.groups?.valor),
  },
  {
    re: /\b(?:sshpass|mysql|mysqldump|mariadb)\b[^\n|]{0,300}?\s-p ?["']?(?<valor>[^\s"'<$-][^\s"'<$]{4,})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? '') && (/^sshpass/.test(m[0]) || !/\s-p /.test(m[0])),
  },
  // `ENV DB_PASSWORD …`, `setx TOKEN …`, `requirepass …`.
  {
    re: /(?:(?<![\w-])(?:ENV|setx?|export|\$env:)\s*(?<nombre>[\w-]{3,60})|(?<![\w-])(?:requirepass|masterauth|rpcpassword))[ \t]+["']?(?<valor>[^\s"'<$|=]{5,80})/g,
    vale: (m) => {
      const clase = m.groups?.nombre ? claseDe(m.groups.nombre) : 'contrasena'
      return !!clase && esClave(clase, { texto: m.groups?.valor ?? '', citado: false }, 'nada')
    },
  },
  // `7z a -p…`, `unzip -P …`, `mongo -u pepe -p …`, `net user pepe …`, `echo … | sudo -S`, `smbclient -U pepe%…`.
  {
    re: /(?:\b(?:7za?|rar|unrar)\b[^\n|]{0,200}?\s-p|\b(?:un)?zip\b[^\n|]{0,200}?\s-P[ ]?|\s-u[ =]?[^\s|]{1,60}[^\n|]{0,100}?\s-p[ =]?|\bnet\s+user\s+[^\s/]{1,60}\s+|\bnet\s+use\b[^\n|]{0,200}?\/user:[^\s]{1,60}\s+|\s-U[ =]?[^\s%|]{1,60}%|\bhtpasswd\s+-\w*b\w*\s+\S{1,100}\s+\S{1,60}\s+|\bpasswd\s+[\w-]{1,40}\s+)["']?(?<valor>[^\s"'<$|]{5,60})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? '') && mezclado(m.groups?.valor ?? ''),
  },
  // `openssl enc -k …`, `-passin pass:…`, `runas /user:pepe …`.
  {
    re: /(?:\bopenssl\b[^\n|]{0,300}?\s-(?:k|K)\s+|\s-pass(?:in|out)?\s+["']?pass:|\s\/user:\S{1,60}[ \t]+|\s\/(?:p|pass|password):)["']?(?<valor>[^\s"'<$|]{5,60})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? '') && mezclado(m.groups?.valor ?? ''),
  },
  {
    re: /\becho\s+["']?(?:[\w-]{1,40}:)?(?<valor>[^\s"'<$|:]{4,60})["']?\s*\|\s*(?:sudo\s+)?(?:chpasswd|sudo\s+-S|passwd)/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? ''),
  },
  {
    // `docker login -u pepe -p …`.
    // `redis-cli -a …`.
    re: /\b(?:login\b[^\n|]{0,300}?\s-p|redis-cli\b[^\n|]{0,300}?\s-a)[ =]?["']?(?<valor>[^\s"'<$`-][^\s"'<$`]{4,})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? ''),
  },
  {
    re: /(?<![\p{L}\p{N}])PIN["'`*]*(?:\s+(?:de|del|para|the|for|la|el)(?:\s+[\p{L}\p{N}]+){1,4}?)?\s*(?:[:=]|\s(?:es|is|fue|era)(?:\s+(?:el|la|the))?)?[\s:*"'`«]*\d{4,8}(?!\d)/giu,
    // «pin 2040» de una placa va en minúsculas y sin decir que es: ese no.
    vale: (m) => /^PIN/.test(m[0]) || /[:=]|\s(?:es|is|fue|era)\s/i.test(m[0]),
  },
  {
    re: /\bkeyring\s+set\s+\S{1,60}\s+\S{1,60}\s+["']?(?<valor>[^\s"'<$|]{5,60})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? ''),
  },
  {
    re: /\bBasic\s+(?<valor>[A-Za-z\d+/]{8,}={0,2})(?![\w-])/g,
    vale: (m) => {
      const [, quien, clave] = /^([\x20-\x7e]*?):([\x20-\x7e]+)$/.exec(enBase64(m.groups?.valor ?? '')) ?? []
      return clave !== undefined && !(DE_FABRICA.test(quien ?? '') && deEjemplo(quien, clave))
    },
  },
  {
    re: /\bBearer\s+(?=[\w.~+/-]*\d)(?<valor>[\w.~+/-]{12,})/gi,
    vale: (m) => !DE_EJEMPLO.test(m.groups?.valor ?? ''),
  },
  // En una dirección: `https://pepe:…@sitio.com`, `redis://:…@servidor`. Con la clave igual al usuario es la de fábrica.
  {
    re: /(?<![a-z\d+.-])[a-z][a-z\d+.-]{0,30}:\/\/(?<quien>[^\s/:@<{$"'`]{0,200}):(?<valor>[^\s/@<{$"'`]{1,200})@(?!(?:[\w-]+\.)*(?:example|ejemplo)\.)/gi,
    vale: (m) => !deEjemplo(m.groups?.quien, m.groups?.valor),
  },
]

/** Los usuarios que se ponen en un ejemplo. */
const DE_FABRICA = /^(?:tu-?)?(?:usuario|user|username|admin|root|postgres|test)$/i
function deEjemplo(quien = '', clave = ''): boolean {
  return clave === quien || esEjemplo(clave) || PALABRAS_DE_CODIGO.test(clave) || /^pass$/i.test(clave)
}

// ---------- Ante la duda, al publicar ----------

/** Lo que se dice de una contraseña sin decirla: «la contraseña es obligatoria», «la contraseña es la del panel». */
const DICE_COMO_ES =
  /^(?:(?:un[ao]?|el|la|l[oa]s|que|de|del|en|si|no|se|es|y|o|a|al|con|sin|por|para|m[ií][ao]?s?|muy|m[áa]s|menos|ya|solo|tan|tu|su|otr[ao]|cualquier\p{L}*|algun\p{L}*|siempre|nunca|también|the|an?|not|too|only|always|never|your|in|on|to|for|like|what|when)|\p{L}*(?:ad[ao]|id[ao]|ble|ori[ao]|ent[eo]|ant[eo]|iv[ao]|al|os[ao]|ct[ao]|ed|ing|ous))$|^(?:m[íi]nim[ao]|m[áa]xim[ao]|hasta|desde|usar|larga|corta|d[ée]bil|fuerte|mostrar|ocultar|cambiar|repetir|segur[ao]|sencill[ao]|primaria|maestra|for[áa]nea|secret[ao]|nueva|vieja|igual|distint[ao]|[úu]nic[ao]|fija|propia|buen[ao]|mal[ao]|f[áa]cil|dif[íi]cil|v[áa]lida|inv[áa]lida|text[oa]?|campo|cosa|algo|parte|sola|libre|p[úu]blic[ao]|complet[ao]|requerid[ao]|short|long|weak|strong|wrong|correct|empty|safe|unique|mandatory|simple|null|true|false|string|text)$/iu
/** «Mínimo 8», «hasta 64», «de 12»: cómo tiene que ser, no cuál es. */
const DE_LARGO =
  /(?<![\p{L}])(?:m[íi]n(?:imo)?|m[áa]x(?:imo)?|hasta|desde|menos|m[áa]s|entre|al|de|a|con|usar|largo|letras|caracteres|versi[óo]n|paso|nivel|cap[íi]tulo|a[ñn]o|min|max|length|step|least|most)(?![\p{L}])/iu
/** Las palabras que anuncian que en ese renglón se está dando una cuenta. */
const HABLA_DE_UNA_CUENTA =
  /(?<![\p{L}\p{N}])(?:contrase[ñn]as?|passwords?|pass|claves?|usuarios?|user(?:name)?|logins?|cuentas?|credencial(?:es)?|wi-?fi|ssid|panel|router|servidor|server|hosting|vpn|ftp|ssh|admin|entr(?:a|o|as|ar|é|á|e|en|ás)|sudo|root|acces[oa]s?|sesi[óo]n)(?![\p{L}\p{N}])/iu
/** En medio de una dirección de internet (`…/index.php?title=…`): lo que va en ella lo miran las reglas de siempre. */
const enDireccion = (m: RegExpMatchArray) =>
  /:\/\/\S*$/.test((m.input ?? '').slice(Math.max(0, (m.index ?? 0) - 300), m.index))
/** El dibujo de un ícono: `9v10h14V9M10h4`. */
const DE_UN_DIBUJO = /^[MLHVCSQTAZ\d-]+$/i
const renglonDe = (m: RegExpMatchArray) => {
  const t = m.input ?? ''
  const i = m.index ?? 0
  const desde = Math.max(t.lastIndexOf('\n', i) + 1, i - 200)
  const fin = t.indexOf('\n', i + m[0].length)
  return t.slice(desde, Math.min(fin < 0 ? t.length : fin, i + m[0].length + 200))
}

/** Cómo termina una palabra que nombra una cosa o una acción: «iluminación», «velocidad», «iterar». */
const POR_SU_FORMA =
  /(?:i[óo]n(?:es)?|oide[oa]?s?|punto|edros?|[dt]ad(?:es)?|mientos?|eza|ura|[ae]ncia|ismo)$|^\p{L}{2,7}[aeí]r$/iu
/** Una frase, y no varias palabras elegidas al azar. */
const DE_UNA_FRASE =
  /^(?:que|del?|las?|los|una?|unos|unas|con|sin|por|para|como|cada|son|est[áa]n?|hay|tiene|más|muy|pero|todo|toda|sus?|the|and|for|with|from|this|that|your|is|are)$/i
const DE_UN_ARCHIVO =
  /\.(?:md|css|js|ts|tsx|json|py|cs|cpp|h|html?|png|jpe?g|webp|svg|wav|ogg|mp3|mp4|fbx|glb|gltf|blend|uasset|umap|exe|dll|zip|pdf|ya?ml|txt|com|org|net|io|dev)$/i

const DEL_LENGUAJE =
  /^(?:await|async|return|const|static|public|private|protected|function|typeof|import|export|super)$/

/** `damasco7`, `frutilla-roja-2`: con un solo número, si no es una palabra de la biblioteca (`mapa2`). */
const conUnNumero = (v: string, conocidas: Conocidas) => {
  const palabra = /^(\p{L}+(?:[-.]\p{L}+)*)[-.]?\d$/u.exec(v)?.[1]
  return (
    palabra !== undefined &&
    palabra.length > 3 &&
    // No `SQLite3` ni `FVector2`.
    /^(?:\p{L}?\p{Ll}+|\p{Lu}+)$/u.test(palabra.replace(/[-.]/g, '')) &&
    !DE_UNA_PASADA.test(v) &&
    !CONOCIDO.test(v) &&
    !esEjemplo(v) &&
    palabra.split(/[-.]/).some((p) => !esConocida(p, conocidas))
  )
}
/** `pulpo88`, `Pulpo_88`, `ana.140387`: letras y un número de dos cifras o más; no `nivel_02`, `RTX4090` ni `60fps`. */
const conNumero = (v: string, conocidas: Conocidas) => conUnNumero(v, conocidas) || conVarios(v)
const conVarios = (v: string) =>
  v.length >= 5 &&
  (v.match(/\p{L}/gu)?.length ?? 0) >= 3 &&
  (v.match(/\d/g)?.length ?? 0) >= 2 &&
  !/(?:^|[-_.])0\d|[/\\]|^\p{Lu}{2,4}-?\d+\p{Lu}*$/u.test(v) &&
  !CONOCIDO.test(v) &&
  !CON_SU_ANIO.test(v) &&
  !DE_UN_ARCHIVO.test(v) &&
  !esEjemplo(v) &&
  !esCodigo(v)
const esConocida = (p: string, conocidas: Conocidas) =>
  conocidas.has(p.toLowerCase()) || conocidas.has(p.toLowerCase().replace(/e?s$/, ''))
/** Una palabra, o varias con guiones, que la biblioteca no usa: `medusaverde`, `pulpo-azul`. */
const noEsPalabra = (v: string, conocidas: Conocidas, largo = 5) =>
  v.length >= largo &&
  /^\p{L}+(?:[-.]\p{L}+)*$/u.test(v) &&
  !/^\p{Ll}+\p{Lu}/u.test(v) &&
  !DICE_COMO_ES.test(v) &&
  !POR_SU_FORMA.test(v) &&
  !PALABRAS_DE_CODIGO.test(v) &&
  !DE_UNA_PASADA.test(v) &&
  !DE_UN_ARCHIVO.test(v) &&
  !DEL_LENGUAJE.test(v) &&
  !esEjemplo(v) &&
  !esCodigo(v) &&
  v.split(/[-.]/).some((p) => !esConocida(p, conocidas))
/** `medusa verde luna`: varias palabras sueltas, y no una frase. */
const palabrasSueltas = (v: string, conocidas: Conocidas) => {
  const p = v.trim().split(/\s+/)
  return (
    p.length > 1 &&
    p.length < 9 &&
    p.every((x) => /^\p{L}{3,}$/u.test(x) && !DE_UNA_FRASE.test(x)) &&
    !esEjemplo(v) &&
    p.some((x) => noEsPalabra(x, conocidas))
  )
}
const dudoso = (v: string, conocidas: Conocidas) => conNumero(v, conocidas) || noEsPalabra(v, conocidas)
/** Lo que sigue a lo encontrado: el valor o, si el renglón es solo eso, sus palabras. */
function dudosoDespues(m: RegExpMatchArray, conocidas: Conocidas, hastaEt = false): boolean {
  const r = resto(m)
  const v = valorDe(r, hastaEt)
  if (v && dudoso(v.texto, conocidas)) return !/^\s*\(/.test(r.slice(r.indexOf(v.texto) + v.texto.length))
  const varias = v?.citado ? v.texto : (r.split('\n')[0] ?? '').replace(/[\s.*|]+$/, '')
  return (
    palabrasSueltas(varias, conocidas) ||
    (!!v?.citado && varias.split(' ').some((x) => conNumero(x, conocidas)))
  )
}

const NOMBRES_DE_OTRA_COSA =
  /(?:palabras?|luz|luces|poses?|fotogramas?|cuadros?|im[áa]gen(?:es)?|momentos?|puntos?|ideas?|preguntas?|datos?|temas?|piezas?|acci[óo]n(?:es)?|personajes?|escenas?|decisi[óo]n(?:es)?|render|shadow|base|depth|second|first|en)\s+$/iu
const nombraOtraCosa = (m: RegExpMatchArray) =>
  NOMBRES_DE_OTRA_COSA.test((m.input ?? '').slice(Math.max(0, (m.index ?? 0) - 20), m.index))
/** La cuenta con la que se comprueba el número de una tarjeta. */
function esTarjeta(t: string): boolean {
  const n = [...t.replace(/\D/g, '')].reverse().map(Number)
  if (n.length < 15 || new Set(n).size < 4) return false
  return n.reduce((s, d, i) => s + (i % 2 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : d), 0) % 10 === 0
}
/** «La palabra clave», «luz clave», «fotogramas clave»: ahí no es una contraseña. */
const NO_LA_NOMBRA =
  '(?<!(?:palabras?|luz|luces|poses?|fotogramas?|cuadros?|im[áa]gen(?:es)?|momentos?|puntos?|ideas?|preguntas?|datos?|temas?|piezas?|acci[óo]n(?:es)?|personajes?|escenas?|decisi[óo]n(?:es)?|render|shadow|base|depth|second|first|en)\\s)'
const EN_DUDA = `${NOMBRES_EN_FRASE}|pasword|pass?wd|clabe|cotnrase[ñn]a|wachtwoord|heslo|parola|psswd|passw|pw|pwd|psk|(?<=la\\s)contra(?=\\s+(?:es|era)\\s)|contra(?=\\s+del?\\s+(?:la\\s+)?(?:wi-?fi|router|panel|servidor|cuenta|correo|mail|pc|vpn))|creds`
const DONDE_SE_ABRE =
  'tarjeta|celular|tel[ée]fono|sim|chip|banco|cajero|alarma|puerta|port[óo]n|caja|candado|cerradura|valija|locker|casillero|garaje'

/**
 * Si lo que se dio por clave es una palabra de la biblioteca («clave: velocidad», `token=superficie`). Con «contraseña»
 * no se mira: ahí una palabra común también puede serlo.
 */
export function esPalabraComun(m: RegExpMatchArray, conocidas: Conocidas): boolean {
  const clase = claseDe((m.groups?.nombre ?? '').replace(/\s/g, '_'))
  if (!clase || clase === 'contrasena') return false
  const v = m.groups?.valor ?? valorDe(resto(m))?.texto ?? ''
  // Con mayúscula (`clave: Caballo`) no alcanza con que se conozca.
  return /^\p{L}+$/u.test(v) && (conocidas.has(v) || POR_SU_FORMA.test(v))
}

/**
 * Lo que podría ser una clave y al guardar se deja pasar: al publicar frena, porque sale a internet y no vuelve. Van con
 * `REGLAS_DE_CLAVE`, no en su lugar. Un ejemplo escrito como tal (`<clave>`, `tu-contraseña`) y el código no frenan.
 */
export const REGLAS_EN_DUDA: readonly ReglaDeClave[] = [
  // De solo letras: «La contraseña es caballogris», `contraseña: caballo.azul`.
  {
    re: /(?<![\p{L}\p{N}._-])(?:contrase[ñn]as?|password|passphrase|passcode|passwort|senha)["'`*»]*(?:\s+(?:del?|para|of|for)\s+(?:(?:la|el|los|las|the)\s+)?[\p{L}-]{2,20}){0,2}(?:\s*[:=]|\s+(?:es|era|fue|ser[áa]|is|was))\s*["'`*«“]*(?<valor>[\p{L}\d][^\s"'`»”<>()[\]{}|,;]{4,60})/giu,
    vale: (m) => {
      const v = limpio(m.groups?.valor)
      return (
        v.length >= 5 &&
        !DICE_COMO_ES.test(v) &&
        !PALABRAS_DE_CODIGO.test(v) &&
        !esEjemplo(v) &&
        !/^\p{L}+(?:_\p{L}+)+$/u.test(v) &&
        // El nombre de otra cosa del código (`password: valorIngresado`, `form.password`) y una llamada.
        !/^\p{Ll}+\p{Lu}/u.test(v) &&
        !/^\p{L}+\d$/u.test(v) &&
        !(/^\p{L}+\.\p{L}/u.test(v) && !/^contrase/i.test(m[0])) &&
        !/^\s*[({]/.test(resto(m))
      )
    },
  },
  // De pocos números: «La clave es 4821».
  {
    re: /(?<![\p{L}\p{N}_-])(?:clave|llave|pass|pin)["'`*»]*(?:\s+(?:del?|para)\s+[\p{L} ]{2,30}?)?(?:\s*[:=]|\s+(?:es|era|fue|is))\s*["'`*«]*(?<valor>\d{4,8})(?![\d\p{L}.,:x%-])/giu,
    vale: (m) => !NUMERO_COMUN.test(m.groups?.valor ?? ''),
  },
  // De varias palabras: `clave = "Perro 2024 azul"`.
  {
    re: /(?<![\p{L}\p{N}_-])(?:clave|llave|pass|contrase[ñn]a|password)["'`*»]*(?:\s*[:=]|\s+(?:es|era|fue|is))\s*["'`*«“]+(?<valor>[^"'`»”\n]{6,60})["'`»”]/giu,
    vale: (m) => {
      const palabras = (m.groups?.valor ?? '').trim().split(/\s+/)
      return (
        palabras.length > 1 && palabras.length < 6 && palabras.some((p) => /^\d{4}$/.test(p) || mezclado(p))
      )
    },
  },
  {
    re: /(?<![\p{L}\p{N}_-])(?:clave|llave|contrase[ñn]a|password)(?:\s*[:=]|\s+(?:es|era|fue|is))\s+\p{Lu}?\p{Ll}{3,12} \d{4}(?![\d.,]\d)(?: \p{Ll}{3,12}\b)?/gu,
    vale: (m) => !CON_SU_ANIO.test(m[0].replace(/^.*?[:=]?\s(?=\S+ \d{4})/s, '').replace(' ', '')),
  },
  // Sola en su renglón: `Contraseña: tres tristes tigres 33`, `secret: caballogris`.
  {
    re: /^[ \t>*+-]*(?:contrase[ñn]a|password|passphrase|clave|frase de paso)[*"'`]*\s*[:=][ \t*]*(?<valor>(?:\p{L}{2,20} ){1,6}\d{1,8})[.*]*[ \t]*$/gimu,
    vale: (m) => !DE_LARGO.test(m.groups?.valor ?? '') && !CON_SU_ANIO.test(m.groups?.valor ?? ''),
  },
  {
    re: /^[ \t>*+-]*["'`]?[\p{L}\d_-]{0,40}?(?<nombre>secret[oa]?|token|clave|llave|pass|credencial)[*"'`]*(?:\s+del?\s+(?:(?:la|el)\s+)?[\p{L}-]{2,20})?\s*[:=][ \t*]*["'`]?(?<valor>\p{L}{6,40}|\p{Ll}{4,}\d|\p{Ll}{3,20}(?:-\p{Ll}{3,20}){3,})["'`]?[.*]*[ \t]*$/gimu,
    vale: (m) => {
      const v = m.groups?.valor ?? ''
      return (
        !DICE_COMO_ES.test(v) &&
        !PALABRAS_DE_CODIGO.test(v) &&
        !esEjemplo(v) &&
        !DE_UNA_PASADA.test(v) &&
        !/^\p{L}+\p{Ll}\p{Lu}/u.test(v)
      )
    },
  },
  // `| Clave | medusaverde |`; no los títulos de una tabla.
  {
    re: /^[ \t]*\|[ \t*]*(?<nombre>clave|llave|contrase[ñn]a|password|pass|secreto|secret|token)[ \t*]*\|[ \t*`]*(?<valor>\p{Ll}{8,40})[ \t*`]*\|/gimu,
    vale: (m) =>
      !DICE_COMO_ES.test(m.groups?.valor ?? '') &&
      !PALABRAS_DE_CODIGO.test(m.groups?.valor ?? '') &&
      !/^[^\n]*\n[ \t]*\|[\s|:-]+(?:\n|$)/.test(resto(m)),
  },
  // «pin de la tarjeta 7391»; no el de una placa.
  {
    re: /(?<![\p{L}\p{N}])pin\s+del?\s+(?:(?:la|el|mi)\s+)?(?!placa|gpio|micro|chip|conector)\p{L}{3,20}\s+\d{4,8}(?!\d)/giu,
  },
  { re: /(?<!\S)-p[ =]?["']?(?<valor>[^\s"'<$|]{6,60})/g, vale: (m) => suena(m.groups?.valor ?? '') },
  // `pepe:Perro2024`, `pepe / Perro2024`, sin decir qué es.
  {
    re: /(?<![^\s"'`«“*(|])[\p{L}\d._@+-]{2,60}(?::|\s*\/\s+|\s+\|\s+)(?<valor>[^\s"'`«»“”()<>|/:]{6,40})(?![\p{L}\p{N}/:])/gu,
    vale: (m) => suena(limpio(m.groups?.valor)),
  },
  // Cualquier palabra que suene a contraseña en un renglón que habla de una cuenta.
  {
    re: /(?<![^\s"'`«“*(|:=,])(?<valor>[^\s"'`«»“”()<>|:=,/]{6,40})(?![\p{L}\p{N}/(])/gu,
    vale: (m) => {
      const v = limpio(m.groups?.valor)
      return (
        /\d/.test(v) &&
        !enDireccion(m) &&
        (suena(v) || partida(v)) &&
        !CON_SU_ANIO.test(v) &&
        HABLA_DE_UNA_CUENTA.test(renglonDe(m))
      )
    },
  },
  // Un texto largo hecho al azar, con mayúsculas, minúsculas y números; la huella de un archivo (`sha512-…`) no.
  {
    re: /(?<![\w/+=.%?&~-])(?=[\w+/-]{0,20}\d)(?=[\w+/-]{0,40}[a-z])(?=[\w+/-]{0,40}[A-Z])[A-Za-z\d][\w+/-]{23,200}={0,2}(?![\w/])/g,
    vale: (m) =>
      !/^sha\d+-/.test(m[0]) &&
      !DE_UN_DIBUJO.test(m[0]) &&
      !deMuestra(m[0]) &&
      m[0].split(/[-_/+]/).some((t) => t.length >= 16 && (t.match(/\d+/g)?.length ?? 0) >= 3),
  },
  // Uno más corto, suelto, donde se alternan todo el tiempo: `Qx7Lm2Vt9Rb4Kd8Zp3Ws`.
  {
    re: /(?<![\w/+=.%?&~:-])(?=[A-Za-z\d]*[a-z])(?=[A-Za-z\d]*[A-Z])[A-Za-z\d]{16,23}(?![\w/=-])/g,
    vale: (m) => (m[0].match(/\d+/g)?.length ?? 0) >= 4 && !deMuestra(m[0]) && !DE_UN_DIBUJO.test(m[0]),
  },
  // Con un signo, de letras que no son una palabra o con un número: `clave_wifi=medusaverde`, `"pass":"medusa"`.
  {
    re: /(?<![\p{L}\p{N}_-])(?<nombre>[\p{L}\p{N}_-]{2,60})["'`*\])]*(?:[ \t]*\([^()\n]{1,30}\))?(?<signo>[ \t]*(?::=|=>|->|[=:：|→>])[ \t*]*|[ \t]+[–—-][ \t]+)(?:\r?\n[ \t]*)?/gu,
    vale: (m, conocidas) =>
      claseDe(m.groups?.nombre ?? '') !== null &&
      !/^[^\n]*\n[ \t]*\|[\s|:-]+(?:\n|$)/.test(m.groups?.signo?.includes('|') ? resto(m) : '') &&
      !nombraOtraCosa(m) &&
      // «cookie: chocolate», «session: tarde»: con esos nombres, solo con un número.
      !(/(?:cookie|session)$/i.test(m.groups?.nombre ?? '') && !/^\S*\d/.test(resto(m))) &&
      dudosoDespues(m, conocidas, m.groups?.signo === '='),
  },
  // En una frase: «la clave del router es medusaverde», «Nueva clave: pulpoverde», «la clave sigue siendo pulpo88».
  {
    re: new RegExp(
      `(?<![\\p{L}\\p{N}_-])${NO_LA_NOMBRA}(?:${EN_DUDA})(?:'s)?["'\`*»\\])]*(?:[ \\t,(]+[\\p{L}.'-]{1,20}\\)?){0,6}?,?(?:[ \\t]*(?:→|->|=>|[:=?])|[ \\t]+(?:es|son|era|fue|is|was|siendo|qued[óa](?: en)?)(?=[ \\t]))[ \\t*]*`,
      'giu',
    ),
    vale: dudosoDespues,
  },
  // Con los dos puntos más lejos: «la contraseña es la misma: pulpoverde».
  {
    re: /(?<![\p{L}\p{N}_-])(?:contrase[ñn]a|password|clave|pass)[ \t](?:[\p{L}.'-]{1,20}[ \t]+){0,6}?[\p{L}.'-]{1,20}:[ \t*"'`«]+(?<valor>[^\s"'`«»()<>|]{5,40})[*"'`».]*[ \t]*$/gimu,
    vale: (m, conocidas) => !nombraOtraCosa(m) && dudoso(limpio(m.groups?.valor), conocidas),
  },
  // `machine sitio.com login ana password medusa`, el archivo de claves de la consola.
  {
    re: /\blogin[ \t]+\S{1,60}\s+password[ \t]+(?<valor>[^\s"'`<>|]{4,60})/gi,
    vale: (m) => !esEjemplo(m.groups?.valor ?? '') && !DICE_COMO_ES.test(m.groups?.valor ?? ''),
  },
  // Sin signo, con un número: «pass del panel pulpo88», «clave [Pulpo88]».
  {
    re: new RegExp(
      `(?<![\\p{L}\\p{N}_-])${NO_LA_NOMBRA}(?:${EN_DUDA})(?:'s)?["'\`*»)]*(?:[ \\t,(]+[\\p{L}.'-]{1,20}\\)?){0,7}?[ \\t,;:([*"'\`«–—-]+(?<valor>(?=[^\\s"'\`»”]{0,40}\\d)[^\\s"'\`«»“”()\\[\\]<>|]{5,60})`,
      'giu',
    ),
    vale: (m, conocidas) => conNumero(limpio(m.groups?.valor), conocidas),
  },
  // Pegada a su nombre: «contraseña medusaverde», «clave wifi medusaverde», «keyPassword 'medusa'».
  {
    re: new RegExp(
      `(?<![\\p{L}\\p{N}_-])${NO_LA_NOMBRA}(?:contrase[ñn]a|(?:key|store)?password|passphrase|pw|clave|requirepass|[\\w]{1,20}_password|wpa_passphrase[ \\t]+\\S{1,40})(?:[ \\t]+(?:del?[ \\t]+)?(?:wi-?fi|fiscal|router|panel|servidor|bancaria))?["'\`*»]*[ \\t]+["'\`*«]*(?<valor>\\p{L}{5,40})(?=["'\`»*]|[.,;)]?[ \\t]*$)`,
      'gimu',
    ),
    vale: (m, conocidas) => {
      const citada = /["'`]\p{L}+$/u.test(m[0])
      return noEsPalabra(m.groups?.valor ?? '', citada ? new Set() : conocidas, citada ? 5 : 6)
    },
  },
  // Al revés: «medusaverde es la contraseña», «usa medusaverde como contraseña».
  {
    re: /(?<![\p{L}\p{N}._/-])(?<valor>\p{L}{8,40})["'`»”*]*[ \t]+(?:como|es|era|de)[ \t]+(?:(?:la|mi|tu|su)[ \t]+)?(?:contrase[ñn]a|password|clave|passphrase)(?![\p{L}\p{N}])/giu,
    vale: (m, conocidas) => noEsPalabra(m.groups?.valor ?? '', conocidas),
  },
  // El usuario y su clave: «credenciales: ana medusaverde», «usuario/clave: ana/medusaverde», «u: ana p: Pulpo88», `root:medusa`.
  {
    re: /(?<![\p{L}\p{N}_-])(?:credenciales|creds|(?:usuario|user|login)\s*(?:y|and|\/|\+)\s*(?:contrase[ñn]a|password|clave|pass))[*"'`]*(?:[ \t]*[:=]|[ \t]+(?:son|es))?[ \t*"'`]+[\p{L}\p{N}@._-]{2,40}["'`]?(?:[ \t]*[/|,:][ \t]*|[ \t]+(?:y[ \t]+)?)["'`]?(?<valor>[^\s"'`«»()<>|/:,]{5,40})/giu,
    vale: (m, conocidas) => dudoso(limpio(m.groups?.valor), conocidas),
  },
  {
    re: /(?<![\p{L}\p{N}_./-])(?:u|user|usuario)[:=][ \t]*\S{2,40}[ \t,;]+(?:p|pw|pass)[:=][ \t]*(?<valor>[^\s"'`<>|]{5,40})/giu,
    vale: (m, conocidas) => dudoso(limpio(m.groups?.valor), conocidas),
  },
  {
    re: /(?<![\p{L}\p{N}_./-])(?:root|admin|administrador)(?::|[ \t]?\/[ \t]?)(?<valor>[\p{L}\d][^\s"'`<>|/:]{4,40})(?![\p{L}\p{N}/])/gu,
    vale: (m, conocidas) => dudoso(limpio(m.groups?.valor), conocidas),
  },
  // `ana/Pulpo88`: con una sola barra, no la ruta de una carpeta.
  {
    re: /(?<![^\s"'`«“*(])\p{Ll}{2,20}\/(?<valor>[^\s"'`«»“”()<>|/:.]{6,40})(?![\p{L}\p{N}/])/gu,
    vale: (m, conocidas) =>
      suena(limpio(m.groups?.valor)) ||
      (/^\p{Lu}/u.test(m.groups?.valor ?? '') && conNumero(limpio(m.groups?.valor), conocidas)),
  },
  // «desbloquea con Pulpo88», «el zip se abre con pulpo88».
  {
    re: /(?<![\p{L}\p{N}])(?:abren?|desbloque\p{L}{1,3}|descomprim\p{L}{1,3}|descifr\p{L}{1,3}|unlock)[ \t]+(?:con|with|usando)[ \t]+["'`*«]*(?<valor>[^\s"'`«»()<>|]{5,40})/giu,
    vale: (m, conocidas) => {
      const v = limpio(m.groups?.valor)
      return conNumero(v, conocidas) || noEsPalabra(v, conocidas, 8)
    },
  },
  // `--passphrase "medusa verde"`.
  {
    re: /(?<![\w-])--?(?:password|passphrase|pass)[ \t]+["'](?<valor>[^"'\n]{5,60})["']/gi,
    vale: (m, conocidas) =>
      dudoso(m.groups?.valor ?? '', conocidas) || palabrasSueltas(m.groups?.valor ?? '', conocidas),
  },
  // En una tabla, bajo su columna: `| panel | ana | medusaverde |`.
  {
    re: /^[ \t]*\|[^\n]{3,2000}$/gm,
    vale: (m, conocidas) =>
      claveEnLaTabla(m, (_, celda) => {
        const v = valorDe(celda)
        return v && (v.texto === celda.replace(/^[*"'`]+|[*"'`.]+$/g, '') || v.citado)
          ? dudoso(v.texto, conocidas)
          : palabrasSueltas(celda, conocidas)
      }),
  },
  // Sola en el renglón de abajo de su nombre: un título, un bloque de código.
  {
    re: new RegExp(
      `^[^\\p{L}\\p{N}\\n]*(?:${EN_DUDA})[^\\p{L}\\p{N}\\n]*\\n\\s*(?:\`\`\`\\w*\\n\\s*)?[*"'\`>-]*[ \\t]*(?<valor>[^\\s"'\`<>|]{5,40})[*"'\`.]*[ \\t]*$`,
      'gimu',
    ),
    vale: (m, conocidas) => dudoso(limpio(m.groups?.valor), conocidas),
  },
  // Un renglón que habla de una contraseña y tiene algo como `damasco7`, en cualquier lugar: `if (texto === "damasco7") // la contraseña`.
  {
    re: /(?<![\p{L}\p{N}._/@#$-])(?<valor>[\p{L}\d][^\s"'`«»“”()<>|:=,/]{4,40})(?![\p{L}\p{N}/(])/gu,
    vale: (m, conocidas) =>
      /\d/.test(m.groups?.valor ?? '') &&
      conNumero(limpio(m.groups?.valor), conocidas) &&
      !enDireccion(m) &&
      /(?<![\p{L}\p{N}])(?:cont?r?ase(?:[ñn]|ni|nh)as?|password|passwd|passphrase)(?![\p{L}\p{N}])/iu.test(
        renglonDe(m),
      ),
  },
  // La del wifi, aunque sea de palabras comunes: «Clave wifi: lobo gris», «wifi: MiCasa / solyluna».
  {
    re: /(?<![\p{L}\p{N}])(?:clave|pass|contrase[ñn]a|password)[ \t]+(?:del?[ \t]+)?(?:(?:la|el)[ \t]+)?wi-?fi[ \t]*[:=]?[ \t]*["'`«]*(?<valor>\p{L}{3,20}(?:[ -]\p{L}{1,20}){0,4})[»"'`.]*[ \t]*$/gimu,
    vale: (m) => !(m.groups?.valor ?? '').split(/[ -]/).some((p) => p.length > 3 && DICE_COMO_ES.test(p)),
  },
  {
    re: /(?<![\p{L}\p{N}])(?:wi-?fi|ssid)["'`*]*[ \t]*[:=][ \t]*[^\s/|,;:]{2,40}[ \t]*[/|,;][ \t]*(?<valor>[^\s"'`«»()<>|/]{5,40})[ \t.]*$/gimu,
    vale: (m, conocidas) => dudoso(limpio(m.groups?.valor), conocidas),
  },
  {
    re: /(?:🔑|🔐|🗝)\uFE0F?[ \t:=-]*(?<valor>[^\s"'`«»()<>|]{5,60})/gu,
    vale: (m, conocidas) => dudoso(limpio(m.groups?.valor), conocidas),
  },
  // «Le puse damasco7 de contraseña», «damasco7 es la clave», «usá damasco7 para entrar».
  {
    re: /(?<![^\s"'`«“*(])(?<valor>[\p{L}\d][^\s"'`«»“”*()<>|/]{4,40})["'`»”*]*[ \t]+(?:(?:como|es|era|de)[ \t]+(?:(?:la|mi|tu|su)[ \t]+)?(?:contrase[ñn]a|password|clave|pass)|para[ \t]+(?:entrar|abrir|desbloquear))(?![\p{L}\p{N}])/giu,
    vale: (m, conocidas) => /\d/.test(m.groups?.valor ?? '') && conNumero(limpio(m.groups?.valor), conocidas),
  },
  // En una llamada con el usuario y la clave, y en la consola.
  {
    re: /(?:auth|login|sign_?in|authenticate|connect|credentials?|logon|conectar|entrar|begin|fill|type)\w{0,20}\]?(?:::\w+)?["']?\s*[=:]?\s*[([]\s*(?:["'][^"'\n]{1,80}["']\s*,\s*){1,3}["'](?<valor>[^"'\s]{5,60})["']/gi,
    vale: (m, conocidas) => conNumero(m.groups?.valor ?? '', conocidas),
  },
  {
    re: /(?:\b(?:7za?|rar|unrar)\b[^\n|]{0,200}?[ \t]-p|\b(?:un)?zip\b[^\n|]{0,200}?[ \t]-P[ \t]?|\bopenssl\b[^\n|]{0,300}?[ \t]-k[ \t]+|\bsigntool\b[^\n|]{0,300}?[ \t]\/p[ \t]+|\bnet[ \t]+user[ \t]+[^\s/]{1,60}[ \t]+|\bnet[ \t]+use\b[^\n|]{0,60}?\\\\\S{1,100}[ \t]+|\bhtpasswd[ \t]+-\w*b\w*[ \t]+\S{1,100}[ \t]+\S{1,60}[ \t]+|\+login[ \t]+\S{1,60}[ \t]+)["']?(?<valor>[^\s"'<$|+/]{5,60})/g,
    vale: (m, conocidas) => dudoso(m.groups?.valor ?? '', conocidas),
  },
  { re: /\badb[ \t]+pair[ \t]+\S{1,60}[ \t]+\d{6}(?!\d)/g },
  { re: /(?<![\p{L}\p{N}])(?:CVV|CVC|PUK)[ \t:=*]+(?:es[ \t]+)?(?:\d{3,4}|\d{8})(?!\d)/giu },
  // Suelta y hecha al azar: con mayúsculas, minúsculas, números y signos, o una tira de 32.
  {
    re: /(?<![^\s"'`«“*])(?=[^\s]*\p{Lu})(?=[^\s]*\p{Ll})(?=[^\s]*\d)[\p{L}\d#!%&?@^$*+-]{10,64}(?![^\s"'`»”*.,])/gu,
    vale: (m) =>
      (m[0].match(/[#!%&?@^$*]/g)?.length ?? 0) >= 2 &&
      (m[0].match(/\d/g)?.length ?? 0) >= 2 &&
      !deMuestra(m[0]),
  },
  {
    re: /(?<![\w/=.%?&~#-])(?=[a-z]*\d)(?=\d*[a-z])[a-z\d]{32}(?![\w/=.-])/g,
    vale: (m) =>
      (m[0].match(/\d+/g)?.length ?? 0) >= 5 &&
      !/(?:md5|sha|guid|uuid|hash|huella|commit|checksum|sum|\bid)["'`)]*[ \t]*[:=]?[ \t"'`]*$/i.test(
        (m.input ?? '').slice(Math.max(0, (m.index ?? 0) - 30), m.index),
      ),
  },
  // `ana/trompeta4`, «Login ana - trompeta4», «ana@… / trompeta4», «entrá con ana y trompeta4», «protegido con trompeta4».
  {
    re: /(?<![^\s"'`«“*(])(?:[\p{Ll}\d_.@-]{2,60}(?:\/|[ \t]+[/:][ \t]+)|(?:login|cuenta|usuario|user|wi-?fi|ssid)[ \t:]+\S{2,40}[ \t]+(?:-|–|→|y)[ \t]+|entr\p{L}{1,3}[ \t]+con[ \t]+\S{2,40}[ \t]+y[ \t]+|(?:protegid[oa]|cifrad[oa]|cerrad[oa])[ \t]+con[ \t]+)(?<valor>[^\s"'`«»“”()<>|/:]{5,40})(?![\p{L}\p{N}/:])/giu,
    vale: (m, conocidas) => !enDireccion(m) && conNumero(limpio(m.groups?.valor), conocidas),
  },
  // En la consola y en el código, sin decir qué es: `rar a -hp…`, `/p:…`, `-a ana:…`, `<<< …`, `/login …`, `send_keys("…")`.
  {
    re: /(?:(?<!\S)(?:-{1,2}|\/)(?:hp|upw|opw|p|pw|pass|password)[ \t:=]?|(?<!\S)-a[ \t]+[\w.-]{1,40}:|<<<[ \t]*|(?<!\S)\/(?:login|register)[ \t]+|\b(?:unlock|vncpasswd)[ \t]+|\becho[ \t]+(?=\S+[ \t]*>[^\n]*(?:clave|pass|secret))|\/user:\S{1,40}[ \t]+\(?|\.(?:autenticar|send_keys|write|type)\([^()\n]{0,60}?)["']?(?<valor>[^\s"'`<>|()/,]{5,60})/giu,
    vale: (m, conocidas) => conNumero(m.groups?.valor ?? '', conocidas),
  },
  // `#define WIFI_PASS "violinrojo"`, `char PASS[] = "violin7"`.
  {
    re: /(?<![\p{L}\p{N}_-])(?<nombre>[\p{L}\p{N}_-]{3,60})(?:\[\d*\])?[ \t]*=?[ \t]*["'](?<valor>[^\s"']{5,60})["']/gu,
    vale: (m, conocidas) =>
      claseDe(m.groups?.nombre ?? '') !== null &&
      !nombraOtraCosa(m) &&
      dudoso(m.groups?.valor ?? '', conocidas),
  },
  {
    re: /(?:pregunta|respuesta)[ \t][^\n]{0,40}?(?:secreta|seguridad)[^\n]{0,60}?(?:[ \t]es|[?:])[ \t]+\p{Lu}\p{L}{3,20}[ \t.]*$/gmu,
  },
  // `kX9-fQ2-pL7-wZ4`: de a pedazos, cada uno con letras y números.
  {
    re: /(?<![\w/.-])[A-Za-z\d]{3,6}(?:-[A-Za-z\d]{3,6}){2,7}(?![\w/.-])/g,
    vale: (m) =>
      /[a-z]/.test(m[0]) && /[A-Z]/.test(m[0]) && m[0].split('-').every(conLetraYNumero) && !deMuestra(m[0]),
  },
  // La llave que va en una dirección: `?key=9f8a7b6c5d4e`.
  {
    re: /[?&](?:key|apikey|token|auth|pass|clave)=(?<valor>[\w-]{6,200})/gi,
    vale: (m, conocidas) => alAzar(m.groups?.valor ?? '') || conNumero(m.groups?.valor ?? '', conocidas),
  },
  // De números: «pin tarjeta 7391», «PIN: 88 32», «combinación de la caja 32-14-08», «clave de la alarma 8832».
  {
    re: new RegExp(
      `(?<![\\p{L}\\p{N}])(?:pin|clave|c[óo]digo|combinaci[óo]n)[ \\t:]+(?:del?[ \\t]+)?(?:(?:la|el|mi)[ \\t]+)?(?:${DONDE_SE_ABRE})(?:[ \\t]+\\p{L}{1,15}){0,2}?[ \\t]*[:=]?[ \\t*]*(?:\\d{4,8}|\\d{1,2}(?:[- ]\\d{1,2}){2,3})(?![\\p{L}\\d.])`,
      'giu',
    ),
  },
  {
    re: new RegExp(
      `(?<![\\p{L}\\p{N}])pin(?:[ \\t]*[:=][ \\t]*|[ \\t]+(?:es[ \\t]+)?)(?:\\d{2}[- ]\\d{2}(?![\\d.])|\\d{4,8}[ \\t]+(?:del?|para)[ \\t]+(?:(?:la|el|mi)[ \\t]+)?(?:${DONDE_SE_ABRE}))`,
      'giu',
    ),
  },
  {
    re: /^\s*\|[^\n]*(?<![\p{L}\p{N}])PIN(?![\p{L}\p{N}])[^\n]*\|\s*\n[ \t]*\|[\s|:-]+\n(?:[^\n]*\n){0,40}?[^\n]*\|[ \t]*\d{4,8}[ \t]*\|/gmu,
  },
  // Las palabras con las que se recupera una cuenta: doce o más sueltas, sin ninguna de las que arman una frase.
  {
    re: /(?<![\p{L}\p{N}])(?:\p{Ll}{3,8} ){11}\p{Ll}{3,8}(?![\p{L}\p{N}])/gu,
    vale: (m) => !m[0].split(' ').some((p) => DE_UNA_FRASE.test(p) || DICE_COMO_ES.test(p)),
  },
  // `https://9f8e7d6c…@github.com`, sin usuario.
  { re: /:\/\/(?=[\w-]*\d)[\w-]{20,200}@[\w-]+\./g, vale: (m) => !deMuestra(m[0]) },
  // Una llave al azar con un nombre que solo dice `key`, y la que va en una dirección.
  {
    re: /(?:(?<![\p{L}\p{N}_-])|(?<=[?&]))(?:key|salt|x-[\w-]{1,30}(?:key|token))["']?[ \t]*[:=][ \t]*["'`]?(?<valor>[\w-]{16,200})/giu,
    vale: (m) =>
      alAzar(m.groups?.valor ?? '') && /\d\D+\d\D+\d/.test(m.groups?.valor ?? '') && !deMuestra(m[0]),
  },
  {
    re: /\bBearer[ \t]+(?<valor>\p{L}{8,60})(?![\p{L}\p{N}])/gu,
    vale: (m, conocidas) => noEsPalabra(m.groups?.valor ?? '', conocidas),
  },
  {
    re: /(?:2FA|authenticator|autenticador|dos pasos)[^\n]{0,20}?[ \t](?=[A-Z2-7]*[2-7])[A-Z2-7]{16,64}(?![\p{L}\p{N}])/giu,
  },
  // La licencia de un programa, de a cuatro: `4F2A-99B1-C3D7-E8F0`.
  {
    re: /(?<![\w-])[A-Z\d]{4}(?:-[A-Z\d]{4}){3,7}(?![\w-])/g,
    vale: (m) => /\d/.test(m[0]) && /[A-Z]/.test(m[0]) && !/X{4}|(.)\1{3}|1234/.test(m[0]),
  },
  // Una tarjeta, con su número de control o con su nombre, y una cuenta de banco.
  {
    re: /(?<![\p{L}\p{N}])(?:tarjeta|visa|mastercard)[^\n\d]{0,20}\d{4}([ -]?)\d{4}\1\d{4}\1\d{3,4}(?![\d.-])/giu,
  },
  { re: /(?<![\d.-])[3-6]\d{3}([ -]?)\d{4}\1\d{4}\1\d{3,4}(?![\d.-])/g, vale: (m) => esTarjeta(m[0]) },
  { re: /(?<![\p{L}\p{N}])(?:CBU|CVU|CLABE|IBAN)[ \t:=*]+(?:[A-Z]{2})?\d[\d ]{15,30}/giu },
  // En el código: `jwt.sign(x, 'medusaverde')`, `.auth('ana', 'medusa')`.
  {
    re: /(?:\.auth|\.sign|\.verify|\blogin|\blogon|\bsign_?in)\s*\([^()\n"']{0,80}(?:["'][^"'\n]{1,60}["'])?\s*,\s*["'](?<valor>[^"'\s]{5,60})["']/gi,
    vale: (m, conocidas) => dudoso(m.groups?.valor ?? '', conocidas),
  },
  // La huella de una contraseña, que se puede probar hasta dar con ella.
  { re: /\$(?:2[abxy]?|5|6|apr1|argon2id?)\$[\w./=,$-]{20,}/g },
]
