'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4318';
const USERS_FILE = path.join(__dirname, '..', 'data', 'users.json');
const STORE_FILE = path.join(__dirname, '..', 'data', 'store.json');
let adminCookie = '';
let memberCookie = '';
let tempUserId = '';
let projectId = '';

async function request(pathname, options = {}, cookie = '') {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
      ...(options.headers || {})
    }
  });
  const payload = await response.json().catch(() => ({}));
  return { response, payload, cookie: (response.headers.get('set-cookie') || '').split(';')[0] };
}

async function login(identifier, password) {
  const result = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password })
  });
  if (!result.response.ok) throw new Error(`登录失败：${JSON.stringify(result.payload)}`);
  return result.cookie;
}

function solve(question) {
  const match = /^(\d+)\s*([+−-])\s*(\d+)/.exec(question);
  if (!match) throw new Error('验证题无法解析');
  return String(match[2] === '+' ? Number(match[1]) + Number(match[3]) : Number(match[1]) - Number(match[3]));
}

async function main() {
  const checks = [];
  adminCookie = await login('ZNee', '123456789');
  const workspace = await request('/api/workspace', {}, adminCookie);
  const project = workspace.payload.projects.find((item) => item.id === 'project-infinite-canvas');
  if (!project) throw new Error('管理员项目不存在');
  projectId = project.id;

  const captcha = await request('/api/auth/captcha');
  const suffix = crypto.randomBytes(4).toString('hex');
  const username = `协作测试${suffix}`;
  const email = `collab-${suffix}@example.com`;
  const registered = await request('/api/auth/register', {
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
  if (!registered.response.ok) throw new Error(`注册测试用户失败：${JSON.stringify(registered.payload)}`);
  memberCookie = registered.cookie;
  tempUserId = registered.payload.user.id;
  checks.push('temp-user-created');

  const search = await request(`/api/projects/${projectId}/collaborators/search?q=${encodeURIComponent(username)}`, {}, adminCookie);
  if (!search.response.ok || !search.payload.users.some((user) => user.id === tempUserId)) throw new Error('制片无法按用户名搜索到协作者');
  checks.push('manager-user-search');

  const invited = await request(`/api/projects/${projectId}/invitations`, {
    method: 'POST',
    body: JSON.stringify({ userId: tempUserId })
  }, adminCookie);
  if (!invited.response.ok) throw new Error(`发送邀请失败：${JSON.stringify(invited.payload)}`);
  const invitationId = invited.payload.invitation.id;
  checks.push('producer-invite');

  const pending = await request('/api/invitations', {}, memberCookie);
  if (!pending.payload.invitations.some((item) => item.id === invitationId)) throw new Error('受邀用户看不到邀请');
  checks.push('invitation-visible');

  const accepted = await request(`/api/invitations/${invitationId}/accept`, { method: 'POST' }, memberCookie);
  if (!accepted.response.ok) throw new Error('接受邀请失败');
  const memberWorkspace = await request('/api/workspace', {}, memberCookie);
  const joinedProject = memberWorkspace.payload.projects.find((item) => item.id === projectId);
  if (!joinedProject || joinedProject.myRole !== 'screenwriter') throw new Error('接受邀请后项目未进入受邀用户总览');
  checks.push('accept-invitation-and-project-list');

  const memberTeam = await request(`/api/projects/${projectId}/team`, {}, memberCookie);
  if (memberTeam.payload.canManage !== false) throw new Error('编剧不应拥有团队管理权限');
  const forbiddenSearch = await request(`/api/projects/${projectId}/collaborators/search?q=rrtt`, {}, memberCookie);
  if (forbiddenSearch.response.status !== 403) throw new Error('普通成员仍可搜索邀请用户');
  checks.push('non-manager-blocked');

  const identityChanged = await request(`/api/admin/users/${tempUserId}`, {
    method: 'PATCH',
    body: JSON.stringify({ professionalRole: 'director' })
  }, adminCookie);
  if (!identityChanged.response.ok) throw new Error('管理员无法修改用户职业身份');
  const directorTeam = await request(`/api/projects/${projectId}/team`, {}, memberCookie);
  if (directorTeam.payload.myRole !== 'director' || directorTeam.payload.canManage !== true) throw new Error('职业身份变更未同步到项目权限');
  checks.push('identity-change-to-director');

  const targetSearch = await request(`/api/projects/${projectId}/collaborators/search?q=rrtt`, {}, memberCookie);
  const target = targetSearch.payload.users.find((user) => user.username === 'rrtt');
  if (!target) throw new Error('导演搜索不到另一个用户');
  const directorInvite = await request(`/api/projects/${projectId}/invitations`, {
    method: 'POST',
    body: JSON.stringify({ userId: target.id })
  }, memberCookie);
  if (!directorInvite.response.ok) throw new Error('导演无法发送邀请');
  const directorInviteId = directorInvite.payload.invitation.id;
  checks.push('director-can-invite');

  const cancelled = await request(`/api/projects/${projectId}/invitations/${directorInviteId}`, { method: 'DELETE' }, memberCookie);
  if (!cancelled.response.ok) throw new Error('导演无法取消邀请');
  checks.push('director-can-cancel');

  const removed = await request(`/api/projects/${projectId}/members/${tempUserId}`, { method: 'DELETE' }, adminCookie);
  if (!removed.response.ok) throw new Error('移除成员失败');
  const afterRemoval = await request('/api/workspace', {}, memberCookie);
  if (afterRemoval.payload.projects.some((item) => item.id === projectId)) throw new Error('移除后仍能看到项目');
  checks.push('member-removed');

  const usersData = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
  usersData.users = usersData.users.filter((user) => user.id !== tempUserId);
  await fs.writeFile(USERS_FILE, `${JSON.stringify(usersData, null, 2)}\n`);
  const store = JSON.parse(await fs.readFile(STORE_FILE, 'utf8'));
  store.invitations = store.invitations.filter((invitation) => invitation.toUserId !== tempUserId && invitation.fromUserId !== tempUserId);
  const projectData = store.projects.find((item) => item.id === projectId);
  projectData.members = projectData.members.filter((member) => member.userId !== tempUserId);
  await fs.writeFile(STORE_FILE, `${JSON.stringify(store, null, 2)}\n`);
  checks.push('cleanup');

  console.log(JSON.stringify({ ok: true, checks }, null, 2));
}

main().catch(async (error) => {
  console.error(error);
  try {
    if (tempUserId) {
      const usersData = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
      usersData.users = usersData.users.filter((user) => user.id !== tempUserId);
      await fs.writeFile(USERS_FILE, `${JSON.stringify(usersData, null, 2)}\n`);
      const store = JSON.parse(await fs.readFile(STORE_FILE, 'utf8'));
      store.invitations = store.invitations.filter((invitation) => invitation.toUserId !== tempUserId && invitation.fromUserId !== tempUserId);
      for (const project of store.projects) {
        project.members = project.members.filter((member) => member.userId !== tempUserId);
      }
      await fs.writeFile(STORE_FILE, `${JSON.stringify(store, null, 2)}\n`);
    }
  } catch {}
  process.exit(1);
});
