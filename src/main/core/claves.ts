// Reconocer una clave escrita en un texto (E-83, E-87, D-443): por su forma («ghp_…»), o porque algo dice que lo es
// («La clave es …», `DB_PASSWORD=…`, `--password …`). Lo segundo se decide mirando el nombre y el valor por separado: el
// código común (`password: z.string()`, `token = leerToken()`) y los ejemplos (`<clave>`, `tu-contraseña`) no son claves.
// Límite aceptado: una contraseña de solo letras dentro de una frase («La contraseña es caballogris») no se distingue de
// «La contraseña es obligatoria», y entra. Sola en su renglón (`password: caballogris`) no entra.

export interface ReglaDeClave {
  re: RegExp
  /** Si lo encontrado es de verdad una clave; sin él, siempre. */
  vale?: (m: RegExpMatchArray) => boolean
}

// ---------- Los valores ----------

/** Lo que nombra a la clave y no la dice: `tu-contraseña`, `<token>`, `newPassword`, `changeme`. */
const DE_EJEMPLO = /ejemplo|example|change[-_]?me|placeholder|x{3,}|\*{3,}|\.{3}|…/i
const EMPIEZA_DE_EJEMPLO = /^(?:tus?|mis?|your|my|una?|the|el|la|lo)[-_ ]/i
const NOMBRA_LA_CLAVE =
  /contrase|passw|passphrase|passcode|^pwd|^pass$|clave|secret|token|api[-_]?key|credenc|credential/i
/** Lo que se escribe donde va un tipo, un estado o un texto de relleno. */
const PALABRAS_DE_CODIGO =
  /^(?:string|str|text|texto|varchar|char|boolean|number|required|optional|hidden|visible|undefined|nullable|valor|value|input|hash\w*|encrypt\w*|cifrad[ao]|encriptad[ao]|opcional|requerid[ao]|buffer|bcrypt|siempre|ningun[ao]|nuev[ao]|usuario|admin|postgres|obligatori[ao]|incorrect[ao]|invalid[ao]?|vac[ií][ao])$/i
/** Con números y letras, y no es una clave: una medida, una versión, un código del proyecto, un algoritmo, una tecla. */
const CONOCIDO =
  /^(?:[a-z]{1,4}-\d+[a-z]?|v?\d+(?:\.\d+)+[\w.-]*|\d+x\d+(?:x\d+)?|\d+[a-z%]{1,4}|(?:sha|md|aes|rsa|base|utf|bcrypt|argon|scrypt|pbkdf|hs|rs|es|oauth|http|ipv|mp|h|f|win|ue|web|p)-?\d+[a-z]*(?:-\w+)?|direct[23]d\d*|directx\d*|(?:ctrl|alt|shift|cmd|win|mayús|control|tab)\+.*|hkey_.*|\d{4}-\d\d(?:-\d\d.*)?)$/iu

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
/** `proyecto1`, `Forward2`, `WebGL2`: un nombre con su número. */
const PALABRA_NUMERADA = /^\p{L}+\d$/u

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

/** `Perro2024`: con mayúsculas, minúsculas y varios números, aunque sea corta. */
const deMemoria = (v: string) =>
  mezclado(v) && /\p{Lu}/u.test(v) && /\p{Ll}/u.test(v) && (v.match(/\d/g)?.length ?? 0) > 1

// ---------- Los nombres ----------

const sinPuntas = (t: string) => t.replace(/^[-_]+|[-_]+$/g, '')
/** `password`, `DB_PASSWORD`, `dbPassword`, `contraseña`. */
const DE_CONTRASENA =
  /(?:password|passwd|passphrase|passcode|contrase(?:ñ|n)as?)\d?$|(?:^|[-_])(?:pwd|pswd|psw)$|[a-z]Pwd$/i
/** `pass` solo, o de alguien: `next_pass` y `renderPass` son de un motor gráfico. */
const DE_PASS = /^(?:(?:user|db|admin|root|smtp|ftp|ssh|mysql|mail|my|login)[-_]?)?pass$/i
const DE_CLAVE = /(?:^|[-_])(?:claves?|llaves?|credencial(?:es)?|credentials?)$/i
/** `clave_wifi`, `claveMaestra`, `passwordWifi`; no `password_hash` ni `claveId`, que dicen otra cosa de ella. */
const CLAVE_DE_ALGO =
  /^(?:clave|llave|contrase[ñn]a|password)(?![-_]?(?:[Hh]ash|[Ii]d|[Ll]en|[Ll]argo|[Mm][ai][xn]|[Ff]ield|[Tt]ype|[Tt]ipo|[Ii]nput|[Pp]olicy|[Rr]eset|[Pp]rim|[Pp]úb|[Pp]ub|[Ff]or))(?:[-_]\p{L}+|\p{Lu}\p{Ll}+)+$/u
const DE_SECRETO =
  /(?:secret|secreto|token|api[-_]?key|(?:access|account|secret|private|auth|encryption|signing|master|license|session|subscription)[-_]?key)$/i

