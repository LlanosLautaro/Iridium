# La app de Android llega al celular desde Iridium

**Resumen:** la app de Android de un proyecto llega al celular desde Iridium, por la Wi-Fi de la casa: en Apps del celular, Instalar, Actualizar o Abrir, sin tiendas ni internet. Desde que arma un APK. App, herramienta, juego · celular.
**Clase:** receta
**Para:** app, herramienta, juego
**Se aplica:** a todo proyecto que arma una app de Android (un APK), desde que tiene algo para usar (hito 7), y al retomar uno que se instala a mano.
**Fuente:** propia, probada en Iridium con proyectos de prueba y la app del celular (T-236, D-333)
**Revisada:** 2026-12-10

Cada vez que el proyecto arma su app de Android, deja el APK en una carpeta fija; la Iridium de la PC lo ofrece por la Wi-Fi de la casa y la app de Iridium del celular lo muestra en **Apps**, como una tienda propia. Se le cuenta al usuario por sus consecuencias:

- En el celular, **Apps** lista las apps de sus proyectos con **Instalar** (no la tiene), **Actualizar** (la PC tiene una más nueva; la pestaña cuenta cuántas) o **Abrir** (al día).
- Se baja solo por la Wi-Fi de la casa, cifrado y con la huella comprobada, y se instala con el instalador de Android, como cualquier APK. La primera vez Android pide permitir que Iridium instale apps.
- No pasa por internet ni por ninguna tienda: es privado. Solo la ve el celular emparejado con esta PC.
- La app tiene que firmarse **siempre con la misma firma**: si la firma se pierde, Android no acepta la versión nueva encima y hay que desinstalar la vieja (con sus datos).

## Cómo funciona
El script de armar deja en `.iridium/apk/` del proyecto el último APK y, al lado, `apk.json`:

```json
{ "paquete": "ar.alfa.app", "version": "1.0.27", "codigo": 27, "archivo": "Alfa-1.0.27.apk" }
```

- `paquete`: el id de la app en Android (`applicationId`). Con él, el celular sabe si está instalada y qué versión tiene.
- `version`: la que se ve. `codigo`: el número de versión de Android (`versionCode`), que **crece en cada armado**: el celular ofrece Actualizar solo si el de la PC es mayor que el instalado.
- `archivo`: el nombre del APK en esa carpeta, sin carpetas.

Iridium saca el tamaño y la huella del archivo; no se escriben. Un `apk.json` roto o un APK que falta no se ofrecen, y el control de Iridium dice qué está mal. Los proyectos archivados no aparecen.

## La receta
1. **La firma, una sola y fuera del repo.** Se crea una vez con `keytool` (viene con Java), en una carpeta de los datos del usuario, nunca en el proyecto:
   ```
   keytool -genkeypair -v -keystore "%APPDATA%\alfa-firma\alfa.jks" -alias alfa -keyalg RSA -keysize 2048 -validity 10000
   ```
   Al lado, `firma.properties` con `storePassword`, `keyAlias` y `keyPassword`. En `android/app/build.gradle`, el armado `release` firma con ella:
   ```groovy
   def firma = new Properties()
   def carpetaFirma = new File(System.getenv('APPDATA'), 'alfa-firma')
   new File(carpetaFirma, 'firma.properties').withInputStream { firma.load(it) }
   android {
     signingConfigs {
       release {
         storeFile new File(carpetaFirma, 'alfa.jks')
         storePassword firma.storePassword
         keyAlias firma.keyAlias
         keyPassword firma.keyPassword
       }
     }
     buildTypes { release { signingConfig signingConfigs.release } }
   }
   ```
   Si el proyecto ya firmaba con otra firma y la app está instalada, se sigue con esa (cambiarla obliga a desinstalar).
