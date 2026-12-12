# 02: Generate v0.2 pixel-art sprite sheets and bubble overlays

**What to build:** Extend the Python pixel-sprite pipeline to generate `sleeping`, `waking`, `petting`, `happy`, and `grumpy` 96×96 transparent sprite sheets plus crisp pixel bubble overlays (`Zzz`, heart, snack) matching Pawpaw's existing silhouette, ground-contact pivot, and 10-color character design palette, and wire them into the frontend renderer so every new state and bubble displays cleanly without clipping or stealing pointer events.

**Blocked by:** None (can start immediately)

**Status:** ready-for-human

- [x] Sprite sheets for `sleeping`, `waking`, `petting`, `happy`, and `grumpy` are generated on a 96×96 transparent frame grid with nearest-neighbor crispness and Pawpaw's 10-color palette.
- [x] Looping animations (`sleeping`, `petting`) loop seamlessly and one-shot/reaction animations (`waking`, `happy`, `grumpy`) play cleanly without visual jumps.
- [x] Pixel-art bubble overlays (`Zzz`, heart, snack) render cleanly within the companion viewport without clipping at window edges and with pointer events disabled so they never block interaction.
- [x] Production frontend build passes with all new sprite and bubble assets bundled.

## Comments

- Added `.scratch/pawpaw-v0.2/generate-v02-sprites.py` following the repo's `64×64` logical grid stored at `2x` (`128×128` per frame -> `512×128` 4-frame sheets, matching `click.png`, `typing.png`, and `dizzy.png`, with `y=55` / `y=112` 2x ground baseline) and `16×16` logical bubbles stored at `2x` (`32×32`).
- Generated `public/sprites/{sleeping,waking,petting,happy,grumpy}.png` (`512×128` RGBA) and `public/sprites/{bubble-zzz,bubble-heart,bubble-snack}.png` (`32×32` RGBA).
- Updated `src/style.css` with `.sleeping`, `.waking`, `.petting`, `.happy`, `.grumpy` (`384px 96px`, `steps(4)`), `.bubble`, `.bubble-zzz`, `.bubble-heart`, `.bubble-snack` (`24×24` CSS inside the `96×96` `.companion` top margin, `pointer-events: none`), keeping all existing v0.1 classes intact.
- Verified with `/opt/homebrew/bin/python3.14 .scratch/pawpaw-v0.2/generate-v02-sprites.py` and `npm run build` (`tsc --noEmit && vite build`).
