'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const JavascriptObfuscator = require('javascript-obfuscator');
const { listPackage } = require('@electron/asar');
const { build, Platform, Arch } = require('electron-builder');

const ROOT = path.join(__dirname, '..');
const STAGE = path.join(ROOT, 'windows-build');
const RELEASE = path.join(ROOT, 'release');
const APP_VERSION = require(path.join(ROOT, 'package.json')).version;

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
  await fsp.rm(RELEASE, { recursive: true, force: true });
  await fsp.mkdir(STAGE, { recursive: true });

  await copy('desktop');
  await copy('lib');
  await copy('public');
  await copy('content');
  await copy('skills');
  await copy('server.js');
  await copy('data', 'seed-data');
  const excludedSeedPaths = [
    'analytics-cache.json',
    'uploads',
    'draw-assets',
    'export-jobs',
    'final-film-uploads',
    'final-films',
    'import-backups',
    'ximan-source-project.json'
  ];
  for (const relativePath of excludedSeedPaths) {
    await fsp.rm(path.join(STAGE, 'seed-data', relativePath), { recursive: true, force: true });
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
    description: 'ZNee 剧集画布 Windows 桌面版',
    main: 'desktop/main.js',
    author: 'ZNee Studio',
    license: 'UNLICENSED'
  };
  await fsp.writeFile(path.join(STAGE, 'package.json'), `${JSON.stringify(stagePackage, null, 2)}\n`, 'utf8');
}

