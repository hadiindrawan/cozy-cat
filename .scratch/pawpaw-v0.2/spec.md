# Pawpaw v0.2.0 — Daily-Use Companion & Playful Interactions (macOS + Windows)

Status: ready-for-agent

## Problem Statement

Pawpaw v0.1 proves that a cozy `96×96` pixel-art cat can live on Windows and macOS desktops, walk, react to clicks, type along, and get dizzy when shaken. However, it still feels like an early prototype rather than a daily-use companion: it shows up in the Dock/taskbar, relies on a corner hover `×` button that gets in the way of interacting with the cat, forgets where you placed it after a restart, never falls asleep when you step away, cannot launch automatically at login, and only responds to basic clicks and shakes. In addition, cross-platform builds currently require manual work on two separate machines.

## Solution

Upgrade Pawpaw to `v0.2.0` across both **macOS (Universal)** and **Windows (x64)** with two cohesive feature packs:

1. **Daily-Use Companion Pack:** Move controls to a native macOS Menu Bar / Windows System Tray icon (Show/Hide, Feed Snack, Pause Autonomous Behavior, Launch at Login, Quit), hide the Dock/taskbar icon and remove the hover `×` button, persist the companion's last position per monitor and preferences locally in a JSON file (with safe off-screen/disconnected-monitor recovery), and add a 5-minute OS-wide idle sleep/wake cycle (`sleeping` with `Zzz`, waking with a stretch on typing or direct interaction).
2. **Playful Interactions Pack:** Add gentle hover-rub **petting** over Pawpaw's head (with a heart bubble), tray-triggered **feeding** (`happy` + snack/heart bubble), rapid-click **teasing** (`grumpy` reaction), and restrained **cursor curiosity** (occasionally walking partway toward a nearby cursor and stopping politely short so it never blocks clicks), all coordinated by a dedicated priority-ordered behavior state machine and backed by new pixel-art sprite sheets consistent with Pawpaw's character design.

Add a GitHub Actions workflow so every push/tag automatically checks, tests, and builds both the macOS Universal `.dmg` and the Windows x64 NSIS `-setup.exe`.

## User Stories

1. As a desktop user, I want Pawpaw to live in my macOS Menu Bar or Windows System Tray instead of my Dock or taskbar, so that it feels like a quiet background companion rather than an open app window.
2. As a desktop user, I want the corner hover `×` button removed once Quit lives in the tray/menu bar, so that hovering near Pawpaw's head to pet it never flashes a close button.
3. As a desktop user, I want to hide and show Pawpaw from the tray/menu bar with one click, so that I can tuck Pawpaw away during calls or screen sharing without quitting the app.
4. As a desktop user, I want Show/Hide to live in the tray/menu bar only without binding a global keyboard shortcut, so that Pawpaw never collides with hotkeys in my editor or browser.
5. As a desktop user, I want to toggle **Launch at Login** from the tray/menu bar, so that Pawpaw greets me automatically whenever I restart my computer.
6. As a desktop user, I want to toggle **Pause Autonomous Behavior** from the tray/menu bar, so that Pawpaw stays quietly in one spot when I need zero visual movement.
7. As a desktop user, I want a paused Pawpaw to stop autonomous walking, cursor curiosity, and auto-sleeping while still responding if I deliberately click, pet, drag, feed, or type, so that Pause prevents distraction without making Pawpaw feel broken.
8. As a desktop user, I want Pawpaw to remember its last desktop position across restarts, so that I do not have to drag it back to my favorite corner every time I launch it.
9. As a multi-monitor user, I want Pawpaw to remember its last position per monitor, so that reconnecting my external display restores Pawpaw to its spot on that monitor.
10. As a multi-monitor user, if Pawpaw's saved monitor is disconnected or its saved coordinates fall outside all active displays on launch, I want Pawpaw to appear safely near the bottom-right of my primary monitor, so that it never launches lost off-screen.
11. As a desktop user, I want Pawpaw's preferences (last positions, paused state, hidden state, launch-at-login) stored locally in a lightweight JSON file that recovers gracefully if corrupted, so that Pawpaw stays fast, private, and reliable.
12. As a desktop user, when there has been no OS-wide keyboard or mouse input for 5 minutes (and Pawpaw is not paused), I want Pawpaw to curl up in a `sleeping` animation with a subtle `Zzz` bubble, so that Pawpaw rests naturally when I step away.
13. As a desktop user, when Pawpaw is sleeping and I merely nudge my mouse elsewhere on screen, I want Pawpaw to keep sleeping, so that casual cursor movement doesn't jolt it awake.
14. As a desktop user, when Pawpaw is sleeping and I start typing or click/pet Pawpaw, I want Pawpaw to play a brief `waking` stretch animation before transitioning to typing or idle, so that waking up feels alive and cozy.
15. As a desktop user, when Pawpaw is sleeping and I drag it, I want Pawpaw to wake immediately into dragging without waiting for the `waking` animation, so that repositioning feels responsive.
16. As a desktop user, I want to pet Pawpaw by gently moving/rubbing my cursor back and forth over its upper half (head) without clicking, so that Pawpaw plays a `petting` animation with a floating heart bubble.
17. As a desktop user, I want petting to never interfere with normal clicking or dragging, so that interacting with Pawpaw always feels predictable.
18. As a desktop user, I want to click **Feed Snack** in the tray/menu bar to give Pawpaw a treat, triggering a `happy` eating animation with a snack/heart bubble, so that I can reward Pawpaw during a break.
19. As a desktop user, if I rapidly click Pawpaw 4 or more times within 2 seconds, I want Pawpaw to play a brief `grumpy` annoyed reaction before returning to idle, so that teasing Pawpaw has a playful personality response.
20. As a desktop user, when Pawpaw is idle, unpaused, and off a 30–60 second cooldown, if my cursor pauses within roughly 300 logical pixels, I want Pawpaw to face the cursor and walk partway toward it — stopping politely about 60 logical pixels away — so that Pawpaw feels curious without ever blocking my clicks.
21. As a privacy-conscious user, I want idle detection, typing detection, and cursor proximity to use zero-permission OS timing/position APIs and never read key contents or screen contents, degrading silently if an OS API is unavailable.
22. As a desktop user, I want all 10 animation states (`idle`, `walk`, `click`, `typing`, `dizzy`, `sleeping`, `waking`, `petting`, `happy`, `grumpy`) to follow a clear priority order, so that colliding events never leave Pawpaw stuck or flickering between animations.
23. As a desktop user, I want all new animations and bubbles (`sleeping`, `waking`, `petting`, `happy`, `grumpy`, `Zzz`, heart, snack) to match Pawpaw's existing `96×96` pixel-art silhouette, ground-contact pivot, and 10-color palette, so that Pawpaw looks like one consistent kitten across every state.
24. As a maintainer, I want a GitHub Actions workflow that runs checks, tests, and builds both the macOS Universal `.dmg` and Windows x64 NSIS `-setup.exe` automatically, so that cross-platform regressions are caught immediately and both installers are ready for `v0.2.0`.

