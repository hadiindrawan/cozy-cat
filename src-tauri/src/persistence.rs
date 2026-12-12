use std::collections::BTreeMap;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::Manager;

const STATE_FILE_NAME: &str = "state.json";
const FALLBACK_MARGIN_RIGHT_LOGICAL: f64 = 24.0;
const FALLBACK_MARGIN_BOTTOM_LOGICAL: f64 = 48.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct SavedPosition {
    pub x: i32,
    pub y: i32,
}

#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct PersistedState {
    pub paused: bool,
    pub hidden: bool,
    pub launch_at_login: bool,
    pub last_monitor_id: Option<String>,
    pub positions: BTreeMap<String, SavedPosition>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct MonitorRect {
    pub id: String,
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub scale_factor: f64,
    pub is_primary: bool,
}

pub struct PersistenceStore {
    path: Option<PathBuf>,
    state: Mutex<PersistedState>,
}

impl PersistenceStore {
    pub fn new(path: Option<PathBuf>, initial: PersistedState) -> Self {
        Self {
            path,
            state: Mutex::new(initial),
        }
    }

    pub fn snapshot(&self) -> PersistedState {
        self.state
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .clone()
    }

    pub fn update_and_save<F>(&self, update: F)
    where
        F: FnOnce(&mut PersistedState),
    {
        let mut guard = self.state.lock().unwrap_or_else(|e| e.into_inner());
        update(&mut guard);
        if let Some(ref path) = self.path {
            if let Err(err) = save_state(path, &guard) {
                eprintln!("Pawpaw failed to save state to {}: {err}", path.display());
            }
        }
    }
}

pub fn state_file_path(app: &tauri::AppHandle) -> Option<PathBuf> {
    app.path()
        .app_config_dir()
        .or_else(|_| app.path().app_data_dir())
        .ok()
        .map(|dir| dir.join(STATE_FILE_NAME))
}

pub fn monitor_id(name: Option<&str>, x: i32, y: i32, width: u32, height: u32) -> String {
    let clean_name = name
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("display");
    format!("{clean_name}:{width}x{height}@{x},{y}")
}

pub fn collect_monitors(window: &tauri::WebviewWindow) -> Vec<MonitorRect> {
    let primary_id = window
        .primary_monitor()
        .ok()
        .flatten()
        .map(|m| {
            let pos = m.position();
            let size = m.size();
            monitor_id(
                m.name().map(String::as_str),
                pos.x,
                pos.y,
                size.width,
                size.height,
            )
        });

    window
        .available_monitors()
        .unwrap_or_default()
        .into_iter()
        .map(|m| {
            let pos = m.position();
            let size = m.size();
            let id = monitor_id(
                m.name().map(String::as_str),
                pos.x,
                pos.y,
                size.width,
                size.height,
            );
            let is_primary = primary_id.as_ref().is_some_and(|p| p == &id);
            MonitorRect {
                id,
                x: pos.x,
                y: pos.y,
                width: size.width,
                height: size.height,
                scale_factor: m.scale_factor(),
                is_primary,
            }
        })
        .collect()
}

pub fn load_state(path: &Path) -> PersistedState {
    let Ok(raw) = fs::read_to_string(path) else {
        return PersistedState::default();
    };
    serde_json::from_str::<PersistedState>(&raw).unwrap_or_default()
}

pub fn save_state(path: &Path, state: &PersistedState) -> io::Result<()> {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent)?;
        }
    }
    let json = serde_json::to_string_pretty(state).map_err(io::Error::other)?;
    let mut tmp_name = path
        .file_name()
        .unwrap_or_else(|| std::ffi::OsStr::new("state.json"))
        .to_os_string();
    tmp_name.push(".tmp");
    let tmp_path = path.with_file_name(tmp_name);
    fs::write(&tmp_path, json)?;
    if let Err(err) = fs::rename(&tmp_path, path) {
        let _ = fs::remove_file(&tmp_path);
        return Err(err);
    }
    Ok(())
}

fn contains_point(monitor: &MonitorRect, px: i32, py: i32) -> bool {
    let right = monitor.x.saturating_add(monitor.width as i32);
    let bottom = monitor.y.saturating_add(monitor.height as i32);
    px >= monitor.x && px < right && py >= monitor.y && py < bottom
}

fn clamp_to_monitor(x: i32, y: i32, window_size: (u32, u32), monitor: &MonitorRect) -> (i32, i32) {
    let max_x = monitor
        .x
        .saturating_add((monitor.width as i32 - window_size.0 as i32).max(0));
    let max_y = monitor
        .y
        .saturating_add((monitor.height as i32 - window_size.1 as i32).max(0));
    (x.clamp(monitor.x, max_x), y.clamp(monitor.y, max_y))
}

