use std::sync::Mutex;
use tauri::{
    image::Image,
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
    App, AppHandle, Emitter, Manager,
};
use tauri_plugin_autostart::ManagerExt;

pub const TRAY_ID: &str = "pawpaw-tray";
const ID_TOGGLE_VISIBILITY: &str = "toggle_visibility";
const ID_FEED: &str = "feed";
const ID_PAUSE: &str = "pause";
const ID_AUTOSTART: &str = "autostart";
const ID_QUIT: &str = "quit";

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct TrayStatus {
    pub paused: bool,
    pub hidden: bool,
    pub launch_at_login: bool,
}

/// Shared tray state managed via `app.manage(...)` so persistence and menu handlers
/// can read or synchronize visibility, pause, and autostart state with menu items.
pub struct TrayState {
    status: Mutex<TrayStatus>,
    toggle_visibility: MenuItem<tauri::Wry>,
    pause: CheckMenuItem<tauri::Wry>,
    autostart: CheckMenuItem<tauri::Wry>,
}

impl TrayState {
    pub fn status(&self) -> TrayStatus {
        *self.status.lock().unwrap_or_else(|e| e.into_inner())
    }

    pub fn set_paused(&self, paused: bool) {
        {
            let mut status = self.status.lock().unwrap_or_else(|e| e.into_inner());
            status.paused = paused;
        }
        let _ = self.pause.set_checked(paused);
    }

    pub fn set_hidden(&self, hidden: bool) {
        {
            let mut status = self.status.lock().unwrap_or_else(|e| e.into_inner());
            status.hidden = hidden;
        }
        let _ = self.toggle_visibility.set_text(visibility_label(hidden));
    }

    pub fn set_launch_at_login(&self, enabled: bool) {
        {
            let mut status = self.status.lock().unwrap_or_else(|e| e.into_inner());
            status.launch_at_login = enabled;
        }
        let _ = self.autostart.set_checked(enabled);
    }
}

pub fn visibility_label(hidden: bool) -> &'static str {
    if hidden {
        "Show Pawpaw"
    } else {
        "Hide Pawpaw"
    }
}

fn load_tray_icon(app: &App) -> Option<Image<'static>> {
    Image::from_bytes(include_bytes!("../icons/32x32.png"))
        .ok()
        .or_else(|| app.default_window_icon().cloned().map(|img| img.to_owned()))
}

pub fn setup(app: &App, initial: TrayStatus) -> tauri::Result<()> {
    let toggle_visibility = MenuItem::with_id(
        app,
        ID_TOGGLE_VISIBILITY,
        visibility_label(initial.hidden),
        true,
        None::<&str>,
    )?;
    let feed = MenuItem::with_id(app, ID_FEED, "Feed Snack", true, None::<&str>)?;
    let pause = CheckMenuItem::with_id(
        app,
        ID_PAUSE,
        "Pause Autonomous Behavior",
        true,
        initial.paused,
        None::<&str>,
    )?;
    let autostart = CheckMenuItem::with_id(
        app,
        ID_AUTOSTART,
        "Launch at Login",
        true,
        initial.launch_at_login,
        None::<&str>,
    )?;
    let separator = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, ID_QUIT, "Quit", true, None::<&str>)?;

    let menu = Menu::with_items(
        app,
        &[&toggle_visibility, &feed, &pause, &autostart, &separator, &quit],
    )?;

    app.manage(TrayState {
        status: Mutex::new(initial),
        toggle_visibility,
        pause,
        autostart,
    });

    let mut builder = TrayIconBuilder::with_id(TRAY_ID)
        .menu(&menu)
        .tooltip("Pawpaw")
        .show_menu_on_left_click(true)
        .on_menu_event(handle_menu_event);

    if let Some(icon) = load_tray_icon(app) {
        builder = builder.icon(icon);
    }

    builder.build(app)?;
    Ok(())
}

fn handle_menu_event(app: &AppHandle, event: tauri::menu::MenuEvent) {
    match event.id().as_ref() {
        ID_TOGGLE_VISIBILITY => {
            let state = app.state::<TrayState>();
            let currently_hidden = app
                .get_webview_window("main")
                .and_then(|window| window.is_visible().ok())
                .map(|visible| !visible)
                .unwrap_or_else(|| state.status().hidden);
            let next_hidden = !currently_hidden;
            if let Some(window) = app.get_webview_window("main") {
                if next_hidden {
                    let _ = window.hide();
                } else {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
            state.set_hidden(next_hidden);
            if let Some(store) = app.try_state::<crate::persistence::PersistenceStore>() {
                store.update_and_save(|persisted| persisted.hidden = next_hidden);
            }
        }
        ID_FEED => {
            let _ = app.emit("feed", ());
        }
        ID_PAUSE => {
            let state = app.state::<TrayState>();
            let next_paused = !state.status().paused;
            state.set_paused(next_paused);
            let _ = app.emit("paused", next_paused);
            if let Some(store) = app.try_state::<crate::persistence::PersistenceStore>() {
                store.update_and_save(|persisted| persisted.paused = next_paused);
            }
        }
        ID_AUTOSTART => {
            let state = app.state::<TrayState>();
            let currently_enabled = app
                .autolaunch()
                .is_enabled()
                .unwrap_or_else(|_| state.status().launch_at_login);
            let result = if currently_enabled {
                app.autolaunch().disable()
            } else {
                app.autolaunch().enable()
            };
            let actual = app.autolaunch().is_enabled().unwrap_or_else(|_| {
                if result.is_ok() {
                    !currently_enabled
                } else {
                    currently_enabled
                }
            });
            state.set_launch_at_login(actual);
            if let Some(store) = app.try_state::<crate::persistence::PersistenceStore>() {
                store.update_and_save(|persisted| persisted.launch_at_login = actual);
            }
        }
        ID_QUIT => {
            app.exit(0);
        }
        _ => {}
    }
}

#[cfg(test)]
mod tests {
    use super::visibility_label;

    #[test]
    fn visibility_label_reflects_hidden_state() {
        assert_eq!(visibility_label(false), "Hide Pawpaw");
        assert_eq!(visibility_label(true), "Show Pawpaw");
    }
}
