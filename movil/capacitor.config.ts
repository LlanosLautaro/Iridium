// La app del celular (frente Android, D-260 y D-297). El id es fijo: con él Android reconoce cada versión nueva como
// la misma app. Las pantallas se sirven desde `http://localhost` (dentro de la app) y le hablan a la PC por HTTPS en la
// Wi-Fi de la casa, con el certificado propio de la PC fijado por su huella (T-208, `ClienteWeb.java`): sin internet de
// por medio, como LocalSend. `cleartext` queda por la página local; a la PC no se le habla sin cifrar.
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'ar.iridium.movil',
  appName: 'Iridium',
  webDir: 'dist',
  server: { androidScheme: 'http', cleartext: true },
  android: { backgroundColor: '#000000' },
}

export default config
