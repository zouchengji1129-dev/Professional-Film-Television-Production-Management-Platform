#!/usr/bin/env node
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

function parseArgs(argv) {
  const out = { apply: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--apply') out.apply = true;
    else if (arg.startsWith('--')) out[arg.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  }
  return out;
}

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

async function writeJsonAtomic(file, value) {
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  await fs.rename(tmp, file);
}

async function copyBackup(file, backupDir, label) {
  await fs.mkdir(backupDir, { recursive: true });
  const target = path.join(backupDir, `${label}-${stamp()}.json`);
  await fs.copyFile(file, target);
  return target;
}

async function parseCookieJar(file) {
  const text = await fs.readFile(file, 'utf8');
  const cookies = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const normalized = line.startsWith('#HttpOnly_') ? line.slice('#HttpOnly_'.length) : line;
    if (normalized.startsWith('#')) continue;
    const cols = normalized.split('\t');
    if (cols.length >= 7) cookies.push(`${cols[5]}=${cols[6]}`);
  }
  if (!cookies.length) throw new Error('外部站点 Cookie 为空，请重新登录后再试。');
  return cookies.join('; ');
}

function imageIdFromUrl(url) {
  const match = /\/app-api\/api\/pipeline\/images\/([^/?#]+)/.exec(String(url || ''));
  return match ? decodeURIComponent(match[1]) : '';
}

function detectExtension(contentType, buffer) {
  const type = String(contentType || '').toLowerCase();
  if (type.includes('webp') || (buffer[0] === 0x52 && buffer[8] === 0x57)) return 'webp';
  if (type.includes('jpeg') || type.includes('jpg') || (buffer[0] === 0xff && buffer[1] === 0xd8)) return 'jpg';
  if (type.includes('png') || (buffer[0] === 0x89 && buffer[1] === 0x50)) return 'png';
  if (type.includes('avif') || (buffer.slice(4, 12).toString() === 'ftypavif')) return 'avif';
  return 'webp';
}

async function existingDownloadedFile(id) {
  for (const ext of ['webp', 'png', 'jpg', 'jpeg', 'avif']) {
    const file = path.join(UPLOAD_DIR, `ximan-${id}.${ext}`);
    try {
      const stat = await fs.stat(file);
      if (stat.isFile() && stat.size > 0) return { file, ext, size: stat.size };
    } catch {}
  }
  return null;
}

async function downloadOne(item, externalOrigin, cookie, attempt = 1) {
  const existing = await existingDownloadedFile(item.id);
  if (existing) return { ...existing, cached: true };
  const url = new URL(item.externalUrl, externalOrigin).toString();
  let response;
  try {
    response = await fetch(url, {
      headers: { Cookie: cookie, Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*' },
      signal: AbortSignal.timeout(180000)
    });
  } catch (error) {
    if (attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
      return downloadOne(item, externalOrigin, cookie, attempt + 1);
    }
    throw error;
  }
  if (!response.ok) {
    if (attempt < 3 && response.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
      return downloadOne(item, externalOrigin, cookie, attempt + 1);
    }
    throw new Error(`下载 ${item.code} 失败：HTTP ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!buffer.length) throw new Error(`下载 ${item.code} 失败：空文件`);
  const ext = detectExtension(response.headers.get('content-type'), buffer);
  const file = path.join(UPLOAD_DIR, `ximan-${item.id}.${ext}`);
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.part`;
  await fs.writeFile(tmp, buffer);
  await fs.rename(tmp, file);
  return { file, ext, size: buffer.length, cached: false };
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = cursor++;
      if (index >= items.length) return;
      await worker(items[index], index);
    }
  });
  await Promise.all(workers);
}

function groupCharacterProfiles(assets, localCharacters) {
  const characterAssets = assets.filter((asset) => asset.category === 'character' && asset.name?.zh);
  const localNames = new Set((localCharacters || []).map((character) => String(character.name || '').trim()));
  const baseByCode = new Map();
  for (const asset of characterAssets) {
    const baseCode = String(asset.code).replace(/-V\d+$/i, '');
    if (asset.code === baseCode) baseByCode.set(baseCode, asset);
  }
  const baseNameToCode = new Map();
  for (const [code, asset] of baseByCode) baseNameToCode.set(String(asset.name.zh).trim(), code);

  const explicitAliases = new Map([
    ['黑鸦会三当家', '黑鸦三当家']
  ]);

  function canonicalTarget(asset) {
    const code = String(asset.code);
    const baseCode = code.replace(/-V\d+$/i, '');
    let name = String(asset.name.zh).trim();
    if (explicitAliases.has(name)) {
      return { key: `name:${explicitAliases.get(name)}`, name: explicitAliases.get(name) };
    }
    const prefix = name.replace(/[（(].*$/u, '').trim();
    if (prefix && prefix !== name && (baseNameToCode.has(prefix) || localNames.has(prefix))) {
      return baseNameToCode.has(prefix)
        ? { key: baseNameToCode.get(prefix), name: prefix }
        : { key: `name:${prefix}`, name: prefix };
    }
    const baseAsset = baseByCode.get(baseCode);
    if (baseAsset) return { key: baseCode, name: String(baseAsset.name.zh).trim() };
    if (localNames.has(name)) return { key: `name:${name}`, name };
    return { key: baseCode || code, name };
  }

  const groups = new Map();
  for (const asset of characterAssets) {
    const target = canonicalTarget(asset);
    if (!groups.has(target.key)) groups.set(target.key, { key: target.key, name: target.name, representative: asset, assets: [] });
    groups.get(target.key).assets.push(asset);
  }
  return [...groups.values()].sort((a, b) => String(a.representative.code).localeCompare(String(b.representative.code), 'en'));
}

function characterRole(name) {
  if (/(群像|手下|随从|保镖|队员|成员|部队|俘虏|同伙|团伙|众人|两名|四人|人群|守军|守卫|居民|学生|农民|流浪者|实验体)/u.test(name)) return '群像';
  return '角色';
}

async function apiJson(baseUrl, pathname, cookie, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (cookie) headers.Cookie = cookie;
  if (options.body !== undefined && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${baseUrl}${pathname}`, { ...options, headers, signal: AbortSignal.timeout(30000) });
  const text = await response.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${pathname} -> HTTP ${response.status}: ${data.error || data.message || text.slice(0, 300)}`);
  return data;
}

function uniqueStrings(values) {
  return [...new Set(values.filter(Boolean).map((value) => String(value).trim()).filter(Boolean))];
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const projectJsonPath = path.resolve(args['project-json'] || '/tmp/xm-project.json');
  const cookieJarPath = path.resolve(args['cookie-jar'] || '/tmp/xm-cookies.txt');
  const externalOrigin = args['external-origin'] || process.env.XIMAN_EXTERNAL_ORIGIN || 'http://127.0.0.1:3000';
  const localBaseUrl = (args['local-base-url'] || 'http://127.0.0.1:4318').replace(/\/$/, '');
  const localProjectId = args['local-project-id'] || 'project-b5785274';
  const concurrency = Math.max(1, Math.min(12, Number(args.concurrency || 6)));

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const externalProject = await readJson(projectJsonPath);
  const assets = Array.isArray(externalProject.assetPlan?.assets) ? externalProject.assetPlan.assets : [];
  const runtime = externalProject.assetRuntime || {};
  if (!assets.length) throw new Error('外部项目没有资产数据');

  const imageItems = [];
  for (const asset of assets) {
    const externalUrl = runtime[asset.code]?.imageUrl || '';
    const id = imageIdFromUrl(externalUrl);
    if (!id) continue;
    imageItems.push({
      id,
      externalUrl,
      code: asset.code,
      category: asset.category,
      name: String(asset.name?.zh || asset.name || asset.code)
    });
  }
  const uniqueImageItems = [...new Map(imageItems.map((item) => [item.id, item])).values()];
  console.log(`[1/4] 资产清单：${assets.length} 项，可下载图片：${uniqueImageItems.length} 张，并发 ${concurrency}`);

  const manifestPath = path.join(DATA_DIR, 'ximan-import-manifest.json');
  let manifest = {};
  try { manifest = await readJson(manifestPath); } catch {}
  const cookie = await parseCookieJar(cookieJarPath);
  let completed = 0;
  let downloadedBytes = 0;
  let downloadedFiles = 0;
  let cacheHits = 0;
  const failures = [];
  const startedAt = Date.now();

  await runPool(uniqueImageItems, concurrency, async (item) => {
    try {
      const result = await downloadOne(item, externalOrigin, cookie);
      manifest[item.id] = { ...item, localUrl: `/uploads/${path.basename(result.file)}`, bytes: result.size, savedAt: new Date().toISOString() };
      completed += 1;
      downloadedBytes += result.size;
      if (result.cached) cacheHits += 1; else downloadedFiles += 1;
      if (completed % 20 === 0 || completed === uniqueImageItems.length) {
        const seconds = Math.max(1, (Date.now() - startedAt) / 1000);
        console.log(`[下载] ${completed}/${uniqueImageItems.length}，${(downloadedBytes / 1024 / 1024).toFixed(1)} MB，${(downloadedBytes / 1024 / 1024 / seconds).toFixed(2)} MB/s`);
        await writeJsonAtomic(manifestPath, manifest);
      }
    } catch (error) {
      failures.push({ code: item.code, id: item.id, name: item.name, error: String(error.message || error) });
      console.error(`[失败] ${item.code} ${item.name}: ${error.message || error}`);
    }
  });
  await writeJsonAtomic(manifestPath, manifest);

  if (failures.length) {
    console.log(`[下载] 完成 ${completed}/${uniqueImageItems.length}，失败 ${failures.length} 张。可重新执行同一命令补齐。`);
    await writeJsonAtomic(path.join(DATA_DIR, 'ximan-import-download-failures.json'), failures);
    if (failures.length > Math.max(5, uniqueImageItems.length * 0.05)) {
      throw new Error(`下载失败过多（${failures.length}），已停止入库。请检查外部登录或网络后重试。`);
    }
  } else {
    console.log(`[下载] 全部完成：${completed} 张，新增 ${downloadedFiles}，复用 ${cacheHits}，共 ${(downloadedBytes / 1024 / 1024).toFixed(1)} MB`);
  }

  if (!args.apply) {
    console.log('[2/4] 当前为预览模式，未写入本地项目。确认下载结果后加 --apply 入库。');
    return;
  }

  const usersFile = path.join(DATA_DIR, 'users.json');
  const storeFile = path.join(DATA_DIR, 'store.json');
  const backupDir = path.join(DATA_DIR, 'import-backups', stamp());
  const usersBackup = await copyBackup(usersFile, backupDir, 'users');
  const storeBackup = await copyBackup(storeFile, backupDir, 'store');
  console.log(`[2/4] 已备份：${usersBackup}，${storeBackup}`);

  const token = crypto.randomBytes(18).toString('hex');
  const username = `__ximan_import_${token.slice(0, 10)}`;
  const password = `${crypto.randomBytes(24).toString('base64url')}Aa1!`;
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');
  const tempUserId = `user-${crypto.randomBytes(6).toString('hex')}`;
  const now = new Date().toISOString();
  const usersData = await readJson(usersFile);
  if (!Array.isArray(usersData.users)) throw new Error('users.json 结构异常');
  usersData.users.push({
    id: tempUserId,
    username,
    displayName: '西漫云创资产导入',
    email: `${username}@local.invalid`,
    salt,
    passwordHash,
    role: 'member',
    professionalRole: 'management',
    permissions: { view: true, edit: true, manageUsers: false, createUsers: false, deleteUsers: false },
    active: true,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now
  });
  await writeJsonAtomic(usersFile, usersData);

  let localCookie = '';
  let report;
  try {
    const loginResponse = await fetch(`${localBaseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: username, password }),
      signal: AbortSignal.timeout(15000)
    });
    const setCookie = loginResponse.headers.get('set-cookie') || '';
    localCookie = setCookie.split(';')[0];
    if (!loginResponse.ok || !localCookie) throw new Error(`本地临时会话创建失败：HTTP ${loginResponse.status}`);

    const projectResponse = await apiJson(localBaseUrl, `/api/projects/${encodeURIComponent(localProjectId)}`, localCookie);
    let localProject = projectResponse.project;
    if (!localProject) throw new Error('未读取到本地项目');

    const profileGroups = groupCharacterProfiles(assets, localProject.characters || []);
    const localCharactersByName = new Map((localProject.characters || []).map((character) => [String(character.name || '').trim(), character]));
    const localAssetsByKey = new Map((localProject.assets || []).map((asset) => [`${asset.category}::${String(asset.name || '').trim().toLowerCase()}`, asset]));

    const characterStats = { created: 0, updated: 0, skipped: 0, images: 0, withoutImage: 0, errors: [] };
    const assetStats = { created: 0, updated: 0, unchanged: 0, images: 0, withoutImage: 0, errors: [] };

    console.log(`[3/4] 开始入库：${profileGroups.length} 个人物档案，${assets.filter((asset) => ['location', 'prop'].includes(asset.category)).length} 个场景/道具资产`);

    for (const group of profileGroups) {
      const existing = localCharactersByName.get(group.name);
      const groupCodes = group.assets.map((asset) => String(asset.code));
      const localUrls = [];
      for (const asset of group.assets) {
        const imageId = imageIdFromUrl(runtime[asset.code]?.imageUrl);
        if (imageId && manifest[imageId]?.localUrl) localUrls.push(manifest[imageId].localUrl);
      }
      const uniqueLocalUrls = uniqueStrings(localUrls);
      if (!uniqueLocalUrls.length) characterStats.withoutImage += 1;
      characterStats.images += uniqueLocalUrls.length;

      const representative = group.representative;
      const evidence = representative.evidence?.note || '';
      const visualPrompt = representative.visual_prompt?.zh || '';
      const role = characterRole(group.name);
      const existingTags = existing?.tags || [];
      const payload = existing ? {
        name: existing.name,
        role: existing.role || role,
        age: existing.age || '',
        species: existing.species || '',
        color: existing.color || '#e6aa57',
        description: existing.description || evidence,
        visualNotes: existing.visualNotes || visualPrompt,
        primaryImageUrl: existing.primaryImageUrl || uniqueLocalUrls[0] || '',
        imageUrls: uniqueStrings([...(existing.imageUrls || []), ...uniqueLocalUrls]),
        episodeIds: existing.episodeIds || [],
        tags: uniqueStrings([...existingTags, '西漫云创', '外部资产导入', ...groupCodes])
      } : {
        name: group.name,
        role,
        age: '',
        species: '',
        color: '#e6aa57',
        description: evidence,
        visualNotes: visualPrompt,
        primaryImageUrl: uniqueLocalUrls[0] || '',
        imageUrls: uniqueLocalUrls,
        episodeIds: [],
        tags: uniqueStrings(['西漫云创', '外部资产导入', ...groupCodes])
      };

      try {
        if (existing) {
          await apiJson(localBaseUrl, `/api/projects/${encodeURIComponent(localProjectId)}/characters/${encodeURIComponent(existing.id)}`, localCookie, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
          characterStats.updated += 1;
        } else {
          const result = await apiJson(localBaseUrl, `/api/projects/${encodeURIComponent(localProjectId)}/characters`, localCookie, {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          localCharactersByName.set(group.name, result.character);
          characterStats.created += 1;
        }
      } catch (error) {
        characterStats.errors.push({ name: group.name, codes: groupCodes, error: String(error.message || error) });
      }
    }

    const nonCharacterAssets = assets.filter((asset) => ['location', 'prop'].includes(asset.category));
    for (const externalAsset of nonCharacterAssets) {
      const name = String(externalAsset.name?.zh || externalAsset.name || externalAsset.code).trim();
      const category = externalAsset.category === 'location' ? '场景' : '道具';
      const imageId = imageIdFromUrl(runtime[externalAsset.code]?.imageUrl);
      const imageUrl = imageId ? (manifest[imageId]?.localUrl || '') : '';
      if (!imageUrl) {
        assetStats.withoutImage += 1;
        continue;
      }
      assetStats.images += 1;
      const key = `${category}::${name.toLowerCase()}`;
      const existing = localAssetsByKey.get(key);
      const note = `【西漫云创 ${externalAsset.code}】${externalAsset.evidence?.note || ''}`.trim();
      const tag = String(externalAsset.code);
      try {
        if (existing) {
          const tags = uniqueStrings([...(existing.tags || []), '西漫云创', '外部资产导入', tag]);
          const same = existing.imageUrl === imageUrl && tags.length === (existing.tags || []).length;
          if (same) {
            assetStats.unchanged += 1;
            continue;
          }
          await apiJson(localBaseUrl, `/api/projects/${encodeURIComponent(localProjectId)}/assets/${encodeURIComponent(existing.id)}`, localCookie, {
            method: 'PUT',
            body: JSON.stringify({
              name: existing.name,
              category,
              characterId: existing.characterId || null,
              imageUrl,
              notes: existing.notes || note,
              episodeIds: existing.episodeIds || [],
              tags
            })
          });
          assetStats.updated += 1;
        } else {
          const result = await apiJson(localBaseUrl, `/api/projects/${encodeURIComponent(localProjectId)}/assets`, localCookie, {
            method: 'POST',
            body: JSON.stringify({
              name,
              category,
              characterId: null,
              imageUrl,
              notes: note,
              episodeIds: [],
              tags: ['西漫云创', '外部资产导入', tag]
            })
          });
          localAssetsByKey.set(key, result.asset);
          assetStats.created += 1;
        }
      } catch (error) {
        assetStats.errors.push({ code: externalAsset.code, name, category, error: String(error.message || error) });
      }
    }

    const finalProjectResponse = await apiJson(localBaseUrl, `/api/projects/${encodeURIComponent(localProjectId)}`, localCookie);
    localProject = finalProjectResponse.project;
    const categoryCounts = {};
    for (const asset of localProject.assets || []) categoryCounts[asset.category] = (categoryCounts[asset.category] || 0) + 1;
    const imagesInUse = (localProject.assets || []).filter((asset) => String(asset.imageUrl || '').startsWith('/uploads/ximan-')).length;

    report = {
      ok: failures.length === 0 && characterStats.errors.length === 0 && assetStats.errors.length === 0,
      importedAt: new Date().toISOString(),
      source: { externalOrigin, projectId: externalProject.id, title: externalProject.title },
      local: { projectId: localProject.id, title: localProject.title },
      downloads: {
        unique: uniqueImageItems.length,
        completed,
        downloadedFiles,
        cacheHits,
        bytes: downloadedBytes,
        failures
      },
      characters: characterStats,
      assets: assetStats,
      final: {
        characters: (localProject.characters || []).length,
        assets: (localProject.assets || []).length,
        categoryCounts,
        ximanImagesInUse: imagesInUse
      }
    };
    await writeJsonAtomic(path.join(DATA_DIR, 'ximan-import-report.json'), report);
    console.log('[4/4] 入库完成');
    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (localCookie) {
      await apiJson(localBaseUrl, '/api/auth/logout', localCookie, { method: 'POST' }).catch(() => {});
    }
    const latestUsers = await readJson(usersFile);
    latestUsers.users = (latestUsers.users || []).filter((user) => user.id !== tempUserId && user.username !== username);
    await writeJsonAtomic(usersFile, latestUsers);
    console.log('[清理] 已移除本次导入使用的临时账号');
  }
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
