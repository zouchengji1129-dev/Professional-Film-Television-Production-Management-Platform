'use strict';
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const os = require('node:os');
const fs = require('node:fs/promises');
const path = require('node:path');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const MEMBER_PASSWORD = 'LiveAiWriter!2026';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9255;
const assert = (value, message) => { if (!value) throw new Error(message); };
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitJson(url, attempts = 50) {
  for (let index = 0; index < attempts; index += 1) {
    try { const response = await fetch(url); if (response.ok) return response.json(); } catch {}
    await delay(150);
  }
  throw new Error('Chrome 调试端口未就绪');
}

async function main() {
  const adminLogin = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: 'ZNee', password: ADMIN_PASSWORD }) });
  assert(adminLogin.ok, '管理员登录失败');
  const adminCookie = (adminLogin.headers.get('set-cookie') || '').split(';')[0];
  const adminRequest = async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, { ...options, headers: { 'Content-Type': 'application/json', Cookie: adminCookie, ...(options.headers || {}) } });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
    return payload;
  };
  const username = `live_summary_${crypto.randomBytes(4).toString('hex')}`;
  const user = (await adminRequest('/api/admin/users', { method: 'POST', body: JSON.stringify({ username, email: `${username}@example.com`, password: MEMBER_PASSWORD, professionalRole: 'screenwriter' }) })).user;
  let projectId = '';
  let memberCookie = '';
  try {
    const login = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: username, password: MEMBER_PASSWORD }) });
    assert(login.ok, '编剧登录失败');
    const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
    memberCookie = cookie;
    const request = async (pathname, options = {}) => {
      const response = await fetch(`${BASE}${pathname}`, { ...options, headers: { 'Content-Type': 'application/json', Cookie: cookie, ...(options.headers || {}) } });
      const payload = await response.json().catch(() => ({}));
      return { response, payload };
    };
    const project = (await request('/api/projects', { method: 'POST', body: JSON.stringify({ title: `编剧实拍AI ${Date.now()}`, workflowType: 'live-ai', group: 'production' }) })).payload.project;
    projectId = project.id;
    let workspace = await request('/api/workspace');
    let summary = workspace.payload.projects.find((item) => item.id === project.id);
    assert(summary.counts.episodes === 0, '新项目剧集数不是0');
    await request(`/api/projects/${project.id}/live-ai/episodes`, { method: 'POST', body: JSON.stringify({ number: 7, title: '第七集' }) });
    workspace = await request('/api/workspace');
    summary = workspace.payload.projects.find((item) => item.id === project.id);
    assert(summary.counts.episodes === 1, `新建实拍+AI剧集后项目卡片仍为 ${summary.counts.episodes}`);
    const progress = await request(`/api/projects/${project.id}/progress`, { method: 'PATCH', body: JSON.stringify({ progressTag: '剧本编写中' }) });
    assert(progress.response.ok && progress.payload.project.progressTag === '剧本编写中', '项目创建者无法修改项目进展');

    const profile = path.join(os.tmpdir(), `znee-project-progress-${process.pid}`);
    const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'], { stdio: 'ignore' });
    let ui;
    try {
      const targets = await waitJson(`http://127.0.0.1:${PORT}/json`);
      const target = targets.find((item) => item.type === 'page');
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
      let sequence = 0;
      const pending = new Map();
      ws.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        if (!message.id || !pending.has(message.id)) return;
        const handlers = pending.get(message.id); pending.delete(message.id);
        if (message.error) handlers.reject(new Error(message.error.message)); else handlers.resolve(message.result);
      });
      const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
      const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
      await send('Network.enable'); await send('Page.enable'); await send('Runtime.enable');
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/#projects` });
      await delay(1600);
      const cardPoint = await evaluate(`(() => { const card = document.querySelector('[data-project-card="${project.id}"]'); const rect = card.getBoundingClientRect(); return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cardPoint.x, y: cardPoint.y });
      await delay(250);
      const before = await evaluate(`(() => { const card = document.querySelector('[data-project-card="${project.id}"]'); const select = card?.querySelector('[data-project-progress]'); const rect = card?.getBoundingClientRect(); return { hasSelect: Boolean(select), value: select?.value || '', left: rect?.left || 0, top: rect?.top || 0, width: rect?.width || 0, transform: getComputedStyle(card).transform, hasMotionClass: card.classList.contains('motion-card'), inlineTransform: card.style.transform || '' }; })()`);
      assert(before.hasSelect && before.value === '剧本编写中', '项目创建者看不到项目进展选择器');
      assert(before.transform === 'none' && !before.hasMotionClass && !before.inlineTransform, `项目进展卡片仍存在变换，可能导致下拉菜单漂移：${JSON.stringify(before)}`);
      await evaluate(`(() => { const select = document.querySelector('[data-project-card="${project.id}"] [data-project-progress]'); select.value = '剪辑制作中'; select.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
      await delay(800);
      const after = await evaluate(`(() => { const card = document.querySelector('[data-project-card="${project.id}"]'); const select = card?.querySelector('[data-project-progress]'); const rect = card?.getBoundingClientRect(); return { value: select?.value || '', badge: card?.querySelector('.project-progress-badge')?.textContent || '', left: rect?.left || 0, top: rect?.top || 0, width: rect?.width || 0, transform: getComputedStyle(card).transform, hasMotionClass: card.classList.contains('motion-card') }; })()`);
      assert(after.value === '剪辑制作中' && after.badge === '剪辑制作中', `项目进展选择未生效：${JSON.stringify(after)}`);
      assert(after.transform === 'none' && !after.hasMotionClass, `项目进展卡片仍存在变换：${JSON.stringify(after)}`);
      assert(Math.abs(after.left - before.left) < 2 && Math.abs(after.top - before.top) < 2 && Math.abs(after.width - before.width) < 2, `选择项目进展后卡片发生位移：${JSON.stringify({ before, after })}`);
      ui = { before, after };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }
    console.log(JSON.stringify({ ok: true, projectId, counts: summary.counts, progressTag: '剪辑制作中', ui }, null, 2));
  } finally {
    if (projectId) {
      const response = await fetch(`${BASE}/api/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE', headers: { Cookie: memberCookie || adminCookie } });
    }
    await adminRequest(`/api/admin/users/${encodeURIComponent(user.id)}`, { method: 'DELETE' }).catch(() => {});
  }
}
main().catch((error) => { console.error(error); process.exit(1); });