## Implementation Decisions

- **Dedicated Behavior Engine (Frontend):**
  - Extract Pawpaw's behavior and animation coordination out of the React view component into a pure, framework-independent state machine module.
  - Enforce the strict animation priority stack: `dragging / dizzy` > `grumpy (tease)` > `petting / happy (feed)` > `click` > `waking` > `typing` > `walk / cursor-curiosity` > `sleeping` > `idle`.
  - Dragging a sleeping Pawpaw transitions immediately out of `sleeping` without waiting for `waking`.
  - Rapid-click teasing counts 4+ clicks within a 2-second rolling window and transitions to `grumpy` (brief reaction, then returns to resting state).
  - Hover-rub petting detects gentle back-and-forth horizontal pointer reversals over the upper half (head region) of the `96×96` companion without a mouse button pressed, playing `petting` with a floating heart bubble and respecting a brief cooldown so it doesn't retrigger endlessly.
  - Feeding is triggered by a backend tray event, playing `happy` with a snack/heart bubble (interrupting idle/walk/typing/sleeping per priority, never interrupting an active drag/dizzy).
  - Pause mode disables autonomous walking, cursor curiosity, and auto-sleeping while preserving direct interactions (click, pet, drag, feed) and typing.
- **Native Tray / Menu Bar & Window Policy (Backend):**
  - Enable Tauri's tray icon capability with a crisp companion icon and native menu items: **Show / Hide Pawpaw** (label reflects current visibility), **Feed Snack**, **Pause Autonomous Behavior** (checkable), **Launch at Login** (checkable), and **Quit**.
  - Set the app to hide from the macOS Dock (accessory activation policy) and Windows taskbar (`skipTaskbar: true`), and remove the hover `×` button from the frontend UI.
  - Integrate Tauri's autostart plugin for cross-platform Launch at Login (macOS LaunchAgents + Windows Registry) synchronized with the tray checkbox and persisted preference.
- **OS-Wide Idle, Sleep/Wake & Cursor Curiosity Probe (Backend):**
  - Extend the existing 150 ms cross-platform activity monitor loop so it tracks both keyboard typing (3-second active window) and OS-wide keyboard/mouse idle duration (5-minute threshold → sleep event) using zero-permission OS APIs on both macOS (CoreGraphics event-source timing + cursor location) and Windows (`GetLastInputInfo` + `GetCursorPos`).
  - While sleeping, typing or direct Pawpaw interaction triggers waking; casual mouse movement elsewhere does not emit a wake event.
  - Sample global cursor coordinates relative to Pawpaw's current window position and emit cursor-proximity updates only when needed for cursor curiosity; enforce the 30–60 second cooldown, ~300 logical px activation radius, and ~60 logical px polite stopping distance so Pawpaw never walks directly under the pointer.
  - Preserve silent degradation when any OS probe returns unavailable/invalid data.
