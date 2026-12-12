#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::time::{Duration, Instant};
#[cfg(any(windows, target_os = "macos"))]
use tauri::Emitter;
use tauri::Manager;

// Plan 6.2: typing means keyboard activity within the last 3 seconds.
const TYPING_WINDOW: Duration = Duration::from_secs(3);
const POLL: Duration = Duration::from_millis(150);

/// Tracks whether keyboard activity occurred within `TYPING_WINDOW` and emits
/// state transitions (`true` -> typing, `false` -> idle) without duplicate events.
struct TypingState {
    window: Duration,
    last_key: Option<Instant>,
    typing: bool,
}

impl TypingState {
    fn new(window: Duration) -> Self {
        Self {
            window,
            last_key: None,
            typing: false,
        }
    }

    /// Advances the typing window from an OS activity sample at `now`:
    /// - `Some(true)`: key activity detected
    /// - `Some(false)`: sampling succeeded with no key activity
    /// - `None`: OS sampling unavailable or permission denied (degrades silently)
    ///
    /// Returns `Some(new_state)` only when the typing state changes.
    fn step(&mut self, sample: Option<bool>, now: Instant) -> Option<bool> {
        if sample == Some(true) {
            self.last_key = Some(now);
        }
        let is_typing = self
            .last_key
            .is_some_and(|t| now.saturating_duration_since(t) < self.window);
        if is_typing != self.typing {
            self.typing = is_typing;
            Some(is_typing)
        } else {
            None
        }
    }
}

/// Couples a platform activity sampler closure to `TypingState`.
struct TypingMonitor<S> {
    sampler: S,
    state: TypingState,
}

impl<S: FnMut(Instant) -> Option<bool>> TypingMonitor<S> {
    fn new(sampler: S) -> Self {
        Self {
            sampler,
            state: TypingState::new(TYPING_WINDOW),
        }
    }

    fn poll_at(&mut self, now: Instant) -> Option<bool> {
        let sample = (self.sampler)(now);
        self.state.step(sample, now)
    }
}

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

#[cfg(target_os = "macos")]
mod macos_activity {
    use std::time::Instant;

    pub(super) const CG_EVENT_SOURCE_STATE_HID_SYSTEM_STATE: i32 = 1;
    pub(super) const CG_EVENT_KEY_DOWN: u32 = 10;
    pub(super) const CG_EVENT_FLAGS_CHANGED: u32 = 12;

    // 1e9s (~31.7 years) filters out uninitialized/sentinel timings; 15ms absorbs
    // minor clock skew between Quartz HID timestamps and Instant::now().
    const MAX_VALID_ELAPSED_SECS: f64 = 1e9;
    const CLOCK_SKEW_SECS: f64 = 0.015;

    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGEventSourceSecondsSinceLastEventType(state_id: i32, event_type: u32) -> f64;
    }

    pub(super) fn probe_seconds_since(event_type: u32) -> f64 {
        unsafe {
            CGEventSourceSecondsSinceLastEventType(
                CG_EVENT_SOURCE_STATE_HID_SYSTEM_STATE,
                event_type,
            )
        }
    }

    pub(super) fn valid_elapsed(secs: f64) -> Option<f64> {
        if secs.is_finite() && (0.0..=MAX_VALID_ELAPSED_SECS).contains(&secs) {
            Some(secs)
        } else {
            None
        }
    }

    pub(super) fn event_occurred(prev: Option<f64>, cur: Option<f64>, dt: f64) -> bool {
        let Some(cur) = cur else {
            return false;
        };
        match prev {
            Some(prev) => cur != prev && (cur < prev || cur + CLOCK_SKEW_SECS < prev + dt),
            None => cur < dt,
        }
    }

    /// Probes macOS Quartz HID elapsed event times for key-down and modifier-change
    /// events without ever reading, logging, or storing key contents.
    pub(super) struct MacKeyboardActivity<F> {
        probe: F,
        prev_key_down: Option<f64>,
        prev_flags: Option<f64>,
        last_poll: Instant,
    }

    impl MacKeyboardActivity<fn(u32) -> f64> {
        pub(super) fn new() -> Self {
            Self::with_probe(probe_seconds_since, Instant::now())
        }
    }

    impl<F: FnMut(u32) -> f64> MacKeyboardActivity<F> {
        pub(super) fn with_probe(mut probe: F, now: Instant) -> Self {
            let prev_key_down = valid_elapsed(probe(CG_EVENT_KEY_DOWN));
            let prev_flags = valid_elapsed(probe(CG_EVENT_FLAGS_CHANGED));
            Self {
                probe,
                prev_key_down,
                prev_flags,
                last_poll: now,
            }
        }

        pub(super) fn sample_at(&mut self, now: Instant) -> Option<bool> {
            let dt = now.saturating_duration_since(self.last_poll).as_secs_f64();
            self.last_poll = now;

            let key_down = valid_elapsed((self.probe)(CG_EVENT_KEY_DOWN));
            let flags = valid_elapsed((self.probe)(CG_EVENT_FLAGS_CHANGED));

            if key_down.is_none() && flags.is_none() {
                self.prev_key_down = None;
                self.prev_flags = None;
                return None;
            }

            let activity = event_occurred(self.prev_key_down, key_down, dt)
                || event_occurred(self.prev_flags, flags, dt);

            self.prev_key_down = key_down;
            self.prev_flags = flags;
            Some(activity)
        }
    }
}

