'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9240;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
    body: JSON.stringify({ identifier: 'ZNee', password: PASSWORD })
  });
  const loginPayload = await login.json();
  if (!login.ok) throw new Error(loginPayload.error || '管理员登录失败');
  const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
  const [cookieName, cookieValue] = cookie.split('=');

  const profile = path.join(os.tmpdir(), `znee-upload-ui-${process.pid}`);
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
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
      const handlers = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) handlers.reject(new Error(message.error.message));
      else handlers.resolve(message.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++sequence;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      return result.result.value;
    };
    const checkZones = () => evaluate(`(() => {
      const inputs = [...document.querySelectorAll('input[type="file"]')];
      return { inputs: inputs.length, enhanced: inputs.filter((input) => input.closest('.drag-file-zone')).length };
    })()`);

    await send('Network.enable');
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.setCookie', {
      name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict'
    });

    const checks = [];
    const pages = [
      ['episodes', 'episodes'],
      ['world', 'world']
    ];
    for (const [name, view] of pages) {
      await send('Page.navigate', { url: `${BASE}/?drop-${name}=1#project/project-infinite-canvas/${view}` });
      await delay(1800);
      const result = await checkZones();
      if (result.inputs < 1 || result.enhanced !== result.inputs) throw new Error(`${name} 页面上传区未全部增强：${JSON.stringify(result)}`);
      checks.push({ page: name, ...result });
    }

    for (const [action, name] of [['add-character', '人物弹窗'], ['add-asset', '资产弹窗']]) {
      await send('Page.navigate', { url: `${BASE}/?drop-modal=${action}#project/project-infinite-canvas/episodes` });
      await delay(1800);
      await evaluate(`document.querySelector('[data-action="${action}"]')?.click()`);
      await delay(700);
      const result = await checkZones();
      if (result.inputs < 1 || result.enhanced !== result.inputs) throw new Error(`${name}上传区未全部增强：${JSON.stringify(result)}`);
      checks.push({ page: action, ...result });
      await evaluate(`document.querySelector('[data-modal-close]')?.click()`);
    }

    await send('Page.navigate', { url: `${BASE}/?drop-project-modal=1#projects` });
    await delay(1800);
    await evaluate(`document.querySelector('[data-action="new-project"]')?.click()`);
    await delay(700);
    const projectModal = await checkZones();
    if (projectModal.inputs < 1 || projectModal.enhanced !== projectModal.inputs) throw new Error(`项目弹窗上传区未增强：${JSON.stringify(projectModal)}`);
    checks.push({ page: 'new-project', ...projectModal });
    await evaluate(`document.querySelector('[data-modal-close]')?.click()`);

    await send('Page.navigate', { url: `${BASE}/?drop-import=1#project/project-infinite-canvas/episodes` });
    await delay(1800);
    await evaluate(`document.querySelector('[data-action="import-script"]')?.click()`);
    await delay(2500);
    const importDrop = await evaluate(`(() => {
      const input = document.querySelector('input[name="scriptFile"]');
      const zone = input?.closest('.drag-file-zone');
      if (!input || !zone) return { ok: false, reason: 'missing-zone' };
      const dt = new DataTransfer();
      dt.items.add(new File(['第一集 测试\\n林默走进房间。'], 'drag-test.txt', { type: 'text/plain' }));
      zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      const uploadedText = document.querySelector('[data-script-uploaded]')?.textContent || '';
      return { ok: input.files?.[0]?.name === 'drag-test.txt' && uploadedText.includes('drag-test.txt'), filename: input.files?.[0]?.name || '', uploadedText, draggingClass: zone.classList.contains('drag-file-zone') };
    })()`);
    if (!importDrop.ok) throw new Error(`剧本导入拖拽失败：${JSON.stringify(importDrop)}`);
    checks.push({ page: 'import-script', ...importDrop });

    console.log(JSON.stringify({ ok: true, checks }, null, 2));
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
