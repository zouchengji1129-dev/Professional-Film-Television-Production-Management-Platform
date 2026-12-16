# 专业影视制作工作台

一个面向影视与短剧团队的开源、本地优先制作管理台。项目使用 Node.js
编写服务端，可运行在浏览器中，也提供 Electron 桌面壳。

> 这是源码公开版本。用户上传、制作数据和私有剧本不进入仓库。

## 功能

- 多项目总览与项目级数据隔离
- 剧集、剧本、人物、图片资产和固定提示词管理
- 项目排期、积分消耗和剪辑消耗记录
- Excel/JSON 导出、项目备份与局域网协作
- 账号、职业身份、项目成员和权限管理
- 影视 Skill、风格提示词、色调影调与热点选题工具
- Electron 桌面版与 Windows/macOS 构建脚本

## 技术栈

- Node.js 20+
- 原生 HTTP 服务与文件存储
- 原生 HTML/CSS/JavaScript 前端
- Electron + electron-builder
- 不依赖云数据库、SaaS 后台或外部登录服务

## 本地运行

```bash
npm install
ADMIN_PASSWORD='请替换为至少12位的强密码' npm start
```

然后打开 <http://127.0.0.1:4318>。

如果不设置 `ADMIN_PASSWORD`，首次创建内置管理员时会生成一次性随机密码，
仅写入权限为 `0600` 的 `data/initial-admin-password.json`，终端只显示文件路径。
首次登录后请删除该文件，或使用 `node scripts/reset-admin-password.js` 重置密码。

也可以复制环境变量模板：

```bash
cp .env.example .env
npm start
```

运行时数据默认写入 `data/`，该目录已被 `.gitignore` 排除。

## 局域网访问

默认只监听本机。需要让同一可信网络中的设备访问时：

```bash
BIND_HOST=0.0.0.0 PORT=4318 ADMIN_PASSWORD='强密码' npm start
```

不要在公网直接暴露开发服务器。上线前应增加 HTTPS、反向代理、防火墙、
备份策略和独立的密钥管理。

## 桌面版

```bash
npm install
npm run desktop
```

构建安装包：

```bash
npm run build:mac
npm run build:win
```

构建产物写入 `release/`，不会提交到源码仓库。

## 测试

```bash
npm run check
```

仓库中的部分端到端测试需要单独设置 `ADMIN_PASSWORD`、`SAMPLE_VIDEO`、
`BASE_URL`、`ZNEE_DRAW_VIDEO_EXTERNAL_DIR` 等环境变量。

## 目录结构

```text
desktop/   Electron 入口
lib/       鉴权、排期、导出等后端模块
public/    浏览器前端
scripts/   测试、构建与服务安装脚本
skills/    影视工作流模板
server.js  本地 HTTP 服务
```

## 数据与隐私

以下内容不会进入 Git：

- `data/`：用户、上传文件、项目状态、缓存与导出任务
- `content/`：私有剧本与项目创作内容
- `release/`、`mac-build/`、`windows-build/`：构建产物
- `node_modules/`：依赖目录

## 开源许可

代码以 [MIT License](LICENSE) 发布。第三方字体、图片或其他素材如带有单独
许可，应以其原始许可为准，并在分发前确认授权范围。

## 安全

请先阅读 [SECURITY.md](SECURITY.md)。公开部署前务必更换管理员密码并限制
网络监听范围。
