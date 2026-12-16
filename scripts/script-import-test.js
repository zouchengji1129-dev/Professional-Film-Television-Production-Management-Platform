'use strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';

async function request(pathname, options = {}) {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.cookie ? { Cookie: options.cookie } : {})
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${pathname}: ${payload.error || response.status}`);
  return payload;
}

async function main() {
  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: PASSWORD })
  });
  const login = await loginResponse.json();
  if (!loginResponse.ok) throw new Error(login.error || '管理员登录失败');
  const cookie = (loginResponse.headers.get('set-cookie') || '').split(';')[0];
  const created = await request('/api/projects', {
    method: 'POST',
    cookie,
    body: JSON.stringify({ title: `剧本导入测试 ${Date.now()}`, group: 'production', genre: '悬疑', format: '竖屏 9:16' })
  });
  const projectId = created.project.id;
  const script = `第一集 雨夜来客\n人物：林默，女，28岁，冷静克制的刑警；周屿，男，30岁，旧书店老板。\n道具：黑色雨伞、刻着编号的旧手机。\n林默在雨夜走进旧书店，周屿递给她一把黑色雨伞。柜台上的旧手机突然亮起，屏幕显示一串编号。\n\n第二集 沉默证词\n人物：林默、周屿、陈姨，55岁，书店邻居。\n道具：旧手机、录音带。\n陈姨否认见过手机，但录音带里出现她的声音。林默发现周屿隐瞒了关键时间线。`;
  const dataBase64 = `data:text/plain;base64,${Buffer.from(script, 'utf8').toString('base64')}`;
  try {
    const analyzed = await request(`/api/projects/${encodeURIComponent(projectId)}/script-import/analyze`, {
      method: 'POST',
      cookie,
      body: JSON.stringify({ filename: '雨夜来客.txt', dataBase64 })
    });
    if (!analyzed.analysis?.episodes?.length) throw new Error('没有分析出剧集');
    const applied = await request(`/api/projects/${encodeURIComponent(projectId)}/script-import/apply`, {
      method: 'POST',
      cookie,
      body: JSON.stringify({ filename: analyzed.filename, analysis: analyzed.analysis })
    });
    const detail = await request(`/api/projects/${encodeURIComponent(projectId)}`, { cookie });
    if (!detail.project.episodes.length) throw new Error('剧集未写入项目');
    if (!applied.characters || !applied.props) throw new Error('人物或道具未写入项目');
    if (!detail.project.promptProfile?.masterPrompt && !detail.project.episodes.some((episode) => episode.videoPrompts)) {
      throw new Error('未生成提示词');
    }
    console.log(JSON.stringify({
      ok: true,
      provider: analyzed.provider,
      model: analyzed.model,
      warning: analyzed.warning,
      textLength: analyzed.textLength,
      analyzedEpisodes: analyzed.analysis.episodes.map((episode) => ({ number: episode.number, title: episode.title, hasPrompts: Boolean(episode.videoPrompts) })),
      characters: detail.project.characters.map((character) => character.name),
      props: detail.project.assets.filter((asset) => asset.category === '道具').map((asset) => asset.name),
      applied
    }, null, 2));
  } finally {
    await request(`/api/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE', cookie }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
