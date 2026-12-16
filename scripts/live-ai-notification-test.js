'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PASSWORD = 'NotificationAdmin!2026';
const MEMBER_PASSWORD = 'NotificationMember!2026';
const PORT = 4331;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CDP_PORT = 9261;
const SAMPLE_VIDEO = process.env.SAMPLE_VIDEO || path.join(ROOT, 'data/uploads/1795972427442-dd1a11cc36ac.mp4');
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (value, message) => { if (!value) throw new Error(message); };

async function waitForHealth(attempts = 80) {
  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetch(`${BASE}/api/health`);
      if (response.ok) return response.json();
    } catch {}
    await delay(150);
  }
  throw new Error('隔离测试服务启动超时');
}

async function waitJson(url, attempts = 80) {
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
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password })
  });
  const payload = await response.json();
  assert(response.ok, payload.error || `${identifier} 登录失败`);
  return (response.headers.get('set-cookie') || '').split(';')[0];
}

function client(cookie) {
  return async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
    return payload;
  };
}

async function uploadVideo(cookie, pathname, filename) {
  const body = await fs.readFile(SAMPLE_VIDEO);
  const response = await fetch(`${BASE}${pathname}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'video/mp4',
      'X-Filename': encodeURIComponent(filename),
      Cookie: cookie
    },
    body
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
  return payload;
}

async function main() {
  await fs.access(SAMPLE_VIDEO);
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'znee-live-ai-notification-'));
  const dataDir = path.join(tempRoot, 'data');
  const externalDir = path.join(tempRoot, 'external');
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(externalDir, { recursive: true });

  let stdout = '';
  let stderr = '';
  const server = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      ZNEE_DATA_DIR: dataDir,
      ZNEE_DRAW_VIDEO_EXTERNAL_DIR: externalDir,
      ADMIN_PASSWORD: PASSWORD,
      ZNEE_DISABLE_ANALYTICS_SCHEDULER: '1'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  server.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
  server.stderr.on('data', (chunk) => { stderr += chunk.toString(); });

  try {
    const health = await waitForHealth();
    assert(health.ok, '隔离测试服务健康检查失败');

    const adminCookie = await login('ZNee', PASSWORD);
    const admin = client(adminCookie);
    const suffix = Date.now();
    const project = (await admin('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: `AI批注通知测试${suffix}`,
        workflowType: 'live-ai',
        group: 'production'
      })
    })).project;

    const uploaderName = `ai_uploader_${suffix}`;
    const annotatorName = `ai_annotator_${suffix}`;
    const uploader = (await admin('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        username: uploaderName,
        email: `${uploaderName}@example.com`,
        password: MEMBER_PASSWORD,
        professionalRole: 'editor'
      })
    })).user;
    const annotator = (await admin('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        username: annotatorName,
        email: `${annotatorName}@example.com`,
        password: MEMBER_PASSWORD,
        professionalRole: 'editor'
      })
    })).user;

    for (const user of [uploader, annotator]) {
      const invitation = (await admin(`/api/projects/${project.id}/invitations`, {
        method: 'POST',
        body: JSON.stringify({ userId: user.id })
      })).invitation;
      const memberCookie = await login(user.username, MEMBER_PASSWORD);
      await client(memberCookie)(`/api/invitations/${invitation.id}/accept`, { method: 'POST' });
    }

    const uploaderCookie = await login(uploaderName, MEMBER_PASSWORD);
    const annotatorCookie = await login(annotatorName, MEMBER_PASSWORD);
    const uploaderApi = client(uploaderCookie);
    const annotatorApi = client(annotatorCookie);

    const episode = (await admin(`/api/projects/${project.id}/live-ai/episodes`, {
      method: 'POST',
      body: JSON.stringify({ number: 2, title: '通知测试集' })
    })).episode;
    const segment = (await admin(`/api/projects/${project.id}/live-ai/episodes/${episode.id}/segments`, {
      method: 'POST',
      body: JSON.stringify({ number: 1, title: '通知测试片段', instructions: '替换背景并调整光线' })
    })).segment;

    const v1Upload = await uploadVideo(
      uploaderCookie,
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/revisions/upload`,
      'AI修改片段-v1.mp4'
    );
    const v1 = v1Upload.episodes.flatMap((item) => item.segments).find((item) => item.id === segment.id)?.latestRevision;
    assert(v1 && v1.version === 1 && v1.uploadedBy === uploader.id, 'v1 上传人或版本号错误');

    const annotationText = '第3秒人物边缘需要重新处理';
    const annotationResult = await annotatorApi(
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/revisions/${v1.id}/annotations`,
      {
        method: 'POST',
        body: JSON.stringify({ content: annotationText, timecodeSeconds: 3, frameRate: 25, x: 0.5, y: 0.4 })
      }
    );
    assert(annotationResult.notifiedCount === 1, '添加批注后没有通知视频上传人');
    assert(annotationResult.notified[0].id === uploader.id, '批注通知发给了错误的用户');
    assert(annotationResult.annotation.content === annotationText, '批注内容未保存');

    const uploaderNotifications = (await uploaderApi('/api/notifications')).notifications;
    const uploaderNotice = uploaderNotifications.find((item) => item.kind === 'live-ai-revision-annotation');
    assert(uploaderNotice, '视频上传人未收到批注通知');
    assert(uploaderNotice.liveSegmentId === segment.id, '批注通知缺少片段定位');
    assert(uploaderNotice.liveRevisionId === v1.id, '批注通知缺少版本定位');
    assert(uploaderNotice.liveAnnotationId === annotationResult.annotation.id, '批注通知缺少批注定位');
    assert(uploaderNotice.episodeNumber === 2 && uploaderNotice.version === 1, '批注通知集数或版本错误');
    assert(uploaderNotice.message.includes(annotationText), '批注通知未包含修改内容');

    const v2Upload = await uploadVideo(
      uploaderCookie,
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/revisions/upload`,
      'AI修改片段-v2.mp4'
    );
    assert(v2Upload.notifiedAnnotators?.length === 1, '重新上传后没有通知之前的批注人');
    assert(v2Upload.notifiedAnnotators[0].id === annotator.id, '新版本通知发给了错误的批注人');
    const v2 = v2Upload.episodes.flatMap((item) => item.segments).find((item) => item.id === segment.id)?.latestRevision;
    assert(v2 && v2.version === 2, 'v2 版本号错误');

    const annotatorNotifications = (await annotatorApi('/api/notifications')).notifications;
    const revisionNotice = annotatorNotifications.find((item) => item.kind === 'live-ai-revision-uploaded');
    assert(revisionNotice, '批注人未收到新版本通知');
    assert(revisionNotice.liveSegmentId === segment.id, '新版本通知缺少片段定位');
    assert(revisionNotice.liveRevisionId === v2.id, '新版本通知未指向 v2');
    assert(revisionNotice.version === 2 && revisionNotice.episodeNumber === 2, '新版本通知版本或集数错误');
    assert(revisionNotice.message.includes('新的修改片段 v2'), '新版本通知文案错误');

    const confirmed = await uploaderApi(
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/revisions/${v2.id}/confirm`,
      { method: 'POST' }
    );
    const confirmedRevision = confirmed.episodes.flatMap((item) => item.segments).find((item) => item.id === segment.id)?.latestRevision;
    assert(confirmedRevision?.confirmedAt, '确认无修改后版本未锁定');
    assert(confirmedRevision?.canUnconfirm, '确认无修改后未提供取消确认能力');
    assert(confirmed.outputs.some((item) => item.segmentId === segment.id), '确认无修改后未生成 AI制作成品');
    const blockedAnnotationResponse = await fetch(
      `${BASE}/api/projects/${project.id}/live-ai/segments/${segment.id}/revisions/${v2.id}/annotations`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: annotatorCookie },
        body: JSON.stringify({ content: '确认后不应写入', timecodeSeconds: 1 })
      }
    );
    assert(blockedAnnotationResponse.status === 409, '已确认版本仍允许通过接口新增批注');

    const profile = path.join(tempRoot, 'chrome-profile');
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-allow-origins=*', `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
    ], { stdio: 'ignore' });
    try {
      const targets = await waitJson(`http://127.0.0.1:${CDP_PORT}/json`);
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
      const evaluate = async (expression) => (
        await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      ).result.value;
      await send('Network.enable');
      await send('Page.enable');
      await send('Runtime.enable');
      const [cookieName, cookieValue] = uploaderCookie.split('=');
      await send('Network.setCookie', {
        name: cookieName,
        value: cookieValue,
        domain: '127.0.0.1',
        path: '/',
        httpOnly: true,
        sameSite: 'Strict'
      });
      await send('Page.navigate', { url: `${BASE}/?live-ai-notification-test=1#projects` });
      await delay(2600);
      const badge = await evaluate(`Number(document.querySelector('#top-notification-badge')?.textContent || 0)`);
      assert(badge >= 1, '视频上传人页面未显示未读通知角标');
      await evaluate(`document.getElementById('top-notifications')?.click(); true`);
      await delay(250);
      const menuState = await evaluate(`({
        itemCount: document.querySelectorAll('.notification-menu-item').length,
        firstKindTitle: document.querySelector('.notification-menu-item strong')?.textContent || '',
        hasRevisionCopy: (document.querySelector('.notification-menu-list')?.innerText || '').includes('有新批注')
      })`);
      assert(menuState.itemCount >= 1 && menuState.hasRevisionCopy, `通知菜单未显示批注通知：${JSON.stringify(menuState)}`);
      await evaluate(`document.querySelector('.notification-menu-item')?.click(); true`);
      await delay(2600);
      const deepLinkState = await evaluate(`({
        modalOpen: Boolean(document.querySelector('.live-ai-workbench-modal')),
        modalTitle: document.querySelector('.modal-shell h2')?.textContent || document.querySelector('.modal h2')?.textContent || '',
        activeNoteId: document.querySelector('[data-live-ai-revision-note-card].is-active')?.dataset.liveAiRevisionNoteCard || '',
        activeNoteText: document.querySelector('[data-live-ai-revision-note-card].is-active')?.innerText || ''
      })`);
      assert(deepLinkState.modalOpen, `通知点击后未打开片段工作台：${JSON.stringify(deepLinkState)}`);
      assert(deepLinkState.activeNoteId === annotationResult.annotation.id, `通知点击后未定位到批注：${JSON.stringify(deepLinkState)}`);
      assert(deepLinkState.activeNoteText.includes(annotationText), '通知点击后批注内容不可见');
      const notificationShot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-live-ai-notification.png', Buffer.from(notificationShot.data, 'base64'));

      await evaluate(`(async () => {
        closeModal();
        await openProject(${JSON.stringify(project.id)}, 'draw-assets');
        appState.liveAiSelectedSegmentId = ${JSON.stringify(segment.id)};
        appState.liveAiSelectedRevisionId = ${JSON.stringify(v2.id)};
        openLiveAiSegmentWorkbench(${JSON.stringify(segment.id)});
        return true;
      })()`);
      await delay(900);
      const confirmedUi = await evaluate(`({
        unconfirmVisible: Boolean(document.querySelector('[data-live-ai-unconfirm]')),
        unconfirmText: document.querySelector('[data-live-ai-unconfirm]')?.textContent?.trim() || '',
        confirmVisible: Boolean(document.querySelector('[data-live-ai-confirm]')),
        feedbackDisabled: Boolean(document.querySelector('[data-live-ai-workbench-feedback]')?.disabled),
        composerVisible: Boolean(document.querySelector('[data-live-ai-revision-note-form]')),
        lockVisible: Boolean(document.querySelector('.live-ai-confirmed-edit-lock'))
      })`);
      assert(confirmedUi.unconfirmVisible, `确认后未显示取消确认按钮：${JSON.stringify(confirmedUi)}`);
      assert(confirmedUi.unconfirmText.includes('取消确认无修改'), '取消确认按钮文案错误');
      assert(!confirmedUi.confirmVisible, '确认后仍显示“确定无修改”按钮');
      assert(confirmedUi.feedbackDisabled && !confirmedUi.composerVisible && confirmedUi.lockVisible, `确认后批注仍可编辑：${JSON.stringify(confirmedUi)}`);
      await evaluate(`document.querySelector('.live-ai-workbench-actions')?.scrollIntoView({ block: 'center' }); true`);
      await delay(250);
      const confirmedShot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-live-ai-confirmed.png', Buffer.from(confirmedShot.data, 'base64'));

      await evaluate(`window.confirm = () => true; document.querySelector('[data-live-ai-unconfirm]')?.click(); true`);
      await delay(1800);
      const editableUi = await evaluate(`({
        unconfirmVisible: Boolean(document.querySelector('[data-live-ai-unconfirm]')),
        confirmVisible: Boolean(document.querySelector('[data-live-ai-confirm]')),
        feedbackDisabled: Boolean(document.querySelector('[data-live-ai-workbench-feedback]')?.disabled),
        composerVisible: Boolean(document.querySelector('[data-live-ai-revision-note-form]')),
        lockVisible: Boolean(document.querySelector('.live-ai-confirmed-edit-lock')),
        selectedVersion: document.querySelector('.live-ai-compare-pane.result header span')?.textContent || ''
      })`);
      const unconfirmShot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-live-ai-unconfirm.png', Buffer.from(unconfirmShot.data, 'base64'));
      assert(!editableUi.unconfirmVisible, `取消确认后按钮仍然存在：${JSON.stringify(editableUi)}`);
      assert(editableUi.confirmVisible, `取消确认后未恢复“确定无修改”按钮：${JSON.stringify(editableUi)}`);
      assert(!editableUi.feedbackDisabled && editableUi.composerVisible && !editableUi.lockVisible, `取消确认后批注未恢复编辑：${JSON.stringify(editableUi)}`);
      assert(editableUi.selectedVersion.includes('v02'), `取消确认后未保持当前 v2 版本：${JSON.stringify(editableUi)}`);
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
    }

    await uploadVideo(
      uploaderCookie,
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/source/upload`,
      '实拍原片.mp4'
    );
    const sourceAnnotation = await annotatorApi(
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/source-annotations`,
      {
        method: 'POST',
        body: JSON.stringify({ content: '实拍原片批注回归测试', timecodeSeconds: 1, frameRate: 25 })
      }
    );
    assert(sourceAnnotation.annotation?.content === '实拍原片批注回归测试', '实拍批注接口回归失败');

    const afterUnconfirm = await annotatorApi(
      `/api/projects/${project.id}/live-ai/segments/${segment.id}/revisions/${v2.id}/annotations`,
      {
        method: 'POST',
        body: JSON.stringify({ content: '取消确认后补充的修改意见', timecodeSeconds: 2, frameRate: 25 })
      }
    );
    assert(afterUnconfirm.annotation?.content === '取消确认后补充的修改意见', '取消确认后仍无法添加批注');
    const libraryAfterUnconfirm = await uploaderApi(`/api/projects/${project.id}/live-ai`);
    assert(!libraryAfterUnconfirm.outputs.some((item) => item.segmentId === segment.id), '取消确认后 AI制作成品未移除');
    const revisionAfterUnconfirm = libraryAfterUnconfirm.episodes.flatMap((item) => item.segments).find((item) => item.id === segment.id)?.revisions?.find((item) => item.id === v2.id);
    assert(!revisionAfterUnconfirm?.confirmedAt && !revisionAfterUnconfirm?.canUnconfirm, '取消确认后版本锁定状态未清除');

    console.log(JSON.stringify({
      ok: true,
      projectId: project.id,
      segmentId: segment.id,
      v1: { id: v1.id, uploaderId: uploader.id },
      v2: { id: v2.id, notifiedAnnotatorId: annotator.id },
      uploaderNotice: {
        kind: uploaderNotice.kind,
        title: uploaderNotice.title,
        liveAnnotationId: uploaderNotice.liveAnnotationId
      },
      annotatorNotice: {
        kind: revisionNotice.kind,
        title: revisionNotice.title,
        liveRevisionId: revisionNotice.liveRevisionId
      },
      confirmedScreenshot: '/tmp/znee-live-ai-confirmed.png',
      unconfirmScreenshot: '/tmp/znee-live-ai-unconfirm.png',
      screenshot: '/tmp/znee-live-ai-notification.png'
    }, null, 2));
  } catch (error) {
    if (stdout) console.error(stdout);
    if (stderr) console.error(stderr);
    throw error;
  } finally {
    server.kill('SIGTERM');
    await Promise.race([
      new Promise((resolve) => server.once('exit', resolve)),
      delay(3000)
    ]);
    if (server.exitCode === null) server.kill('SIGKILL');
    await fs.rm(tempRoot, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
