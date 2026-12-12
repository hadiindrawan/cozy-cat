#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod activity;
mod tray;

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            // Windows widens new windows to its minimum width (136px); shrink back to the sprite.
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_size(tauri::LogicalSize::new(96.0, 96.0));
            }
            tray::setup(app)?;
            activity::spawn_typing_monitor(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to run Pawpaw");
}