fn spawn_typing_monitor(app: tauri::AppHandle) {
    #[cfg(any(windows, target_os = "macos"))]
    std::thread::spawn(move || {
        #[cfg(windows)]
        let mut monitor = {
            let mut keyboard = KeyboardActivity::new();
            TypingMonitor::new(move |_| Some(keyboard.key_pressed()))
        };

        #[cfg(target_os = "macos")]
        let mut monitor = {
            let mut keyboard = macos_activity::MacKeyboardActivity::new();
            TypingMonitor::new(move |now| keyboard.sample_at(now))
        };

        loop {
            std::thread::sleep(POLL);
            if let Some(typing) = monitor.poll_at(Instant::now()) {
                let _ = app.emit("typing", typing);
            }
        }
    });
    #[cfg(not(any(windows, target_os = "macos")))]
    let _ = app;
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            // Windows widens new windows to its minimum width (136px); shrink back to the sprite.
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_size(tauri::LogicalSize::new(96.0, 96.0));
            }
            spawn_typing_monitor(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to run Pawpaw");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn key_activity_transitions_false_to_true_once() {
        let t0 = Instant::now();
        let mut state = TypingState::new(TYPING_WINDOW);

        assert_eq!(state.step(Some(false), t0), None);
        assert_eq!(state.step(Some(true), t0 + POLL), Some(true));
        assert_eq!(state.step(Some(false), t0 + POLL * 2), None);
    }

    #[test]
    fn continued_key_activity_extends_window_without_duplicate_emissions() {
        let t0 = Instant::now();
        let mut state = TypingState::new(TYPING_WINDOW);

        assert_eq!(state.step(Some(true), t0), Some(true));
        // Activity at 2s extends the 3s window through 5s without emitting a second `true`.
        assert_eq!(state.step(Some(true), t0 + Duration::from_secs(2)), None);
        // Past the original 3s mark (at 3.5s), still typing because of the 2s extension.
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_millis(3500)),
            None
        );
        // Just before the extended 5s timeout (at 4.95s), still typing.
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_millis(4950)),
            None
        );
        // At 5.0s (3s after the last keystroke at 2.0s), transitions back to idle once.
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_secs(5)),
            Some(false)
        );
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_millis(5150)),
            None
        );
    }

    #[test]
    fn three_seconds_of_inactivity_transitions_true_to_false_once() {
        let t0 = Instant::now();
        let mut state = TypingState::new(TYPING_WINDOW);

        assert_eq!(state.step(Some(true), t0), Some(true));
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_millis(2999)),
            None
        );
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_secs(3)),
            Some(false)
        );
        assert_eq!(
            state.step(Some(false), t0 + Duration::from_secs(4)),
            None
        );
    }

    #[test]
    fn unavailable_probe_degrades_silently_and_times_out_if_previously_typing() {
        let t0 = Instant::now();
        let mut state = TypingState::new(TYPING_WINDOW);

        // From idle, `None` never emits `true` and never panics.
        for step in 0..5 {
            assert_eq!(state.step(None, t0 + POLL * step), None);
        }

        // If typing was active and probing later becomes unavailable, it still times out cleanly.
        let t1 = t0 + Duration::from_secs(1);
        assert_eq!(state.step(Some(true), t1), Some(true));
        assert_eq!(state.step(None, t1 + Duration::from_secs(2)), None);
        assert_eq!(state.step(None, t1 + Duration::from_secs(3)), Some(false));
        assert_eq!(state.step(None, t1 + Duration::from_secs(4)), None);
    }

    #[test]
    fn monitor_seam_wires_sampler_closure_to_typing_state() {
        let t0 = Instant::now();
        let samples = [Some(false), Some(true), Some(true), Some(false), None];
        let mut idx = 0usize;
        let mut monitor = TypingMonitor::new(|_| {
            let out = samples.get(idx).copied().unwrap_or(None);
            idx += 1;
            out
        });

        let mut emitted = Vec::new();
        let times = [
            t0,
            t0 + POLL,
            t0 + Duration::from_secs(2),
            t0 + Duration::from_secs(4),
            t0 + Duration::from_secs(5),
        ];
        for now in times {
            if let Some(ev) = monitor.poll_at(now) {
                emitted.push((now.duration_since(t0), ev));
            }
        }

        assert_eq!(
            emitted,
            vec![
                (POLL, true),
                (Duration::from_secs(5), false),
            ]
        );
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn macos_probe_validation_and_activity_detection() {
        use macos_activity::{
            event_occurred, probe_seconds_since, valid_elapsed, MacKeyboardActivity,
            CG_EVENT_FLAGS_CHANGED, CG_EVENT_KEY_DOWN,
        };

        // Invalid readings are discarded safely.
        assert_eq!(valid_elapsed(-0.001), None);
        assert_eq!(valid_elapsed(f64::NAN), None);
        assert_eq!(valid_elapsed(f64::INFINITY), None);
        assert_eq!(valid_elapsed(f64::NEG_INFINITY), None);
        assert_eq!(valid_elapsed(1e12), None);
        assert_eq!(valid_elapsed(0.0), Some(0.0));
        assert_eq!(valid_elapsed(12.5), Some(12.5));

        // Edge detection across idle, single key, rapid typing, and frozen zero.
        assert!(!event_occurred(Some(10.0), Some(10.15), 0.15));
        assert!(event_occurred(Some(10.0), Some(0.05), 0.15));
        assert!(event_occurred(Some(0.02), Some(0.07), 0.15));
        assert!(!event_occurred(Some(0.0), Some(0.0), 0.15));
        assert!(!event_occurred(Some(10.0), None, 0.15));
        assert!(event_occurred(None, Some(0.05), 0.15));
        assert!(!event_occurred(None, Some(25.0), 0.15));

        // Scripted MacKeyboardActivity verifies key, modifier, idle, and unavailable paths.
        let t0 = Instant::now();
        let mut readings = vec![
            (10.0, 20.0),             // init
            (10.15, 20.15),           // idle
            (0.04, 20.30),            // key down
            (0.19, 0.03),             // modifier change
            (f64::NAN, -1.0),         // unavailable -> None
        ]
        .into_iter();
        let mut current = readings.next().unwrap();
        let mut idx = 0usize;
        let mut activity = MacKeyboardActivity::with_probe(
            |event_type| {
                idx += 1;
                if idx > 2 && idx % 2 == 1 {
                    current = readings.next().unwrap_or((f64::NAN, f64::NAN));
                }
                match event_type {
                    CG_EVENT_KEY_DOWN => current.0,
                    CG_EVENT_FLAGS_CHANGED => current.1,
                    _ => f64::NAN,
                }
            },
            t0,
        );

        assert_eq!(activity.sample_at(t0 + POLL), Some(false));
        assert_eq!(activity.sample_at(t0 + POLL * 2), Some(true));
        assert_eq!(activity.sample_at(t0 + POLL * 3), Some(true));
        assert_eq!(activity.sample_at(t0 + POLL * 4), None);

        // Live CoreGraphics probe returns sensible finite non-negative seconds on macOS.
        let key_down = valid_elapsed(probe_seconds_since(CG_EVENT_KEY_DOWN));
        let flags = valid_elapsed(probe_seconds_since(CG_EVENT_FLAGS_CHANGED));
        assert!(
            key_down.is_some() || flags.is_some(),
            "expected finite non-negative CoreGraphics elapsed time on macOS, got key_down={key_down:?}, flags={flags:?}"
        );
    }
}
