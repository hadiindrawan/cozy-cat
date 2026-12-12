# 05: 5-minute OS-wide idle sleep and wake cycle

**What to build:** Extend the cross-platform Rust activity monitor to track OS-wide keyboard and mouse idle duration using zero-permission OS APIs on macOS and Windows. After 5 minutes of no OS-wide input (when unpaused), Pawpaw curls up in its `sleeping` animation with a `Zzz` bubble. Casual mouse movement elsewhere keeps Pawpaw asleep; typing or direct Pawpaw interaction (click/pet) plays a brief `waking` stretch before transitioning to typing or idle, while dragging wakes Pawpaw immediately.

**Blocked by:** 01: Prefactor frontend into a pure priority-ordered Behavior Engine, 02: Generate v0.2 pixel-art sprite sheets and bubble overlays

**Status:** ready-for-agent

- [ ] Cross-platform OS-wide idle detection uses zero-permission APIs on macOS and Windows and degrades silently if unavailable.
- [ ] 5 minutes of OS-wide inactivity transitions an unpaused Pawpaw to `sleeping` with the `Zzz` bubble; paused Pawpaw does not auto-sleep.
- [ ] Casual mouse movement outside Pawpaw does not wake a sleeping Pawpaw.
- [ ] Typing or clicking/petting a sleeping Pawpaw plays `waking` before transitioning to `typing` or `idle`; dragging wakes immediately without waiting for `waking`.
- [ ] Rust unit tests on the sampler seam, Behavior Engine unit tests, and frontend UI checks verify sleep entry, mouse-ignore while sleeping, wake transitions, and unavailable-probe fallback.
