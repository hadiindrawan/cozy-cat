// Headless Chrome CDP UI check for Pawpaw on a simulated 2x macOS Retina display.
// Requires no external npm packages (uses Node v23 WebSocket + local Chrome + Vite).
// Run: node .scratch/pawpaw-macos/retina-ui-check.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(CHROME_PATH)) {
  throw new Error(`Google Chrome not found at ${CHROME_PATH}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', (err) => reject(err.error ?? new Error('CDP WebSocket error')), { once: true });
    });
    this.ws.addEventListener('message', (msg) => {
      const data = JSON.parse(String(msg.data));
      if (data.id) {
        const entry = this.pending.get(data.id);
        if (!entry) return;
        this.pending.delete(data.id);
        if (data.error) entry.reject(new Error(`${entry.method}: ${data.error.message}`));
        else entry.resolve(data.result);
      } else {
        this.events.push(data);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }

  async waitFor(predicateExpr, timeoutMs = 12000, pollMs = 50) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (await this.eval(`Boolean(${predicateExpr})`)) return;
      await sleep(pollMs);
    }
    throw new Error(`Timed out waiting for: ${predicateExpr}`);
  }

  async mouseMove(x, y, buttons = 0) {
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x,
      y,
      button: buttons ? 'left' : 'none',
      buttons,
    });
  }

  async mouseDown(x, y) {
    await this.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      buttons: 1,
      clickCount: 1,
    });
  }

  async mouseUp(x, y) {
    await this.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      buttons: 0,
      clickCount: 1,
    });
  }

  async click(x, y) {
    await this.mouseMove(x, y);
    await this.mouseDown(x, y);
    await this.mouseUp(x, y);
  }

  close() {
    this.ws.close();
  }
}

async function startVite() {
  const port = 14320 + Math.floor(Math.random() * 500);
  const proc = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const url = `http://127.0.0.1:${port}/`;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return { proc, url };
    } catch {
      await sleep(100);
    }
  }
  proc.kill();
  throw new Error('Vite dev server failed to start');
}

async function startChrome(userDataDir) {
  const proc = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const wsBrowserUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chrome did not start in time. stderr:\n${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += String(chunk);
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}): ${stderr}`));
    });
  });
  const origin = wsBrowserUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
  const targets = await (await fetch(`${origin}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
  assert.ok(pageTarget?.webSocketDebuggerUrl, 'No Chrome page target found');
  return { proc, wsUrl: pageTarget.webSocketDebuggerUrl };
}

const tauriMockScript = `(() => {
  const listeners = new Map();
  const callbacks = new Map();
  let nextCbId = 1;

  const state = {
    monitor: {
      name: 'Built-in Retina Display',
      position: { x: 0, y: 0 },
      size: { width: 3024, height: 1964 },
      scaleFactor: 2,
      workArea: { position: { x: 0, y: 50 }, size: { width: 3024, height: 1914 } },
    },
    position: { x: 1000, y: 800 },
    size: { width: 192, height: 192 },
    calls: [],
    closed: false,
  };

  window.__PAWPAP_MOCK__ = state;
  window.__PAWPAP_EMIT__ = (eventName, payload) => {
    for (const handlerId of [...(listeners.get(eventName) || [])]) {
      const cb = callbacks.get(handlerId);
      if (cb) cb({ event: eventName, id: handlerId, payload });
    }
  };

  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = {
    unregisterListener(eventName, id) {
      const list = listeners.get(eventName);
      if (list) {
        const idx = list.indexOf(id);
        if (idx !== -1) list.splice(idx, 1);
      }
      callbacks.delete(id);
    },
  };

  window.__TAURI_INTERNALS__ = {
    metadata: {
      currentWindow: { label: 'main' },
      currentWebview: { label: 'main', windowLabel: 'main' },
    },
    transformCallback(callback, once = false) {
      const id = nextCbId++;
      callbacks.set(id, (data) => {
        if (once) callbacks.delete(id);
        return callback && callback(data);
      });
      return id;
    },
    unregisterCallback(id) {
      callbacks.delete(id);
    },
    async invoke(cmd, args) {
      state.calls.push({ cmd, args: args ? JSON.parse(JSON.stringify(args)) : undefined });
      if (cmd === 'plugin:event|listen') {
        if (!listeners.has(args.event)) listeners.set(args.event, []);
        listeners.get(args.event).push(args.handler);
        return args.handler;
      }
      if (cmd === 'plugin:event|unlisten') {
        window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(args.event, args.eventId);
        return null;
      }
      if (cmd.endsWith('current_monitor')) return state.monitor;
      if (cmd.endsWith('outer_position')) return { ...state.position };
      if (cmd.endsWith('outer_size')) return { ...state.size };
      if (cmd.endsWith('set_position')) {
        const pos = args?.value?.Physical ?? args?.value?.Logical ?? args?.value;
        if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
          state.position = { x: pos.x, y: pos.y };
        }
        return null;
      }
      if (cmd.endsWith('start_dragging')) return null;
      if (cmd.endsWith('close')) {
        state.closed = true;
        return null;
      }
      return null;
    },
  };
})();`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pawpaw-retina-qa-'));
let vite;
let chrome;
let cdp;

