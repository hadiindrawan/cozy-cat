# 07: Cross-platform GitHub Actions CI, v0.2.0 version bump, README update, and local macOS QA

**What to build:** Add a GitHub Actions workflow (`macos-latest` Universal `.dmg` + `windows-latest` x64 NSIS `-setup.exe`) that runs typechecking, frontend tests, Rust unit tests, and release bundling on both platforms. Bump application version to `0.2.0`, update the README with all v0.2 features and privacy notes, run the full automated test suite, and build and smoke-test the local macOS Universal `.dmg`.

**Blocked by:** 04: Local JSON persistence and multi-monitor position recovery, 05: 5-minute OS-wide idle sleep and wake cycle, 06: Playful interactions — hover-rub petting, tray feeding, rapid-click teasing, and cursor curiosity

**Status:** ready-for-agent

- [x] GitHub Actions workflow runs typecheck, frontend tests, `cargo test`, and builds both the macOS Universal `.dmg` and Windows x64 NSIS `-setup.exe` bundles.
- [x] Version is bumped to `0.2.0` consistently across frontend and backend manifests.
- [x] README documents tray/menu bar controls, sleep/wake, petting, feeding, teasing, cursor curiosity, launch at login, and updated privacy notes for both macOS and Windows.
- [x] Full local automated test suite passes with zero warnings or errors.
- [x] Local Universal macOS `.dmg` builds cleanly (`x86_64` + `arm64`, `minimumSystemVersion: 13.0`), passes native and Rosetta 2 smoke launches, and QA results are recorded in the feature directory.