async function buildInstaller() {
  const config = {
    appId: 'com.znee.studio',
    ...(process.env.ELECTRON_DIST ? { electronDist: path.resolve(process.env.ELECTRON_DIST) } : {}),
    productName: 'ZNee Studio',
    copyright: `Copyright © ${new Date().getFullYear()} ZNee Studio`,
    artifactName: `ZNee-Studio-Setup-${APP_VERSION}.\${ext}`,
    electronVersion: '45.5.0',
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
      {
        from: 'seed-data',
        to: 'data-seed',
        filter: ['**/*']
      }
    ],
    directories: {
      output: RELEASE,
      buildResources: path.join(ROOT, 'build')
    },
    win: {
      icon: path.join(ROOT, 'build', 'icon.png'),
      executableName: 'ZNeeStudio',
      target: [
        {
          target: 'nsis',
          arch: ['x64']
        }
      ]
    },
    nsis: {
      oneClick: false,
      perMachine: false,
      allowElevation: true,
      allowToChangeInstallationDirectory: true,
      createDesktopShortcut: 'always',
      createStartMenuShortcut: true,
      shortcutName: 'ZNee Studio',
      uninstallDisplayName: 'ZNee Studio',
      deleteAppDataOnUninstall: false,
      runAfterFinish: true
    },
    electronFuses: {
      runAsNode: false,
      enableCookieEncryption: true,
      enableNodeOptionsEnvironmentVariable: false,
      enableNodeCliInspectArguments: false,
      enableEmbeddedAsarIntegrityValidation: true,
      onlyLoadAppFromAsar: true,
      grantFileProtocolExtraPrivileges: false
    },
    publish: null
  };

  await build({
    targets: Platform.WINDOWS.createTarget(['nsis'], Arch.x64),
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
  const installer = path.join(RELEASE, `ZNee-Studio-Setup-${APP_VERSION}.exe`);
  const asarPath = path.join(RELEASE, 'win-unpacked', 'resources', 'app.asar');
  const seedDir = path.join(RELEASE, 'win-unpacked', 'resources', 'data-seed');

  const installerStat = await fsp.stat(installer);
  if (installerStat.size < 50 * 1024 * 1024) {
    throw new Error(`安装包体积异常：${installerStat.size} bytes`);
  }

  const entries = listPackage(asarPath);
  const requiredEntries = [
    '/desktop/main.js',
    '/server.js',
    '/public/index.html',
    '/public/login.html',
    '/lib/auth.js',
    '/lib/default-store.js'
  ];
  for (const required of requiredEntries) {
    if (!entries.includes(required)) throw new Error(`app.asar 缺少文件：${required}`);
  }
  for (const required of ['store.json', 'users.json']) {
    await fsp.access(path.join(seedDir, required));
  }

  const digest = await sha256File(installer);
  await fsp.writeFile(
    path.join(RELEASE, 'SHA256SUMS.txt'),
    `${digest}  ${path.basename(installer)}\n`,
    'utf8'
  );
  await fsp.writeFile(
    path.join(RELEASE, 'BUILD-INFO.txt'),
    [
      `版本：${APP_VERSION}`,
      `构建时间：${new Date().toISOString()}`,
      `安装包：${path.basename(installer)}`,
      `SHA256：${digest}`,
      '',
      '本版本修复：',
      '- AI片段确认无修改后新增“取消确认无修改”：取消会从 AI制作成品移除当前版本，并恢复该版本的修改意见和分秒帧批注编辑',
      '- 已确认版本的修改意见、批注新增、批注删除和修改意见保存会锁定；必须先取消确认再继续编辑',
      '- AI片段批注后自动通知视频上传人；重新上传修改片段后通知历史批注人，并可一键直达对应片段、版本和批注位置',
      '- 修复打包后数据目录在 server.js 加载前未生效导致的启动失败',
      '- 4318 端口被占用时自动切换可用端口',
      '- 启动异常写入 startup-error.log，并提供“打开日志”入口',
      '- 首次启动逐项补齐缺失的种子数据，不覆盖已有用户数据',
      '- 全局 / 项目数据看板支持本地台账汇总、刷新与失败诊断',
      '- 每天 00:00、19:00 自动汇总，Ollama 可用时追加本地模型分析',
      '- 管理组不再开放注册，职业身份仅允许内置 ZNee 管理员在用户管理中分配',
      '- 抽卡素材文件夹新增按成员独立记录的新素材上传提示，进入文件夹后仅清除本人提示',
      '- 全站和登录页统一使用 OPPO Sans 4.0 粗体',
      '- 新增成片数据库：按剧集自动建文件夹、v1/v2 多版本、自动命名和只保留最新版本的成片总文件夹',
      '- 成片文件夹命名固定为“第一集成片”等；删除视频后空出的版本号自动补回（删 v1 后重新上传仍为 v1），成片总文件夹始终保留当前最高版本',
      '- 成片数据库单个视频上限提升至 10 GB，并改用流式临时文件处理，避免将大文件完整读入内存',
      '- 修复成片拖拽上传仍被 200 MB 前端限制拦截的问题，成片上传控件单独使用 10 GB 上限',
      '- 抽卡素材库和成片数据库新增上传进度、绿色已完成/红色待查看状态；成片支持关闭上传窗口后继续后台上传',
      '- 抽卡素材库新增多选文件夹批量下载表格，可一次勾选多个剧集文件夹并导出 ZIP',
      '- 抽卡多选下载表格实时显示文件夹状态：待上传、已全部上传、有更新',
      '- 抽卡多选下载新增状态快捷全选、ZIP 下载进度条，并自动排除已经上传成片的集数',
      '- 优化常驻服务退出流程，系统重启服务时会在超时后强制结束旧连接并自动重新启动',
      '- 成片数据库新增完整版、清水版、纯净版三类可折叠分区与独立汇总目录，并支持按文件名集数自动归纳的批量上传',
      '- 成片自动命名统一为“日期 + 集数 + 项目名称 +（完整版/清水版/纯净版）+ v版本号”',
      '- 成片数据库新增可自定义成片版本分区，以及固定“封面格式与剪辑页面截图”PSD / 图片分类上传下载文件夹',
      '- 成片数据库新增逐段成片修改批注，保存后顶部制作提醒定向通知本项目的抽卡与剪辑人员，点击提醒可直接定位到对应成片',
      '- 成片数据库升级逐帧审片台：支持画面定位、精确时间码/帧定位、逐帧步进、批注与回复、解决状态、版本切换、审片意见导出，并让抽卡/剪辑提醒直接跳转到对应帧',
      '- 修复点击时间线或画面批注点后底部批注框为空的问题；现会自动回填原批注文字、处理角色和优先级，并支持直接更新原批注而不重复创建',
      '- 实拍+AI片段工作台新增实拍原片与AI制作片段左右对比播放；需要AI化剧集支持按集折叠，点击下方片段后自动回弹到上方播放编辑区域',
      '- 需要AI化部分剧集新增片段删除功能，仅导演、制片和管理员可操作；删除时同步清理实拍视频、AI修改片段、故事板及已同步成品',
      '- 删除片段后自动补齐片段编号，后续片段依次前移，并同步更新AI制作成品中的片段编号',
      '- 需要AI化部分剧集新增片段标题编辑按钮，可直接修改片段标题并同步显示在片段卡片和编辑工作区',
      '- 普通影视项目添加剧集时新增集数和剧集名称填写窗口，并可在剧集编辑页或右上角“修改名称”中继续重命名',
      '- 抽卡素材库剧集文件夹按抽卡和导演自动建立成员子文件夹，支持本人上传和删除视频，禁止删除剧集文件夹',
      '- 剧集删除改为导演提交申请、管理员审批；审批通过后同步清理该集抽卡视频与成片索引',
      '- 成片数据库每个成片版本卡片显示“剪辑：上传人姓名”，同一剧集不同版本可分别显示不同剪辑人员',
      '- 抽卡素材库成员文件夹改为手动创建：每个剧集文件夹内提供“添加我的文件夹”按钮，自动识别当前抽卡/导演姓名，每人每集只能创建一次',
      '- 兼容升级前已自动建立的成员文件夹和已上传视频，旧文件夹继续显示并可正常上传、查看和删除视频',
      '- 逐帧审片修改意见改为只通知对应成片版本的上传剪辑师；其他项目成员仍可查看全部批注，但不会收到该修改提醒',
      '- 修复抽卡素材库读取时变量初始化顺序错误导致的全部项目无法访问问题，并验证 86 集、437 个视频项目恢复正常',
      '- 实拍+AI实拍片段新增分秒帧批注点：支持画面定位、时间轴标记、作者显示和点击跳帧；AI片段素材库同步显示最初制作要求与实拍批注',
      '- AI片段素材库支持点击历史修改版本切换播放；每个AI修改版本拥有独立分秒帧批注、批注人、视频上传人和点击跳帧',
      '- 恢复需要AI化部分剧集的实拍视频下载按钮并修正操作区定位，下载功能与分秒帧批注可同时正常使用',
      '- 关闭片段后保持第5集片段1等原位置；AI工作台锁定背景滚动；未上传修改片段时显示制作要求和实拍缩略图',
      '- 实拍片段和AI修改片段的分秒帧批注改为视频右侧布局；实拍最初修改要求叠加在实拍视频上显示',
      '- 修复AI片段工作台遮挡：恢复实拍修改要求到视频下方，扩大工作台并解除右侧批注面板高度裁切',
      ''
    ].join('\n'),
    'utf8'
  );

  return { installer, digest };
}

async function main() {
  console.log('准备 Windows 打包目录…');
  await prepareStage();
  console.log('生成 Windows NSIS 安装程序…');
  await buildInstaller();
  console.log('校验安装包…');
  const result = await verifyRelease();
  console.log(`完成：${result.installer}`);
  console.log(`SHA256：${result.digest}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
