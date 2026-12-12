import { useEffect, useRef, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { currentMonitor, getCurrentWindow, PhysicalPosition } from '@tauri-apps/api/window';
import { createShakeDetector } from './shake';
import './style.css';

type Animation = 'idle' | 'walk' | 'click' | 'typing' | 'dizzy';
const appWindow = getCurrentWindow();
const DRAG_DISTANCE = 5;
// Native dragging gives the page no pointer events, so a drag ends when the window stops moving.
const DRAG_SETTLE_MS = 300;
const DIZZY_MS = 2400;

export default function App() {
  const [animation, setAnimation] = useState<Animation>('idle');
  const [direction, setDirection] = useState(1);
  const pointer = useRef<{ x: number; y: number; dragging: boolean } | null>(null);
  const interacting = useRef(false);
  const walkVersion = useRef(0);
  const reactionTimer = useRef<number | undefined>(undefined);
  const typing = useRef(false);
  const rest = (): Animation => (typing.current ? 'typing' : 'idle');
  const drag = useRef<{ detect: ReturnType<typeof createShakeDetector>; dizzy: boolean; end?: number } | null>(null);

  function endDrag() {
    const dizzy = drag.current?.dizzy;
    drag.current = null;
    if (!dizzy) { interacting.current = false; return; }
    setAnimation('dizzy');
    reactionTimer.current = window.setTimeout(() => { interacting.current = false; setAnimation(rest()); }, DIZZY_MS);
  }

  useEffect(() => {
    const unlisten = appWindow.onMoved(({ payload }) => {
      const current = drag.current;
      if (!current) return;
      if (!current.dizzy && current.detect(payload.x, payload.y, performance.now())) {
        current.dizzy = true;
        setAnimation('dizzy');
      }
      window.clearTimeout(current.end);
      current.end = window.setTimeout(endDrag, DRAG_SETTLE_MS);
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, []);

  useEffect(() => {
    const unlisten = listen<boolean>('typing', ({ payload }) => {
      typing.current = payload;
      if (payload) walkVersion.current++;
      if (!interacting.current) setAnimation(rest());
    });
    return () => { void unlisten.then((stop) => stop()); };
  }, []);

  useEffect(() => {
    let stopped = false;
    let timer: number;
    let direction = 1;

    const idle = () => {
      if (stopped) return;
      if (interacting.current) { timer = window.setTimeout(idle, 1000); return; }
      if (typing.current) { setAnimation('typing'); timer = window.setTimeout(idle, 1000); return; }
      setAnimation('idle');
      timer = window.setTimeout(walk, 8000);
    };
    const walk = async () => {
      if (stopped) return;
      if (interacting.current || typing.current) {
        timer = window.setTimeout(walk, 1000);
        return;
      }
      const version = walkVersion.current;
      try {
        const monitor = await currentMonitor();
        const position = await appWindow.outerPosition();
        const size = await appWindow.outerSize();
        if (stopped || interacting.current || version !== walkVersion.current) return idle();
        if (!monitor) return idle();
        const min = monitor.position.x;
        const max = min + monitor.size.width - size.width;
        if (position.x + direction * 80 * monitor.scaleFactor < min || position.x + direction * 80 * monitor.scaleFactor > max) direction *= -1;
        setDirection(direction);
        setAnimation('walk');
        let x = position.x;
        for (let i = 0; i < 40 && !stopped && !interacting.current && version === walkVersion.current; i++) {
          x = Math.max(min, Math.min(max, x + direction * 2 * monitor.scaleFactor));
          await appWindow.setPosition(new PhysicalPosition(Math.round(x), position.y));
          await new Promise((resolve) => window.setTimeout(resolve, 50));
        }
      } catch (error) {
        console.error('Pawpaw could not walk:', error);
      }
      if (!stopped && !interacting.current) idle();
      else if (!stopped) timer = window.setTimeout(idle, 1000);
    };
    idle();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, []);

  useEffect(() => () => window.clearTimeout(reactionTimer.current), []);

  function onPointerDown(event: React.PointerEvent) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { x: event.screenX, y: event.screenY, dragging: false };
    if (drag.current) { window.clearTimeout(drag.current.end); drag.current = null; }
    interacting.current = true;
    walkVersion.current++;
    window.clearTimeout(reactionTimer.current);
    setAnimation(rest());
  }

  function onPointerMove(event: React.PointerEvent) {
    const start = pointer.current;
    if (!start || start.dragging || Math.hypot(event.screenX - start.x, event.screenY - start.y) < DRAG_DISTANCE) return;
    start.dragging = true;
    drag.current = { detect: createShakeDetector(window.devicePixelRatio || 1), dizzy: false, end: window.setTimeout(endDrag, 1000) };
    void appWindow.startDragging().catch((error) => console.error('Pawpaw could not move:', error));
  }

  function onPointerUp() {
    const start = pointer.current;
    pointer.current = null;
    if (!start) { interacting.current = false; return; }
    if (start.dragging) return; // endDrag settles the drag
    setAnimation('click');
    reactionTimer.current = window.setTimeout(() => { interacting.current = false; setAnimation(rest()); }, 560);
  }

  function cancelPointer() {
    pointer.current = null;
    if (!drag.current) interacting.current = false;
  }

  return (
    <main className="companion">
      <button className="quit" type="button" onClick={() => void appWindow.close()} aria-label="Quit Pawpaw" title="Quit Pawpaw">×</button>
      <div className={`sprite ${animation}`} style={{ '--direction': direction } as React.CSSProperties}
        role="button" tabIndex={0} aria-label="Pawpaw, click to interact or drag to move"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={cancelPointer} onLostPointerCapture={() => { if (pointer.current) cancelPointer(); }}
        onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); interacting.current = true; walkVersion.current++; setAnimation('click'); window.clearTimeout(reactionTimer.current); reactionTimer.current = window.setTimeout(() => { interacting.current = false; setAnimation(rest()); }, 560); } }} />
    </main>
  );
}



