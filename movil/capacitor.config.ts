// La app del celular (frente Android, D-260 y D-297). El id es fijo: con él Android reconoce cada versión nueva como
// la misma app. Las pantallas se sirven desde `http://localhost` y le hablan a la PC por HTTP en la Wi-Fi de la casa
// (`cleartext`): sin internet de por medio, como LocalSend.
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'ar.iridium.movil',
  appName: 'Iridium',
  webDir: 'dist',
  server: { androidScheme: 'http', cleartext: true },
  android: { backgroundColor: '#000000' },
}

export default config
