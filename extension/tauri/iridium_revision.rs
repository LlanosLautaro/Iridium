// Revisión de Iridium para apps Tauri 2 (D-320): F8 comenta la app y el comentario llega al proyecto en Iridium.
//
// Cómo se suma a una app (dos líneas, las dos en `src-tauri/src/lib.rs`, o en `main.rs` si la app no tiene `lib.rs`):
//   1. Copiar este archivo a `src-tauri/src/iridium_revision.rs`.
//   2. Arriba:                    mod iridium_revision;
//   3. En el `tauri::Builder`:   .plugin(iridium_revision::init())
//
// No suma dependencias ni permisos. Al abrir la app lee el selector de la Revisión de la carpeta de Iridium
// (`%APPDATA%\Centro de Desarrollo\extension\tauri\revision.js`, siempre el de la versión de Iridium instalada) y lo mete
// en cada página. Lo que pide el selector llega por un protocolo propio (`iridium-revision`) y este archivo se lo pasa a
// Iridium, en `127.0.0.1:47321`, como la extensión. Si Iridium no está instalado, no hace nada; con
// `IRIDIUM_REVISION=no`, tampoco. Si la app tiene política de contenido (`app.security.csp`), sumar
// `http://iridium-revision.localhost` a `connect-src`.
//
// Si la app muestra datos privados, en lugar de `init()` va `con(…)` (T-319), que deja afuera lo que no se quiere mandar:
//   .plugin(iridium_revision::con(iridium_revision::Opciones {
//       captura: false,        // sin captura de la ventana
//       texto_elemento: false, // sin el texto de lo señalado (tampoco en lo que espera con Iridium cerrado)
//       prendida: false,       // F8 no hace nada hasta que la app llame a `prender`
//   }))
// `iridium_revision::prender(&app, true)` la prende y `prender(&app, false)` la apaga, sin reiniciar la app (por ejemplo,
// desde un comando de sus ajustes); la app guarda lo elegido y lo pasa en `prendida` al abrir. Lo que sabe hacer el
// Iridium instalado lo dice `capacidades.json`: si le falta algo de lo pedido, la Revisión no se prende.
//
// Este archivo cambia poco: lo que hace el modo comentar viene con Iridium. Si cambia, Iridium lo dice en la guía.

use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use tauri::http::{header, Request, Response, StatusCode};
use tauri::plugin::{Builder, TauriPlugin};
use tauri::{AppHandle, Manager, Runtime};

/// Versión de este archivo: Iridium la compara con la suya para avisar si hay una más nueva.
pub const VERSION: u32 = 2;
const ID_EXTENSION: &str = "lnjpddimnapkmhoggokbjkoleaanbfhd";

/// Si F8 anda ahora. Apagada, el protocolo no contesta nada: ni un comentario ni una captura salen de la app.
static PRENDIDA: AtomicBool = AtomicBool::new(false);

/// Lo que la app deja que haga la Revisión.
#[allow(dead_code)]
#[derive(Clone, Copy, Debug)]
pub struct Opciones {
    /// La captura de la ventana alrededor de lo señalado.
    pub captura: bool,
    /// El texto de lo señalado.
    pub texto_elemento: bool,
    /// Si F8 anda al abrir la app; después lo cambia `prender`.
    pub prendida: bool,
}

impl Default for Opciones {
    fn default() -> Self {
        Self { captura: true, texto_elemento: true, prendida: true }
    }
}

/// La Revisión con todo: captura, texto y prendida.
#[allow(dead_code)]
pub fn init<R: Runtime>() -> TauriPlugin<R> {
    con(Opciones::default())
}

/// Prende o apaga F8 con la app abierta, en todas sus ventanas. Sin Iridium, no hace nada.
#[allow(dead_code)]
pub fn prender<R: Runtime>(app: &AppHandle<R>, si: bool) {
    PRENDIDA.store(si, Ordering::SeqCst);
    for ventana in app.webview_windows().values() {
        let _ = ventana.eval(aviso_a_la_pagina(si));
    }
}

