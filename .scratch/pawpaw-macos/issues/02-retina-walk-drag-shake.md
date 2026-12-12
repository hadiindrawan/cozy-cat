# 02: Verify and fix Retina display walking, drag, and shake-to-dizzy

**What to build:** On macOS Retina (2×) displays, Pawpaw's horizontal walking stays strictly within monitor bounds at a natural speed, dragging Pawpaw moves smoothly without firing a click reaction and interrupts any in-progress walk, and shaking Pawpaw back and forth while dragging triggers the 2.4-second dizzy animation without false triggers on steady drags.

**Blocked by:** 01: Launch transparent Pawpaw window on macOS across Spaces

**Status:** ready-for-human

- [x] Automated frontend tests on the existing Tauri bridge seam verify walking bounds, step size, click/drag separation, walk interruption, and shake-to-dizzy thresholds under 2× Retina display geometry.
- [ ] Pixel-art sprites render crisply with nearest-neighbor scaling on Retina displays without blurriness.
- [ ] Physical mouse dragging on macOS moves Pawpaw smoothly without triggering the click reaction and settles cleanly when released.
- [ ] Shaking Pawpaw during a drag triggers the dizzy animation for ~2.4 seconds and returns to the resting state, while a normal steady drag does not trigger dizzy.
- [ ] Horizontal walking turns around cleanly at both left and right monitor edges on Retina displays.

## Comments

- Audited `src/App.tsx`, `src/shake.ts`, and `src/style.css` for 2× Retina (`scaleFactor: 2`) behavior:
  - Fixed `createShakeDetector(scaleFactor = 1)` in `src/shake.ts` to scale `MIN_STEP` (`6` logical px) by `scaleFactor` (clamped with `Math.max(1, Number.isFinite(scaleFactor) ? scaleFactor : 1)`), and updated `src/App.tsx` to pass `window.devicePixelRatio || 1` when starting a drag. Because `appWindow.onMoved` reports physical coordinates, unscaled `MIN_STEP = 6` was only `3` logical pt on 2× Retina and caused small drag wobble (`8` physical px / `4` pt) to false-trigger dizzy.
  - Verified `src/App.tsx` walking math uses `PhysicalPosition` and scales step size (`2 * monitor.scaleFactor`) and turn-around lookahead (`80 * monitor.scaleFactor`) within `[monitor.position.x, monitor.position.x + monitor.size.width - size.width]`, while `DRAG_DISTANCE = 5` uses logical `PointerEvent.screenX`/`screenY` and `onPointerDown` increments `walkVersion` to interrupt active walks.
  - Verified `src/style.css` applies `image-rendering: pixelated` on `.sprite` (`96px × 96px`).
- Added `.scratch/pawpaw-macos/retina-shake-check.ts` and `.scratch/pawpaw-macos/retina-ui-check.mjs` (headless Chrome CDP at `deviceScaleFactor: 2` over Vite + `__TAURI_INTERNALS__` mock with `3024×1964` 2× monitor).
- Ran `node .scratch/pawpaw-windows/shake-check.ts`, `node .scratch/pawpaw-macos/retina-shake-check.ts`, `npm run build`, and `node .scratch/pawpaw-macos/retina-ui-check.mjs` — all passed.
- Remaining visual/physical macOS desktop checks (live WKWebView Retina sprite crispness, physical mouse drag/shake feel, and real monitor edge turn-around) await interactive GUI QA on macOS.
