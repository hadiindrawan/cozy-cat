// Checks that a real key press anywhere switches Pawpaw to typing and that it returns to idle.
// Presses only Shift (via keybd_event) so nothing is typed into the focused app.
// Usage: node .scratch/pawpaw-windows/typing-qa.mjs <path to pawpaw.exe>
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const binary = process.argv[2];
if (!binary) throw new Error('Supply release binary path');
const port = 19342;
const proc = spawn(binary, [], { env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`, WEBVIEW2_USER_DATA_FOLDER: process.cwd() + '/.scratch/pawpaw-windows/webview-qa' } });
const pressShift = () => execFileSync('powershell', ['-NoProfile', '-Command',
  "Add-Type -Name K -Namespace W -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void keybd_event(byte v, byte s, uint f, System.UIntPtr e);'; " +
  '[W.K]::keybd_event(0x10,0,0,[UIntPtr]::Zero); [W.K]::keybd_event(0x10,0,2,[UIntPtr]::Zero)']);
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
  await page.waitForTimeout(1000);
  const before = await sprite.getAttribute('class');
  pressShift();
  await page.waitForFunction(() => document.querySelector('.sprite').classList.contains('typing'), null, { timeout: 2000 });
  const bg = await sprite.evaluate((el) => getComputedStyle(el).backgroundImage);
  assert.match(bg, /typing\.png/);
  await page.waitForFunction(() => !document.querySelector('.sprite').classList.contains('typing'), null, { timeout: 5000 });
  const after = await sprite.getAttribute('class');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ before, typing: 'typing.png shown', after, errors }));
} finally {
  await browser?.close().catch(() => {});
  proc.kill();
}
