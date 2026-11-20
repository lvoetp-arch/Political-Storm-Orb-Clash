import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';

const port = 5176;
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
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`http://127.0.0.1:${port}/?battle=1`);
  await page.waitForFunction(() => document.querySelector('canvas[data-battle]')?.__boardSnapshot?.().artReady);
  const state = () => page.locator('canvas[data-battle]').evaluate(c => c.__boardSnapshot());
  const centerAlpha = () => page.locator('canvas[data-battle]').evaluate(c => {
    const ctx = c.getContext('2d');
    return ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data[3];
  });
  const hudRemains = async () => {
    assert.equal(await page.getByRole('button', {name: /音效|靜音/}).isVisible(), true);
    assert.equal(await page.getByRole('button', {name: '返回選擇對手'}).isVisible(), true);
  };
  await hudRemains();
  assert.equal(await centerAlpha(), 255);

  const framesBeforeWipe = (await state()).renderedFrames;
  await page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-battle]');
    canvas.width = canvas.width;
  });
  await page.waitForFunction(before => {
    const canvas = document.querySelector('canvas[data-battle]');
    const snapshot = canvas.__boardSnapshot();
    const alpha = canvas.getContext('2d').getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data[3];
    return snapshot.renderedFrames > before && alpha === 255;
  }, framesBeforeWipe);
  assert.equal(await centerAlpha(), 255);
  await hudRemains();
  console.log('PASS backing-store wipe does not leave a blank battle canvas');

  const framesBeforeThrow = (await state()).renderedFrames;
  await page.evaluate(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const original = proto.drawImage;
    let once = false;
    proto.drawImage = function (...args) {
      if (!once && this.canvas?.dataset?.battle === 'true') {
        once = true;
        proto.drawImage = original;
        throw new Error('simulated paint failure');
      }
      return original.apply(this, args);
    };
  });
  await page.waitForFunction(before => document.querySelector('canvas[data-battle]').__boardSnapshot().renderedFrames > before + 3, framesBeforeThrow);
  assert.equal(await centerAlpha(), 255);
  await hudRemains();
  console.log('PASS paint exception does not freeze a white canvas with leftover HUD');

  await page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-battle]');
    canvas.width = canvas.width;
    Object.defineProperty(document, 'hidden', {configurable: true, get: () => false});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await centerAlpha(), 255);
  await hudRemains();
  await mkdir('test-results', {recursive: true});
  await page.screenshot({path: 'test-results/battle-white-screen-recovery.png'});
  console.log('PASS returning to the tab restores a discarded battle buffer');
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
