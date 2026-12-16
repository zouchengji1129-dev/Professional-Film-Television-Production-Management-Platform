'use strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = 'GroupTest!2026';

function assert(condition, message) {
  if (!condition) throw new Error(message);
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

async function login(identifier, password) {
  const { payload, response } = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password })
  });
  return {
    user: payload.user,
    cookie: (response.headers.get('set-cookie') || '').split(';')[0]
  };
}

async function register(username, professionalRole) {
  const { payload: captcha } = await api('/api/auth/captcha');
  const match = String(captcha.question).match(/(\d+)\s*([+−-])\s*(\d+)/);
  assert(match, '无法解析人类验证题');
  const left = Number(match[1]);
  const right = Number(match[3]);
  const answer = match[2] === '+' ? left + right : left - right;
  const { payload, response } = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username,
      email: `${username}@example.com`,
      password: PASSWORD,
      professionalRole,
      captchaId: captcha.id,
      captchaAnswer: String(answer)
    })
  });
  return {
    user: payload.user,
    cookie: (response.headers.get('set-cookie') || '').split(';')[0]
  };
}

async function createProject(cookie, title, group) {
  const { payload } = await api('/api/projects', {
    method: 'POST',
    cookie,
    body: JSON.stringify({
      title,
      englishTitle: title.toUpperCase(),
      group,
      genre: '自动化测试',
      format: '16:9',
      logline: '项目组权限与制片自动加入测试'
    })
  });
  return payload.project;
}

async function workspace(cookie) {
  return (await api('/api/workspace', { cookie })).payload;
}

async function main() {
  const checks = [];
  const health = (await api('/api/health')).payload;
  assert(health.ok && health.version === 9, '健康检查失败');
  checks.push('health-v9');

  const admin = await login('ZNee', '123456789');
  const suffix = Date.now().toString(36);
  const tech = await register(`tech_${suffix}`, 'technology');
  const operations = await register(`ops_${suffix}`, 'operations');
  const management = await register(`mgr_${suffix}`, 'management');
  assert(tech.user.professionalRoleLabel === '技术组', '技术组身份未保存');
  assert(operations.user.professionalRoleLabel === '运营组', '运营组身份未保存');
  assert(management.user.professionalRoleLabel === '管理组', '管理组身份未保存');
  checks.push('new-professional-roles');

  const techProject = await createProject(tech.cookie, `技术项目 ${suffix}`, 'operations');
  assert(techProject.group === 'technology', '技术组创建项目未强制归入技术组');
  assert(techProject.members.some((member) => member.userId === admin.user.id && member.role === 'producer'), '技术项目未自动加入制片');
  checks.push('technology-force-group+producer');

  const techWorkspace = await workspace(tech.cookie);
  assert(techWorkspace.projects.length === 1, '技术组不应看到其他项目');
  assert(techWorkspace.projects.every((project) => project.group === 'technology'), '技术组项目总览混入其他项目组');
  checks.push('technology-only-visibility');

  const operationsProject = await createProject(operations.cookie, `运营项目 ${suffix}`, 'technology');
  assert(operationsProject.group === 'operations', '运营组创建项目未强制归入运营组');
  assert(operationsProject.members.some((member) => member.userId === admin.user.id && member.role === 'producer'), '运营项目未自动加入制片');
  checks.push('operations-force-group+producer');

  const operationsWorkspace = await workspace(operations.cookie);
  assert(operationsWorkspace.projects.length === 1, '运营组不应看到其他项目');
  assert(operationsWorkspace.projects[0].id === operationsProject.id, '运营组项目总览错误');
  checks.push('operations-only-visibility');

  const techAfterOperations = await workspace(tech.cookie);
  assert(!techAfterOperations.projects.some((project) => project.id === operationsProject.id), '技术组看到了运营项目');
  checks.push('cross-group-isolation');

  const managementWorkspace = await workspace(management.cookie);
  assert(managementWorkspace.projects.some((project) => project.id === techProject.id), '管理组无法总览技术项目');
  assert(managementWorkspace.projects.some((project) => project.id === operationsProject.id), '管理组无法总览运营项目');
  checks.push('management-all-projects');

  const managementDetail = await api(`/api/projects/${encodeURIComponent(operationsProject.id)}`, { cookie: management.cookie });
  assert(managementDetail.payload.project.group === 'operations', '管理组无法读取运营项目详情');
  checks.push('management-detail-access');

  const denied = await fetch(`${BASE}/api/projects/${encodeURIComponent(operationsProject.id)}`, {
    headers: { Cookie: tech.cookie }
  });
  assert(denied.status === 404, '技术组越权读取运营项目详情');
  checks.push('cross-group-detail-denied');

  await api(`/api/projects/${encodeURIComponent(techProject.id)}`, { method: 'DELETE', cookie: tech.cookie });
  await api(`/api/projects/${encodeURIComponent(operationsProject.id)}`, { method: 'DELETE', cookie: operations.cookie });
  checks.push('cleanup');

  console.log(JSON.stringify({ ok: true, checks }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
