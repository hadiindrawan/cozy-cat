# Pawpaw macOS v0.1.1 — Parity Release

Status: ready-for-agent

## Problem Statement

Pawpaw v0.1.0 currently runs and distributes only on 64-bit Windows (x64). Mac users — including Hadi on his macOS machine — cannot install or run Pawpaw as a native macOS desktop companion, and the existing Rust typing-activity monitor is compiled only for Windows. Users who want the cozy pixel cat on their Mac desktop have no working installer, no macOS typing reaction, and no verified Retina/Spaces desktop experience.

## Solution

Port Pawpaw v0.1.0 to macOS with full feature parity and ship it as an unsigned Universal macOS `.dmg` (supporting both Apple Silicon and Intel Macs) under release `v0.1.1`. A Mac user can download the `.dmg` from GitHub Releases, drag Pawpaw into Applications, launch it from Applications/Launchpad, and enjoy the exact same `96×96` transparent always-on-top pixel companion — idling, walking horizontally, reacting to clicks, dragging anywhere, getting dizzy when shaken, typing along on its tiny keyboard while they type in any app, staying visible across macOS Spaces, and quitting cleanly via the hover `×` button.

## User Stories

1. As a macOS user, I want to download a single Universal `.dmg` installer from GitHub Releases, so that I do not have to figure out whether my Mac is Apple Silicon or Intel.
2. As a macOS user, I want clear installation and Gatekeeper instructions in the README, so that I can open the unsigned v0.1.1 app without getting stuck on macOS security warnings.
3. As a macOS user, I want to launch Pawpaw from Applications or Launchpad with no dev server running, so that it behaves like a normal standalone Mac app.
4. As a macOS user, I want Pawpaw to appear in a `96×96` logical-pixel transparent window with no title bar, border, or drop shadow, so that only the pixel-art cat floats cleanly over both light and dark desktop windows.
5. As a macOS user, I want Pawpaw to stay always-on-top of normal application windows, so that my desktop companion remains visible while I work.
6. As a macOS user, I want Pawpaw to stay visible across all macOS desktop Spaces, so that my companion follows me when I switch Spaces.
7. As a macOS user, I want Pawpaw to show a Dock icon while running, so that it matches Windows taskbar visibility parity and I can see at a glance that Pawpaw is running.
8. As a macOS user, I want Pawpaw to sit and blink in its idle animation when I am not interacting with it, so that it feels quietly alive on my desktop.
9. As a macOS user, I want Pawpaw to occasionally walk horizontally across my current monitor and turn around at the screen edges, so that it wanders naturally without walking off-screen.
10. As a macOS user on a Retina display, I want Pawpaw's walking speed, screen bounds, and crisp pixel-art rendering to scale properly at 2× display density, so that Pawpaw neither blurs nor walks off-screen or crawls too slowly.
11. As a macOS user, I want clicking Pawpaw (or pressing Enter/Space when focused) to play a short click reaction animation and return to its resting state, so that Pawpaw responds playfully to direct interaction.
12. As a macOS user, I want to drag Pawpaw smoothly to any position on my screen without accidentally triggering the click reaction, so that I can place Pawpaw wherever I like.
13. As a macOS user, I want Pawpaw to interrupt an in-progress walk as soon as I click or drag it, so that it responds immediately to my pointer.
14. As a macOS user, I want shaking Pawpaw back and forth while dragging to make Pawpaw dizzy with stars for about 2.4 seconds before returning to its resting state, so that I get the same playful shake reaction as on Windows.
15. As a macOS user on a Retina display, I want shake detection sensitivity to feel natural and not trigger accidentally during a normal steady drag, so that moving Pawpaw doesn't constantly make it dizzy.
16. As a macOS user, I want Pawpaw to type along on its tiny keyboard whenever I am typing in any application and stop 3 seconds after my last keystroke, so that Pawpaw feels like a work companion.
17. As a privacy-conscious macOS user, I want Pawpaw to never read, record, or transmit which keys I press, so that my passwords and typing remain completely private.
18. As a macOS user, I want Pawpaw to prefer a zero-permission macOS timing API for typing detection if one works reliably, so that I am not unnecessarily prompted for sensitive OS permissions.
19. As a macOS user, if macOS requires Input Monitoring or Accessibility permission for accurate typing detection and I deny it, I want Pawpaw to keep running normally without typing reactions and without nagging me with repeated dialogs, so that the companion stays non-intrusive.
20. As a macOS user, I want hovering over Pawpaw to reveal a small `×` quit button in the top-right corner, so that I can close Pawpaw easily without needing a menu bar item yet.
21. As an Intel Mac (or Rosetta 2) user, I want the Universal `.dmg` to launch and run cleanly under `x86_64`, so that Intel Macs have working v0.1.1 parity alongside Apple Silicon Macs.
22. As a Windows user, I want the macOS port to keep the existing Windows build, typing monitor, and NSIS bundle configuration intact, so that Windows v0.1.0 behavior does not regress.
23. As a developer building from source on macOS, I want accurate macOS build prerequisites and commands documented in the README, so that I can run dev mode and build the Universal `.dmg` locally.

## Implementation Decisions

