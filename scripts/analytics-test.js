'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const USER_PASSWORD = 'AnalyticsTest!2026';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9244;
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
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

async function login(identifier, password) {
  const response = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password })
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || `登录失败：${identifier}`);
  return { user: payload.user, cookie: (response.headers.get('set-cookie') || '').split(';')[0] };
}

async function api(cookie, pathname, options = {}) {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}), ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(payload.error || `${pathname}: ${response.status}`), { status: response.status });
  return payload;
}

async function main() {
  const admin = await login('ZNee', ADMIN_PASSWORD);
  const suffix = Date.now().toString(36);
  const createdUsers = [];
  const createUser = async (username, professionalRole) => {
    const payload = await api(admin.cookie, '/api/admin/users', {
      method: 'POST', body: JSON.stringify({ username, email: `${username}@example.com`, password: USER_PASSWORD, professionalRole })
    });
    createdUsers.push(payload.user.id);
    return login(username, USER_PASSWORD);
  };
  const writer = await createUser(`writer_${suffix}`, 'screenwriter');
  const editor = await createUser(`editor_${suffix}`, 'editor');
  const director = await createUser(`director_${suffix}`, 'director');
  let projectDeleted = false;
  let project = null;
  try {
    project = (await api(writer.cookie, '/api/projects', {
      method: 'POST', body: JSON.stringify({ title: `数据看板验收 ${suffix}`, group: 'production', genre: '测试' })
    })).project;
    const episode = (await api(writer.cookie, `/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 1, title: '数据第一集', script: '编剧实际编写的剧集内容', status: '制作中' })
    })).episode;
    const uploaded = await api(writer.cookie, '/api/upload', {
      method: 'POST', body: JSON.stringify({ filename: 'analytics.png', dataUrl: `data:image/png;base64,${PNG}` })
    });
    await api(writer.cookie, `/api/projects/${project.id}/assets`, {
      method: 'POST', body: JSON.stringify({ name: '数据验收资产', category: '参考', imageUrl: uploaded.url, notes: 'analytics', episodeIds: [episode.id], tags: ['验收'] })
    });
    for (const member of [editor, director]) {
      const invitation = (await api(admin.cookie, `/api/projects/${project.id}/invitations`, {
        method: 'POST', body: JSON.stringify({ userId: member.user.id })
      })).invitation;
      await api(member.cookie, `/api/invitations/${invitation.id}/accept`, { method: 'POST' });
    }
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    await api(writer.cookie, `/api/projects/${project.id}/schedule`, {
      method: 'PUT', body: JSON.stringify({
        startDate: today,
        weekCount: 1,
        days: Array.from({ length: 7 }, (_, index) => ({ date: new Date(Date.parse(`${today}T00:00:00Z`) + index * 86400000).toISOString().slice(0, 10), stage: '', stages: [], detail: '', note: '' })),
        creditEntries: [{ id: 'credit-analytics', date: today, editorUserId: writer.user.id, editorName: writer.user.displayName, platform: 'LibTV', points: 120, rmb: 12, hours: 4, note: '验收积分' }],
        editingEntries: [{ id: 'edit-analytics', date: today, editorUserId: editor.user.id, editorName: editor.user.displayName, hours: 2, note: '验收剪辑' }]
      })
    });

    const projectAnalytics = (await api(director.cookie, `/api/projects/${project.id}/analytics`)).analytics;
    if (projectAnalytics.summary.totalPoints !== 120 || projectAnalytics.summary.editingHours !== 2 || projectAnalytics.summary.totalHours !== 6 || projectAnalytics.summary.writingHours !== 4) throw new Error(`项目汇总错误：${JSON.stringify(projectAnalytics.summary)}`);
    if (projectAnalytics.episodeAuthors[0]?.name !== writer.user.displayName) throw new Error('剧集作者归属错误');
    if (projectAnalytics.uploads[0]?.uploaderName !== writer.user.displayName) throw new Error('资产上传者归属错误');
    let denied = false;
    try { await api(writer.cookie, `/api/projects/${project.id}/analytics`); } catch (error) { denied = error.status === 403; }
    if (!denied) throw new Error('编剧不应有权查看项目数据看板');

    const globalAnalytics = (await api(admin.cookie, '/api/analytics/overview')).analytics;
    const globalProject = globalAnalytics.projects.find((item) => item.id === project.id);
    const personRow = globalAnalytics.personProjects.find((item) => item.projectId === project.id && item.userId === writer.user.id);
    if (!globalProject || globalProject.totalPoints !== 120 || !personRow || personRow.totalHours !== 4 || personRow.todayPoints !== 120) throw new Error('全局汇总错误');

    const profile = path.join(os.tmpdir(), `znee-analytics-${process.pid}`);
    const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'], { stdio: 'ignore' });
    let ui;
    try {
      const targets = await waitJson(`http://127.0.0.1:${PORT}/json`);
      const target = targets.find((item) => item.type === 'page');
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
      let sequence = 0; const pending = new Map();
      ws.addEventListener('message', (event) => { const message = JSON.parse(event.data); if (!message.id || !pending.has(message.id)) return; const handlers = pending.get(message.id); pending.delete(message.id); if (message.error) handlers.reject(new Error(message.error.message)); else handlers.resolve(message.result); });
      const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
      const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
      const [cookieName, cookieValue] = admin.cookie.split('=');
      await send('Network.enable'); await send('Page.enable'); await send('Runtime.enable');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?analytics-test=1#project/${project.id}/project-data` });
      await delay(1600);
      const projectUI = await evaluate(`({ heading: document.querySelector('.analytics-head h1')?.textContent || '', kpis: document.querySelectorAll('.analytics-kpi-grid article').length, bars: document.querySelectorAll('.analytics-bar-row').length, authors: document.querySelectorAll('.analytics-table tbody tr').length })`);
      if (projectUI.heading !== '项目数据看板' || projectUI.kpis < 6 || projectUI.bars < 1 || projectUI.authors < 1) throw new Error(`项目看板 UI 错误：${JSON.stringify(projectUI)}`);
      await send('Page.navigate', { url: `${BASE}/?analytics-global=1#global-data` });
      await delay(1600);
      const globalUI = await evaluate(`({ heading: document.querySelector('.analytics-head h1')?.textContent || '', kpis: document.querySelectorAll('.analytics-kpi-grid article').length, rows: document.querySelectorAll('.analytics-person-project-table tbody tr').length, hasProjectTitle: document.body.textContent.includes(${JSON.stringify(project.title)}) })`);
      if (globalUI.heading !== '全局数据看板' || globalUI.kpis < 8 || globalUI.rows < 1 || !globalUI.hasProjectTitle) throw new Error(`全局看板 UI 错误：${JSON.stringify(globalUI)}`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const shotPath = '/tmp/znee-global-analytics.png';
      await fs.writeFile(shotPath, Buffer.from(shot.data, 'base64'));
      ui = { projectUI, globalUI, screenshot: shotPath };
      ws.close();
    } finally {
      chrome.kill('SIGTERM'); await delay(300); await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }
    await api(writer.cookie, `/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
    console.log(JSON.stringify({ ok: true, projectSummary: projectAnalytics.summary, globalSummary: globalAnalytics.summary, ui }, null, 2));
  } finally {
    if (!projectDeleted && project) await api(writer.cookie, `/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
    for (const id of createdUsers) await api(admin.cookie, `/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