fn aviso_a_la_pagina(prendida: bool) -> &'static str {
    if prendida { "globalThis.iridiumPrender?.()" } else { "globalThis.iridiumApagar?.()" }
}

/// La Revisión con lo que la app permite.
pub fn con<R: Runtime>(opciones: Opciones) -> TauriPlugin<R> {
    let plugin = Builder::new("iridium-revision");
    if std::env::var("IRIDIUM_REVISION").as_deref() == Ok("no") {
        return plugin.build();
    }
    let Some(extension) = carpeta_extension() else {
        return plugin.build();
    };
    let Ok(selector) = std::fs::read_to_string(extension.join("tauri").join("revision.js")) else {
        return plugin.build();
    };
    // Un Iridium que no conoce estas opciones mandaría igual el texto: antes que eso, la Revisión no se prende.
    let pedidas = [
        (!opciones.captura, "sin-captura"),
        (!opciones.texto_elemento, "sin-texto"),
        (!opciones.prendida, "detener"),
    ];
    let sabe = std::fs::read_to_string(extension.join("tauri").join("capacidades.json")).unwrap_or_default();
    if pedidas.iter().any(|(pedida, nombre)| *pedida && !sabe.contains(&format!("\"{nombre}\""))) {
        eprintln!("Revisión de Iridium: el Iridium instalado no sabe hacer lo que pide esta app; actualízalo.");
        return plugin.build();
    }
    PRENDIDA.store(opciones.prendida, Ordering::SeqCst);
    let script = format!(
        "if (window.top === window && !window.__iridiumRevision) {{\n\
         window.__iridiumRevision = true;\n\
         globalThis.iridiumTauri = {{ carpeta: {}, version: {}, captura: {}, textoElemento: {}, prendida: {} }};\n{}\n}}",
        cadena_js(&carpeta_app()),
        VERSION,
        opciones.captura,
        opciones.texto_elemento,
        opciones.prendida,
        selector
    );
    plugin
        .js_init_script(script)
        // El script de arranque lleva lo elegido al abrir la app: una página que carga después se entera de lo de ahora.
        .on_page_load(|webview, _| {
            let _ = webview.eval(aviso_a_la_pagina(PRENDIDA.load(Ordering::SeqCst)));
        })
        .register_asynchronous_uri_scheme_protocol("iridium-revision", move |ctx, pedido, responder| {
            let app = ctx.app_handle().clone();
            let etiqueta = ctx.webview_label().to_string();
            let extension = extension.clone();
            std::thread::spawn(move || responder.respond(atender(&app, &etiqueta, &extension, opciones, pedido)));
        })
        .build()
}

/// La carpeta de la extensión de Iridium. `IRIDIUM_EXTENSION` la cambia (las pruebas de Iridium).
fn carpeta_extension() -> Option<PathBuf> {
    let carpeta = match std::env::var_os("IRIDIUM_EXTENSION") {
        Some(c) => PathBuf::from(c),
        None => PathBuf::from(std::env::var_os("APPDATA")?).join("Centro de Desarrollo").join("extension"),
    };
    carpeta.join("tauri").join("revision.js").is_file().then_some(carpeta)
}

/// De qué proyecto es la app: en desarrollo, la carpeta del código (`src-tauri`); armada, la del programa, como una app
/// Electron instalada (Iridium pregunta una vez de qué proyecto es). Así la versión armada no lleva rutas de la PC.
fn carpeta_app() -> String {
    if cfg!(debug_assertions) {
        return env!("CARGO_MANIFEST_DIR").to_string();
    }
    std::env::current_exe()
        .ok()
        .and_then(|e| e.parent().map(Path::to_path_buf))
        .map(|c| c.to_string_lossy().into_owned())
        .unwrap_or_default()
}

