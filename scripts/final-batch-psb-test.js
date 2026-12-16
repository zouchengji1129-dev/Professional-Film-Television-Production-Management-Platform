'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9251;
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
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

  const project = (await request('/api/projects', {
    method: 'POST', body: JSON.stringify({ title: `86集批量上传测试 ${Date.now()}`, group: 'production' })
  })).project;
  let projectDeleted = false;
  let largeFile = '';
  try {
    const episodeResults = await Promise.all(Array.from({ length: 86 }, (_, index) => request(`/api/projects/${project.id}/episodes`, {
      method: 'POST',
      body: JSON.stringify({ number: index + 1, title: `第${index + 1}集`, status: '制作中' })
    })));
    assert(episodeResults.length === 86, '86 集创建失败');

    const supplementImage = await fetch(`${BASE}/api/projects/${project.id}/final-films/supplement/upload?category=image`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/png', 'X-Filename': encodeURIComponent('剪辑页面预览.png'), Cookie: cookie },
      body: PNG
    });
    assert(supplementImage.ok, '预览图片上传失败');

    const smallPsb = await fetch(`${BASE}/api/projects/${project.id}/final-films/supplement/upload?category=psd`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', 'X-Filename': encodeURIComponent('小文件.psb'), Cookie: cookie },
      body: Buffer.from('8BPS-psb-test')
    });
    assert(smallPsb.ok, 'PSB 文件未被接受');

    largeFile = path.join(os.tmpdir(), `znee-large-psb-${process.pid}.psb`);
    const largeSize = 301 * 1024 * 1024;
    const handle = await fs.open(largeFile, 'w');
    await handle.truncate(largeSize);
    await handle.close();
    const largePsb = await fetch(`${BASE}/api/projects/${project.id}/final-films/supplement/upload?category=psd`, {
      method: 'POST',
      duplex: 'half',
      headers: { 'Content-Type': 'application/octet-stream', 'X-Filename': encodeURIComponent('超过300MB.psb'), Cookie: cookie },
      body: require('node:fs').createReadStream(largeFile)
    });
    const largePayload = await largePsb.json();
    assert(largePsb.ok, largePayload.error || '超过 300MB 的 PSB 上传失败');
    assert(Number(largePayload.asset?.size) === largeSize, '大 PSB 文件大小保存错误');

    const profile = path.join(os.tmpdir(), `znee-final-batch-psb-${process.pid}`);
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
    ], { stdio: 'ignore' });
    let result;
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
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?final-batch-86=1#project/${project.id}/final-films` });
      await delay(2600);

      const supplementUi = await evaluate(`(() => {
        const psdInput = document.querySelector('[data-final-supplement-upload="psd"]');
        const preview = document.querySelector('.final-supplement-card:nth-child(2) [data-action="preview-image"]');
        preview?.click();
        return {
          accept: psdInput?.getAttribute('accept') || '',
          maxFileSize: Number(psdInput?.dataset.maxFileSize || 0),
          psdLabel: [...document.querySelectorAll('.final-supplement-card h3')].map((node) => node.textContent.trim()),
          previewOpened: Boolean(document.querySelector('.image-preview-modal img')),
          hasBatchUpload: Boolean(document.querySelector('[data-action="open-final-batch-upload"]'))
        };
      })()`);
      assert(supplementUi.accept.includes('.psd') && supplementUi.accept.includes('.psb'), 'PSD/PSB 文件选择器配置错误');
      assert(supplementUi.maxFileSize === 10 * 1024 * 1024 * 1024, 'PSD/PSB 文件大小限制未解除');
      assert(supplementUi.psdLabel.some((label) => label.includes('PSD / PSB')), 'PSD/PSB 分类名称错误');
      assert(supplementUi.previewOpened, '图片文件上传后不能点击预览');
      await evaluate(`document.querySelector('[data-modal-close]')?.click()`);
      await delay(200);

      await evaluate(`document.querySelector('[data-action="open-final-batch-upload"]')?.click()`);
      await delay(300);
      const prepared = await evaluate(`(() => {
        const input = document.querySelector('.final-batch-upload input[type="file"]');
        const dt = new DataTransfer();
        for (let index = 1; index <= 86; index += 1) {
          const name = String(index).padStart(2, '0') + '.mp4';
          dt.items.add(new File([new Uint8Array(64)], name, { type: 'video/mp4' }));
        }
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        document.querySelector('form.modal')?.requestSubmit();
        return { files: input.files.length };
      })()`);
      assert(prepared.files === 86, '浏览器未能选择 86 个文件');

      let progress;
      for (let attempt = 0; attempt < 240; attempt += 1) {
        await delay(250);
        progress = await evaluate(`(() => {
          const root = document.getElementById('final-batch-progress');
          return {
            exists: Boolean(root),
            percent: root?.querySelector('[data-final-batch-percent]')?.textContent || '',
            status: root?.querySelector('[data-final-batch-status]')?.textContent || '',
            complete: Boolean(root?.classList.contains('is-complete') || root?.classList.contains('has-error')),
            failed: root?.querySelector('[data-final-batch-failed]')?.textContent || '0'
          };
        })()`);
        if (progress.exists && progress.complete) break;
      }
      assert(progress?.exists, '批量上传进度条未显示');
      assert(progress.complete, `86 集批量上传未完成：${JSON.stringify(progress)}`);
      assert(progress.failed === '0', `86 集批量上传存在失败：${JSON.stringify(progress)}`);

      const library = await request(`/api/projects/${project.id}/final-films`);
      const completedFolders = library.folders.filter((folder) => folder.videoCount === 1);
      assert(completedFolders.length === 86, `86 集成片入库数量错误：${completedFolders.length}`);
      assert(Number(library.supplementFolder?.psd?.length) === 2, 'PSD/PSB 文件数量错误');

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-final-batch-86.png', Buffer.from(shot.data, 'base64'));
      result = {
        episodes: completedFolders.length,
        progress,
        supplementUi,
        largePsbBytes: largePayload.asset.size,
        screenshot: '/tmp/znee-final-batch-86.png'
      };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }
    console.log(JSON.stringify({ ok: true, ...result }, null, 2));
    await request(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await request(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
    if (largeFile) await fs.rm(largeFile, { force: true }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
