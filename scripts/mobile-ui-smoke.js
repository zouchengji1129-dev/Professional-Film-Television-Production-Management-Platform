'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = 'http://127.0.0.1:4318';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9235;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitJson(url, attempts = 50) {
  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {}
    await delay(150);
  }
  throw new Error('Chrome 调试端口未就绪');
}

async function main() {
  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: '123456789' })
  });
  const loginPayload = await login.json();
  if (!login.ok) throw new Error(loginPayload.error || '管理员登录失败');
  const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
  const [cookieName, cookieValue] = cookie.split('=');

  const profile = path.join(os.tmpdir(), `znee-mobile-ui-${process.pid}`);
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--remote-allow-origins=*',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    'about:blank'
  ], { stdio: 'ignore' });

  try {
    const targets = await waitJson(`http://127.0.0.1:${PORT}/json`);
    const target = targets.find((item) => item.type === 'page');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    let sequence = 0;
    const pending = new Map();
    ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !pending.has(message.id)) return;
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++sequence;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await send('Network.enable');
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.setCookie', {
      name: cookieName,
      value: cookieValue,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Strict'
    });
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
      screenWidth: 390,
      screenHeight: 844
    });
    await send('Emulation.setUserAgentOverride', {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      platform: 'iPhone'
    });

    await send('Page.navigate', { url: `${BASE}/#project/project-infinite-canvas/project-schedule` });
    await delay(1800);
    const schedule = await send('Runtime.evaluate', {
      expression: `(() => {
        const grid = document.querySelector('.schedule-week-grid');
        const sidebar = document.querySelector('.sidebar');
        const input = document.querySelector('.schedule-detail-input');
        return {
          device: document.documentElement.dataset.device,
          label: document.getElementById('device-mode-label')?.textContent || '',
          scheduleColumns: getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length,
          sidebarPosition: getComputedStyle(sidebar).position,
          inputFont: getComputedStyle(input).fontSize,
          hasGachaOption: [...document.querySelectorAll('.schedule-stage-select option')].some((option) => option.value === 'gacha'),
          noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2
        };
      })()`,
      returnByValue: true
    });
    const scheduleValue = schedule.result.value;
    if (scheduleValue.device !== 'mobile' || scheduleValue.label !== '手机模式' || scheduleValue.scheduleColumns !== 1 || scheduleValue.sidebarPosition !== 'fixed' || scheduleValue.inputFont !== '16px' || !scheduleValue.hasGachaOption || !scheduleValue.noHorizontalOverflow) {
      throw new Error(`手机排期布局验证失败：${JSON.stringify(scheduleValue)}`);
    }
    const scheduleShot = await send('Page.captureScreenshot', { format: 'png' });
    const schedulePath = '/tmp/znee-mobile-schedule.png';
    await fs.writeFile(schedulePath, Buffer.from(scheduleShot.data, 'base64'));

    await send('Page.navigate', { url: `${BASE}/#project/project-infinite-canvas/assets` });
    await delay(1200);
    const assets = await send('Runtime.evaluate', {
      expression: `(() => ({
        device: document.documentElement.dataset.device,
        tableDisplay: getComputedStyle(document.querySelector('.asset-table')).display,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2,
        categoryStripScrolls: document.querySelector('.asset-category-strip').scrollWidth > document.querySelector('.asset-category-strip').clientWidth
      }))()`,
      returnByValue: true
    });
    const assetValue = assets.result.value;
    if (assetValue.device !== 'mobile' || assetValue.tableDisplay !== 'block' || !assetValue.noHorizontalOverflow) {
      throw new Error(`手机资产布局验证失败：${JSON.stringify(assetValue)}`);
    }
    const assetShot = await send('Page.captureScreenshot', { format: 'png' });
    const assetPath = '/tmp/znee-mobile-assets.png';
    await fs.writeFile(assetPath, Buffer.from(assetShot.data, 'base64'));

    console.log(JSON.stringify({ ok: true, schedule: scheduleValue, assets: assetValue, screenshots: [schedulePath, assetPath] }, null, 2));
    ws.close();
  } finally {
    chrome.kill('SIGTERM');
    await delay(300);
    await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
