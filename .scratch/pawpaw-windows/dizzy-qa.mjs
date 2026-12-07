// Starts a drag with page pointer events, then shakes the window through Tauri's set_position,
// and checks Pawpaw turns dizzy and recovers. Does not move the real mouse.
// Usage: node .scratch/pawpaw-windows/dizzy-qa.mjs <path to pawpaw.exe>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const binary = process.argv[2];
if (!binary) throw new Error('Supply release binary path');
const port = 19343;
const proc = spawn(binary, [], { env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`, WEBVIEW2_USER_DATA_FOLDER: process.cwd() + '/.scratch/pawpaw-windows/webview-qa' } });
let browser;
try {
  let endpoint;
  for (let i = 0; i < 60 && !endpoint; i++) {
    try { endpoint = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  assert.ok(endpoint, 'WebView2 CDP endpoint unavailable');
  browser = await chromium.connectOverCDP(endpoint);
  const page = browser.contexts()[0].pages()[0];
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const sprite = page.locator('.sprite');
  await sprite.waitFor();
  const cls = () => sprite.getAttribute('class');
  const start = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:window|outer_position', { label: 'main' }));
  await page.mouse.move(48, 52); await page.mouse.down(); await page.mouse.move(60, 52);
  for (let i = 0; i < 8; i++) {
    const x = start.x + (i % 2 ? 50 : 0);
    await page.evaluate(({ x, y }) => window.__TAURI_INTERNALS__.invoke('plugin:window|set_position', { label: 'main', value: { Physical: { x, y } } }), { x, y: start.y });
    await page.waitForTimeout(80);
  }
  await page.mouse.up();
  await page.waitForFunction(() => document.querySelector('.sprite').classList.contains('dizzy'), null, { timeout: 1000 });
  await page.waitForTimeout(1500);
  const during = await cls();
  assert.match(during, /dizzy/, 'still dizzy shortly after the shake');
  await page.waitForFunction(() => !document.querySelector('.sprite').classList.contains('dizzy'), null, { timeout: 4000 });
  const after = await cls();
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: 'PASS', during, after, errors }));
} finally {
  await browser?.close().catch(() => {});
  proc.kill();
}
