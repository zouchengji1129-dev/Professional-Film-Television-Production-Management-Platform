'use strict';

const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DEFAULT_PORT = 4318;
const APP_HOST = '0.0.0.0';
let activePort = DEFAULT_PORT;
let mainWindow = null;
let localServer = null;

app.setName('ZNee Studio');
app.setAppUserModelId('com.znee.studio');

function localAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((item) => item && item.family === 'IPv4' && !item.internal)
    .map((item) => item.address)
    .filter((address, index, list) => list.indexOf(address) === index);
}

function getDataDirectory() {
  if (!app.isPackaged) return path.join(__dirname, '..', 'data');
  return path.join(app.getPath('userData'), 'data');
}

function prepareDataDirectory() {
  const dataDir = getDataDirectory();
  fs.mkdirSync(dataDir, { recursive: true });

  if (app.isPackaged) {
    const seedDir = path.join(process.resourcesPath, 'data-seed');
    if (fs.existsSync(seedDir)) {
      for (const entry of fs.readdirSync(seedDir, { withFileTypes: true })) {
        const target = path.join(dataDir, entry.name);
        if (fs.existsSync(target)) continue;
        fs.cpSync(path.join(seedDir, entry.name), target, {
          recursive: true,
          force: false,
          errorOnExist: false
        });
      }
    }
  }

  return dataDir;
}

function configureRuntime(dataDir) {
  process.env.ZNEE_DATA_DIR = dataDir;
  process.env.ZNEE_PUBLIC_DIR = path.join(__dirname, '..', 'public');
  process.env.PORT = String(DEFAULT_PORT);
  process.env.BIND_HOST = APP_HOST;
}

function startupLogPath() {
  return path.join(app.getPath('userData'), 'startup-error.log');
}

function writeStartupLog(error, dataDir) {
  const logPath = startupLogPath();
  const text = [
    `[${new Date().toISOString()}] ZNee Studio 启动失败`,
    `message: ${error?.message || String(error)}`,
    `code: ${error?.code || ''}`,
    `platform: ${process.platform} ${process.arch}`,
    `appVersion: ${app.getVersion()}`,
    `packaged: ${app.isPackaged}`,
    `resourcesPath: ${process.resourcesPath}`,
    `dataDir: ${dataDir || ''}`,
    `port: ${DEFAULT_PORT}`,
    '',
    error?.stack || String(error),
    ''
  ].join('\n');

  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.appendFileSync(logPath, `${text}\n`, 'utf8');
  } catch (logError) {
    console.error('写入启动日志失败', logError);
  }

  console.error(text);
  return logPath;
}

function showFatalStartupError(error, dataDir) {
  const logPath = writeStartupLog(error, dataDir);
  const message = [
    String(error?.message || error || '未知错误'),
    '',
    `数据目录：${dataDir || getDataDirectory()}`,
    `日志文件：${logPath}`,
    '',
    '请点击“打开日志”查看详细信息，并把日志文件反馈给开发者。'
  ].join('\n');
  const choice = dialog.showMessageBoxSync({
    type: 'error',
    title: 'ZNee Studio 启动失败',
    message: '本地制作台没有成功启动',
    detail: message,
    buttons: ['打开日志', '退出'],
    defaultId: 0,
    cancelId: 1,
    noLink: true
  });
  if (choice === 0) shell.openPath(logPath);
  app.quit();
}

function showLanAddresses() {
  const addresses = localAddresses();
  const text = addresses.length
    ? addresses.map((address) => `http://${address}:${activePort}`).join('\n')
    : '当前没有检测到局域网 IPv4 地址。';
  dialog.showMessageBox({
    type: 'info',
    title: '局域网访问地址',
    message: '与这台电脑处于同一局域网的设备可访问：',
    detail: `${text}\n\n注意：当前应用需要保持运行。`
  });
}

function buildMenu() {
  const template = [
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    {
      label: '文件',
      submenu: [
        { label: '在浏览器打开', click: () => shell.openExternal(`http://127.0.0.1:${activePort}`) },
        { label: '局域网访问地址', click: showLanAddresses },
        { type: 'separator' },
        { role: 'quit', label: '退出' }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        { label: '查看局域网地址', click: showLanAddresses },
        { label: '打开项目数据目录', click: () => shell.openPath(app.getPath('userData')) },
        { label: '打开启动日志', click: () => shell.openPath(startupLogPath()) }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function isExternalUrl(url) {
  try {
    const parsed = new URL(url);
    return !['127.0.0.1', 'localhost'].includes(parsed.hostname);
  } catch {
    return false;
  }
}

function isAddressInUse(error) {
  return error?.code === 'EADDRINUSE' || error?.code === 'EACCES';
}

async function startLocalServer(dataDir) {
  // 必须在加载 server.js 之前设置环境变量。打包后的 app.asar 是只读文件，
  // 后端模块会在加载时锁定数据目录，设置晚了就会尝试写入 app.asar/data。
  configureRuntime(dataDir);
  const { startServer } = require('../server');

  let server;
  try {
    server = await startServer({ port: DEFAULT_PORT, host: APP_HOST });
  } catch (error) {
    if (!isAddressInUse(error)) throw error;
    server = await startServer({ port: 0, host: APP_HOST });
  }

  const address = server.address();
  if (address && typeof address === 'object' && address.port) {
    activePort = address.port;
  }
  return server;
}

async function createWindow() {
  const dataDir = prepareDataDirectory();

  try {
    if (!localServer) localServer = await startLocalServer(dataDir);

    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
      return;
    }

    mainWindow = new BrowserWindow({
      width: 1440,
      height: 960,
      minWidth: 960,
      minHeight: 680,
      title: '影视专业制作管理',
      backgroundColor: '#f2efe6',
      autoHideMenuBar: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        devTools: !app.isPackaged,
        webSecurity: true
      }
    });

    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (isExternalUrl(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    mainWindow.webContents.on('will-navigate', (event, url) => {
      if (isExternalUrl(url)) {
        event.preventDefault();
        shell.openExternal(url);
      }
    });
    mainWindow.webContents.on('devtools-opened', () => {
      if (app.isPackaged) mainWindow.webContents.closeDevTools();
    });
    mainWindow.webContents.on('render-process-gone', (_event, details) => {
      const error = new Error(`渲染进程退出：${details.reason} (${details.exitCode})`);
      writeStartupLog(error, dataDir);
    });

    await mainWindow.loadURL(`http://127.0.0.1:${activePort}/login`);
    mainWindow.on('closed', () => { mainWindow = null; });
  } catch (error) {
    showFatalStartupError(error, dataDir);
  }
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady()
    .then(async () => {
      buildMenu();
      await createWindow();
      app.on('activate', async () => {
        if (BrowserWindow.getAllWindows().length === 0) await createWindow();
      });
    })
    .catch((error) => {
      showFatalStartupError(error, getDataDirectory());
    });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('before-quit', () => {
    if (localServer) {
      const server = localServer;
      localServer = null;
      server.close();
    }
  });
}

process.on('unhandledRejection', (error) => {
  writeStartupLog(error, getDataDirectory());
});
