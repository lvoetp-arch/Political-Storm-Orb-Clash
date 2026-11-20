import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';

const port = 5182;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: ['ignore','pipe','pipe'] });
let output = '';
server.stdout.on('data', d => { output += d; });
server.stderr.on('data', d => { output += d; });
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(output);
    try { const r = await fetch(`http://127.0.0.1:${port}`); if (r.ok) { ready = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  assert.ok(ready, 'Vite startup');
  browser = await chromium.launch({ ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {}), headless:true });
  const page = await browser.newPage({ viewport:{width:390,height:844}, deviceScaleFactor:2, hasTouch:true });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/?battle=1`);
  await page.waitForFunction(() => document.querySelector('canvas[data-battle]')?.__boardSnapshot?.().artReady);
  const home = page.getByRole('button', {name: '返回首頁', exact: true, includeHidden: true});
  assert.equal(await home.isVisible(), false, 'home stays off the live board');
  const miss = async () => {
    await page.mouse.move(45, 458); await page.mouse.down();
    await page.mouse.move(105, 458); await page.mouse.move(45, 458); await page.mouse.up();
  };
  const idle = () => page.waitForFunction(() => !document.querySelector('canvas[data-battle]').__boardSnapshot().locked, {}, {timeout: 20000});
  for (let i = 0; i < 18 && (await page.locator('canvas[data-battle]').evaluate(c => c.__boardSnapshot().battle.outcome)) === 'playing'; i++) {
    await miss(); await idle();
  }
  assert.equal(await page.locator('canvas[data-battle]').evaluate(c => c.__boardSnapshot().battle.outcome), 'lost');
  await home.waitFor({state: 'visible'});
  const box = await home.boundingBox();
  assert.ok(box && box.x + box.width <= 391 && box.x > 250, 'home control sits on the ending top-right');
  await mkdir('test-results', {recursive: true});
  await page.screenshot({path: 'test-results/ending-home-button.png'});
  await home.click();
  await page.getByRole('button', {name: /開始遊戲/}).waitFor();
  assert.equal(await page.locator('canvas[data-battle]').count(), 0);
  assert.equal(await page.locator('.home-screen').count(), 1);
  assert.deepEqual(errors, []);
  console.log('PASS ending home button is absent in battle, top-right on results, and returns to the foyer');
} finally {
  await browser?.close();
  server.kill();
}
