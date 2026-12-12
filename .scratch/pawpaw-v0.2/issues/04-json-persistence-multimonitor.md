# 04: Local JSON persistence and multi-monitor position recovery

**What to build:** Persist Pawpaw's last window position per monitor along with paused, hidden, and launch-at-login preferences in a lightweight JSON file in the OS app-data directory. Restore saved state on startup, debounce position writes after drags settle, recover cleanly from missing or corrupted JSON files, and fall back to a safe visible position near the bottom-right of the primary monitor whenever a saved monitor is disconnected or saved coordinates fall off-screen.

**Blocked by:** 03: Native tray / menu bar controls, background window policy, and Launch at Login

**Status:** ready-for-agent

- [x] Dragging Pawpaw to a new spot persists its position for the active monitor after the drag settles (without writing on every frame during drag or walk).
- [x] Paused, hidden, and launch-at-login preferences persist across restarts and sync with tray menu checkmarks on startup.
- [x] If the saved monitor is disconnected or coordinates fall outside all active displays on launch, Pawpaw opens safely near the bottom-right of the primary monitor while preserving saved entries for disconnected monitors.
- [x] Missing or corrupted JSON state files recover silently to safe defaults without crashing.
- [x] Rust unit tests cover JSON round-trip persistence, corrupt-file recovery, per-monitor position preservation, and off-screen/disconnected-monitor fallback geometry.
