// Las claves que no entran en la Biblioteca y el código que sí (E-87, D-443; `src/main/core/claves.ts`).
import { describe, expect, it } from 'vitest'
import { loPrivado, reglasPrivadas } from '../src/main/core/biblioteca-guardar'
import { tardaMenosDe } from './preparar/velocidad'

const reglas = reglasPrivadas({ proyectos: [] }, '')
const clases = (t: string) => loPrivado(t, reglas).map((x) => x.que)
/** Letras y números al azar, partidos acá para que ningún repaso de este repo los tome por una clave de verdad. */
const az = (n: number) => 'a1B2c3D4e5F6g7H8i9J0'.repeat(6).slice(0, n)
const hex = (n: number) => '0a1b2c3d4e5f6789'.repeat(6).slice(0, n)
const b64 = (t: string) => Buffer.from(t).toString('base64')

const CLAVES = [
  // Las de E-83.
  'La clave es Tr0mp0Az8l',
  'clave: Tr0mp0Az8l',
  'pass=trompo99x',
  'psql --password trompoazul',
  `Authorization: Basic ${b64('pepe:secreto')}`,
  'El PIN es 4821',
  'password = "trompoazul"',
  'Entra con password=caballo.',
  'La contraseña es Perro2024.',
  'Authorization: Bearer abc123def456ghi789',
  'https://pepe:secreto1@sitio.com/x',
  // Dichas de otra manera.
  'La contraseña del servidor es Perro2024',
  'La clave de acceso es: **Tr0mp0Az8l**',
  'La contraseña que puse fue «Perro#24»',
  'Entra con la contraseña Perro2024 y listo',
  'Usa la clave `Tr0mp0Az8l`',
  'usuario: pepe, contraseña: Perro2024',
  'usuario/clave: pepe/Perro2024',
  'Credenciales: pepe / x, contrasena: Perro2024',
  '**Clave:** Tr0mp0Az8l',
  '**Contraseña**: `Perro2024`',
  '- Contraseña → Perro2024',
  '| Contraseña | Perro2024 |',
  'The password is Hunter2024',
  'La clave es\nTr0mp0Az8l',
  'contraseña: 48213',
  'PIN: 4821',
  'el PIN de la puerta es 4821',
  // En la configuración y en el código.
  'DB_PASSWORD=trompoazul',
  'MYSQL_ROOT_PASSWORD: Perro2024',
  'const dbPassword = "Perro2024"',
  '{ "password": "Perro2024" }',
  "{ user: 'pepe', password: 'caballogris' }",
  '<password>Perro2024</password>',
  'password=trompo123',
  // Lo que encontró el evaluador en la primera vuelta.
  'Cambié la contraseña por Perro2024',
  'Usa Perro2024 como contraseña',
  '«Perro2024» es la clave',
  '| Usuario | Contraseña |\n|---|---|\n| ana | - |\n| pepe | Perro2024 |',
  '| Servicio | Clave de acceso |\n|:--|--:|\n| web | `Tr0mp0Az8l` |',
  'docker login -u pepe -p Perro2024',
  'secret: Perro2024',
  'token=Perro2024',
  'clave: 482133',
  'La clave de acceso es 48213377',
  'password = "Perro 2024 azul"',
  'usuario: pepe\npassword: caballogris\n',
  // Y en la segunda.
  'La contraseña ahora pasó a ser Perro2024',
  'La contraseña quedó en Perro2024',
  'Usuario y contraseña: pepe / Perro2024',
  'La contraseña es «Perro 2024 azul»',
  '$password = "Perro2024"',
  "define('DB_PASSWORD', 'Perro2024')",
  'clave_wifi: Perro2024',
  'claveMaestra = "Perro2024"',
  "storePassword 'Perro2024'",
  'redis-cli -a Perro2024',
  'Contraseña:\n```\nPerro2024\n```',
  'user=pepe&password=Perro2024&x=1',
  `API_KEY=${az(24)}`,
  `"client_secret": "${az(24)}"`,
  `aws_secret_access_key = ${az(20)}/${az(19)}`,
  `AccountKey=${az(86)}==`,
  `const token = '${hex(32)}'`,
  `https://sitio.com/x?api_key=${hex(20)}`,
  `X-Api-Key: ${hex(32)}`,
  // En la consola.
  'login --password=Perro2024',
  `gh --token ${az(24)}`,
  'curl -u pepe:trompoazul https://sitio.com',
  "sshpass -p 'trompoazul' ssh pepe@servidor",
  'mysql -u root -ptrompoazul',
  'postgres://app:Perro2024@db:5432/x',
  'redis://:trompoazul@cache:6379',
  // Las de un servicio.
  `ghp_${az(36)}`,
  `ghs_${az(36)}`,
  `github_pat_${az(70)}`,
  `sk-proj-${az(40)}`,
  `sk-ant-${az(40)}`,
  `AKIA${'A1B2'.repeat(4)}`,
  `AIza${az(35)}`,
  `hf_${az(34)}`,
  `gsk_${az(52)}`,
  `sk_live_${az(24)}`,
  `whsec_${az(32)}`,
  `SG.${az(22)}.${az(43)}`,
  `xoxb-${az(24)}`,
  `https://hooks.slack.com/services/T${az(8)}/B${az(8)}/${az(24)}`,
  `https://discord.com/api/webhooks/1234567890123/${az(60)}`,
  `1234567890:AA${az(33)}`,
  `eyJ${az(20)}.eyJ${az(20)}.${az(30)}`,
  `-----BEGIN OPENSSH PRIVATE KEY-----\n${az(60)}`,
  `-----BEGIN ENCRYPTED PRIVATE KEY-----\n${az(60)}`,
]