- **Strict v0.1 parity scope:** Keep the exact same five sprite-sheet animations (`idle`, `walk`, `click`, `typing`, `dizzy`), `96×96` transparent frameless window, horizontal walking loop, drag/click separation, shake-to-dizzy detector, and hover `×` quit button. Do not add new companion features in this release.
- **Tauri application & window configuration:** Configure the main window for macOS transparency (`transparent: true`, `decorations: false`, `shadow: false`, `alwaysOnTop: true`, `skipTaskbar: false`, and `visibleOnAllWorkspaces: true`) and enable any Tauri macOS private API setting required for transparent frameless windows on macOS. Keep bundle targets compatible with both macOS (`dmg`) and Windows (`nsis`) without breaking either platform's local build command.
- **Standard Tauri focus behavior:** Use standard Tauri window activation behavior on macOS for v0.1.1; defer custom AppKit non-activating panel (`NSPanel`) work to a later release.
- **Platform-specific activity monitor (Rust backend):**
  - Keep the existing Windows typing monitor intact under its Windows compilation guard.
  - Add a macOS typing monitor under a macOS compilation guard that emits the exact same `"typing"` boolean event to the frontend using the same 150 ms polling interval and 3-second active typing window.
  - Probe a zero-permission macOS timing API first (such as CoreGraphics event-source elapsed time for key-down events); if macOS restricts or fails to report global key timing accurately without permission, allow falling back to Input Monitoring/Accessibility while still never reading or storing key contents.
  - Extract the typing-window state transition logic behind a thin sampler interface so the state machine (activity transitions, 3-second timeout, and silent degradation when sampling is unavailable or denied) is decoupled from live OS calls.
  - On permission denial or unavailable OS telemetry, degrade silently: emit no false typing events, show no nag dialogs, and keep the rest of the companion running normally.
- **Frontend Retina & macOS drag/walk verification:** Keep the existing React frontend and shake detector shared across platforms. Verify that physical vs logical pixel coordinates on Retina (`scaleFactor: 2`) displays keep walking bounds, walking step speed, drag settlement, and shake-to-dizzy thresholds working cleanly; only adjust platform-agnostic coordinate math if Retina testing reveals a real defect.
- **Universal macOS bundle & local release workflow:**
  - Bump application version to `0.1.1`.
  - Build locally on macOS targeting the Universal Apple target (`aarch64` + `x86_64`) as an unsigned `.dmg` (no GitHub Actions CI in this release).
  - Verify the Universal binary both natively on Apple Silicon and under Rosetta 2 (`x86_64`).
  - Publish the tested Universal `.dmg` under GitHub Release `v0.1.1` and update the README with macOS install steps, Gatekeeper workaround instructions, privacy notes covering macOS typing detection, and macOS build-from-source commands.

## Testing Decisions

- **What makes a good test:** Test external observable behavior at high-level boundaries rather than internal implementation details. A test should verify user-visible state transitions (e.g., typing event active/inactive transitions, animation class changes, window movement bounds, graceful permission-denied fallback) so internal refactors do not break tests.
- **Frontend UI & shake seam (existing seam — no new seam added):**
  - Exercise the existing Tauri bridge mock seam (`__TAURI_INTERNALS__` + `"typing"` event) and shake detector unit checks, extending coverage for Retina (`scaleFactor: 2`) monitor geometry so walking bounds, step size, click/drag separation, and shake thresholds are verified under high-DPI coordinates.
  - Prior art: the existing browser UI check script and shake self-check script from the Windows v0.1 effort.
- **Rust typing-window state machine seam (one new thin seam):**
  - Unit-test the typing-window state machine via `cargo test` by injecting a fake sampler closure/trait at the top of the activity monitor. Verify: key activity switches typing from `false` to `true`, sustained inactivity for 3 seconds switches typing back to `false`, repeated keystrokes extend the 3-second window without duplicate emissions, and unavailable/denied sampler results degrade silently without panicking or emitting `true`.
  - Prior art: none in Rust yet; this introduces the first `cargo test` suite for the backend.
- **End-to-end packaged `.dmg` / `.app` QA on macOS (highest seam):**
  - Mount the built Universal `.dmg`, install/launch the standalone `.app` with no dev server running, and verify on both native Apple Silicon and Rosetta 2 (`x86_64`): transparent frameless `96×96` rendering over light and dark windows, always-on-top across desktop Spaces, Dock icon presence, autonomous horizontal walking, click reaction, physical drag without click reaction, shake-to-dizzy, live typing detection in another app (plus silent degradation if permission is denied), and hover `×` quit.
  - Prior art: the native release QA and installer QA checklists recorded for Windows v0.1.0.

## Out of Scope

- New companion features not present in Windows v0.1.0 (sleeping/idle-to-sleep, mood/needs engine, local SQLite persistence, menu bar icon/controls, settings UI, auto-launch on login, MacBook notch positioning, screen-sharing auto-hide, notification awareness).
- Custom AppKit `NSPanel` non-activating window behavior (preventing focus transfer on click).
- Apple Developer ID code signing and notarization.
- GitHub Actions CI/CD release automation.
- Re-designing or adding new sprite sheets beyond the existing five animations.
- Recording or inspecting keyboard contents or window contents.

## Further Notes

- macOS minimum target per the product plan is macOS 13 Ventura+ on Apple Silicon and Intel.
- If the zero-permission macOS timing API proves reliable on current macOS versions without prompting for Input Monitoring, prefer it and document its exact privacy characteristics in the README (mirroring the Windows `GetLastInputInfo` privacy note).
- Keep all macOS QA notes and release verification results in this feature directory alongside any implementation tickets created from this spec.
