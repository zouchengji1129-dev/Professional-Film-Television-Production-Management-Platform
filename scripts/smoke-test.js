'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4318';
const ROOT = path.join(__dirname, '..');
let SESSION_COOKIE = '';

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

async function request(pathname, options = {}) {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(SESSION_COOKIE ? { Cookie: SESSION_COOKIE } : {}),
      ...(options.headers || {})
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${pathname}: ${payload.error || response.status}`);
  return payload;
}

async function main() {
  const checks = [];
  const health = await request('/api/health');
  if (!health.ok || health.version !== 9) throw new Error('健康检查失败');
  checks.push('health');

  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: '123456789' })
  });
  const loginPayload = await loginResponse.json();
  if (!loginResponse.ok || !loginPayload.user?.permissions?.manageUsers || !loginPayload.user.permissions.createUsers || !loginPayload.user.permissions.deleteUsers) throw new Error('管理员登录或账号增删权限失败');
  SESSION_COOKIE = (loginResponse.headers.get('set-cookie') || '').split(';')[0];
  checks.push('admin-login');

  const managedUsername = `SmokeUser_${Date.now().toString(36)}`;
  const createdUser = await request('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify({
      username: managedUsername,
      email: `${managedUsername.toLowerCase()}@example.com`,
      password: 'SmokeUserPass2026!',
      professionalRole: 'technology'
    })
  });
  if (createdUser.user?.username !== managedUsername) throw new Error('管理员添加用户失败');
  let managedUsers = await request('/api/admin/users');
  if (!managedUsers.users.some((user) => user.id === createdUser.user.id)) throw new Error('新用户未出现在用户列表');
  await request(`/api/admin/users/${encodeURIComponent(createdUser.user.id)}`, { method: 'DELETE' });
  managedUsers = await request('/api/admin/users');
  if (managedUsers.users.some((user) => user.id === createdUser.user.id)) throw new Error('管理员删除用户失败');
  checks.push('admin-user-create-delete');

  const promptLibrary = await request('/api/prompt-library');
  if (promptLibrary.prompts.length < 10) throw new Error('默认风格提示词不足');
  checks.push('prompt-library-seed');

  const skillLibrary = await request('/api/skill-library');
  if (skillLibrary.skills.length < 10) throw new Error('默认影视 Skill 不足');
  checks.push('skill-library-seed');

  const colorLibrary = await request('/api/color-library');
  if (colorLibrary.colors.length < 12) throw new Error('默认影调卡不足');
  checks.push('color-library-seed');

  const initial = await request('/api/workspace');
  if (!initial.projects.length) throw new Error('项目库为空');
  const sourceProject = initial.projects.find((project) => project.id === 'project-infinite-canvas');
  if (!sourceProject) throw new Error('现有《无限画布》项目缺失');
  const sourceDetail = await request(`/api/projects/${sourceProject.id}`);
  if (!sourceDetail.project.episodes[0]?.script?.includes('无限画布')) throw new Error('项目详情读取失败');
  checks.push('workspace-summary-and-detail');

  const uploaded = await request('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ filename: 'smoke.png', dataUrl: `data:image/png;base64,${PNG}` })
  });
  const imageResponse = await fetch(`${BASE}${uploaded.url}`, { headers: SESSION_COOKIE ? { Cookie: SESSION_COOKIE } : {} });
  if (!imageResponse.ok) throw new Error('上传图片无法读取');
  checks.push('image-upload');

  const temporaryProject = await request('/api/projects', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Smoke Test Project',
      englishTitle: 'SMOKE',
      genre: '测试',
      format: '9:16',
      logline: 'Temporary isolated project',
      status: '开发中'
    })
  });
  const projectId = temporaryProject.project.id;
  if (!projectId) throw new Error('项目创建失败');
  checks.push('project-create');

  let workspace = await request('/api/workspace');
  if (!workspace.projects.some((project) => project.id === projectId)) throw new Error('新项目未出现在项目总览');
  if (!workspace.projects.every((project) => project.counts && !('episodes' in project))) throw new Error('项目总览泄露了完整内容');
  checks.push('project-list-is-summary');

  const projectUpdated = await request(`/api/projects/${projectId}`, {
    method: 'PUT',
    body: JSON.stringify({ title: 'Smoke Test Project Updated', status: '制作中' })
  });
  if (projectUpdated.project.title !== 'Smoke Test Project Updated') throw new Error('项目更新失败');
  checks.push('project-update');

  const scheduleStart = new Date(Date.UTC(2026, 11, 7));
  const scheduleDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(scheduleStart);
    date.setUTCDate(date.getUTCDate() + index);
    const stages = index === 0 ? ['kickoff'] : index === 5 ? ['shoot', 'post'] : [];
    return {
      date: date.toISOString().slice(0, 10),
      stage: stages[0] || '',
      stages,
      detail: index === 0 ? 'Smoke Kickoff' : index === 5 ? 'Smoke Shooting Day' : '',
      note: 'Temporary schedule'
    };
  });
  const scheduleUpdated = await request(`/api/projects/${projectId}/schedule`, {
    method: 'PUT',
    body: JSON.stringify({
      startDate: '2026-12-07',
      weekCount: 1,
      days: scheduleDays,
      creditEntries: [
        {
          date: '2026-12-07',
          editorUserId: loginPayload.user.id,
          editorName: loginPayload.user.displayName,
          platform: 'LibTV',
          points: 120,
          rmb: 12.5,
          hours: 3.5,
          note: 'Smoke credit'
        }
      ]
    })
  });
  if (scheduleUpdated.schedule.days.length !== 7) throw new Error('项目排期保存失败');
  if (scheduleUpdated.schedule.days[5].stage !== 'shoot') throw new Error('项目阶段保存失败');
  if (scheduleUpdated.schedule.days[5].stages?.join(',') !== 'shoot,post') throw new Error('项目多节点保存失败');
  if (scheduleUpdated.schedule.creditEntries[0]?.platform !== 'LibTV') throw new Error('积分消耗表保存失败');
  if (scheduleUpdated.schedule.creditEntries[0]?.hours !== 3.5) throw new Error('工作小时保存失败');
  if (scheduleUpdated.schedule.creditEntries[0]?.editorUserId !== loginPayload.user.id) throw new Error('积分编辑人保存失败');
  checks.push('project-schedule+credits');

  const projectPromptsUpdated = await request(`/api/projects/${projectId}/prompts`, {
    method: 'PUT',
    body: JSON.stringify({
      masterPrompt: 'Smoke project visual lock',
      characterPrompt: 'Smoke character lock',
      scenePrompt: 'Smoke scene lock',
      cameraPrompt: 'Smoke camera lock',
      negativePrompt: 'Smoke negative lock',
      technicalNotes: '9:16, 6s'
    })
  });
  if (projectPromptsUpdated.promptProfile.masterPrompt !== 'Smoke project visual lock') throw new Error('项目固定提示词更新失败');
  checks.push('project-prompts');

  const temporaryPrompt = await request('/api/prompt-library', {
    method: 'POST',
    body: JSON.stringify({
      category: '测试分类',
      name: 'Smoke Prompt Template',
      summary: 'Temporary',
      prompt: 'Temporary prompt text',
      negative: 'Temporary negative',
      tips: 'Temporary tips',
      tags: ['test']
    })
  });
  const updatedPrompt = await request(`/api/prompt-library/${temporaryPrompt.prompt.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...temporaryPrompt.prompt, name: 'Smoke Prompt Updated' })
  });
  if (!updatedPrompt.prompt.name.includes('Updated')) throw new Error('风格提示词更新失败');
  await request(`/api/prompt-library/${temporaryPrompt.prompt.id}?confirm=1`, { method: 'DELETE' });
  checks.push('prompt-library-crud');

  const temporarySkill = await request('/api/skill-library', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Smoke Skill',
      category: '测试分类',
      summary: 'Temporary skill',
      content: '# Smoke Skill\n\nTemporary content',
      tags: ['test'],
      version: '1.0',
      source: 'test'
    })
  });
  const updatedSkill = await request(`/api/skill-library/${temporarySkill.skill.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...temporarySkill.skill, title: 'Smoke Skill Updated' })
  });
  if (!updatedSkill.skill.title.includes('Updated')) throw new Error('Skill 更新失败');
  await request(`/api/skill-library/${temporarySkill.skill.id}?confirm=1`, { method: 'DELETE' });
  checks.push('skill-library-crud');

  const temporaryColor = await request('/api/color-library', {
    method: 'POST',
    body: JSON.stringify({
      filmTitle: 'Smoke Color Card',
      originalTitle: 'Smoke Color',
      year: '2026',
      category: '测试影调',
      temperature: '冷',
      contrast: '高',
      palette: '#101820, #24444a, #b77b48',
      tone: 'Temporary tone',
      lighting: 'Temporary light',
      materials: 'Temporary materials',
      camera: 'Temporary camera',
      prompt: 'Temporary color prompt',
      tags: ['test']
    })
  });
  const updatedColor = await request(`/api/color-library/${temporaryColor.color.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...temporaryColor.color, filmTitle: 'Smoke Color Updated' })
  });
  if (!updatedColor.color.filmTitle.includes('Updated')) throw new Error('影调卡更新失败');
  await request(`/api/color-library/${temporaryColor.color.id}?confirm=1`, { method: 'DELETE' });
  checks.push('color-library-crud');

  const episodeCreated = await request(`/api/projects/${projectId}/episodes`, {
    method: 'POST',
    body: JSON.stringify({ number: 1, title: 'Smoke Episode', status: '构思中', script: 'temporary', videoPrompts: 'temporary video prompts', keyBeats: [], nextActions: [] })
  });
  const episodeUpdated = await request(`/api/projects/${projectId}/episodes/${episodeCreated.episode.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...episodeCreated.episode, title: 'Smoke Episode Updated' })
  });
  if (!episodeUpdated.episode.title.includes('Updated')) throw new Error('剧集更新失败');
  if (!episodeUpdated.episode.videoPrompts.includes('temporary video prompts')) throw new Error('视频提示词保存失败');
  checks.push('episode-scope+video-prompts');

  const characterCreated = await request(`/api/projects/${projectId}/characters`, {
    method: 'POST',
    body: JSON.stringify({ name: 'Smoke Character', role: '测试', description: 'Temporary', episodeIds: [], tags: [] })
  });
  checks.push('character-scope');

  const assetCreated = await request(`/api/projects/${projectId}/assets`, {
    method: 'POST',
    body: JSON.stringify({ name: 'Smoke Asset', category: '参考', imageUrl: uploaded.url, notes: 'Temporary', episodeIds: [episodeCreated.episode.id], tags: ['test'] })
  });
  const assetUpdated = await request(`/api/projects/${projectId}/assets/${assetCreated.asset.id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...assetCreated.asset, notes: 'Updated asset' })
  });
  if (!assetUpdated.asset.notes.includes('Updated')) throw new Error('资产更新失败');
  checks.push('asset-scope');

  const scopedDetail = await request(`/api/projects/${projectId}`);
  if (scopedDetail.project.episodes.length !== 1) throw new Error('临时项目剧集数量错误');
  if (scopedDetail.project.characters.length !== 1) throw new Error('临时项目人物数量错误');
  if (scopedDetail.project.assets.length !== 1) throw new Error('临时项目资产数量错误');

  const originalStillIntact = await request(`/api/projects/${sourceProject.id}`);
  if (originalStillIntact.project.episodes.length !== sourceDetail.project.episodes.length) throw new Error('原项目剧集被污染');
  if (originalStillIntact.project.characters.length !== sourceDetail.project.characters.length) throw new Error('原项目人物被污染');
  if (originalStillIntact.project.assets.length !== sourceDetail.project.assets.length) throw new Error('原项目资产被污染');
  checks.push('project-isolation');

  await request(`/api/projects/${projectId}`, { method: 'DELETE' });
  workspace = await request('/api/workspace');
  if (workspace.projects.some((project) => project.id === projectId)) throw new Error('临时项目未删除');
  if (!workspace.projects.some((project) => project.id === sourceProject.id)) throw new Error('原项目被误删');
  checks.push('cleanup');

  await fs.unlink(path.join(ROOT, 'data', uploaded.url)).catch(() => {});
  console.log(JSON.stringify({ ok: true, checks }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
