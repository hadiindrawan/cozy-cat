import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const binary = process.argv[2];
if (!binary) throw new Error('Supply release binary path');
const port = 19341;
const proc = spawn(binary, [], {env:{...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:`--remote-debugging-port=${port}`, WEBVIEW2_USER_DATA_FOLDER:process.cwd() + '/.scratch/pawpaw-windows/webview-qa'}});
let browser;
try {
  let endpoint;
  for (let i=0; i<90; i++) {
    if (proc.exitCode !== null) throw new Error(`App exited: ${proc.exitCode}`);
    try { const response = await fetch(`http://127.0.0.1:${port}/json/version`); endpoint = (await response.json()).webSocketDebuggerUrl; if (endpoint) break; } catch {}
    await new Promise(r => setTimeout(r, 1000));
  }
  assert.ok(endpoint, 'WebView2 CDP endpoint unavailable');
  browser = await chromium.connectOverCDP(endpoint);
  const context = browser.contexts()[0];
  let page = context.pages()[0];
  for (let i=0; !page && i<30; i++) { await new Promise(r => setTimeout(r,1000)); page = context.pages()[0]; }
  assert.ok(page, 'WebView2 page unavailable');
  const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.locator('.sprite').waitFor();
  await page.waitForTimeout(3000);
  const start = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:window|outer_position',{label:'main'}));
  await page.waitForTimeout(6500);
  const during = await page.evaluate(() => window.__TAURI_INTERNALS__.invoke('plugin:window|outer_position',{label:'main'}));
  assert.equal(during.y, start.y, 'Window moved vertically unexpectedly');
  assert.ok(Math.abs(during.x - start.x) <= 80, 'Unexpected position jump');
  assert.notEqual(during.x, start.x, `Window did not walk: ${JSON.stringify({start,during})}`);
  await page.mouse.click(48,52);
  assert.match(await page.locator('.sprite').getAttribute('class'),/click/);
  await page.waitForTimeout(650);
  assert.match(await page.locator('.sprite').getAttribute('class'),/idle/);
  const scale = await page.evaluate(() => window.devicePixelRatio);
  await page.locator('.quit').click({force:true});
  await Promise.race([new Promise(resolve=>proc.once('exit',resolve)),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Quit did not exit')),5000))]);
  assert.equal(errors.length,0,errors.join('\n'));
  console.log(JSON.stringify({result:'PASS',start,during,scale,click:'reaction and idle',quit:'process exited',errors},null,2));
} finally {
  if (browser) await browser.close();
  if (proc.exitCode === null) proc.kill();
}

