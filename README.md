# Pawpaw

A cozy pixel cat that lives on your desktop. Pawpaw is drawn from a photo of Hadi's cat, and the first release targets 64-bit Windows (x64).

![Pawpaw on a Windows desktop: walking, reacting to a click, typing along on its tiny keyboard, and getting dizzy after a shake](docs/pawpaw-demo.gif)

## What Pawpaw does

- **Idles and wanders.** Pawpaw sits, blinks, and now and then walks along your screen.
- **Reacts to clicks.** Click Pawpaw for a little reaction.
- **Moves where you want.** Drag Pawpaw anywhere on the screen.
- **Types with you.** While you type in any app, Pawpaw types on its tiny keyboard, until 3 seconds after your last key.
- **Gets dizzy.** Shake Pawpaw while dragging and it sees stars.
- **Quits easily.** Hover over Pawpaw and click the × button.

Pawpaw stays above your other windows in a small transparent window, 96 by 96 pixels.

## Install on Windows

1. Open the [latest release](https://github.com/hadiindrawan/cozy-cat/releases/latest).
2. Under **Assets**, download the file ending in `-setup.exe`.
3. Run the downloaded file and follow the installer.
4. Open the **Start** menu, search for **Pawpaw**, and run it. Pawpaw appears on your desktop.

The installer is not code-signed yet, so Windows SmartScreen may warn you. Select **More info**, then **Run anyway**.

## Privacy

Pawpaw does not install a keyboard hook and never reads which keys you press. It only asks Windows when the last input happened. Input without mouse movement or mouse buttons counts as typing, so scrolling the mouse wheel can also make Pawpaw type. Nothing leaves your computer.

## Build from source

On Windows x64, use PowerShell with a Node version that meets the Vite version in the lockfile, stable Rust for MSVC, Microsoft C++ Build Tools with a Windows SDK, and WebView2. See the [Windows setup notes](docs/plan/init.md#build-on-hadis-pc).

1. Run `npm ci` in the repository folder.
2. Run `npm run tauri dev` to open Pawpaw for development.
3. Close the dev session, then run `npx tauri build --bundles nsis`. In Windows PowerShell 5.1, `npm run tauri build -- --bundles nsis` fails because PowerShell drops the `--`.
4. Find the installer in `src-tauri/target/release/bundle/nsis/`.

Pawpaw is built with Tauri 2, React, TypeScript, and Rust. See the [development plan](docs/plan/init.md) for what comes next.
