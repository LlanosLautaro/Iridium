// La app de prueba: lo único propio son las dos líneas de la Revisión, como en una app real (D-320).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[path = "../../../extension/tauri/iridium_revision.rs"]
mod iridium_revision;

fn main() {
    tauri::Builder::default()
        .plugin(iridium_revision::init())
        .run(tauri::generate_context!())
        .expect("no se pudo abrir la app de prueba");
}
