# 06: Playful interactions — hover-rub petting, tray feeding, rapid-click teasing, and cursor curiosity

**What to build:** Deliver all four Pack C playful interactions end-to-end: gentle hover-rub over Pawpaw's upper half (head) without clicking triggers `petting` with a heart bubble; tray Feed Snack triggers `happy` with a snack/heart bubble; 4+ rapid clicks within 2 seconds triggers a brief `grumpy` reaction; and when idle, unpaused, and off a 30–60 second cooldown, Pawpaw notices the global cursor within ~300 logical pixels, faces it, and walks partway toward it, stopping politely ~60 logical pixels away.

**Blocked by:** 01: Prefactor frontend into a pure priority-ordered Behavior Engine, 02: Generate v0.2 pixel-art sprite sheets and bubble overlays, 03: Native tray / menu bar controls, background window policy, and Launch at Login

**Status:** ready-for-agent

- [ ] Moving the cursor gently back and forth over Pawpaw's upper half without clicking triggers `petting` + heart bubble without interfering with single clicks or drags.
- [ ] Clicking Feed Snack in the tray/menu bar plays `happy` + snack/heart bubble (respecting priority so it never interrupts an active drag/dizzy).
- [ ] 4 or more rapid clicks within 2 seconds triggers a brief `grumpy` reaction before returning to the resting state.
- [ ] Global cursor curiosity uses zero-permission cursor coordinates, respects a 30–60 second cooldown, activates within ~300 logical pixels when idle and unpaused, and stops ~60 logical pixels away from the cursor so it never blocks user clicks.
- [ ] Behavior Engine tests, Rust cursor-proximity tests, and DPR 1/2 browser UI checks verify all four interactions and their priority rules.
