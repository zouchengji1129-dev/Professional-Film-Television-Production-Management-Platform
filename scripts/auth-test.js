'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4318';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const DATA_DIR = process.env.ZNEE_DATA_DIR ? path.resolve(process.env.ZNEE_DATA_DIR) : path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

async function jsonRequest(pathname, options = {}, cookie = '') {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
      ...(options.headers || {})
    },
    redirect: options.redirect || 'follow'
  });
  const type = response.headers.get('content-type') || '';
  const payload = type.includes('application/json') ? await response.json() : await response.text();
  return { response, payload, cookie: getCookie(response) };
}

function getCookie(response) {
  const raw = response.headers.get('set-cookie') || '';
  return raw.split(';')[0];
}

function solve(question) {
  const match = /^(\d+)\s*([+−-])\s*(\d+)/.exec(question);

  if (!match) throw new Error('无法解析验证题');
  const left = Number(match[1]);
  const right = Number(match[3]);
  return String(match[2] === '+' ? left + right : left - right);
}

async function main() {
  const checks = [];
  const root = await fetch(`${BASE}/`, { redirect: 'manual' });
  if (root.status !== 302 || root.headers.get('location') !== '/login') throw new Error('未登录首页未跳转登录页');
  checks.push('unauthenticated-redirect');

  const loginPage = await fetch(`${BASE}/login`);
  if (!loginPage.ok || !(await loginPage.text()).includes('注册新账号')) throw new Error('登录/注册页面异常');
  checks.push('login-page');

  const unauthApi = await jsonRequest('/api/workspace');
  if (unauthApi.response.status !== 401) throw new Error('未登录 API 未拦截');
  checks.push('api-auth-guard');

  const suffix = crypto.randomBytes(4).toString('hex');
  const blockedCaptcha = await jsonRequest('/api/auth/captcha');
  const blockedManagement = await jsonRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username: `管理注册${suffix}`,
      email: `management-${suffix}@example.com`,
      professionalRole: 'management',
      password: 'TestPass12345',
      captchaId: blockedCaptcha.payload.id,
      captchaAnswer: solve(blockedCaptcha.payload.question)
    })
  });
  if (blockedManagement.response.status !== 403) throw new Error('普通注册不应允许选择管理组');
  checks.push('management-registration-blocked');

  const captcha = await jsonRequest('/api/auth/captcha');
  const username = `测试用户${suffix}`;
  const email = `test-${suffix}@example.com`;
  const registered = await jsonRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username,
      email,
      professionalRole: 'screenwriter',
      password: 'TestPass12345',
      captchaId: captcha.payload.id,
      captchaAnswer: solve(captcha.payload.question)
    })
  });
  if (registered.response.status !== 201) throw new Error(`注册失败：${JSON.stringify(registered.payload)}`);
  if (!registered.cookie) throw new Error('注册后未建立会话');
  const tempUser = registered.payload.user;
  checks.push('register-and-captcha');

  const workspace = await jsonRequest('/api/workspace', {}, registered.cookie);
  if (workspace.response.status !== 200) throw new Error('注册用户无法访问项目');
  if (workspace.payload.projects.length !== 0) throw new Error('新用户项目总览不是空白');
  checks.push('new-user-blank-projects');

  const globalSkill = await jsonRequest('/api/skill-library', {}, registered.cookie);
  const globalPrompts = await jsonRequest('/api/prompt-library', {}, registered.cookie);
  if (globalSkill.response.status !== 200 || globalPrompts.response.status !== 200) {
    throw new Error('全局 Skill/提示词库对新用户不可用');
  }
  checks.push('global-libraries-shared');

  const adminLogin = await jsonRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'ZNee', password: ADMIN_PASSWORD })
  });
  if (adminLogin.response.status !== 200 || !adminLogin.payload.user.permissions.manageUsers) {
    throw new Error(`管理员登录失败：${JSON.stringify(adminLogin.payload)}`);
  }
  checks.push('admin-login');

  const adminWorkspace = await jsonRequest('/api/workspace', {}, adminLogin.cookie);
  if (!adminWorkspace.payload.projects.length) throw new Error('管理员工作区没有可见项目');
  const adminProjectId = adminWorkspace.payload.projects[0].id;
  const crossUserProject = await jsonRequest(`/api/projects/${adminProjectId}`, {}, registered.cookie);
  if (crossUserProject.response.status !== 404) throw new Error('普通用户能访问管理员项目');
  checks.push('project-owner-isolation');

  const tempProject = await jsonRequest('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ title: 'Temp Owned Project', status: '构思中' })
  }, registered.cookie);
  if (tempProject.response.status !== 201) throw new Error('新用户无法创建自己的项目');
  const tempProjectId = tempProject.payload.project.id;
  const tempWorkspace = await jsonRequest('/api/workspace', {}, registered.cookie);
  if (!tempWorkspace.payload.projects.some((project) => project.id === tempProjectId)) {
    throw new Error('新用户看不到自己的新项目');
  }
  const adminAfterCreate = await jsonRequest('/api/workspace', {}, adminLogin.cookie);
  if (!adminAfterCreate.payload.projects.some((project) => project.id === tempProjectId)) {
    throw new Error('全局管理员无法看到新用户项目');
  }
  await jsonRequest(`/api/projects/${tempProjectId}`, { method: 'DELETE' }, registered.cookie);
  checks.push('per-user-project-create');

  const users = await jsonRequest('/api/admin/users', {}, adminLogin.cookie);
  if (users.response.status !== 200 || !users.payload.users.some((user) => user.id === tempUser.id)) {
    throw new Error('管理员用户列表缺少测试用户');
  }
  checks.push('user-list');

  const deniedAdmin = await jsonRequest('/api/admin/users', {}, registered.cookie);
  if (deniedAdmin.response.status !== 403) throw new Error('普通用户不应访问用户管理');
  checks.push('admin-authorization');

  const patched = await jsonRequest(`/api/admin/users/${tempUser.id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      permissions: { view: true, edit: false, manageUsers: false },
      active: true
    })
  }, adminLogin.cookie);
  if (patched.response.status !== 200 || patched.payload.user.permissions.edit !== false) {
    throw new Error('用户权限修改失败');
  }
  checks.push('permission-update');

  const readOnlyWrite = await jsonRequest('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ title: 'Should Not Exist' })
  }, registered.cookie);
  if (readOnlyWrite.response.status !== 403) throw new Error('只读用户仍可写入');
  checks.push('read-only-enforced');

  await jsonRequest(`/api/admin/users/${tempUser.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ permissions: { view: true, edit: false, manageUsers: true }, active: true })
  }, adminLogin.cookie);
  const identityEscalation = await jsonRequest(`/api/admin/users/${tempUser.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ professionalRole: 'director' })
  }, registered.cookie);
  if (identityEscalation.response.status !== 403) throw new Error('非 ZNee 用户管理员不应能分配职业身份');
  checks.push('identity-assignment-admin-only');

  const managementAssigned = await jsonRequest(`/api/admin/users/${tempUser.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ professionalRole: 'management' })
  }, adminLogin.cookie);
  if (managementAssigned.response.status !== 200 || managementAssigned.payload.user?.professionalRole !== 'management') {
    throw new Error('ZNee 管理员无法分配管理组身份');
  }
  checks.push('management-assignment-by-znee');

  await jsonRequest(`/api/admin/users/${tempUser.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ permissions: { view: true, edit: true, manageUsers: false }, active: true })
  }, adminLogin.cookie);

  const tempPrompt = await jsonRequest('/api/prompt-library', {
    method: 'POST',
    body: JSON.stringify({ name: 'Temporary Permission Prompt', category: '测试', prompt: 'Test prompt', summary: '', tags: [] })
  }, registered.cookie);
  if (tempPrompt.response.status !== 201) throw new Error('普通用户无法新增提示词模板');
  const deniedPromptDelete = await jsonRequest(`/api/prompt-library/${tempPrompt.payload.prompt.id}?confirm=1`, { method: 'DELETE' }, registered.cookie);
  if (deniedPromptDelete.response.status !== 403) throw new Error('普通用户仍可删除提示词模板');
  await jsonRequest(`/api/prompt-library/${tempPrompt.payload.prompt.id}?confirm=1`, { method: 'DELETE' }, adminLogin.cookie);

  const tempSkill = await jsonRequest('/api/skill-library', {
    method: 'POST',
    body: JSON.stringify({ title: 'Temporary Permission Skill', category: '测试', content: '# Test', summary: '', tags: [] })
  }, registered.cookie);
  if (tempSkill.response.status !== 201) throw new Error('普通用户无法新增 Skill 模板');
  const deniedSkillDelete = await jsonRequest(`/api/skill-library/${tempSkill.payload.skill.id}?confirm=1`, { method: 'DELETE' }, registered.cookie);
  if (deniedSkillDelete.response.status !== 403) throw new Error('普通用户仍可删除 Skill 模板');
  await jsonRequest(`/api/skill-library/${tempSkill.payload.skill.id}?confirm=1`, { method: 'DELETE' }, adminLogin.cookie);

  const tempColor = await jsonRequest('/api/color-library', {
    method: 'POST',
    body: JSON.stringify({ filmTitle: 'Temporary Permission Color', category: '测试', palette: ['#111111', '#222222'], prompt: 'Test', tone: '', lighting: '', materials: '', camera: '', tags: [] })
  }, registered.cookie);
  if (tempColor.response.status !== 201) throw new Error('普通用户无法新增影调卡');
  const deniedColorDelete = await jsonRequest(`/api/color-library/${tempColor.payload.color.id}?confirm=1`, { method: 'DELETE' }, registered.cookie);
  if (deniedColorDelete.response.status !== 403) throw new Error('普通用户仍可删除影调卡');
  await jsonRequest(`/api/color-library/${tempColor.payload.color.id}?confirm=1`, { method: 'DELETE' }, adminLogin.cookie);
  checks.push('global-library-delete-admin-only');

  const disabled = await jsonRequest(`/api/admin/users/${tempUser.id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      permissions: { view: true, edit: false, manageUsers: false },
      active: false
    })
  }, adminLogin.cookie);
  if (disabled.response.status !== 200) throw new Error('停用用户失败');
  const disabledSession = await jsonRequest('/api/workspace', {}, registered.cookie);
  if (disabledSession.response.status !== 401) throw new Error('停用账号会话未失效');
  checks.push('disable-session');

  const data = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
  data.users = data.users.filter((user) => user.id !== tempUser.id);
  await fs.writeFile(USERS_FILE, `${JSON.stringify(data, null, 2)}\n`);

  console.log(JSON.stringify({ ok: true, checks }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
