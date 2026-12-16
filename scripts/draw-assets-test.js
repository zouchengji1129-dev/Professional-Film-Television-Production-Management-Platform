'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const MEMBER_PASSWORD = 'DrawMember!2026';
const SAMPLE_VIDEO = process.env.SAMPLE_VIDEO || path.join(__dirname, '..', 'data', 'uploads', 'sample.mp4');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9242;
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

async function main() {
  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: PASSWORD })
  });
  const login = await loginResponse.json();
  if (!loginResponse.ok) throw new Error(login.error || '登录失败');
  const cookie = (loginResponse.headers.get('set-cookie') || '').split(';')[0];
  const jsonRequest = async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
    return payload;
  };
  const project = (await jsonRequest('/api/projects', {
    method: 'POST', body: JSON.stringify({ title: `抽卡素材测试 ${Date.now()}`, group: 'production' })
  })).project;
  let projectDeleted = false;
  let memberUserId = '';
  try {
    const episode1 = (await jsonRequest(`/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 1, title: '第一集', status: '制作中', script: '第一集测试剧情' })
    })).episode;
    const episode2 = (await jsonRequest(`/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 2, title: '第二集', status: '制作中', script: '第二集测试剧情' })
    })).episode;
    const episode3 = (await jsonRequest(`/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 3, title: '第三集', status: '制作中', script: '第三集拖拽批量选择测试' })
    })).episode;
    const memberUsername = `draw_member_${crypto.randomBytes(4).toString('hex')}`;
    const member = (await jsonRequest('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ username: memberUsername, email: `${memberUsername}@example.com`, password: MEMBER_PASSWORD, professionalRole: 'editor' })
    })).user;
    memberUserId = member.id;
    const invitation = (await jsonRequest(`/api/projects/${project.id}/invitations`, {
      method: 'POST', body: JSON.stringify({ userId: member.id })
    })).invitation;
    const memberLoginResponse = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: memberUsername, password: MEMBER_PASSWORD })
    });
    const memberLogin = await memberLoginResponse.json();
    if (!memberLoginResponse.ok) throw new Error(memberLogin.error || '成员登录失败');
    const memberCookie = (memberLoginResponse.headers.get('set-cookie') || '').split(';')[0];
    const memberJsonRequest = async (pathname, options = {}) => {
      const response = await fetch(`${BASE}${pathname}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', Cookie: memberCookie, ...(options.headers || {}) }
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
      return payload;
    };
    await memberJsonRequest(`/api/invitations/${invitation.id}/accept`, { method: 'POST' });
    let library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (library.folders.length !== 3 || !library.storage.externalAvailable) throw new Error(`自动文件夹或外置盘检测失败：${JSON.stringify(library.storage)}`);

    const videoBuffer = await fs.readFile(SAMPLE_VIDEO);
    const uploadResponse = await fetch(`${BASE}/api/projects/${project.id}/draw-assets/upload?episodeId=${encodeURIComponent(episode1.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4', 'X-Filename': encodeURIComponent('第一集抽卡测试.mp4'), Cookie: cookie },
      body: videoBuffer
    });
    const uploaded = await uploadResponse.json();
    if (!uploadResponse.ok) throw new Error(uploaded.error || '视频上传失败');
    if (uploaded.video.storage !== 'external') throw new Error('视频没有写入外置硬盘');

    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    const folder1 = library.folders.find((folder) => folder.episodeId === episode1.id);
    if (folder1.videoCount !== 1) throw new Error('视频未归入第一集文件夹');
    if (!folder1.hasNew || folder1.newVideoCount !== 1) throw new Error('上传者未看到新素材提示');
    let memberLibrary = await memberJsonRequest(`/api/projects/${project.id}/draw-assets`);
    const memberFolder = memberLibrary.folders.find((folder) => folder.episodeId === episode1.id);
    if (!memberFolder?.hasNew || memberFolder.newVideoCount !== 1) throw new Error('其他项目成员未看到新素材提示');
    await jsonRequest(`/api/projects/${project.id}/draw-assets/folders/${encodeURIComponent(episode1.id)}/read`, { method: 'POST' });
    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (library.folders.find((folder) => folder.episodeId === episode1.id)?.hasNew) throw new Error('上传者点击查看后提示未消失');
    memberLibrary = await memberJsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (!memberLibrary.folders.find((folder) => folder.episodeId === episode1.id)?.hasNew) throw new Error('一个成员已读时不应清除其他成员的提示');

    const completed = await jsonRequest(`/api/projects/${project.id}/draw-assets/folders/${encodeURIComponent(episode1.id)}/complete`, { method: 'POST' });
    if (completed.uploadState?.status !== 'complete') throw new Error('完全上传确认后未变成绿色状态');
    const secondUploadResponse = await fetch(`${BASE}/api/projects/${project.id}/draw-assets/upload?episodeId=${encodeURIComponent(episode1.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4', 'X-Filename': encodeURIComponent('第一集追加素材.mp4'), Cookie: cookie },
      body: videoBuffer
    });
    const uploadedSecond = await secondUploadResponse.json();
    if (!secondUploadResponse.ok) throw new Error(uploadedSecond.error || '第二次视频上传失败');
    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (library.folders.find((folder) => folder.episodeId === episode1.id)?.uploadState !== 'updated') throw new Error('确认完成后追加视频未变成红色更新状态');
    await jsonRequest(`/api/projects/${project.id}/draw-assets/folders/${encodeURIComponent(episode1.id)}/read`, { method: 'POST' });
    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (library.folders.find((folder) => folder.episodeId === episode1.id)?.uploadState !== 'updated') throw new Error('非剪辑人员点击后不应清除红色更新状态');

    const rangeResponse = await fetch(`${BASE}${uploaded.video.url}`, { headers: { Range: 'bytes=0-99', Cookie: cookie } });
    if (rangeResponse.status !== 206) throw new Error('视频 Range 预览失败');
    const fileResponse = await fetch(`${BASE}${uploaded.video.downloadUrl}`, { headers: { Cookie: cookie } });
    if (!fileResponse.ok || !String(fileResponse.headers.get('content-type')).includes('video/mp4')) throw new Error('单视频下载失败');
    const zipResponse = await fetch(`${BASE}/api/projects/${project.id}/draw-assets/folders/${encodeURIComponent(episode1.id)}/download`, { headers: { Cookie: cookie } });
    if (!zipResponse.ok || !String(zipResponse.headers.get('content-type')).includes('application/zip')) throw new Error('文件夹 ZIP 下载失败');
    const batchZipResponse = await fetch(`${BASE}/api/projects/${project.id}/draw-assets/folders/download`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ episodeIds: [episode1.id] })
    });
    if (!batchZipResponse.ok || !String(batchZipResponse.headers.get('content-type')).includes('application/zip') || Number(batchZipResponse.headers.get('content-length')) <= 0) throw new Error('多选文件夹 ZIP 下载失败');
    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (!library.folders.find((folder) => folder.episodeId === episode1.id)?.downloadedForUser) throw new Error('批量下载后未记录当前用户的已下载剧集');
    await memberJsonRequest(`/api/projects/${project.id}/draw-assets/folders/download`, {
      method: 'POST', body: JSON.stringify({ episodeIds: [episode1.id] })
    });
    const memberAfterBatch = await memberJsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (!memberAfterBatch.folders.find((folder) => folder.episodeId === episode1.id)?.downloadedForUser) throw new Error('剪辑人员批量下载状态未记录');
    const thirdUploadResponse = await fetch(`${BASE}/api/projects/${project.id}/draw-assets/upload?episodeId=${encodeURIComponent(episode1.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4', 'X-Filename': encodeURIComponent('第一集新素材恢复下载.mp4'), Cookie: cookie },
      body: videoBuffer
    });
    const uploadedThird = await thirdUploadResponse.json();
    if (!thirdUploadResponse.ok) throw new Error(uploadedThird.error || '第三期视频上传失败');
    const thirdEpisodeUploadResponse = await fetch(`${BASE}/api/projects/${project.id}/draw-assets/upload?episodeId=${encodeURIComponent(episode3.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4', 'X-Filename': encodeURIComponent('第三集拖拽选择素材.mp4'), Cookie: cookie },
      body: videoBuffer
    });
    const uploadedThirdEpisode = await thirdEpisodeUploadResponse.json();
    if (!thirdEpisodeUploadResponse.ok) throw new Error(uploadedThirdEpisode.error || '第三集视频上传失败');
    await jsonRequest(`/api/projects/${project.id}/draw-assets/folders/${encodeURIComponent(episode3.id)}/read`, { method: 'POST' });
    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (library.folders.find((folder) => folder.episodeId === episode1.id)?.downloadedForUser) throw new Error('上传新素材后已下载剧集未重新出现');
    const finalForEpisode2 = await fetch(`${BASE}/api/projects/${project.id}/final-films/upload?episodeId=${encodeURIComponent(episode2.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4', 'X-Filename': encodeURIComponent('第二集成片.mp4'), Cookie: cookie },
      body: videoBuffer
    });
    if (!finalForEpisode2.ok) throw new Error((await finalForEpisode2.json()).error || '第二集成片上传失败');

    const profile = path.join(os.tmpdir(), `znee-draw-ui-${process.pid}`);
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
      const evaluate = async (expression) => {
        const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        return result.result.value;
      };
      const [cookieName, cookieValue] = memberCookie.split('=');
      await send('Network.enable');
      await send('Page.enable');
      await send('Runtime.enable');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?draw-test=1#project/${project.id}/draw-assets` });
      await delay(1800);
      ui = await evaluate(`({
        folders: document.querySelectorAll('.draw-folder-card').length,
        externalBanner: Boolean(document.querySelector('.draw-storage-banner.external')),
        hasDelete: Boolean(document.querySelector('[data-action="delete-draw-folder"]')),
        uploadState: document.querySelector('[data-draw-folder-card] .folder-upload-state')?.textContent.trim() || '',
        folderTitle: document.querySelector('.draw-folder-copy strong')?.textContent || '',
        newBadges: document.querySelectorAll('[data-draw-new-badge]').length,
        newBadgeText: document.querySelector('[data-draw-new-badge]')?.textContent.trim() || '',
        hasBatchDownload: [...document.querySelectorAll('.draw-assets-head [data-action]')].some((button) => button.textContent.includes('多选下载'))
      })`);
      if (ui.folders !== 3 || !ui.externalBanner || ui.hasDelete || ui.newBadges < 1 || !ui.newBadgeText.includes('有新素材上传') || !ui.uploadState.includes('有素材更新') || !ui.hasBatchDownload) throw new Error(`抽卡素材页面验证失败：${JSON.stringify(ui)}`);
      const badgeShot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-draw-unread-badge.png', Buffer.from(badgeShot.data, 'base64'));
      await evaluate(`document.querySelector('[data-action="open-draw-batch-download"]')?.click()`);
      await delay(300);
      const batchModal = await evaluate(`({
        rows: document.querySelectorAll('.draw-batch-table tbody tr').length,
        checkboxes: document.querySelectorAll('[data-draw-batch-checkbox]').length,
        hasSelectAll: Boolean(document.querySelector('[data-draw-select-all]')),
        quickButtons: [...document.querySelectorAll('[data-draw-select-state]')].map((button) => button.textContent.trim()),
        hasDownloadProgress: Boolean(document.querySelector('[data-batch-download-progress]')),
        statuses: [...document.querySelectorAll('[data-draw-batch-state]')].map((node) => node.textContent.trim()),
        headers: [...document.querySelectorAll('.draw-batch-table th')].map((node) => node.textContent.trim())
      })`);
      if (batchModal.rows !== 2 || batchModal.checkboxes !== 2 || !batchModal.hasSelectAll || !batchModal.hasDownloadProgress || !batchModal.quickButtons.includes('全选已全部上传') || !batchModal.quickButtons.includes('全选有更新') || !batchModal.headers.includes('上传状态') || !batchModal.statuses.includes('有更新')) throw new Error(`多选下载弹窗错误：${JSON.stringify(batchModal)}`);
      const dragSelection = await evaluate(`(() => {
        const rows = [...document.querySelectorAll('[data-draw-batch-row]')];
        const first = rows[0];
        const second = rows[1];
        const a = first.getBoundingClientRect();
        const b = second.getBoundingClientRect();
        first.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: a.left + 20, clientY: a.top + a.height / 2 }));
        document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: b.left + 20, clientY: b.top + b.height / 2 }));
        document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: b.left + 20, clientY: b.top + b.height / 2 }));
        return {
          checked: [...document.querySelectorAll('[data-draw-batch-checkbox]')].filter((input) => input.checked).length,
          selectedRows: document.querySelectorAll('[data-draw-batch-row].is-selected').length
        };
      })()`);
      if (dragSelection.checked !== 2 || dragSelection.selectedRows !== 2) throw new Error(`按住拖拽批量勾选失败：${JSON.stringify(dragSelection)}`);
      await evaluate(`document.querySelector('[data-modal-close]')?.click()`);
      await delay(200);
      await evaluate(`document.querySelector('[data-action="open-draw-folder"]')?.click()`);
      await delay(500);
      const modal = await evaluate(`({
        videos: document.querySelectorAll('.draw-video-card').length,
        hasPreview: Boolean(document.querySelector('.draw-video-card video')),
        hasUpload: Boolean(document.querySelector('[data-draw-upload]')),
        uploadEnhanced: Boolean(document.querySelector('[data-draw-upload]')?.closest('.drag-file-zone')),
        hasProgressCard: Boolean(document.querySelector('[data-upload-progress]')),
        remainingNewBadges: document.querySelector('[data-draw-folder-card="${episode1.id}"] [data-draw-new-badge]') ? 1 : 0
      })`);
      if (modal.videos !== 3 || !modal.hasPreview || !modal.hasUpload || !modal.uploadEnhanced || !modal.hasProgressCard || modal.remainingNewBadges !== 0) throw new Error(`抽卡文件夹弹窗验证失败：${JSON.stringify(modal)}`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const shotPath = '/tmp/znee-draw-assets.png';
      await fs.writeFile(shotPath, Buffer.from(shot.data, 'base64'));
      ui = { ...ui, batchModal, dragSelection, modal, screenshot: shotPath };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }

    memberLibrary = await memberJsonRequest(`/api/projects/${project.id}/draw-assets`);
    const memberFolderAfter = memberLibrary.folders.find((folder) => folder.episodeId === episode1.id);
    if (memberFolderAfter?.hasNew || memberFolderAfter?.uploadState !== 'complete') throw new Error('剪辑人员点击后未清除更新状态');

    await jsonRequest(`/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode2.id)}`, { method: 'DELETE' });

    const deleted = await jsonRequest(`/api/projects/${project.id}/draw-assets/folders/${encodeURIComponent(episode1.id)}`, { method: 'DELETE' });
    if (deleted.removedVideos !== 3) throw new Error('文件夹删除未移除视频');
    const deletedFolderPath = path.join(library.storage.externalPath, 'ZNeeStudio', '抽卡素材库', project.id, folder1.folderName);
    const folderStillExists = await fs.stat(deletedFolderPath).then(() => true).catch(() => false);
    if (folderStillExists) throw new Error('物理文件夹未删除');
    library = await jsonRequest(`/api/projects/${project.id}/draw-assets`);
    if (library.folders.some((folder) => folder.episodeId === episode1.id)) throw new Error('删除后的文件夹仍显示');

    console.log(JSON.stringify({ ok: true, storage: library.storage, uploaded: uploaded.video, uploadedSecond: uploadedSecond.video, uploadedThird: uploadedThird.video, uploadedThirdEpisode: uploadedThirdEpisode.video, zip: { status: zipResponse.status, size: zipResponse.headers.get('content-length') }, batchZip: { status: batchZipResponse.status, size: batchZipResponse.headers.get('content-length') }, ui, foldersAfterDelete: library.folders.length, remainingEpisodeNumbers: library.folders.map((folder) => folder.episodeNumber) }, null, 2));
    await jsonRequest(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await jsonRequest(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
    if (memberUserId) await jsonRequest(`/api/admin/users/${encodeURIComponent(memberUserId)}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
