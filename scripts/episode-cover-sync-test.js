'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9252;
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (value, message) => { if (!value) throw new Error(message); };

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
  assert(loginResponse.ok, login.error || '管理员登录失败');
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

  const upload = await request('/api/upload', {
    method: 'POST', body: JSON.stringify({ filename: '初始封面.png', dataUrl: `data:image/png;base64,${PNG}` })
  });
  const project = (await request('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ title: `剧集封面同步测试 ${Date.now()}`, group: 'production', coverImageUrl: upload.url })
  })).project;
  let projectDeleted = false;
  try {
    const episode = (await request(`/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 1, title: '第一集', status: '制作中', coverImageUrl: upload.url })
    })).episode;

    const profile = path.join(os.tmpdir(), `znee-episode-cover-${process.pid}`);
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
    ], { stdio: 'ignore' });
    let result;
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
      const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
      await send('Network.enable');
      await send('Page.enable');
      await send('Runtime.enable');
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?episode-cover-sync=1#project/${project.id}/episodes` });
      await delay(1800);

      const setCover = await evaluate(`(() => {
        const form = document.getElementById('episode-form');
        const input = form?.querySelector('input[name="coverFile"]');
        const bytes = Uint8Array.from(atob('${PNG}'), (char) => char.charCodeAt(0));
        const file = new File([bytes], '新上传封面.png', { type: 'image/png' });
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        form.requestSubmit();
        return { hasForm: Boolean(form), hasInput: Boolean(input), episodeId: form?.dataset.id || '' };
      })()`);
      assert(setCover.hasForm && setCover.hasInput && setCover.episodeId === episode.id, '剧集封面表单读取失败');

      let updatedProject;
      for (let attempt = 0; attempt < 80; attempt += 1) {
        await delay(250);
        updatedProject = (await request(`/api/projects/${project.id}`)).project;
        if (updatedProject.coverImageUrl && updatedProject.coverImageUrl !== upload.url) break;
      }
      assert(updatedProject.coverImageUrl && updatedProject.coverImageUrl !== upload.url, '上传剧集封面后项目封面没有同步更新');

      await evaluate(`document.querySelector('[data-view="dashboard"]')?.click()`);
      await delay(1200);
      const dashboard = await evaluate(`({
        heroCover: document.querySelector('.hero-cover')?.getAttribute('src') || '',
        episodeCover: document.querySelector('.episode-card-cover')?.getAttribute('src') || ''
      })`);
      assert(dashboard.heroCover === updatedProject.coverImageUrl, `项目工作台封面未更新：${JSON.stringify(dashboard)}`);
      assert(dashboard.episodeCover === updatedProject.coverImageUrl, '剧集卡片封面与项目封面不一致');
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-episode-cover-sync.png', Buffer.from(shot.data, 'base64'));
      result = { initialCover: upload.url, syncedCover: updatedProject.coverImageUrl, dashboard, screenshot: '/tmp/znee-episode-cover-sync.png' };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }
    console.log(JSON.stringify({ ok: true, ...result }, null, 2));
    await request(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await request(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
