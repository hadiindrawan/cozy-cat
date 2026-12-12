// Headless Chrome CDP UI check for Pawpaw on simulated DPR 2 (Retina) and DPR 1 displays.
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

  async hoverRub(y) {
    const xs = [20, 56, 24, 58, 26];
    for (const x of xs) {
      await this.mouseMove(x, y, 0);
      await sleep(35);
    }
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

function makeTauriMockScript(dpr) {
  const width = 1512 * dpr;
  const height = 982 * dpr;
  const startX = 500 * dpr;
  const startY = 400 * dpr;
  const winSize = 96 * dpr;

  return `(() => {
    const listeners = new Map();
    const callbacks = new Map();
    let nextCbId = 1;

    const state = {
      monitor: {
        name: ${dpr === 2 ? "'Built-in Retina Display'" : "'Standard 1x Display'"},
        position: { x: 0, y: 0 },
        size: { width: ${width}, height: ${height} },
        scaleFactor: ${dpr},
        workArea: { position: { x: 0, y: ${25 * dpr} }, size: { width: ${width}, height: ${height - 25 * dpr} } },
      },
      position: { x: ${startX}, y: ${startY} },
      size: { width: ${winSize}, height: ${winSize} },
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
}

async function runSuiteForDpr(cdp, viteUrl, dpr) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 96,
    height: 96,
    deviceScaleFactor: dpr,
    mobile: false,
  });
  const { identifier } = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: makeTauriMockScript(dpr),
  });
  await cdp.send('Page.navigate', { url: viteUrl });
  await cdp.waitFor("document.querySelector('.sprite')");

  const startX = 500 * dpr;
  const startY = 400 * dpr;
  const maxWinX = 1512 * dpr - 96 * dpr;

  // 1. Verify DPR and crisp pixelated CSS rendering
  const actualDpr = await cdp.eval('window.devicePixelRatio');
  assert.equal(actualDpr, dpr, `devicePixelRatio should be ${dpr}`);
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
    `DPR ${dpr}: dragging beyond 5px calls startDragging`,
  );
  assert.doesNotMatch(await cdp.eval("document.querySelector('.sprite').className"), /\bclick\b/);

  // 4. Steady drag with 4pt (4*dpr physical px) Y-jitter must NOT trigger dizzy
  await cdp.eval(`(async () => {
    for (let i = 0; i < 16; i++) {
      window.__PAWPAP_EMIT__('tauri://move', { x: ${startX} + i * ${20 * dpr}, y: ${startY} + (i % 2) * ${4 * dpr} });
      await new Promise((r) => setTimeout(r, 25));
    }
  })()`);
  await cdp.mouseUp(68, 48);
  assert.doesNotMatch(
    await cdp.eval("document.querySelector('.sprite').className"),
    /\bdizzy\b/,
    `DPR ${dpr}: steady drag with 4pt Y-jitter must not trigger dizzy`,
  );
  await sleep(360);

  // 5. Real shake during drag triggers dizzy; "feed" while dizzy must NOT interrupt dizzy
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  for (let i = 0; i < 6; i++) {
    const x = startX + (i % 2 ? 40 * dpr : 0);
    await cdp.eval(`window.__PAWPAP_EMIT__('tauri://move', { x: ${x}, y: ${startY} })`);
    await sleep(60);
  }
  await cdp.mouseUp(68, 48);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('dizzy')", 1000);
  await cdp.eval("window.__PAWPAP_EMIT__('feed');");
  await sleep(100);
  assert.match(
    await cdp.eval("document.querySelector('.sprite').className"),
    /\bdizzy\b/,
    `DPR ${dpr}: feed while dizzy does not interrupt dizzy`,
  );
  assert.equal(
    await cdp.eval("document.querySelector('.bubble.bubble-snack')"),
    null,
    `DPR ${dpr}: feed while dizzy does not show .bubble-snack`,
  );
  await sleep(1400);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bdizzy\b/, 'remains dizzy ~1.5s after shake');
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('dizzy')", 3000);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);

  // 6. Autonomous walking step size = 2 * dpr physical px, and interruption on pointerdown
  await cdp.eval(`window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: ${startX}, y: ${startY} };`);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('walk')", 9500);
  await sleep(250);
  const walkSteps = await cdp.eval(`window.__PAWPAP_MOCK__.calls
    .filter((c) => c.cmd.endsWith('set_position'))
    .map((c) => c.args.value.Physical.x)`);
  assert.ok(walkSteps.length >= 2, `DPR ${dpr}: expected >= 2 walk steps, got ${walkSteps.length}`);
  assert.equal(walkSteps[0], startX + 2 * dpr, `DPR ${dpr}: first walk step moves by +${2 * dpr} physical px`);
  assert.equal(walkSteps[1] - walkSteps[0], 2 * dpr, `DPR ${dpr}: walk steps advance by ${2 * dpr} physical px`);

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
    `DPR ${dpr}: walk stops immediately on pointerdown`,
  );
  await sleep(700);

  // 7. Edge turn-around on DPR 2
  if (dpr === 2) {
    await cdp.eval(`window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: ${maxWinX - 40}, y: ${startY} };`);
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
    assert.ok(rightEdgeInfo.xs[0] < maxWinX - 40, `walked left from right edge (got ${rightEdgeInfo.xs[0]})`);
    assert.ok(rightEdgeInfo.xs.every((x) => x >= 0 && x <= maxWinX), `all right-edge walk steps stay within [0, ${maxWinX}]`);

    await cdp.mouseMove(48, 48);
    await cdp.mouseDown(48, 48);
    await cdp.mouseMove(68, 48, 1);
    await cdp.mouseUp(68, 48);
    await sleep(450);

    await cdp.eval(`window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: 40, y: ${startY} };`);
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
    assert.ok(leftEdgeInfo.xs.every((x) => x >= 0 && x <= maxWinX), `all left-edge walk steps stay within [0, ${maxWinX}]`);
  }

  // 8. Tray events: "paused" stops active walk; "feed" triggers happy + snack bubble
  await cdp.eval("window.__PAWPAP_EMIT__('paused', true);");
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('walk')", 1000);
  const countAfterPause = await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length");
  await sleep(150);
  assert.equal(
    await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length"),
    countAfterPause,
    `DPR ${dpr}: emitting paused=true stops autonomous walking immediately`,
  );

  await cdp.eval("window.__PAWPAP_EMIT__('feed');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('happy')", 1000);
  assert.ok(
    await cdp.eval("Boolean(document.querySelector('.bubble.bubble-snack'))"),
    `DPR ${dpr}: emitting feed shows .bubble-snack`,
  );
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('happy')", 3000);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, 'snack bubble clears after happy expires');

  await cdp.eval("window.__PAWPAP_EMIT__('paused', false);");

  // 9. Idle sleep/wake cycle on DPR ${dpr} (including native drag without pointerup)
  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('sleeping')", 1000);
  assert.ok(
    await cdp.eval("Boolean(document.querySelector('.bubble.bubble-zzz'))"),
    `DPR ${dpr}: emitting sleep when unpaused shows .bubble-zzz`,
  );

  await cdp.click(48, 48);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('waking')", 1000);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, `DPR ${dpr}: zzz bubble clears while waking from click`);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('idle')", 1500);

  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('sleeping')", 1000);
  await cdp.eval("window.__PAWPAP_EMIT__('typing', true);");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('waking')", 1000);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('typing')", 1500);
  await cdp.eval("window.__PAWPAP_EMIT__('typing', false);");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('idle')", 1000);

  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('sleeping')", 1000);
  await cdp.mouseMove(48, 48);
  await cdp.mouseDown(48, 48);
  await cdp.mouseMove(68, 48, 1);
  const dragClasses = await cdp.eval("document.querySelector('.sprite').className");
  assert.doesNotMatch(dragClasses, /\bsleeping\b/, `DPR ${dpr}: dragging immediately exits .sleeping`);
  assert.doesNotMatch(dragClasses, /\bwaking\b/, `DPR ${dpr}: dragging while sleeping skips .waking`);
  assert.match(dragClasses, /\bidle\b/, `DPR ${dpr}: dragging while sleeping enters .idle immediately`);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, `DPR ${dpr}: zzz bubble clears immediately on drag`);
  await cdp.mouseUp(68, 48);
  await sleep(1050);

  await cdp.eval("window.__PAWPAP_EMIT__('paused', true);");
  await cdp.eval("window.__PAWPAP_EMIT__('sleep');");
  await sleep(100);
  const pausedClasses = await cdp.eval("document.querySelector('.sprite').className");
  assert.match(pausedClasses, /\bidle\b/, `DPR ${dpr}: paused Pawpaw stays .idle when sleep is emitted`);
  assert.doesNotMatch(pausedClasses, /\bsleeping\b/, `DPR ${dpr}: paused Pawpaw does not enter .sleeping`);
  assert.equal(await cdp.eval("document.querySelector('.bubble.bubble-zzz')"), null, `DPR ${dpr}: paused Pawpaw has no .bubble-zzz`);
  await cdp.eval("window.__PAWPAP_EMIT__('paused', false);");

  // 10. Playful interactions at DPR ${dpr}: hover-rub petting, rapid-click teasing, and cursor curiosity
  // 10a. Hover-rub over lower half (y = 72) must NOT trigger petting
  await cdp.hoverRub(72);
  await sleep(60);
  assert.doesNotMatch(
    await cdp.eval("document.querySelector('.sprite').className"),
    /\bpetting\b/,
    `DPR ${dpr}: hover-rub over lower half must not trigger .petting`,
  );
  assert.equal(
    await cdp.eval("document.querySelector('.bubble.bubble-heart')"),
    null,
    `DPR ${dpr}: hover-rub over lower half must not show .bubble-heart`,
  );

  // 10b. Hover-rub over upper half (y = 24) triggers .petting + .bubble-heart, then returns to .idle
  await cdp.hoverRub(24);
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('petting')", 1000);
  assert.ok(
    await cdp.eval("Boolean(document.querySelector('.bubble.bubble-heart'))"),
    `DPR ${dpr}: hover-rub over upper half shows .bubble-heart`,
  );
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('petting')", 3000);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null);

  // 10c. 4 rapid clicks within 2s triggers .grumpy then returns to .idle
  for (let i = 0; i < 4; i++) {
    await cdp.click(48, 48);
    await sleep(80);
  }
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('grumpy')", 1000);
  assert.equal(await cdp.eval("document.querySelector('.bubble')"), null, `DPR ${dpr}: grumpy has no bubble`);
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('grumpy')", 3000);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);

  // 10d. "cursor-curiosity" triggers .walk facing emitted direction when idle & unpaused, ignored when paused
  await cdp.eval(`window.__PAWPAP_MOCK__.calls = []; window.__PAWPAP_MOCK__.position = { x: ${startX}, y: ${startY} };`);
  await cdp.eval("window.__PAWPAP_EMIT__('cursor-curiosity', { direction: -1, distanceLogicalPx: 16 });");
  await cdp.waitFor("document.querySelector('.sprite').classList.contains('walk')", 1000);
  const curiosityDir = await cdp.eval("document.querySelector('.sprite').style.getPropertyValue('--direction').trim()");
  assert.equal(curiosityDir, '-1', `DPR ${dpr}: curiosity walk faces emitted direction -1`);
  await cdp.waitFor("!document.querySelector('.sprite').classList.contains('walk')", 2500);
  const curiosityXs = await cdp.eval(`window.__PAWPAP_MOCK__.calls
    .filter((c) => c.cmd.endsWith('set_position'))
    .map((c) => c.args.value.Physical.x)`);
  assert.equal(curiosityXs.length, 8, `DPR ${dpr}: 16 logical px curiosity walk executes 8 steps`);
  assert.equal(curiosityXs[0], startX - 2 * dpr, `DPR ${dpr}: curiosity walk steps left by ${2 * dpr} physical px`);
  assert.equal(curiosityXs.at(-1), startX - 16 * dpr, `DPR ${dpr}: curiosity walk finishes at -${16 * dpr} physical px`);
  assert.match(await cdp.eval("document.querySelector('.sprite').className"), /\bidle\b/);

  await cdp.eval("window.__PAWPAP_EMIT__('paused', true); window.__PAWPAP_MOCK__.calls = [];");
  await cdp.eval("window.__PAWPAP_EMIT__('cursor-curiosity', { direction: 1, distanceLogicalPx: 20 });");
  await sleep(150);
  assert.doesNotMatch(
    await cdp.eval("document.querySelector('.sprite').className"),
    /\bwalk\b/,
    `DPR ${dpr}: cursor-curiosity is ignored when paused`,
  );
  assert.equal(
    await cdp.eval("window.__PAWPAP_MOCK__.calls.filter((c) => c.cmd.endsWith('set_position')).length"),
    0,
    `DPR ${dpr}: paused cursor-curiosity issues no set_position calls`,
  );
  await cdp.eval("window.__PAWPAP_EMIT__('paused', false);");

  await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}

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

  await runSuiteForDpr(cdp, vite.url, 2);
  await runSuiteForDpr(cdp, vite.url, 1);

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