fn atender<R: Runtime>(
    app: &AppHandle<R>,
    etiqueta: &str,
    extension: &Path,
    opciones: Opciones,
    pedido: Request<Vec<u8>>,
) -> Response<Vec<u8>> {
    let ventana = app.get_webview_window(etiqueta);
    // Solo le contesta a la página de la app: un marco de otro sitio dentro de la app no tiene su origen.
    let origen_app = ventana
        .as_ref()
        .and_then(|v| v.url().ok())
        .map(|u| u.origin().ascii_serialization());
    let origen = pedido
        .headers()
        .get(header::ORIGIN)
        .and_then(|v| v.to_str().ok())
        .map(str::to_string);
    let (Some(origen), Some(ventana)) = (origen.filter(|o| Some(o) == origen_app.as_ref()), ventana) else {
        return respuesta(StatusCode::FORBIDDEN, None, "text/plain", Vec::new());
    };
    let o = Some(origen.as_str());
    if pedido.method() == "OPTIONS" {
        return respuesta(StatusCode::NO_CONTENT, o, "text/plain", Vec::new());
    }
    if !PRENDIDA.load(Ordering::SeqCst) {
        return respuesta(StatusCode::FORBIDDEN, o, "text/plain", Vec::new());
    }
    let ruta = pedido.uri().path().to_string();
    let consulta = pedido.uri().query().unwrap_or("").to_string();

    if let Some(destino) = ruta.strip_prefix("/iridium/") {
        if pedido.method() != "POST" || !matches!(destino, "estado" | "comentarios" | "direcciones") {
            return respuesta(StatusCode::NOT_FOUND, o, "text/plain", Vec::new());
        }
        let espera = if destino == "comentarios" { 10_000 } else { 1_500 };
        return match a_iridium(&format!("/{destino}"), pedido.body(), Duration::from_millis(espera)) {
            Some((estado, cuerpo)) => respuesta(
                StatusCode::from_u16(estado).unwrap_or(StatusCode::BAD_GATEWAY),
                o,
                "application/json",
                cuerpo,
            ),
            // Iridium cerrado: el selector lo deja en la cola.
            None => respuesta(StatusCode::BAD_GATEWAY, o, "text/plain", Vec::new()),
        };
    }
    if ruta == "/capturar" {
        if !opciones.captura {
            return respuesta(StatusCode::OK, o, "application/json", b"{\"captura\":null}".to_vec());
        }
        // El rectángulo llega en píxeles de la página; Iridium lo quiere en píxeles de la pantalla.
        let valor = |clave: &str| -> Option<f64> {
            consulta
                .split('&')
                .find_map(|par| par.strip_prefix(clave)?.strip_prefix('='))
                .and_then(|v| v.parse().ok())
        };
        let (Some(x), Some(y), Some(w), Some(h)) = (valor("x"), valor("y"), valor("w"), valor("h")) else {
            return respuesta(StatusCode::BAD_REQUEST, o, "text/plain", Vec::new());
        };
        let (Ok(pos), Ok(escala)) = (ventana.inner_position(), ventana.scale_factor()) else {
            return respuesta(StatusCode::OK, o, "application/json", b"{\"captura\":null}".to_vec());
        };
        let cuerpo = format!(
            "{{\"x\":{},\"y\":{},\"w\":{},\"h\":{}}}",
            pos.x + (x * escala).round() as i32,
            pos.y + (y * escala).round() as i32,
            ((w * escala).round() as i32).max(1),
            ((h * escala).round() as i32).max(1)
        );
        return match a_iridium("/captura", cuerpo.as_bytes(), Duration::from_millis(5_000)) {
            Some((200, cuerpo)) => respuesta(StatusCode::OK, o, "application/json", cuerpo),
            _ => respuesta(StatusCode::OK, o, "application/json", b"{\"captura\":null}".to_vec()),
        };
    }
    if ruta == "/fuente" {
        // Las letras de Iridium, de la carpeta de la extensión; solo un nombre de archivo `.woff2`, sin carpetas.
        let archivo = consulta.strip_prefix("f=").unwrap_or("");
        let valido = archivo.ends_with(".woff2")
            && archivo.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.'))
            && !archivo.contains("..");
        return match valido.then(|| std::fs::read(extension.join("fuentes").join(archivo))) {
            Some(Ok(datos)) => respuesta(StatusCode::OK, o, "font/woff2", datos),
            _ => respuesta(StatusCode::NOT_FOUND, o, "text/plain", Vec::new()),
        };
    }
    respuesta(StatusCode::NOT_FOUND, o, "text/plain", Vec::new())
}

