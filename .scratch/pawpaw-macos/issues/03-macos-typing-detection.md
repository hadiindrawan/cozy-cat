# 03: macOS privacy-first typing detection with silent fallback

**What to build:** Typing in any macOS application switches Pawpaw to its typing animation until 3 seconds after the last keystroke, without ever reading, recording, or transmitting which keys were pressed. The backend prefers a zero-permission macOS timing API (falling back to Input Monitoring or Accessibility only if needed for accurate global timing) and degrades silently with no nag dialogs or false typing events if permission is denied or unavailable.

**Blocked by:** 01: Launch transparent Pawpaw window on macOS across Spaces

**Status:** ready-for-human

- [x] The typing-window state machine is decoupled behind a thin sampler seam and covered by Rust unit tests verifying key-activity activation, 3-second inactivity timeout, window extension on continued typing without duplicate emissions, and silent degradation when sampling returns unavailable/denied.
- [ ] Typing in another macOS application switches Pawpaw to the typing animation within ~150 ms and returns Pawpaw to idle 3 seconds after typing stops.
- [x] No key contents are ever read, logged, or stored.
- [x] If macOS requires Input Monitoring/Accessibility permission and the user denies it, Pawpaw continues running all other animations and interactions normally with no error dialogs or repeated permission prompts.
- [ ] Existing Windows typing detection remains unchanged and compiles cleanly under Windows guards.

## Comments

- **Typing-window seam (`src-tauri/src/main.rs`):** Extracted `TypingState` and `TypingMonitor<S>` (preserving `TYPING_WINDOW = 3s`, `POLL = 150ms`, and `"typing"` emission only on state changes). Wired `#[cfg(windows)] KeyboardActivity` (unchanged) and `#[cfg(target_os = "macos")] macos_activity::MacKeyboardActivity` through `spawn_typing_monitor`.
- **macOS probe (`CoreGraphics`):** `CGEventSourceSecondsSinceLastEventType` (`kCGEventSourceStateHIDSystemState = 1`, `kCGEventKeyDown = 10`, `kCGEventFlagsChanged = 12`) works with zero Input Monitoring / Accessibility permissions on this macOS machine, returning finite elapsed seconds (`~200–256s` advancing monotonically in lockstep with `Instant::now()` within microsecond accuracy). Invalid/negative/`NaN`/infinite/`> 1e9` readings degrade to `None` (no dialogs or prompts), and frozen constant readings (`cur == prev`) do not trigger false typing.
- **Verification:**
  - `cargo test` in `src-tauri/`: 6 passed, 0 failed, 0 warnings (`key_activity_transitions_false_to_true_once`, `continued_key_activity_extends_window_without_duplicate_emissions`, `three_seconds_of_inactivity_transitions_true_to_false_once`, `unavailable_probe_degrades_silently_and_times_out_if_previously_typing`, `monitor_seam_wires_sampler_closure_to_typing_state`, `macos_probe_validation_and_activity_detection`).
  - `cargo check --target aarch64-apple-darwin`: passed with 0 warnings.
  - `cargo check --target x86_64-apple-darwin`: passed with 0 warnings.
  - `cargo check --target x86_64-pc-windows-msvc`: blocked in `tauri-winres` build script (`NotAttempted("llvm-rc")`) on macOS host, so Windows compilation remains to be verified on Windows/with `llvm-rc`.
  - Live GUI verification of typing in another macOS app switching Pawpaw's animation remains open for packaged app QA.