const INOCENTES = [
  'password: z.string().min(8), password = form.password.value',
  'https://usuario:clave@ejemplo.com, https://user:pass@host y https://usuario:contraseña@sitio.com',
  'postgres://postgres:postgres@localhost:5432/app',
  'password: string, token: string; secret: Buffer',
  'const password = generarClave()\nconst token = tokens[0]',
  'password = newPassword; this.password = password',
  'connect(user=user, password=password, token=token)',
  'password=process.env.DB_PASSWORD y DB_PASSWORD=${DB_PASSWORD}',
  'password: "Escribe tu contraseña", password: "Mínimo 8 caracteres"',
  'password: { type: String, required: true, minlength: 8 }',
  '<input type="password" name="password" autocomplete="new-password">',
  '<label for="password">Contraseña</label>',
  'La contraseña es obligatoria y la clave es el orden',
  'La clave es usar 2 capas. La clave está en D-104.',
  'La clave es D-104. clave: T-372 · clave: 1920x1080 · clave: v1.2.3',
  'clave: sha256, clave: juegos/mapas-2, clave: proyecto-1, clave: item1',
  'La clave: Ctrl+Shift+P abre la paleta',
  'La contraseña tiene 8 caracteres; contraseña: 8 caracteres como mínimo',
  'API_KEY=<tu clave>, API_KEY=tu-clave-aqui, api_key: "your-api-key-1234"',
  'token: --fondo-2, token = color-fondo-2, design token: esp-4',
  '`--password` pide la clave; `--token <token>`',
  'Authorization: Bearer <token>, Bearer ${token} y Basic authentication',
  `Authorization: Basic ${b64('usuario:clave')}`,
  'next_pass = 2, renderPass: Forward2, Pass = "ShadowCaster"',
  'El pin 13 de la placa y pin 2040',
  'ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  '-----BEGIN PRIVATE KEY----- es como empieza',
  'integrity="sha512-abc" y sha256: 0a1b',
  'bcrypt.hash(password, 10); password.length >= 8',
  'passwordHash: hash, tokenCount: 128000, maxTokens = 4096',
  'if (password === confirmPassword) return',
  'const { password, token } = req.body',
  'password := os.Getenv("PASSWORD")',
  'docker run -p 8080:80 -u node:node',
  "password: 'password123', password: test1234, contraseña: 12345678",
  'password: !vault |',
  'password: next2, pass: ShadowPass2',
  'password: next2',
  'password: secret123, password: hunter2',
  'La clave es Direct3D12',
  'Cambia la clave por `Input.GetKey(KeyCode.Alpha1)`',
  'Clave de registro: HKEY_CURRENT_USER\\Software\\App2',
  'password_hash: a1b2c3d4e5, claveId = "obj4567", clavePrimaria: tabla2024',
  '$password = $_POST["password"]; $token = $request->token',
  'La clave es WebGL2, y la clave: 1000000',
  'password: string\npassword: obligatoria\npassword: campo,\npassword: valorIngresado',
  '| Dato | Clave |\n|---|---|\n| mapas | D-104 |\n| Mapas2024 | juegos |',
  '| Contraseña | Largo |\n|---|---|\n| obligatoria | Hasta2024 |',
  'keyboard: Key.A, primaryKey: id, foreignKey: usuario2',
]

describe('las claves', () => {
  for (const t of CLAVES)
    it(`no entra: ${t.slice(0, 60).replaceAll('\n', '⏎')}`, () => expect(clases(t)).toContain('una clave'))
  for (const t of INOCENTES)
    it(`entra: ${t.slice(0, 60).replaceAll('\n', '⏎')}`, () => expect(clases(t)).not.toContain('una clave'))

  it('dice la línea en la que está', () => {
    expect(loPrivado('uno\ndos\nLa clave es Tr0mp0Az8l', reglas)).toEqual([{ que: 'una clave', lineas: [3] }])
  })

  it('un texto largo no la traba', () => {
    const desde = Date.now()
    for (const t of ['clave ', 'a-', 'password: ', 'mysql -p ', 'contraseña a b c ', 'x', '://a:'])
      loPrivado(t.repeat(Math.ceil(200_000 / t.length)), reglas)
    tardaMenosDe(Date.now() - desde, 8000)
  })

  // El límite aceptado (D-443): no se distingue de «La contraseña es obligatoria».
  it('una contraseña de solo letras dentro de una frase entra', () => {
    expect(clases('La contraseña es caballogris')).toEqual([])
  })
})
