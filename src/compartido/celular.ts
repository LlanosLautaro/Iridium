// Lo que se dicen la PC y el celular (frente Android, D-255): la forma de cada pedido y respuesta del servidor del
// celular, la misma en la PC y en la app (`movil/`), y lo que muestra Ajustes › Celular. Sin nada de Node.
import { z } from 'zod'

/** `POST /api/emparejar`: el código que se ve en la PC y cómo se llama el celular. */
export const PedidoEmparejar = z
  .object({
    codigo: z.string().min(1).max(20),
    nombre: z.string().trim().min(1).max(60),
    modelo: z.string().trim().max(60).optional(),
  })
  .strict()
export type PedidoEmparejar = z.infer<typeof PedidoEmparejar>

export interface RespuestaEmparejar {
  /** La clave del celular: va en `Authorization: Bearer …` de cada pedido. La PC guarda solo su huella. */
  clave: string
  /** El nombre de la PC, para mostrarlo. */
  pc: string | null
}

/** Por qué no se emparejó (en el cuerpo de un 400 o 410 de `/api/emparejar`). */
export type MotivoEmparejar = 'sin-codigo' | 'vencido' | 'equivocado' | 'ya-hay-celular'

/** `GET /api/yo`: la PC responde y la clave vale. */
export interface Yo {
  pc: string | null
  version: string
  celular: string
}

/** Una fila de Proyectos en el celular (`movil-inicio`): lo mismo que la tarjeta de la grilla, sin la ruta. */
export interface ProyectoCelular {
  id: string
  nombre: string
  inicial: string
  /** El grupo de la grilla (`idea`, `en-desarrollo`…); null sin ficha. */
  estado: string | null
  /** El frente y su paso («Android · 7. Construcción»), el hito («10 — Operación») o el Próximo paso. */
  detalle: string | null
  preguntas: { sinResponder: number; frenan: number }
  archivado: boolean
}

export interface ProyectosCelular {
  proyectos: ProyectoCelular[]
}

/** Una pregunta abierta de un proyecto, como la lista el celular. */
export interface PreguntaCelular {
  codigo: string
  pregunta: string
  /** `decisión`, `prueba`… */
  tipo: string
  frena: boolean
  estado: 'sin-responder' | 'a-medias' | 'respondida'
  /** El frente de la pregunta; null si es del núcleo. */
  frente: string | null
}

/** `GET /api/proyectos/:id`: un proyecto por dentro (`movil-inicio` › un proyecto): Ahora y Te esperan. */
export interface ProyectoAbierto {
  proyecto: ProyectoCelular
  /** La primera línea del Próximo paso. */
  proximoPaso: string | null
  preguntas: PreguntaCelular[]
}

/** Un evento de `GET /api/eventos`: qué cambió, para que la app vuelva a pedir solo eso. */
export interface EventoCelular {
  que: 'proyectos'
}

/** Lo que muestra Ajustes › Celular (`movil-emparejar-pc`, `movil-emparejado-pc`). */
export type EstadoCelular =
  /** Mirando la red. */
  | { tipo: 'mirando' }
  /** Sin una red de la casa (Wi-Fi o cable) no se ofrece Emparejar: se dice qué hacer (D-297). */
  | { tipo: 'sin-red' }
  /** Listo para emparejar. `pc`: el nombre de la PC; `problema`: lo que falló la última vez (abrir el servidor). */
  | { tipo: 'listo'; pc: string; problema: string | null }
  /**
   * El código a la vista. `direccion`: la de la PC en la casa, para escribirla en la app; `qr` son los módulos del QR,
   * fila por fila (true, oscuro).
   */
  | { tipo: 'emparejando'; pc: string; direccion: string; codigo: string; vence: number; qr: boolean[][] }
  | {
      tipo: 'emparejado'
      pc: string | null
      direccion: string | null
      celular: CelularEmparejado
      /** Lo que impide que el celular llegue (sin red, no se pudo abrir el servidor); null si nada. */
      problema: string | null
    }

export interface CelularEmparejado {
  nombre: string
  modelo: string | null
  /** ISO. */
  emparejado: string
  /** La última vez que habló con la PC (ISO); null si todavía no. */
  visto: string | null
}
