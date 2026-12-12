# 01: Prefactor frontend into a pure priority-ordered Behavior Engine

**What to build:** Extract Pawpaw's existing behavior and animation transitions (`idle`, `walk`, `click`, `typing`, `dizzy`) out of the view component into a pure, framework-independent Behavior Engine with the full v0.2 priority stack (`dragging / dizzy` > `grumpy` > `petting / happy` > `click` > `waking` > `typing` > `walk / cursor-curiosity` > `sleeping` > `idle`) and Pause support, while preserving all current user-visible behavior identically.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] A pure Behavior Engine module owns state transitions, priority arbitration, and Pause semantics independently of React rendering.
- [x] Node unit tests cover priority interrupts, Pause blocking autonomous states while preserving direct interactions and typing, and recovery back to the resting state (`typing` or `idle`).
- [x] Existing v0.1 interactions (idle, walk, click, drag, shake-to-dizzy, typing) continue to pass all existing frontend and Retina UI checks with zero regressions.
- [x] TypeScript typechecking and production frontend build pass cleanly.
