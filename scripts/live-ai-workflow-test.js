'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const MEMBER_PASSWORD = 'LiveAiMember!2026';
const EXTERNAL_ROOT = process.env.ZNEE_DRAW_VIDEO_EXTERNAL_DIR || '';
const SAMPLE_VIDEO = process.env.SAMPLE_VIDEO || path.join(__dirname, '..', 'data', 'uploads', 'sample.mp4');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9253;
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
  assert(EXTERNAL_ROOT, '测试需要 ZNEE_DRAW_VIDEO_EXTERNAL_DIR');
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
  const binaryUpload = async (pathname, filePath, filename, mimeType = 'video/mp4') => {
    const body = await fs.readFile(filePath);
    const response = await fetch(`${BASE}${pathname}`, {
      method: 'POST',
      headers: { 'Content-Type': mimeType, 'X-Filename': encodeURIComponent(filename), Cookie: cookie },
      body
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
    return payload;
  };

  const title = `实拍AI测试${Date.now()}`;
  const project = (await request('/api/projects', {
    method: 'POST', body: JSON.stringify({ title, workflowType: 'live-ai', group: 'production', logline: '实拍+AI测试项目' })
  })).project;
  let projectDeleted = false;
  let memberId = '';
  assert(project.workflowType === 'live-ai', '项目未保存实拍+AI类型');
  const memberUsername = `live_ai_editor_${Date.now()}`;
  const member = (await request('/api/admin/users', {
    method: 'POST', body: JSON.stringify({ username: memberUsername, email: `${memberUsername}@example.com`, password: MEMBER_PASSWORD, professionalRole: 'editor' })
  })).user;
  memberId = member.id;
  const invitation = (await request(`/api/projects/${project.id}/invitations`, {
    method: 'POST', body: JSON.stringify({ userId: member.id })
  })).invitation;
  const memberLoginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: memberUsername, password: MEMBER_PASSWORD })
  });
  const memberLogin = await memberLoginResponse.json();
  assert(memberLoginResponse.ok, memberLogin.error || '剪辑成员登录失败');
  const memberCookie = (memberLoginResponse.headers.get('set-cookie') || '').split(';')[0];
  const memberRequest = async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: memberCookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    return { response, payload };
  };
  await memberRequest(`/api/invitations/${invitation.id}/accept`, { method: 'POST' });
  try {
    const episode = (await request(`/api/projects/${project.id}/live-ai/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 3, title: '第三集', notes: '任意集数创建测试' })
    })).episode;
    const segment1 = (await request(`/api/projects/${project.id}/live-ai/episodes/${episode.id}/segments`, {
      method: 'POST', body: JSON.stringify({ number: 1, title: '第一段 AI 替换', instructions: '背景替换为末世城市并增加火光' })
    })).segment;
    const segment2 = (await request(`/api/projects/${project.id}/live-ai/episodes/${episode.id}/segments`, {
      method: 'POST', body: JSON.stringify({ number: 2, title: '第二段 AI 延伸', instructions: '画面向右延伸五秒' })
    })).segment;

    let library = await request(`/api/projects/${project.id}/live-ai`);
    assert(library.episodes.length === 1 && library.episodes[0].segments.length === 2, '剧集或片段自动镜像失败');
    assert(library.storage.externalPath === EXTERNAL_ROOT, '实拍+AI未使用外置硬盘目录');

    const source = await binaryUpload(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/source/upload`, SAMPLE_VIDEO, '第三集第一段实拍.mp4');
    assert(source.episodes[0].segments[0].sourceVideo, '实拍视频上传失败');

    const source2 = await binaryUpload(`/api/projects/${project.id}/live-ai/segments/${segment2.id}/source/upload`, SAMPLE_VIDEO, '第三集第二段实拍.mp4');
    assert(source2.episodes[0].segments.find((item) => item.id === segment2.id).sourceVideo, '第二段实拍视频上传失败');

    const rev1 = await binaryUpload(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/upload`, SAMPLE_VIDEO, 'AI修改1.mp4');
    const rev1Segment = rev1.episodes[0].segments.find((item) => item.id === segment1.id);
    assert(rev1Segment.revisions.length === 1 && rev1Segment.revisions[0].version === 1, '修改片段1未创建');
    assert(rev1Segment.revisions[0].fileName === `${title}-第3集-第1片段-1.mp4`, `修改片段命名错误：${rev1Segment.revisions[0].fileName}`);
  const editorBeforeConfirm = await memberRequest(`/api/projects/${project.id}/live-ai`);
  const editorRev1Before = editorBeforeConfirm.payload.episodes[0].segments.find((item) => item.id === segment1.id)?.revisions?.[0];
  assert(editorRev1Before?.canDelete === true, '未确认片段没有允许普通成员删除');

    let confirmed = await request(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/${rev1Segment.revisions[0].id}/confirm`, { method: 'POST' });
    assert(confirmed.outputs.length === 1, '确认后未进入AI制作成品');
    const firstOutput = confirmed.outputs[0];
  const editorConfirmed = await memberRequest(`/api/projects/${project.id}/live-ai`);
  const editorRev1Confirmed = editorConfirmed.payload.episodes[0].segments.find((item) => item.id === segment1.id)?.revisions?.[0];
  assert(editorRev1Confirmed?.canDelete === false, '已确认片段仍然允许普通成员删除');
  const forbiddenDelete = await memberRequest(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/${rev1Segment.revisions[0].id}`, { method: 'DELETE' });
  assert(forbiddenDelete.response.status === 403, '普通成员可以删除已确认修改片段');
    const finalRoot = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '成片数据库', project.id, 'AI制作成品', '第03集');
    const oldRoot = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '成片数据库', project.id, '旧版本AI制作完成', '第03集');
    await fs.access(path.join(finalRoot, firstOutput.fileName));

    const rev2 = await binaryUpload(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/upload`, SAMPLE_VIDEO, 'AI修改2.mp4');
    const rev2Segment = rev2.episodes[0].segments.find((item) => item.id === segment1.id);
    const latest2 = rev2Segment.revisions[rev2Segment.revisions.length - 1];
    assert(latest2.version === 2 && latest2.fileName === `${title}-第3集-第1片段-2.mp4`, '修改片段2命名错误');
    confirmed = await request(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/${latest2.id}/confirm`, { method: 'POST' });
    const secondOutput = confirmed.outputs[0];
    assert(secondOutput.previousVersions.length === 1, '旧AI版本未归档');
    await fs.access(path.join(finalRoot, secondOutput.fileName));
    await fs.access(path.join(oldRoot, secondOutput.previousVersions[0].fileName));
    const finalFiles = (await fs.readdir(finalRoot)).filter((name) => !name.startsWith('.'));
    assert(finalFiles.length === 1 && finalFiles[0] === secondOutput.fileName, 'AI制作成品未只保留最后版本');

    const imageFile = path.join(os.tmpdir(), `live-ai-storyboard-${process.pid}.png`);
    await fs.writeFile(imageFile, Buffer.from(PNG, 'base64'));
    const storyboard = await binaryUpload(`/api/projects/${project.id}/live-ai/segments/${segment2.id}/storyboard/upload`, imageFile, '第二段故事板.png', 'image/png');
    assert(storyboard.episodes[0].segments.find((item) => item.id === segment2.id).storyboard, '故事板图片上传失败');

    const externalImage = await binaryUpload(`/api/projects/${project.id}/live-ai/images/upload`, imageFile, '人物参考.png', 'image/png');
    assert(String(externalImage.url).includes('/live-ai/images/'), '实拍+AI图片未进入外置图片目录');
    const externalImageResponse = await fetch(`${BASE}${externalImage.url}`, { headers: { Cookie: cookie } });
    assert(externalImageResponse.ok && String(externalImageResponse.headers.get('content-type')).includes('image/png'), '实拍+AI外置图片无法读取');
    await request(`/api/projects/${project.id}/characters`, {
      method: 'POST', body: JSON.stringify({ name: '实拍人物', role: '人物', primaryImageUrl: externalImage.url, imageUrls: [externalImage.url], tags: ['实拍+AI'] })
    });

    const projectFolder = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '实拍+AI', library.storage.projectFolder);
    await fs.access(path.join(projectFolder, '实拍素材'));
    await fs.access(path.join(projectFolder, 'AI制作片段'));
    await fs.access(path.join(projectFolder, '故事板'));

    let uiConfirmedOutput;
    let uiFinalPath = '';
    const profile = path.join(os.tmpdir(), `znee-live-ai-ui-${process.pid}`);
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
    ], { stdio: 'ignore' });
    let ui;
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
      await send('Network.enable'); await send('Page.enable'); await send('Runtime.enable');
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?live-ai-test=1#project/${project.id}/episodes` });
      await delay(2200);
      const episodesUi = await evaluate(`({
        heading: document.querySelector('.view-root h1')?.textContent || '',
        navEpisodes: document.querySelector('[data-view="episodes"] span:last-child')?.textContent || '',
        storyboardVisible: Boolean(document.querySelector('[data-view="storyboard"]:not([hidden])')),
        hasImport: Boolean(document.querySelector('[data-action="import-script"]')),
        segmentCards: document.querySelectorAll('.live-ai-segment-card').length,
        rootText: document.getElementById('view-root')?.innerText.slice(0, 300) || '',
        rootHtml: document.getElementById('view-root')?.innerHTML.slice(0, 300) || ''
      })`);
      assert(episodesUi.heading === '需要AI化部分剧集', `实拍+AI剧集页面标题错误：${JSON.stringify(episodesUi)}`);
      assert(episodesUi.navEpisodes.includes('需要AI化部分剧集'), '导航未切换为需要AI化部分剧集');
      assert(episodesUi.storyboardVisible && !episodesUi.hasImport && episodesUi.segmentCards === 2, `实拍+AI剧集页错误：${JSON.stringify(episodesUi)}`);
      await evaluate(`document.querySelector('.live-ai-segment-card')?.click()`);
      await delay(400);
      const sourceEditor = await evaluate(`({
        hasProgress: Boolean(document.querySelector('[data-live-ai-source-progress]')),
        hasDownload: Boolean(document.querySelector('[data-action="download-live-ai-media"]')),
        hasDelete: Boolean(document.querySelector('[data-action="delete-live-ai-source"]'))
      })`);
      assert(sourceEditor.hasProgress && sourceEditor.hasDownload && sourceEditor.hasDelete, `实拍视频操作区错误：${JSON.stringify(sourceEditor)}`);
      await evaluate(`window.confirm = () => true; document.querySelector('[data-action="delete-live-ai-source"]')?.click(); true`);
      await delay(1000);
      const afterSourceDelete = await request(`/api/projects/${project.id}/live-ai`);
      assert(!afterSourceDelete.episodes[0].segments.find((item) => item.id === segment1.id)?.sourceVideo, '点击删除实拍视频后仍存在');

      await evaluate(`document.querySelector('[data-view="draw-assets"]')?.click()`);
      await delay(1200);
      const drawUi = await evaluate(`({ heading: document.querySelector('.view-root h1')?.textContent || '', segments: document.querySelectorAll('.live-ai-draw-segment').length, episodes: document.querySelectorAll('.live-ai-draw-episode').length, previewVideos: document.querySelectorAll('.live-ai-draw-preview video').length })`);
      assert(drawUi.heading === 'AI 片段素材库' && drawUi.segments === 2 && drawUi.episodes === 1 && drawUi.previewVideos === 1, `AI片段素材库页面错误：${JSON.stringify(drawUi)}`);
      await evaluate(`document.querySelector('[data-action="open-live-ai-segment"]')?.click()`);
      await delay(500);
      const workbench = await evaluate(`({ hasVideo: Boolean(document.querySelector('.live-ai-workbench-modal video')), hasText: Boolean(document.querySelector('[data-live-ai-workbench-feedback]')), revisions: document.querySelectorAll('.live-ai-revision-list article').length, hasConfirm: Boolean(document.querySelector('[data-live-ai-confirm]')), downloadButtons: document.querySelectorAll('[data-action="download-live-ai-media"]').length, deleteButtons: document.querySelectorAll('[data-action="delete-live-ai-revision"]').length, dropAccept: document.querySelector('[data-live-ai-revision-upload]')?.getAttribute('accept') || '', dropMax: Number(document.querySelector('[data-live-ai-revision-upload]')?.dataset.maxFileSize || 0) })`);
      assert(workbench.hasVideo && workbench.hasText && workbench.revisions >= 2 && workbench.hasConfirm && workbench.downloadButtons >= 2 && workbench.deleteButtons >= 2 && workbench.dropAccept.includes('video/mp4') && workbench.dropMax === 10 * 1024 * 1024 * 1024, `片段工作台错误：${JSON.stringify(workbench)}`);
      await evaluate(`(() => {
        const input = document.querySelector('[data-live-ai-revision-upload]');
        const dt = new DataTransfer();
        dt.items.add(new File([new Uint8Array(256)], '拖拽修改片段3.mp4', { type: 'video/mp4' }));
        input.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
        return true;
      })()`);
      let dragUpload;
      for (let attempt = 0; attempt < 80; attempt += 1) {
        await delay(250);
        dragUpload = await evaluate(`({ revisions: document.querySelectorAll('.live-ai-revision-list article').length, text: document.querySelector('.live-ai-revision-list')?.textContent || '' })`);
        if (dragUpload.revisions >= 3) break;
      }
      assert(dragUpload?.revisions >= 3, `拖拽上传修改片段失败：${JSON.stringify(dragUpload)}`);
      const editorAfterDrag = await memberRequest(`/api/projects/${project.id}/live-ai`);
      const editorRev3 = editorAfterDrag.payload.episodes[0].segments.find((item) => item.id === segment1.id)?.revisions?.find((revision) => revision.version === 3);
      assert(editorRev3?.canDelete === true, '未确认修改片段3没有允许普通成员删除');
      await evaluate(`document.querySelector('[data-action="delete-live-ai-revision"][data-version="1"]')?.click()`);
      let deleteRevisionUi;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        await delay(250);
        deleteRevisionUi = await evaluate(`({ revisions: document.querySelectorAll('.live-ai-revision-list article').length, text: document.querySelector('.live-ai-revision-list')?.textContent || '' })`);
        if (deleteRevisionUi.revisions === 2) break;
      }
      assert(deleteRevisionUi?.revisions === 2 && !deleteRevisionUi.text.includes('修改片段 01'), `界面删除修改片段失败：${JSON.stringify(deleteRevisionUi)}`);
      await evaluate(`document.querySelector('[data-live-ai-confirm]')?.click()`);
      for (let attempt = 0; attempt < 80; attempt += 1) {
        await delay(250);
        const current = await request(`/api/projects/${project.id}/live-ai`);
        uiConfirmedOutput = current.outputs[0];
        if (uiConfirmedOutput?.revisionVersion === 3) break;
      }
      assert(uiConfirmedOutput?.revisionVersion === 3, `界面确认无修改后未生成最终版本：${JSON.stringify(uiConfirmedOutput)}`);
      assert(uiConfirmedOutput.previousVersions?.length === 1, '界面确认后旧版本归档数量错误');
      assert(!(await fs.access(path.join(EXTERNAL_ROOT, 'ZNeeStudio', '成片数据库', firstOutput.relativePath)).then(() => true).catch(() => false)), '成片数据库中删除的旧版本文件仍存在');
      uiFinalPath = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '成片数据库', uiConfirmedOutput.relativePath);
      assert(await fs.access(uiFinalPath).then(() => true).catch(() => false), '界面确认后未生成AI制作成品文件');
      await evaluate(`document.querySelector('[data-modal-close]')?.click()`); await delay(200);

      await evaluate(`document.querySelector('[data-view="storyboard"]')?.click()`);
      await delay(1200);
      const boardUi = await evaluate(`({ heading: document.querySelector('.view-root h1')?.textContent || '', cards: document.querySelectorAll('.storyboard-card').length, images: document.querySelectorAll('.storyboard-image-item img').length })`);
      assert(boardUi.heading === '故事板' && boardUi.cards === 2 && boardUi.images === 1, `故事板页面错误：${JSON.stringify(boardUi)}`);
      await evaluate(`(() => {
        const input = document.querySelector('[data-live-ai-storyboard-upload]');
        const dt = new DataTransfer();
        dt.items.add(new File([Uint8Array.from(atob('${PNG}'), c => c.charCodeAt(0))], '故事板2.png', { type: 'image/png' }));
        dt.items.add(new File([Uint8Array.from(atob('${PNG}'), c => c.charCodeAt(0))], '故事板3.png', { type: 'image/png' }));
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      })()`);
      let multiBoardUi;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        await delay(250);
        multiBoardUi = await evaluate(`({ images: document.querySelectorAll('.storyboard-image-item img').length, deletes: document.querySelectorAll('[data-action="delete-live-ai-storyboard"]').length })`);
        if (multiBoardUi.images >= 3) break;
      }
      assert(multiBoardUi?.images === 3 && multiBoardUi.deletes === 3, `故事板多图上传失败：${JSON.stringify(multiBoardUi)}`);
      await evaluate(`document.querySelector('.storyboard-preview-button')?.click()`);
      await delay(250);
      const storyboardPreview = await evaluate(`Boolean(document.querySelector('.image-preview-modal img'))`);
      assert(storyboardPreview, '故事板图片无法预览');
      await evaluate(`document.querySelector('[data-modal-close]')?.click()`); await delay(150);
      await evaluate(`document.querySelector('[data-action="delete-live-ai-storyboard"]')?.click()`);
      let deletedBoardUi;
      for (let attempt = 0; attempt < 40; attempt += 1) {
        await delay(250);
        deletedBoardUi = await evaluate(`({ images: document.querySelectorAll('.storyboard-image-item img').length })`);
        if (deletedBoardUi.images === 2) break;
      }
      assert(deletedBoardUi?.images === 2, `故事板图片删除失败：${JSON.stringify(deletedBoardUi)}`);

      await evaluate(`document.querySelector('[data-view="final-films"]')?.click()`);
      await delay(1200);
      const finalUi = await evaluate(`({ heading: document.querySelector('.view-root h1')?.textContent || '', folder: document.querySelector('.live-ai-final-folder h2')?.textContent || '', cards: document.querySelectorAll('.live-ai-final-card').length, oldText: document.querySelector('.live-ai-final-summary')?.textContent || '' })`);
      assert(finalUi.heading === '成片数据库' && finalUi.folder === 'AI制作成品' && finalUi.cards === 1 && finalUi.oldText.includes('旧版本AI制作完成'), `AI成品页面错误：${JSON.stringify(finalUi)}`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-live-ai-final.png', Buffer.from(shot.data, 'base64'));
      ui = { episodesUi, drawUi, workbench, dragUpload, deleteRevisionUi, uiConfirmedOutput, boardUi, multiBoardUi, storyboardPreview, deletedBoardUi, finalUi, screenshot: '/tmp/znee-live-ai-final.png' };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
      await fs.rm(imageFile, { force: true }).catch(() => {});
    }

    await request(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/${uiConfirmedOutput.revisionId}/unconfirm`, { method: 'POST' });
    await request(`/api/projects/${project.id}/live-ai/segments/${segment1.id}/revisions/${uiConfirmedOutput.revisionId}`, { method: 'DELETE' });
    const afterConfirmedDelete = await request(`/api/projects/${project.id}/live-ai`);
    assert(afterConfirmedDelete.outputs.length === 0, '取消确定并删除后成片数据库仍有记录');
    assert(!(await fs.access(uiFinalPath).then(() => true).catch(() => false)), '取消确定并删除后成片数据库文件仍存在');

    const source1Media = source.episodes[0].segments.find((item) => item.id === segment1.id).sourceVideo;
    const source2Media = source2.episodes[0].segments.find((item) => item.id === segment2.id).sourceVideo;
    const revision1Media = rev1Segment.revisions[0];
    const source1Path = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '实拍+AI', source1Media.relativePath);
    const source2Path = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '实拍+AI', source2Media.relativePath);
    const revision1Path = path.join(EXTERNAL_ROOT, 'ZNeeStudio', '实拍+AI', revision1Media.relativePath);
    assert(!(await fs.access(source1Path).then(() => true).catch(() => false)), '删除后实拍文件1仍存在');
    await request(`/api/projects/${project.id}/live-ai/segments/${segment2.id}/source`, { method: 'DELETE' });
    assert(!(await fs.access(source2Path).then(() => true).catch(() => false)), '删除后实拍文件2仍存在');
    assert(!(await fs.access(revision1Path).then(() => true).catch(() => false)), '界面删除后修改片段文件仍存在');
    const afterDeleteLibrary = await request(`/api/projects/${project.id}/live-ai`);
    const afterDeleteSegment = afterDeleteLibrary.episodes[0].segments.find((item) => item.id === segment1.id);
    assert(!afterDeleteSegment.sourceVideo && afterDeleteSegment.revisions.length === 1, '实拍或修改片段删除状态错误');

    console.log(JSON.stringify({
      ok: true,
      project: { id: project.id, title: project.title, workflowType: project.workflowType },
      storage: library.storage,
      episodes: library.totalEpisodes,
      segments: library.totalSegments,
      revisions: 2,
      finalFile: uiConfirmedOutput.fileName,
      oldVersions: uiConfirmedOutput.previousVersions.length,
      ui
    }, null, 2));
    await request(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await request(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
    if (memberId) await request(`/api/admin/users/${encodeURIComponent(memberId)}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