fn primary_fallback_position(
    monitors: &[MonitorRect],
    window_size: (u32, u32),
) -> Option<(i32, i32)> {
    let primary = monitors
        .iter()
        .find(|m| m.is_primary)
        .or_else(|| monitors.first())?;
    let scale = if primary.scale_factor.is_finite() && primary.scale_factor > 0.0 {
        primary.scale_factor
    } else {
        1.0
    };
    let margin_right = (FALLBACK_MARGIN_RIGHT_LOGICAL * scale).round() as i32;
    let margin_bottom = (FALLBACK_MARGIN_BOTTOM_LOGICAL * scale).round() as i32;
    let raw_x = primary
        .x
        .saturating_add(primary.width as i32)
        .saturating_sub(window_size.0 as i32)
        .saturating_sub(margin_right);
    let raw_y = primary
        .y
        .saturating_add(primary.height as i32)
        .saturating_sub(window_size.1 as i32)
        .saturating_sub(margin_bottom);
    Some(clamp_to_monitor(raw_x, raw_y, window_size, primary))
}

pub fn resolve_startup_position(
    state: &PersistedState,
    monitors: &[MonitorRect],
    window_size: (u32, u32),
) -> Option<(i32, i32)> {
    if monitors.is_empty() {
        return None;
    }

    if let Some(ref last_id) = state.last_monitor_id {
        if let Some(monitor) = monitors.iter().find(|m| &m.id == last_id) {
            if let Some(saved) = state.positions.get(last_id) {
                let cx = saved.x.saturating_add((window_size.0 as i32) / 2);
                let cy = saved.y.saturating_add((window_size.1 as i32) / 2);
                if contains_point(monitor, cx, cy) {
                    return Some(clamp_to_monitor(saved.x, saved.y, window_size, monitor));
                }
            }
        }
    }

    primary_fallback_position(monitors, window_size)
}

fn distance_sq_to_monitor(monitor: &MonitorRect, px: i32, py: i32) -> i64 {
    let max_x = monitor.x.saturating_add((monitor.width as i32).saturating_sub(1).max(0));
    let max_y = monitor.y.saturating_add((monitor.height as i32).saturating_sub(1).max(0));
    let clamped_x = px.clamp(monitor.x, max_x) as i64;
    let clamped_y = py.clamp(monitor.y, max_y) as i64;
    let dx = px as i64 - clamped_x;
    let dy = py as i64 - clamped_y;
    dx * dx + dy * dy
}

