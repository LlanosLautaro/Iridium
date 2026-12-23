// La app de prueba: lo único propio son las dos líneas de la Revisión, como en una app real (D-320).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[path = "../../../extension/tauri/iridium_revision.rs"]
mod iridium_revision;

/// Lo que haría el interruptor de los ajustes de una app.
#[tauri::command]
fn comentar_con_f8(app: tauri::AppHandle, si: bool) {
    iridium_revision::prender(&app, si);
}

/// Con `LUNA_PRIVADA=1`, como una app con datos privados (T-319): sin captura, sin texto y apagada al abrir.
fn main() {
    let privada = std::env::var("LUNA_PRIVADA").as_deref() == Ok("1");
    let revision = if privada {
        iridium_revision::con(iridium_revision::Opciones { captura: false, texto_elemento: false, prendida: false })
    } else {
        iridium_revision::init()
    };
    tauri::Builder::default()
        .plugin(revision)
        .invoke_handler(tauri::generate_handler![comentar_con_f8])
        .run(tauri::generate_context!())
        .expect("no se pudo abrir la app de prueba");
}
