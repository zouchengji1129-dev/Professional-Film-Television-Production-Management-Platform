'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9236;
const PASSWORD = 'GroupTest!2026';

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

async function api(pathname, options = {}) {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.cookie ? { Cookie: options.cookie } : {}),
      ...(options.headers || {})
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${pathname}: ${payload.error || response.status}`);
  return { payload, response };
}

async function login(identifier) {
  const { payload, response } = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password: identifier === 'ZNee' ? '123456789' : PASSWORD })
  });
  return {
    user: payload.user,
    cookie: (response.headers.get('set-cookie') || '').split(';')[0]
  };
}

async function createProject(cookie, title, group) {
  return (await api('/api/projects', {
    method: 'POST',
    cookie,
    body: JSON.stringify({ title, group, format: '16:9', genre: 'UI 冒烟测试' })
  })).payload.project;
}

async function main() {
  const admin = await login('ZNee');
  const users = (await api('/api/admin/users', { cookie: admin.cookie })).payload.users;
  const techUser = users.find((user) => user.username.startsWith('tech_'));
  const operationsUser = users.find((user) => user.username.startsWith('ops_'));
  if (!techUser || !operationsUser) throw new Error('未找到技术组或运营组测试账号');
  const tech = await login(techUser.username);
  const operations = await login(operationsUser.username);
  const techProject = await createProject(tech.cookie, `技术门户 ${Date.now()}`, 'technology');
  const operationsProject = await createProject(operations.cookie, `运营门户 ${Date.now()}`, 'operations');

  const profile = path.join(os.tmpdir(), `znee-group-ui-${process.pid}`);
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--remote-allow-origins=*',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--window-size=1440,1000',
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
    const evaluate = async (expression) => {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      return result.result.value;
    };
    const setSession = async (cookie) => {
      const [name, value] = cookie.split('=');
      await send('Network.setCookie', {
        name,
        value,
        domain: '127.0.0.1',
        path: '/',
        httpOnly: true,
        sameSite: 'Strict'
      });
    };

    await send('Network.enable');
    await send('Page.enable');
    await send('Runtime.enable');

    await send('Page.navigate', { url: `${BASE}/login` });
    await delay(900);
    const roles = await evaluate(`[...document.querySelectorAll('#register-form select[name="professionalRole"] option')].map((option) => ({ value: option.value, label: option.textContent.trim() }))`);
    for (const expected of ['technology', 'operations']) {
      if (!roles.some((role) => role.value === expected)) throw new Error(`注册身份缺少 ${expected}`);
    }
    if (roles.some((role) => role.value === 'management')) throw new Error('注册身份不应允许选择管理组');

    await setSession(admin.cookie);
    await send('Page.navigate', { url: `${BASE}/?admin-group-ui=1#technology-projects` });
    await delay(1400);
    const adminTech = await evaluate(`({
      title: document.querySelector('.group-portal h1')?.textContent || '',
      workstreams: document.querySelectorAll('.group-workstream-card').length,
      projects: [...document.querySelectorAll('.project-card h3')].map((node) => node.textContent.trim()),
      techNav: !document.querySelector('[data-view="technology-projects"]')?.hidden,
      operationsNav: !document.querySelector('[data-view="operations-projects"]')?.hidden,
      modalGroup: (() => { document.querySelector('[data-action="new-project"]')?.click(); return document.getElementById('new-project-group')?.value || ''; })()
    })`);
    if (adminTech.title !== '技术项目' || adminTech.workstreams !== 4 || !adminTech.techNav || !adminTech.operationsNav || adminTech.modalGroup !== 'technology') {
      throw new Error(`管理员技术门户验证失败：${JSON.stringify(adminTech)}`);
    }
    if (!adminTech.projects.includes(techProject.title) || adminTech.projects.includes(operationsProject.title)) {
      throw new Error(`管理员技术门户项目过滤失败：${JSON.stringify(adminTech.projects)}`);
    }
    const techShot = await send('Page.captureScreenshot', { format: 'png' });
    const techShotPath = '/tmp/znee-technology-projects.png';
    await fs.writeFile(techShotPath, Buffer.from(techShot.data, 'base64'));

    await setSession(tech.cookie);
    await send('Page.navigate', { url: `${BASE}/?tech-group-ui=1#technology-projects` });
    await delay(1400);
    const techView = await evaluate(`({
      user: document.getElementById('current-user-name')?.textContent || '',
      title: document.querySelector('.group-portal h1')?.textContent || '',
      techNav: !document.querySelector('[data-view="technology-projects"]')?.hidden,
      operationsNav: !document.querySelector('[data-view="operations-projects"]')?.hidden,
      projectsNav: !document.querySelector('.nav-item[data-view="projects"]')?.hidden,
      invitationsNav: !document.querySelector('.nav-item[data-view="invitations"]')?.hidden,
      visibleGlobalNav: [...document.querySelectorAll('.nav-item.global-only')].filter((button) => !button.hidden && getComputedStyle(button).display !== 'none').map((button) => button.dataset.view),
      projects: [...document.querySelectorAll('.project-card h3')].map((node) => node.textContent.trim()),
      lockedGroup: (() => { document.querySelector('[data-action="new-project"]')?.click(); const select = document.getElementById('new-project-group'); return { disabled: Boolean(select?.disabled), value: select?.value || '', hidden: document.querySelector('input[type="hidden"][name="group"]')?.value || '' }; })()
    })`);
    if (!techView.techNav || techView.operationsNav || techView.projectsNav || techView.invitationsNav || techView.visibleGlobalNav.join(',') !== 'technology-projects' || !techView.projects.includes(techProject.title) || techView.projects.includes(operationsProject.title) || !techView.lockedGroup.disabled || techView.lockedGroup.hidden !== 'technology') {
      throw new Error(`技术组门户验证失败：${JSON.stringify(techView)}`);
    }

    await send('Page.navigate', { url: `${BASE}/?tech-project-pages=1#project/${encodeURIComponent(techProject.id)}` });
    await delay(1500);
    const techProjectView = await evaluate(`({
      hash: location.hash,
      heading: document.querySelector('.group-project-head h1')?.textContent || '',
      productionNavVisible: [...document.querySelectorAll('.nav-production-only')].some((button) => !button.hidden),
      techNavVisible: [...document.querySelectorAll('.nav-tech-only')].some((button) => !button.hidden),
      visibleProjectNav: [...document.querySelectorAll('#project-nav-group .nav-item[data-view]')].filter((button) => !button.hidden && getComputedStyle(button).display !== 'none').map((button) => button.dataset.view),
      hasTechCards: document.querySelectorAll('.group-workstream-card').length >= 4,
      hasFilmEpisodeNav: !document.querySelector('[data-view="episodes"]')?.hidden
    })`);
    const allowedTechViews = ['tech-dashboard', 'tech-services', 'tech-pipelines', 'tech-operations', 'tech-security', 'tech-delivery', 'project-schedule', 'project-team'];
    if (!techProjectView.hash.includes('/tech-dashboard') || techProjectView.heading !== '技术总览' || techProjectView.productionNavVisible || !techProjectView.techNavVisible || !techProjectView.hasTechCards || techProjectView.hasFilmEpisodeNav || techProjectView.visibleProjectNav.some((view) => !allowedTechViews.includes(view))) {
      throw new Error(`技术项目默认页验证失败：${JSON.stringify(techProjectView)}`);
    }
    const techDashboardShot = await send('Page.captureScreenshot', { format: 'png' });
    const techDashboardShotPath = '/tmp/znee-tech-dashboard.png';
    await fs.writeFile(techDashboardShotPath, Buffer.from(techDashboardShot.data, 'base64'));

    await send('Page.navigate', { url: `${BASE}/?tech-schedule=1#project/${encodeURIComponent(techProject.id)}/project-schedule` });
    await delay(1300);
    const techScheduleUi = await evaluate(`(() => {
      const day = document.querySelector('[data-schedule-day]');
      const boxes = [...day.querySelectorAll('[data-schedule-stage]')];
      if (boxes.length >= 2) {
        boxes[0].checked = true;
        boxes[1].checked = true;
        boxes[0].dispatchEvent(new Event('change', { bubbles: true }));
      }
      return { heading: document.querySelector('.schedule-page h1')?.textContent || '', nodeOptions: boxes.length, hasCompute: [...document.querySelectorAll('.credit-usage-head h2')].some((node) => node.textContent.includes('算力消耗')), hasPeopleHours: [...document.querySelectorAll('.credit-usage-head h2')].some((node) => node.textContent.includes('人员工作时长')), hasExport: Boolean(document.querySelector('[data-action="export-schedule-excel"]')) };
    })()`);
    if (techScheduleUi.heading !== '项目排期' || techScheduleUi.nodeOptions < 5 || !techScheduleUi.hasCompute || !techScheduleUi.hasPeopleHours || !techScheduleUi.hasExport) {
      throw new Error(`技术排期页面验证失败：${JSON.stringify(techScheduleUi)}`);
    }
    await delay(1100);
    const techScheduleData = (await api(`/api/projects/${encodeURIComponent(techProject.id)}/schedule`, { cookie: tech.cookie })).payload.schedule;
    if (!techScheduleData.days.some((day) => Array.isArray(day.stages) && day.stages.length === 2)) {
      throw new Error('技术排期多节点保存失败');
    }
    await send('Page.navigate', { url: `${BASE}/?tech-schedule-shot=1#project/${encodeURIComponent(techProject.id)}/project-schedule` });
    await delay(900);
    const techScheduleShot = await send('Page.captureScreenshot', { format: 'png' });
    const techScheduleShotPath = '/tmp/znee-tech-schedule.png';
    await fs.writeFile(techScheduleShotPath, Buffer.from(techScheduleShot.data, 'base64'));

    await setSession(operations.cookie);
    await send('Page.navigate', { url: `${BASE}/?ops-project-pages=1#project/${encodeURIComponent(operationsProject.id)}` });
    await delay(1400);
    const operationsProjectView = await evaluate(`({
      hash: location.hash,
      heading: document.querySelector('.group-project-head h1')?.textContent || '',
      productionNavVisible: [...document.querySelectorAll('.nav-production-only')].some((button) => !button.hidden),
      opsNavVisible: [...document.querySelectorAll('.nav-ops-only')].some((button) => !button.hidden),
      visibleProjectNav: [...document.querySelectorAll('#project-nav-group .nav-item[data-view]')].filter((button) => !button.hidden && getComputedStyle(button).display !== 'none').map((button) => button.dataset.view),
      hasContentCalendar: document.body.textContent.includes('内容运营日历'),
      workstreamButtons: document.querySelectorAll('.group-workstream-action').length,
      hasSectionEditor: Boolean(document.querySelector('[data-action="edit-section-note"]')),
      hasInvite: Boolean(document.querySelector('[data-view="project-team"]'))
    })`);
    const allowedOpsViews = ['ops-dashboard', 'ops-management', 'ops-content', 'ops-growth', 'ops-data', 'ops-delivery', 'project-schedule', 'project-team'];
    if (!operationsProjectView.hash.includes('/ops-dashboard') || operationsProjectView.heading !== '运营总览' || operationsProjectView.productionNavVisible || !operationsProjectView.opsNavVisible || !operationsProjectView.hasContentCalendar || operationsProjectView.workstreamButtons !== 4 || !operationsProjectView.hasSectionEditor || !operationsProjectView.hasInvite || operationsProjectView.visibleProjectNav.some((view) => !allowedOpsViews.includes(view))) {
      throw new Error(`运营项目默认页验证失败：${JSON.stringify(operationsProjectView)}`);
    }
    const opsDashboardShot = await send('Page.captureScreenshot', { format: 'png' });
    const opsDashboardShotPath = '/tmp/znee-ops-dashboard.png';
    await fs.writeFile(opsDashboardShotPath, Buffer.from(opsDashboardShot.data, 'base64'));

    await api(`/api/projects/${encodeURIComponent(operationsProject.id)}`, {
      method: 'PUT',
      cookie: operations.cookie,
      body: JSON.stringify({ sectionNotes: { 'ops-dashboard': '运营总览协作说明：先确认目标人群、渠道和本周核心指标。' } })
    });
    await send('Page.navigate', { url: `${BASE}/?ops-section-note=1#project/${encodeURIComponent(operationsProject.id)}/ops-dashboard` });
    await delay(900);
    const sectionNoteVisible = await evaluate(`document.querySelector('.project-section-note')?.textContent.includes('运营总览协作说明') || false`);
    if (!sectionNoteVisible) throw new Error('运营页面协作说明保存或展示失败');

    await send('Page.navigate', { url: `${BASE}/?ops-management=1#project/${encodeURIComponent(operationsProject.id)}/ops-management` });
    await delay(1000);
    const operationsManagementView = await evaluate(`({
      heading: document.querySelector('.group-project-head h1')?.textContent || '',
      managementCards: document.querySelectorAll('.ops-management-grid article').length,
      hasExport: Boolean(document.querySelector('[data-action="export-schedule-excel"]')),
      hasInvite: Boolean(document.querySelector('[data-view="project-team"]'))
    })`);
    if (operationsManagementView.heading !== '项目经营与排期' || operationsManagementView.managementCards !== 4 || !operationsManagementView.hasExport || !operationsManagementView.hasInvite) {
      throw new Error(`运营项目经营页面验证失败：${JSON.stringify(operationsManagementView)}`);
    }

    await send('Page.navigate', { url: `${BASE}/?ops-schedule=1#project/${encodeURIComponent(operationsProject.id)}/project-schedule` });
    await delay(1300);
    const operationsScheduleUi = await evaluate(`({
      nodeOptions: document.querySelectorAll('[data-schedule-day] [data-schedule-stage]').length,
      hasResourceCost: [...document.querySelectorAll('.credit-usage-head h2')].some((node) => node.textContent.includes('积分消耗与资源成本')),
      hasPeopleHours: [...document.querySelectorAll('.credit-usage-head h2')].some((node) => node.textContent.includes('人员工作时长')),
      hasExport: Boolean(document.querySelector('[data-action="export-schedule-excel"]'))
    })`);
    if (operationsScheduleUi.nodeOptions < 5 || !operationsScheduleUi.hasResourceCost || !operationsScheduleUi.hasPeopleHours || !operationsScheduleUi.hasExport) {
      throw new Error(`运营排期页面验证失败：${JSON.stringify(operationsScheduleUi)}`);
    }
    const exportResponse = await fetch(`${BASE}/api/projects/${encodeURIComponent(operationsProject.id)}/schedule/export.xlsx`, { headers: { Cookie: operations.cookie } });
    if (!exportResponse.ok || !String(exportResponse.headers.get('content-type')).includes('spreadsheetml')) {
      throw new Error('运营项目 Excel 导出失败');
    }
    await setSession(operations.cookie);
    await send('Page.navigate', { url: `${BASE}/?operations-group-ui=1#operations-projects` });
    await delay(1400);
    const operationsView = await evaluate(`({
      title: document.querySelector('.group-portal h1')?.textContent || '',
      techNav: !document.querySelector('[data-view="technology-projects"]')?.hidden,
      operationsNav: !document.querySelector('[data-view="operations-projects"]')?.hidden,
      projects: [...document.querySelectorAll('.project-card h3')].map((node) => node.textContent.trim())
    })`);
    if (operationsView.title !== '运营项目组' || operationsView.techNav || !operationsView.operationsNav || !operationsView.projects.includes(operationsProject.title) || operationsView.projects.includes(techProject.title)) {
      throw new Error(`运营组门户验证失败：${JSON.stringify(operationsView)}`);
    }
    const operationsShot = await send('Page.captureScreenshot', { format: 'png' });
    const operationsShotPath = '/tmp/znee-operations-projects.png';
    await fs.writeFile(operationsShotPath, Buffer.from(operationsShot.data, 'base64'));

    await api(`/api/projects/${encodeURIComponent(techProject.id)}`, { method: 'DELETE', cookie: tech.cookie });
    await api(`/api/projects/${encodeURIComponent(operationsProject.id)}`, { method: 'DELETE', cookie: operations.cookie });

    console.log(JSON.stringify({
      ok: true,
      roles,
      adminTech,
      techView,
      techProjectView,
      techScheduleUi,
      operationsProjectView,
      sectionNoteVisible,
      operationsManagementView,
      operationsScheduleUi,
      operationsView,
      screenshots: [techShotPath, operationsShotPath, techDashboardShotPath, opsDashboardShotPath, techScheduleShotPath]
    }, null, 2));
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
