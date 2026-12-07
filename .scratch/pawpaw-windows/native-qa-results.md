# Native QA — 2026-12-07

Release binary: `src-tauri/target/release/pawpaw.exe` (WebView2 CDP, current display scale 100%).

- PASS: after startup settled, outer window coordinates changed from (104, 132) to (166, 132), demonstrating actual horizontal walking.
- PASS: click showed the reaction then returned to idle.
- PASS: quit button ended the application process.
- PASS: no WebView JavaScript errors observed.
- NOT VERIFIED: physical native dragging and drag on a second display scale; avoided controlling the user's mouse and changing display settings. Mocked browser interaction checks cover threshold handling, capture loss and interrupting a walk, but do not prove native window dragging.

Reproduction scripts: `native-qa.mjs` and `ui-check.mjs` in this directory. They require Playwright (installed temporarily with `npm install --no-save --package-lock=false playwright`) and Microsoft Edge. Run the Vite dev server for `ui-check.mjs`; pass the release executable path to `native-qa.mjs`.

## Installer QA — 2026-12-07 (second pass)

Installer: `Pawpaw_0.1.0_x64-setup.exe` (1.95 MiB, SHA-256 `658601AB8D5D7374D7A74A52E715C49A6C18FCED275F0B9836659420D1F8EEFC`). Tested on Hadi's own profile, not a clean profile.

- FIXED: first install showed a grey 1px border and rounded corners around the transparent window (Windows 11 shadow on undecorated windows). Set `"shadow": false` in `tauri.conf.json`; the window is now exactly 256x256 with no frame.
- PASS: silent install (`/S`) into `%LOCALAPPDATA%\Pawpaw` with a Start menu shortcut `Pawpaw.lnk`.
- PASS: launched from the Start shortcut with no dev server on port 1420; transparent over a dark window.
- PASS: `native-qa.mjs` against the installed exe: walk (x 104 to 154), click reaction then idle, quit button ends the process, no JS errors.
- PASS: silent uninstall removed the exe, the Start shortcut and the HKCU uninstall entry.
- NOT VERIFIED: clean user profile, transparency over a light window, physical drag, second display scale.

## Release v0.1.0 QA — 2026-12-07

Installer: `Pawpaw_0.1.0_x64-setup.exe` (2,055,675 bytes, SHA-256 `9DA1F58A2B7DF6C2519EBD67BAFD0CC00A54B0064BCB116DA9E086CD9D7AD8E6`). Window 96x96. Tested on Hadi's own profile.

- PASS: silent install, launch from Start shortcut, silent uninstall removes exe and shortcut.
- PASS: `typing-qa.mjs` on the installed exe: an injected Shift press switches to the typing sprite, back to idle after 3 s.
- PASS: `dizzy-qa.mjs`: shaking the window during a drag (via `set_position`) shows the dizzy sprite, which ends after 2.4 s.
- PASS: `native-qa.mjs`: walk, click reaction then idle, quit.
- CHANGED: the `WH_KEYBOARD_LL` hook never received key events in this session, while `GetLastInputInfo` did. Typing detection now polls `GetLastInputInfo` every 150 ms and counts input without cursor movement or mouse buttons as a key press. No hook; mouse-wheel scrolling also counts.
- NOT VERIFIED: physical drag and shake with a real mouse, real typing by hand, clean profile, second display scale.