- **Local JSON Persistence & Multi-Monitor Recovery (Backend):**
  - Store settings and per-monitor last positions in a single JSON file inside the OS app-data/config directory (no SQLite in `v0.2.0`).
  - Persist window position after drags settle (debounced, avoiding excessive writes during dragging or walking), plus paused state, hidden state, and launch-at-login preference.
  - On startup (and if saved coordinates do not intersect any currently active monitor), fall back cleanly to a safe visible position near the bottom-right of the primary monitor while retaining saved entries for disconnected monitors.
  - Recover safely to defaults if the JSON file is missing or corrupted.
- **Sprite Sheet Generation & Bubble Overlays:**
  - Extend the existing Python pixel-art generation pipeline to produce `sleeping`, `waking`, `petting`, `happy`, and `grumpy` sprite sheets matching Pawpaw's `96×96` canvas, ground-contact pivot, nearest-neighbor crispness, transparent background, and 10-color CDD palette.
  - Render tiny pixel-art bubble overlays (`Zzz` while sleeping, heart while petting/happy, snack while feeding) cleanly within or anchored to the companion view without clipping or stealing pointer events.
- **Cross-Platform CI Workflow & Versioning:**
  - Bump application version to `0.2.0`.
  - Add a GitHub Actions workflow running on `macos-latest` and `windows-latest` that executes typechecking, frontend tests, Rust unit tests, and produces both the macOS Universal `.dmg` and Windows x64 NSIS `-setup.exe` bundles (attaching artifacts on workflow runs / releases).
  - Update the README to document the new v0.2 features (tray/menu bar controls, sleep/wake, petting, feeding, teasing, cursor curiosity, launch at login) and privacy notes covering OS-wide idle timing and cursor proximity.

## Testing Decisions

- **What makes a good test:** Test external observable behavior at high-level seams rather than internal implementation details. Tests should assert user-visible state transitions, priority rules, cooldowns, persisted state recovery, and rendered UI states so internal refactors do not break tests.
- **Pure Frontend Behavior Engine & Existing Tauri Bridge Seam:**
  - Unit-test the pure Behavior Engine directly in Node across all 10 animation states: strict priority interrupts, dragging-while-sleeping immediate wake, typing/click-while-sleeping `waking` transition, 4+ rapid clicks in 2s → `grumpy`, hover-rub over head → `petting` + heart bubble, tray feed → `happy` + snack bubble, cursor curiosity 30–60s cooldown + 300px activation + 60px polite stop, and Pause blocking autonomous actions while allowing direct interactions + typing.
  - Extend the existing `__TAURI_INTERNALS__` browser UI seam to verify sprite classes, bubble overlays (`Zzz`, heart, snack), hover-rub petting, rapid-click teasing, drag/shake at DPR 1 and DPR 2, and removal of the hover `×` button.
  - Prior art: existing shake self-check and Retina UI check scripts in the repo.
- **Extended Rust `cargo test` Seam:**
  - Extend the existing sampler seam to test the 5-minute OS-wide idle → sleep transition, typing waking from sleep vs mouse movement keeping sleep, cursor-proximity geometry/threshold calculations, and silent degradation when OS probes return unavailable.
  - Add Rust unit tests for JSON settings/position persistence (round-trip save/load, corrupted JSON fallback to defaults) and monitor-disconnect clamping/fallback to the primary monitor's bottom-right using pure monitor-rect inputs and a temporary directory.
  - Prior art: existing Rust typing-monitor unit tests in the backend.
- **Cross-Platform CI + End-to-End Local Packaged Verification:**
  - GitHub Actions verifies typecheck, frontend tests, `cargo test`, and release bundling on both `macos-latest` (Universal `.dmg`) and `windows-latest` (x64 NSIS `-setup.exe`).
  - Local macOS `.dmg` / `.app` interactive verification validates OS-level behaviors mocks cannot prove: menu bar icon and every menu action (Show/Hide, Feed, Pause, Launch at Login, Quit), hidden Dock icon, position restore across app restart, live sleep/wake, live petting/teasing/cursor curiosity, and Retina crispness.

## Out of Scope

- Mood and needs economy (`Happiness`, `Energy`, `Attention` meters and gradual decay) — deferred to a future release.
- Local SQLite database and historical interaction logs — deferred until moods/history are introduced.
- Global hide/show keyboard shortcuts and a dedicated Settings window UI.
- Screen-sharing / fullscreen application auto-hide detection.
- MacBook notch perching behavior.
- macOS / Windows notification awareness.
- Apple Developer ID / Windows Authenticode code signing and notarization.
- LLM/AI personality or chat features.

## Further Notes

- Keep Pawpaw strictly non-intrusive: never punish the user for being busy, never steal clicks during cursor curiosity, and never prompt for OS permissions unless strictly unavoidable.
- Because `96×96` is compact, ensure floating bubbles (`Zzz`, heart, snack) sit cleanly inside the top transparent padding of the `96×96` canvas (or adjust canvas/bubble layout cleanly without inflating the footprint noticeably) so they never get clipped by the window edge.
- Record v0.2.0 QA results and implementation tickets under this feature directory alongside this spec.
