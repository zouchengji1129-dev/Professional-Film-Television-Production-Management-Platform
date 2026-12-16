'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9243;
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
  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: PASSWORD })
  });
  const login = await loginResponse.json();
  if (!loginResponse.ok) throw new Error(login.error || '登录失败');
  const cookie = (loginResponse.headers.get('set-cookie') || '').split(';')[0];
  const request = async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
    return payload;
  };
  const project = (await request('/api/projects', {
    method: 'POST', body: JSON.stringify({ title: `排期节点显示测试 ${Date.now()}`, group: 'production' })
  })).project;
  const profile = path.join(os.tmpdir(), `znee-schedule-stage-${process.pid}`);
  try {
    const days = Array.from({ length: 7 }, (_, index) => ({ date: `2026-12-${String(7 + index).padStart(2, '0')}`, stage: index === 0 ? 'gacha' : '', stages: index === 0 ? ['gacha', 'post', 'mix', 'sound', 'delivery'] : [], detail: index === 0 ? '抽卡、后期、混音与交片连续节点' : '', note: '' }));
    await request(`/api/projects/${project.id}/schedule`, { method: 'PUT', body: JSON.stringify({ startDate: '2026-12-07', weekCount: 1, days, creditEntries: [], editingEntries: [] }) });

    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-allow-origins=*',
      `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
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
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.enable');
      await send('Page.enable');
      await send('Runtime.enable');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?schedule-stage-test=1#project/${project.id}/project-schedule` });
      await delay(1600);
      const selected = await evaluate(`(async () => {
        const day = document.querySelector('[data-schedule-day][data-index="0"]');
        const summary = day.querySelector('summary');
        summary.click();
        await new Promise((resolve) => setTimeout(resolve, 120));
        const labels = [...summary.querySelectorAll('.schedule-stage-selected b')].map((node) => node.textContent.trim());
        const options = document.querySelector('.schedule-floating-options');
        const optionLabels = [...options.querySelectorAll('label > span')].map((node) => ({ text: node.textContent.trim(), clientWidth: node.clientWidth, scrollWidth: node.scrollWidth, whiteSpace: getComputedStyle(node).whiteSpace }));
        const rect = options.getBoundingClientRect();
        options.scrollTop = options.scrollHeight;
        const lastLabel = [...options.querySelectorAll('label > span')].at(-1);
        const lastRect = lastLabel.getBoundingClientRect();
        return { labels, summaryText: summary.textContent.trim(), summaryHeight: summary.getBoundingClientRect().height, optionsWidth: rect.width, optionsHeight: rect.height, optionsTop: rect.top, optionsBottom: rect.bottom, optionsScrollTop: options.scrollTop, lastOptionReachable: lastRect.bottom <= rect.bottom + 1 && lastRect.top >= rect.top - 1, optionLabels, clippedOptions: optionLabels.filter((item) => item.scrollWidth > item.clientWidth + 1).map((item) => item.text) };
      })()`);
      const longLabels = ['抽卡 / 生成测试', '剪辑 / 后期', '混音', '声音设计', '交片 / 发布'];
      if (!longLabels.every((label) => selected.labels.includes(label)) || selected.summaryHeight < 32 || selected.clippedOptions.length || !selected.lastOptionReachable || selected.optionsTop < 0 || selected.optionsBottom > 1000) throw new Error(`排期节点显示不完整：${JSON.stringify(selected)}`);

      const rightEdge = await evaluate(`(async () => {
        const day = document.querySelector('[data-schedule-day][data-index="6"]');
        day.querySelector('summary').click();
        await new Promise((resolve) => setTimeout(resolve, 120));
        const rect = document.querySelector('.schedule-floating-options').getBoundingClientRect();
        return { left: rect.left, right: rect.right, viewport: innerWidth };
      })()`);
      if (rightEdge.left < 0 || rightEdge.right > rightEdge.viewport + 1) throw new Error(`右侧菜单越界：${JSON.stringify(rightEdge)}`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const shotPath = '/tmp/znee-schedule-stage-display.png';
      await fs.writeFile(shotPath, Buffer.from(shot.data, 'base64'));
      console.log(JSON.stringify({ ok: true, selected, rightEdge, screenshot: shotPath }, null, 2));
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }
  } finally {
    await request(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
