# Pawpaw

A cozy pixel cat that lives on your desktop. Pawpaw is drawn from a photo of Hadi's cat and supports 64-bit Windows (x64) and macOS (Universal: Apple Silicon & Intel).

![Pawpaw on a Windows desktop: walking, reacting to a click, typing along on its tiny keyboard, and getting dizzy after a shake](docs/pawpaw-demo.gif)

## What Pawpaw does

- **Idles and wanders.** Pawpaw sits, blinks, and now and then walks along your screen.
- **Reacts to clicks.** Click Pawpaw for a little reaction.
- **Moves where you want.** Drag Pawpaw anywhere on the screen.
- **Types with you.** While you type in any app, Pawpaw types on its tiny keyboard, until 3 seconds after your last key.
- **Gets dizzy.** Shake Pawpaw while dragging and it sees stars.
- **Quits easily.** Hover over Pawpaw and click the × button.

Pawpaw stays above your other windows in a small transparent window, 96 by 96 pixels.

## Install on macOS

1. Open the [latest release](https://github.com/hadiindrawan/cozy-cat/releases/latest).
2. Under **Assets**, download the Universal `.dmg` file (supports both Apple Silicon and Intel Macs).
3. Open the downloaded `.dmg` and drag **Pawpaw** into **Applications**.
4. Launch **Pawpaw** from **Applications** or **Launchpad**.

The app is not code-signed or notarized yet, so macOS Gatekeeper may block the first launch. If warned, dismiss the dialog, open **System Settings → Privacy & Security**, click **Open Anyway** next to Pawpaw, and confirm **Open**.

## Install on Windows

1. Open the [latest release](https://github.com/hadiindrawan/cozy-cat/releases/latest).
2. Under **Assets**, download the file ending in `-setup.exe`.
3. Run the downloaded file and follow the installer.
4. Open the **Start** menu, search for **Pawpaw**, and run it. Pawpaw appears on your desktop.

The installer is not code-signed yet, so Windows SmartScreen may warn you. Select **More info**, then **Run anyway**.

## Privacy

Pawpaw never reads, logs, or transmits which keys you press. Nothing leaves your computer.

- **Windows:** Pawpaw does not install a keyboard hook and only asks Windows (`GetLastInputInfo`) when the last input happened. Input without mouse movement or mouse buttons counts as typing, so scrolling the mouse wheel can also make Pawpaw type.
- **macOS:** Pawpaw uses CoreGraphics timing (`CGEventSourceSecondsSinceLastEventType`) to check how recently a key or modifier event occurred, without reading key contents and with zero OS permissions required. If timing telemetry is unavailable, Pawpaw falls back silently and keeps running without typing reactions.

## Build from source

### macOS (Universal: Apple Silicon & Intel)

Requires Xcode Command Line Tools, Node.js (matching the Vite version in `package-lock.json`), and stable Rust with both `aarch64-apple-darwin` and `x86_64-apple-darwin` targets (`rustup target add aarch64-apple-darwin x86_64-apple-darwin`).

1. Run `npm ci` in the repository folder.
2. Run `npm run tauri dev` to open Pawpaw for development.
3. Close the dev session, then run `npx tauri build --target universal-apple-darwin --bundles dmg`.
4. Find the Universal disk image in `src-tauri/target/universal-apple-darwin/release/bundle/dmg/`.

### Windows (x64)

On Windows x64, use PowerShell with a Node version that meets the Vite version in the lockfile, stable Rust for MSVC, Microsoft C++ Build Tools with a Windows SDK, and WebView2. See the [Windows setup notes](docs/plan/init.md#build-on-hadis-pc).

1. Run `npm ci` in the repository folder.
2. Run `npm run tauri dev` to open Pawpaw for development.
3. Close the dev session, then run `npx tauri build --bundles nsis`. In Windows PowerShell 5.1, `npm run tauri build -- --bundles nsis` fails because PowerShell drops the `--`.
4. Find the installer in `src-tauri/target/release/bundle/nsis/`.

Pawpaw is built with Tauri 2, React, TypeScript, and Rust. See the [development plan](docs/plan/init.md) for what comes next.
