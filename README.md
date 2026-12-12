# Pawpaw

A cozy pixel cat that lives on your desktop. Pawpaw is drawn from a photo of Hadi's cat and supports 64-bit Windows (x64) and macOS (Universal: Apple Silicon & Intel).

![Pawpaw on a Windows desktop: walking, reacting to a click, typing along on its tiny keyboard, and getting dizzy after a shake](docs/pawpaw-demo.gif)

## What Pawpaw does

- **Quiet background companion.** Pawpaw lives in your **macOS Menu Bar** or **Windows System Tray** (hidden from the macOS Dock and Windows taskbar, with no corner hover `×` button to get in the way) inside a transparent `96×96` always-on-top window.
- **Native Menu Bar / System Tray controls.** Click the Pawpaw icon in the menu bar or tray for **Show / Hide Pawpaw**, **Feed Snack**, **Pause Autonomous Behavior**, **Launch at Login**, and **Quit**.
- **Idles, wanders, and stays where you put it.** Pawpaw sits, blinks, wanders across your screen, and remembers its last position per monitor in a local `state.json` file (falling back safely near the bottom-right of your primary monitor if a display is disconnected).
- **Moves where you want.** Drag Pawpaw anywhere on screen, or shake while dragging to make it dizzy.
- **Types with you.** While you type in any app, Pawpaw types along on its tiny keyboard until 3 seconds after your last key.
- **Naps when you step away.** After 5 minutes with no OS-wide keyboard or mouse input (while unpaused), Pawpaw curls up in a `sleeping` animation with a floating `Zzz` bubble. Casual mouse movement elsewhere lets it keep sleeping; typing, clicking, or petting plays a brief `waking` stretch, and dragging wakes it right away.
- **Playful interactions:**
  - **Petting:** Gently rub your cursor back and forth over Pawpaw's head without clicking for a `petting` animation and floating heart bubble.
  - **Feed Snack:** Choose **Feed Snack** from the menu bar or system tray for a `happy` eating animation with a snack bubble.
  - **Rapid-click teasing:** Click Pawpaw 4 or more times within 2 seconds for a brief `grumpy` reaction.
  - **Cursor curiosity:** Every 30–60 seconds when idle and unpaused, if your cursor pauses within ~300 logical pixels, Pawpaw turns toward it and walks partway over — stopping politely ~60 logical pixels away so it never blocks your clicks.
- **Pause mode:** Toggle **Pause Autonomous Behavior** to stop autonomous walking, cursor curiosity, and auto-sleeping while still responding to direct clicks, petting, dragging, feeding, and typing.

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

Pawpaw never reads, logs, or transmits which keys you press, never captures your screen, and stores only local settings and per-monitor window coordinates in `state.json` inside your OS app-config directory. Nothing leaves your computer, and all probes degrade silently without prompting for OS permissions if an OS API is unavailable.

- **Windows:** Pawpaw does not install a keyboard hook. It uses `GetLastInputInfo` for OS-wide idle timing (triggering the 5-minute sleep cycle) and typing detection (input without mouse movement or mouse buttons counts as typing, so scrolling the mouse wheel can also make Pawpaw type), plus `GetCursorPos` to measure cursor proximity for cursor curiosity.
- **macOS:** Pawpaw uses zero-permission CoreGraphics timing (`CGEventSourceSecondsSinceLastEventType`) to detect key/modifier activity and OS-wide idle duration without reading key contents, plus `CGEventCreate`/`CGEventGetLocation` for cursor proximity.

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

Pawpaw is built with Tauri 2, React, TypeScript, and Rust. Automated GitHub Actions CI (`.github/workflows/ci-release.yml`) runs typechecking, frontend checks, `cargo test`, and builds both the Universal macOS `.dmg` and Windows x64 NSIS `-setup.exe` installer on every push to `main`, pull request, and `v*` tag. See the [development plan](docs/plan/init.md) for what comes next.
