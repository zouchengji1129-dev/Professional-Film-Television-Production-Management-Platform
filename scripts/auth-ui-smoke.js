'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4318';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9234;
const USERS_FILE = path.join(process.env.ZNEE_DATA_DIR ? path.resolve(process.env.ZNEE_DATA_DIR) : path.join(__dirname, '..', 'data'), 'users.json');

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
  if (!cookie) throw new Error('登录未返回会话 Cookie');
  const [cookieName, cookieValue] = cookie.split('=');

  let tempUser = null;
  let deleteTargetUser = null;
  const targetUsername = `可删除用户${crypto.randomBytes(4).toString('hex')}`;
  const createTarget = await fetch(`${BASE}/api/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      username: targetUsername,
      email: `delete-${crypto.randomBytes(4).toString('hex')}@example.com`,
      password: 'TestPass12345',
      professionalRole: 'operations'
    })
  });
  const createTargetPayload = await createTarget.json();
  if (!createTarget.ok) throw new Error(createTargetPayload.error || '创建删除测试用户失败');
  deleteTargetUser = createTargetPayload.user;
  const profile = path.join(os.tmpdir(), `znee-auth-ui-${process.pid}`);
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
    if (!target) throw new Error('未找到 Chrome 页面目标');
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
    await send('Page.navigate', { url: `${BASE}/#user-management` });
    await delay(2200);

    const result = await send('Runtime.evaluate', {
      expression: `({
        title: document.title,
        heading: document.querySelector('.page-head h1')?.textContent || '',
        rows: document.querySelectorAll('[data-user-row]').length,
        currentUser: document.getElementById('current-user-name')?.textContent || '',
        hasManageNav: !document.getElementById('user-management-nav')?.hidden,
        hasAddUser: Boolean(document.querySelector('[data-action="create-user"]')),
        deleteButtons: document.querySelectorAll('[data-action="delete-user"]').length
      })`,
      returnByValue: true
    });
    const value = result.result.value;
    if (!value.heading.includes('用户管理') || value.rows < 1 || !value.hasManageNav || !value.hasAddUser || value.deleteButtons < 1) {
      throw new Error(`用户管理页面验证失败：${JSON.stringify(value)}`);
    }

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const shotPath = '/tmp/znee-user-management.png';
    await fs.writeFile(shotPath, Buffer.from(shot.data, 'base64'));

    await send('Page.navigate', { url: `${BASE}/#project/project-infinite-canvas/project-schedule` });
    await delay(1600);
    const scheduleResult = await send('Runtime.evaluate', {
      expression: `({
        hasCreditTable: Boolean(document.querySelector('.credit-usage-panel')),
        creditForm: Boolean(document.getElementById('credit-entry-form')),
        hasLibTV: [...document.querySelectorAll('#generative-platform-list option')].some(x => x.value === 'LibTV'),
        hasTapNow: [...document.querySelectorAll('#generative-platform-list option')].some(x => x.value === 'TapNow'),
        hasXiman: [...document.querySelectorAll('#generative-platform-list option')].some(x => x.value === '西漫云创'),
        hasPoints: Boolean(document.querySelector('[name="creditPoints"]')),
        hasRmb: Boolean(document.querySelector('[name="creditRmb"]')),
        hasEditor: Boolean(document.querySelector('[name="creditEditorUserId"]')),
        hasHours: Boolean(document.querySelector('[name="creditHours"]')),
        editorOptions: document.querySelectorAll('[name="creditEditorUserId"] option').length
      })`,
      returnByValue: true
    });
    const scheduleValue = scheduleResult.result.value;
    if (!scheduleValue.hasCreditTable || !scheduleValue.creditForm || !scheduleValue.hasLibTV || !scheduleValue.hasTapNow || !scheduleValue.hasXiman || !scheduleValue.hasPoints || !scheduleValue.hasRmb || !scheduleValue.hasEditor || !scheduleValue.hasHours || scheduleValue.editorOptions < 2) {
      throw new Error(`积分消耗表验证失败：${JSON.stringify(scheduleValue)}`);
    }
    await send('Runtime.evaluate', {
      expression: `document.querySelector('.credit-usage-panel')?.scrollIntoView({ block: 'start' })`
    });
    await delay(350);
    const scheduleShot = await send('Page.captureScreenshot', { format: 'png' });
    const scheduleShotPath = '/tmp/znee-credit-usage.png';
    await fs.writeFile(scheduleShotPath, Buffer.from(scheduleShot.data, 'base64'));

    await send('Page.navigate', { url: `${BASE}/#project/project-infinite-canvas/project-team` });
    await delay(1500);
    const teamResult = await send('Runtime.evaluate', {
      expression: `({
        heading: document.querySelector('.team-page h1')?.textContent || '',
        members: document.querySelectorAll('.team-member-card').length,
        hasSearch: Boolean(document.getElementById('team-search-form')),
        roleText: document.querySelector('.team-page-head .chip')?.textContent || ''
      })`,
      returnByValue: true
    });
    const teamValue = teamResult.result.value;
    if (teamValue.heading !== '项目团队' || teamValue.members < 1 || !teamValue.hasSearch || !teamValue.roleText.includes('制片')) {
      throw new Error(`项目团队页面验证失败：${JSON.stringify(teamValue)}`);
    }
    const teamShot = await send('Page.captureScreenshot', { format: 'png' });
    const teamShotPath = '/tmp/znee-project-team.png';
    await fs.writeFile(teamShotPath, Buffer.from(teamShot.data, 'base64'));

    await send('Page.navigate', { url: `${BASE}/#invitations` });
    await delay(1000);
    const invitationCheck = await send('Runtime.evaluate', {
      expression: `({ heading: document.querySelector('.invitations-page h1')?.textContent || '', cards: document.querySelectorAll('.invitation-card').length })`,
      returnByValue: true
    });
    if (invitationCheck.result.value.heading !== '协作邀请') {
      throw new Error(`协作邀请页面验证失败：${JSON.stringify(invitationCheck.result.value)}`);
    }

    const captchaResponse = await fetch(`${BASE}/api/auth/captcha`);
    const captcha = await captchaResponse.json();
    const question = /^(\d+)\s*([+−-])\s*(\d+)/.exec(captcha.question);
    const answer = question[2] === '+' ? Number(question[1]) + Number(question[3]) : Number(question[1]) - Number(question[3]);
    const suffix = crypto.randomBytes(4).toString('hex');
    const register = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: `空白用户${suffix}`,
        email: `blank-${suffix}@example.com`,
        professionalRole: 'screenwriter',
        password: 'TestPass12345',
        captchaId: captcha.id,
        captchaAnswer: String(answer)
      })
    });
    const registerPayload = await register.json();
    if (!register.ok) throw new Error(registerPayload.error || '新用户注册失败');
    tempUser = registerPayload.user;
    const newCookie = (register.headers.get('set-cookie') || '').split(';')[0];
    const [newCookieName, newCookieValue] = newCookie.split('=');
    await send('Network.setCookie', {
      name: newCookieName,
      value: newCookieValue,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Strict'
    });
    await send('Page.navigate', { url: `${BASE}/?new-user-test=1#projects` });
    await delay(1800);
    const blankResult = await send('Runtime.evaluate', {
      expression: `({
        user: document.getElementById('current-user-name')?.textContent || '',
        projects: document.querySelectorAll('.project-card').length,
        hasEmptyState: Boolean(document.querySelector('.personal-empty-state')),
        emptyHeading: document.querySelector('.personal-empty-state h2')?.textContent || ''
      })`,
      returnByValue: true
    });
    const blankValue = blankResult.result.value;
    if (blankValue.projects !== 0 || !blankValue.hasEmptyState) {
      throw new Error(`新用户空白项目页验证失败：${JSON.stringify(blankValue)}`);
    }
    const blankShot = await send('Page.captureScreenshot', { format: 'png' });
    const blankShotPath = '/tmp/znee-new-user-empty.png';
    await fs.writeFile(blankShotPath, Buffer.from(blankShot.data, 'base64'));
    console.log(JSON.stringify({ ok: true, admin: value, schedule: scheduleValue, team: teamValue, invitations: invitationCheck.result.value, newUser: blankValue, screenshots: [shotPath, scheduleShotPath, teamShotPath, blankShotPath] }, null, 2));
    ws.close();
  } finally {
    chrome.kill('SIGTERM');
    await delay(300);
    await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    if (tempUser?.id || deleteTargetUser?.id) {
      const users = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
      users.users = users.users.filter((user) => user.id !== tempUser?.id && user.id !== deleteTargetUser?.id);
      await fs.writeFile(USERS_FILE, `${JSON.stringify(users, null, 2)}
`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
