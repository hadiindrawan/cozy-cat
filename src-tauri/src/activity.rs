use std::time::{Duration, Instant};
#[cfg(any(windows, target_os = "macos"))]
use tauri::Emitter;

// Plan 6.2: typing means keyboard activity within the last 3 seconds.
const TYPING_WINDOW: Duration = Duration::from_secs(3);
const IDLE_SLEEP_THRESHOLD: Duration = Duration::from_secs(300);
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

/// Tracks OS-wide idle duration against `threshold` and emits a one-shot
/// sleep signal (`true`) when crossing the threshold.
///
/// Casual input below `threshold` resets internal tracking without emitting
/// any wake event so external mouse movement never wakes a sleeping Pawpaw.
struct IdleSleepState {
    threshold: Duration,
    asleep_emitted: bool,
}

impl IdleSleepState {
    fn new(threshold: Duration) -> Self {
        Self {
            threshold,
            asleep_emitted: false,
        }
    }

    /// Advances idle sleep tracking from an OS-wide idle duration sample:
    /// - `Some(d)` with `d >= threshold`: returns `true` once until idle drops below threshold.
    /// - `Some(d)` with `d < threshold`: resets `asleep_emitted = false` and returns `false`.
    /// - `None`: OS probe unavailable (degrades silently, returns `false`).
    fn step(&mut self, idle_duration: Option<Duration>) -> bool {
        let Some(idle) = idle_duration else {
            return false;
        };
        if idle >= self.threshold {
            if !self.asleep_emitted {
                self.asleep_emitted = true;
                return true;
            }
            return false;
        }
        self.asleep_emitted = false;
        false
    }
}

struct ActivitySample {
    typing: Option<bool>,
    idle_duration: Option<Duration>,
}

struct ActivityEvents {
    typing: Option<bool>,
    sleep: bool,
}

/// Couples a platform activity sampler closure to `TypingState` and `IdleSleepState`.
struct ActivityMonitor<S> {
    sampler: S,
    typing: TypingState,
    idle_sleep: IdleSleepState,
}

impl<S: FnMut(Instant) -> ActivitySample> ActivityMonitor<S> {
    fn new(sampler: S) -> Self {
        Self::with_thresholds(sampler, TYPING_WINDOW, IDLE_SLEEP_THRESHOLD)
    }

    fn with_thresholds(
        sampler: S,
        typing_window: Duration,
        idle_sleep_threshold: Duration,
    ) -> Self {
        Self {
            sampler,
            typing: TypingState::new(typing_window),
            idle_sleep: IdleSleepState::new(idle_sleep_threshold),
        }
    }

    fn poll_at(&mut self, now: Instant) -> ActivityEvents {
        let sample = (self.sampler)(now);
        ActivityEvents {
            typing: self.typing.step(sample.typing, now),
            sleep: self.idle_sleep.step(sample.idle_duration),
        }
    }
}

#[cfg(windows)]
fn last_input_time() -> Option<u32> {
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    let mut info = LASTINPUTINFO {
        cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32,
        dwTime: 0,
    };
    unsafe {
        if GetLastInputInfo(&mut info) == 0 {
            return None;
        }
    }
    Some(info.dwTime)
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
    fn sample_cursor_and_buttons() -> Option<((i32, i32), bool)> {
        use windows_sys::Win32::Foundation::POINT;
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
            GetAsyncKeyState, VK_LBUTTON, VK_MBUTTON, VK_RBUTTON,
        };
        use windows_sys::Win32::UI::WindowsAndMessaging::GetCursorPos;
        let mut cursor = POINT { x: 0, y: 0 };
        unsafe {
            if GetCursorPos(&mut cursor) == 0 {
                return None;
            }
            let buttons = [VK_LBUTTON, VK_RBUTTON, VK_MBUTTON]
                .iter()
                .any(|&b| GetAsyncKeyState(b as i32) < 0);
            Some(((cursor.x, cursor.y), buttons))
        }
    }

    fn new() -> Self {
        let last_input = last_input_time().unwrap_or(0);
        let cursor = Self::sample_cursor_and_buttons()
            .map(|(pos, _)| pos)
            .unwrap_or((0, 0));
        Self { last_input, cursor }
    }

    fn sample_activity(&mut self) -> ActivitySample {
        use windows_sys::Win32::System::SystemInformation::GetTickCount;
        let Some(last_input) = last_input_time() else {
            return ActivitySample {
                typing: None,
                idle_duration: None,
            };
        };
        let elapsed_ms = unsafe { GetTickCount() }.wrapping_sub(last_input);
        let idle_duration = Some(Duration::from_millis(u64::from(elapsed_ms)));

        let typing = Self::sample_cursor_and_buttons().map(|(cursor, buttons)| {
            let pressed = last_input != self.last_input && cursor == self.cursor && !buttons;
            self.last_input = last_input;
            self.cursor = cursor;
            pressed
        });

        ActivitySample {
            typing,
            idle_duration,
        }
    }
}

#[cfg(target_os = "macos")]
mod macos_activity {
    use std::time::Instant;

    pub(super) const CG_EVENT_SOURCE_STATE_HID_SYSTEM_STATE: i32 = 1;
    pub(super) const CG_EVENT_KEY_DOWN: u32 = 10;
    pub(super) const CG_EVENT_FLAGS_CHANGED: u32 = 12;
    pub(super) const CG_ANY_INPUT_EVENT_TYPE: u32 = !0u32;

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

    pub(super) fn idle_duration_with_probe<F: FnMut(u32) -> f64>(
        mut probe: F,
    ) -> Option<std::time::Duration> {
        valid_elapsed(probe(CG_ANY_INPUT_EVENT_TYPE)).map(std::time::Duration::from_secs_f64)
    }

