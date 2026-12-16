'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const JavascriptObfuscator = require('javascript-obfuscator');
const { listPackage } = require('@electron/asar');
const { build, Platform, Arch } = require('electron-builder');

const execFileAsync = promisify(execFile);
const ROOT = path.join(__dirname, '..');
const STAGE = path.join(ROOT, 'mac-build');
const RELEASE = path.join(ROOT, 'release', 'mac');
const APP_VERSION = require(path.join(ROOT, 'package.json')).version;
const ELECTRON_DIST = process.env.ELECTRON_DIST || '';

const OBFUSCATION_OPTIONS = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.22,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: 'hexadecimal',
  numbersToExpressions: true,
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 12,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayEncoding: ['base64'],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayThreshold: 0.72,
  transformObjectKeys: true,
  unicodeEscapeSequence: false
};

async function copy(relativePath, destination = relativePath) {
  const source = path.join(ROOT, relativePath);
  const target = path.join(STAGE, destination);
  await fsp.mkdir(path.dirname(target), { recursive: true });
  await fsp.cp(source, target, { recursive: true, force: true });
}

async function obfuscate(relativePath) {
  const target = path.join(STAGE, relativePath);
  const source = await fsp.readFile(target, 'utf8');
  const result = JavascriptObfuscator.obfuscate(source, OBFUSCATION_OPTIONS).getObfuscatedCode();
  await fsp.writeFile(target, result, 'utf8');
}

async function prepareStage() {
  await fsp.rm(STAGE, { recursive: true, force: true });
  await fsp.mkdir(STAGE, { recursive: true });

  await copy('desktop');
  await copy('lib');
  await copy('public');
  await copy('content');
  await copy('skills');
  await copy('server.js');

  const windowsSeed = path.join(ROOT, 'windows-build', 'seed-data');
  if (fs.existsSync(windowsSeed)) {
    await fsp.cp(windowsSeed, path.join(STAGE, 'seed-data'), { recursive: true, force: true });
  } else {
    await copy('data', 'seed-data');
    for (const relativePath of [
      'analytics-cache.json', 'uploads', 'draw-assets', 'export-jobs',
      'final-film-uploads', 'final-films', 'import-backups', 'ximan-source-project.json'
    ]) {
      await fsp.rm(path.join(STAGE, 'seed-data', relativePath), { recursive: true, force: true });
    }
  }
  for (const ignored of ['.DS_Store', 'server-stderr.log', 'server-stdout.log']) {
    await fsp.rm(path.join(STAGE, 'seed-data', ignored), { force: true });
  }

  const javascriptFiles = [
    'desktop/main.js',
    'server.js',
    'public/app.js',
    'public/login.js',
    ...fs.readdirSync(path.join(STAGE, 'lib')).filter((name) => name.endsWith('.js')).map((name) => `lib/${name}`)
  ];
  for (const file of javascriptFiles) {
    process.stdout.write(`混淆 ${file}\n`);
    await obfuscate(file);
  }

  const stagePackage = {
    name: 'znee-studio',
    productName: 'ZNee Studio',
    version: APP_VERSION,
    private: true,
    description: 'ZNee 剧集画布 macOS 桌面版',
    main: 'desktop/main.js',
    author: 'ZNee Studio',
    license: 'UNLICENSED'
  };
  await fsp.writeFile(path.join(STAGE, 'package.json'), `${JSON.stringify(stagePackage, null, 2)}\n`, 'utf8');
}

async function adHocSign(appPath) {
  if (!fs.existsSync(appPath)) throw new Error(`macOS 应用不存在：${appPath}`);
  await execFileAsync('/usr/bin/codesign', ['--force', '--deep', '--sign', '-', appPath], { maxBuffer: 1024 * 1024 });
  await execFileAsync('/usr/bin/codesign', ['--verify', '--deep', '--strict', appPath], { maxBuffer: 1024 * 1024 });
}

