import { useCallback, useEffect, useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { currentMonitor, getCurrentWindow, PhysicalPosition } from '@tauri-apps/api/window';
import {
  canStartAutonomous,
  createBehaviorState,
  reduceBehavior,
  type BehaviorEvent,
  type BehaviorState,
  type WalkMode,
} from './engine/behavior';
import { createPetDetector } from './engine/petting';
import { createShakeDetector } from './shake';
import './style.css';

const appWindow = getCurrentWindow();
const DRAG_DISTANCE = 5;
// Native dragging gives the page no pointer events, so a drag ends when the window stops moving.
const DRAG_SETTLE_MS = 300;
const WALK_STEP_LOGICAL_PX = 2;
const WALK_STEP_MS = 50;
const AUTONOMOUS_WALK_LOGICAL_PX = 80;

interface CursorCuriosityPayload {
  direction: 1 | -1;
  distanceLogicalPx: number;
}

export default function App() {
  const [state, setState] = useState<BehaviorState>(() => createBehaviorState());
  const stateRef = useRef<BehaviorState>(state);
  const [direction, setDirection] = useState(1);
  const pointer = useRef<{ x: number; y: number; dragging: boolean } | null>(null);
  const walkVersion = useRef(0);
  const pausedEventSeen = useRef(false);
  const petDetector = useRef(createPetDetector());
  const drag = useRef<{ detect: ReturnType<typeof createShakeDetector>; dizzy: boolean; end?: number } | null>(null);

  const dispatch = useCallback((event: BehaviorEvent) => {
    if (
      event.type === 'pointerDown' ||
      event.type === 'startDrag' ||
      event.type === 'click' ||
      event.type === 'pet' ||
      event.type === 'feed' ||
      event.type === 'tease' ||
      (event.type === 'typing' && event.active) ||
      (event.type === 'setPaused' && event.paused)
    ) {
      walkVersion.current++;
    }
    const next = reduceBehavior(stateRef.current, event);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  const endDrag = useCallback(() => {
    const dizzy = drag.current?.dizzy ?? false;
    drag.current = null;
    dispatch({ type: 'endDrag', nowMs: performance.now(), dizzy });
    void invoke('save_window_position').catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    const reaction = state.reaction;
    if (!reaction) return;
    const delay = Math.max(0, reaction.expiresAt - performance.now());
    const timer = window.setTimeout(() => {
      dispatch({ type: 'tick', nowMs: Math.max(performance.now(), reaction.expiresAt) });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [state.reaction, dispatch]);

  useEffect(() => {
    const unlisten = appWindow.onMoved(({ payload }) => {
      const current = drag.current;
      if (!current) return;
      const nowMs = performance.now();
      if (!current.dizzy && current.detect(payload.x, payload.y, nowMs)) {
        current.dizzy = true;
        dispatch({ type: 'shake', nowMs });
      }
      window.clearTimeout(current.end);
      current.end = window.setTimeout(endDrag, DRAG_SETTLE_MS);
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, [dispatch, endDrag]);

  useEffect(() => {
    const unlisten = listen<boolean>('typing', ({ payload }) => {
      dispatch({ type: 'typing', nowMs: performance.now(), active: payload });
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, [dispatch]);

  useEffect(() => {
    const unlisten = listen('sleep', () => {
      dispatch({ type: 'sleep', nowMs: performance.now() });
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const initial = await invoke<{ paused?: boolean }>('get_initial_state');
        if (!cancelled && !pausedEventSeen.current && initial?.paused) {
          dispatch({ type: 'setPaused', paused: true, nowMs: performance.now() });
        }
      } catch {
        // Degrade cleanly when running outside Tauri or under mocks without get_initial_state.
      }
    })();
    return () => { cancelled = true; };
  }, [dispatch]);

  useEffect(() => {
    const unlisten = listen<boolean>('paused', ({ payload }) => {
      pausedEventSeen.current = true;
      dispatch({ type: 'setPaused', paused: payload, nowMs: performance.now() });
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, [dispatch]);

  useEffect(() => {
    const unlisten = listen('feed', () => {
      dispatch({ type: 'feed', nowMs: performance.now() });
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, [dispatch]);

  const executeWalk = useCallback(
    async ({
      mode,
      distanceLogicalPx,
      version,
      isStopped,
      chooseDirection,
    }: {
      mode: WalkMode;
      distanceLogicalPx: number;
      version: number;
      isStopped: () => boolean;
      chooseDirection: (posX: number, min: number, max: number, scaleFactor: number) => number;
    }) => {
      try {
        const monitor = await currentMonitor();
        const position = await appWindow.outerPosition();
        const size = await appWindow.outerSize();
        if (
          isStopped() ||
          version !== walkVersion.current ||
          !canStartAutonomous(stateRef.current, performance.now()) ||
          !monitor
        ) {
          return;
        }
        const min = monitor.position.x;
        const max = min + monitor.size.width - size.width;
        const dir = chooseDirection(position.x, min, max, monitor.scaleFactor);
        setDirection(dir);
        const started = dispatch({
          type: 'startWalk',
          nowMs: performance.now(),
          mode,
        });
        if (started.walking !== mode) return;
        let x = position.x;
        let remaining = distanceLogicalPx;
        while (
          remaining > 0 &&
          !isStopped() &&
          version === walkVersion.current &&
          stateRef.current.walking === mode
        ) {
          const stepLogical = Math.min(WALK_STEP_LOGICAL_PX, remaining);
          remaining -= stepLogical;
          x = Math.max(min, Math.min(max, x + dir * stepLogical * monitor.scaleFactor));
          await appWindow.setPosition(new PhysicalPosition(Math.round(x), position.y));
          await new Promise((resolve) => window.setTimeout(resolve, WALK_STEP_MS));
        }
      } catch (error) {
        console.error('Pawpaw could not walk:', error);
      } finally {
        if (stateRef.current.walking === mode) {
          dispatch({ type: 'endWalk', nowMs: performance.now() });
        }
      }
    },
    [dispatch],
  );

  useEffect(() => {
    let stopped = false;
    let timer: number;
    let walkDirection = 1;

    const idle = () => {
      if (stopped) return;
      if (!canStartAutonomous(stateRef.current, performance.now())) {
        timer = window.setTimeout(idle, 1000);
        return;
      }
      timer = window.setTimeout(walk, 8000);
    };
    const walk = async () => {
      if (stopped) return;
      if (!canStartAutonomous(stateRef.current, performance.now())) {
        timer = window.setTimeout(walk, 1000);
        return;
      }
      const version = walkVersion.current;
      await executeWalk({
        mode: 'autonomous',
        distanceLogicalPx: AUTONOMOUS_WALK_LOGICAL_PX,
        version,
        isStopped: () => stopped,
        chooseDirection: (posX, min, max, scaleFactor) => {
          if (
            posX + walkDirection * AUTONOMOUS_WALK_LOGICAL_PX * scaleFactor < min ||
            posX + walkDirection * AUTONOMOUS_WALK_LOGICAL_PX * scaleFactor > max
          ) {
            walkDirection *= -1;
          }
          return walkDirection;
        },
      });
      if (!stopped && canStartAutonomous(stateRef.current, performance.now())) idle();
      else if (!stopped) timer = window.setTimeout(idle, 1000);
    };
    idle();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [executeWalk]);

  useEffect(() => {
    let stopped = false;
    let curiosityInFlight = false;
    const unlisten = listen<CursorCuriosityPayload>('cursor-curiosity', ({ payload }) => {
      if (stopped || curiosityInFlight) return;
      if (
        !payload ||
        (payload.direction !== 1 && payload.direction !== -1) ||
        typeof payload.distanceLogicalPx !== 'number' ||
        !Number.isFinite(payload.distanceLogicalPx) ||
        payload.distanceLogicalPx <= 0
      ) {
        return;
      }
      if (!canStartAutonomous(stateRef.current, performance.now())) return;
      curiosityInFlight = true;
      const version = walkVersion.current;
      void executeWalk({
        mode: 'curiosity',
        distanceLogicalPx: payload.distanceLogicalPx,
        version,
        isStopped: () => stopped,
        chooseDirection: () => payload.direction,
      }).finally(() => {
        curiosityInFlight = false;
      });
    });
    return () => {
      stopped = true;
      void unlisten.then((stop) => stop());
    };
  }, [executeWalk]);

  useEffect(() => () => window.clearTimeout(drag.current?.end), []);

  function onPointerDown(event: React.PointerEvent) {
    if (event.button !== 0) return;
    petDetector.current.reset();
    event.currentTarget.setPointerCapture(event.pointerId);
    const nowMs = performance.now();
    pointer.current = { x: event.screenX, y: event.screenY, dragging: false };
    if (drag.current) {
      window.clearTimeout(drag.current.end);
      const wasDizzy = drag.current.dizzy;
      drag.current = null;
      dispatch({ type: 'endDrag', nowMs, dizzy: wasDizzy });
    }
    dispatch({ type: 'pointerDown', nowMs });
  }

  function onPointerMove(event: React.PointerEvent) {
    const start = pointer.current;
    if (!start) {
      if (event.buttons === 0 && !drag.current) {
        const rect = event.currentTarget.getBoundingClientRect();
        const nowMs = performance.now();
        if (
          petDetector.current.onMove(
            event.clientX - rect.left,
            event.clientY - rect.top,
            event.buttons,
            nowMs,
          )
        ) {
          dispatch({ type: 'pet', nowMs });
        }
      }
      return;
    }
    if (start.dragging || Math.hypot(event.screenX - start.x, event.screenY - start.y) < DRAG_DISTANCE) return;
    start.dragging = true;
    dispatch({ type: 'startDrag', nowMs: performance.now() });
    drag.current = { detect: createShakeDetector(window.devicePixelRatio || 1), dizzy: false, end: window.setTimeout(endDrag, 1000) };
    void appWindow.startDragging().catch((error) => console.error('Pawpaw could not move:', error));
  }

  function onPointerLeave() {
    petDetector.current.reset();
  }

  function onPointerUp() {
    const start = pointer.current;
    pointer.current = null;
    const nowMs = performance.now();
    if (!start) {
      dispatch({ type: 'pointerCancel', nowMs });
      return;
    }
    if (start.dragging) return; // endDrag settles the drag
    dispatch({ type: 'click', nowMs });
  }

  function cancelPointer() {
    pointer.current = null;
    if (!drag.current) {
      dispatch({ type: 'pointerCancel', nowMs: performance.now() });
    }
  }

  return (
    <main className="companion">
      <div className={`sprite ${state.animation}`} style={{ '--direction': direction } as React.CSSProperties}
        role="button" tabIndex={0} aria-label="Pawpaw, click to interact or drag to move"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} onPointerUp={onPointerUp} onPointerCancel={cancelPointer} onLostPointerCapture={() => { if (pointer.current) cancelPointer(); }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            dispatch({ type: 'click', nowMs: performance.now() });
          }
        }} />
      {state.bubble && <div className={`bubble bubble-${state.bubble}`} aria-hidden="true" />}
    </main>
  );
}