    pub(super) fn idle_duration() -> Option<std::time::Duration> {
        idle_duration_with_probe(probe_seconds_since)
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

pub(crate) fn spawn_activity_monitor(app: tauri::AppHandle) {
    #[cfg(any(windows, target_os = "macos"))]
    std::thread::spawn(move || {
        #[cfg(windows)]
        let mut monitor = {
            let mut activity = KeyboardActivity::new();
            ActivityMonitor::new(move |_| activity.sample_activity())
        };

        #[cfg(target_os = "macos")]
        let mut monitor = {
            let mut keyboard = macos_activity::MacKeyboardActivity::new();
            ActivityMonitor::new(move |now| ActivitySample {
                typing: keyboard.sample_at(now),
                idle_duration: macos_activity::idle_duration(),
            })
        };

        loop {
            std::thread::sleep(POLL);
            let events = monitor.poll_at(Instant::now());
            if let Some(typing) = events.typing {
                let _ = app.emit("typing", typing);
            }
            if events.sleep {
                let _ = app.emit("sleep", ());
            }
        }
    });
    #[cfg(not(any(windows, target_os = "macos")))]
    let _ = app;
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
        let mut monitor = ActivityMonitor::new(|_| {
            let out = samples.get(idx).copied().unwrap_or(None);
            idx += 1;
            ActivitySample {
                typing: out,
                idle_duration: None,
            }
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
            let events = monitor.poll_at(now);
            if let Some(ev) = events.typing {
                emitted.push((now.duration_since(t0), ev));
            }
            assert!(!events.sleep);
        }

        assert_eq!(
            emitted,
            vec![
                (POLL, true),
                (Duration::from_secs(5), false),
            ]
        );
    }

    #[test]
    fn idle_sleep_emits_once_at_five_minutes_without_duplicates() {
        let mut state = IdleSleepState::new(IDLE_SLEEP_THRESHOLD);

        assert!(!state.step(Some(Duration::from_secs(0))));
        assert!(!state.step(Some(Duration::from_secs(299))));
        assert!(state.step(Some(Duration::from_secs(300))));
        assert!(!state.step(Some(Duration::from_secs(301))));
        assert!(!state.step(Some(Duration::from_secs(600))));
    }

    #[test]
    fn casual_mouse_movement_emits_no_wake_and_allows_future_sleep() {
        let mut state = IdleSleepState::new(IDLE_SLEEP_THRESHOLD);

        assert!(state.step(Some(Duration::from_secs(300))));
        // Casual mouse movement drops idle below 5 minutes without emitting any wake event.
        assert!(!state.step(Some(Duration::from_millis(50))));
        assert!(!state.step(Some(Duration::from_secs(299))));
        // A subsequent 5-minute idle after user activity emits sleep again.
        assert!(state.step(Some(Duration::from_secs(300))));
        assert!(!state.step(Some(Duration::from_secs(305))));
    }

    #[test]
    fn typing_during_sleep_emits_typing_true_while_unavailable_idle_degrades_cleanly() {
        let t0 = Instant::now();
        let samples = [
            ActivitySample {
                typing: Some(false),
                idle_duration: Some(Duration::from_secs(300)),
            },
            ActivitySample {
                typing: Some(false),
                idle_duration: None,
            },
            ActivitySample {
                typing: Some(true),
                idle_duration: None,
            },
            ActivitySample {
                typing: Some(false),
                idle_duration: Some(Duration::from_secs(300)),
            },
        ];
        let mut idx = 0usize;
        let mut monitor = ActivityMonitor::new(|_| {
            let sample = &samples[idx];
            idx += 1;
            ActivitySample {
                typing: sample.typing,
                idle_duration: sample.idle_duration,
            }
        });

        let ev0 = monitor.poll_at(t0);
        assert_eq!(ev0.typing, None);
        assert!(ev0.sleep);

        let ev1 = monitor.poll_at(t0 + POLL);
        assert_eq!(ev1.typing, None);
        assert!(!ev1.sleep);

        let ev2 = monitor.poll_at(t0 + POLL * 2);
        assert_eq!(ev2.typing, Some(true));
        assert!(!ev2.sleep);

        // `asleep_emitted` was not cleared by `None`, so staying >= 300s still emits no duplicate.
        let ev3 = monitor.poll_at(t0 + POLL * 3);
        assert_eq!(ev3.typing, None);
        assert!(!ev3.sleep);
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn macos_probe_validation_and_activity_detection() {
        use macos_activity::{
            event_occurred, idle_duration_with_probe, probe_seconds_since, valid_elapsed,
            MacKeyboardActivity, CG_ANY_INPUT_EVENT_TYPE, CG_EVENT_FLAGS_CHANGED,
            CG_EVENT_KEY_DOWN,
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

        assert_eq!(idle_duration_with_probe(|_| -0.1), None);
        assert_eq!(idle_duration_with_probe(|_| f64::NAN), None);
        assert_eq!(
            idle_duration_with_probe(|ev| {
                assert_eq!(ev, CG_ANY_INPUT_EVENT_TYPE);
                300.5
            }),
            Some(Duration::from_secs_f64(300.5))
        );

        let any_input = valid_elapsed(probe_seconds_since(CG_ANY_INPUT_EVENT_TYPE));
        assert!(
            any_input.is_some(),
            "expected finite non-negative CoreGraphics CG_ANY_INPUT_EVENT_TYPE elapsed time on macOS, got {any_input:?}"
        );
    }
}