try {
  vite = await startVite();
  chrome = await startChrome(tmpDir);
  cdp = new CdpClient(chrome.wsUrl);

  const errors = [];
  cdp.ws.addEventListener('message', (msg) => {
    const data = JSON.parse(String(msg.data));
    if (data.method === 'Runtime.exceptionThrown') {
      errors.push(data.params?.exceptionDetails?.exception?.description || 'Runtime exception');
    } else if (data.method === 'Console.messageAdded' && data.params?.message?.level === 'error') {
      errors.push(data.params.message.text);
    }
  });

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Console.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 96,
    height: 96,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: tauriMockScript });
  await cdp.send('Page.navigate', { url: vite.url });
  await cdp.waitFor("document.querySelector('.sprite')");

  // 1. Verify Retina DPR and crisp pixelated CSS rendering
  const dpr = await cdp.eval('window.devicePixelRatio');
  assert.equal(dpr, 2, 'devicePixelRatio should be 2 in Retina emulation');
  const spriteStyle = await cdp.eval(`(() => {
    const el = document.querySelector('.sprite');
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return { imageRendering: cs.imageRendering, width: rect.width, height: rect.height };
  })()`);
  assert.equal(spriteStyle.imageRendering, 'pixelated', 'sprite uses nearest-neighbor pixelated scaling');
  assert.equal(spriteStyle.width, 96, 'sprite logical width is 96px');
  assert.equal(spriteStyle.height, 96, 'sprite logical height is 96px');
  assert.equal(await cdp.eval("document.querySelector('.quit')"), null, 'corner hover .quit button is removed');

  // 2. Click reaction (< 5px movement) and return to idle
  await cdp.click(48, 48);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bclick\b/);
  await sleep(650);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);

  // 3. Drag (>= 5px movement) calls startDragging and does NOT fire click reaction
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  assert.equal(
    await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('start_dragging')).length"),
    1,
    'dragging beyond 5px calls startDragging',
  );
  assert.doesNotMatch(await cdp.eval("document.querySelector('.sprite').className"), /\bclick\b/);

  // 4. Steady drag with 4pt (8 physical px) Y-jitter on 2x Retina must NOT trigger dizzy
  await cdp.eval(`(async () => {
    for (let i = 0; i < 16; i++) {
      window.__PAWPAP_EMIT__('tauri://move', { x: 1000 + i * 40, y: 800 + (i % 2) * 8 });
      await new Promise((r) => setTimeout(r, 25));
    }
  })()`);
  await cdp.mouseUp(68, 48);
  assert.doesNotMatch(
    await cdp.eval("document.querySelector('.sprite').className"),
    /\bdizzy\b/,
    '2x Retina steady drag with 8 physical px (4pt) jitter must not trigger dizzy',
  );
  await sleep(360); // allow DRAG_SETTLE_MS (300ms) to settle

  // 5. Real shake during drag at 2x Retina triggers dizzy for ~2.4s then returns to idle
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  for (let i = 0; i < 6; i++) {
    const x = 1000 + (i % 2 ? 80 : 0);
    await cdp.eval(`window.__PAWPAP_EMIT__('tauri://move', { x: ${x}, y: 800 })`);
    await sleep(60);
  }
  await cdp.mouseUp(68, 48);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('dizzy')", 1000);
  await sleep(1600);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bdizzy\b/, 'remains dizzy ~1.6s after shake');
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('dizzy')", 3000);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);

  // 6. Walking on 2x Retina: step size = 2 * 2 = 4 physical px, bounds [0, 2832], and interruption
  await cdp.eval("window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: 1000, y: 800 };");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('walk')", 9500);
  await sleep(250);
  const walkSteps = await cdp.eval(`window.__PAWPAP_MOCK__.calls
    .filter((c) => c.cmd.endsWith('set_position'))
    .map((c) => c.args.value.Physical.x)`);
  assert.ok(walkSteps.length >= 2, `expected >= 2 walk steps, got ${walkSteps.length}`);
  assert.equal(walkSteps[0], 1004, 'first 2x Retina walk step moves by +4 physical px');
  assert.equal(walkSteps[1] - walkSteps[0], 4, 'consecutive 2x Retina walk steps advance by 4 physical px');

  // Interrupt walk on pointerdown -> drag -> no click, no more set_position
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  await cdp.mouseUp(68, 48);
  await sleep(150);
  assert.doesNotMatch(await cdp.eval("document.querySelector('.sprite').className"), /\b(click|walk)\b/);
  const countAfterInterrupt = await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length");
  await sleep(200);
  assert.equal(
    await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length"),
    countAfterInterrupt,
    'walk stops immediately on pointerdown',
  );
  await sleep(360); // settle drag

  // 7. Edge turn-around on 2x Retina right edge (max = 3024 - 192 = 2832; 80 * 2 = 160)
  // Place Pawpaw at x = 2792 (within 40 physical px of max=2832); direction is currently +1 -> must flip to -1!
  await cdp.eval("window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: 2792, y: 800 };");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('walk')", 10500);
  await sleep(250);
  const rightEdgeInfo = await cdp.eval(`(() => {
    const xs = window.__PAWPAP_MOCK__.calls
      .filter((c) => c.cmd.endsWith('set_position'))
      .map((c) => c.args.value.Physical.x);
    const dir = document.querySelector('.sprite').style.getPropertyValue('--direction').trim();
    return { xs, dir };
  })()`);
  assert.equal(rightEdgeInfo.dir, '-1', 'turns around to -1 near Retina right edge');
  assert.ok(rightEdgeInfo.xs.length >= 2, 'walked steps near right edge');
  assert.ok(rightEdgeInfo.xs[0] < 2792, `walked left from right edge (got ${rightEdgeInfo.xs[0]})`);
  assert.ok(rightEdgeInfo.xs.every((x) => x >= 0 && x <= 2832), 'all right-edge walk steps stay within [0, 2832]');

  // Interrupt and settle, then test left edge turn-around (direction is now -1, place at x = 40 -> 40 - 160 < 0 -> must flip to +1!)
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  await cdp.mouseUp(68, 48);
  await sleep(450);

  await cdp.eval("window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: 40, y: 800 };");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('walk')", 10500);
  await sleep(250);
  const leftEdgeInfo = await cdp.eval(`(() => {
    const xs = window.__PAWPAP_MOCK__.calls
      .filter((c) => c.cmd.endsWith('set_position'))
      .map((c) => c.args.value.Physical.x);
    const dir = document.querySelector('.sprite').style.getPropertyValue('--direction').trim();
    return { xs, dir };
  })()`);
  assert.equal(leftEdgeInfo.dir, '1', 'turns around to +1 near Retina left edge');
  assert.ok(leftEdgeInfo.xs.length >= 2, 'walked steps near left edge');
  assert.ok(leftEdgeInfo.xs[0] > 40, `walked right from left edge (got ${leftEdgeInfo.xs[0]})`);
  assert.ok(leftEdgeInfo.xs.every((x) => x >= 0 && x <= 2832), 'all left-edge walk steps stay within [0, 2832]');

  // 8. Tray events: "paused" stops active walk immediately; "feed" triggers happy + snack bubble
  await cdp.eval("window.__PAWPAP_EMIT__('paused', true);");
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('walk')", 1000);
  const countAfterPause = await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length");
  await sleep(150);
  assert.equal(
    await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length"),
    countAfterPause,
    'emitting paused=true stops autonomous walking immediately',
  );

  await cdp.eval("window.__PAWPAP_EMIT__('feed');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('happy')", 1000);
  assert.ok(
    await cdp.eval("Boolean(document.querySelector('.bubble.bubble-snack'))"),
    'emitting feed shows .bubble-snack',
  );
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('happy')", 3000);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, 'snack bubble clears after happy expires');

  await cdp.eval("window.__PAWPAP_EMIT__('paused', false);");

  // 9. Idle sleep/wake cycle: sleep -> click wake -> typing wake -> drag immediate wake -> paused ignores sleep
  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('sleeping')", 1000);
  assert.ok(
    await cdp.eval("Boolean(document.querySelector('.bubble.bubble-zzz'))"),
    'emitting sleep when unpaused shows .bubble-zzz',
  );

  // Clicking while sleeping plays .waking and clears .bubble-zzz before settling to .idle
  await cdp.click(48, 48);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('waking')", 1000);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, 'zzz bubble clears while waking from click');
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('idle')", 1500);

  // Typing while sleeping plays .waking before transitioning to .typing, then back to .idle
  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('sleeping')", 1000);
  await cdp.eval("window.__PAWPAP_EMIT__('typing', true);");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('waking')", 1000);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('typing')", 1500);
  await cdp.eval("window.__PAWPAP_EMIT__('typing', false);");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('idle')", 1000);

  // Dragging while sleeping exits .sleeping immediately into .idle without .waking
  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('sleeping')", 1000);
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  const dragClasses = await cdp.eval("document.querySelector('.sprite').className");
  assert.doesNotMatch(dragClasses, /\bsleeping\b/, 'dragging immediately exits .sleeping');
  assert.doesNotMatch(dragClasses, /\bwaking\b/, 'dragging while sleeping skips .waking');
  assert.match(dragClasses, /\bidle\b/, 'dragging while sleeping enters .idle immediately');
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, 'zzz bubble clears immediately on drag');
  await cdp.mouseUp(68, 48);
  await sleep(360); // settle drag

  // Emitting sleep while paused stays .idle with no .bubble-zzz
  await cdp.eval("window.__PAWPAP_EMIT__('paused', true);");
  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await sleep(100);
  const pausedClasses = await cdp.eval("document.querySelector('.sprite').className");
  assert.match(pausedClasses, /\bidle\b/, 'paused Pawpaw stays .idle when sleep is emitted');
  assert.doesNotMatch(pausedClasses, /\bsleeping\b/, 'paused Pawpaw does not enter .sleeping');
  assert.equal(await cdp.eval("document.querySelector('.bubble.bubble-zzz')"), null, 'paused Pawpaw has no .bubble-zzz');
  await cdp.eval("window.__PAWPAP_EMIT__('paused', false);");

  assert.deepEqual(errors, [], `unexpected browser console/page errors: ${JSON.stringify(errors)}`);
  console.log('retina-ui-check: PASS');
} finally {
  cdp?.close();
  vite?.proc?.kill();
  if (chrome?.proc) {
    chrome.proc.kill();
    await Promise.race([new Promise((resolve) => chrome.proc.once('exit', resolve)), sleep(1000)]);
  }
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch {
    // Ignore temp dir cleanup race if Chrome child process is still exiting.
  }
}
