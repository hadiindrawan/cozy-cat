# Native macOS QA — v0.2.0

## Release v0.2.0 Universal `.dmg` Verification

- **Artifact:** `src-tauri/target/universal-apple-darwin/release/bundle/dmg/Pawpaw_0.2.0_universal.dmg`
- **Size:** `6,761,409` bytes (`6.45 MiB`)
- **SHA-256:** `e81ad2b036848a0f8d80748b1390719915a8b3ab3ad508128867b333e9a2e6f8`
- **Bundle metadata (`Pawpaw.app/Contents/Info.plist`):** `CFBundleShortVersionString = 0.2.0`, `CFBundleVersion = 0.2.0`, `LSMinimumSystemVersion = 13.0`
- **Universal binary (`lipo -info` on `Pawpaw.app/Contents/MacOS/pawpaw`):** `x86_64 arm64` (2-architecture universal Mach-O binary)

### Mounted `.dmg` Standalone Smoke Checks

- **PASS (`hdiutil attach -nobrowse -readonly` / `hdiutil detach`):** Mounted cleanly (`Pawpaw.app` + `Applications` symlink present, CRC32 checksums verified) and detached cleanly (`disk5` ejected).
- **PASS (Native Apple Silicon `arm64`):** Launched mounted `Pawpaw.app/Contents/MacOS/pawpaw` directly; remained alive after 3 seconds with `0` bytes stderr, then terminated cleanly via `SIGTERM`.
- **PASS (Rosetta 2 `x86_64`):** Launched `arch -x86_64` on mounted `Pawpaw.app/Contents/MacOS/pawpaw` directly; remained alive after 3 seconds with `0` bytes stderr, then terminated cleanly via `SIGTERM`.

### Full Automated Test Suite

- **PASS (`npm run build`):** `tsc --noEmit && vite build` succeeded with zero errors or warnings (`dist/assets/index-PFG261R-.css`, `dist/assets/index-Ccwgl_B-.js`).
- **PASS (`node .scratch/pawpaw-v0.2/behavior-engine-check.ts`):** `behavior-engine-check: PASS`.
- **PASS (`node .scratch/pawpaw-windows/shake-check.ts`):** `shake-check: PASS`.
- **PASS (`node .scratch/pawpaw-macos/retina-shake-check.ts`):** `retina-shake-check: PASS`.
- **PASS (`node .scratch/pawpaw-macos/retina-ui-check.mjs`):** `retina-ui-check: PASS` (headless Chrome CDP at `deviceScaleFactor: 2` and `1` over Vite + `__TAURI_INTERNALS__` mock).
- **PASS (`cargo test --manifest-path src-tauri/Cargo.toml`):** `19 passed; 0 failed; 0 ignored` (0 compiler warnings).
- **PASS (`cargo check --manifest-path src-tauri/Cargo.toml --target aarch64-apple-darwin`):** succeeded with 0 warnings.
- **PASS (`cargo check --manifest-path src-tauri/Cargo.toml --target x86_64-apple-darwin`):** succeeded with 0 warnings.

### Interactive macOS Desktop QA Checklist (Pending User Verification)

- [ ] Install `Pawpaw.app` from `Pawpaw_0.2.0_universal.dmg` into `/Applications` and launch it.
- [ ] Confirm Pawpaw appears in the macOS Menu Bar and is hidden from the macOS Dock, with no corner hover `×` button.
- [ ] Verify all Menu Bar actions: **Hide Pawpaw / Show Pawpaw**, **Feed Snack** (`happy` + snack bubble), **Pause Autonomous Behavior** (stops autonomous walking, curiosity, and auto-sleep while allowing direct clicks/petting/feeding/typing), **Launch at Login**, and **Quit**.
- [ ] Verify `state.json` persistence: drag Pawpaw to a new spot, quit and relaunch, and confirm it restores to the saved position (and falls back near primary bottom-right if an external monitor is disconnected).
- [ ] Verify Retina crispness, transparency over light/dark windows, Spaces visibility, drag + shake (`dizzy`), typing (`typing`), 5-minute OS-wide idle (`sleeping` + `Zzz`, mouse movement keeps asleep, typing/click/pet plays `waking`, drag wakes immediately), hover-rub head petting (`petting` + heart), 4+ rapid clicks (`grumpy`), and cursor curiosity (30–60s cooldown, ~300px radius, polite ~60px stop).