async function buildInstaller() {
  await fsp.rm(RELEASE, { recursive: true, force: true });
  await fsp.mkdir(RELEASE, { recursive: true });

  const config = {
    appId: 'com.znee.studio',
    productName: 'ZNee Studio',
    copyright: `Copyright © ${new Date().getFullYear()} ZNee Studio`,
    artifactName: `ZNee-Studio-${APP_VERSION}-\${arch}.\${ext}`,
    electronVersion: '45.5.0',
    ...(ELECTRON_DIST ? { electronDist: path.resolve(ELECTRON_DIST) } : {}),
    asar: true,
    compression: 'maximum',
    npmRebuild: false,
    nodeGypRebuild: false,
    files: [
      '**/*',
      '!seed-data/**/*',
      '!**/*.map'
    ],
    extraResources: [
      { from: 'seed-data', to: 'data-seed', filter: ['**/*'] }
    ],
    directories: {
      output: RELEASE,
      buildResources: path.join(ROOT, 'build')
    },
    mac: {
      icon: path.join(ROOT, 'build', 'icon.png'),
      category: 'public.app-category.productivity',
      target: [
        { target: 'dmg', arch: ['arm64'] },
        { target: 'zip', arch: ['arm64'] }
      ],
      identity: null,
      hardenedRuntime: false,
      gatekeeperAssess: false,
      type: 'distribution',
      minimumSystemVersion: '12.0'
    },
    dmg: {
      title: `ZNee Studio ${APP_VERSION}`,
      icon: path.join(ROOT, 'build', 'icon.png'),
      iconSize: 96,
      window: { width: 560, height: 360 },
      contents: [
        { x: 160, y: 180, type: 'file' },
        { x: 400, y: 180, type: 'link', path: '/Applications' }
      ]
    },
    afterPack: async (context) => {
      const appPath = path.join(context.appOutDir, 'ZNee Studio.app');
      process.stdout.write(`ad-hoc 签名 ${appPath}\n`);
      await adHocSign(appPath);
    },
    publish: null
  };

  process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false';
  await build({
    targets: Platform.MAC.createTarget(['dmg', 'zip'], Arch.arm64),
    config,
    projectDir: STAGE
  });
}

async function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  await new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', resolve);
  });
  return hash.digest('hex');
}

async function verifyRelease() {
  const dmg = path.join(RELEASE, `ZNee-Studio-${APP_VERSION}-arm64.dmg`);
  const zip = path.join(RELEASE, `ZNee-Studio-${APP_VERSION}-arm64.zip`);
  const app = path.join(RELEASE, 'mac-arm64', 'ZNee Studio.app');
  const asarPath = path.join(app, 'Contents', 'Resources', 'app.asar');
  const seedDir = path.join(app, 'Contents', 'Resources', 'data-seed');

  for (const file of [dmg, zip]) {
    const stat = await fsp.stat(file);
    if (stat.size < 50 * 1024 * 1024) throw new Error(`安装包体积异常：${file} ${stat.size}`);
  }

  await execFileAsync('/usr/bin/codesign', ['--verify', '--deep', '--strict', app], { maxBuffer: 1024 * 1024 });
  await execFileAsync('/usr/bin/hdiutil', ['verify', dmg], { maxBuffer: 4 * 1024 * 1024 });

  const entries = listPackage(asarPath);
  for (const required of ['/desktop/main.js', '/server.js', '/public/index.html', '/public/login.html', '/lib/auth.js', '/lib/default-store.js']) {
    if (!entries.includes(required)) throw new Error(`app.asar 缺少文件：${required}`);
  }
  for (const required of ['store.json', 'users.json']) {
    await fsp.access(path.join(seedDir, required));
  }

  const dmgDigest = await sha256File(dmg);
  const zipDigest = await sha256File(zip);
  const sums = [
    `${dmgDigest}  ${path.basename(dmg)}`,
    `${zipDigest}  ${path.basename(zip)}`,
    ''
  ].join('\n');
  await fsp.writeFile(path.join(RELEASE, 'SHA256SUMS.txt'), sums, 'utf8');
  await fsp.writeFile(
    path.join(RELEASE, 'BUILD-INFO.txt'),
    [
      `版本：${APP_VERSION}`,
      '平台：macOS Apple Silicon (arm64)',
      `构建时间：${new Date().toISOString()}`,
      `DMG：${path.basename(dmg)}`,
      `DMG SHA256：${dmgDigest}`,
      `ZIP：${path.basename(zip)}`,
      `ZIP SHA256：${zipDigest}`,
      '签名：ad-hoc',
      ''
    ].join('\n'),
    'utf8'
  );
  return { dmg, zip, dmgDigest, zipDigest };
}

async function main() {
  console.log('准备 macOS 打包目录…');
  await prepareStage();
  console.log('生成 macOS DMG 与 ZIP…');
  await buildInstaller();
  console.log('校验 macOS 安装包…');
  const result = await verifyRelease();
  console.log(`完成：${result.dmg}`);
  console.log(`DMG SHA256：${result.dmgDigest}`);
  console.log(`ZIP：${result.zip}`);
  console.log(`ZIP SHA256：${result.zipDigest}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
