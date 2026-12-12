#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod activity;
mod persistence;
mod tray;

use tauri::Manager;
use tauri_plugin_autostart::ManagerExt;

#[derive(serde::Serialize)]
struct InitialState {
    paused: bool,
}

#[tauri::command]
fn get_initial_state(store: tauri::State<'_, persistence::PersistenceStore>) -> InitialState {
    InitialState {
        paused: store.snapshot().paused,
    }
}

#[tauri::command]
fn save_window_position(
    window: tauri::WebviewWindow,
    store: tauri::State<'_, persistence::PersistenceStore>,
) {
    let Ok(pos) = window.outer_position() else {
        return;
    };
    let Ok(size) = window.outer_size() else {
        return;
    };
    let monitors = persistence::collect_monitors(&window);
    store.update_and_save(|state| {
        persistence::record_position(state, &monitors, pos.x, pos.y, (size.width, size.height));
    });
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .invoke_handler(tauri::generate_handler![
            get_initial_state,
            save_window_position
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let state_path = persistence::state_file_path(app.handle());
            let mut persisted = state_path
                .as_deref()
                .map(persistence::load_state)
                .unwrap_or_default();

            if let Ok(os_enabled) = app.autolaunch().is_enabled() {
                if os_enabled != persisted.launch_at_login {
                    let sync_res = if persisted.launch_at_login {
                        app.autolaunch().enable()
                    } else {
                        app.autolaunch().disable()
                    };
                    if sync_res.is_err() {
                        persisted.launch_at_login = os_enabled;
                    }
                }
            }

            // Windows widens new windows to its minimum width (136px); shrink back to the sprite.
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_size(tauri::LogicalSize::new(96.0, 96.0));

                let monitors = persistence::collect_monitors(&window);
                let window_size = window
                    .outer_size()
                    .map(|s| (s.width, s.height))
                    .unwrap_or_else(|_| {
                        let scale = window.scale_factor().unwrap_or(1.0);
                        let px = (96.0 * scale).round().max(1.0) as u32;
                        (px, px)
                    });
                if let Some((x, y)) =
                    persistence::resolve_startup_position(&persisted, &monitors, window_size)
                {
                    let _ = window.set_position(tauri::PhysicalPosition::new(x, y));
                }

                if persisted.hidden {
                    let _ = window.hide();
                }
            }

            let initial_tray = tray::TrayStatus {
                paused: persisted.paused,
                hidden: persisted.hidden,
                launch_at_login: persisted.launch_at_login,
            };
            app.manage(persistence::PersistenceStore::new(state_path, persisted));
            tray::setup(app, initial_tray)?;
            activity::spawn_activity_monitor(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to run Pawpaw");
}
