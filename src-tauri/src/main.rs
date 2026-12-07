#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::time::{Duration, Instant};
use tauri::{Emitter, Manager};

// Plan 6.2: typing means keyboard activity within the last 3 seconds.
const TYPING_WINDOW: Duration = Duration::from_secs(3);
const POLL: Duration = Duration::from_millis(150);

/// Input that is neither a cursor move nor a mouse button press counts as a key press.
/// Uses only the system's last-input time: no keyboard hook, and keys are never read.
/// shortcut: mouse-wheel scrolling also counts as typing; tell them apart with raw input if it matters.
#[cfg(windows)]
struct KeyboardActivity {
    last_input: u32,
    cursor: (i32, i32),
}

#[cfg(windows)]
impl KeyboardActivity {
    fn sample() -> Option<(u32, (i32, i32), bool)> {
        use windows_sys::Win32::Foundation::POINT;
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
            GetAsyncKeyState, GetLastInputInfo, LASTINPUTINFO, VK_LBUTTON, VK_MBUTTON, VK_RBUTTON,
        };
        use windows_sys::Win32::UI::WindowsAndMessaging::GetCursorPos;
        let mut info = LASTINPUTINFO { cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
        let mut cursor = POINT { x: 0, y: 0 };
        unsafe {
            if GetLastInputInfo(&mut info) == 0 || GetCursorPos(&mut cursor) == 0 {
                return None;
            }
            let buttons = [VK_LBUTTON, VK_RBUTTON, VK_MBUTTON].iter().any(|&b| GetAsyncKeyState(b as i32) < 0);
            Some((info.dwTime, (cursor.x, cursor.y), buttons))
        }
    }

    fn new() -> Self {
        let (last_input, cursor, _) = Self::sample().unwrap_or((0, (0, 0), false));
        Self { last_input, cursor }
    }

    /// True when a key was pressed since the previous call.
    fn key_pressed(&mut self) -> bool {
        let Some((last_input, cursor, buttons)) = Self::sample() else { return false };
        let pressed = last_input != self.last_input && cursor == self.cursor && !buttons;
        self.last_input = last_input;
        self.cursor = cursor;
        pressed
    }
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            // Windows widens new windows to its minimum width (136px); shrink back to the sprite.
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_size(tauri::LogicalSize::new(96.0, 96.0));
            }
            #[cfg(windows)]
            {
                let app = app.handle().clone();
                std::thread::spawn(move || {
                    let mut keyboard = KeyboardActivity::new();
                    let mut last_key: Option<Instant> = None;
                    let mut typing = false;
                    loop {
                        std::thread::sleep(POLL);
                        if keyboard.key_pressed() {
                            last_key = Some(Instant::now());
                        }
                        let now = last_key.is_some_and(|t| t.elapsed() < TYPING_WINDOW);
                        if now != typing {
                            typing = now;
                            let _ = app.emit("typing", typing);
                        }
                    }
                });
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to run Pawpaw");
}