pub fn record_position(
    state: &mut PersistedState,
    monitors: &[MonitorRect],
    x: i32,
    y: i32,
    window_size: (u32, u32),
) {
    if monitors.is_empty() {
        return;
    }
    let cx = x.saturating_add((window_size.0 as i32) / 2);
    let cy = y.saturating_add((window_size.1 as i32) / 2);

    let target = monitors
        .iter()
        .find(|m| contains_point(m, cx, cy))
        .or_else(|| {
            monitors
                .iter()
                .min_by_key(|m| distance_sq_to_monitor(m, cx, cy))
        });

    if let Some(monitor) = target {
        state.last_monitor_id = Some(monitor.id.clone());
        state
            .positions
            .insert(monitor.id.clone(), SavedPosition { x, y });
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    struct TempDirGuard {
        path: PathBuf,
    }

    impl TempDirGuard {
        fn new(name: &str) -> Self {
            let nanos = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map(|d| d.as_nanos())
                .unwrap_or(0);
            let path = std::env::temp_dir().join(format!(
                "pawpaw-persistence-test-{name}-{}-{nanos}",
                std::process::id()
            ));
            fs::create_dir_all(&path).expect("create temp dir");
            Self { path }
        }
    }

    impl Drop for TempDirGuard {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.path);
        }
    }

    fn primary_monitor() -> MonitorRect {
        let id = monitor_id(Some("Built-in Retina Display"), 0, 0, 3024, 1964);
        MonitorRect {
            id,
            x: 0,
            y: 0,
            width: 3024,
            height: 1964,
            scale_factor: 2.0,
            is_primary: true,
        }
    }

    fn external_monitor() -> MonitorRect {
        let id = monitor_id(Some("DELL U2723QE"), 3024, 0, 2560, 1440);
        MonitorRect {
            id,
            x: 3024,
            y: 0,
            width: 2560,
            height: 1440,
            scale_factor: 1.0,
            is_primary: false,
        }
    }

    #[test]
    fn json_round_trip_save_and_load_preserves_all_fields() {
        let dir = TempDirGuard::new("roundtrip");
        let path = dir.path.join("nested").join("state.json");

        let primary = primary_monitor();
        let external = external_monitor();
        let mut positions = BTreeMap::new();
        positions.insert(primary.id.clone(), SavedPosition { x: 420, y: 810 });
        positions.insert(external.id.clone(), SavedPosition { x: 3400, y: 220 });

        let original = PersistedState {
            paused: true,
            hidden: true,
            launch_at_login: true,
            last_monitor_id: Some(external.id.clone()),
            positions,
        };

        save_state(&path, &original).expect("save_state should succeed");
        let loaded = load_state(&path);
        assert_eq!(loaded, original);
    }

    #[test]
    fn missing_and_corrupted_json_recover_to_defaults() {
        let dir = TempDirGuard::new("corrupt");

        let missing_path = dir.path.join("does-not-exist.json");
        assert_eq!(load_state(&missing_path), PersistedState::default());

        let corrupt_path = dir.path.join("corrupt.json");
        fs::write(&corrupt_path, "{ not valid json !!!").expect("write corrupt json");
        assert_eq!(load_state(&corrupt_path), PersistedState::default());

        let wrong_type_path = dir.path.join("wrong-type.json");
        fs::write(&wrong_type_path, r#"{"paused": "not-a-bool"}"#).expect("write wrong type");
        assert_eq!(load_state(&wrong_type_path), PersistedState::default());

        // Partial JSON still recovers known fields with defaults for omitted ones.
        let partial_path = dir.path.join("partial.json");
        fs::write(&partial_path, r#"{"paused": true}"#).expect("write partial json");
        let partial = load_state(&partial_path);
        assert!(partial.paused);
        assert!(!partial.hidden);
        assert!(!partial.launch_at_login);
        assert!(partial.positions.is_empty());
    }

    #[test]
    fn disconnected_monitor_falls_back_to_primary_bottom_right_and_preserves_entry() {
        let primary = primary_monitor();
        let external = external_monitor();

        let mut state = PersistedState::default();
        record_position(&mut state, &[primary.clone(), external.clone()], 400, 500, (192, 192));
        record_position(&mut state, &[primary.clone(), external.clone()], 3500, 600, (96, 96));

        assert_eq!(state.last_monitor_id.as_deref(), Some(external.id.as_str()));
        assert_eq!(state.positions.len(), 2);

        // Disconnect external monitor: only primary is active.
        let pos = resolve_startup_position(&state, &[primary.clone()], (192, 192))
            .expect("should resolve fallback position");

        // Primary is 3024x1964 @ 2x; margins are 24*2=48 right, 48*2=96 bottom.
        assert_eq!(pos, (3024 - 192 - 48, 1964 - 192 - 96));

        // Disconnected external monitor position entry must remain preserved.
        assert_eq!(
            state.positions.get(&external.id),
            Some(&SavedPosition { x: 3500, y: 600 })
        );
        assert_eq!(state.last_monitor_id.as_deref(), Some(external.id.as_str()));

        // Reconnecting the external monitor restores its saved position.
        let restored = resolve_startup_position(&state, &[primary, external], (96, 96));
        assert_eq!(restored, Some((3500, 600)));
    }

    #[test]
    fn offscreen_saved_coordinates_fall_back_to_primary_bottom_right() {
        let primary = primary_monitor();
        let mut state = PersistedState {
            last_monitor_id: Some(primary.id.clone()),
            ..PersistedState::default()
        };
        state
            .positions
            .insert(primary.id.clone(), SavedPosition { x: 9000, y: 9000 });

        let pos = resolve_startup_position(&state, &[primary.clone()], (192, 192));
        assert_eq!(pos, Some((3024 - 192 - 48, 1964 - 192 - 96)));

        // Negative off-screen coordinates also fall back safely.
        state
            .positions
            .insert(primary.id.clone(), SavedPosition { x: -500, y: -400 });
        let pos_neg = resolve_startup_position(&state, &[primary], (192, 192));
        assert_eq!(pos_neg, Some((3024 - 192 - 48, 1964 - 192 - 96)));
    }

    #[test]
    fn atomic_save_leaves_no_temp_file_and_edge_drag_clamps_cleanly() {
        let dir = TempDirGuard::new("edge");
        let path = dir.path.join("state.json");
        let primary = primary_monitor();
        let external = external_monitor();

        let mut state = PersistedState::default();
        record_position(&mut state, &[primary.clone(), external.clone()], 3500, 600, (96, 96));
        // Dragging on primary while external is disconnected updates primary without erasing external.
        record_position(&mut state, &[primary.clone()], -10, 100, (192, 192));

        assert_eq!(state.last_monitor_id.as_deref(), Some(primary.id.as_str()));
        assert_eq!(
            state.positions.get(&external.id),
            Some(&SavedPosition { x: 3500, y: 600 })
        );

        save_state(&path, &state).expect("first save");
        save_state(&path, &state).expect("overwrite save");
        assert!(!dir.path.join("state.json.tmp").exists());

        // Center of (-10, 100) with 192x192 is (86, 196), inside primary; resolves clamped to x=0.
        let pos = resolve_startup_position(&state, &[primary], (192, 192));
        assert_eq!(pos, Some((0, 100)));
    }
}
