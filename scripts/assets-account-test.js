'use strict';

const { spawn, execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const MEMBER_PASSWORD = 'AssetMember!2026';
const MEMBER_NEW_PASSWORD = 'AssetMember!2027';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9250;
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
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

function assert(value, message) {
  if (!value) throw new Error(message);
}

async function main() {
  const adminLoginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: ADMIN_PASSWORD })
  });
  const adminLogin = await adminLoginResponse.json();
  assert(adminLoginResponse.ok, adminLogin.error || '管理员登录失败');
  const adminCookie = (adminLoginResponse.headers.get('set-cookie') || '').split(';')[0];
  const request = async (pathname, options = {}, cookie = adminCookie) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    return { response, payload };
  };
  const jsonRequest = async (pathname, options = {}, cookie = adminCookie) => {
    const result = await request(pathname, options, cookie);
    if (!result.response.ok) throw new Error(`${pathname}: ${result.payload.error || result.response.status}`);
    return result.payload;
  };

  const project = (await jsonRequest('/api/projects', {
    method: 'POST', body: JSON.stringify({ title: `资产导出测试 ${Date.now()}`, group: 'production' })
  })).project;
  const episode = (await jsonRequest(`/api/projects/${project.id}/episodes`, {
    method: 'POST', body: JSON.stringify({ number: 1, title: '第一集', status: '制作中' })
  })).episode;
  let memberId = '';
  let projectDeleted = false;

  try {
    const uploads = [];
    for (let index = 0; index < 4; index += 1) {
      uploads.push((await jsonRequest('/api/upload', {
        method: 'POST', body: JSON.stringify({ filename: `asset-${index}.png`, dataUrl: `data:image/png;base64,${PNG}` })
      })).url);
    }
    const categories = ['人物', '场景', '道具', '人物'];
    const names = ['林风参考', '办公区参考', '消防锤参考', '苏玥参考'];
    for (let index = 0; index < uploads.length; index += 1) {
      await jsonRequest(`/api/projects/${project.id}/assets`, {
        method: 'POST',
        body: JSON.stringify({
          name: names[index],
          category: categories[index],
          imageUrl: uploads[index],
          notes: `测试资产 ${index + 1}`,
          tags: index === 0 ? ['CHR-001', '角色主参考'] : ['测试', `ASSET-${index + 1}`],
          episodeIds: index === 0 ? [episode.id] : []
        })
      });
    }

    const exportResponse = await fetch(`${BASE}/api/projects/${project.id}/assets/export.zip`, { headers: { Cookie: adminCookie } });
    assert(exportResponse.ok, `资产打包导出失败：HTTP ${exportResponse.status}`);
    assert(String(exportResponse.headers.get('content-type')).includes('application/zip'), '资产导出 Content-Type 错误');
    const exportBuffer = Buffer.from(await exportResponse.arrayBuffer());
    assert(exportBuffer.slice(0, 2).toString() === 'PK', '资产导出不是有效的 ZIP 文件');
    const exportPath = '/tmp/znee-assets-zip-export.zip';
    await fs.writeFile(exportPath, exportBuffer);
    const zipList = await execFileAsync('python3', ['-c', 'import json,sys,zipfile; print(json.dumps(zipfile.ZipFile(sys.argv[1]).namelist(), ensure_ascii=False))', exportPath]);
    const zipNames = JSON.parse(zipList.stdout.trim());
    assert(zipNames.includes('资产清单.xlsx'), '资产包缺少资产清单');
    assert(zipNames.includes('人物/林风参考.png'), '人物图片未按分类打包');
    assert(zipNames.includes('场景/办公区参考.png'), '场景图片未按分类打包');
    assert(zipNames.includes('道具/消防锤参考.png'), '道具图片未按分类打包');
    const listXlsxPath = '/tmp/znee-assets-zip-list.xlsx';
    await execFileAsync('python3', ['-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); open(sys.argv[2],"wb").write(z.read("资产清单.xlsx"))', exportPath, listXlsxPath]);
    const listXml = await execFileAsync('unzip', ['-p', listXlsxPath, 'xl/worksheets/sheet1.xml']);
    assert(listXml.stdout.includes('资产名称') && listXml.stdout.includes('资产类型'), '资产清单缺少名称或类型列');
    assert(!listXml.stdout.includes('图片路径') && !listXml.stdout.includes('图片完整链接') && !listXml.stdout.includes('上传人') && !listXml.stdout.includes('原始数据'), '资产清单仍包含存储位置或原始数据字段');

    const memberUsername = `asset_member_${Date.now()}`;
    const member = (await jsonRequest('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ username: memberUsername, email: `${memberUsername}@example.com`, password: MEMBER_PASSWORD, professionalRole: 'editor' })
    })).user;
    memberId = member.id;
    const invitation = (await jsonRequest(`/api/projects/${project.id}/invitations`, {
      method: 'POST', body: JSON.stringify({ userId: member.id })
    })).invitation;
    const memberLoginResponse = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: memberUsername, password: MEMBER_PASSWORD })
    });
    const memberLogin = await memberLoginResponse.json();
    assert(memberLoginResponse.ok, memberLogin.error || '成员登录失败');
    const memberCookie = (memberLoginResponse.headers.get('set-cookie') || '').split(';')[0];
    await jsonRequest(`/api/invitations/${invitation.id}/accept`, { method: 'POST' }, memberCookie);

    const memberBackup = await request('/api/export', {}, memberCookie);
    assert(memberBackup.response.status === 403, '非 ZNee 管理员仍可访问完整备份接口');
    const wrongPassword = await request('/api/auth/password', {
      method: 'POST', body: JSON.stringify({ currentPassword: 'wrong-password', newPassword: MEMBER_NEW_PASSWORD })
    }, memberCookie);
    assert(wrongPassword.response.status === 400, '错误旧密码没有被拒绝');
    const changedPassword = await request('/api/auth/password', {
      method: 'POST', body: JSON.stringify({ currentPassword: MEMBER_PASSWORD, newPassword: MEMBER_NEW_PASSWORD })
    }, memberCookie);
    assert(changedPassword.response.ok, changedPassword.payload.error || '修改密码失败');
    const newLoginResponse = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: memberUsername, password: MEMBER_NEW_PASSWORD })
    });
    assert(newLoginResponse.ok, '新密码无法登录');

    const profile = path.join(os.tmpdir(), `znee-assets-account-${process.pid}`);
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
      await send('Network.enable');
      await send('Page.enable');
      await send('Runtime.enable');

      const setCookie = async (cookie) => {
        const [name, value] = cookie.split('=');
        await send('Network.clearBrowserCookies');
        await send('Network.setCookie', { name, value, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      };

      await setCookie(adminCookie);
      await send('Page.navigate', { url: `${BASE}/#project/${project.id}/assets` });
      await delay(1400);
      const adminUi = await evaluate(`(() => {
        const buttons = [...document.querySelectorAll('[data-znee-only="backup"]')];
        const exportButton = document.querySelector('[data-action="export-assets"]');
        const uploadButton = document.querySelector('[data-action="add-asset"]');
        const exportRect = exportButton?.getBoundingClientRect();
        const uploadRect = uploadButton?.getBoundingClientRect();
        const tab = document.querySelector('.asset-category-tab');
        const count = tab?.querySelector(':scope > b');
        if (count) count.textContent = '520';
        const countRect = count?.getBoundingClientRect();
        const tabRect = tab?.getBoundingClientRect();
        return {
          backupVisible: buttons.filter((button) => !button.hidden).length,
          hasExport: Boolean(exportButton),
          exportLeftOfUpload: Boolean(exportRect && uploadRect && exportRect.right <= uploadRect.left),
          countInside: Boolean(countRect && tabRect && countRect.left >= tabRect.left && countRect.right <= tabRect.right && countRect.top >= tabRect.top && countRect.bottom <= tabRect.bottom),
          countText: count?.textContent || ''
        };
      })()`);
      assert(adminUi.backupVisible === 2, 'ZNee 管理员未看到备份按钮');
      assert(adminUi.hasExport && adminUi.exportLeftOfUpload, '导出资产库按钮位置错误');
      assert(adminUi.countInside && adminUi.countText === '520', '资产分类数字不在框内');

      await evaluate(`document.getElementById('current-user')?.click()`);
      await delay(250);
      const accountMenu = await evaluate(`({ exists: Boolean(document.querySelector('.account-menu')), text: document.querySelector('.account-menu')?.textContent || '' })`);
      assert(accountMenu.exists && accountMenu.text.includes('修改密码'), '头像账号菜单未显示修改密码');
      await evaluate(`document.querySelector('[data-action="change-password"]')?.click()`);
      await delay(250);
      const passwordModal = await evaluate(`({
        title: document.querySelector('.modal-header h2')?.textContent || '',
        current: Boolean(document.querySelector('[name="currentPassword"]')),
        next: Boolean(document.querySelector('[name="newPassword"]')),
        confirm: Boolean(document.querySelector('[name="confirmPassword"]'))
      })`);
      assert(passwordModal.title === '修改密码' && passwordModal.current && passwordModal.next && passwordModal.confirm, '修改密码弹窗字段不完整');
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-assets-account.png', Buffer.from(shot.data, 'base64'));

      await setCookie(memberCookie);
      await send('Page.navigate', { url: `${BASE}/?member-session=1#project/${project.id}/assets` });
      await delay(400);
      await send('Page.reload', { ignoreCache: true });
      await delay(1400);
      const memberUi = await evaluate(`({
        backupVisible: [...document.querySelectorAll('[data-znee-only="backup"]')].filter((button) => !button.hidden).length,
        hasExport: Boolean(document.querySelector('[data-action="export-assets"]'))
      })`);
      assert(memberUi.backupVisible === 0, '非 ZNee 管理员仍能看到备份按钮');
      assert(memberUi.hasExport, '普通成员看不到资产导出按钮');
      ui = { adminUi, accountMenu, passwordModal, memberUi, screenshot: '/tmp/znee-assets-account.png' };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }

    console.log(JSON.stringify({ ok: true, export: { path: exportPath, bytes: exportBuffer.length, entries: zipNames }, ui }, null, 2));
    await jsonRequest(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await jsonRequest(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
    if (memberId) await jsonRequest(`/api/admin/users/${encodeURIComponent(memberId)}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
