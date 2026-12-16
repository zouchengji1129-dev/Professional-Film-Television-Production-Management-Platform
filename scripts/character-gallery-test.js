'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9241;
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

async function main() {
  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: PASSWORD })
  });
  const login = await loginResponse.json();
  if (!loginResponse.ok) throw new Error(login.error || '登录失败');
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
    method: 'POST', body: JSON.stringify({ title: `人物多图测试 ${Date.now()}`, group: 'production' })
  })).project;
  try {
    const urls = [];
    for (let index = 0; index < 3; index += 1) {
      urls.push((await request('/api/upload', { method: 'POST', body: JSON.stringify({ filename: `character-${index}.png`, dataUrl: `data:image/png;base64,${PNG}` }) })).url);
    }
    const character = (await request(`/api/projects/${project.id}/characters`, {
      method: 'POST',
      body: JSON.stringify({ name: '多图角色', role: '主角', imageUrls: urls, primaryImageUrl: urls[0], description: '三套服装参考', episodeIds: [], tags: ['测试'] })
    })).character;
    let detail = (await request(`/api/projects/${project.id}`)).project;
    let saved = detail.characters.find((item) => item.id === character.id);
    if (saved.imageUrls.length !== 3) throw new Error('人物多图保存失败');
    if (detail.assets.filter((asset) => asset.characterId === character.id).length !== 3) throw new Error('人物图片未同步到资产库');
    await request(`/api/projects/${project.id}/characters/${character.id}`, {
      method: 'PUT', body: JSON.stringify({ imageUrls: urls, primaryImageUrl: urls[1] })
    });

    const profile = path.join(os.tmpdir(), `znee-character-gallery-${process.pid}`);
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'
    ], { stdio: 'ignore' });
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
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.enable');
      await send('Page.enable');
      await send('Runtime.enable');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?character-gallery=1#project/${project.id}/characters` });
      await delay(1800);
      const card = await evaluate(`({
        thumbnails: document.querySelectorAll('.character-thumbnail-item').length,
        cover: document.querySelector('.character-cover-button img')?.getAttribute('src') || '',
        hasDownload: Boolean(document.querySelector('[data-action="download-character-image"]')),
        hasUpload: Boolean(document.querySelector('[data-character-upload]')),
        cardDisplay: getComputedStyle(document.querySelector('.character-card')).display,
        cardColumns: getComputedStyle(document.querySelector('.character-card')).gridTemplateColumns,
        imageFit: getComputedStyle(document.querySelector('.character-cover-button img')).objectFit,
        deleteButtons: document.querySelectorAll('[data-action="delete-character-image"]').length
      })`);
      if (card.thumbnails !== 3 || !card.cover.endsWith(urls[1]) || !card.hasDownload || !card.hasUpload || card.cardDisplay !== 'grid' || card.imageFit !== 'contain' || card.deleteButtons !== 3) throw new Error(`人物卡片验证失败：${JSON.stringify(card)}`);
      await evaluate(`(() => { const input = document.querySelector('[data-character-search]'); input.value = '多图'; input.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
      const cardShot = await send('Page.captureScreenshot', { format: 'png' });
      const cardShotPath = '/tmp/znee-character-card-horizontal.png';
      await fs.writeFile(cardShotPath, Buffer.from(cardShot.data, 'base64'));
      await evaluate(`document.querySelector('[data-action="open-character-gallery"]')?.click()`);
      await delay(500);
      const gallery = await evaluate(`(() => {
        const thumbs = [...document.querySelectorAll('[data-gallery-thumb]')];
        thumbs[2]?.click();
        return {
          thumbs: thumbs.length,
          main: document.querySelector('[data-gallery-main]')?.getAttribute('src') || '',
          hasDownload: Boolean(document.querySelector('[data-gallery-download]')),
          hasCover: Boolean(document.querySelector('[data-gallery-set-cover]'))
        };
      })()`);
      if (gallery.thumbs !== 3 || !gallery.main.endsWith(urls[2]) || !gallery.hasDownload || !gallery.hasCover) throw new Error(`人物画廊验证失败：${JSON.stringify(gallery)}`);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const shotPath = '/tmp/znee-character-gallery.png';
      await fs.writeFile(shotPath, Buffer.from(shot.data, 'base64'));
      await evaluate(`(() => { window.confirm = () => true; document.querySelector('[data-gallery-delete]')?.click(); return true; })()`);
      await delay(900);
      const afterDelete = await evaluate(`({
        galleryOpen: Boolean(document.querySelector('[data-character-gallery]')),
        searchValue: document.querySelector('[data-character-search]')?.value || '',
        cardVisible: !document.querySelector('[data-character-item]')?.hidden,
        thumbs: document.querySelectorAll('[data-gallery-thumb]').length,
        main: document.querySelector('[data-gallery-main]')?.getAttribute('src') || ''
      })`);
      detail = (await request(`/api/projects/${project.id}`)).project;
      saved = detail.characters.find((item) => item.id === character.id);
      const remainingAssets = detail.assets.filter((asset) => asset.characterId === character.id);
      if (!afterDelete.galleryOpen || afterDelete.searchValue !== '多图' || !afterDelete.cardVisible || afterDelete.thumbs !== 2 || !afterDelete.main || afterDelete.main.endsWith(urls[2]) || saved.imageUrls.length !== 2 || !saved.primaryImageUrl || saved.primaryImageUrl === urls[2] || remainingAssets.length !== 2) {
        throw new Error(`人物图片删除后的画廊/筛选保持失败：${JSON.stringify({ afterDelete, saved, remainingAssets: remainingAssets.length })}`);
      }
      console.log(JSON.stringify({ ok: true, savedImagesAfterDelete: saved.imageUrls, primaryAfterDelete: saved.primaryImageUrl, assetImagesAfterDelete: remainingAssets.length, card, gallery, afterDelete, cardScreenshot: cardShotPath, galleryScreenshot: shotPath }, null, 2));
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }
  } finally {
    await request(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
