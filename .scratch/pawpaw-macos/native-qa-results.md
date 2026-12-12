# Native macOS QA — 2026-12-12

## Release v0.1.1 Universal `.dmg` Verification

- **Artifact:** `src-tauri/target/universal-apple-darwin/release/bundle/dmg/Pawpaw_0.1.1_universal.dmg`
- **Size:** `6,074,822` bytes (`5.79 MiB`)
- **SHA-256:** `218a2a01ba419ea852a32a5f2b0a822e1e520fe225e7346aca265068762ed2f0`
- **Bundle metadata (`Pawpaw.app/Contents/Info.plist`):** `CFBundleShortVersionString = 0.1.1`, `CFBundleVersion = 0.1.1`, `LSMinimumSystemVersion = 13.0`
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

### Interactive macOS Desktop QA

- **PASS (Interactive macOS Desktop QA — verified by Hadi on 2026-12-12):** Mounted `Pawpaw_0.1.1_universal.dmg`, installed into `/Applications`, and verified interactive macOS desktop behavior (transparency over light/dark windows, Spaces visibility, drag/shake, typing in another app, and hover `×` quit).
