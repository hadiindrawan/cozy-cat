# 01: Launch transparent Pawpaw window on macOS across Spaces

**What to build:** Running Pawpaw natively on macOS opens the companion in a 96×96 logical-pixel transparent, frameless, shadowless, always-on-top window with a Dock icon and visibility across all macOS desktop Spaces. Pawpaw idles, walks horizontally, reacts to clicks (and Enter/Space), and quits cleanly via the hover × button, while keeping the existing Windows configuration and build intact.

**Blocked by:** None (can start immediately)

**Status:** ready-for-human

- [x] Pawpaw launches natively in dev mode on macOS with no JavaScript or Rust runtime errors.
- [ ] The window renders at 96×96 logical pixels with a genuine transparent background, no title bar, no border, and no drop shadow over both light and dark windows.
- [ ] Pawpaw stays always-on-top of normal macOS application windows and remains visible when switching between desktop Spaces.
- [ ] Pawpaw displays a Dock icon while running and uses standard Tauri window activation behavior on click.
- [ ] Idle animation, horizontal walking, click reaction (returning to idle), and the hover-revealed × quit button all work on macOS.
- [x] Existing Windows bundle and window configuration remain intact with no regressions.

## Comments

- Configured `src-tauri/tauri.conf.json` (`app.macOSPrivateApi: true`, `visibleOnAllWorkspaces: true` on `main`, `bundle.targets: ["dmg", "nsis"]`) and `src-tauri/Cargo.toml` (`tauri` feature `macos-private-api`), and generated `src-tauri/gen/schemas/macOS-schema.json`.
- Verified `npm run build`, `cargo check` (`aarch64-apple-darwin` and `x86_64-apple-darwin`), `cargo build`, `CI=true npx tauri build --debug` (`Pawpaw_0.1.0_aarch64.dmg`), native binary smoke launch (`./src-tauri/target/debug/pawpaw`), and `npm run tauri dev` launch/clean shutdown.
- Remaining visual/interactive macOS desktop checks (transparent rendering over light/dark windows, Spaces switching, Dock icon, click/hover `×` quit) await interactive GUI QA on macOS.