fn respuesta(estado: StatusCode, origen: Option<&str>, tipo: &str, cuerpo: Vec<u8>) -> Response<Vec<u8>> {
    let mut r = Response::builder()
        .status(estado)
        .header(header::CONTENT_TYPE, tipo)
        .header(header::CACHE_CONTROL, "no-store");
    if let Some(o) = origen {
        r = r
            .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, o)
            .header(header::ACCESS_CONTROL_ALLOW_METHODS, "GET, POST")
            .header(header::ACCESS_CONTROL_ALLOW_HEADERS, "content-type");
    }
    r.body(cuerpo).unwrap_or_else(|_| Response::new(Vec::new()))
}

/// Un pedido al receptor de Iridium como lo hace la extensión, con su origen (el único que acepta). None si no contesta.
fn a_iridium(ruta: &str, cuerpo: &[u8], espera: Duration) -> Option<(u16, Vec<u8>)> {
    let puerto: u16 = std::env::var("IRIDIUM_REVISION_PUERTO")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(47321);
    let direccion = SocketAddr::from(([127, 0, 0, 1], puerto));
    let mut s = TcpStream::connect_timeout(&direccion, Duration::from_millis(1_500)).ok()?;
    s.set_read_timeout(Some(espera)).ok()?;
    s.set_write_timeout(Some(espera)).ok()?;
    let cabecera = format!(
        "POST {ruta} HTTP/1.1\r\nHost: 127.0.0.1:{puerto}\r\nOrigin: chrome-extension://{ID_EXTENSION}\r\n\
         Content-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
        cuerpo.len()
    );
    s.write_all(cabecera.as_bytes()).ok()?;
    s.write_all(cuerpo).ok()?;
    let mut leido = Vec::new();
    s.read_to_end(&mut leido).ok()?;
    let fin = leido.windows(4).position(|w| w == b"\r\n\r\n")?;
    let cabeza = String::from_utf8_lossy(&leido[..fin]).to_ascii_lowercase();
    let estado = cabeza.split_whitespace().nth(1)?.parse().ok()?;
    let resto = &leido[fin + 4..];
    let cuerpo = if cabeza.contains("transfer-encoding: chunked") { sin_trozos(resto)? } else { resto.to_vec() };
    Some((estado, cuerpo))
}

/// El cuerpo de una respuesta en trozos (`Transfer-Encoding: chunked`), junto.
fn sin_trozos(mut datos: &[u8]) -> Option<Vec<u8>> {
    let mut cuerpo = Vec::new();
    loop {
        let fin = datos.windows(2).position(|w| w == b"\r\n")?;
        let linea = std::str::from_utf8(&datos[..fin]).ok()?;
        let largo = usize::from_str_radix(linea.split(';').next()?.trim(), 16).ok()?;
        datos = &datos[fin + 2..];
        if largo == 0 {
            return Some(cuerpo);
        }
        cuerpo.extend_from_slice(datos.get(..largo)?);
        datos = datos.get(largo + 2..)?;
    }
}

/// Un texto como cadena de JavaScript (entre comillas, con lo que haga falta escapado).
fn cadena_js(texto: &str) -> String {
    let mut s = String::with_capacity(texto.len() + 2);
    s.push('"');
    for c in texto.chars() {
        match c {
            '"' => s.push_str("\\\""),
            '\\' => s.push_str("\\\\"),
            '<' => s.push_str("\\u003c"),
            c if (c as u32) < 0x20 || c == '\u{2028}' || c == '\u{2029}' => {
                s.push_str(&format!("\\u{:04x}", c as u32))
            }
            c => s.push(c),
        }
    }
    s.push('"');
    s
}
