# 03: Native tray / menu bar controls, background window policy, and Launch at Login

**What to build:** Add a native macOS Menu Bar and Windows System Tray icon with Show/Hide Pawpaw, Feed Snack, Pause Autonomous Behavior (checkable), Launch at Login (checkable), and Quit. Configure Pawpaw as a true background companion (hide the macOS Dock icon via accessory policy and hide the Windows taskbar entry), remove the corner hover × button from the companion window, and wire Show/Hide, Pause, Feed Snack, and Launch at Login end-to-end.

**Blocked by:** 01: Prefactor frontend into a pure priority-ordered Behavior Engine

**Status:** ready-for-agent

- [x] Native macOS Menu Bar and Windows System Tray icon appears with Show/Hide Pawpaw, Feed Snack, Pause Autonomous Behavior, Launch at Login, and Quit items.
- [x] Show/Hide toggles companion visibility cleanly and updates the menu label to match current visibility (no global keyboard shortcut is bound).
- [x] Pawpaw does not appear in the macOS Dock or Windows taskbar, and the corner hover × button is removed from the UI.
- [x] Toggling Pause immediately stops autonomous movement/sleep while still allowing direct interactions and typing; clicking Feed Snack emits a feed event to the frontend.
- [x] Toggling Launch at Login configures OS autostart cleanly on both macOS and Windows.
- [x] Existing frontend UI checks are updated for the removal of the hover × button and pass alongside Rust checks on both Apple Silicon and Intel targets.
