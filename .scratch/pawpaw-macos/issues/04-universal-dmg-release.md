# 04: Universal macOS DMG build, Rosetta 2 QA, and v0.1.1 release

**What to build:** Bump Pawpaw to version 0.1.1, build an unsigned Universal macOS `.dmg` (supporting Apple Silicon and Intel) locally on macOS, verify the packaged standalone app end-to-end from the mounted `.dmg` under both native Apple Silicon and Rosetta 2 (`x86_64`), update the README with macOS install, Gatekeeper, privacy, and build-from-source instructions, and publish the tested `.dmg` to GitHub Release `v0.1.1`.

**Blocked by:** 02: Verify and fix Retina display walking, drag, and shake-to-dizzy, 03: macOS privacy-first typing detection with silent fallback

**Status:** ready-for-human

- [x] Application version is bumped to `0.1.1` across frontend and backend manifests.
- [x] Local macOS build produces an unsigned Universal `.dmg` containing both `aarch64` and `x86_64` slices.
- [x] Mounting the `.dmg` and launching the standalone `.app` with no dev server running passes end-to-end QA on native Apple Silicon (transparency over light/dark windows, Spaces visibility, Dock icon, idle, walk, click, drag, shake-to-dizzy, live typing, and hover × quit).
- [x] Launching the standalone `.app` under Rosetta 2 (`x86_64`) passes the same core smoke checks.
- [x] README documents macOS `.dmg` installation, unsigned Gatekeeper workaround, macOS typing privacy model, and macOS build-from-source commands, while preserving Windows documentation.
- [x] Tested Universal `.dmg` is published under GitHub Release `v0.1.1` with QA results recorded in the feature directory.

## Comments

- **Version bump (`0.1.1`):** Updated `package.json`, `package-lock.json` (root package version), `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, and `src-tauri/tauri.conf.json`.
- **README (`README.md`):** Added macOS Universal `.dmg` install + Gatekeeper (**System Settings → Privacy & Security → Open Anyway**) steps, macOS CoreGraphics (`CGEventSourceSecondsSinceLastEventType`) zero-permission privacy documentation with silent fallback, and macOS Universal build-from-source instructions while keeping all Windows documentation intact.
- **Universal `.dmg` build & verification:** Built `src-tauri/target/universal-apple-darwin/release/bundle/dmg/Pawpaw_0.1.1_universal.dmg` (`6,080,856` bytes / `5.80 MiB`, SHA-256 `db6f9a31361cec80e9c886fef8616800aa10759c274fe08efdb47074c0b6a952`). Verified `lipo -info` shows `x86_64 arm64`, `Info.plist` reports `0.1.1`, and mounted standalone smoke launches (`native-arm64` and `arch -x86_64` under Rosetta 2, no dev server on port `1420`) both stayed alive cleanly for 3s with empty stderr before `SIGTERM` and clean `hdiutil detach`.
- **Automated suite:** `npm run build`, `shake-check.ts`, `retina-shake-check.ts`, `retina-ui-check.mjs`, and `cargo test` (`6 passed; 0 failed`) all passed.
- **Final Release Verification:** Rebuilt `Pawpaw_0.1.1_universal.dmg` with `minimumSystemVersion: "13.0"` (`6,074,822` bytes / `5.79 MiB`, SHA-256 `218a2a01ba419ea852a32a5f2b0a822e1e520fe225e7346aca265068762ed2f0`). Interactive macOS desktop QA confirmed by Hadi on 2026-12-12; published to GitHub Release `v0.1.1`.