2. **El número crece en cada armado**: la cantidad de commits, como en las apps de escritorio. En `defaultConfig`:
   ```groovy
   def commits = 'git rev-list --count HEAD'.execute([], rootDir).text.trim().toInteger()
   versionCode commits
   versionName "1.0.${commits}"
   ```
   El número del medio sube a mano al cerrar algo grande. Con `build.gradle.kts`, lo mismo con `providers.exec`.
3. **El script que lo deja para Iridium**, `scripts/apk-al-celular.mjs`, tal cual; solo se cambian las dos líneas de «Lo propio del proyecto». Lee lo que Gradle anota al lado del APK (`output-metadata.json`), copia el APK con su versión en el nombre, escribe `apk.json` al final (así Iridium nunca ve uno a medias) y borra los viejos:
   ```js
   // Deja el último APK para la Iridium de la PC (biblioteca › recetas/apk-al-celular.md).
   import { copyFileSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
   import { join } from 'node:path'

   // Lo propio del proyecto:
   const NOMBRE = 'Alfa' // el comienzo del nombre del archivo
   const SALIDA = 'android/app/build/outputs/apk/release' // donde Gradle deja el APK firmado

   const meta = JSON.parse(readFileSync(join(SALIDA, 'output-metadata.json'), 'utf8'))
   const el = (meta.elements ?? []).find((e) => String(e.outputFile ?? '').endsWith('.apk'))
   if (!meta.applicationId || !el) throw new Error(`No hay un APK armado en ${SALIDA}`)
   const version = String(el.versionName ?? el.versionCode)
   const archivo = `${NOMBRE}-${version}.apk`.replace(/[^\w.-]/g, '-')
   const destino = join('.iridium', 'apk')
   mkdirSync(destino, { recursive: true })
   copyFileSync(join(SALIDA, el.outputFile), join(destino, `${archivo}.parcial`))
   renameSync(join(destino, `${archivo}.parcial`), join(destino, archivo))
   const ficha = { paquete: meta.applicationId, version, codigo: el.versionCode, archivo }
   writeFileSync(join(destino, 'apk.json.parcial'), `${JSON.stringify(ficha, null, 2)}\n`)
   renameSync(join(destino, 'apk.json.parcial'), join(destino, 'apk.json'))
   for (const f of readdirSync(destino)) if (f.endsWith('.apk') && f !== archivo) rmSync(join(destino, f))
   console.log(`Listo para el celular: ${archivo}`)
   ```
   Corre después del armado de Gradle, en el mismo comando: por ejemplo, en el `package.json`, `"apk": "cd android && gradlew assembleRelease && cd .. && node scripts/apk-al-celular.mjs"` (con Capacitor, antes `npx cap sync android`).
4. **Fuera de git:** `.iridium/apk/` va en el `.gitignore`; los APK no se suben.
5. **En `docs/scripts.md`**, un script «Armar la app del celular» con ese comando. La IA lo corre al terminar cada iteración que cambia la app, así el celular siempre tiene la última.

## Si ya se instalaba de otra forma
Si el APK se pasaba al celular a mano (un cable, Drive, Obtainium), se deja de hacer: la próxima versión se instala desde Apps encima de la que está, siempre que tenga la misma firma. Si la firma no es la misma (la vieja era la de depuración de otra PC), Android no la acepta encima: el usuario desinstala la vieja una vez.

## Cómo se prueba
1. Correr el script de armar: `.iridium/apk/` tiene el APK y `apk.json`, y `iridium-control` no dice nada del APK.
2. Correrlo otra vez después de un commit: el `codigo` subió y quedó un solo APK en la carpeta.
3. La prueba del usuario, como `Q-n` con casillas, con la Iridium de la PC abierta y el celular en la misma Wi-Fi: en **Apps** del celular aparece la app con **Instalar**; se instala; después de otro armado, ofrece **Actualizar** y la pestaña cuenta 1; al día, **Abrir** la abre.

## Dónde buscar más
- Firmar una app de Android: https://developer.android.com/studio/publish/app-signing
- La versión de una app (`versionCode` y `versionName`): https://developer.android.com/studio/publish/versioning