type Clase = 'contrasena' | 'pass' | 'clave' | 'secreto'
function claseDe(nombre: string): Clase | null {
  const n = sinPuntas(nombre)
  if (DE_CONTRASENA.test(n)) return 'contrasena'
  if (DE_PASS.test(n)) return 'pass'
  if (DE_CLAVE.test(n) || CLAVE_DE_ALGO.test(n)) return 'clave'
  return DE_SECRETO.test(n) ? 'secreto' : null
}

interface Valor {
  texto: string
  /** Entre comillas: es un texto, no el nombre de otra cosa del código. */
  citado: boolean
}

/** El valor que empieza ahí: entre comillas, entero; suelto, hasta el espacio y sin la puntuación que lo sigue. */
function valorDe(crudo: string, hastaEt = false): Valor | null {
  // En un bloque de código, el renglón de abajo.
  const resto = crudo.replace(/^\s*```\w*\n\s*/, '')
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
      palabras.some((p) => /^\d{4,}$/.test(p) || mezclado(p))
    )
  }
  if (esEjemplo(t) || (!v.citado && esCodigo(t)) || /^[\w.$]+\(.*\)$/.test(t)) return false
  if (clase === 'secreto') return alAzar(t) || deMemoria(t)
  // De solo números, una clave de seis o más; no un millón ni una fecha.
  if (clase === 'clave' && signo !== 'nada' && /^\d{6,}$/.test(t))
    return !/0{4}$/.test(t) && !/^(?:19|20)\d\d(?:0\d|1[0-2])[0-3]\d$/.test(t)
  if (signo === 'nada' || clase === 'clave') return mezclado(t)
  if (CONOCIDO.test(t) || PALABRAS_DE_CODIGO.test(t)) return false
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

const NOMBRES_EN_FRASE =
  'contrase[ñn]as?|password|passwd|passphrase|passcode|pass|clave|llave|token|secreto|secret|api[ -]?key|credenciales'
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
function claveEnLaTabla(m: RegExpMatchArray): boolean {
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
    const v = clase && valorDe(c)
    return !!clase && !!v && esClave(clase, v, 'suelto')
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
    re: /(?<![\p{L}\p{N}_-])(?<nombre>[\p{L}\p{N}_-]{3,60})["'`*\])]*(?<signo>[ \t]*(?::=|=>|->|[=:|→>])[ \t*]*)(?:\r?\n[ \t]*)?/gu,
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
      `(?<![\\p{L}\\p{N}])(?<nombre>${NOMBRES_EN_FRASE})["'\`*»]*(?:\\s+[\\p{L}\\p{N}.'-]{1,20}){0,6}?(?:\\s*:|\\s*=|\\s+(?:es|son|fue|era|será|sea|is|was|qued[óa] en|qued[óa]|pas[óa] a ser|cambi[óo] a)(?:\\s*:|(?=\\s)))[\\s*]*`,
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
  { re: /^[ \t]*\|[^\n]{3,2000}$/gm, vale: claveEnLaTabla },
  // Al lado: «entra con la contraseña Perro2024», «cambié la clave por `Tr0mp0`».
  {
    re: /(?<![\p{L}\p{N}])(?<nombre>contrase[ñn]a|password|passphrase|passcode|clave|llave|token|credenciales)["'`*]*(?:\s+(?:nueva|vieja|actual|temporal|anterior))?\s+(?:(?:por|a|como|con|de|to|with|as)\s+)?/giu,
    vale: (m) => {
      const clase = claseDe(m.groups?.nombre ?? '')
      const v = clase && valorDe(resto(m))
      return !!clase && !!v && esClave(clase, v, 'nada')
    },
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
  // Al revés: «usa Perro2024 como contraseña», «Perro2024 es la clave».
  {
    re: /(?<![^\s"'`«“*(])(?<valor>[^\s"'`«»“”*()]{6,60})["'`»”*)]*\s+(?:como|es|era|fue|de|is|as|was)\s+(?:(?:la|el|mi|su|tu|una|the|my|a)\s+)?(?:nueva\s+)?(?:contrase[ñn]a|password|clave|passphrase)(?![\p{L}\p{N}])/giu,
    vale: (m) => {
      const texto = m.groups?.valor ?? ''
      return !esEjemplo(texto) && !esCodigo(texto) && mezclado(texto)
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
  {
    // `docker login -u pepe -p …`.
    // `redis-cli -a …`.
    re: /\b(?:login\b[^\n|]{0,300}?\s-p|redis-cli\b[^\n|]{0,300}?\s-a)[ =]?["']?(?<valor>[^\s"'<$`-][^\s"'<$`]{4,})/g,
    vale: (m) => !esEjemplo(m.groups?.valor ?? ''),
  },
  {
    re: /(?<![\p{L}\p{N}])PIN["'`*]*(?:\s+(?:de|del|para|the|for|la|el)(?:\s+[\p{L}\p{N}]+){1,4}?)?\s*(?:[:=]|\s(?:es|is|fue|era))?[\s:*"'`«]*\d{4,8}(?!\d)/giu,
    // «pin 2040» de una placa va en minúsculas y sin decir que es: ese no.
    vale: (m) => /^PIN/.test(m[0]) || /[:=]|\s(?:es|is|fue|era)\s/i.test(m[0]),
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
