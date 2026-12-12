# Native macOS QA — 2026-12-12

## Release v0.1.1 Universal `.dmg` Verification

- **Artifact:** `src-tauri/target/universal-apple-darwin/release/bundle/dmg/Pawpaw_0.1.1_universal.dmg`
- **Size:** `6,080,856` bytes (`5.80 MiB`)
- **SHA-256:** `db6f9a31361cec80e9c886fef8616800aa10759c274fe08efdb47074c0b6a952`
- **Bundle metadata (`Pawpaw.app/Contents/Info.plist`):** `CFBundleShortVersionString = 0.1.1`, `CFBundleVersion = 0.1.1`
- **Universal binary (`lipo -info` on `Pawpaw.app/Contents/MacOS/pawpaw`):** `x86_64 arm64` (`Mach-O universal binary with 2 architectures`)

### Mounted `.dmg` Standalone Smoke Checks (no dev server on port 1420)

- **PASS (`hdiutil attach` / `hdiutil detach`):** Mounted read-only at `/Volumes/Pawpaw` (`Pawpaw.app` + `Applications` symlink present), verified CRC32 checksums, and detached cleanly (`disk4` ejected).
- **PASS (Native Apple Silicon `arm64`):** Launched `/Volumes/Pawpaw/Pawpaw.app/Contents/MacOS/pawpaw` directly with port `1420` free; remained alive after 3 seconds with empty stderr, then terminated cleanly via `SIGTERM`.
- **PASS (Rosetta 2 `x86_64`):** Launched `arch -x86_64 /Volumes/Pawpaw/Pawpaw.app/Contents/MacOS/pawpaw` directly with port `1420` free (`com.apple.pkg.RosettaUpdateAuto` installed); remained alive after 3 seconds with empty stderr, then terminated cleanly via `SIGTERM`.

### Full Automated Test Suite

- **PASS (`npm run build`):** `tsc --noEmit && vite build` succeeded (`dist/assets/index-CEE3Vhov.css`, `dist/assets/index-Bwr7Maaf.js`).
- **PASS (`node .scratch/pawpaw-windows/shake-check.ts`):** `shake-check: PASS`.
- **PASS (`node .scratch/pawpaw-macos/retina-shake-check.ts`):** `retina-shake-check: PASS`.
- **PASS (`node .scratch/pawpaw-macos/retina-ui-check.mjs`):** `retina-ui-check: PASS` (headless Chrome CDP at `deviceScaleFactor: 2` over Vite + `__TAURI_INTERNALS__` mock).
- **PASS (`cargo test` in `src-tauri/`):** `6 passed; 0 failed; 0 ignored` (`key_activity_transitions_false_to_true_once`, `continued_key_activity_extends_window_without_duplicate_emissions`, `three_seconds_of_inactivity_transitions_true_to_false_once`, `unavailable_probe_degrades_silently_and_times_out_if_previously_typing`, `monitor_seam_wires_sampler_closure_to_typing_state`, `macos_probe_validation_and_activity_detection`).

### Manual Checks Still Pending

- **NOT VERIFIED (Manual macOS Desktop GUI QA):** Visual transparency over light and dark windows, always-on-top across macOS desktop Spaces, Dock icon presence, interactive click/drag/shake-to-dizzy feel, live typing animation while typing in another macOS app, hover `×` quit button, and interactive Rosetta 2 desktop GUI QA.
- **NOT VERIFIED (Release Publishing):** Dragging `Pawpaw.app` into `/Applications` with Gatekeeper **Open Anyway** flow and uploading `Pawpaw_0.1.1_universal.dmg` to GitHub Release `v0.1.1`.
