'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const MEMBER_PASSWORD = 'FinalMember!2026';
const SAMPLE_VIDEO = process.env.SAMPLE_VIDEO || path.join(__dirname, '..', 'data', 'uploads', 'sample.mp4');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9246;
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
  if (!loginResponse.ok) throw new Error(login.error || '管理员登录失败');
  const adminCookie = (loginResponse.headers.get('set-cookie') || '').split(';')[0];
  const adminRequest = async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(payload.error || `${pathname}: ${response.status}`), { status: response.status, payload });
    return payload;
  };

  const project = (await adminRequest('/api/projects', {
    method: 'POST', body: JSON.stringify({ title: `透视眼横扫末世 ${Date.now()}`, group: 'production' })
  })).project;
  let projectDeleted = false;
  let memberId = '';
  try {
    const episode1 = (await adminRequest(`/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 1, title: '第一集', script: '第一集成片测试' })
    })).episode;
    const episode2 = (await adminRequest(`/api/projects/${project.id}/episodes`, {
      method: 'POST', body: JSON.stringify({ number: 2, title: '第二集', script: '第二集成片测试' })
    })).episode;

    const memberUsername = `final_writer_${crypto.randomBytes(4).toString('hex')}`;
    const member = (await adminRequest('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ username: memberUsername, email: `${memberUsername}@example.com`, password: MEMBER_PASSWORD, professionalRole: 'screenwriter' })
    })).user;
    memberId = member.id;
    const invitation = (await adminRequest(`/api/projects/${project.id}/invitations`, {
      method: 'POST', body: JSON.stringify({ userId: member.id })
    })).invitation;
    const memberLoginResponse = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: memberUsername, password: MEMBER_PASSWORD })
    });
    const memberLogin = await memberLoginResponse.json();
    if (!memberLoginResponse.ok) throw new Error(memberLogin.error || '成员登录失败');
    const memberCookie = (memberLoginResponse.headers.get('set-cookie') || '').split(';')[0];
    const memberRequest = async (pathname, options = {}) => {
      const response = await fetch(`${BASE}${pathname}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', Cookie: memberCookie, ...(options.headers || {}) }
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw Object.assign(new Error(payload.error || `${pathname}: ${response.status}`), { status: response.status, payload });
      return payload;
    };
    await memberRequest(`/api/invitations/${invitation.id}/accept`, { method: 'POST' });

    let library = await adminRequest(`/api/projects/${project.id}/final-films`);
    if (library.folders.length !== 2 || library.sections?.length !== 3 || !library.canDelete) throw new Error(`初始成片文件夹错误：${JSON.stringify(library)}`);
    if (library.folders[0].folderName !== '第一集成片') throw new Error('中文集数文件夹命名错误');
    const memberLibrary = await memberRequest(`/api/projects/${project.id}/final-films`);
    if (memberLibrary.canDelete) throw new Error('普通成员不应拥有删除权限');
    if (memberLibrary.canDeleteSupplement) throw new Error('普通编剧不应拥有封面素材删除权限');
    const customType = (await adminRequest(`/api/projects/${project.id}/final-films/types`, {
      method: 'POST', body: JSON.stringify({ label: '导演版' })
    })).type;

    const videoBuffer = await fs.readFile(SAMPLE_VIDEO);
    const uploadFinal = async (episodeId, filename, type = 'complete') => {
      const response = await fetch(`${BASE}/api/projects/${project.id}/final-films/upload?episodeId=${encodeURIComponent(episodeId)}&type=${encodeURIComponent(type)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'video/mp4', 'X-Filename': encodeURIComponent(filename), Cookie: adminCookie },
        body: videoBuffer
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || '成片上传失败');
      return payload.video;
    };
    const version1 = await uploadFinal(episode1.id, '客户原始文件.mp4');
    const version2 = await uploadFinal(episode1.id, '客户修改版.mp4');
    const cleanVersion = await uploadFinal(episode1.id, '清水版客户文件.mp4', 'clean');
    const pureVersion = await uploadFinal(episode1.id, '纯净版客户文件.mp4', 'pure');
    const customVersion = await uploadFinal(episode1.id, '导演版客户文件.mp4', customType.id);
    if (version1.version !== 1 || version2.version !== 2) throw new Error('版本号没有按 v1/v2 递增');
    if (!cleanVersion.fileName.includes('（清水版）v1') || !pureVersion.fileName.includes('（纯净版）v1')) throw new Error('清水版或纯净版自动命名错误');
    if (!customVersion.fileName.includes('（导演版）v1')) throw new Error('自定义版本自动命名错误');
    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    if (library.folders.find((folder) => folder.episodeId === episode1.id)?.uploadState !== 'updated') throw new Error('新版本上传后未变成红色更新状态');
    const cleanSection = library.sections.find((section) => section.type === 'clean');
    const pureSection = library.sections.find((section) => section.type === 'pure');
    if (cleanSection?.folders[0]?.folderName !== '第一集清水版成片' || cleanSection?.masterFolderName !== '清水成片总文件夹') throw new Error('清水版文件夹结构错误');
    if (pureSection?.folders[0]?.folderName !== '第一集纯净版成片' || pureSection?.masterFolderName !== '纯净版成片总文件夹') throw new Error('纯净版文件夹结构错误');
    const customSection = library.sections.find((section) => section.type === customType.id);
    if (customSection?.folders[0]?.folderName !== '第一集导演版成片' || customSection?.masterFolderName !== '导演版总文件夹') throw new Error('自定义版本文件夹结构错误');
    const uploadSupplement = async (category, name, mimeType, body) => {
      const response = await fetch(`${BASE}/api/projects/${project.id}/final-films/supplement/upload?category=${category}`, {
        method: 'POST', headers: { 'Content-Type': mimeType, 'X-Filename': encodeURIComponent(name), Cookie: adminCookie }, body
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || `${name} 上传失败`);
      return payload.asset;
    };
    const psdAsset = await uploadSupplement('psd', '封面格式.psd', 'application/octet-stream', Buffer.from('8BPS-test-psd'));
    const imageAsset = await uploadSupplement('image', '剪辑页面截图.png', 'image/png', Buffer.from('89504e470d0a1a0a', 'hex'));
    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    if (library.supplementFolder?.psd?.[0]?.id !== psdAsset.id || library.supplementFolder?.image?.[0]?.id !== imageAsset.id) throw new Error('封面与剪辑页面素材分类错误');
    if (!library.canDeleteSupplement) throw new Error('导演、制片或管理员未获得封面素材删除权限');
    const projectName = project.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '');
    const namePattern = new RegExp(`^\\d{4}-\\d{1,2}-\\d{1,2}第一集${projectName}（完整版）v[12]\\.mp4$`);
    const cleanNamePattern = new RegExp(`^\\d{4}-\\d{1,2}-\\d{1,2}第一集${projectName}（清水版）v1\\.mp4$`);
    const pureNamePattern = new RegExp(`^\\d{4}-\\d{1,2}-\\d{1,2}第一集${projectName}（纯净版）v1\\.mp4$`);
    if (!namePattern.test(version1.fileName) || !namePattern.test(version2.fileName) || !cleanNamePattern.test(cleanVersion.fileName) || !pureNamePattern.test(pureVersion.fileName)) throw new Error(`自动命名不符合规则：${version1.fileName} / ${version2.fileName} / ${cleanVersion.fileName} / ${pureVersion.fileName}`);

    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    const folder1 = library.folders.find((folder) => folder.episodeId === episode1.id);
    if (folder1.videoCount !== 2 || folder1.latestVersion !== 2) throw new Error('剧集文件夹没有保留两个版本');
    if (library.masterFolder.videoCount !== 1 || library.masterFolder.videos[0].version !== 2) throw new Error('成片总文件夹没有只保留最新版本');

    const base = library.storage.mode === 'external'
      ? path.join(library.storage.externalPath, 'ZNeeStudio', '成片数据库')
      : path.join(process.env.ZNEE_DATA_DIR || path.join(__dirname, '..', 'data'), 'final-films', '成片数据库');
    const projectFolder = path.join(base, project.id);
    const episodeFiles = (await fs.readdir(path.join(projectFolder, '第一集成片'))).filter((name) => !name.startsWith('.'));
    const masterFiles = (await fs.readdir(path.join(projectFolder, '成片总文件夹'))).filter((name) => !name.startsWith('.'));
    if (episodeFiles.length !== 2 || masterFiles.length !== 1 || !masterFiles[0].includes('v2')) throw new Error(`物理版本汇总错误：${JSON.stringify({ episodeFiles, masterFiles })}`);

    const zipEpisode = await fetch(`${BASE}/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}/download`, { headers: { Cookie: adminCookie } });
    const zipMaster = await fetch(`${BASE}/api/projects/${project.id}/final-films/master/download`, { headers: { Cookie: adminCookie } });
    const zipClean = await fetch(`${BASE}/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}/download?type=clean`, { headers: { Cookie: adminCookie } });
    const zipPureMaster = await fetch(`${BASE}/api/projects/${project.id}/final-films/master/download?type=pure`, { headers: { Cookie: adminCookie } });
    const psdDownload = await fetch(`${BASE}${psdAsset.downloadUrl}`, { headers: { Cookie: adminCookie } });
    const supplementZip = await fetch(`${BASE}/api/projects/${project.id}/final-films/supplement/download`, { headers: { Cookie: adminCookie } });
    if (!zipEpisode.ok || !zipMaster.ok || !zipClean.ok || !zipPureMaster.ok || !psdDownload.ok || !supplementZip.ok) throw new Error('成片文件夹或封面素材下载失败');

    const deniedDelete = await fetch(`${BASE}/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}`, {
      method: 'DELETE', headers: { Cookie: memberCookie }
    });
    if (deniedDelete.status !== 403) throw new Error('普通成员仍可删除成片文件夹');

    const profile = path.join(os.tmpdir(), `znee-final-ui-${process.pid}`);
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-allow-origins=*',
      `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1440,1100', 'about:blank'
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
      const [cookieName, cookieValue] = memberCookie.split('=');
      await send('Network.enable'); await send('Page.enable'); await send('Runtime.enable');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?final-films-test=1#project/${project.id}/final-films` });
      await delay(2200);
      ui = await evaluate(`({
        folders: document.querySelectorAll('.final-folder-card').length,
        masters: document.querySelectorAll('.final-master-card').length,
        typeSections: document.querySelectorAll('[data-final-type-section]').length,
        supplementCards: document.querySelectorAll('.final-supplement-card').length,
        supplementFiles: document.querySelectorAll('.final-supplement-file').length,
        supplementDeleteButtons: document.querySelectorAll('[data-action="delete-final-supplement"]').length,
        hasDelete: Boolean(document.querySelector('[data-action="delete-final-folder"]')),
        hasBatchUpload: Boolean(document.querySelector('[data-action="open-final-batch-upload"]')),
        uploadState: document.querySelector('.final-folder-card .folder-upload-state')?.textContent.trim() || '',
        heading: document.querySelector('.final-films-head h1')?.textContent || ''
      })`);
      if (ui.folders !== 8 || ui.masters !== 4 || ui.typeSections !== 5 || ui.supplementCards !== 2 || ui.supplementFiles !== 2 || ui.supplementDeleteButtons !== 0 || ui.hasDelete || !ui.hasBatchUpload || !ui.uploadState.includes('有素材更新') || ui.heading !== '成片数据库') throw new Error(`成片数据库页面错误：${JSON.stringify(ui)}`);
      await evaluate(`document.querySelector('[data-action="open-final-batch-upload"]')?.click()`);
      await delay(250);
      const batchModal = await evaluate(`({
        options: [...document.querySelectorAll('#final-batch-type option')].map((option) => option.textContent.trim()),
        hasFiles: Boolean(document.querySelector('.final-batch-upload input[type="file"]')),
        parserNumbers: [extractFinalEpisodeNumber('第一集末日完整版.mp4'), extractFinalEpisodeNumber('第10集末日完整版.mp4'), extractFinalEpisodeNumber('第50集末日清水版.mp4'), extractFinalEpisodeNumber('EP10_清水版.mp4'), extractFinalEpisodeNumber('86_纯净版.mp4')]
      })`);
      if (batchModal.options.length !== 4 || !batchModal.options.includes('导演版') || !batchModal.hasFiles || JSON.stringify(batchModal.parserNumbers) !== JSON.stringify([1, 10, 50, 10, 86])) throw new Error(`批量上传弹窗错误：${JSON.stringify(batchModal)}`);
      await evaluate(`document.querySelector('[data-modal-close]')?.click()`);
      await delay(200);
      await evaluate(`document.querySelector('[data-action="toggle-final-type"][data-type="clean"]')?.click()`);
      await delay(200);
      const collapsed = await evaluate(`({
        buttons: document.querySelectorAll('[data-action="toggle-final-type"]').length,
        cleanCollapsed: document.querySelector('[data-final-type-section="clean"]')?.classList.contains('is-collapsed'),
        bodyHidden: getComputedStyle(document.querySelector('[data-final-type-section="clean"] .final-type-section-body')).display === 'none'
      })`);
      if (collapsed.buttons !== 5 || !collapsed.cleanCollapsed || !collapsed.bodyHidden) throw new Error(`成片类型折叠失败：${JSON.stringify(collapsed)}`);
      await evaluate(`document.querySelector('[data-action="toggle-final-type"][data-type="clean"]')?.click()`);
      await delay(200);
      await evaluate(`document.querySelector('[data-action="open-final-folder"]')?.click()`);
      await delay(500);
      const modal = await evaluate(`({
        videos: document.querySelectorAll('.final-video-card').length,
        versions: [...document.querySelectorAll('.final-version-badge')].map((node) => node.textContent.trim()),
        hasUpload: Boolean(document.querySelector('[data-final-upload]')),
        uploadEnhanced: Boolean(document.querySelector('[data-final-upload]')?.closest('.drag-file-zone')),
        maxFileSize: Number(document.querySelector('[data-final-upload]')?.dataset.maxFileSize || 0),
        hasProgressCard: Boolean(document.querySelector('[data-upload-progress]')),
        autoName: document.querySelector('.final-auto-name-note span')?.textContent || '',
        hasDeleteVideo: Boolean(document.querySelector('[data-action="delete-final-video"]'))
      })`);
      if (modal.videos !== 2 || !modal.versions.includes('v2') || !modal.hasUpload || !modal.uploadEnhanced || !modal.hasProgressCard || modal.maxFileSize !== 10 * 1024 * 1024 * 1024 || !modal.autoName.includes('（完整版）v3') || modal.hasDeleteVideo) throw new Error(`成片文件夹弹窗错误：${JSON.stringify(modal)}`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-final-films.png', Buffer.from(shot.data, 'base64'));
      const [adminCookieName, adminCookieValue] = adminCookie.split('=');
      await send('Network.clearBrowserCookies');
      await send('Network.setCookie', { name: adminCookieName, value: adminCookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?final-films-admin=1#project/${project.id}/final-films` });
      await delay(1600);
      const adminSupplementDeleteButtons = await evaluate(`document.querySelectorAll('[data-action="delete-final-supplement"]').length`);
      if (adminSupplementDeleteButtons !== 2) throw new Error(`导演/制片管理员未看到素材删除按钮：${adminSupplementDeleteButtons}`);
      ui = { ...ui, batchModal, collapsed, modal, adminSupplementDeleteButtons, screenshot: '/tmp/znee-final-films.png' };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }

    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    if (library.folders.find((folder) => folder.episodeId === episode1.id)?.uploadState !== 'updated') throw new Error('非制片/导演点击后不应清除红色更新状态');
    const reviewed = await adminRequest(`/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}/review`, { method: 'POST' });
    if (reviewed.uploadState?.status !== 'complete') throw new Error('制片或导演点击后未变成绿色状态');

    const deletedVideo2 = await adminRequest(`/api/projects/${project.id}/final-films/${encodeURIComponent(version2.id)}`, { method: 'DELETE' });
    if (deletedVideo2.promotedVersion !== 1) throw new Error('删除最新视频后未回退到上一版本');
    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    let afterVideoDelete = library.folders.find((folder) => folder.episodeId === episode1.id);
    if (afterVideoDelete.videoCount !== 1 || afterVideoDelete.latestVersion !== 1 || afterVideoDelete.nextVersion !== 2) throw new Error(`删除 v2 后的版本状态错误：${JSON.stringify(afterVideoDelete)}`);
    if (library.masterFolder.videos[0].version !== 1) throw new Error('成片总文件夹未回退到 v1');
    await adminRequest(`/api/projects/${project.id}/final-films/${encodeURIComponent(version1.id)}`, { method: 'DELETE' });
    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    afterVideoDelete = library.folders.find((folder) => folder.episodeId === episode1.id);
    if (afterVideoDelete.videoCount !== 0 || afterVideoDelete.nextVersion !== 1 || library.masterFolder.videoCount !== 0) throw new Error(`删除全部版本后未释放 v1：${JSON.stringify(afterVideoDelete)}`);
    const version1Again = await uploadFinal(episode1.id, '重新上传版.mp4');
    const version2Again = await uploadFinal(episode1.id, '第二次重新上传版.mp4');
    if (version1Again.version !== 1 || version2Again.version !== 2) throw new Error('删除后的空版本没有按 v1、v2 重新使用');

    const forbiddenSupplementDelete = await fetch(`${BASE}/api/projects/${project.id}/final-films/supplement/${encodeURIComponent(imageAsset.id)}`, {
      method: 'DELETE', headers: { Cookie: memberCookie }
    });
    if (forbiddenSupplementDelete.status !== 403) throw new Error('普通编剧可以删除封面素材');
    await adminRequest(`/api/projects/${project.id}/final-films/supplement/${encodeURIComponent(imageAsset.id)}`, { method: 'DELETE' });
    library = await adminRequest(`/api/projects/${project.id}/final-films`);
    if (library.supplementFolder.psd.length !== 1 || library.supplementFolder.image.length !== 0) throw new Error('导演或制片删除封面素材后列表未更新');

    const deleted = await adminRequest(`/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}`, { method: 'DELETE' });
    if (deleted.removedVideos !== 2) throw new Error('删除成片文件夹未清理版本');
    const episodeStillExists = await fs.stat(path.join(projectFolder, '第一集成片')).then(() => true).catch(() => false);
    if (episodeStillExists) throw new Error('成片物理文件夹未删除');
    await adminRequest(`/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}?type=clean`, { method: 'DELETE' });
    await adminRequest(`/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}?type=pure`, { method: 'DELETE' });
    await adminRequest(`/api/projects/${project.id}/final-films/folders/${encodeURIComponent(episode1.id)}?type=${encodeURIComponent(customType.id)}`, { method: 'DELETE' });

    console.log(JSON.stringify({
      ok: true,
      storage: library.storage,
      version1: version1.fileName,
      version2: version2.fileName,
      version1Again: version1Again.fileName,
      version2Again: version2Again.fileName,
      episodeVersions: folder1.videoCount,
      masterVersion: version2Again.versionLabel,
      zip: { episode: zipEpisode.status, master: zipMaster.status, clean: zipClean.status, pureMaster: zipPureMaster.status, supplement: supplementZip.status, supplementDelete: 'verified' },
      ui,
      remainingFolders: (await adminRequest(`/api/projects/${project.id}/final-films`)).folders.length,
      episode2: episode2.title
    }, null, 2));
    await adminRequest(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await adminRequest(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
    if (memberId) await adminRequest(`/api/admin/users/${encodeURIComponent(memberId)}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
