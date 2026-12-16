'use strict';

const ICONS = {
  layers: '<svg viewBox="0 0 24 24"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  film: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4"/></svg>',
  users: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2M8 17h2M14 17h2"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>',
  prompt: '<svg viewBox="0 0 24 24"><path d="M4 5h16v12H9l-5 4V5Z"/><path d="M8 10h8M8 13h5M18 3l.7 1.8L21 5.5l-2.3.7L18 8l-.7-1.8L15 5.5l2.3-.7Z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 6h8M8 10h6"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><path d="M12 22a10 10 0 1 1 10-10c0 2.2-1.8 4-4 4h-2.2a2 2 0 0 0-1.5 3.3l.2.2A2.5 2.5 0 0 1 12 22Z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="9.5" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/><circle cx="17" cy="11.2" r="1"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 22c4 0 7-2.8 7-6.7 0-3.2-1.8-5.8-4-8.3-.8-.9-1.7-2-2.2-3.5-2.8 2-4.4 4.3-4.4 7 0 1.6.7 3 1.8 3.9-.2-1.5.3-2.8 1.5-4 .1 2.5 1.2 4.2 2.9 5.3.5.3.8.8.8 1.4 0 1.1-.9 2-2 2-1.5 0-2.4-1-2.6-2.5-.9 1.1-1.4 2.4-1.4 3.8C8.4 20.8 10 22 12 22Z"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/></svg>',
  smartphone: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></svg>',
  tablet: '<svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M11 18h2"/></svg>',
  monitor: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
  crosshair: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
  userPlus: '<svg viewBox="0 0 24 24"><path d="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M16 11h6"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/></svg>'
};

const NAV_META = {
  projects: { title: '项目总览', icon: 'layers' },
  'global-data': { title: '全局数据看板', icon: 'grid' },
  'technology-projects': { title: '技术项目', icon: 'monitor' },
  'operations-projects': { title: '运营项目组', icon: 'grid' },
  'prompt-library': { title: '风格提示词库', icon: 'prompt' },
  'skill-library': { title: '影视 Skill 库', icon: 'book' },
  'color-library': { title: '影视色调影调', icon: 'palette' },
  'hot-topics': { title: '热点选题', icon: 'flame' },
  invitations: { title: '协作邀请', icon: 'mail' },
  'user-management': { title: '用户管理', icon: 'shield' },
  dashboard: { title: '项目工作台', icon: 'grid' },
  episodes: { title: '剧集内容', icon: 'film' },
  'chat-fast': { title: '聊天恐怖快制', icon: 'chat' },
  'draw-assets': { title: '抽卡素材库', icon: 'spark' },
  'final-films': { title: '成片数据库', icon: 'film' },
  'project-schedule': { title: '项目排期', icon: 'calendar' },
  'project-team': { title: '项目团队', icon: 'users' },
  'project-data': { title: '项目数据看板', icon: 'grid' },
  characters: { title: '人物档案', icon: 'users' },
  assets: { title: '图片资产库', icon: 'image' },
  'project-prompts': { title: '项目固定提示词', icon: 'prompt' },
  world: { title: '世界设定', icon: 'globe' },
  'tech-dashboard': { title: '技术总览', icon: 'monitor' },
  'tech-services': { title: '模型与服务', icon: 'spark' },
  'tech-pipelines': { title: '生产流水线', icon: 'layers' },
  'tech-operations': { title: '任务与算力', icon: 'grid' },
  'tech-security': { title: '安全与合规', icon: 'shield' },
  'tech-delivery': { title: '交付与验收', icon: 'check' },
  'ops-dashboard': { title: '运营总览', icon: 'grid' },
  'ops-management': { title: '项目经营与排期', icon: 'calendar' },
  'ops-content': { title: '内容运营与发布', icon: 'calendar' },
  'ops-growth': { title: '用户与社群运营', icon: 'users' },
  'ops-data': { title: '数据与增长复盘', icon: 'flame' },
  'ops-delivery': { title: '交付与协作', icon: 'check' }
};

const PROJECT_VIEWS = new Set([
  'dashboard', 'episodes', 'chat-fast', 'draw-assets', 'storyboard', 'feedback-table', 'final-films', 'project-schedule', 'project-team', 'project-data', 'characters', 'assets', 'project-prompts', 'world',
  'tech-dashboard', 'tech-services', 'tech-pipelines', 'tech-operations', 'tech-security', 'tech-delivery',
  'ops-dashboard', 'ops-management', 'ops-content', 'ops-growth', 'ops-data', 'ops-delivery'
]);

const ASSET_CATEGORIES = ['人物', '场景', '道具', '服装造型', '表情动作', '氛围参考', '封面物料', '参考', '其他'];
const ASSET_CATEGORY_META = {
  人物: { icon: 'users', description: '角色设定、定妆、造型参考' },
  场景: { icon: 'image', description: '环境、空间、陈设与天气' },
  道具: { icon: 'spark', description: '剧情关键物、手持道具与陈设细节' },
  服装造型: { icon: 'layers', description: '服装、发型、妆造和配饰' },
  表情动作: { icon: 'users', description: '表情、手势、姿态和表演参考' },
  氛围参考: { icon: 'palette', description: '色调、影调、光线和整体气氛' },
  封面物料: { icon: 'film', description: '封面、海报、标题与发布物料' },
  参考: { icon: 'book', description: '通用视觉参考与灵感图' },
  其他: { icon: 'folder', description: '尚未归类的资产' }
};

const SCHEDULE_STAGES = [
  { key: '', label: '未排期', short: '未排期', color: '#f5f2e9', text: '#6f7a78' },
  { key: 'kickoff', label: '立项', short: '立项', color: '#e4e9ec', text: '#44545a' },
  { key: 'script', label: '创意脚本', short: '创意脚本', color: '#f6c2c7', text: '#80323b' },
  { key: 'board', label: '分镜脚本', short: '分镜', color: '#f2a35c', text: '#6c360e' },
  { key: 'production', label: '美术 / 场景 / 资产', short: '美术资产', color: '#c9eef5', text: '#1e5c67' },
  { key: 'ppm', label: 'PPM / 客户确认', short: 'PPM', color: '#b9e7f3', text: '#175d6c' },
  { key: 'review', label: '会议 / 审片 / 测试', short: '会议审片', color: '#d9e5f3', text: '#345475' },
  { key: 'gacha', label: '抽卡 / 生成测试', short: '抽卡', color: '#f0c8ed', text: '#713765' },
  { key: 'shoot', label: '拍摄日', short: '拍摄', color: '#fff05b', text: '#5e5100' },
  { key: 'post', label: '剪辑 / 后期', short: '后期', color: '#ebe8e1', text: '#565046' },
  { key: 'vfx', label: 'CG / 合成 / 动画', short: 'CG动画', color: '#ccecdd', text: '#245b45' },
  { key: 'sound', label: '声音设计', short: '声音', color: '#e2d5f7', text: '#54387d' },
  { key: 'color', label: '调色', short: '调色', color: '#f7c9a9', text: '#75401e' },
  { key: 'mix', label: '混音', short: '混音', color: '#f79a91', text: '#73251f' },
  { key: 'delivery', label: '交片 / 发布', short: '交片', color: '#ffe17a', text: '#624d00' },
  { key: 'buffer', label: '预留 / 值守', short: '预留', color: '#eee9df', text: '#6a6255' }
];
const TECH_SCHEDULE_STAGES = [
  { key: '', label: '未排期', short: '未排期', color: '#f5f2e9', text: '#6f7a78' },
  { key: 'tech-brief', label: '需求评审 / 交付定义', short: '需求', color: '#dce9ef', text: '#315664' },
  { key: 'tech-stack', label: '模型与方案选型', short: '选型', color: '#d9e7df', text: '#315d48' },
  { key: 'tech-prototype', label: 'ComfyUI / 工作流原型', short: '原型', color: '#e7ddf5', text: '#584076' },
  { key: 'tech-model', label: '模型推理服务封装', short: '推理服务', color: '#cdebf0', text: '#205864' },
  { key: 'tech-queue', label: '任务队列与调度网关', short: '队列', color: '#e6e3d8', text: '#665a3a' },
  { key: 'tech-console', label: '工作台 / 客户后台', short: '工作台', color: '#dbe5f5', text: '#345478' },
  { key: 'tech-quality', label: '一致性与质量调优', short: '质量', color: '#f4d9c4', text: '#7a4929' },
  { key: 'tech-load', label: '压测 / 显存与并发', short: '压测', color: '#f1dfb2', text: '#6a5319' },
  { key: 'tech-monitor', label: '监控告警 / 日志存储', short: '监控', color: '#d9eee4', text: '#2f604d' },
  { key: 'tech-security', label: '内容安全与版权合规', short: '合规', color: '#f2d5d8', text: '#783842' },
  { key: 'tech-private', label: '私有化部署 / UAT', short: '私有化', color: '#e1dfdf', text: '#555151' },
  { key: 'tech-release', label: '上线与版本回滚', short: '上线', color: '#ffe17a', text: '#624d00' },
  { key: 'tech-iterate', label: '迭代与成本优化', short: '迭代', color: '#e9e5dc', text: '#5c5549' }
];
const OPS_SCHEDULE_STAGES = [
  { key: '', label: '未排期', short: '未排期', color: '#f5f2e9', text: '#6f7a78' },
  { key: 'ops-topic', label: '选题 / 需求提出', short: '选题', color: '#f3d8c9', text: '#70402b' },
  { key: 'ops-keyword', label: '关键词 / 受众确认', short: '受众', color: '#dce8f0', text: '#35586c' },
  { key: 'ops-draft', label: '内容初稿 / 素材制作', short: '初稿', color: '#d9e9dc', text: '#315a3d' },
  { key: 'ops-review', label: '审核 / 品牌与事实校验', short: '审核', color: '#eadff2', text: '#59406b' },
  { key: 'ops-schedule', label: '渠道排期 / 发布窗口', short: '排期', color: '#dcebf0', text: '#2c5b67' },
  { key: 'ops-publish', label: '发布执行 / 评论区维护', short: '发布', color: '#ffe17a', text: '#624d00' },
  { key: 'ops-observe', label: '7 天数据观察', short: '7天观察', color: '#f2dfb8', text: '#69521f' },
  { key: 'ops-growth', label: '用户增长 / 社群运营', short: '增长', color: '#f1d3d9', text: '#773947' },
  { key: 'ops-campaign', label: '活动 / 投放执行', short: '活动', color: '#f7c9a9', text: '#75401e' },
  { key: 'ops-convert', label: '转化 / 私域承接', short: '转化', color: '#d8dded', text: '#3f4f79' },
  { key: 'ops-data', label: '数据口径与看板校准', short: '数据', color: '#d7e7ef', text: '#315568' },
  { key: 'ops-retro', label: '30 天复盘', short: '30天复盘', color: '#e8e5dc', text: '#5c564c' },
  { key: 'ops-iterate', label: '内容迭代 / 更新合并', short: '迭代', color: '#e2ecd9', text: '#455d31' }
];
const SCHEDULE_STAGE_MAP = Object.fromEntries([...SCHEDULE_STAGES, ...TECH_SCHEDULE_STAGES, ...OPS_SCHEDULE_STAGES].map((stage) => [stage.key, stage]));
const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const STANDARD_SCHEDULE_PLAN = [
  ['kickoff', '立项 Job Confirmed', '确认项目启动'],
  ['script', '创意脚本确认 Creation Confirmed', '完成第一集创意稿'],
  ['board', '分镜脚本制作 Director Shooting Board', '分镜初稿'],
  ['board', '分镜脚本制作 Director Shooting Board', '关键镜头拆解'],
  ['production', '角色 / 场景资产 Asset Lock', '人物与场景定稿'],
  ['board', '分镜脚本确认 Board Confirmed', '导演确认'],
  ['buffer', '预留 Buffer', ''],
  ['gacha', '画面抽卡与一致性测试 Gacha Test', '人物 / 场景 / 画布测试'],
  ['ppm', 'PPM', '制作会议'],
  ['ppm', 'PPM 修改 PPM Modify', ''],
  ['production', '美术 / 道具 / 服装 Art & Props', ''],
  ['production', '定位 Location Recce', '场景确认'],
  ['shoot', '拍摄日 Shooting Day', '主场景拍摄'],
  ['buffer', '值守 / 备份 Offline', '素材备份'],
  ['post', '初剪 First Cut', ''],
  ['vfx', '特效 / 合成 VFX', ''],
  ['vfx', 'CG / 动画 CG Animation', ''],
  ['sound', '声音设计 Sound Design', ''],
  ['color', '调色 Color', ''],
  ['mix', '混音 Mix', ''],
  ['review', '审片 Review', '内部审片'],
  ['post', '修改 Revision', ''],
  ['post', '字幕 / 包装 Subtitles', ''],
  ['production', '封面 / 发布物料 Release Assets', ''],
  ['review', '终审 Final Review', ''],
  ['delivery', '交片 Master Release', ''],
  ['buffer', '预留修改 Reserve', ''],
  ['delivery', '发布准备 Release Prep', '']
];
const TECH_SCHEDULE_PLAN = [
  ['tech-brief', '需求评审：内部工具 / 客户定制 / SaaS 私有化', '确认交付物、并发量、数据与验收边界'],
  ['tech-brief', '算力与合规预评估', '明确 GPU、存储、网络和内容安全要求'],
  ['tech-stack', '模型与工具选型', '开源模型 vs 第三方 API，确定成本与能力边界'],
  ['tech-stack', 'LoRA / 微调可行性确认', '客户人物、商品、品牌风格与数据集条件'],
  ['tech-prototype', 'ComfyUI / 人工工作流跑通', '先验证画面、数字人、音频和后处理链路'],
  ['tech-prototype', '工作流节点与接口拆分', '识别可代码化、可复用和人工复核节点'],
  ['tech-model', '推理服务封装与模型路由', '文生图、视频、TTS、ASR、数字人、后处理'],

  ['tech-queue', '异步任务队列与优先级', 'Redis / Celery / RabbitMQ，失败重试与断点续跑'],
  ['tech-model', '模型版本与回滚策略', '版本台账、A/B 切换、灰度与降级'],
  ['tech-console', '工作台 / 客户后台原型', '上传、提示词、参数、队列进度、预览和下载'],
  ['tech-quality', '一致性与质量调优', 'ControlNet、参考图、固定种子、LoRA、后处理修复'],
  ['tech-quality', '音视频链路校准', '字幕轴、唇形、帧率、码率、转码和合成'],
  ['tech-load', '并发压测与显存上限', '队列积压、超时、OOM 和自动扩缩容测试'],
  ['tech-monitor', '日志、监控与告警', 'GPU 显存、推理耗时、失败率、文件完整性'],

  ['tech-security', '内容安全审核接入', '违规图文视频拦截与人工复核流程'],
  ['tech-security', '版权与数据合规检查', '模型许可、训练数据、LoRA 素材、数字人授权'],
  ['tech-private', '私有化部署 / 白标与权限', 'CUDA、驱动、离线运行、账号隔离和客户环境验收'],
  ['tech-private', 'UAT 与验收样例', '品牌模板、批量任务、输出质量和异常恢复'],
  ['tech-release', '生产上线与发布说明', '监控看板、值班、版本回滚和故障预案'],
  ['tech-release', '客户 / 内部培训', '操作手册、API 文档、常见问题与维护边界'],
  ['tech-iterate', '容量与成本优化', '量化、缓存、冷热模型、闲时调度和账单复盘']
];
const OPS_SCHEDULE_PLAN = [
  ['ops-topic', '建立选题池与业务目标', '来源、受众、搜索意图、优先级和商业价值'],
  ['ops-topic', '确认产能上限', '按人日、素材和渠道产能约束本周内容数量'],
  ['ops-keyword', '关键词 / 用户需求确认', '站内检索、零结果、搜索词与竞品缺口'],
  ['ops-draft', '内容生产与素材准备', '图文 / 视频 / 直播物料和品牌规范'],
  ['ops-review', '品牌、事实与合规审核', '标题、事实、版权、敏感词与行动号召'],
  ['ops-schedule', '渠道与发布窗口排期', '账号矩阵、发布时间、版本和配图'],
  ['ops-publish', '发布执行', '发布状态、链接、首小时评论维护'],

  ['ops-observe', '7 天观察', '曝光、点击、转化、互动和排名变化'],
  ['ops-growth', '用户与社群运营', '新增、留存、活跃、反馈和口碑'],
  ['ops-campaign', '活动 / 投放执行', '目标、预算、素材、渠道和负责人'],
  ['ops-convert', '私域与转化承接', '表单、咨询、成交和后续跟进'],
  ['ops-observe', '异常与阻塞记录', '内容质量、分发问题和执行错误'],
  ['ops-retro', '30 天复盘', '自然流量、剩余流量、单位生产时间有效行为'],
  ['ops-iterate', '更新 / 合并 / 淘汰决策', '二次分发、内容更新和下月策略'],

  ['ops-topic', '下月选题与产能校准', '结合复盘结果调整内容结构和资源'],
  ['ops-data', '数据口径与看板校准', '指标定义、异常备注和归因边界']
];

const PROFESSIONAL_ROLE_OPTIONS = [
  { key: 'producer', label: '制片', description: '可管理项目团队，并导出排期与消耗 Excel' },
  { key: 'technology', label: '技术组', description: '进入技术项目门户，负责工具链、自动化与质量保障' },
  { key: 'operations', label: '运营组', description: '进入运营项目门户，负责内容、用户与数据运营' },
  { key: 'management', label: '管理组', description: '总览全部项目组，负责经营与跨组协同' },
  { key: 'director', label: '导演', description: '可邀请协作人、管理团队权限、协同编辑内容' },
  { key: 'editor', label: '剪辑', description: '协同编辑剧集、资产、剪辑消耗与排期' },
  { key: 'gacha', label: '抽卡', description: '协同编辑视频提示词、抽卡与生成测试' },
  { key: 'art', label: '美术', description: '协同编辑场景、角色、道具与视觉风格' },
  { key: 'shoot', label: '拍摄', description: '协同编辑拍摄计划、现场节点与排期' },
  { key: 'screenwriter', label: '编剧', description: '协同编辑剧本、剧集与创作内容' }
];
const PROFESSIONAL_ROLE_MAP = Object.fromEntries(PROFESSIONAL_ROLE_OPTIONS.map((role) => [role.key, role]));
const PROJECT_ROLE_OPTIONS = PROFESSIONAL_ROLE_OPTIONS;
const PROJECT_ROLE_MAP = PROFESSIONAL_ROLE_MAP;
const PROFESSIONAL_ROLE_PROJECT_GROUP = {
  technology: 'technology',
  operations: 'operations'
};
const PROJECT_GROUP_OPTIONS = [
  { key: 'production', label: '影视制作', description: '剧集、短剧与宣传片制作项目' },
  { key: 'technology', label: '技术组', description: '技术研发、自动化与平台项目' },
  { key: 'operations', label: '运营组', description: '内容运营、用户增长与数据项目' }
];
const PROJECT_GROUP_MAP = Object.fromEntries(PROJECT_GROUP_OPTIONS.map((group) => [group.key, group]));
const GROUP_PORTALS = {
  technology: {
    view: 'technology-projects',
    group: 'technology',
    eyebrow: 'TECHNOLOGY PROJECT OFFICE',
    title: '技术项目',
    summary: '技术组负责平台能力、自动化工具链、AI 接入、数据安全与交付质量，为制作和运营项目提供稳定的技术底座。',
    workstreams: [
      { icon: 'monitor', title: '平台与工具链', description: '本地部署、CI/CD、脚本自动化、开发环境与运维支持。', view: 'tech-services' },
      { icon: 'spark', title: 'AI 与生成能力', description: '模型接入、提示词管线、素材一致性、生成工作流与效率工具。', view: 'tech-pipelines' },
      { icon: 'shield', title: '数据与权限安全', description: '账号权限、备份恢复、日志审计、数据隔离与安全策略。', view: 'tech-security' },
      { icon: 'check', title: '质量与稳定性', description: '端到端测试、性能优化、故障处理、版本发布与技术文档。', view: 'tech-operations' }
    ]
  },
  operations: {
    view: 'operations-projects',
    group: 'operations',
    eyebrow: 'OPERATIONS PROJECT OFFICE',
    title: '运营项目组',
    summary: '运营组负责项目经营、内容排期、用户增长、活动策划与数据复盘，让内容从制作交付延伸为持续运营。',
    workstreams: [
      { icon: 'calendar', title: '项目经营与排期', description: '里程碑、资源协调、交付节奏与跨组项目管理。', view: 'ops-management' },
      { icon: 'film', title: '内容运营与发布', description: '选题策划、发布计划、物料协同、账号矩阵与内容节奏。', view: 'ops-content' },
      { icon: 'users', title: '用户与社群运营', description: '用户反馈、社群维护、协作沟通与口碑管理。', view: 'ops-growth' },
      { icon: 'flame', title: '数据与增长复盘', description: '热点洞察、数据监控、投放复盘与增长实验。', view: 'ops-data' }
    ]
  }
};
const TECH_SERVICE_CATALOG = [
  { category: '图像生成', items: ['文生图', '图生图', '人物 LoRA', '商品 / 品牌风格微调', '超分辨率', '抠图 / 换背景'] },
  { category: '视频生成', items: ['文生视频', '图生视频', '首尾帧控制', '插帧 / 补帧', '去闪烁 / 一致性修复', '转码与成片导出'] },
  { category: '数字人与音频', items: ['数字人口播', '唇形驱动', 'TTS 配音', 'ASR 字幕', '字幕轴校准', '降噪 / 音色克隆'] },
  { category: '内容与审核', items: ['内容安全审核', '版权素材登记', '水印 / 底稿留存', '数字人授权', '输出条款核对', '人工复核台'] }
];
const TECH_PIPELINE_STEPS = [
  ['01', '需求与文案', '明确交付物、受众、画幅、时长、渠道和验收样例'],
  ['02', '脚本 / 字幕', '文案整理、分镜提示词、字幕与多语言版本'],
  ['03', 'TTS / 配音', '音色、语速、情绪、字幕轴与口型对齐'],
  ['04', '分镜图 / 参考图', '人物、商品、场景、品牌风格和一致性约束'],
  ['05', 'AI 视频生成', '模型路由、参数模板、固定种子和批量任务'],
  ['06', '修复与后处理', '插帧、去闪烁、超分、调色、合成和转码'],
  ['07', '审核与导出', '内容安全、版权记录、版本、水印和成片交付']
];
const TECH_OPERATION_METRICS = [
  { label: '任务队列', value: '排队 / 运行 / 失败 / 重试', description: '慢任务不得同步等待；记录优先级、超时与断点续跑。' },
  { label: 'GPU 监控', value: '显存 / 利用率 / 温度 / 成本', description: '对 OOM、积压、降速和异常退出建立告警。' },
  { label: '文件链路', value: '上传 → 推理 → 后处理 → 存储', description: '每一步都要有状态、校验和失败补偿。' },
  { label: '模型版本', value: '版本 / A/B / 回滚 / 降级', description: '模型输出、第三方 API 与工作流版本必须可追溯。' }
];
const TECH_RISK_ITEMS = [
  ['算力与性能', '显存爆炸、推理慢、队列积压、成本失控', '任务队列、量化、冷热模型、并发上限与闲时调度'],
  ['生成一致性', '人物变形、画面闪烁、镜头不连续、风格漂移', 'ControlNet、参考图、固定种子、LoRA、后处理修复'],
  ['音视频链路', '唇形不准、字幕轴错误、编码不兼容、长视频割裂', 'FFmpeg 校准、统一编码、分片合成、音画同步质检'],
  ['工程稳定性', '模型进程崩溃、任务卡死、文件丢失、状态不可感知', '自动重试、断点续跑、心跳、对象存储和完整性校验'],
  ['合规与版权', '训练素材、LoRA、数字人授权、生成内容审核', '来源台账、授权文件、内容安全审核和人工复核'],
  ['私有化交付', 'CUDA 驱动差异、离线运行、白标、权限与带宽', '环境矩阵、安装包、验收脚本、客户 UAT 与运维文档']
];
const OPS_CONTENT_STAGES = [
  { title: '选题池', description: '来源、目标人群、搜索意图、优先级和业务价值。' },
  { title: '产能确认', description: '按人日、素材、渠道窗口限制本周可交付内容量。' },
  { title: '生产与审核', description: '内容初稿、品牌规范、事实校验、版权与敏感词检查。' },
  { title: '渠道排期', description: '账号矩阵、发布时间、素材版本、标题与行动号召。' },
  { title: '7 天观察', description: '曝光、点击、互动、转化、排名与分发异常。' },
  { title: '30 天复盘', description: '自然流量、剩余流量、单位生产时间有效行为和更新决策。' }
];
const OPS_METRICS = [
  ['生产', '计划发布数 / 实际发布数', '产能与执行率'],
  ['质量', '点击率 / 互动率 / 完播或阅读深度', '内容质量与分发效率'],
  ['增长', '新增关注 / 留存 / 社群活跃', '用户资产是否增长'],
  ['转化', '有效咨询 / 表单 / 成交', '商业价值而非只看访问量'],
  ['效率', '单篇实际工时 / 阻塞环节', '单位生产时间产出'],
  ['生命周期', '7 天与 30 天剩余流量', '是否值得更新、合并或淘汰']
];
const OPS_RISK_ITEMS = [
  ['选题与业务脱节', '只追求曝光，无法带来咨询、线索或品牌价值', '选题阶段记录目标人群和业务动作'],
  ['产能失真', '计划排满但素材、审核或渠道窗口不足', '按人日和阻塞原因控制周产能'],
  ['只看计划完成率', '完成发布但内容没有有效行为', '同时看质量、转化、剩余流量和单位工时'],
  ['渠道与口径混乱', '同一内容多渠道发布后无法归因', '渠道、版本、发布时间和指标口径统一'],
  ['重复生产', '相似主题互相抢流量，旧内容无人维护', '按主题聚类，执行更新 / 合并 / 淘汰']
];
const SECTION_EDITOR_META = {
  'tech-dashboard': { title: '技术总览说明', focus: ['项目目标与交付物', '内部工具 / 客户定制 / SaaS 类型', '当前阶段与关键风险'] },
  'tech-services': { title: '模型与服务说明', focus: ['模型服务与版本', '推理网关与权限', 'LoRA / 数据集 / 许可'] },
  'tech-pipelines': { title: '生产流水线说明', focus: ['文案到成片链路', '内部工作台与批量任务', '失败重试与人工复核'] },
  'tech-operations': { title: '任务与算力说明', focus: ['任务队列与优先级', 'GPU / 显存 / 成本和告警', '文件链路与断点续跑'] },
  'tech-security': { title: '安全与合规说明', focus: ['训练素材与模型许可', '数字人和声音授权', '内容安全与输出条款'] },
  'tech-delivery': { title: '交付与验收说明', focus: ['工作流模板与部署包', '客户环境与 UAT', '监控、培训与运维边界'] },
  'ops-dashboard': { title: '运营总览说明', focus: ['业务目标与目标人群', '账号矩阵与渠道', '本周核心指标与阻塞'] },
  'ops-management': { title: '项目经营与排期说明', focus: ['里程碑与责任人', '资源协调与预算', '交付节奏与跨组依赖'] },
  'ops-content': { title: '内容运营与发布说明', focus: ['选题来源与优先级', '物料协同与审核', '渠道矩阵与发布窗口'] },
  'ops-growth': { title: '用户与社群运营说明', focus: ['用户反馈与社群分层', '活动与口碑管理', '私域承接与协作沟通'] },
  'ops-data': { title: '数据与增长复盘说明', focus: ['指标口径与看板', '7 天与 30 天复盘', '投放复盘与增长实验'] },
  'ops-delivery': { title: '交付与协作说明', focus: ['客户与项目目标', '内容版本与发布链接', '交付验收与复盘计划'] }
};
const PROJECT_PROGRESS_OPTIONS = [
  { value: '剧本编写中', short: 'script', color: '#f1c5c9' },
  { value: '资产制作中', short: 'asset', color: '#bfe6ef' },
  { value: '抽卡制作中', short: 'gacha', color: '#eac9e9' },
  { value: '剪辑制作中', short: 'edit', color: '#d8e7da' },
  { value: '修改制作中', short: 'revise', color: '#f0d4ad' },
  { value: '已交付', short: 'delivered', color: '#c8d7ca' }
];
const PROJECT_PROGRESS_MAP = Object.fromEntries(PROJECT_PROGRESS_OPTIONS.map((item) => [item.value, item]));

const GENERATIVE_PLATFORM_GROUPS = [
  {
    label: '视频 / 影视生成',
    platforms: ['西漫云创', 'LibTV', 'TapNow', '即梦 AI', '可灵 AI', 'Vidu', '海螺 AI', 'Runway', 'Pika', 'Luma Dream Machine', 'Sora', 'Google Veo / Flow']
  },
  {
    label: '图像 / 视觉生成',
    platforms: ['Midjourney', 'LiblibAI', '通义万相', '智谱清影', '文心一格', '堆友', '无界 AI', '触站 AI', 'Leonardo AI', 'Ideogram', 'Adobe Firefly']
  },
  {
    label: '音频 / 音乐生成',
    platforms: ['Suno', 'Udio', '网易天音', '海绵音乐']
  },
  {
    label: '本地 / 开源',
    platforms: ['ComfyUI', 'Stable Diffusion WebUI', 'Flux 本地']
  }
];
const GENERATIVE_PLATFORMS = [...new Set(GENERATIVE_PLATFORM_GROUPS.flatMap((group) => group.platforms))];

const appState = {
  workspace: null,
  projects: [],
  project: null,
  view: 'projects',
  episodeId: null,
  assetCategory: 'all',
  characterQuery: '',
  promptLibrary: null,
  promptCategory: 'all',
  skillLibrary: null,
  skillCategory: 'all',
  colorLibrary: null,
  colorCategory: 'all',
  colorTemperature: 'all',
  hotTopics: null,
  hotSources: [],
  hotMeta: null,
  hotPlatform: 'all',
  hotCategory: 'all',
  hotTimer: null,
  user: null,
  users: null,
  invitationCount: 0,
  invitations: null,
  invitationPollTimer: null,
  notifications: [],
  notificationCount: 0,
  notificationPollTimer: null,
  notificationInitialized: false,
  teamData: null,
  teamProjectId: null,
  teamSearchResults: [],
  drawLibrary: null,
  liveAiLibrary: null,
  liveAiLoading: false,
  liveAiSelectedSegmentId: '',
  liveAiCollapsedEpisodes: new Set(),
  liveAiSourcePinMode: false,
  liveAiSourcePin: null,
  liveAiSourceFocusId: '',
  liveAiSelectedRevisionId: '',
  liveAiRevisionPinMode: false,
  liveAiRevisionPin: null,
  liveAiRevisionFocusId: '',
  liveAiFeedback: null,
  feedbackActiveTableId: '',
  feedbackSelectedRowId: '',
  drawLoading: false,
  drawPolling: false,
  drawPollTimer: null,
  finalFilmLibrary: null,
  finalFilmLoading: false,
  finalFilmPolling: false,
  finalFilmPollTimer: null,
  finalReview: null,
  finalReviewVideoId: '',
  finalReviewFocusCommentId: '',
  finalReviewEditingCommentId: '',
  finalReviewFilter: 'open',
  finalReviewSort: 'timecode',
  finalReviewSearch: '',
  finalReviewPinMode: false,
  finalReviewPin: null,
  finalReviewCurrentTime: 0,
  finalReviewReplyOpen: '',
  finalReviewReturn: null,
  finalCollapsedTypes: new Set(),
  globalAnalytics: null,
  projectAnalytics: null,
  analyticsLoading: false,
  analyticsError: '',
  analyticsLoadedScope: '',
  analyticsTimer: null,
  scheduleDraft: null,
  scheduleProjectId: null,
  scheduleSaveTimer: null,
  scheduleSaveStatus: 'saved',
  scheduleSavedAt: null,
  chatDraft: null,
  chatProjectId: null,
  chatEpisodeId: null,
  chatEditingId: null,
  chatSaveStatus: 'saved',
  chatMetaSaveTimer: null,
  phoneScreen: 'lock',
  phonePreviewFocus: false,
  phoneThreadName: '',
  phoneChatCount: null,
  phonePlaybackTimers: [],
  phoneRecording: false,
  phoneTransition: 'none',
  phoneTransitionTimer: null,
  phoneTransitionOrigin: '50% 70%',
  phonePlaybackToken: 0,
  phoneChatInfoOpen: false,
  phoneBannerTimer: null
};

try {
  appState.finalCollapsedTypes = new Set(JSON.parse(localStorage.getItem('znee:final-collapsed-types') || '[]'));
} catch {}

const viewRoot = document.getElementById('view-root');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');
const breadcrumbs = document.getElementById('breadcrumbs');
const projectNavGroup = document.getElementById('project-nav-group');
const navProjectName = document.getElementById('nav-project-name');
const topNewProject = document.getElementById('top-new-project');
const topNewEpisode = document.getElementById('top-new-episode');
const topNotifications = document.getElementById('top-notifications');

function icon(name) {
  return ICONS[name] || ICONS.spark;
}

function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((node) => {
    const name = node.getAttribute('data-icon');
    node.innerHTML = icon(name);
  });
}

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function safeColor(value) {
  return /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#e6aa57';
}

function formatDate(value, short = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('zh-CN', short
    ? { month: '2-digit', day: '2-digit' }
    : { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function formatTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(date);
}

function formatNumber(value) {
  return String(Number(value) || 0).padStart(2, '0');
}

function truncate(value, length = 64) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

function imageOrPlaceholder(url) {
  return url || '/seed/placeholder.svg';
}

function projectProgress(project) {
  if (!project?.episodes?.length) return 0;
  return Math.round(project.episodes.reduce((sum, episode) => sum + Number(episode.progress || 0), 0) / project.episodes.length);
}

function aspectLabel(format = '') {
  if (/16\s*:\s*9|横屏/i.test(format)) return '16:9';
  if (/9\s*:\s*16|竖屏/i.test(format)) return '9:16';
  if (/4\s*:\s*3/.test(format)) return '4:3';
  if (/1\s*:\s*1/.test(format)) return '1:1';
  return '项目画幅';
}

function isLandscapeFormat(format = '') {
  return aspectLabel(format) === '16:9';
}

function projectRoleLabel(role) {
  return PROFESSIONAL_ROLE_MAP[role]?.label || '成员';
}

function professionalRoleLabel(role) {
  return PROFESSIONAL_ROLE_MAP[role]?.label || '未设置';
}

function isBuiltInZneeAdmin(user = appState.user) {
  return Boolean(user && user.role === 'admin' && String(user.username || '').toLowerCase() === 'znee');
}

function isLiveAiProject(project = appState.project) {
  return project?.workflowType === 'live-ai';
}

function professionalRoleOptionsHtml(selected = 'screenwriter') {
  return PROFESSIONAL_ROLE_OPTIONS.map((role) => `<option value="${esc(role.key)}" ${role.key === selected ? 'selected' : ''}>${esc(role.label)}</option>`).join('');
}

function projectGroupLabel(group) {
  return PROJECT_GROUP_MAP[group]?.label || '影视制作';
}

function projectGroupOptionsHtml(selected = 'production') {
  return PROJECT_GROUP_OPTIONS.map((group) => `<option value="${esc(group.key)}" ${group.key === selected ? 'selected' : ''}>${esc(group.label)}</option>`).join('');
}

function canOpenGroupPortal(group) {
  const user = appState.user;
  if (!user) return false;
  if (user.role === 'admin' || user.permissions?.manageUsers || user.professionalRole === 'management') return true;
  if (user.professionalRole === 'producer') return true;
  return PROFESSIONAL_ROLE_PROJECT_GROUP[user.professionalRole] === group;
}

function scopedPortalGroup() {
  return PROFESSIONAL_ROLE_PROJECT_GROUP[appState.user?.professionalRole] || null;
}

function portalViewForGroup(group = scopedPortalGroup()) {
  if (group === 'technology') return 'technology-projects';
  if (group === 'operations') return 'operations-projects';
  return 'projects';
}

function groupForCurrentView() {
  if (appState.view === 'technology-projects') return 'technology';
  if (appState.view === 'operations-projects') return 'operations';
  return null;
}

function canExportSchedule() {
  const group = projectGroup(appState.project);
  if (group === 'technology' || group === 'operations') return true;
  return Boolean(appState.user && (appState.user.role === 'admin' || appState.user.permissions?.manageUsers || ['producer', 'management'].includes(appState.user.professionalRole)));
}

function canEditProjectProgress(project = appState.project) {
  if (!appState.user) return false;
  if (appState.user.role === 'admin' || appState.user.permissions?.manageUsers) return true;
  if (project?.isOwner) return true;
  if (['producer', 'director'].includes(project?.myRole)) return true;
  return ['producer', 'director', 'management'].includes(appState.user.professionalRole);
}

function canDirectDeleteEpisode() {
  return Boolean(appState.user && (appState.user.role === 'admin' || appState.user.permissions?.manageUsers));
}

function canRequestEpisodeDeletion(project = appState.project) {
  if (!appState.user || canDirectDeleteEpisode()) return false;
  const memberRole = project?.myRole || project?.members?.find((member) => member.userId === appState.user.id)?.role || '';
  return appState.user.professionalRole === 'director' || memberRole === 'director';
}

function projectProgressTag(project) {
  return PROJECT_PROGRESS_MAP[project?.progressTag]?.value || '剧本编写中';
}

function projectProgressMeta(project) {
  return PROJECT_PROGRESS_MAP[projectProgressTag(project)] || PROJECT_PROGRESS_OPTIONS[0];
}

function projectProgressOptionsHtml(selected) {
  return PROJECT_PROGRESS_OPTIONS.map((item) => `<option value="${esc(item.value)}" ${item.value === selected ? 'selected' : ''}>${esc(item.value)}</option>`).join('');
}

function supportsChatFast(project = appState.project) {
  return Boolean(project && (
    project.id === 'project-36dc17be' ||
    project.title === '抖音聊天恐怖短视频' ||
    project.englishTitle === 'CHAT HORROR / SEVENTEEN' ||
    project.subtitle === '《十七人班级群》'
  ));
}

function canDeleteGlobalLibrary() {
  return Boolean(appState.user && (appState.user.role === 'admin' || appState.user.permissions?.manageUsers));
}

function canViewGlobalAnalytics() {
  return Boolean(appState.user && (appState.user.role === 'admin' || appState.user.permissions?.manageUsers || ['producer', 'director', 'management'].includes(appState.user.professionalRole)));
}

function canViewProjectAnalytics(project = appState.project) {
  if (!appState.user) return false;
  if (appState.user.role === 'admin' || appState.user.permissions?.manageUsers) return true;
  if (['producer', 'director', 'management'].includes(appState.user.professionalRole)) return true;
  return ['producer', 'director'].includes(project?.myRole);
}

function getCharacter(id) {
  return appState.project?.characters.find((character) => character.id === id) || null;
}

function characterImages(character) {
  if (!character) return [];
  const linked = (appState.project?.assets || [])
    .filter((asset) => asset.characterId === character.id && asset.imageUrl)
    .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
    .map((asset) => asset.imageUrl);
  return [...new Set([character.primaryImageUrl, ...(character.imageUrls || []), ...linked].filter(Boolean))];
}

function getAsset(id) {
  return appState.project?.assets.find((asset) => asset.id === id) || null;
}

function getEpisode(id) {
  return appState.project?.episodes.find((episode) => episode.id === id) || null;
}

function currentEpisode() {
  return getEpisode(appState.episodeId) || appState.project?.episodes[0] || null;
}

function episodeCharacters(episode) {
  return (episode?.characterIds || []).map((id) => getCharacter(id)).filter(Boolean);
}

function episodeTitle(id) {
  const episode = getEpisode(id);
  if (!episode) return '未知剧集';
  return `第 ${formatNumber(episode.number)} 集 · ${episode.title}`;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : { error: await response.text() };
  if (response.status === 401) {
    location.href = '/login';
    throw new Error('登录已失效，请重新登录');
  }
  if (!response.ok) throw new Error(payload.error || `请求失败 (${response.status})`);
  return payload;
}

async function loadAuthUser() {
  const payload = await api('/api/auth/me');
  appState.user = payload.user;
  return payload.user;
}

async function logoutUser() {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch {
    // Clear the local view even if the session already expired.
  }
  location.href = '/login';
}

async function loadUsers() {
  const payload = await api('/api/admin/users');
  appState.users = payload.users;
  return payload.users;
}

async function loadInvitations() {
  const payload = await api('/api/invitations');
  appState.invitations = payload.invitations;
  appState.invitationCount = payload.invitations.length;
  return payload.invitations;
}

async function loadNotifications({ silent = false } = {}) {
  const previousUnread = Number(appState.notificationCount) || 0;
  const previousIds = new Set((appState.notifications || []).filter((item) => !item.readAt).map((item) => item.id));
  const payload = await api('/api/notifications');
  appState.notifications = payload.notifications || [];
  appState.notificationCount = Number(payload.unreadCount) || 0;
  updateNotificationBadges();
  const fresh = appState.notifications.filter((item) => !item.readAt && !previousIds.has(item.id));
  if (!silent && appState.notificationInitialized && appState.notificationCount > previousUnread && fresh.length) {
    const first = fresh[0];
    const summary = String(first.kind || '').startsWith('live-ai-revision-')
      ? (first.title || `${first.projectTitle || '项目'} 第${first.episodeNumber || ''}集 AI片段有新修改`)
      : `${first.projectTitle || '项目'} 第${first.episodeNumber || ''}集${first.commentId ? ` ${finalReviewTimecode(first.timecodeSeconds, first.frameRate)}` : ''} 有成片修改`;
    toast(`新制作提醒：${summary}，请尽快处理`, 'error');
  }
  appState.notificationInitialized = true;
  return appState.notifications;
}

async function loadTeam(projectId = appState.project?.id) {
  if (!projectId) return null;
  const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/team`);
  appState.teamData = payload;
  appState.teamProjectId = projectId;
  appState.teamSearchResults = [];
  return payload;
}

async function goInvitations({ replace = false } = {}) {
  try {
    await loadInvitations();
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'invitations';
  appState.project = null;
  appState.episodeId = null;
  setHash('#invitations', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function goUserManagement({ replace = false } = {}) {
  if (!appState.user?.permissions?.manageUsers) {
    toast('没有用户管理权限', 'error');
    return goProjects();
  }
  try {
    await loadUsers();
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'user-management';
  appState.project = null;
  appState.episodeId = null;
  setHash('#user-management', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function goGlobalAnalytics({ replace = false } = {}) {
  if (!canViewGlobalAnalytics()) {
    toast('只有导演、制片、管理组或管理员可以查看全局数据看板', 'error');
    return goProjects();
  }
  try {
    await loadGlobalAnalytics();
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'global-data';
  appState.project = null;
  appState.episodeId = null;
  setHash('#global-data', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadWorkspace() {
  const payload = await api('/api/workspace');
  appState.workspace = payload.workspace;
  appState.projects = payload.projects;
  appState.invitationCount = Number(payload.invitations) || 0;
}

async function loadPromptLibrary() {
  const payload = await api('/api/prompt-library');
  appState.promptLibrary = payload.prompts;
  return payload.prompts;
}

async function ensurePromptLibrary() {
  if (Array.isArray(appState.promptLibrary)) return appState.promptLibrary;
  return loadPromptLibrary();
}

async function loadSkillLibrary() {
  const payload = await api('/api/skill-library');
  appState.skillLibrary = payload.skills;
  return payload.skills;
}

async function ensureSkillLibrary() {
  if (Array.isArray(appState.skillLibrary)) return appState.skillLibrary;
  return loadSkillLibrary();
}

async function loadColorLibrary() {
  const payload = await api('/api/color-library');
  appState.colorLibrary = payload.colors;
  return payload.colors;
}

async function ensureColorLibrary() {
  if (Array.isArray(appState.colorLibrary)) return appState.colorLibrary;
  return loadColorLibrary();
}

async function loadHotTopics(force = false) {
  const payload = await api(force ? '/api/hot-topics/refresh' : '/api/hot-topics', {
    method: force ? 'POST' : 'GET'
  });
  appState.hotTopics = payload.topics;
  appState.hotSources = payload.sources;
  appState.hotMeta = {
    updatedAt: payload.updatedAt,
    nextRefreshAt: payload.nextRefreshAt,
    cacheTtlMs: payload.cacheTtlMs
  };
  return payload;
}

async function goHotTopics({ replace = false } = {}) {
  try {
    const stale = !appState.hotMeta?.nextRefreshAt || new Date(appState.hotMeta.nextRefreshAt).getTime() <= Date.now();
    if (!appState.hotTopics || stale) await loadHotTopics(false);
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'hot-topics';
  appState.project = null;
  appState.episodeId = null;
  setHash('#hot-topics', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function loadProject(projectId) {
  const payload = await api(`/api/projects/${encodeURIComponent(projectId)}`);
  const summary = appState.projects.find((item) => item.id === projectId);
  payload.project.myRole = summary?.myRole || 'producer';
  payload.project.isOwner = Boolean(summary?.isOwner);
  appState.project = payload.project;
  if (!isLiveAiProject(appState.project)) {
    appState.liveAiLibrary = null;
    appState.liveAiSelectedSegmentId = '';
  }
  if (!isLiveAiProject(appState.project) && (!appState.episodeId || !appState.project.episodes.some((episode) => episode.id === appState.episodeId))) {
    appState.episodeId = appState.project.episodes[0]?.id || null;
  }
  return payload.project;
}

async function loadDrawAssets(projectId = appState.project?.id, { silent = false } = {}) {
  if (!projectId) return null;
  if (!silent) appState.drawLoading = true;
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/draw-assets`);
    appState.drawLibrary = payload;
    return payload;
  } finally {
    if (!silent) appState.drawLoading = false;
  }
}

async function loadLiveAiLibrary(projectId = appState.project?.id, { silent = false } = {}) {
  if (!projectId) return null;
  if (!silent) appState.liveAiLoading = true;
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/live-ai`);
    appState.liveAiLibrary = payload;
    return payload;
  } finally {
    if (!silent) appState.liveAiLoading = false;
  }
}

async function loadLiveAiFeedback(projectId = appState.project?.id, { silent = false } = {}) {
  if (!projectId) return null;
  if (!silent) appState.liveAiLoading = true;
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/live-ai/feedback`);
    appState.liveAiFeedback = payload.feedback;
    const tables = payload.feedback?.tables || [];
    if (!tables.some((table) => table.id === appState.feedbackActiveTableId)) {
      appState.feedbackActiveTableId = tables[0]?.id || '';
      appState.feedbackSelectedRowId = '';
    }
    return payload.feedback;
  } finally {
    if (!silent) appState.liveAiLoading = false;
  }
}

function drawLibrarySignature(library = appState.drawLibrary) {
  return (library?.folders || []).map((folder) => [
    folder.episodeId,
    folder.videoCount,
    folder.hasNew ? 1 : 0,
    folder.newVideoCount || 0,
    folder.uploadState || '',
    (folder.videos || []).map((video) => video.id).join(',')
  ].join(':')).join('|');
}

async function loadFinalFilms(projectId = appState.project?.id, { silent = false } = {}) {
  if (!projectId) return null;
  if (!silent) appState.finalFilmLoading = true;
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/final-films`);
    appState.finalFilmLibrary = payload;
    return payload;
  } finally {
    if (!silent) appState.finalFilmLoading = false;
  }
}

function finalFilmSignature(library = appState.finalFilmLibrary) {
  const folders = finalLibrarySections(library).flatMap((section) => section.folders || []);
  return folders.map((folder) => [
    folder.type || '',
    folder.episodeId,
    folder.videoCount,
    folder.latestVersion,
    folder.nextVersion,
    folder.uploadState || '',
    (folder.videos || []).map((video) => video.id).join(',')
  ].join(':')).join('|');
}

function analyticsErrorMessage(error, scopeLabel) {
  const message = String(error?.message || error || '未知错误');
  if (/接口不存在|404|not found/i.test(message)) {
    return `${scopeLabel}接口不存在。当前页面与后台服务版本不一致，请完全退出制作台后重新启动；Windows 版请安装最新安装包。`;
  }
  return `${scopeLabel}读取失败：${message}`;
}

async function loadGlobalAnalytics({ refresh = false } = {}) {
  appState.analyticsLoading = true;
  appState.analyticsError = '';
  try {
    const payload = await api(refresh ? '/api/analytics/refresh' : '/api/analytics/overview', refresh ? { method: 'POST' } : {});
    appState.globalAnalytics = payload.analytics;
    appState.analyticsLoadedScope = 'global';
    return payload.analytics;
  } catch (error) {
    appState.analyticsError = analyticsErrorMessage(error, '全局数据看板');
    throw error;
  } finally {
    appState.analyticsLoading = false;
  }
}

async function loadProjectAnalytics(projectId = appState.project?.id, { refresh = false } = {}) {
  if (!projectId) return null;
  appState.analyticsLoading = true;
  appState.analyticsError = '';
  try {
    const payload = await api(
      `/api/projects/${encodeURIComponent(projectId)}/analytics${refresh ? '/refresh' : ''}`,
      refresh ? { method: 'POST' } : {}
    );
    appState.projectAnalytics = payload.analytics;
    appState.analyticsLoadedScope = `project:${projectId}`;
    return payload.analytics;
  } catch (error) {
    appState.analyticsError = analyticsErrorMessage(error, '项目数据看板');
    throw error;
  } finally {
    appState.analyticsLoading = false;
  }
}

async function refreshAnalyticsDashboard(scope, { refresh = true } = {}) {
  if (appState.analyticsLoading) return;
  appState.analyticsError = '';
  appState.analyticsLoading = true;
  render();
  try {
    if (scope === 'global') {
      await loadGlobalAnalytics({ refresh });
    } else {
      if (!appState.project?.id) throw new Error('项目不存在');
      await loadProjectAnalytics(appState.project.id, { refresh });
    }
    render();
    toast(scope === 'global' ? '全局数据看板已刷新' : '项目数据看板已刷新');
  } catch (error) {
    render();
    toast(error.message, 'error');
  }
}

async function refreshProjectData() {
  if (!appState.project) return;
  const projectId = appState.project.id;
  await Promise.all([loadWorkspace(), loadProject(projectId)]);
}

function routeFromHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  if (!raw || raw === 'projects') return { view: 'projects', projectId: null };
  if (raw === 'global-data') return { view: 'global-data', projectId: null };
  if (raw === 'technology-projects') return { view: 'technology-projects', projectId: null };
  if (raw === 'operations-projects') return { view: 'operations-projects', projectId: null };
  if (raw === 'prompt-library') return { view: 'prompt-library', projectId: null };
  if (raw === 'skill-library') return { view: 'skill-library', projectId: null };
  if (raw === 'color-library') return { view: 'color-library', projectId: null };
  if (raw === 'hot-topics') return { view: 'hot-topics', projectId: null };
  if (raw === 'user-management') return { view: 'user-management', projectId: null };
  if (raw === 'invitations') return { view: 'invitations', projectId: null };
  const parts = raw.split('/');
  if (parts[0] === 'project' && parts[1]) {
    let projectId = parts[1];
    try { projectId = decodeURIComponent(projectId); } catch {}
    return {
      view: PROJECT_VIEWS.has(parts[2]) ? parts[2] : 'dashboard',
      projectId
    };
  }
  return { view: 'projects', projectId: null };
}

function projectHash(view, projectId = appState.project?.id) {
  return `#project/${encodeURIComponent(projectId || '')}/${view}`;
}

function defaultProjectView(project = appState.project) {
  const group = projectGroup(project);
  if (group === 'technology') return 'tech-dashboard';
  if (group === 'operations') return 'ops-dashboard';
  return 'dashboard';
}

function projectViewAllowed(view, project = appState.project) {
  const group = projectGroup(project);
  if (group === 'technology') {
    return ['tech-dashboard', 'tech-services', 'tech-pipelines', 'tech-operations', 'tech-security', 'tech-delivery', 'project-schedule', 'project-team', 'project-data'].includes(view);
  }
  if (group === 'operations') {
    return ['ops-dashboard', 'ops-management', 'ops-content', 'ops-growth', 'ops-data', 'ops-delivery', 'project-schedule', 'project-team', 'project-data'].includes(view);
  }
  return ['dashboard', 'episodes', 'chat-fast', 'draw-assets', 'storyboard', 'feedback-table', 'final-films', 'project-schedule', 'project-team', 'project-data', 'characters', 'assets', 'project-prompts', 'world'].includes(view);
}

function setHash(hash, replace = false) {
  if (location.hash === hash) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', hash);
}

function toast(message, type = 'success') {
  const node = document.createElement('div');
  node.className = `toast ${type}`;
  node.textContent = message;
  toastRoot.appendChild(node);
  setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    node.style.transition = 'opacity 180ms ease, transform 180ms ease';
    setTimeout(() => node.remove(), 200);
  }, 2800);
}

async function goProjects({ replace = false, refresh = true } = {}) {
  if (refresh) {
    try {
      await loadWorkspace();
    } catch (error) {
      toast(error.message, 'error');
    }
  }
  const scopedGroup = scopedPortalGroup();
  if (scopedGroup) {
    appState.view = portalViewForGroup(scopedGroup);
    appState.project = null;
    appState.episodeId = null;
    setHash(`#${appState.view}`, replace);
    render();
    return;
  }
  appState.view = 'projects';
  appState.project = null;
  appState.episodeId = null;
  setHash('#projects', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function goPromptLibrary({ replace = false } = {}) {
  try {
    await ensurePromptLibrary();
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'prompt-library';
  appState.project = null;
  appState.episodeId = null;
  setHash('#prompt-library', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function goSkillLibrary({ replace = false } = {}) {
  try {
    await ensureSkillLibrary();
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'skill-library';
  appState.project = null;
  appState.episodeId = null;
  setHash('#skill-library', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function goColorLibrary({ replace = false } = {}) {
  try {
    await ensureColorLibrary();
  } catch (error) {
    toast(error.message, 'error');
  }
  appState.view = 'color-library';
  appState.project = null;
  appState.episodeId = null;
  setHash('#color-library', replace);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function goProjectSection(view) {
  if (!appState.project) return goProjects();
  if (!PROJECT_VIEWS.has(view)) view = defaultProjectView();
  if (!projectViewAllowed(view, appState.project)) view = defaultProjectView();
  if (view === 'chat-fast' && !supportsChatFast(appState.project)) view = defaultProjectView();
  if (view === 'project-prompts') {
    try {
      await ensurePromptLibrary();
    } catch (error) {
      toast(error.message, 'error');
    }
  }
  if (view === 'project-team' || view === 'project-schedule') {
    try {
      await loadTeam(appState.project.id);
    } catch (error) {
      toast(error.message, 'error');
    }
  }
  if (view === 'draw-assets') {
    try {
      if (isLiveAiProject(appState.project)) await loadLiveAiLibrary(appState.project.id);
      else await loadDrawAssets(appState.project.id);
    } catch (error) {
      toast(error.message, 'error');
    }
  }
  if (view === 'storyboard' && isLiveAiProject(appState.project)) {
    try { await loadLiveAiLibrary(appState.project.id); } catch (error) { toast(error.message, 'error'); }
  }
  if (view === 'feedback-table' && isLiveAiProject(appState.project)) {
    try { await loadLiveAiFeedback(appState.project.id); } catch (error) { toast(error.message, 'error'); }
  }
  if (view === 'episodes' && isLiveAiProject(appState.project)) {
    try { await loadLiveAiLibrary(appState.project.id); } catch (error) { toast(error.message, 'error'); }
  }
  if (view === 'final-films') {
    try {
      if (isLiveAiProject(appState.project)) await loadLiveAiLibrary(appState.project.id);
      else await loadFinalFilms(appState.project.id);
    } catch (error) {
      toast(error.message, 'error');
    }
  }
  if (view === 'project-data') {
    try {
      await loadProjectAnalytics(appState.project.id);
    } catch (error) {
      toast(error.message, 'error');
    }
  }
  appState.view = view;
  if (view === 'episodes' && !isLiveAiProject(appState.project) && !appState.episodeId) {
    appState.episodeId = appState.project.episodes[0]?.id || null;
  }
  setHash(projectHash(view));
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function openProject(projectId, section = 'dashboard') {
  try {
    await loadProject(projectId);
    if (section === 'project-prompts') await ensurePromptLibrary();
    if (section === 'project-team' || section === 'project-schedule') await loadTeam(projectId);
    if (section === 'draw-assets') await (isLiveAiProject(appState.project) ? loadLiveAiLibrary(projectId) : loadDrawAssets(projectId));
    if (section === 'storyboard' && isLiveAiProject(appState.project)) await loadLiveAiLibrary(projectId);
    if (section === 'feedback-table' && isLiveAiProject(appState.project)) await loadLiveAiFeedback(projectId);
    if (section === 'episodes' && isLiveAiProject(appState.project)) await loadLiveAiLibrary(projectId);
    if (section === 'final-films') await (isLiveAiProject(appState.project) ? loadLiveAiLibrary(projectId) : loadFinalFilms(projectId));
    if (section === 'project-data') {
      try {
        await loadProjectAnalytics(projectId);
      } catch (error) {
        toast(error.message, 'error');
      }
    }
    const requestedView = PROJECT_VIEWS.has(section) && projectViewAllowed(section, appState.project) ? section : defaultProjectView(appState.project);
    appState.view = requestedView === 'chat-fast' && !supportsChatFast(appState.project) ? defaultProjectView(appState.project) : requestedView;
    appState.episodeId = appState.project.episodes[0]?.id || null;
    setHash(projectHash(appState.view, projectId));
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    toast(error.message, 'error');
    await goProjects({ replace: true });
  }
}

function renderBreadcrumbs() {
  const scopedGroup = scopedPortalGroup();
  const scopedRootLabel = scopedGroup === 'technology' ? '技术项目' : scopedGroup === 'operations' ? '运营项目组' : '项目总览';
  if (['global-data', 'technology-projects', 'operations-projects', 'prompt-library', 'skill-library', 'color-library', 'hot-topics', 'user-management', 'invitations'].includes(appState.view)) {
    if (scopedGroup && (appState.view === 'technology-projects' || appState.view === 'operations-projects')) {
      breadcrumbs.innerHTML = `<strong>${esc(scopedRootLabel)}</strong>`;
      return;
    }
    breadcrumbs.innerHTML = `
      <button class="breadcrumb-link" data-action="projects-home">${esc(scopedRootLabel)}</button>
      <span class="crumb-slash">/</span>
      <strong>${esc(NAV_META[appState.view].title)}</strong>
    `;
    return;
  }
  if (!appState.project || appState.view === 'projects') {
    breadcrumbs.innerHTML = '<strong>项目总览</strong>';
    return;
  }
  const meta = NAV_META[appState.view] || NAV_META.dashboard;
  breadcrumbs.innerHTML = `
    <button class="breadcrumb-link" data-action="projects-home">${esc(scopedRootLabel)}</button>
    <span class="crumb-slash">/</span>
    <button class="breadcrumb-link project-crumb" data-action="project-home">${esc(appState.project.title)}</button>
    <span class="crumb-slash">/</span>
    <strong>${esc(meta.title)}</strong>
  `;
}

function updateNotificationBadges() {
  const unread = Number(appState.notificationCount) || 0;
  if (topNotifications) {
    topNotifications.classList.toggle('has-unread', unread > 0);
    topNotifications.title = unread ? `制作提醒 · ${unread} 条未读` : '制作提醒';
    topNotifications.setAttribute('aria-label', unread ? `制作提醒，${unread} 条未读` : '制作提醒');
  }
  const badge = document.getElementById('top-notification-badge');
  if (badge) {
    badge.hidden = !unread;
    badge.textContent = String(Math.min(99, unread));
  }
}

function updateInvitationBadges() {
  const count = Number(appState.invitationCount) || 0;
  const invitationBadge = document.getElementById('invitation-nav-badge');
  if (invitationBadge) {
    invitationBadge.hidden = !count;
    invitationBadge.textContent = String(Math.min(99, count));
  }
  const topInvitations = document.getElementById('top-invitations');
  const topInvitationBadge = document.getElementById('top-invitation-badge');
  if (topInvitations) topInvitations.hidden = !count || Boolean(scopedPortalGroup());
  if (topInvitationBadge) {
    topInvitationBadge.hidden = !count;
    topInvitationBadge.textContent = String(Math.min(99, count));
  }
}

function startInvitationPolling() {
  if (appState.invitationPollTimer) clearInterval(appState.invitationPollTimer);
  appState.invitationPollTimer = setInterval(async () => {
    if (document.hidden) return;
    try {
      const payload = await api('/api/invitations');
      appState.invitations = payload.invitations;
      appState.invitationCount = payload.invitations.length;
      updateInvitationBadges();
    } catch {
      // Keep the current badge; auth expiration is handled by api().
    }
  }, 60 * 1000);
}

function startNotificationPolling() {
  if (appState.notificationPollTimer) clearInterval(appState.notificationPollTimer);
  appState.notificationPollTimer = setInterval(async () => {
    if (document.hidden) return;
    try {
      await loadNotifications();
    } catch {
      // Keep the current badge; auth expiration is handled by api().
    }
  }, 15 * 1000);
}

function renderNavigation() {
  const hasProject = Boolean(appState.project) && appState.view !== 'projects';
  const scopedGroup = scopedPortalGroup();
  const activeProjectGroup = projectGroup(appState.project);
  projectNavGroup.hidden = !hasProject;
  const setNavVisibility = (button, visible) => {
    button.hidden = !visible;
    button.classList.toggle('is-role-hidden', !visible);
    button.setAttribute('aria-hidden', String(!visible));
  };
  const globalViews = new Set(['projects', 'global-data', 'invitations', 'hot-topics', 'prompt-library', 'skill-library', 'color-library', 'user-management', 'technology-projects', 'operations-projects']);
  document.querySelectorAll('.nav-item.global-only').forEach((button) => {
    const view = button.dataset.view;
    const portalRole = button.dataset.portalRole;
    let visible = !hasProject && globalViews.has(view);
    if (scopedGroup) visible = visible && view === portalViewForGroup(scopedGroup);
    if (portalRole) visible = visible && canOpenGroupPortal(portalRole);
    if (view === 'global-data') visible = visible && canViewGlobalAnalytics();
    if (view === 'user-management') visible = visible && Boolean(appState.user?.permissions?.manageUsers) && !scopedGroup;
    setNavVisibility(button, visible);
  });
  const liveAiProject = isLiveAiProject(appState.project);
  document.querySelectorAll('#project-nav-group .nav-item[data-view]').forEach((button) => {
    const view = button.dataset.view;
    let visible = hasProject && projectViewAllowed(view, appState.project);
    if (view === 'project-data') visible = visible && canViewProjectAnalytics(appState.project);
    if (view === 'chat-fast') visible = visible && supportsChatFast(appState.project);
    if (button.dataset.liveAiOnly !== undefined) visible = visible && liveAiProject;
    setNavVisibility(button, visible);
    const labelNode = [...button.children].find((child) => !child.classList.contains('nav-icon'));
    const standardLabel = button.dataset.standardLabel || button.dataset.label || labelNode?.textContent || '';
    if (!button.dataset.standardLabel) button.dataset.standardLabel = standardLabel;
    const label = liveAiProject && view === 'episodes'
      ? '需要AI化部分剧集'
      : liveAiProject && view === 'draw-assets'
        ? 'AI片段素材库'
        : standardLabel;
    if (labelNode) labelNode.textContent = label;
    button.title = label;
    button.setAttribute('aria-label', label);
  });
  const userManagementNav = document.getElementById('user-management-nav');
  if (userManagementNav) {
    userManagementNav.hidden = hasProject || Boolean(scopedGroup) || !appState.user?.permissions?.manageUsers;
  }
  const showZneeBackup = isBuiltInZneeAdmin();
  document.querySelectorAll('[data-znee-only="backup"]').forEach((button) => {
    button.hidden = !showZneeBackup;
    button.disabled = !showZneeBackup;
  });
  updateInvitationBadges();
  updateNotificationBadges();
  navProjectName.textContent = appState.project?.title || '当前项目';
  const canEdit = Boolean(appState.user?.permissions?.edit);
  topNewProject.hidden = !['projects', 'technology-projects', 'operations-projects'].includes(appState.view) || !canEdit;
  topNewEpisode.hidden = !hasProject || !canEdit || isLiveAiProject(appState.project) || !['dashboard', 'episodes'].includes(appState.view);
  const userName = appState.user?.displayName || appState.user?.username || '未登录';
  const brandGroup = scopedGroup || (hasProject ? activeProjectGroup : groupForCurrentView() || 'production');
  const brandTitle = brandGroup === 'technology' ? '技术项目管理' : brandGroup === 'operations' ? '内容运营管理' : '影视专业制作管理';
  const brandSub = brandGroup === 'technology' ? 'AIGC TECHNOLOGY DELIVERY' : brandGroup === 'operations' ? 'AIGC CONTENT OPERATIONS' : 'FILM PRODUCTION MANAGEMENT';
  const brandTitleEl = document.querySelector('.brand-copy strong');
  const brandSubEl = document.querySelector('.brand-copy small');
  if (brandTitleEl) brandTitleEl.textContent = brandTitle;
  if (brandSubEl) brandSubEl.textContent = brandSub;
  const nameEl = document.getElementById('current-user-name');
  const avatarEl = document.getElementById('current-user-avatar');
  if (nameEl) nameEl.textContent = userName;
  if (avatarEl) avatarEl.textContent = userName.slice(0, 1).toUpperCase();
  document.querySelectorAll('.nav-item[data-view]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.view === appState.view);
  });
  renderBreadcrumbs();
  document.title = hasProject
    ? `${appState.project.title} · ${NAV_META[appState.view]?.title || '项目'} · 影视专业制作管理`
    : ['global-data', 'technology-projects', 'operations-projects', 'prompt-library', 'skill-library', 'color-library', 'hot-topics', 'user-management', 'invitations'].includes(appState.view)
      ? `${NAV_META[appState.view].title} · 影视专业制作管理`
      : '影视专业制作管理';
}

function render() {
  closeFloatingSchedulePicker();
  const scopedGroup = scopedPortalGroup();
  const scopedGlobalViews = new Set(['projects', 'global-data', 'invitations', 'hot-topics', 'prompt-library', 'skill-library', 'color-library', 'user-management']);
  if (scopedGroup && scopedGlobalViews.has(appState.view)) {
    appState.view = portalViewForGroup(scopedGroup);
    appState.project = null;
    appState.episodeId = null;
  }
  if (appState.project && !projectViewAllowed(appState.view, appState.project)) {
    appState.view = defaultProjectView(appState.project);
  }
  renderNavigation();
  document.body.classList.toggle('phone-focus-mode', Boolean(appState.phonePreviewFocus && appState.view === 'chat-fast'));
  if (appState.hotTimer) {
    clearInterval(appState.hotTimer);
    appState.hotTimer = null;
  }
  if (appState.analyticsTimer) {
    clearInterval(appState.analyticsTimer);
    appState.analyticsTimer = null;
  }
  if (appState.drawPollTimer) {
    clearInterval(appState.drawPollTimer);
    appState.drawPollTimer = null;
  }
  if (appState.finalFilmPollTimer) {
    clearInterval(appState.finalFilmPollTimer);
    appState.finalFilmPollTimer = null;
  }
  if (appState.view === 'hot-topics') {
    appState.hotTimer = setInterval(async () => {
      if (appState.view !== 'hot-topics') return;
      try {
        await loadHotTopics(true);
        render();
      } catch {
        // Keep the current topics visible when a scheduled refresh fails.
      }
    }, 5 * 60 * 1000);
  }
  if (appState.view === 'global-data' || appState.view === 'project-data') {
    appState.analyticsTimer = setInterval(async () => {
      if (!['global-data', 'project-data'].includes(appState.view) || appState.analyticsLoading) return;
      const scope = appState.view;
      const projectId = appState.project?.id;
      const current = scope === 'global-data' ? appState.globalAnalytics : appState.projectAnalytics;
      const previousStamp = current?.meta?.generatedAt || '';
      try {
        if (scope === 'global-data') await loadGlobalAnalytics();
        else await loadProjectAnalytics(projectId);
        if (appState.view !== scope) return;
        const next = scope === 'global-data' ? appState.globalAnalytics : appState.projectAnalytics;
        if ((next?.meta?.generatedAt || '') !== previousStamp) render();
      } catch {
        if (appState.view === scope) render();
      }
    }, 60 * 1000);
  }
  if (appState.view === 'draw-assets' && appState.project?.id) {
    appState.drawPollTimer = setInterval(async () => {
      if (appState.view !== 'draw-assets' || appState.drawPolling || !appState.project?.id) return;
      appState.drawPolling = true;
      const projectId = appState.project.id;
      const previousSignature = drawLibrarySignature();
      try {
        await loadDrawAssets(projectId, { silent: true });
        if (appState.view === 'draw-assets' && appState.project?.id === projectId && drawLibrarySignature() !== previousSignature) render();
      } catch {
        // Keep the current folder cards visible when a background refresh fails.
      } finally {
        appState.drawPolling = false;
      }
    }, 20 * 1000);
  }
  if (appState.view === 'final-films' && appState.project?.id) {
    appState.finalFilmPollTimer = setInterval(async () => {
      if (appState.view !== 'final-films' || appState.finalFilmPolling || !appState.project?.id) return;
      appState.finalFilmPolling = true;
      const projectId = appState.project.id;
      const previousSignature = finalFilmSignature();
      try {
        await loadFinalFilms(projectId, { silent: true });
        if (appState.view === 'final-films' && appState.project?.id === projectId && finalFilmSignature() !== previousSignature) render();
      } catch {
        // Keep current final film cards visible during a failed background refresh.
      } finally {
        appState.finalFilmPolling = false;
      }
    }, 20 * 1000);
  }
  const renderers = {
    projects: renderProjects,
    'global-data': renderGlobalAnalytics,
    'technology-projects': () => renderGroupPortal('technology'),
    'operations-projects': () => renderGroupPortal('operations'),
    'prompt-library': renderPromptLibrary,
    'skill-library': renderSkillLibrary,
    'color-library': renderColorLibrary,
    'hot-topics': renderHotTopics,
    'user-management': renderUserManagement,
    invitations: renderInvitations,
    dashboard: renderDashboard,
    episodes: renderEpisodes,
    'chat-fast': renderChatFast,
    'project-schedule': renderProjectSchedule,
    'project-team': renderProjectTeam,
    'project-data': renderProjectAnalytics,
    characters: renderCharacters,
    'draw-assets': renderDrawAssets,
    storyboard: renderStoryboard,
    'feedback-table': renderLiveAiFeedbackTable,
    'final-films': renderFinalFilms,
    assets: renderAssets,
    'project-prompts': renderProjectPrompts,
    world: renderWorld,
    'tech-dashboard': renderTechDashboard,
    'tech-services': renderTechServices,
    'tech-pipelines': renderTechPipelines,
    'tech-operations': renderTechOperations,
    'tech-security': renderTechSecurity,
    'tech-delivery': renderTechDelivery,
    'ops-dashboard': renderOpsDashboard,
    'ops-management': renderOpsManagement,
    'ops-content': renderOpsContent,
    'ops-growth': renderOpsGrowth,
    'ops-data': renderOpsData,
    'ops-delivery': renderOpsDelivery
  };
  const renderer = renderers[appState.view] || renderProjects;
  viewRoot.innerHTML = renderer();
  hydrateIcons(viewRoot);
  bindViewEvents();
  bindLiveAiEvents();
  bindLiveAiFeedbackEvents();
  enhanceFileDropZones(viewRoot);
  initCardMotion();
  applyPermissionState();
}

const MOTION_CARD_SELECTOR = [
  '.stat-card',
  '.episode-card',
  '.project-card',
  '.project-add-card',
  '.character-card',
  '.prompt-card',
  '.prompt-add-card',
  '.skill-card',
  '.skill-add-card',
  '.color-card',
  '.color-add-card',
  '.hot-topic-card',
  '.hot-source-card',
  '.user-card',
  '.user-stat',
  '.asset-category-tab',
  '.asset-group',
  '.editor-header',
  '.form-panel',
  '.rules-panel',
  '.recent-assets .asset-mini',
  '.world-cover-card',
  '.world-note-card',
  '.prompt-formula',
  '.prompt-compose-card',
  '.skill-standard',
  '.skill-import-note',
  '.color-reference-note',
  '.color-rights-note',
  '.hot-disclaimer',
  '.schedule-control-panel',
  '.schedule-week',
  '.credit-usage-panel',
  '.invitation-card',
  '.team-member-card',
  '.team-pending-card',
  '.team-search-result',
  '.team-invite-panel',
  '.skill-import-box'
].join(',');

const MOTION_TILT_SELECTOR = [
  '.stat-card',
  '.episode-card',
  '.project-card',
  '.project-add-card',
  '.character-card',
  '.prompt-card',
  '.prompt-add-card',
  '.skill-card',
  '.skill-add-card',
  '.color-card',
  '.color-add-card',
  '.hot-topic-card',
  '.hot-source-card',
  '.user-card',
  '.user-stat',
  '.asset-category-tab',
  '.recent-assets .asset-mini',
  '.world-cover-card',
  '.world-note-card',
  '.prompt-formula',
  '.color-reference-note',
  '.hot-disclaimer',
  '.skill-standard',
  '.skill-import-note'
].join(',');

function detectDeviceMode() {
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const touchPoints = navigator.maxTouchPoints || 0;
  const width = window.innerWidth || document.documentElement.clientWidth || 1280;
  const uaMobile = navigator.userAgentData?.mobile;
  const ipadOs = platform === 'MacIntel' && touchPoints > 1;
  const tabletUa = /iPad|Tablet|PlayBook|Silk/i.test(ua) || ipadOs;
  const mobileUa = /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile/i.test(ua);
  if (uaMobile === true || mobileUa) return 'mobile';
  if (tabletUa || (touchPoints > 1 && width <= 1100)) return 'tablet';
  if (width <= 720) return 'mobile';
  if (width <= 1100) return 'tablet';
  return 'desktop';
}

function applyDeviceMode() {
  const mode = detectDeviceMode();
  document.documentElement.dataset.device = mode;
  document.body.dataset.device = mode;
  const indicator = document.getElementById('device-mode');
  if (indicator) {
    const names = { mobile: '手机模式', tablet: '平板模式', desktop: '电脑模式' };
    const iconName = mode === 'mobile' ? 'smartphone' : mode === 'tablet' ? 'tablet' : 'monitor';
    indicator.title = `当前以${names[mode]}打开`;
    indicator.innerHTML = `<span>${icon(iconName)}</span><span id="device-mode-label">${names[mode]}</span>`;
  }
  return mode;
}

function initCardMotion() {
  if (!viewRoot) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cards = [...viewRoot.querySelectorAll(MOTION_CARD_SELECTOR)];
  cards.forEach((card, index) => {
    if (card.matches('.project-card') && card.querySelector('[data-project-progress]')) {
      card.classList.remove('motion-card', 'motion-hover');
      card.style.removeProperty('transform');
      card.style.removeProperty('translate');
      card.style.removeProperty('scale');
      return;
    }
    card.classList.add('motion-card');
    card.style.setProperty('--card-index', String(Math.min(index, 12)));
    if (card.matches(MOTION_TILT_SELECTOR)) {
      card.classList.add('motion-hover');
      if (!reduceMotion && finePointer) {
        card.addEventListener('pointermove', (event) => {
          if (card.classList.contains('project-card') && event.target.closest('.project-card-footer, select, button:not(.project-card-main), input')) {
            card.style.transform = '';
            return;
          }
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          const rotateY = x * 2.8;
          const rotateX = y * -2.2;
          card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      }
    }
  });
}

function applyPermissionState() {
  if (appState.view === 'feedback-table') return;
  if (appState.user?.permissions?.edit || appState.view === 'user-management') return;
  const banner = document.createElement('div');
  banner.className = 'permission-banner';
  banner.innerHTML = `${icon('shield')}<div><strong>只读权限</strong><span>当前账号可以查看内容，但不能新增、修改或删除。请联系管理员调整权限。</span></div>`;
  viewRoot.prepend(banner);
  viewRoot.querySelectorAll('input, textarea, select, button[type="submit"]').forEach((element) => {
    element.disabled = true;
  });
  const writeActions = new Set([
    'new-project', 'delete-project', 'new-episode', 'import-script', 'delete-episode', 'duplicate-episode',
    'edit-section-note',
    'delete-character-image',
    'delete-draw-folder',
    'add-character', 'edit-character', 'delete-character', 'add-asset', 'edit-asset', 'delete-asset',
    'save-schedule', 'apply-schedule-template', 'clear-schedule', 'delete-editing-entry', 'chat-add-message', 'chat-save',
    'chat-delete-message', 'chat-move-up', 'chat-move-down', 'chat-generate-prompts', 'chat-import',
    'new-prompt-template',
    'edit-prompt-template', 'delete-prompt-template', 'new-skill', 'edit-skill', 'delete-skill',
    'import-skill', 'new-color-card', 'edit-color-card', 'delete-color-card', 'add-xhs-topic',
    'delete-hot-topic', 'refresh-hot-topics', 'copy-video-prompts', 'prepend-project-prompts',
    'insert-video-shot-template', 'copy-script', 'accept-invitation', 'decline-invitation',
    'invite-collaborator', 'save-member-role', 'remove-project-member', 'cancel-team-invitation',
    'create-user', 'delete-user'
  ]);
  viewRoot.querySelectorAll('[data-action]').forEach((button) => {
    if (writeActions.has(button.dataset.action)) button.disabled = true;
  });
}

/* Project library */
function renderProjects() {
  const projects = appState.projects || [];
  const workspace = appState.workspace || {};
  const totals = projects.reduce((acc, project) => {
    acc.episodes += Number(project.counts?.episodes || 0);
    acc.characters += Number(project.counts?.characters || 0);
    acc.assets += Number(project.counts?.assets || 0);
    return acc;
  }, { episodes: 0, characters: 0, assets: 0 });

  return `
    <div class="projects-page">
      <section class="projects-hero">
        <div class="projects-hero-copy">
          <span class="eyebrow">PROJECT LIBRARY · LOCAL STUDIO</span>
          <h1>${esc(workspace.title || '我的项目')}</h1>
          <p>${esc(workspace.description || '每个项目拥有独立的剧集、人物、资产和世界设定。')}</p>
          <div class="hero-actions">
            <button class="button button-primary" data-action="new-project">
              ${icon('plus')} 新建项目
            </button>
          </div>
        </div>
        <div class="projects-hero-orbit" aria-hidden="true">
          <span class="orbit-dot orbit-dot-a"></span>
          <span class="orbit-dot orbit-dot-b"></span>
          <div class="projects-total">
            <strong>${formatNumber(projects.length)}</strong>
            <span>PROJECTS</span>
          </div>
        </div>
      </section>

      <section class="project-totals" aria-label="项目总数据">
        <div><span>项目</span><strong>${formatNumber(projects.length)}</strong></div>
        <div><span>剧集</span><strong>${formatNumber(totals.episodes)}</strong></div>
        <div><span>人物</span><strong>${formatNumber(totals.characters)}</strong></div>
        <div><span>图片资产</span><strong>${formatNumber(totals.assets)}</strong></div>
      </section>

      <div class="section-heading project-section-heading">
        <div>
          <h2>我的项目</h2>
          <p>这里只显示当前账号自己的项目。Skill、热点、风格提示词和影调库为全站共享。</p>
        </div>
        <button class="button button-ghost compact" data-action="new-project">${icon('plus')} 新建项目</button>
      </div>

      ${projects.length === 0 ? `
        <section class="personal-empty-state">
          <div class="personal-empty-mark">∞</div>
          <div>
            <span class="eyebrow">PERSONAL PROJECT SPACE</span>
            <h2>你的项目空间还是空白的</h2>
            <p>${esc(appState.user?.displayName || appState.user?.username || '当前用户')}，这是你的独立项目总览。新建的项目只会出现在你的账号下，不会混入其他用户的项目。</p>
            <button class="button button-primary" data-action="new-project">${icon('plus')} 创建第一个项目</button>
          </div>
        </section>
      ` : ''}

      <div class="project-grid">
        ${projects.map(renderProjectCard).join('')}
        <button class="project-add-card" data-action="new-project">
          <span class="project-add-icon">${icon('plus')}</span>
          <strong>新建一个项目</strong>
          <span>独立管理剧集、人物与图片资产</span>
        </button>
      </div>
    </div>
  `;
}

function renderGroupPortal(groupKey) {
  const portal = GROUP_PORTALS[groupKey];
  if (!portal) return renderProjects();
  const projects = (appState.projects || []).filter((project) => (project.group || 'production') === groupKey);
  const totals = projects.reduce((acc, project) => {
    acc.episodes += Number(project.counts?.episodes || 0);
    acc.characters += Number(project.counts?.characters || 0);
    acc.assets += Number(project.counts?.assets || 0);
    return acc;
  }, { episodes: 0, characters: 0, assets: 0 });
  return `
    <div class="projects-page group-portal group-portal-${esc(groupKey)}">
      <section class="projects-hero group-portal-hero">
        <div class="projects-hero-copy">
          <span class="eyebrow">${esc(portal.eyebrow)}</span>
          <h1>${esc(portal.title)}</h1>
          <p>${esc(portal.summary)}</p>
          <div class="hero-actions">
            <button class="button button-primary" data-action="new-project" data-group="${esc(groupKey)}">${icon('plus')} 新建${esc(projectGroupLabel(groupKey))}项目</button>
          </div>
        </div>
        <div class="projects-hero-orbit" aria-hidden="true">
          <span class="orbit-dot orbit-dot-a"></span>
          <span class="orbit-dot orbit-dot-b"></span>
          <div class="projects-total">
            <strong>${formatNumber(projects.length)}</strong>
            <span>PROJECTS</span>
          </div>
        </div>
      </section>

      <section class="group-workstreams" aria-label="${esc(portal.title)}工作内容">
        <div class="section-heading">
          <div><h2>工作内容</h2><p>${esc(projectGroupLabel(groupKey))}的职责范围与协作边界。</p></div>
        </div>
        <div class="group-workstream-grid">
          ${portal.workstreams.map((item) => `
            <button class="group-workstream-card group-workstream-action" data-action="open-group-workstream" data-group="${esc(groupKey)}" data-view="${esc(item.view)}">
              <span class="group-workstream-icon">${icon(item.icon)}</span>
              <div><strong>${esc(item.title)}</strong><p>${esc(item.description)}</p><small>进入页面编辑 ${icon('arrow')}</small></div>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="project-totals" aria-label="${esc(portal.title)}数据">
        <div><span>项目</span><strong>${formatNumber(projects.length)}</strong></div>
        <div><span>剧集 / 任务</span><strong>${formatNumber(totals.episodes)}</strong></div>
        <div><span>人物</span><strong>${formatNumber(totals.characters)}</strong></div>
        <div><span>图片资产</span><strong>${formatNumber(totals.assets)}</strong></div>
      </section>

      <div class="section-heading project-section-heading">
        <div>
          <h2>${esc(projectGroupLabel(groupKey))}项目</h2>
          <p>这里仅显示属于${esc(projectGroupLabel(groupKey))}的项目；制片账号会自动加入新建项目团队。</p>
        </div>
        <button class="button button-ghost compact" data-action="new-project" data-group="${esc(groupKey)}">${icon('plus')} 新建项目</button>
      </div>

      ${projects.length === 0 ? `
        <section class="personal-empty-state group-empty-state">
          <div class="personal-empty-mark">${groupKey === 'technology' ? '⌘' : '◎'}</div>
          <div>
            <span class="eyebrow">GROUP PROJECT SPACE</span>
            <h2>还没有${esc(projectGroupLabel(groupKey))}项目</h2>
            <p>创建第一个项目后，它会固定归入${esc(projectGroupLabel(groupKey))}，并自动拉入全部制片账号。</p>
            <button class="button button-primary" data-action="new-project" data-group="${esc(groupKey)}">${icon('plus')} 创建第一个项目</button>
          </div>
        </section>
      ` : ''}

      <div class="project-grid">
        ${projects.map(renderProjectCard).join('')}
        <button class="project-add-card" data-action="new-project" data-group="${esc(groupKey)}">
          <span class="project-add-icon">${icon('plus')}</span>
          <strong>新建${esc(projectGroupLabel(groupKey))}项目</strong>
          <span>创建后自动归入当前项目组</span>
        </button>
      </div>
    </div>
  `;
}

function openGroupWorkstream(groupKey, view) {
  const projects = (appState.projects || []).filter((project) => (project.group || 'production') === groupKey);
  if (!projects.length) {
    toast(`请先创建一个${projectGroupLabel(groupKey)}项目`, 'error');
    return;
  }
  if (projects.length === 1) {
    openProject(projects[0].id, view);
    return;
  }
  showModal({
    title: '选择要进入的项目',
    subtitle: `请选择 ${NAV_META[view]?.title || '工作页面'} 所属的${projectGroupLabel(groupKey)}项目。`,
    submitLabel: '进入页面',
    body: `
      <div class="field">
        <label for="workstream-project-select">项目</label>
        <select id="workstream-project-select" name="projectId">
          ${projects.map((project) => `<option value="${esc(project.id)}">${esc(project.title)} · ${esc(projectGroupLabel(project.group))}</option>`).join('')}
        </select>
      </div>
    `,
    onSubmit: async (form) => {
      const projectId = String(new FormData(form).get('projectId') || '');
      if (projectId) await openProject(projectId, view);
    }
  });
}

function scheduledProjectMetrics(project = appState.project) {
  const schedule = project?.schedule || {};
  const creditEntries = Array.isArray(schedule.creditEntries) ? schedule.creditEntries : [];
  const workEntries = Array.isArray(schedule.editingEntries) ? schedule.editingEntries : [];
  return {
    compute: creditEntries.reduce((sum, entry) => sum + Number(entry.points || 0), 0),
    cost: creditEntries.reduce((sum, entry) => sum + Number(entry.rmb || 0), 0),
    workHours: workEntries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0),
    creditWorkHours: creditEntries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0),
    nodes: (schedule.days || []).reduce((sum, day) => sum + normalizedScheduleStages(day).length, 0)
  };
}

function renderGroupProjectHead({ eyebrow, title, description, actions = '' }) {
  const project = appState.project;
  const sectionNote = project?.sectionNotes?.[appState.view] || '';
  return `
    <header class="page-head group-project-head">
      <div>
        <span class="eyebrow">${esc(eyebrow)} · ${esc(project?.title || '')}</span>
        <h1>${esc(title)}</h1>
        <p>${esc(description)}</p>
      </div>
      <div class="page-head-actions">
        <span class="chip accent">${esc(projectGroupLabel(projectGroup(project)))}</span>
        <button class="button button-ghost compact" data-view="project-schedule">${icon('calendar')} 项目排期</button>
        <button class="button button-ghost compact" data-view="project-team">${icon('userPlus')} 邀请协作编辑</button>
        <button class="button button-ghost compact" data-action="edit-section-note" data-section="${esc(appState.view)}">${icon('edit')} 编辑本页说明</button>
        ${actions}
      </div>
    </header>
    ${sectionNote ? `<section class="project-section-note"><span class="eyebrow">PROJECT WORK NOTE</span><p>${esc(sectionNote)}</p></section>` : ''}
  `;
}

function renderTechDashboard() {
  const project = appState.project;
  if (!project) return renderProjects();
  const metrics = scheduledProjectMetrics(project);
  const workstreams = GROUP_PORTALS.technology.workstreams;
  return `
    <div class="group-project-page tech-project-page">
      ${renderGroupProjectHead({
        eyebrow: 'TECHNOLOGY DELIVERY CONTROL',
        title: '技术总览',
        description: '以应用层、调度系统和生产工作台为核心，管理模型服务、AIGC 流水线、算力成本、合规与私有化交付。'
      })}
      <section class="group-kpi-grid">
        <article><span>ELIGIBLE SERVICES</span><strong>04</strong><p>图像、视频、数字人音频、内容审核</p></article>
        <article><span>PIPELINE STAGES</span><strong>07</strong><p>从文案、配音、分镜到成片与审核</p></article>
        <article><span>COMPUTE UNITS</span><strong>${formatCreditNumber(metrics.compute)}</strong><p>当前排期记录的算力单位</p></article>
        <article><span>PEOPLE HOURS</span><strong>${formatCreditNumber(metrics.workHours)}h</strong><p>人员工作时长台账</p></article>
      </section>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>技术组核心产出</h2><p>不是从零训练基座模型，而是把模型、工具和业务流程做成可交付的生产系统。</p></div></div>
        <div class="group-workstream-grid">
          ${workstreams.map((item) => `
            <button class="group-workstream-card group-workstream-action" data-view="${esc(item.view)}">
              <span class="group-workstream-icon">${icon(item.icon)}</span>
              <div><strong>${esc(item.title)}</strong><p>${esc(item.description)}</p><small>打开可编辑页面 ${icon('arrow')}</small></div>
            </button>
          `).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>标准技术流程</h2><p>从需求评审到上线迭代的技术组项目路径。</p></div></div>
          <ol class="tech-process-list">
            ${['需求评审与交付定义', '模型 / API 方案选型', 'ComfyUI / 工作流原型', '推理服务与任务队列', '工作台与客户后台', '一致性调优与压测', '安全审核 / 私有化交付', '上线、监控与版本回滚'].map((item, index) => `<li><b>${formatNumber(index + 1)}</b><span>${esc(item)}</span></li>`).join('')}
          </ol>
        </section>
        <section class="group-section-card risk-panel">
          <div class="section-heading"><div><h2>高频风险雷达</h2><p>调研中出现频率最高、最容易影响交付的六类问题。</p></div></div>
          <div class="risk-list">
            ${TECH_RISK_ITEMS.slice(0, 4).map(([title, risk, action]) => `<article><strong>${esc(title)}</strong><span>${esc(risk)}</span><small>${esc(action)}</small></article>`).join('')}
          </div>
        </section>
      </div>
      <section class="group-note-banner">
        <span>${icon('spark')} 技术项目与剧本聚集项目已分离：技术项目不再显示剧集、人物、世界设定等影视创作页面，统一使用技术交付视图。</span>
      </section>
    </div>
  `;
}

function renderTechServices() {
  const serviceLayers = [
    ['模型推理服务层', '文生图 / 图生图 / 文生视频 / 图生视频 / TTS / ASR / 数字人 / 超分 / 抠图'],
    ['推理调度网关', '多模型路由、负载均衡、排队限速、权限、计费与灰度降级'],
    ['微调与版本流水线', 'LoRA、数据集清洗、自动打标、版本管理、A/B 切换与回滚'],
    ['生产流水线', '文案→字幕→配音→分镜→生成→修复→插帧→调色→合成→导出'],
    ['内部工作台', '提示词、参考图、参数模板、队列进度、预览下载与失败重试'],
    ['对外 SaaS / 私有化', '白标、权限隔离、客户后台、本地 GPU、离线安装和 API 开放平台']
  ];
  return `
    <div class="group-project-page tech-project-page">
      ${renderGroupProjectHead({ eyebrow: 'MODEL SERVICE CATALOG', title: '模型与服务', description: '把开源与第三方模型封装成稳定、可计费、可回滚的推理能力，并维护统一的服务目录。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>服务能力目录</h2><p>按图像、视频、数字人音频、内容审核四个方向组织。</p></div></div>
        <div class="tech-service-grid">
          ${TECH_SERVICE_CATALOG.map((group) => `
            <article class="tech-service-card">
              <span class="eyebrow">${esc(group.category)}</span>
              <div class="tech-pill-list">${group.items.map((item) => `<span>${esc(item)}</span>`).join('')}</div>
            </article>
          `).join('')}
        </div>
      </section>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>服务分层</h2><p>从模型到客户后台的完整产品化路径。</p></div></div>
        <div class="tech-layer-list">
          ${serviceLayers.map(([title, description], index) => `<article><b>${formatNumber(index + 1)}</b><div><strong>${esc(title)}</strong><p>${esc(description)}</p></div></article>`).join('')}
        </div>
      </section>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>推荐工具栈</h2><p>模型、后端、前端、容器、音视频与版本管理。</p></div></div>
        <div class="tech-stack-grid">
          ${[
            ['模型 / 算法', 'SDXL, Flux, ComfyUI, CogVideo, HunyuanVideo, SadTalker, CosyVoice'],
            ['推理加速', 'vLLM, TensorRT, ONNX Runtime, SGLang'],
            ['后端 / 队列', 'Python FastAPI, Go Gin, Redis, RabbitMQ, Celery'],
            ['前端工作台', 'Vue3 / React, React Flow, Video.js, 分片预览'],
            ['算力 / 运维', 'Docker, Kubernetes, DCGM, Prometheus, Grafana'],
            ['数据 / 版本', 'MySQL, MongoDB, MinIO, OSS / COS, Git, DVC']
          ].map(([title, tools]) => `<article><strong>${esc(title)}</strong><p>${esc(tools)}</p></article>`).join('')}
        </div>
      </section>
    </div>
  `;
}

function renderTechPipelines() {
  return `
    <div class="group-project-page tech-project-page">
      ${renderGroupProjectHead({ eyebrow: 'AIGC PRODUCTION PIPELINE', title: '生产流水线', description: '把零散模型串成编导、剪辑和客户都能使用的业务流程，并沉淀模板、参数和失败重试机制。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>标准 AIGC 成片链路</h2><p>每一步都需要状态、输入输出、版本和异常处理。</p></div></div>
        <div class="pipeline-flow">
          ${TECH_PIPELINE_STEPS.map(([number, title, description]) => `<article><b>${esc(number)}</b><strong>${esc(title)}</strong><p>${esc(description)}</p></article>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>内部工作台</h2><p>给编导、剪辑、商务和客户使用的统一入口。</p></div></div>
          <div class="tech-check-list">
            ${['提示词与参考图上传', '模型 / 参数 / 画幅 / 时长选择', '任务排队、进度、预览和失败重试', '分镜批量生成与数字人口播', '批量换商品图 / 短视频', '素材标签、版本、版权和下载权限', '品牌模板与客户白标'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}
          </div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>常见坑位</h2><p>流水线设计必须先处理失败，而不是假设模型永远稳定。</p></div></div>
          <div class="risk-list compact">
            ${TECH_RISK_ITEMS.slice(0, 3).map(([title, risk, action]) => `<article><strong>${esc(title)}</strong><span>${esc(risk)}</span><small>${esc(action)}</small></article>`).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderTechOperations() {
  const project = appState.project;
  const metrics = scheduledProjectMetrics(project);
  return `
    <div class="group-project-page tech-project-page">
      ${renderGroupProjectHead({ eyebrow: 'TASK QUEUE & GPU OPERATIONS', title: '任务与算力', description: '慢任务异步化，统一管理队列、GPU、模型版本、文件链路和成本。' })}
      <section class="group-kpi-grid">
        <article><span>COMPUTE UNITS</span><strong>${formatCreditNumber(metrics.compute)}</strong><p>算力消耗表累计</p></article>
        <article><span>MODEL HOURS</span><strong>${formatCreditNumber(metrics.creditWorkHours)}h</strong><p>消耗记录中的工作小时</p></article>
        <article><span>PEOPLE HOURS</span><strong>${formatCreditNumber(metrics.workHours)}h</strong><p>人员工时表累计</p></article>
        <article><span>COST</span><strong>¥${formatCreditNumber(metrics.cost)}</strong><p>第三方平台与算力费用</p></article>
      </section>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>运行监控框架</h2><p>模型服务、任务、GPU 和文件链路必须统一可观察。</p></div><button class="button button-primary compact" data-view="project-schedule">${icon('calendar')} 打开排期与消耗</button></div>
        <div class="tech-operation-grid">
          ${TECH_OPERATION_METRICS.map((item) => `<article><span>${esc(item.label)}</span><strong>${esc(item.value)}</strong><p>${esc(item.description)}</p></article>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>队列与重试</h2><p>AI 任务不能同步等待，失败必须可恢复。</p></div></div>
          <div class="tech-check-list">${['任务优先级与限速', '超时 / 重试 / 断点续跑', '失败任务与人工重排', '模型服务健康心跳', '显存与并发上限', '上传→推理→后处理文件校验'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>成本控制</h2><p>从“能用”进入“可规模化交付”。</p></div></div>
          <div class="tech-check-list">${['模型量化与推理加速', '冷热模型与闲时调度', '第三方 API / 本地 GPU 对比', '按客户项目核算单位成本', '缓存重复提示词与素材', '失败任务成本回收'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div>
        </section>
      </div>
    </div>
  `;
}

function renderTechSecurity() {
  return `
    <div class="group-project-page tech-project-page">
      ${renderGroupProjectHead({ eyebrow: 'SECURITY · RIGHTS · COMPLIANCE', title: '安全与合规', description: '商用 AIGC 的红线：训练素材、模型许可、数字人授权、内容安全与输出条款。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>风险矩阵</h2><p>技术组需要把合规检查变成流水线节点，而不是交付前补材料。</p></div></div>
        <div class="risk-matrix">
          ${TECH_RISK_ITEMS.map(([title, risk, action]) => `<article><strong>${esc(title)}</strong><p>${esc(risk)}</p><small>${esc(action)}</small></article>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>上线前检查</h2><p>每个客户项目与私有化包都要逐项确认。</p></div></div>
          <div class="tech-check-list">${['模型权重与自定义节点许可', '训练数据 / LoRA / 素材来源', '数字人肖像与声音授权', '生成内容安全审核', '敏感行业与换脸限制', '输出商用条款与免责声明', '日志留痕与人工复核'].map((item) => `<span>${icon('shield')}${esc(item)}</span>`).join('')}</div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>数据边界</h2><p>客户素材、模型、成片与日志不能混用。</p></div></div>
          <div class="tech-data-flow">${['客户素材', '权限隔离', '推理任务', '内容审核', '成片存储', '交付与留痕'].map((item, index) => `<div><b>${formatNumber(index + 1)}</b><span>${esc(item)}</span></div>`).join('')}</div>
        </section>
      </div>
    </div>
  `;
}

function renderTechDelivery() {
  return `
    <div class="group-project-page tech-project-page">
      ${renderGroupProjectHead({ eyebrow: 'PRIVATE DEPLOYMENT & UAT', title: '交付与验收', description: '面向内部工具、客户定制与 SaaS / 私有化项目的交付物、验收和运维边界。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>标准交付包</h2><p>不只交付代码，还要交付可维护、可验证、可移交的系统。</p></div></div>
        <div class="tech-delivery-grid">
          ${[
            ['工作流模板', 'ComfyUI / 节点 / 参数 / 品牌模板与样例输入'],
            ['模型与服务清单', '模型版本、权重、许可、推理服务和 API 文档'],
            ['部署包', '容器镜像、环境矩阵、Conda / CUDA / 离线安装说明'],
            ['验收样例', '标准输入、预期输出、边界样例与质量阈值'],
            ['运维资料', '监控指标、告警、日志、备份、回滚和故障处理'],
            ['合规材料', '素材来源、授权、内容审核、输出条款与人工复核记录']
          ].map(([title, description]) => `<article><strong>${esc(title)}</strong><p>${esc(description)}</p></article>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>私有化验收</h2><p>客户环境常见问题必须在安装前确认。</p></div></div>
          <div class="tech-check-list">${['GPU 型号 / 显存 / 驱动 / CUDA', 'Docker / Kubernetes / 网络与端口', '本地存储、对象存储与带宽', '离线运行与许可证校验', '白标、账号权限与客户后台', 'UAT 样例与性能基线', '升级、备份和回滚演练'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>交付里程碑</h2><p>直接进入排期维护具体日期与负责人。</p></div></div>
          <ol class="tech-process-list">${['需求与方案冻结', '工作流原型验收', '推理服务联调', '工作台验收', '压测与安全审核', '私有化 UAT', '上线与培训', '版本迭代'].map((item, index) => `<li><b>${formatNumber(index + 1)}</b><span>${esc(item)}</span></li>`).join('')}</ol>
          <button class="button button-primary compact" data-view="project-schedule">${icon('calendar')} 打开技术排期</button>
        </section>
      </div>
    </div>
  `;
}

function renderOpsDashboard() {
  const metrics = scheduledProjectMetrics(appState.project);
  return `
    <div class="group-project-page ops-project-page">
      ${renderGroupProjectHead({ eyebrow: 'AIGC CONTENT OPERATIONS', title: '运营总览', description: '参考云隐科技等 AIGC 内容智造团队的业务结构，把项目经营、内容生产、渠道分发、用户增长和数据复盘放进同一套运营视图。' })}
      <section class="group-kpi-grid ops-kpis">
        <article><span>CONTENT STAGES</span><strong>06</strong><p>选题、产能、审核、排期、观察、复盘</p></article>
        <article><span>SCHEDULED NODES</span><strong>${formatNumber(metrics.nodes)}</strong><p>当前排期节点总数</p></article>
        <article><span>RESOURCE UNITS</span><strong>${formatCreditNumber(metrics.compute)}</strong><p>资源与渠道消耗记录</p></article>
        <article><span>PEOPLE HOURS</span><strong>${formatCreditNumber(metrics.workHours)}h</strong><p>运营人员工作时长</p></article>
      </section>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>运营工作台</h2><p>从内容生产到用户资产的完整运营闭环。</p></div></div>
        <div class="group-workstream-grid">
          ${GROUP_PORTALS.operations.workstreams.map((item) => `<button class="group-workstream-card group-workstream-action" data-view="${esc(item.view)}"><span class="group-workstream-icon">${icon(item.icon)}</span><div><strong>${esc(item.title)}</strong><p>${esc(item.description)}</p><small>打开可编辑页面 ${icon('arrow')}</small></div></button>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>内容运营日历</h2><p>不是发布时间表，而是选题来源、产能和渠道约束的统一排期。</p></div></div>
          <div class="ops-stage-list">${OPS_CONTENT_STAGES.map((stage, index) => `<article><b>${formatNumber(index + 1)}</b><div><strong>${esc(stage.title)}</strong><p>${esc(stage.description)}</p></div></article>`).join('')}</div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>核心判断</h2><p>排期不能只看计划完成率。</p></div></div>
          <div class="ops-principles">${['单位生产时间产出的有效行为', '自然流量占比', '内容 30 天后剩余流量', '从访问到目标动作的转化路径', '阻塞环节与真实占用工时'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div>
        </section>
      </div>
    </div>
  `;
}

function renderOpsManagement() {
  const project = appState.project;
  const metrics = scheduledProjectMetrics(project);
  const milestoneDays = (project.schedule?.days || [])
    .map((day) => ({ day, stages: normalizedScheduleStages(day) }))
    .filter((item) => item.stages.length)
    .slice(0, 10);
  return `
    <div class="group-project-page ops-project-page">
      ${renderGroupProjectHead({
        eyebrow: 'PROJECT OPERATIONS CONTROL',
        title: '项目经营与排期',
        description: '围绕里程碑、资源协调、交付节奏和跨组依赖经营运营项目，并把排期、积分消耗与人员工时统一导出。',
        actions: `<button class="button button-primary compact" data-action="export-schedule-excel">${icon('download')} 导出 Excel</button>`
      })}
      <section class="group-kpi-grid ops-kpis">
        <article><span>SCHEDULED NODES</span><strong>${formatNumber(metrics.nodes)}</strong><p>排期节点总数</p></article>
        <article><span>POINTS</span><strong>${formatCreditNumber(metrics.compute)}</strong><p>积分消耗累计</p></article>
        <article><span>PEOPLE HOURS</span><strong>${formatCreditNumber(metrics.workHours)}h</strong><p>人员工作时长</p></article>
        <article><span>COST</span><strong>¥${formatCreditNumber(metrics.cost)}</strong><p>渠道与资源费用</p></article>
      </section>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>经营工作拆解</h2><p>四个固定管理动作，均可进入项目排期继续维护具体日期和负责人。</p></div></div>
        <div class="ops-management-grid">
          ${[
            ['里程碑管理', '立项、内容上线、活动、复盘和交付节点', '明确负责人、验收标准与依赖'],
            ['资源协调', '人力、素材、渠道、预算、外部供应商', '记录产能上限和阻塞原因'],
            ['交付节奏', '日更、周更、活动节奏和发布窗口', '避免排满日历但无法稳定交付'],
            ['跨组项目管理', '制作、技术、商务、客户和渠道协作', '统一版本、验收和反馈路径']
          ].map(([title, scope, action], index) => `<article><b>${formatNumber(index + 1)}</b><div><strong>${esc(title)}</strong><p>${esc(scope)}</p><small>${esc(action)}</small></div></article>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>近期里程碑</h2><p>来自当前项目排期多节点数据。</p></div><button class="button button-ghost compact" data-view="project-schedule">${icon('calendar')} 编辑排期</button></div>
          <div class="ops-milestone-list">
            ${milestoneDays.length ? milestoneDays.map(({ day, stages }) => `<article><time>${esc(day.date.slice(5))}</time><div><strong>${stages.map((stage) => scheduleStage(stage).short).join(' · ')}</strong><p>${esc(day.detail || day.note || '待补充节点说明')}</p></div></article>`).join('') : '<span class="credit-empty">还没有排期节点，请先进入项目排期。</span>'}
          </div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>消耗与工时</h2><p>积分、费用和人员工时都会进入同一个 Excel。</p></div></div>
          <div class="ops-export-checklist">
            ${['项目排期与多节点', '积分消耗明细', '平台 / 渠道汇总', '人员工作时长', '费用与成本', '跨组交付备注'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}
          </div>
          <div class="ops-export-actions">
            <button class="button button-primary" data-action="export-schedule-excel">${icon('download')} 导出完整 Excel</button>
            <button class="button button-ghost" data-view="project-team">${icon('userPlus')} 邀请协作编辑</button>
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderOpsContent() {
  return `
    <div class="group-project-page ops-project-page">
      ${renderGroupProjectHead({ eyebrow: 'CONTENT OPERATIONS & PUBLISHING', title: '内容运营与发布', description: '把选题、关键词、产能、生产、审核、发布计划和账号矩阵统一到内容运营日历中。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>内容生产链路</h2><p>每个内容任务都要记录负责人、预计工时、实际工时和阻塞原因。</p></div><button class="button button-primary compact" data-view="project-schedule">${icon('calendar')} 打开内容排期</button></div>
        <div class="ops-content-flow">${['选题池', '关键词 / 受众', '初稿 / 素材', '审核 / 定稿', '渠道排期', '发布执行', '7 天观察', '30 天复盘'].map((item, index) => `<article><b>${formatNumber(index + 1)}</b><strong>${esc(item)}</strong></article>`).join('')}</div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card">
          <div class="section-heading"><div><h2>选题评估字段</h2><p>决定一个选题是否值得投入生产资源。</p></div></div>
          <div class="tech-check-list">${['来源与目标人群', '搜索意图与关键词', '业务价值与优先级', '预计人日 / 素材成本', '渠道窗口与发布版本', '竞品与重复主题检查', '行动号召与转化目标'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div>
        </section>
        <section class="group-section-card">
          <div class="section-heading"><div><h2>产能约束</h2><p>小团队尤其要避免“排满日历但无法稳定交付”。</p></div></div>
          <div class="ops-capacity-grid">${[['本周可生产', '12 条'], ['待审核', '5 条'], ['发布窗口', '7 个'], ['阻塞项', '2 个']].map(([label, value]) => `<article><span>${esc(label)}</span><strong>${esc(value)}</strong></article>`).join('')}</div>
        </section>
      </div>
    </div>
  `;
}

function renderOpsGrowth() {
  return `
    <div class="group-project-page ops-project-page">
      ${renderGroupProjectHead({ eyebrow: 'AUDIENCE & COMMUNITY OPERATIONS', title: '用户与社群运营', description: '从内容曝光延伸到用户反馈、社群维护、协作沟通、口碑管理、活动执行和私域转化。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>增长漏斗</h2><p>不要只看访问量，要追踪到有效咨询、表单或成交。</p></div></div>
        <div class="ops-funnel">${['内容曝光', '点击进入', '有效阅读 / 观看', '关注 / 加社群', '咨询 / 表单', '成交 / 复购'].map((item, index) => `<article style="--level:${index}"><b>${formatNumber(index + 1)}</b><span>${esc(item)}</span></article>`).join('')}</div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card"><div class="section-heading"><div><h2>社群与用户运营</h2><p>把评论区、私信、社群和客户反馈形成可追踪的运营动作。</p></div></div><div class="tech-check-list">${['首小时评论维护', '高频问题整理', '用户反馈标签', '社群活动与直播预告', '私域承接与跟进', '口碑与异常反馈'].map((item) => `<span>${icon('users')}${esc(item)}</span>`).join('')}</div></section>
        <section class="group-section-card"><div class="section-heading"><div><h2>活动 / 投放复盘</h2><p>以目标、预算、素材、渠道和负责人管理活动。</p></div></div><div class="tech-check-list">${['活动目标与人群', '预算与资源上限', '素材与渠道版本', '发布节奏与负责人', '过程数据与异常', '后续跟进与复用'].map((item) => `<span>${icon('flame')}${esc(item)}</span>`).join('')}</div></section>
      </div>
    </div>
  `;
}

function renderOpsData() {
  return `
    <div class="group-project-page ops-project-page">
      ${renderGroupProjectHead({ eyebrow: 'DATA & GROWTH REVIEW', title: '数据与增长复盘', description: '围绕热点洞察、数据监控、生产质量、增长转化、投放实验和内容生命周期建立复盘口径。' })}
      <section class="group-section-card">
        <div class="section-heading"><div><h2>核心指标口径</h2><p>看板旁边保留口径说明和异常备注，避免“数字正确但没有解释”。</p></div></div>
        <div class="ops-metric-table">
          ${OPS_METRICS.map(([dimension, metrics, purpose]) => `<article><strong>${esc(dimension)}</strong><span>${esc(metrics)}</span><p>${esc(purpose)}</p></article>`).join('')}
        </div>
      </section>
      <div class="group-two-column">
        <section class="group-section-card"><div class="section-heading"><div><h2>7 天观察</h2><p>识别内容质量和分发问题。</p></div></div><div class="tech-check-list">${['曝光 / 点击 / 互动', '完播或阅读深度', '排名与推荐变化', '咨询 / 表单 / 成交', '异常流量与评论', '是否需要二次分发'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div></section>
        <section class="group-section-card"><div class="section-heading"><div><h2>30 天复盘</h2><p>决定更新、合并、复用还是淘汰。</p></div></div><div class="tech-check-list">${['自然流量占比', '30 天后剩余流量', '单位生产时间有效行为', '主题竞争与重复', '更新 / 合并 / 删除', '下月选题与产能调整'].map((item) => `<span>${icon('flame')}${esc(item)}</span>`).join('')}</div></section>
      </div>
      <section class="group-section-card">
        <div class="section-heading"><div><h2>复盘异常备注</h2><p>排期表中的备注应记录阻塞、质量问题和渠道执行错误。</p></div></div>
        <div class="risk-list compact">${OPS_RISK_ITEMS.map(([title, risk, action]) => `<article><strong>${esc(title)}</strong><span>${esc(risk)}</span><small>${esc(action)}</small></article>`).join('')}</div>
      </section>
    </div>
  `;
}

function renderOpsDelivery() {
  return `
    <div class="group-project-page ops-project-page">
      ${renderGroupProjectHead({ eyebrow: 'DELIVERY & COLLABORATION', title: '交付与协作', description: '面向客户项目、账号矩阵和内容交付的协作清单。' })}
      <div class="group-two-column">
        <section class="group-section-card"><div class="section-heading"><div><h2>客户 / 项目管理</h2><p>项目目标、渠道、版本、发布窗口和责任人要能在同一处查看。</p></div></div><div class="tech-check-list">${['客户与项目目标', '账号 / 渠道矩阵', '内容版本与发布链接', '品牌与素材规范', '审批与修改边界', '交付日期与复盘计划'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div></section>
        <section class="group-section-card"><div class="section-heading"><div><h2>运营交付清单</h2><p>避免内容发布后找不到版本、指标口径或反馈记录。</p></div></div><div class="tech-check-list">${['内容源文件与成片', '标题 / 封面 / 配图', '发布文案与行动号召', '渠道与发布时间记录', '数据快照与复盘报告', '更新 / 合并 / 淘汰记录'].map((item) => `<span>${icon('check')}${esc(item)}</span>`).join('')}</div></section>
      </div>
      <section class="group-note-banner"><span>${icon('calendar')} 运营项目同样支持项目排期多选节点、资源消耗与人员工时记录；制片账号会自动加入项目团队。</span></section>
    </div>
  `;
}

function renderProjectCard(project) {
  const progress = Number(project.counts?.progress || 0);
  return `
    <article class="project-card" data-project-card="${esc(project.id)}">
      <button class="project-card-main" data-action="open-project" data-id="${esc(project.id)}">
        <div class="project-card-cover">
          <img src="${esc(imageOrPlaceholder(project.coverImageUrl))}" alt="${esc(project.title)}封面" loading="lazy" />
          <span class="project-progress-badge project-progress-${esc(projectProgressMeta(project).short)}">${esc(projectProgressTag(project))}</span>
          <div class="project-card-cover-copy">
            <span>${esc(project.englishTitle || project.genre || 'PROJECT')}</span>
          </div>
        </div>
        <div class="project-card-body">
          <div class="project-card-title-row">
            <h3>${esc(project.title)}</h3>
            <span class="project-enter-arrow">${icon('arrow')}</span>
          </div>
          <p>${esc(truncate(project.logline || project.subtitle || '这个项目还没有一句话梗概。', 110))}</p>
          <div class="project-card-metrics">
            <span><b>${formatNumber(project.counts?.episodes || 0)}</b> 剧集</span>
            <span><b>${formatNumber(project.counts?.characters || 0)}</b> 人物</span>
            <span><b>${formatNumber(project.counts?.assets || 0)}</b> 图片</span>
            ${(project.group || 'production') !== 'production' ? `<span class="project-group-chip">${esc(project.groupLabel || projectGroupLabel(project.group))}</span>` : ''}
            <span class="project-role-chip">${esc(projectRoleLabel(project.myRole))}</span>
          </div>
          <div class="project-progress-line">
            <span style="width:${progress}%"></span>
          </div>
        </div>
      </button>
      <footer class="project-card-footer">
        <div class="project-card-footer-copy"><span>${formatDate(project.updatedAt, true)} 更新 · ${progress}%</span></div>
        <div class="project-progress-control">
          <span>项目进展</span>
          ${canEditProjectProgress(project)
            ? `<select data-project-progress data-id="${esc(project.id)}" aria-label="编辑项目进展">${projectProgressOptionsHtml(projectProgressTag(project))}</select>`
            : `<strong class="project-progress-readonly project-progress-${esc(projectProgressMeta(project).short)}">${esc(projectProgressTag(project))}</strong>`}
        </div>
        ${project.isOwner ? `<button class="icon-button danger" data-action="delete-project" data-id="${esc(project.id)}" title="删除项目">${icon('trash')}</button>` : ''}
      </footer>
    </article>
  `;
}

async function refreshInvitationsNow() {
  const button = document.querySelector('[data-action="refresh-invitations"]');
  setBusy(button, true, '刷新中…');
  try {
    await loadInvitations();
    render();
    toast('邀请列表已刷新');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(button, false);
  }
}

async function respondToInvitation(id, action) {
  try {
    const payload = await api(`/api/invitations/${encodeURIComponent(id)}/${action}`, { method: 'POST' });
    await loadWorkspace();
    await loadInvitations();
    if (action === 'accept') {
      await goProjects();
      toast(`已接受邀请，加入「${payload.projectTitle}」`);
    } else {
      render();
      toast('已拒绝项目邀请');
    }
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function searchCollaborators(event) {
  event.preventDefault();
  if (!appState.project) return;
  const form = event.currentTarget;
  const query = String(new FormData(form).get('query') || '').trim();
  if (!query) return toast('请输入用户名或显示名称', 'error');
  const button = form.querySelector('[type="submit"]');
  setBusy(button, true, '搜索中…');
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/collaborators/search?q=${encodeURIComponent(query)}`);
    appState.teamSearchResults = payload.users;
    render();
    if (!payload.users.length) toast('没有找到可邀请的用户', 'error');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(button, false);
  }
}

async function inviteCollaborator(userId) {
  if (!appState.project) return;
  const row = document.querySelector(`[data-team-search-user="${CSS.escape(userId)}"]`);
  const button = row?.querySelector('[data-action="invite-collaborator"]');
  setBusy(button, true, '发送中…');
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/invitations`, {
      method: 'POST',
      body: JSON.stringify({ userId })
    });
    await loadTeam(appState.project.id);
    render();
    toast('协作邀请已发送，等待对方接受');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(button, false);
  }
}

async function saveTeamMemberRole(userId) {
  if (!appState.project) return;
  const select = document.querySelector(`[data-member-role="${CSS.escape(userId)}"]`);
  if (!select) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/members/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ role: select.value })
    });
    await loadTeam(appState.project.id);
    render();
    toast('成员职位已更新');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function removeProjectMember(userId) {
  if (!appState.project) return;
  const member = appState.teamData?.members.find((item) => item.userId === userId);
  const name = member?.user?.displayName || member?.user?.username || '该成员';
  if (!window.confirm(`确定将「${name}」移出项目团队吗？`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/members/${encodeURIComponent(userId)}`, { method: 'DELETE' });
    await loadTeam(appState.project.id);
    render();
    toast('成员已移除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function cancelTeamInvitation(invitationId) {
  if (!appState.project) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/invitations/${encodeURIComponent(invitationId)}`, { method: 'DELETE' });
    await loadTeam(appState.project.id);
    render();
    toast('邀请已取消');
  } catch (error) {
    toast(error.message, 'error');
  }
}

/* Collaboration invitations and project team */
function roleOptionsHtml(selected = 'screenwriter') {
  return PROJECT_ROLE_OPTIONS.map((role) => `<option value="${esc(role.key)}" ${role.key === selected ? 'selected' : ''}>${esc(role.label)}</option>`).join('');
}

function renderInvitations() {
  const invitations = appState.invitations || [];
  return `
    <div class="invitations-page">
      <header class="page-head">
        <div>
          <span class="eyebrow">PROJECT COLLABORATION</span>
          <h1>协作邀请</h1>
          <p>导演或制片邀请你加入项目后，邀请会出现在这里。只有接受邀请后，项目才会进入你的项目总览。</p>
        </div>
        <div class="page-head-actions"><button class="button button-ghost compact" data-action="refresh-invitations">${icon('mail')} 刷新邀请</button></div>
      </header>

      ${invitations.length ? `<div class="invitation-list">${invitations.map(renderInvitationCard).join('')}</div>` : `
        <div class="empty-state invitation-empty">
          <div><strong>暂时没有待处理邀请</strong><span>收到项目协作邀请后，会在这里选择接受或拒绝。</span></div>
        </div>
      `}
    </div>
  `;
}

function renderInvitationCard(invitation) {
  return `
    <article class="invitation-card" data-invitation-id="${esc(invitation.id)}">
      <div class="invitation-icon">${icon('userPlus')}</div>
      <div class="invitation-copy">
        <span class="eyebrow">PROJECT INVITATION</span>
        <h2>${esc(invitation.projectTitle)}</h2>
        <p>${esc(invitation.projectLogline || '邀请你加入项目协作。')}</p>
        <div class="invitation-meta">
          <span class="chip accent">${esc(invitation.roleLabel)}</span>
          <span>邀请人：${esc(invitation.inviter?.displayName || invitation.inviter?.username || '项目管理者')}</span>
          <span>${esc(formatDate(invitation.createdAt))}</span>
        </div>
      </div>
      <div class="invitation-actions">
        <button class="button button-primary compact" data-action="accept-invitation" data-id="${esc(invitation.id)}">${icon('check')} 接受邀请</button>
        <button class="button button-ghost compact" data-action="decline-invitation" data-id="${esc(invitation.id)}">拒绝</button>
      </div>
    </article>
  `;
}

function renderProjectTeam() {
  const project = appState.project;
  if (!project) return renderProjects();
  const team = appState.teamData;
  if (!team) {
    return `<div class="empty-state"><div><strong>正在读取项目团队</strong><span>请稍后刷新。</span></div></div>`;
  }
  const members = team.members || [];
  const pending = team.invitations || [];
  const canManage = Boolean(team.canManage);
  const results = appState.teamSearchResults || [];
  return `
    <div class="team-page">
      <header class="page-head team-page-head">
        <div>
          <span class="eyebrow">PROJECT TEAM · ${esc(project.title)}</span>
          <h1>项目团队</h1>
          <p>每个成员使用账号注册时选择的职业身份。项目内不再单独设置职位；项目创建者、制片和导演可以管理团队。</p>
        </div>
        <div class="page-head-actions">
          <span class="chip ${canManage ? 'accent' : 'teal'}">我的身份：${esc(team.myRoleLabel || professionalRoleLabel(appState.user?.professionalRole))}</span>
        </div>
      </header>

      ${canManage ? `
        <section class="team-invite-panel">
          <div class="team-panel-head">
            <div><span class="eyebrow">INVITE COLLABORATOR</span><h2>邀请协作人</h2><p>按用户名搜索已有账号，直接发送邀请。对方加入后使用其账号职业身份。</p></div>
          </div>
          <form id="team-search-form" class="team-search-form">
            <label class="search-field"><span data-icon="search"></span><input name="query" type="search" placeholder="输入用户名或显示名称" autocomplete="off" /></label>
            <button class="button button-primary compact" type="submit">${icon('search')} 搜索用户</button>
          </form>
          ${results.length ? `<div class="team-search-results">${results.map(renderTeamSearchResult).join('')}</div>` : ''}
        </section>
      ` : `
        <section class="team-readonly-note">
          ${icon('shield')}
          <div><strong>团队管理只对项目创建者、制片和导演开放</strong><span>你仍然可以和其他成员一起编辑项目内容。</span></div>
        </section>
      `}

      <section class="team-section">
        <div class="section-heading"><div><h2>当前成员</h2><p>${members.length} 人已加入项目</p></div></div>
        <div class="team-member-list">
          ${members.map((member) => renderTeamMember(member, team)).join('')}
        </div>
      </section>

      <section class="team-section">
        <div class="section-heading"><div><h2>待处理邀请</h2><p>邀请需对方同意后才会成为项目成员</p></div></div>
        ${pending.length ? `<div class="team-pending-list">${pending.map(renderTeamPendingInvitation).join('')}</div>` : `
          <div class="empty-state team-empty"><div><strong>没有待处理邀请</strong><span>${canManage ? '搜索用户名开始邀请协作人。' : '暂无邀请。'}</span></div></div>
        `}
      </section>

      <section class="team-role-guide">
        <span class="eyebrow">IDENTITY GUIDE</span>
        <div class="team-role-grid">
          ${PROJECT_ROLE_OPTIONS.map((role) => `<div class="team-role-item"><span class="chip ${role.key === 'producer' || role.key === 'director' ? 'accent' : 'muted'}">${esc(role.label)}</span><p>${esc(role.description)}</p></div>`).join('')}
        </div>
      </section>
    </div>
  `;
}

function renderTeamSearchResult(user) {
  return `
    <article class="team-search-result" data-team-search-user="${esc(user.id)}">
      <div class="team-user-avatar">${esc((user.displayName || user.username).slice(0, 1).toUpperCase())}</div>
      <div class="team-user-copy"><strong>${esc(user.displayName || user.username)}</strong><span>@${esc(user.username)} · ${esc(user.professionalRoleLabel || professionalRoleLabel(user.professionalRole))}</span></div>
      <span class="chip ${user.professionalRole === 'producer' || user.professionalRole === 'director' ? 'accent' : 'muted'}">${esc(user.professionalRoleLabel || professionalRoleLabel(user.professionalRole))}</span>
      <button class="button button-primary compact" data-action="invite-collaborator" data-id="${esc(user.id)}">${icon('userPlus')} 发送邀请</button>
    </article>
  `;
}

function renderTeamMember(member, team) {
  const user = member.user || { displayName: member.userId, username: member.userId };
  const canEdit = team.canManage && !member.isOwner;
  return `
    <article class="team-member-card">
      <div class="team-user-avatar">${esc((user.displayName || user.username).slice(0, 1).toUpperCase())}</div>
      <div class="team-user-copy">
        <strong>${esc(user.displayName || user.username)} ${member.isOwner ? '<em>项目创建者</em>' : ''}</strong>
        <span>@${esc(user.username)} · 加入于 ${esc(formatDate(member.joinedAt))}</span>
      </div>
      <span class="chip ${member.role === 'producer' || member.role === 'director' ? 'accent' : 'muted'}">${esc(user.professionalRoleLabel || member.roleLabel)}</span>
      ${canEdit ? `
        <button class="icon-button danger" data-action="remove-project-member" data-id="${esc(member.userId)}" title="移除成员">${icon('trash')}</button>
      ` : '<span class="team-lock-label">项目创建者</span>'}
    </article>
  `;
}

function renderTeamPendingInvitation(invitation) {
  return `
    <article class="team-pending-card" data-team-invitation="${esc(invitation.id)}">
      <div class="team-user-avatar pending">${esc((invitation.invitee?.displayName || invitation.invitee?.username || '?').slice(0, 1).toUpperCase())}</div>
      <div class="team-user-copy"><strong>${esc(invitation.invitee?.displayName || invitation.invitee?.username || '受邀用户')}</strong><span>@${esc(invitation.invitee?.username || '')} · ${esc(invitation.invitee?.professionalRoleLabel || invitation.roleLabel)} · 等待接受</span></div>
      <span class="chip muted">${esc(formatDate(invitation.createdAt))}</span>
      ${appState.teamData.canManage ? `<button class="text-button" data-action="cancel-team-invitation" data-id="${esc(invitation.id)}">取消邀请</button>` : ''}
    </article>
  `;
}

/* Analytics dashboards */
function analyticsBarChart(items, valueKey, labelKey = 'name', unit = '', color = 'teal') {
  const rows = (items || []).filter((item) => Number(item[valueKey]) > 0);
  if (!rows.length) return '<div class="analytics-empty">暂无数据</div>';
  const max = Math.max(...rows.map((item) => Number(item[valueKey]) || 0), 1);
  return `<div class="analytics-bars">${rows.map((item) => {
    const value = Number(item[valueKey]) || 0;
    return `<div class="analytics-bar-row">
      <span title="${esc(item[labelKey] || '')}">${esc(item[labelKey] || '未记录')}</span>
      <div class="analytics-bar-track"><i class="analytics-bar-${esc(color)}" style="width:${Math.max(2, value / max * 100)}%"></i></div>
      <strong>${formatCreditNumber(value)}${esc(unit)}</strong>
    </div>`;
  }).join('')}</div>`;
}

function analyticsDailyChart(days) {
  const rows = days || [];
  if (!rows.length) return '<div class="analytics-empty">暂无每日积分记录</div>';
  const max = Math.max(...rows.map((item) => Number(item.points) || 0), 1);
  return `<div class="analytics-day-chart">${rows.map((item) => `
    <div class="analytics-day-column" title="${esc(item.date)} · ${formatCreditNumber(item.points)} 积分">
      <strong>${formatCreditNumber(item.points)}</strong>
      <i style="height:${Math.max(4, Number(item.points) / max * 100)}%"></i>
      <span>${esc(String(item.date || '').slice(5))}</span>
    </div>
  `).join('')}</div>`;
}

function formatAnalyticsTimestamp(value) {
  if (!value) return '尚未汇总';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '尚未汇总';
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

function renderAnalyticsProblem(title, retryAction) {
  if (appState.analyticsLoading) {
    return `<div class="empty-state"><div><strong>正在汇总${esc(title)}</strong><span>正在读取项目台账并生成本地汇总，请稍候…</span></div></div>`;
  }
  return `
    <div class="analytics-page">
      <header class="page-head analytics-head"><div><span class="eyebrow">DATA DIAGNOSTICS</span><h1>${esc(title)}</h1><p>数据暂时无法读取。</p></div></header>
      <section class="analytics-error-card">
        <div>
          <strong>${esc(appState.analyticsError || '数据看板暂时没有可用数据')}</strong>
          <p>如果提示“接口不存在”，通常是因为桌面程序仍在使用旧后台。请完全退出制作台后重新启动；Windows 版请安装最新安装包。</p>
        </div>
        <button class="button button-primary compact" data-action="${esc(retryAction)}">${icon('spark')} 重新汇总</button>
      </section>
    </div>
  `;
}

function renderAnalyticsInsight(data) {
  const insight = data?.insight;
  if (!insight) return '';
  const statusLabel = insight.status === 'ok'
    ? `本地大模型 · ${insight.model || 'Ollama'}`
    : insight.status === 'fallback'
      ? '台账汇总 · 本地模型暂不可用'
      : '台账汇总';
  const list = (items, className = '') => (items || []).length
    ? `<ul class="analytics-insight-list ${className}">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
    : '';
  return `
    <section class="analytics-insight-card">
      <header>
        <div><span class="eyebrow">LOCAL INTELLIGENCE</span><h2>${esc(insight.headline || '智能汇总')}</h2></div>
        <span class="analytics-llm-status">${esc(statusLabel)}</span>
      </header>
      <p>${esc(insight.summary || '暂无汇总说明')}</p>
      <div class="analytics-insight-columns">
        <div><strong>关键发现</strong>${list(insight.highlights)}</div>
        ${(insight.risks || []).length ? `<div><strong>风险提示</strong>${list(insight.risks)}</div>` : ''}
        ${(insight.actions || []).length ? `<div><strong>建议动作</strong>${list(insight.actions)}</div>` : ''}
      </div>
      ${insight.corrected ? '<small class="analytics-llm-note">模型结论中的排名 / 极值已按台账数据自动校正。</small>' : ''}
      ${insight.error ? `<small class="analytics-llm-note">${esc(insight.error)}</small>` : ''}
    </section>
  `;
}

function analyticsMetaLine(data) {
  const meta = data?.meta || {};
  const schedule = meta.schedule || {};
  const times = (schedule.times || ['00:00', '19:00']).join(' / ');
  return `上次汇总：${formatAnalyticsTimestamp(meta.generatedAt)} · 自动汇总：每天 ${times}${schedule.nextRunAt ? ` · 下次 ${formatAnalyticsTimestamp(schedule.nextRunAt)}` : ''}`;
}

function renderAnalyticsErrorBanner() {
  return appState.analyticsError
    ? `<div class="analytics-inline-error"><strong>本次刷新失败</strong><span>${esc(appState.analyticsError)}</span></div>`
    : '';
}

function renderProjectAnalytics() {
  const data = appState.projectAnalytics?.project?.id === appState.project?.id ? appState.projectAnalytics : null;
  if (!data) return renderAnalyticsProblem('项目数据看板', 'retry-project-analytics');
  const summary = data.summary || {};
  const people = data.people || [];
  const editors = people.filter((person) => person.editingHours > 0);
  const writers = people.filter((person) => person.professionalRole === 'screenwriter');
  return `
    <div class="analytics-page project-analytics-page">
      <header class="page-head analytics-head">
        <div>
          <span class="eyebrow">PROJECT DATA INTELLIGENCE · ${esc(data.today)}</span>
          <h1>项目数据看板</h1>
          <p>${esc(data.project?.title || appState.project?.title || '')} · 所有数据来自项目排期、积分、工时、剧集、图片资产和抽卡视频的实际记录。</p>
        </div>
        <div class="page-head-actions analytics-head-actions">
          <span class="analytics-meta-line">${esc(analyticsMetaLine(data))}</span>
          <button class="button button-ghost compact" data-action="refresh-project-analytics" ${appState.analyticsLoading ? 'disabled' : ''}>${icon('spark')} ${appState.analyticsLoading ? '正在汇总…' : '刷新并汇总'}</button>
        </div>
      </header>
      ${renderAnalyticsErrorBanner()}
      ${renderAnalyticsInsight(data)}
      <section class="analytics-kpi-grid">
        <article><span>剧集</span><strong>${formatNumber(summary.episodes)}</strong><small>已建立剧集</small></article>
        <article><span>图片资产</span><strong>${formatNumber(summary.assets)}</strong><small>人物 / 场景 / 道具</small></article>
        <article><span>抽卡视频</span><strong>${formatNumber(summary.videos)}</strong><small>已上传视频</small></article>
        <article><span>积分</span><strong>${formatCreditNumber(summary.totalPoints)}</strong><small>排期积分记录</small></article>
        <article><span>总工时</span><strong>${formatCreditNumber(summary.totalHours)}h</strong><small>积分工时 + 剪辑工时</small></article>
        <article class="accent"><span>剪辑工时</span><strong>${formatCreditNumber(summary.editingHours)}h</strong><small>剪辑消耗表</small></article>
      </section>
      <div class="analytics-two-column">
        <section class="analytics-card"><header><h2>成员积分排名</h2><span>谁使用了多少积分</span></header>${analyticsBarChart(people, 'points', 'name', '', 'amber')}</section>
        <section class="analytics-card"><header><h2>成员总工时</h2><span>积分工时 + 剪辑工时</span></header>${analyticsBarChart(people, 'totalHours', 'name', 'h', 'teal')}</section>
        <section class="analytics-card"><header><h2>剪辑工时</h2><span>剪辑消耗记录</span></header>${analyticsBarChart(editors, 'editingHours', 'name', 'h', 'red')}</section>
        <section class="analytics-card"><header><h2>编剧工时</h2><span>编剧身份成员的记录工时</span></header>${analyticsBarChart(writers, 'totalHours', 'name', 'h', 'green')}</section>
      </div>
      <section class="analytics-card analytics-wide-card">
        <header><h2>近 14 天积分使用</h2><span>按排期日期汇总</span></header>
        ${analyticsDailyChart(data.dailyPoints)}
      </section>
      <div class="analytics-two-column analytics-tables-column">
        <section class="analytics-table-card">
          <header><h2>剧集作者</h2><span>谁编写了哪些剧集</span></header>
          <div class="analytics-table-wrap"><table class="analytics-table"><thead><tr><th>成员</th><th>身份</th><th>剧集数</th><th>剧集编号</th></tr></thead><tbody>
            ${(data.episodeAuthors || []).map((author) => `<tr><td><strong>${esc(author.name)}</strong><small>@${esc(author.username || '—')}</small></td><td>${esc(author.professionalRoleLabel)}</td><td>${formatNumber(author.episodeCount)}</td><td>${author.episodes.map((episode) => `第${formatNumber(episode.number)}集`).join('、') || '—'}</td></tr>`).join('') || '<tr><td colspan="4" class="analytics-empty">暂无剧集作者记录</td></tr>'}
          </tbody></table></div>
        </section>
        <section class="analytics-table-card">
          <header><h2>最近上传资产与视频</h2><span>谁生成 / 上传了什么</span></header>
          <div class="analytics-table-wrap"><table class="analytics-table"><thead><tr><th>内容</th><th>类型</th><th>上传者</th><th>时间</th></tr></thead><tbody>
            ${(data.uploads || []).slice(0, 20).map((upload) => `<tr><td><strong>${esc(upload.itemName)}</strong><small>${esc(upload.category || '')}</small></td><td>${esc(upload.type)}</td><td>${esc(upload.uploaderName)}<small>${esc(upload.professionalRoleLabel || '')}</small></td><td>${upload.createdAt ? formatDate(upload.createdAt) : '—'}</td></tr>`).join('') || '<tr><td colspan="4" class="analytics-empty">暂无上传记录</td></tr>'}
          </tbody></table></div>
        </section>
      </div>
    </div>
  `;
}

function renderGlobalAnalytics() {
  const data = appState.globalAnalytics;
  if (!data) return renderAnalyticsProblem('全局数据看板', 'retry-global-analytics');
  const summary = data.summary || {};
  const projects = data.projects || [];
  const people = data.people || [];
  return `
    <div class="analytics-page global-analytics-page">
      <header class="page-head analytics-head">
        <div>
          <span class="eyebrow">GLOBAL DATA INTELLIGENCE · ${esc(data.today)}</span>
          <h1>全局数据看板</h1>
          <p>汇总所有项目的积分、工时、剪辑、编剧、剧集作者和视频 / 图片上传记录。数据来自项目真实台账。</p>
        </div>
        <div class="page-head-actions analytics-head-actions">
          <span class="analytics-meta-line">${esc(analyticsMetaLine(data))}</span>
          <button class="button button-ghost compact" data-action="refresh-global-analytics" ${appState.analyticsLoading ? 'disabled' : ''}>${icon('spark')} ${appState.analyticsLoading ? '正在汇总…' : '刷新并汇总'}</button>
        </div>
      </header>
      ${renderAnalyticsErrorBanner()}
      ${renderAnalyticsInsight(data)}
      <section class="analytics-kpi-grid global-kpis">
        <article><span>项目</span><strong>${formatNumber(summary.projects)}</strong><small>全部项目</small></article>
        <article><span>剧集</span><strong>${formatNumber(summary.episodes)}</strong><small>累计剧集</small></article>
        <article><span>图片资产</span><strong>${formatNumber(summary.assets)}</strong><small>全部项目</small></article>
        <article><span>抽卡视频</span><strong>${formatNumber(summary.videos)}</strong><small>全部项目</small></article>
        <article><span>总积分</span><strong>${formatCreditNumber(summary.points)}</strong><small>历史累计</small></article>
        <article><span>总工时</span><strong>${formatCreditNumber(summary.hours)}h</strong><small>全部成员</small></article>
        <article><span>剪辑工时</span><strong>${formatCreditNumber(summary.editingHours)}h</strong><small>全部项目</small></article>
        <article class="accent"><span>今日积分</span><strong>${formatCreditNumber(summary.todayPoints)}</strong><small>${esc(data.today)}</small></article>
      </section>
      <div class="analytics-two-column">
        <section class="analytics-card"><header><h2>项目积分排行</h2><span>哪个项目使用最多</span></header>${analyticsBarChart(projects, 'totalPoints', 'title', '', 'amber')}</section>
        <section class="analytics-card"><header><h2>项目总工时</h2><span>全部成员项目工时</span></header>${analyticsBarChart(projects, 'totalHours', 'title', 'h', 'teal')}</section>
        <section class="analytics-card"><header><h2>项目剪辑工时</h2><span>剪辑消耗记录</span></header>${analyticsBarChart(projects, 'editingHours', 'title', 'h', 'red')}</section>
        <section class="analytics-card"><header><h2>项目编剧工时</h2><span>编剧成员记录工时</span></header>${analyticsBarChart(projects, 'writingHours', 'title', 'h', 'green')}</section>
      </div>
      <div class="analytics-two-column">
        <section class="analytics-card"><header><h2>每个人今日使用积分</h2><span>${esc(data.today)}</span></header>${analyticsBarChart(people, 'todayPoints', 'name', '', 'amber')}</section>
        <section class="analytics-card"><header><h2>成员历史总积分</h2><span>全部项目汇总</span></header>${analyticsBarChart(people, 'points', 'name', '', 'teal')}</section>
      </div>
      <section class="analytics-table-card analytics-wide-card">
        <header><h2>人员 × 项目 数据明细</h2><span>每个人在哪个项目用了多少积分、多少工时</span></header>
        <div class="analytics-table-wrap"><table class="analytics-table analytics-person-project-table"><thead><tr><th>成员</th><th>身份</th><th>项目</th><th>积分</th><th>今日积分</th><th>总工时</th><th>剪辑工时</th></tr></thead><tbody>
          ${(data.personProjects || []).map((row) => `<tr><td><strong>${esc(row.name)}</strong><small>@${esc(row.username || '—')}</small></td><td>${esc(row.professionalRoleLabel)}</td><td>${esc(row.projectTitle)}</td><td>${formatCreditNumber(row.points)}</td><td>${formatCreditNumber(row.todayPoints)}</td><td>${formatCreditNumber(row.totalHours)}h</td><td>${formatCreditNumber(row.editingHours)}h</td></tr>`).join('') || '<tr><td colspan="7" class="analytics-empty">暂无人员项目数据</td></tr>'}
        </tbody></table></div>
      </section>
      <section class="analytics-table-card analytics-wide-card">
        <header><h2>全部项目剧集作者</h2><span>谁在哪个项目编写了多少集</span></header>
        <div class="analytics-table-wrap"><table class="analytics-table"><thead><tr><th>项目</th><th>成员</th><th>身份</th><th>剧集数</th><th>剧集编号</th></tr></thead><tbody>
          ${projects.flatMap((project) => (project.episodeAuthors || []).map((author) => `<tr><td>${esc(project.title)}</td><td><strong>${esc(author.name)}</strong></td><td>${esc(author.professionalRoleLabel)}</td><td>${formatNumber(author.episodeCount)}</td><td>${author.episodes.map((episode) => `第${formatNumber(episode.number)}集`).join('、')}</td></tr>`)).join('') || '<tr><td colspan="5" class="analytics-empty">暂无剧集作者数据</td></tr>'}
        </tbody></table></div>
      </section>
    </div>
  `;
}

/* User management */
function renderUserManagement() {
  if (!appState.user?.permissions?.manageUsers) return renderProjects();
  const users = appState.users || [];
  const activeUsers = users.filter((user) => user.active).length;
  const managers = users.filter((user) => user.permissions?.manageUsers).length;
  const canAssignIdentity = isBuiltInZneeAdmin();
  const canCreateUsers = canAssignIdentity && Boolean(appState.user.permissions?.createUsers);
  return `
    <div class="user-management-page">
      <header class="page-head">
        <div>
          <span class="eyebrow">USER & PERMISSION CONTROL</span>
          <h1>用户管理</h1>
          <p>管理账号的查看、编辑和用户管理权限。只有内置 ZNee 管理员可以添加用户并分配职业身份（含管理组）；删除用户时，其项目会自动转交给当前管理员。</p>
        </div>
        <div class="page-head-actions">
          ${canCreateUsers ? `<button class="button button-primary compact" data-action="create-user">${icon('userPlus')} 添加用户</button>` : ''}
          <button class="button button-ghost compact" data-action="refresh-users">${icon('users')} 刷新用户</button>
        </div>
      </header>

      <section class="user-summary-grid">
        <div class="user-stat"><span>全部用户</span><strong>${formatNumber(users.length)}</strong><small>已注册账号</small></div>
        <div class="user-stat"><span>启用账号</span><strong>${formatNumber(activeUsers)}</strong><small>当前可登录</small></div>
        <div class="user-stat"><span>用户管理员</span><strong>${formatNumber(managers)}</strong><small>可管理权限</small></div>
        <div class="user-stat accent"><span>当前账号</span><strong>${esc(appState.user.username)}</strong><small>${esc(appState.user.email)}</small></div>
      </section>

      <div class="toolbar user-toolbar">
        <label class="search-field"><span data-icon="search"></span><input type="search" placeholder="搜索用户名、邮箱、身份或权限……" data-user-search /></label>
        <span class="chip muted">${users.length} 个账号</span>
      </div>

      <div class="user-list" id="user-list">
        ${users.map(renderUserCard).join('')}
      </div>
      <div id="user-no-results" class="empty-state" hidden style="margin-top:16px"><div><strong>没有匹配的用户</strong>换一个关键词试试。</div></div>

      <section class="user-management-note">
        <strong>权限说明</strong>
        <p>普通账号在注册时选择职业身份，但“管理组”不开放注册；管理组及其他职业身份只能由内置 ZNee 管理员在此分配。查看：可以打开项目和只读内容。编辑：可以修改项目内容。用户管理：可以管理账号权限。添加用户、删除用户：仅内置 ZNee 管理员可授权。技术/运营项目可导出排期、积分和工时 Excel。</p>
      </section>
    </div>
  `;
}

function renderUserCard(user) {
  const isSelf = user.id === appState.user.id;
  const isBuiltInAdmin = user.username.toLowerCase() === 'znee';
  const canAssignIdentity = isBuiltInZneeAdmin();
  const canGrantAccountActions = canAssignIdentity;
  const canDeleteUsers = Boolean(appState.user.permissions?.deleteUsers);
  const roleLabel = user.permissions.manageUsers ? '管理员' : user.role === 'admin' ? '管理员' : '普通用户';
  const identityLabel = user.professionalRoleLabel || professionalRoleLabel(user.professionalRole);
  const searchText = [user.username, user.email, roleLabel, identityLabel, user.permissions.view ? '查看' : '', user.permissions.edit ? '编辑' : '', user.permissions.manageUsers ? '用户管理' : '', user.permissions.createUsers ? '添加用户' : '', user.permissions.deleteUsers ? '删除用户' : ''].join(' ').toLowerCase();
  return `
    <article class="user-card ${isSelf ? 'is-self' : ''}" data-user-row data-user-id="${esc(user.id)}" data-search="${esc(searchText)}">
      <div class="user-avatar">${esc((user.displayName || user.username).slice(0, 1).toUpperCase())}</div>
      <div class="user-identity">
        <div class="user-name-line"><h2>${esc(user.displayName || user.username)}</h2><span class="chip ${user.active ? 'teal' : 'muted'}">${user.active ? '已启用' : '已停用'}</span>${isSelf ? '<span class="chip accent">当前账号</span>' : ''}</div>
        <p>@${esc(user.username)} · ${esc(user.email)} · <b class="user-professional-role">${esc(identityLabel)}</b></p>
        <small>注册于 ${esc(formatDate(user.createdAt))} · 最近登录 ${user.lastLoginAt ? esc(formatDate(user.lastLoginAt)) : '—'}</small>
      </div>
      <div class="user-role-badge ${isBuiltInAdmin ? 'super' : user.permissions.manageUsers ? 'admin' : ''}">${esc(isBuiltInAdmin ? '内置管理员' : roleLabel)}</div>
      <div class="user-permissions">
        ${canAssignIdentity
          ? `<label class="user-identity-select"><span>职业身份</span><select data-user-professional-role>${professionalRoleOptionsHtml(user.professionalRole || 'screenwriter')}</select></label>`
          : `<div class="user-identity-select readonly"><span>职业身份</span><strong>${esc(identityLabel)}</strong><small>仅 ZNee 管理员可分配</small></div>`}
        <label class="permission-toggle"><input type="checkbox" data-user-permission="view" ${user.permissions.view ? 'checked' : ''} ${isBuiltInAdmin || isSelf ? 'disabled' : ''} /><span>查看</span></label>
        <label class="permission-toggle"><input type="checkbox" data-user-permission="edit" ${user.permissions.edit ? 'checked' : ''} /><span>编辑</span></label>
        <label class="permission-toggle"><input type="checkbox" data-user-permission="manageUsers" ${user.permissions.manageUsers ? 'checked' : ''} ${isBuiltInAdmin || isSelf ? 'disabled' : ''} /><span>用户管理</span></label>
        <label class="permission-toggle"><input type="checkbox" data-user-permission="createUsers" ${user.permissions.createUsers ? 'checked' : ''} ${isBuiltInAdmin || isSelf || !canGrantAccountActions ? 'disabled' : ''} /><span>添加用户</span></label>
        <label class="permission-toggle"><input type="checkbox" data-user-permission="deleteUsers" ${user.permissions.deleteUsers ? 'checked' : ''} ${isBuiltInAdmin || isSelf || !canGrantAccountActions ? 'disabled' : ''} /><span>删除用户</span></label>
        <label class="permission-toggle status-toggle"><input type="checkbox" data-user-active ${user.active ? 'checked' : ''} ${isBuiltInAdmin || isSelf ? 'disabled' : ''} /><span>启用账号</span></label>
      </div>
      <div class="user-actions">
        <span class="user-save-status" data-user-save-status>已同步</span>
        <button class="button button-primary compact" data-action="save-user-permissions" data-id="${esc(user.id)}">${icon('check')} 保存权限</button>
        ${canDeleteUsers && !isBuiltInAdmin && !isSelf ? `<button class="button button-danger compact" data-action="delete-user" data-id="${esc(user.id)}">${icon('trash')} 删除用户</button>` : ''}
      </div>
    </article>
  `;
}

async function refreshUsersNow() {
  const button = document.querySelector('[data-action="refresh-users"]');
  setBusy(button, true, '刷新中…');
  try {
    await loadUsers();
    render();
    toast('用户列表已刷新');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(button, false);
  }
}

async function saveUserPermissions(id) {
  const row = document.querySelector(`[data-user-row][data-user-id="${CSS.escape(id)}"]`);
  if (!row) return;
  const button = row.querySelector('[data-action="save-user-permissions"]');
  const status = row.querySelector('[data-user-save-status]');
  const permissions = {
    view: row.querySelector('[data-user-permission="view"]')?.checked || false,
    edit: row.querySelector('[data-user-permission="edit"]')?.checked || false,
    manageUsers: row.querySelector('[data-user-permission="manageUsers"]')?.checked || false,
    createUsers: row.querySelector('[data-user-permission="createUsers"]')?.checked || false,
    deleteUsers: row.querySelector('[data-user-permission="deleteUsers"]')?.checked || false
  };
  if (permissions.edit || permissions.manageUsers) permissions.view = true;
  if (permissions.createUsers || permissions.deleteUsers) permissions.manageUsers = true;
  const active = row.querySelector('[data-user-active]')?.checked ?? true;
  const canAssignIdentity = isBuiltInZneeAdmin();
  const payloadBody = { permissions, active };
  if (canAssignIdentity) {
    payloadBody.professionalRole = row.querySelector('[data-user-professional-role]')?.value || 'screenwriter';
  }
  setBusy(button, true, '保存中…');
  if (status) status.textContent = '保存中…';
  try {
    const payload = await api(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payloadBody)
    });
    appState.users = appState.users.map((user) => user.id === id ? payload.user : user);
    if (appState.user.id === id) appState.user = payload.user;
    render();
    toast('用户权限已保存');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(button, false);
    if (status) status.textContent = '保存失败';
  }
}

function openCreateUserModal() {
  if (!isBuiltInZneeAdmin() || !appState.user?.permissions?.createUsers) return toast('只有 ZNee 管理员可以添加用户并分配职业身份', 'error');
  showModal({
    title: '添加用户',
    subtitle: '由内置 ZNee 管理员直接创建账号并分配职业身份，无需注册验证码。新账号默认拥有查看和编辑权限。',
    submitLabel: '创建用户',
    wide: true,
    body: `
      <div class="form-section">
        <div class="form-grid">
          <div class="field"><label for="new-user-username">用户名</label><input id="new-user-username" name="username" required minlength="2" maxlength="30" placeholder="2–30 个中英文、数字、下划线或短横线" /></div>
          <div class="field"><label for="new-user-email">邮箱</label><input id="new-user-email" name="email" type="email" required placeholder="you@example.com" /></div>
          <div class="field"><label for="new-user-role">职业身份</label><select id="new-user-role" name="professionalRole" required>${professionalRoleOptionsHtml('screenwriter')}</select></div>
          <div class="field"><label for="new-user-password">初始密码</label><input id="new-user-password" name="password" type="password" required minlength="8" maxlength="128" placeholder="至少 8 位" autocomplete="new-password" /></div>
        </div>
        <p class="field-hint" style="margin-top:12px">创建后可继续在用户列表中调整编辑、用户管理、添加用户和删除用户权限。</p>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const payload = await api('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          username: data.get('username'),
          email: data.get('email'),
          professionalRole: data.get('professionalRole'),
          password: data.get('password')
        })
      });
      appState.users = [...(appState.users || []), payload.user];
      render();
      toast(`用户「${payload.user.displayName || payload.user.username}」已创建`);
    }
  });
}

async function deleteUserAccount(id) {
  if (!appState.user?.permissions?.deleteUsers) return toast('没有删除用户权限', 'error');
  const user = (appState.users || []).find((item) => item.id === id);
  if (!user) return;
  if (!window.confirm(`确定永久删除用户「${user.displayName || user.username}」吗？\n\n该用户的登录会话会立即失效；其创建的项目会转交给当前管理员，成员和邀请记录会一并清理。`)) return;
  try {
    await api(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
    appState.users = appState.users.filter((item) => item.id !== id);
    await loadWorkspace();
    render();
    toast('用户已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function filterUsers() {
  const query = (document.querySelector('[data-user-search]')?.value || '').trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll('[data-user-row]').forEach((row) => {
    const show = !query || row.dataset.search.includes(query);
    row.hidden = !show;
    if (show) visible += 1;
  });
  const noResults = document.getElementById('user-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-user-row]');
}

/* Hot topic discovery */
function renderHotTopics() {
  const topics = appState.hotTopics || [];
  const categories = [...new Set(topics.map((topic) => topic.category).filter(Boolean))];
  const platforms = [
    ['all', '全部平台'],
    ['douyin', '抖音'],
    ['bilibili', '哔哩哔哩'],
    ['xiaohongshu', '小红书']
  ];
  const updatedAt = appState.hotMeta?.updatedAt ? formatTime(appState.hotMeta.updatedAt) : '尚未更新';
  return `
    <div class="hot-topics-page">
      <header class="page-head hot-page-head">
        <div>
          <span class="eyebrow">REAL-TIME TOPIC RADAR</span>
          <h1>热点选题</h1>
          <p>聚合哔哩哔哩与抖音公开热榜，把热点转成可执行的短剧选题角度；小红书支持通过手动录入补充。页面每 5 分钟自动刷新。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-ghost" data-action="refresh-hot-topics">${icon('flame')} 立即刷新</button>
          <button class="button button-primary" data-action="add-xhs-topic">${icon('plus')} 录入小红书热点</button>
        </div>
      </header>

      <section class="hot-hero">
        <div class="hot-hero-copy">
          <span class="hot-live-badge"><i></i> LIVE · ${updatedAt} 更新</span>
          <h2>不要追热点，<br /><em>找到能被拍成故事的那一条。</em></h2>
          <p>热榜给的是注意力，选题要做的是冲突。把标题拆成一个人、一个目标、一个阻碍，再决定用 30 秒还是 7 分钟讲。</p>
          <div class="hot-hero-actions">
            <button class="button button-primary" data-action="refresh-hot-topics">${icon('flame')} 刷新热点</button>
            <button class="button button-ghost" data-action="add-xhs-topic">${icon('plus')} 手动补录</button>
          </div>
        </div>
        <div class="hot-hero-visual" aria-hidden="true">
          <div class="hot-orbit hot-orbit-a"></div>
          <div class="hot-orbit hot-orbit-b"></div>
          <div class="hot-center">
            <span>${topics.length}</span>
            <small>TOPICS</small>
          </div>
          <div class="hot-source-dot hot-dot-douyin">抖</div>
          <div class="hot-source-dot hot-dot-bilibili">B</div>
          <div class="hot-source-dot hot-dot-xhs">红</div>
        </div>
      </section>

      <section class="hot-source-grid">
        ${(appState.hotSources || []).map(renderHotSourceCard).join('')}
      </section>

      <div class="toolbar hot-toolbar">
        <label class="search-field">
          <span data-icon="search"></span>
          <input type="search" placeholder="搜索热点、分类、选题角度……" data-hot-search />
        </label>
        <select class="select-compact" data-hot-platform aria-label="按平台筛选">
          ${platforms.map(([value, label]) => `<option value="${value}" ${appState.hotPlatform === value ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
        <select class="select-compact" data-hot-category aria-label="按选题分类筛选">
          <option value="all">全部分类</option>
          ${categories.map((category) => `<option value="${esc(category)}" ${appState.hotCategory === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}
        </select>
        <span class="chip muted">${topics.length} 条实时热点</span>
      </div>

      <div class="hot-topic-grid" id="hot-topic-grid">
        ${topics.length ? topics.map(renderHotTopicCard).join('') : `
          <div class="empty-state" style="grid-column:1/-1">
            <div><strong>还没有热点数据</strong>点击“立即刷新”连接公开热榜。</div>
          </div>
        `}
      </div>
      <div id="hot-no-results" class="empty-state" hidden style="margin-top:16px">
        <div><strong>没有匹配的热点</strong>调整平台、分类或关键词。</div>
      </div>

      <section class="hot-disclaimer">
        <strong>数据说明</strong>
        <p>哔哩哔哩与抖音数据来自公开页面/公开热榜接口，可能存在接口变动、延迟或地区差异。小红书官方页面需要登录且没有稳定的匿名公开热榜接口，因此不做自动抓取，仅保留平台入口和手动录入。</p>
        <div class="hot-platform-links">
          <a href="https://www.douyin.com/hot" target="_blank" rel="noopener noreferrer">打开抖音热榜 ${icon('arrow')}</a>
          <a href="https://www.bilibili.com/v/popular/rank/all" target="_blank" rel="noopener noreferrer">打开哔哩哔哩排行 ${icon('arrow')}</a>
          <a href="https://www.xiaohongshu.com/explore" target="_blank" rel="noopener noreferrer">打开小红书 ${icon('arrow')}</a>
        </div>
      </section>
    </div>
  `;
}

function renderHotSourceCard(source) {
  const statusText = source.status === 'ok' ? '实时连接' : source.status === 'manual' ? '手动录入' : '刷新失败';
  const statusClass = source.status === 'ok' ? 'ok' : source.status === 'manual' ? 'manual' : 'error';
  return `
    <article class="hot-source-card hot-source-${esc(source.platform)}">
      <div class="hot-source-head">
        <span class="hot-platform-mark">${source.platform === 'douyin' ? '抖' : source.platform === 'bilibili' ? 'B' : '红'}</span>
        <div><strong>${esc(source.name)}</strong><span>${esc(source.note)}</span></div>
        <span class="hot-source-status ${statusClass}">${statusText}</span>
      </div>
      <div class="hot-source-meta">
        <span><b>${source.count || 0}</b> 条</span>
        <span>${source.updatedAt ? `更新于 ${formatTime(source.updatedAt)}` : '等待首次刷新'}</span>
      </div>
      ${source.error ? `<small class="hot-source-error">${esc(source.error)}</small>` : ''}
    </article>
  `;
}

function renderHotTopicCard(topic) {
  const platformName = topic.platform === 'douyin' ? '抖音' : topic.platform === 'bilibili' ? '哔哩哔哩' : '小红书';
  const platformClass = topic.platform === 'douyin' ? 'douyin' : topic.platform === 'bilibili' ? 'bilibili' : 'xiaohongshu';
  const searchText = [topic.title, platformName, topic.category, ...(topic.angles || [])].join(' ').toLowerCase();
  return `
    <article class="hot-topic-card" data-hot-item data-platform="${esc(topic.platform)}" data-category="${esc(topic.category)}" data-search="${esc(searchText)}">
      <div class="hot-topic-head">
        <span class="hot-platform-tag ${platformClass}">${platformName}</span>
        <div class="hot-topic-rank">
          ${topic.rank ? `<span>#${formatNumber(topic.rank)}</span>` : ''}
          ${topic.heatLabel ? `<b>${esc(topic.heatLabel)}</b>` : ''}
        </div>
      </div>
      <span class="hot-category-label">${esc(topic.category)}</span>
      <h2>${esc(topic.title)}</h2>
      <div class="hot-angles">
        <span class="hot-angles-label">选题角度</span>
        ${(topic.angles || []).map((angle) => `<p>${esc(angle)}</p>`).join('')}
      </div>
      <footer class="hot-topic-footer">
        <div>
          <button class="text-button" data-action="copy-hot-topic" data-id="${esc(topic.id)}">${icon('copy')} 复制选题卡</button>
          ${topic.url ? `<a class="text-button" href="${esc(topic.url)}" target="_blank" rel="noopener noreferrer">查看原平台 ${icon('arrow')}</a>` : ''}
        </div>
        ${topic.manual ? `<button class="icon-button danger" data-action="delete-hot-topic" data-id="${esc(topic.id)}" title="删除手动录入">${icon('trash')}</button>` : ''}
      </footer>
    </article>
  `;
}

/* Film color & tone library */
function colorPalette(palette) {
  const colors = Array.isArray(palette) ? palette.map(safeColor) : [];
  return colors.length ? colors : ['#1b2927', '#4b5a52', '#93a18f', '#c6b78f', '#6c4940'];
}

function colorCardStyle(color) {
  const palette = colorPalette(color.palette);
  const slots = [0, 25, 50, 75, 100];
  return `background: linear-gradient(115deg, ${palette.map((hex, index) => `${hex} ${slots[index] ?? index * 25}%`).join(', ')});`;
}

function renderColorLibrary() {
  const colors = appState.colorLibrary || [];
  const categories = [...new Set(colors.map((item) => item.category).filter(Boolean))];
  const temperatures = [...new Set(colors.map((item) => item.temperature).filter(Boolean))];
  return `
    <div class="color-library-page">
      <header class="page-head color-page-head">
        <div>
          <span class="eyebrow">CINEMATIC COLOR & TONE</span>
          <h1>影视色调影调</h1>
          <p>参考 FilmGrab 按影片浏览剧照的方式，把电影感拆成可编辑的色板、光源、明暗、材质、镜头和生成提示词。本站不嵌入原站剧照；普通用户可以新增和编辑，删除仅限管理员。</p>
        </div>
        <div class="page-head-actions">
          <a class="button button-ghost" href="https://film-grab.com/" target="_blank" rel="noopener noreferrer">${icon('arrow')} 打开 FilmGrab</a>
          <button class="button button-primary" data-action="new-color-card">${icon('plus')} 新建影调卡</button>
        </div>
      </header>

      <section class="color-hero">
        <div class="color-hero-copy">
          <span class="eyebrow">COLOR SCRIPT / MOOD / LIGHT</span>
          <h2>先找光的逻辑<br /><em>再找电影的颜色</em></h2>
          <p>一套可用的影调不是“蓝一点、暗一点”，而是主色、肤色、高光、阴影、光源方向、材质和对比度的共同结果。</p>
          <div class="color-formula">
            <span>主色</span><i>+</i><span>辅色</span><i>+</i><span>肤色</span><i>+</i><span>高光</span><i>+</i><span>阴影</span><i>+</i><span>光源</span><i>+</i><span>材质</span>
          </div>
        </div>
        <div class="color-hero-swatches" aria-hidden="true">
          <span style="background:#0d1b1d"></span><span style="background:#1d4a43"></span><span style="background:#7b1e20"></span><span style="background:#b83f33"></span><span style="background:#d8a760"></span>
          <span style="background:#152338"></span><span style="background:#345b87"></span><span style="background:#b04c64"></span><span style="background:#e2b357"></span><span style="background:#f1d9ca"></span>
          <span style="background:#1b1d1b"></span><span style="background:#4f493d"></span><span style="background:#9a8260"></span><span style="background:#d4b477"></span><span style="background:#242c2c"></span>
        </div>
      </section>

      <section class="color-reference-note">
        <div class="color-reference-mark">${icon('palette')}</div>
        <div>
          <strong>如何使用这个页面</strong>
          <p>先在 FilmGrab 找到你喜欢的影片剧照，再回到这里选择相近的影调卡；复制提示词后，与项目固定提示词、人物一致性提示词组合使用。</p>
        </div>
        <a class="text-button" href="https://film-grab.com/" target="_blank" rel="noopener noreferrer">浏览 FilmGrab ${icon('arrow')}</a>
      </section>

      <div class="toolbar color-toolbar">
        <label class="search-field">
          <span data-icon="search"></span>
          <input type="search" placeholder="搜索影片、气氛、材质、色彩……" data-color-search />
        </label>
        <select class="select-compact" data-color-category aria-label="按影调分类筛选">
          <option value="all">全部分类</option>
          ${categories.map((category) => `<option value="${esc(category)}" ${appState.colorCategory === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}
        </select>
        <select class="select-compact" data-color-temperature aria-label="按色温筛选">
          <option value="all">全部色温</option>
          ${temperatures.map((temperature) => `<option value="${esc(temperature)}" ${appState.colorTemperature === temperature ? 'selected' : ''}>${esc(temperature)}</option>`).join('')}
        </select>
        <span class="chip muted">${colors.length} 张影调卡</span>
      </div>

      <div class="color-grid" id="color-grid">
        ${colors.length ? colors.map(renderColorCard).join('') : `
          <div class="empty-state" style="grid-column:1/-1"><div><strong>影调库为空</strong>新建一张影调卡开始整理。</div></div>
        `}
        <button class="color-add-card" data-action="new-color-card">
          <span class="project-add-icon">${icon('plus')}</span>
          <strong>新建影调卡</strong>
          <span>把一部电影或一种气氛做成可复用色板</span>
        </button>
      </div>
      <div id="color-no-results" class="empty-state" hidden style="margin-top:16px">
        <div><strong>没有匹配的影调卡</strong>调整关键词、分类或色温。</div>
      </div>

      <section class="color-rights-note">
        <strong>关于 FilmGrab</strong>
        <p>FilmGrab 是影片剧照索引站。本页面只链接到其公开影片搜索页，用原创文字与色板总结影调方法；不下载、不复制、不重新发布其剧照。正式制作时请使用自有素材或已授权参考。</p>
      </section>
    </div>
  `;
}

function renderColorCard(color) {
  const palette = colorPalette(color.palette);
  const searchText = [color.filmTitle, color.originalTitle, color.year, color.director, color.cinematographer, color.category, color.temperature, color.contrast, color.tone, color.lighting, color.materials, color.camera, color.prompt, ...(color.tags || [])].join(' ').toLowerCase();
  return `
    <article class="color-card" data-color-item data-category="${esc(color.category)}" data-temperature="${esc(color.temperature)}" data-search="${esc(searchText)}">
      <div class="color-card-visual" style="${esc(colorCardStyle(color))}">
        <div class="color-card-visual-shade"></div>
        <span class="color-card-category chip">${esc(color.category)}</span>
        <div class="color-card-title">
          <h2>${esc(color.filmTitle)}</h2>
          <span>${esc(color.originalTitle || '')}${color.year ? ` · ${esc(color.year)}` : ''}</span>
        </div>
      </div>
      <div class="color-card-body">
        <div class="color-meta-line">
          <span>${esc(color.temperature)}色温</span>
          <span>${esc(color.contrast)}对比</span>
          <span>${esc(color.cinematographer || color.director || '摄影参考')}</span>
        </div>
        <p class="color-tone-copy">${esc(color.tone)}</p>
        <div class="color-swatches">
          ${palette.map((hex) => `<span class="color-swatch" title="${esc(hex)}" style="background:${esc(hex)}"><b>${esc(hex)}</b></span>`).join('')}
        </div>
        <details class="color-details">
          <summary>查看光线、材质与镜头</summary>
          <dl>
            <div><dt>光线</dt><dd>${esc(color.lighting)}</dd></div>
            <div><dt>材质</dt><dd>${esc(color.materials)}</dd></div>
            <div><dt>镜头</dt><dd>${esc(color.camera)}</dd></div>
            <div><dt>提示词</dt><dd>${esc(color.prompt)}</dd></div>
          </dl>
          <span class="color-source">${esc(color.source || '本地整理')}</span>
        </details>
        <div class="color-tag-row">${(color.tags || []).slice(0, 4).map((tag) => `<span class="chip muted">${esc(tag)}</span>`).join('')}</div>
      </div>
      <footer class="color-card-footer">
        <div>
          <button class="text-button" data-action="copy-color-prompt" data-id="${esc(color.id)}">${icon('copy')} 复制提示词</button>
          ${color.referenceUrl ? `<a class="text-button" href="${esc(color.referenceUrl)}" target="_blank" rel="noopener noreferrer">FilmGrab ${icon('arrow')}</a>` : ''}
        </div>
        <div>
          <button class="icon-button" data-action="edit-color-card" data-id="${esc(color.id)}" title="编辑影调卡">${icon('edit')}</button>
          ${canDeleteGlobalLibrary() ? `<button class="icon-button danger" data-action="delete-color-card" data-id="${esc(color.id)}" title="管理员删除影调卡">${icon('trash')}</button>` : ''}
        </div>
      </footer>
    </article>
  `;
}

/* Global film skill library */
function renderSkillLibrary() {
  const skills = appState.skillLibrary || [];
  const categories = [...new Set(skills.map((skill) => skill.category).filter(Boolean))];
  return `
    <div class="skill-library-page">
      <header class="page-head skill-page-head">
        <div>
          <span class="eyebrow">FILM WORKFLOW · SKILL LIBRARY</span>
          <h1>影视 Skill 库</h1>
          <p>把剧本拆解、钩子、人物、分镜、节奏、声音、AI 一致性和发布流程做成可复用的模板文件。你可以直接复制、下载、修改，也可以导入自己的 Markdown Skill；删除仅限管理员。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-ghost" data-action="import-skill">${icon('upload')} 导入 Skill 文件</button>
          <button class="button button-primary" data-action="new-skill">${icon('plus')} 新建 Skill</button>
        </div>
      </header>

      <section class="skill-hero">
        <div class="skill-hero-copy">
          <span class="eyebrow">DIRECTOR'S TOOLKIT</span>
          <h2>把经验变成<br /><em>可执行的模板</em></h2>
          <p>先拆解，再分镜；先找问题，再生成画面。每个 Skill 都包含使用场景、工作流、输出模板和质检清单。</p>
          <div class="skill-hero-actions">
            <button class="button button-primary" data-action="new-skill">${icon('plus')} 新建 Skill</button>
            <button class="button button-ghost" data-action="import-skill">${icon('upload')} 导入文件</button>
          </div>
        </div>
        <div class="skill-hero-stack" aria-hidden="true">
          <div class="skill-paper skill-paper-a"><span>01</span><strong>剧本拆解</strong><small>SCENE / BEAT</small></div>
          <div class="skill-paper skill-paper-b"><span>02</span><strong>镜头清单</strong><small>SHOT / FRAME</small></div>
          <div class="skill-paper skill-paper-c"><span>03</span><strong>一致性质检</strong><small>QC / DELIVERY</small></div>
        </div>
      </section>

      <section class="skill-standard">
        <div class="skill-standard-icon">${icon('book')}</div>
        <div>
          <strong>Skill 文件标准</strong>
          <p>Markdown 模板：YAML frontmatter + 使用场景 + 输入 + 工作流 + 输出模板 + 质检清单。下载后可直接修改，也可以通过“导入 Skill 文件”重新放回来。</p>
        </div>
        <span class="chip teal">${skills.length} 份模板</span>
      </section>

      <div class="toolbar skill-toolbar">
        <label class="search-field">
          <span data-icon="search"></span>
          <input type="search" placeholder="搜索拆解、分镜、钩子、声音、质检……" data-skill-search />
        </label>
        <select class="select-compact" data-skill-category aria-label="按 Skill 分类筛选">
          <option value="all">全部分类</option>
          ${categories.map((category) => `<option value="${esc(category)}" ${appState.skillCategory === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}
        </select>
        <span class="chip muted">原创结构化模板 · 可导入 .md / .txt</span>
      </div>

      <div class="skill-grid" id="skill-grid">
        ${skills.length ? skills.map(renderSkillCard).join('') : `
          <div class="empty-state" style="grid-column:1/-1"><div><strong>Skill 库为空</strong>新建或导入一份影视工作流模板。</div></div>
        `}
        <button class="skill-add-card" data-action="new-skill">
          <span class="project-add-icon">${icon('plus')}</span>
          <strong>新建一个影视 Skill</strong>
          <span>把一种经验固化为可复用流程</span>
        </button>
      </div>
      <div id="skill-no-results" class="empty-state" hidden style="margin-top:16px">
        <div><strong>没有匹配的 Skill</strong>换一个关键词或分类试试。</div>
      </div>

      <section class="skill-import-note">
        <div class="skill-import-note-copy">
          <span class="eyebrow">HOW TO IMPORT</span>
          <h3>从抖音 / 小红书保存的模板，也可以放进来</h3>
          <p>把公开分享的 Skill 整理成 Markdown 或 TXT 后，通过“导入 Skill 文件”上传。当前预置模板为原创结构化整理，不直接复制未经授权的帖子正文或付费资料。</p>
        </div>
        <button class="button button-primary" data-action="import-skill">${icon('upload')} 导入本地 Skill</button>
      </section>
    </div>
  `;
}

function renderSkillCard(skill) {
  const searchText = [skill.title, skill.category, skill.summary, skill.content, ...(skill.tags || [])].join(' ').toLowerCase();
  return `
    <article class="skill-card" data-skill-item data-category="${esc(skill.category)}" data-search="${esc(searchText)}">
      <div class="skill-card-index">${formatNumber((skill.sortOrder ?? 0) + 1)}</div>
      <div class="skill-card-main">
        <div class="skill-card-head">
          <span class="chip accent">${esc(skill.category)}</span>
          <span class="skill-version">v${esc(skill.version || '1.0')}</span>
        </div>
        <h2>${esc(skill.title)}</h2>
        <p class="skill-summary">${esc(skill.summary)}</p>
        <div class="skill-tag-row">${(skill.tags || []).slice(0, 4).map((tag) => `<span class="chip muted">${esc(tag)}</span>`).join('')}</div>
        <details class="skill-details">
          <summary>打开 Skill 文件内容</summary>
          <pre class="skill-content">${esc(skill.content)}</pre>
          <span class="skill-source">${esc(skill.source || '本地整理')} · ${esc(skill.fileName || 'Skill 模板')}</span>
        </details>
      </div>
      <footer class="skill-card-footer">
        <div>
          <button class="text-button" data-action="copy-skill" data-id="${esc(skill.id)}">${icon('copy')} 复制</button>
          <button class="text-button" data-action="download-skill" data-id="${esc(skill.id)}">${icon('download')} 下载 .md</button>
        </div>
        <div>
          <button class="icon-button" data-action="edit-skill" data-id="${esc(skill.id)}" title="编辑 Skill">${icon('edit')}</button>
          ${canDeleteGlobalLibrary() ? `<button class="icon-button danger" data-action="delete-skill" data-id="${esc(skill.id)}" title="管理员删除 Skill">${icon('trash')}</button>` : ''}
        </div>
      </footer>
    </article>
  `;
}

/* Global prompt library */
function renderPromptLibrary() {
  const prompts = appState.promptLibrary || [];
  const categories = [...new Set(prompts.map((prompt) => prompt.category).filter(Boolean))];
  return `
    <div class="prompt-library-page">
      <header class="page-head prompt-page-head">
        <div>
          <span class="eyebrow">GLOBAL STYLE LIBRARY</span>
          <h1>风格提示词库</h1>
          <p>供所有项目共享的风格模板。参考小红书、抖音上常见的 AI 视频提示词结构整理，模板均已重新归类与改写。普通用户可以新增和编辑，删除仅限管理员。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-primary" data-action="new-prompt-template">${icon('plus')} 新建提示词</button>
        </div>
      </header>

      <section class="prompt-formula">
        <div class="prompt-formula-mark">${icon('prompt')}</div>
        <div>
          <strong>通用提示词公式</strong>
          <p>主体 + 动作 + 场景 + 情绪 + 风格锚点 + 镜头语言 + 光线材质 + 人物一致性 + 画幅 + 负面约束</p>
        </div>
        <span class="chip accent">${prompts.length} 个模板</span>
      </section>

      <div class="toolbar prompt-toolbar">
        <label class="search-field">
          <span data-icon="search"></span>
          <input type="search" placeholder="搜索风格、用途、标签……" data-prompt-search />
        </label>
        <select class="select-compact" data-prompt-category aria-label="按风格分类筛选">
          <option value="all">全部分类</option>
          ${categories.map((category) => `<option value="${esc(category)}" ${appState.promptCategory === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}
        </select>
        <span class="chip muted">点击卡片下方按钮可复制完整模板</span>
      </div>

      <div class="prompt-grid" id="prompt-grid">
        ${prompts.length ? prompts.map(renderPromptCard).join('') : `
          <div class="empty-state" style="grid-column:1/-1"><div><strong>提示词库为空</strong>新建一个风格模板开始。</div></div>
        `}
        <button class="prompt-add-card" data-action="new-prompt-template">
          <span class="project-add-icon">${icon('plus')}</span>
          <strong>新建风格模板</strong>
          <span>保存一种可跨项目复用的视觉语言</span>
        </button>
      </div>
      <div id="prompt-no-results" class="empty-state" hidden style="margin-top:16px">
        <div><strong>没有匹配的模板</strong>换一个关键词或分类试试。</div>
      </div>
    </div>
  `;
}

function renderPromptCard(prompt) {
  const searchText = [prompt.name, prompt.category, prompt.summary, prompt.prompt, prompt.tips, ...(prompt.tags || [])].join(' ').toLowerCase();
  return `
    <article class="prompt-card" data-prompt-item data-category="${esc(prompt.category)}" data-search="${esc(searchText)}">
      <div class="prompt-card-head">
        <span class="chip accent">${esc(prompt.category)}</span>
        <button class="icon-button" data-action="edit-prompt-template" data-id="${esc(prompt.id)}" title="编辑模板">${icon('edit')}</button>
      </div>
      <h2>${esc(prompt.name)}</h2>
      <p class="prompt-summary">${esc(prompt.summary)}</p>
      <div class="prompt-tag-row">${(prompt.tags || []).slice(0, 4).map((tag) => `<span class="chip muted">${esc(tag)}</span>`).join('')}</div>
      <details class="prompt-details">
        <summary>查看完整提示词</summary>
        <div class="prompt-detail-block">
          <span>正向提示词</span>
          <p>${esc(prompt.prompt)}</p>
        </div>
        <div class="prompt-detail-block negative">
          <span>负面提示词</span>
          <p>${esc(prompt.negative)}</p>
        </div>
        ${prompt.tips ? `<div class="prompt-tip"><strong>使用提示</strong><p>${esc(prompt.tips)}</p></div>` : ''}
        <small class="prompt-source">${esc(prompt.source || '手动整理')}</small>
      </details>
      <footer class="prompt-card-footer">
        <button class="text-button" data-action="copy-prompt-template" data-id="${esc(prompt.id)}">${icon('copy')} 复制完整提示词</button>
        ${canDeleteGlobalLibrary() ? `<button class="icon-button danger" data-action="delete-prompt-template" data-id="${esc(prompt.id)}" title="管理员删除模板">${icon('trash')}</button>` : ''}
      </footer>
    </article>
  `;
}

/* Project fixed prompts */
function renderProjectPrompts() {
  const project = appState.project;
  if (!project) return renderProjects();
  const profile = project.promptProfile || {};
  const prompts = appState.promptLibrary || [];
  const categories = [...new Set(prompts.map((prompt) => prompt.category).filter(Boolean))];
  const templateOptions = categories.map((category) => `
    <optgroup label="${esc(category)}">
      ${prompts.filter((prompt) => prompt.category === category).map((prompt) => `<option value="${esc(prompt.id)}">${esc(prompt.name)}</option>`).join('')}
    </optgroup>
  `).join('');
  const combinedChars = [
    profile.masterPrompt,
    profile.characterPrompt,
    profile.scenePrompt,
    profile.cameraPrompt,
    profile.negativePrompt,
    profile.technicalNotes
  ].filter(Boolean).join('').length;

  return `
    <div>
      <header class="page-head">
        <div>
          <span class="eyebrow">PROJECT PROMPT PROFILE · ${esc(project.title)}</span>
          <h1>项目固定提示词</h1>
          <p>这个页面只影响「${esc(project.title)}」。每次生成画面时优先带上这些固定约束，保证角色、场景、镜头和画风不漂移。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-ghost compact" type="button" data-action="copy-project-prompts">${icon('copy')} 复制组合提示词</button>
        </div>
      </header>

      <div class="prompt-workspace">
        <form id="project-prompts-form" class="form-panel prompt-editor-form">
          <div class="form-panel-title">
            <h2>固定约束</h2>
            <span id="project-prompt-stats">${combinedChars} 字符</span>
          </div>

          <div class="prompt-field-block">
            <div class="prompt-field-number">01</div>
            <div class="field">
              <label for="master-prompt">项目总风格 / 固定前缀</label>
              <textarea id="master-prompt" name="masterPrompt" class="tall-area" placeholder="写这个项目每一张画面都必须遵守的风格、色彩、材质与世界观。">${esc(profile.masterPrompt || '')}</textarea>
              <span class="field-hint">建议写成“风格锚点 + 色彩 + 材质 + 画面质感”，不要只写“电影感”。</span>
            </div>
          </div>

          <div class="prompt-field-block">
            <div class="prompt-field-number">02</div>
            <div class="field">
              <label for="character-prompt">人物一致性锁定</label>
              <textarea id="character-prompt" name="characterPrompt" class="tall-area" placeholder="固定发型、脸型、服装、配饰、年龄感和表演气质。">${esc(profile.characterPrompt || '')}</textarea>
              <span class="field-hint">一集只讲一个人时，也建议固定本集核心角色的外观关键词。</span>
            </div>
          </div>

          <div class="prompt-field-block">
            <div class="prompt-field-number">03</div>
            <div class="field">
              <label for="scene-prompt">场景 / 美术固定规则</label>
              <textarea id="scene-prompt" name="scenePrompt" class="tall-area" placeholder="固定主场景结构、道具、时代、天气、材质与空间气质。">${esc(profile.scenePrompt || '')}</textarea>
            </div>
          </div>

          <div class="prompt-field-block">
            <div class="prompt-field-number">04</div>
            <div class="field">
              <label for="camera-prompt">镜头 / 运动固定规则</label>
              <textarea id="camera-prompt" name="cameraPrompt" class="tall-area" placeholder="固定景别、运镜、焦段、构图、帧率和镜头运动幅度。">${esc(profile.cameraPrompt || '')}</textarea>
            </div>
          </div>

          <div class="prompt-field-block">
            <div class="prompt-field-number">05</div>
            <div class="field">
              <label for="negative-prompt">负面提示词</label>
              <textarea id="negative-prompt" name="negativePrompt" class="tall-area negative-area" placeholder="列出不希望出现的画面元素">${esc(profile.negativePrompt || '')}</textarea>
              <span class="field-hint">人物畸形、风格漂移、文字水印、背景闪烁等可以直接保留为通用负面约束。</span>
            </div>
          </div>

          <div class="prompt-field-block">
            <div class="prompt-field-number">06</div>
            <div class="field">
              <label for="technical-notes">模型参数 / 技术备注</label>
              <textarea id="technical-notes" name="technicalNotes" class="tall-area" placeholder="画幅、时长、运动幅度、模型、种子、参考图策略……">${esc(profile.technicalNotes || '')}</textarea>
            </div>
          </div>

          <div class="editor-savebar" style="margin-top:20px">
            <p><span class="dirty-indicator">所有改动已保存</span> · 固定提示词只属于当前项目</p>
            <button class="button button-primary" type="submit">${icon('check')} 保存固定提示词</button>
          </div>
        </form>

        <aside class="prompt-side">
          <div class="world-note-card prompt-import-card">
            <h3>从风格库导入</h3>
            <p>选择一个全局风格模板，将正向风格和负面约束填入当前项目。导入后仍可自由修改。</p>
            <select id="style-template-select" class="select-full">
              <option value="">选择一种风格模板</option>
              ${templateOptions || '<option value="">提示词库为空</option>'}
            </select>
            <button class="button button-ghost" type="button" data-action="import-prompt-template" style="width:100%;margin-top:10px">${icon('download')} 导入到项目</button>
            <button class="text-button" data-action="open-prompt-library" style="margin-top:12px">查看完整风格提示词库 ${icon('arrow')}</button>
          </div>

          <div class="prompt-compose-card">
            <span class="eyebrow">PROMPT COMPOSITION</span>
            <h3>固定提示词如何组合</h3>
            <ol class="prompt-steps">
              <li><b>总风格</b><span>确定项目基本视觉语言</span></li>
              <li><b>人物与场景</b><span>锁定跨镜头一致性</span></li>
              <li><b>镜头与参数</b><span>控制运动、画幅和节奏</span></li>
              <li><b>负面约束</b><span>降低畸形、漂移和廉价感</span></li>
            </ol>
            <div class="prompt-count-note">
              <strong>${combinedChars}</strong>
              <span>当前固定文本总字符</span>
            </div>
          </div>

          <div class="world-note-card">
            <h3>使用建议</h3>
            <p>先复制项目固定提示词，再追加本集镜头描述。不要把整集剧本塞进画面提示词；一镜只写一个动作和一个视觉重点。</p>
          </div>
        </aside>
      </div>
    </div>
  `;
}

/* Project dashboard */
function renderDashboard() {
  const project = appState.project;
  if (!project) return renderProjects();
  if (isLiveAiProject(project)) return renderLiveAiDashboard();
  const episodes = project.episodes || [];
  const characters = project.characters || [];
  const assets = project.assets || [];
  const primaryEpisode = episodes[0] || null;
  const recentAssets = [...assets].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 4);
  const averageProgress = projectProgress(project);
  const landscape = isLandscapeFormat(project.format);
  const rules = (project.rules || []).slice(0, 4);

  return `
    <div class="dashboard">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">ACTIVE PROJECT · ${esc(projectRoleLabel(project.myRole))} · ${esc(aspectLabel(project.format))} · ${esc(project.status || '开发中')}</span>
          <h1>${esc(project.title)}</h1>
          <span class="hero-english">${esc(project.englishTitle || 'PROJECT')}</span>
          <p class="hero-logline">${esc(project.logline || project.subtitle || '这个项目还没有一句话梗概。')}</p>
          <div class="hero-actions">
            <button class="button button-primary" data-action="new-episode">${icon('plus')} 新建一集</button>
            <button class="button button-ghost" data-view="episodes">${icon('film')} 进入剧集</button>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-cover-orbit"></div>
          <img class="hero-cover ${landscape ? 'landscape' : ''}" src="${esc(imageOrPlaceholder(project.coverImageUrl))}" alt="${esc(project.title)}封面" />
        </div>
      </section>

      <section class="stats-grid" aria-label="项目数据">
        <div class="stat-card">
          <span class="stat-label">剧集数量</span>
          <strong class="stat-value">${formatNumber(episodes.length)}</strong>
          <span class="stat-note">这个项目下的全部剧集</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">人物档案</span>
          <strong class="stat-value">${formatNumber(characters.length)}</strong>
          <span class="stat-note">仅属于当前项目</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">图片资产</span>
          <strong class="stat-value">${formatNumber(assets.length)}</strong>
          <span class="stat-note">人物、场景、道具、服装与封面等</span>
        </div>
        <div class="stat-card accented">
          <span class="stat-label">平均完成度</span>
          <strong class="stat-value">${averageProgress}<small>%</small></strong>
          <span class="stat-note">${esc(primaryEpisode?.status || '等待开始')}</span>
          <div class="progress-ring" style="--value:${averageProgress}"><span>${averageProgress}%</span></div>
        </div>
      </section>

      <section class="dashboard-columns">
        <div>
          <div class="section-heading">
            <div><h2>剧集流水线</h2><p>这个项目的内容，不会出现在其他项目里。</p></div>
            <button class="text-button" data-view="episodes">查看全部 ${icon('arrow')}</button>
          </div>
          <div class="episode-stack">
            ${episodes.length ? episodes.map((episode) => renderDashboardEpisode(episode, project.format)).join('') : `
              <div class="empty-state">
                <div><strong>这个项目还没有剧集</strong>新建第一集，开始写这个故事。</div>
              </div>
            `}
          </div>
        </div>

        <div>
          <div class="section-heading">
            <div><h2>最近资产</h2><p>只展示当前项目的图片。</p></div>
            <button class="text-button" data-view="assets">资产库 ${icon('arrow')}</button>
          </div>
          <div class="recent-assets">
            ${recentAssets.length ? recentAssets.map((asset) => `
              <button class="asset-mini" data-action="edit-asset" data-id="${esc(asset.id)}" style="border:0;padding:0;text-align:left">
                <img src="${esc(imageOrPlaceholder(asset.imageUrl))}" alt="${esc(asset.name)}" loading="lazy" />
                <div class="asset-mini-copy">
                  <strong>${esc(asset.name)}</strong>
                  <span>${esc(asset.category)} · ${esc(formatDate(asset.updatedAt, true))}</span>
                </div>
              </button>
            `).join('') : `
              <div class="empty-state" style="grid-column:1/-1"><div><strong>还没有图片资产</strong>上传第一张项目参考。</div></div>
            `}
          </div>
          <div class="rules-panel">
            <h3>项目规则</h3>
            <ol class="rules-list">
              ${rules.length ? rules.map((rule) => `<li>${esc(rule)}</li>`).join('') : '<li>尚未填写项目规则。</li>'}
            </ol>
            <button class="text-button" data-view="world" style="margin-top:14px">编辑世界设定 ${icon('arrow')}</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderLiveAiDashboard() {
  const project = appState.project;
  const episodes = project.liveAi?.episodes || [];
  const segments = episodes.flatMap((episode) => episode.segments || []);
  const confirmed = segments.filter((segment) => segment.noMoreChanges).length;
  return `
    <div class="dashboard live-ai-dashboard">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">LIVE ACTION + AI · ${esc(projectRoleLabel(project.myRole))} · ${esc(project.status || '开发中')}</span>
          <h1>${esc(project.title)}</h1>
          <span class="hero-english">${esc(project.englishTitle || 'LIVE ACTION + AI')}</span>
          <p class="hero-logline">${esc(project.logline || project.subtitle || '实拍片段与 AI 修改片段协作项目。')}</p>
          <div class="hero-actions"><button class="button button-primary" data-action="create-live-ai-episode">${icon('plus')} 新建需要AI化的剧集</button><button class="button button-ghost" data-view="episodes">${icon('film')} 进入AI化剧集</button></div>
        </div>
        <div class="hero-visual"><div class="hero-cover-orbit"></div><img class="hero-cover ${isLandscapeFormat(project.format) ? 'landscape' : ''}" src="${esc(imageOrPlaceholder(project.coverImageUrl))}" alt="${esc(project.title)}封面" /></div>
      </section>
      <section class="stats-grid">
        <div class="stat-card"><span class="stat-label">需要AI化剧集</span><strong class="stat-value">${formatNumber(episodes.length)}</strong><span class="stat-note">可自由创建任意集数</span></div>
        <div class="stat-card"><span class="stat-label">AI片段</span><strong class="stat-value">${formatNumber(segments.length)}</strong><span class="stat-note">实拍后需要AI制作的片段</span></div>
        <div class="stat-card"><span class="stat-label">已确认片段</span><strong class="stat-value">${formatNumber(confirmed)}</strong><span class="stat-note">已经发送到成片数据库</span></div>
        <div class="stat-card accented"><span class="stat-label">AI制作成品</span><strong class="stat-value">${formatNumber(project.liveAi?.outputs?.length || 0)}</strong><span class="stat-note">当前最终版本</span></div>
      </section>
      <section class="dashboard-columns">
        <div><div class="section-heading"><div><h2>AI化剧集</h2><p>按片段上传实拍素材并填写 AI 制作要求。</p></div><button class="text-button" data-view="episodes">查看全部 ${icon('arrow')}</button></div><div class="episode-stack">${episodes.length ? episodes.slice().sort((a,b)=>a.number-b.number).map((episode)=>`<button class="episode-card landscape" data-view="episodes" style="width:100%;text-align:left"><span class="episode-card-cover" style="display:grid;place-items:center;background:var(--teal-wash);color:var(--teal);font-family:var(--font-mono);font-size:24px">${formatNumber(episode.number)}</span><div><h3>第 ${formatNumber(episode.number)} 集 · ${esc(episode.title)}</h3><p>${esc(episode.notes || `${episode.segments.length} 个需要AI制作的片段`)}</p><div class="episode-meta"><span class="chip accent">${formatNumber(episode.segments.length)} 个片段</span><span class="chip muted">${formatNumber(episode.segments.filter((segment)=>segment.noMoreChanges).length)} 个已确认</span></div></div><span class="episode-card-arrow">${icon('arrow')}</span></button>`).join('') : '<div class="empty-state"><div><strong>还没有需要AI化的剧集</strong>先创建第一集，再添加片段。</div></div>'}</div></div>
        <div><div class="section-heading"><div><h2>快速入口</h2><p>实拍+AI 独立工作流。</p></div></div><div class="rules-panel"><h3>工作流程</h3><ol class="rules-list"><li>创建任意集数</li><li>为每一集添加 AI 片段并上传实拍视频</li><li>在 AI 片段素材库创建修改片段</li><li>故事板补齐画面</li><li>确认无修改后进入 AI制作成品</li></ol><button class="text-button" data-view="draw-assets" style="margin-top:14px">进入AI片段素材库 ${icon('arrow')}</button><button class="text-button" data-view="storyboard" style="margin-top:10px">打开故事板 ${icon('arrow')}</button></div></div>
      </section>
    </div>
  `;
}

function renderDashboardEpisode(episode, projectFormat = '') {
  const landscape = isLandscapeFormat(projectFormat);
  return `
    <button class="episode-card ${landscape ? 'landscape' : ''}" data-action="edit-episode" data-id="${esc(episode.id)}" style="width:100%;text-align:left">
      <img class="episode-card-cover ${landscape ? 'landscape' : ''}" src="${esc(imageOrPlaceholder(episode.coverImageUrl))}" alt="" loading="lazy" />
      <div>
        <h3>第 ${formatNumber(episode.number)} 集 · ${esc(episode.title)}</h3>
        <p>${esc(truncate(episode.logline, 80))}</p>
        <div class="episode-meta">
          <span class="chip accent"><span class="status-dot"></span>${esc(episode.status)}</span>
          <span class="chip muted">${esc(episode.duration || '时长待定')}</span>
          <span class="chip muted">${Number(episode.progress) || 0}%</span>
          <span class="chip ${episode.videoPrompts ? 'teal' : 'muted'}">${episode.videoPrompts ? '视频提示词已建' : '视频提示词待建'}</span>
        </div>
      </div>
      <span class="episode-card-arrow">${icon('arrow')}</span>
    </button>
  `;
}

/* Episodes */
function renderEpisodes() {
  if (isLiveAiProject()) return renderLiveAiEpisodes();
  const project = appState.project;
  if (!project) return renderProjects();
  const episodes = project.episodes || [];
  const episode = currentEpisode();
  const sidebar = `
    <aside class="episode-sidebar">
      <div class="episode-sidebar-head">
        <strong>${esc(project.title)}</strong>
        <div class="episode-sidebar-actions">
          <button class="icon-button" data-action="import-script" title="导入剧本">${icon('upload')}</button>
          <button class="icon-button" data-action="new-episode" title="新建剧集">${icon('plus')}</button>
        </div>
      </div>
      <div class="episode-list">
        ${episodes.length ? episodes.map((item) => `
          <button class="episode-list-item ${item.id === episode?.id ? 'is-active' : ''}" data-action="select-episode" data-id="${esc(item.id)}">
            <span class="episode-number">${formatNumber(item.number)}</span>
            <span class="episode-list-copy">
              <strong>${esc(item.title)}</strong>
              <span>${esc(item.status)} · ${Number(item.progress) || 0}% · 提示词${item.videoPrompts ? '✓' : '—'}</span>
            </span>
          </button>
        `).join('') : '<p class="table-muted" style="padding:10px">这个项目还没有剧集。</p>'}
      </div>
    </aside>
  `;

  if (!episode) {
    return `
      <div class="episode-workspace">
        ${sidebar}
        <div class="empty-state"><div><strong>新建第一集或导入完整剧本</strong><p>支持 Word DOCX 和 TXT，导入后可自动整理剧集、提示词、人物与道具。</p><button class="button button-primary" data-action="import-script">${icon('upload')} 导入剧本</button></div></div>
      </div>
    `;
  }

  return `
    <div class="episode-workspace">
      ${sidebar}
      <div class="episode-editor">
        <header class="editor-header">
          <div>
            <span class="eyebrow">${esc(project.title)} · EPISODE ${formatNumber(episode.number)} · ${esc(episode.status)}</span>
            <h1>${esc(episode.title)}</h1>
            <p>${esc(episode.logline || '这一集还没有一句话梗概。')}</p>
          </div>
          <div class="editor-header-actions">
            <button class="button button-ghost compact" data-action="import-script">${icon('upload')} 导入剧本</button>
            <button class="button button-ghost compact" data-action="export-episode" data-id="${esc(episode.id)}">${icon('download')} 导出剧本</button>
            <button class="button button-ghost compact" data-action="rename-episode" data-id="${esc(episode.id)}">${icon('edit')} 修改名称</button>
            <button class="button button-ghost compact" data-action="duplicate-episode" data-id="${esc(episode.id)}">${icon('copy')} 复制</button>
            ${canDirectDeleteEpisode() ? `<button class="icon-button danger" data-action="delete-episode" data-id="${esc(episode.id)}" title="删除剧集">${icon('trash')}</button>` : canRequestEpisodeDeletion() ? `<button class="button button-danger compact" data-action="request-delete-episode" data-id="${esc(episode.id)}">${icon('trash')} 申请删除剧集</button>` : ''}
          </div>
        </header>

        ${episode.deleteRequest?.status === 'pending' ? `
          <section class="episode-deletion-request ${canDirectDeleteEpisode() ? 'is-admin' : 'is-pending'}">
            <div>
              <span class="eyebrow">DELETE REQUEST</span>
              <h3>导演申请删除本集</h3>
              <p>${esc(episode.deleteRequest.requestedByName || '导演')} 于 ${formatDate(episode.deleteRequest.requestedAt, true)} ${formatTime(episode.deleteRequest.requestedAt)} 提交申请。</p>
              ${episode.deleteRequest.reason ? `<p>原因：${esc(episode.deleteRequest.reason)}</p>` : '<p>未填写删除原因。</p>'}
            </div>
            ${canDirectDeleteEpisode() ? `<div class="episode-deletion-request-actions"><button class="button button-danger compact" type="button" data-action="review-episode-deletion" data-id="${esc(episode.id)}" data-decision="approve">同意删除</button><button class="button button-ghost compact" type="button" data-action="review-episode-deletion" data-id="${esc(episode.id)}" data-decision="reject">拒绝申请</button></div>` : '<span class="chip muted">等待管理员审批</span>'}
          </section>
        ` : ''}

        <form id="episode-form" class="form-stack" data-id="${esc(episode.id)}">
          <section class="form-panel">
            <div class="form-panel-title"><h2>剧集信息</h2><span>修改后点击底部保存</span></div>
            <div class="form-grid three">
              <div class="field"><label for="episode-number">集数</label><input id="episode-number" name="number" type="number" min="1" value="${Number(episode.number) || 1}" /></div>
              <div class="field"><label for="episode-title">剧集名称</label><input id="episode-title" name="title" value="${esc(episode.title)}" required /></div>
              <div class="field"><label for="episode-status">状态</label><select id="episode-status" name="status">${['构思中', '剧本初稿', '剧本定稿', '分镜中', '制作中', '待发布', '已发布'].map((status) => `<option ${episode.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select></div>
              <div class="field span-2"><label for="episode-logline">一句话梗概</label><textarea id="episode-logline" name="logline" class="compact-area">${esc(episode.logline || '')}</textarea></div>
              <div class="field"><label for="episode-duration">目标时长</label><input id="episode-duration" name="duration" value="${esc(episode.duration || '')}" placeholder="例如 7 分 20 秒" /><small>用于排期，不会限制剧本长度。</small></div>
              <div class="field span-2"><label for="episode-progress">完成度 <span id="progress-value">${Number(episode.progress) || 0}%</span></label><input id="episode-progress" name="progress" type="range" min="0" max="100" step="1" value="${Number(episode.progress) || 0}" /></div>
            </div>
          </section>

          <section class="form-panel">
            <div class="form-panel-title">
              <h2>剧本正文</h2>
              <div class="script-toolbar"><span id="script-stats">${String(episode.script || '').length} 字符</span><button type="button" class="text-button" data-action="copy-script">${icon('copy')} 复制全文</button></div>
            </div>
            <div class="field">
              <label for="episode-script">剧本 / Markdown</label>
              <textarea id="episode-script" name="script" class="script-area" spellcheck="false" placeholder="在这里写剧本、对白、镜头描述……">${esc(episode.script || '')}</textarea>
              <span class="field-hint">支持纯文本和 Markdown。网站只负责存储与整理，不会重新改写你的内容。</span>
            </div>
          </section>

          <section class="form-panel video-prompt-panel">
            <div class="video-prompt-heading">
              <div>
                <span class="eyebrow">EPISODE VIDEO PROMPT BOARD</span>
                <div class="video-prompt-title-line">
                  <span class="video-prompt-ep">EP${formatNumber(episode.number)}</span>
                  <h2>${esc(episode.title)} · 视频提示词</h2>
                  <span class="chip ${episode.videoPrompts ? 'teal' : 'muted'}">${episode.videoPrompts ? '已建立' : '待建立'}</span>
                </div>
                <p>这个板块只属于当前剧集，用来保存逐镜头视频生成提示词。它会随剧集一起复制、保存和备份。</p>
              </div>
              <div class="script-toolbar">
                <span id="video-prompt-stats">${String(episode.videoPrompts || '').length} 字符</span>
                <button type="button" class="text-button" data-action="copy-video-prompts">${icon('copy')} 复制全部</button>
              </div>
            </div>
            <div class="video-prompt-layout">
              <div class="field">
                <label for="episode-video-prompts">视频提示词 / 镜头卡</label>
                <textarea id="episode-video-prompts" name="videoPrompts" class="script-area video-prompt-area" spellcheck="false" placeholder="在这里写本集逐镜头视频提示词。建议使用：镜号 + 人物固定造型 + 动作 + 场景 + 景别 + 光线 + 时长 + 负面约束。">${esc(episode.videoPrompts || '')}</textarea>
                <span class="field-hint">推荐一个镜头一张提示词卡；生成时叠加“项目固定提示词”，不要把整集剧本一次塞进模型。</span>
              </div>
              <aside class="video-prompt-guide">
                <span class="eyebrow">QUICK TOOLS</span>
                <h3>本集提示词结构</h3>
                <ol>
                  <li><b>固定前缀</b><span>项目风格 + 人物一致性</span></li>
                  <li><b>镜头动作</b><span>一个镜头只写一个动作</span></li>
                  <li><b>光线与材质</b><span>明确主光、色温和质感</span></li>
                  <li><b>画幅时长</b><span>${aspectLabel(project.format)}，5–8 秒</span></li>
                  <li><b>负面约束</b><span>防崩坏、漂移和廉价感</span></li>
                </ol>
                <button type="button" class="button button-ghost compact" data-action="prepend-project-prompts">${icon('plus')} 带入项目固定提示词</button>
                <button type="button" class="text-button" data-action="insert-video-shot-template">${icon('copy')} 插入单镜头模板</button>
                <div class="video-prompt-note">
                  新剧集也会自动拥有这个区域，但从空白开始。
                </div>
              </aside>
            </div>
          </section>

          <section class="form-panel">
            <div class="form-panel-title"><h2>创作拆解</h2><span>每行一个条目</span></div>
            <div class="form-grid">
              <div class="field"><label for="episode-key-beats">关键情节点</label><textarea id="episode-key-beats" name="keyBeats" class="tall-area">${esc((episode.keyBeats || []).join('\n'))}</textarea></div>
              <div class="field"><label for="episode-next-actions">下一步工作</label><textarea id="episode-next-actions" name="nextActions" class="tall-area">${esc((episode.nextActions || []).join('\n'))}</textarea></div>
              <div class="field span-2"><label for="episode-notes">制作备注 / 导演阐述</label><textarea id="episode-notes" name="notes" class="compact-area">${esc(episode.notes || '')}</textarea></div>
            </div>
          </section>

          <section class="form-panel">
            <div class="form-panel-title"><h2>人物与资产</h2><span>只列出当前项目的数据</span></div>
            <div class="field" style="margin-bottom:18px">
              <span class="field-label">人物</span>
              <div class="check-grid">
                ${project.characters.length ? project.characters.map((character) => `
                  <label class="check-card">
                    <input type="checkbox" name="characterIds" value="${esc(character.id)}" ${(episode.characterIds || []).includes(character.id) ? 'checked' : ''} />
                    <img src="${esc(imageOrPlaceholder(character.primaryImageUrl))}" alt="" loading="lazy" />
                    <span class="check-card-copy"><strong>${esc(character.name)}</strong><span>${esc(character.role || character.species)}</span></span>
                  </label>
                `).join('') : '<span class="field-hint">这个项目还没有人物档案。</span>'}
              </div>
            </div>
            <div class="field">
              <span class="field-label">图片资产</span>
              <div class="check-grid">
                ${project.assets.length ? project.assets.map((asset) => `
                  <label class="check-card">
                    <input type="checkbox" name="assetIds" value="${esc(asset.id)}" ${(episode.assetIds || []).includes(asset.id) ? 'checked' : ''} />
                    <img src="${esc(imageOrPlaceholder(asset.imageUrl))}" alt="" loading="lazy" />
                    <span class="check-card-copy"><strong>${esc(asset.name)}</strong><span>${esc(asset.category)}</span></span>
                  </label>
                `).join('') : '<span class="field-hint">这个项目还没有图片资产。</span>'}
              </div>
            </div>
          </section>

          <section class="form-panel">
            <div class="form-panel-title"><h2>封面与发布</h2><span>建议画幅：${aspectLabel(project.format)}</span></div>
            <div class="cover-editor ${isLandscapeFormat(project.format) ? 'landscape' : ''}">
              <img id="episode-cover-preview" class="cover-preview ${isLandscapeFormat(project.format) ? 'landscape' : ''}" src="${esc(imageOrPlaceholder(episode.coverImageUrl))}" alt="封面预览" />
              <div class="form-stack" style="gap:14px">
                <label class="upload-drop" style="min-height:110px">
                  <input type="file" name="coverFile" accept="image/png,image/jpeg,image/webp,image/gif" data-preview-target="episode-cover-preview" />
                  <span class="upload-drop-copy">${icon('upload')}<strong>上传新的剧集封面</strong><span>支持 PNG / JPG / WebP / GIF，最大 12 MB</span></span>
                </label>
                <div class="field"><label for="episode-publish-copy">发布文案</label><textarea id="episode-publish-copy" name="publishCopy" class="compact-area">${esc(episode.publishCopy || '')}</textarea></div>
              </div>
            </div>
          </section>

          <div class="editor-savebar">
            <p><span class="dirty-indicator">所有改动已保存</span> · 本地数据文件会即时写入</p>
            <div style="display:flex;gap:8px">
              ${canDirectDeleteEpisode() ? `<button class="button button-ghost compact" type="button" data-action="delete-episode" data-id="${esc(episode.id)}">${icon('trash')} 删除</button>` : canRequestEpisodeDeletion() ? `<button class="button button-danger compact" type="button" data-action="request-delete-episode" data-id="${esc(episode.id)}">${icon('trash')} 申请删除</button>` : ''}
              <button class="button button-primary" type="submit">${icon('check')} 保存本集</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;
}

/* Chat horror quick production */
const CHAT_KIND_LABELS = {
  'chat-message': '文字消息',
  'chat-image': '图片 / 截图',
  'chat-system': '时间 / 系统',
  'chat-thread': '切换会话'
};
const CHAT_AVATAR_COLORS = ['#4f6a73', '#7f5b4f', '#5d5f8a', '#6a7650', '#8b5d78', '#47597a', '#7d6a45', '#5f6e66'];
const PHONE_CONSISTENT_CONTACTS = ['许北', '陈放', '苏晚', '周启', '王嘉宁', '赵一鸣', '顾明', '姜禾'];

function chatUid() {
  return `chat-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function phoneDefaultHomeApps() {
  return [
    { id: 'wechat', label: '微信', glyph: 'chat', tone: 'wechat', badge: '6', action: 'phone-wechat', dock: false, iconUrl: '' },
    { id: 'monitor', label: '监控', glyph: 'monitor', tone: 'monitor', badge: '3', action: 'phone-monitor', dock: false, iconUrl: '' },
    { id: 'album', label: '相册', glyph: 'image', tone: 'album', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'camera', label: '相机', glyph: 'image', tone: 'camera', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'browser', label: '浏览器', glyph: 'globe', tone: 'browser', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'clock', label: '时钟', glyph: 'clock', tone: 'clock', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'files', label: '文件管理', glyph: 'folder', tone: 'files', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'settings', label: '设置', glyph: 'grid', tone: 'settings', badge: '+', action: '', dock: false, iconUrl: '' },
    { id: 'music', label: '音乐', glyph: 'spark', tone: 'music', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'map', label: '地图', glyph: 'globe', tone: 'map', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'weather', label: '天气', glyph: 'spark', tone: 'weather', badge: '', action: '', dock: false, iconUrl: '' },
    { id: 'notes', label: '备忘录', glyph: 'book', tone: 'notes', badge: '3', action: '', dock: false, iconUrl: '' },
    { id: 'phone', label: '电话', glyph: 'smartphone', tone: 'phone', badge: '', action: '', dock: true, iconUrl: '' },
    { id: 'messages', label: '信息', glyph: 'chat', tone: 'messages', badge: '2', action: '', dock: true, iconUrl: '' },
    { id: 'dock-browser', label: '浏览器', glyph: 'globe', tone: 'browser', badge: '', action: '', dock: true, iconUrl: '' },
    { id: 'dock-camera', label: '相机', glyph: 'image', tone: 'camera', badge: '', action: '', dock: true, iconUrl: '' }
  ];
}

function normalizePhoneHomeApps(apps) {
  const defaults = phoneDefaultHomeApps();
  if (!Array.isArray(apps)) return defaults;
  return defaults.map((fallback, index) => {
    const saved = apps.find((item) => item?.id === fallback.id) || apps[index] || {};
    return {
      ...fallback,
      ...saved,
      id: fallback.id,
      dock: fallback.dock,
      label: String(saved.label ?? fallback.label).trim() || fallback.label,
      glyph: String(saved.glyph || fallback.glyph),
      tone: String(saved.tone || fallback.tone),
      badge: String(saved.badge ?? fallback.badge),
      action: String(saved.action ?? fallback.action),
      iconUrl: String(saved.iconUrl || '')
    };
  });
}

function phoneGroupBaseName(name) {
  return String(name || '').replace(/[（(]\d+[）)]\s*$/g, '').trim();
}

function phoneGroupNameWithCount(name, count) {
  const base = phoneGroupBaseName(name) || '聊天群';
  const total = Math.max(0, Number(count) || 0);
  return total ? `${base}（${total}）` : base;
}

function phoneMembershipNextCount(text, current) {
  const value = String(text || '');
  let match = /群成员由\s*(\d+)\s*(?:人)?\s*(?:变为|增加到|减少到)\s*(\d+)/.exec(value);
  if (match) return Number(match[2]);
  match = /群成员数[：:\s]*(\d+)/.exec(value);
  if (match) return Number(match[1]);
  if (/加入(?:了)?群聊|已加入群聊/.test(value)) return current + 1;
  if (/退出(?:了)?群聊|已退出群聊|移出群聊|被移出群聊/.test(value)) return current - 1;
  return null;
}

function phoneGroupCountInfo(thread, draft) {
  if (!thread || thread.type !== 'group') return { initial: 1, final: 1, events: [] };
  const manualCount = Number(draft?.meta?.manualGroupCount);
  if (Number.isFinite(manualCount) && manualCount > 0) {
    return { initial: manualCount, final: manualCount, events: [] };
  }
  const nameMatch = /[（(](\d+)[）)]\s*$/.exec(String(thread.name || ''));
  let count = nameMatch ? Number(nameMatch[1]) : Math.max(1, Number(draft?.meta?.memberCount) || 1);
  const initial = count;
  const events = [];
  for (const item of thread.messages || []) {
    if (item.kind !== 'chat-system') continue;
    const next = phoneMembershipNextCount(item.text, count);
    if (next === null || next === count) continue;
    count = Math.max(1, next);
    events.push({ itemId: item.id, index: (thread.messages || []).indexOf(item), count });
  }
  return { initial, final: count, events };
}

function phoneGroupCountAtTimings(thread, draft, timings, localTime = Infinity) {
  const info = phoneGroupCountInfo(thread, draft);
  if (!Number.isFinite(localTime)) return info.final;
  let count = info.initial;
  for (const timing of timings || []) {
    if (timing.start > localTime) break;
    if (timing.item?.kind !== 'chat-system') continue;
    const next = phoneMembershipNextCount(timing.item.text, count);
    if (next !== null) count = Math.max(1, next);
  }
  return count;
}

function phoneThreadDisplayLabel(thread, draft, count = null, useFinal = true) {
  if (!thread || thread.type !== 'group') {
    const contact = phoneWechatContactForThread(thread, draft);
    return contact?.name || thread?.name || '聊天';
  }
  const total = count === null ? (useFinal ? phoneGroupCountInfo(thread, draft).final : phoneGroupCountInfo(thread, draft).initial) : count;
  return phoneGroupNameWithCount(thread.name, total);
}

function phoneStableContactId(name, index = 0) {
  let hash = 0;
  for (const char of String(name || index)) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return `contact-${hash.toString(16).padStart(8, '0')}`;
}

function phoneDefaultWechatContacts(draft = null) {
  return PHONE_CONSISTENT_CONTACTS.map((name, index) => ({
    id: phoneStableContactId(name, index),
    sourceName: name,
    name,
    avatarUrl: draft?.meta?.avatars?.[name] || ''
  }));
}

function normalizePhoneWechatContacts(contacts, draft = null) {
  const defaults = phoneDefaultWechatContacts(draft);
  if (!Array.isArray(contacts)) return defaults;
  if (!contacts.length) return [];
  return contacts.map((contact, index) => {
    const sourceName = String(contact.sourceName || contact.name || defaults[index]?.sourceName || `新联系人${index + 1}`).trim();
    const name = String(contact.name || sourceName).trim() || sourceName;
    return {
      id: String(contact.id || phoneStableContactId(sourceName, index)),
      sourceName,
      name,
      avatarUrl: String(contact.avatarUrl || draft?.meta?.avatars?.[sourceName] || draft?.meta?.avatars?.[name] || '')
    };
  });
}

function phoneEnsureWechatContacts(draft) {
  if (!draft) return [];
  draft.meta.wechatContacts = normalizePhoneWechatContacts(draft.meta.wechatContacts, draft);
  return draft.meta.wechatContacts;
}

function phoneWechatContactForThread(thread, draft) {
  if (!thread || thread.type === 'group') return null;
  return phoneEnsureWechatContacts(draft).find((contact) => contact.id === thread.contactId || contact.sourceName === thread.name || contact.name === thread.name) || null;
}

function phoneGroupCountFromMessages(baseCount, messages) {
  let count = Math.max(1, Number(baseCount) || 1);
  for (const item of messages || []) {
    if (item.kind !== 'chat-system') continue;
    const next = phoneMembershipNextCount(item.text, count);
    if (next !== null) count = Math.max(1, next);
  }
  return count;
}

function phoneGroupEffectiveCount(draft, messages = null) {
  const meta = draft?.meta || {};
  if (Number.isFinite(Number(meta.manualGroupCount)) && Number(meta.manualGroupCount) > 0) {
    return Math.max(1, Number(meta.manualGroupCount));
  }
  const nameMatch = /[（(](\d+)[）)]\s*$/.exec(String(meta.groupName || ''));
  const base = nameMatch ? Number(nameMatch[1]) : Math.max(1, Number(meta.memberCount) || 1);
  return phoneGroupCountFromMessages(base, messages || []);
}

function normalizePhoneGroupMembers(members, draft, count) {
  const target = Math.max(1, Number(count) || 1);
  const contacts = phoneEnsureWechatContacts(draft);
  const seeds = [draft?.meta?.operator || '我', ...contacts.map((contact) => contact.name)];
  const source = Array.isArray(members) ? members : [];
  const result = source.map((member, index) => {
    const name = String(member.name || seeds[index] || `成员${index + 1}`).trim() || `成员${index + 1}`;
    return {
      id: String(member.id || phoneStableContactId(`group-${name}`, index)),
      sourceName: String(member.sourceName || name).trim() || name,
      name,
      avatarUrl: String(member.avatarUrl || draft?.meta?.avatars?.[member.sourceName] || draft?.meta?.avatars?.[name] || '')
    };
  });
  while (result.length < target) {
    const index = result.length + 1;
    const name = seeds[result.length] || `成员${index}`;
    result.push({
      id: phoneStableContactId(`group-${name}`, index),
      sourceName: name,
      name,
      avatarUrl: draft?.meta?.avatars?.[name] || ''
    });
  }
  return result.slice(0, target);
}

function phoneEnsureGroupMembers(draft, countOverride = null) {
  if (!draft) return [];
  const count = countOverride === null ? phoneGroupEffectiveCount(draft, draft.messages) : Math.max(1, Number(countOverride) || 1);
  const existingLength = Array.isArray(draft.meta.groupMembers) ? draft.meta.groupMembers.length : 0;
  const target = Math.max(count, existingLength);
  draft.meta.groupMembers = normalizePhoneGroupMembers(draft.meta.groupMembers, draft, target);
  return draft.meta.groupMembers;
}

function phoneGroupMemberForSpeaker(draft, speaker) {
  const clean = String(speaker || '').replace(/（.*?）/g, '').trim();
  if (!clean) return null;
  return phoneEnsureGroupMembers(draft).find((member) => member.sourceName === clean || member.name === clean || member.name === String(speaker || '').trim()) || null;
}

function phoneProfileFromMeta(meta) {
  return {
    lockWallpaperUrl: String(meta?.lockWallpaperUrl || ''),
    homeWallpaperUrl: String(meta?.homeWallpaperUrl || ''),
    chatWallpaperUrl: String(meta?.chatWallpaperUrl || ''),
    homeDateText: String(meta?.homeDateText || ''),
    homeCountdownLabel: String(meta?.homeCountdownLabel || ''),
    homeCountdownDays: Math.max(0, Number(meta?.homeCountdownDays) || 0),
    homeCountdownUnit: String(meta?.homeCountdownUnit || '天'),
    homeApps: normalizePhoneHomeApps(meta?.homeApps),
    wechatContacts: normalizePhoneWechatContacts(meta?.wechatContacts, { meta }),
    groupMembers: Array.isArray(meta?.groupMembers)
      ? meta.groupMembers.map((member) => ({
          id: String(member.id || ''),
          sourceName: String(member.sourceName || member.name || ''),
          name: String(member.name || ''),
          avatarUrl: String(member.avatarUrl || '')
        }))
      : [],
    avatars: meta?.avatars && typeof meta.avatars === 'object' ? { ...meta.avatars } : {}
  };
}

function chatDefaultMeta(episode) {
  return {
    homeDateText: '2月27日',
    homeCountdownLabel: '距离高考还有',
    homeCountdownDays: 132,
    homeCountdownUnit: '天',
    homeApps: phoneDefaultHomeApps(),
    wechatContacts: [],
    groupMembers: [],
    manualGroupCount: null,
    kind: 'chat-meta',
    groupName: episode?.number === 2 ? '高三七班留校群（17）' : episode?.number === 3 ? '高三七班留校群（16）' : '高三七班留校群（17）',
    clock: episode?.number === 2 ? '00:13' : episode?.number === 3 ? '03:52' : '23:47',
    operator: '林予安',
    memberCount: episode?.number === 3 ? 16 : 17,
    warningEnabled: true,
    seriesFinale: false,
    warningTitle: '本剧含惊吓画面 请谨慎观看',
    warningBody: '本剧剧情及画面均为虚构，与现实人物、地点和事件无对应关系。',
    theme: 'dark',
    platform: 'iPhone 深色模式',
    lockDate: '3月2日 星期一',
    lockWallpaperUrl: '/seed/iphone-lock-wallpaper.svg',
    homeWallpaperUrl: '/seed/iphone-home-wallpaper.svg',
    chatWallpaperUrl: '/seed/iphone-chat-wallpaper.svg',
    monitorVideoUrl: '',
    monitorTitle: '校园监控',
    avatars: {}
  };
}

function chatStarterMessages(episode) {
  const number = Number(episode?.number) || 1;
  if (number === 2) {
    return [
      { kind: 'chat-system', text: '3月2日 00:13', time: '00:13', duration: 1.2 },
      { kind: 'chat-message', side: 'in', speaker: '苏晚', text: '断电了。谁在走廊？', time: '00:13', duration: 2.3 },
      { kind: 'chat-message', side: 'out', speaker: '林予安', text: '所有人锁门，不许出去。', time: '00:14', duration: 2.4 },
      { kind: 'chat-message', side: 'in', speaker: '陈放', text: '305门口有人敲门，说是小北。', time: '00:14', duration: 3.1 },
      { kind: 'chat-message', side: 'out', speaker: '林予安', text: '小北在我旁边。不要开门。', time: '00:14', duration: 2.8 },
      { kind: 'chat-image', side: 'in', speaker: '许北', text: '门外有三个人。其中一个是我。', time: '00:15', duration: 4.5 },
      { kind: 'chat-system', text: '00:15 · 群成员由 17 变为 18', time: '00:15', duration: 1.5 },
      { kind: 'chat-message', side: 'in', speaker: '林予安（我）', text: '不要开门。', time: '00:15', duration: 1.8 }
    ];
  }
  if (number === 3) {
    return [
      { kind: 'chat-system', text: '3月2日 03:52', time: '03:52', duration: 1.2 },
      { kind: 'chat-system', text: '群主“林予安”已退出群聊', time: '03:52', duration: 1.6 },
      { kind: 'chat-message', side: 'in', speaker: '林予安（新群主）', text: '所有人到食堂集合，我会逐个确认身份。', time: '03:53', duration: 3.5 },
      { kind: 'chat-message', side: 'out', speaker: '林予安', text: '不要听他的。我就在这里。', time: '03:53', duration: 2.8 },
      { kind: 'chat-message', side: 'in', speaker: '苏晚', text: '那群里两个林予安，哪个是真的？', time: '03:54', duration: 3.3 },
      { kind: 'chat-image', side: 'in', speaker: '顾明', text: '手写名字。每个人写一遍自己的名字。', time: '03:55', duration: 4.2 },
      { kind: 'chat-system', text: '03:56 · 你的前置摄像头已开启', time: '03:56', duration: 1.8 },
      { kind: 'chat-message', side: 'in', speaker: '真正的林予安', text: '别让他们看见你的脸。', time: '03:56', duration: 2.8 }
    ];
  }
  return [
    { kind: 'chat-system', text: '3月1日 23:47', time: '23:47', duration: 1.2 },
    { kind: 'chat-message', side: 'in', speaker: '周启', text: '你睡了吗？群里怎么多了一个人？', time: '23:47', duration: 3.2 },
    { kind: 'chat-message', side: 'out', speaker: '林予安', text: '什么多了一个人？', time: '23:47', duration: 2.1 },
    { kind: 'chat-message', side: 'in', speaker: '周启', text: '班里16个人，群成员却是17。先别在群里回。', time: '23:48', duration: 3.8 },
    { kind: 'chat-image', side: 'in', speaker: '许北', text: '名单最后一行，被划掉的是你。', time: '23:48', duration: 4.6 },
    { kind: 'chat-message', side: 'out', speaker: '林予安', text: '谁发的名单？', time: '23:49', duration: 2.2 },
    { kind: 'chat-system', text: '23:49 · 群成员由 17 变为 18', time: '23:49', duration: 1.6 },
    { kind: 'chat-message', side: 'in', speaker: '林予安（我）', text: '别开门。', time: '23:49', duration: 2.2 }
  ];
}

function normalizeChatItem(item, index = 0) {
  const kind = ['chat-message', 'chat-image', 'chat-system', 'chat-thread'].includes(item?.kind) ? item.kind : 'chat-message';
  const side = item?.side === 'out' ? 'out' : 'in';
  return {
    id: item?.id || `chat-item-${index + 1}`,
    kind,
    side,
    speaker: String(item?.speaker || (side === 'out' ? '林予安' : '同学')).trim(),
    text: String(item?.text || '').trim(),
    imageUrl: String(item?.imageUrl || '').trim(),
    time: String(item?.time || '').trim(),
    delay: Math.max(0, Number(item?.delay) || 0.35),
    duration: Math.max(0.6, Number(item?.duration) || chatEstimateDuration({ ...item, kind, text: item?.text || '' }))
  };
}

function ensureChatDraft() {
  const project = appState.project;
  const episode = currentEpisode();
  if (!project || !episode) return null;
  if (appState.chatDraft && appState.chatProjectId === project.id && appState.chatEpisodeId === episode.id) {
    return appState.chatDraft;
  }
  const source = Array.isArray(episode.shotList)
    ? episode.shotList.filter((item) => item && ['chat-meta', 'chat-message', 'chat-image', 'chat-system', 'chat-thread'].includes(item.kind))
    : [];
  const savedMeta = source.find((item) => item.kind === 'chat-meta');
  const savedMessages = source.filter((item) => item.kind !== 'chat-meta').map(normalizeChatItem);
  const defaults = chatDefaultMeta(episode);
  const shared = project.phoneProfile && typeof project.phoneProfile === 'object' ? project.phoneProfile : {};
  const meta = {
    ...defaults,
    ...(savedMeta || {}),
    kind: 'chat-meta',
    warningEnabled: savedMeta ? savedMeta.warningEnabled !== false : true,
    seriesFinale: savedMeta?.seriesFinale === true,
    lockWallpaperUrl: shared.lockWallpaperUrl || savedMeta?.lockWallpaperUrl || defaults.lockWallpaperUrl,
    homeWallpaperUrl: shared.homeWallpaperUrl || savedMeta?.homeWallpaperUrl || defaults.homeWallpaperUrl,
    chatWallpaperUrl: shared.chatWallpaperUrl || savedMeta?.chatWallpaperUrl || defaults.chatWallpaperUrl,
    homeDateText: String(shared.homeDateText || savedMeta?.homeDateText || defaults.homeDateText).trim(),
    homeCountdownLabel: String(shared.homeCountdownLabel || savedMeta?.homeCountdownLabel || defaults.homeCountdownLabel).trim(),
    homeCountdownDays: Math.max(0, Number(shared.homeCountdownDays ?? savedMeta?.homeCountdownDays ?? defaults.homeCountdownDays) || 0),
    homeCountdownUnit: String(shared.homeCountdownUnit || savedMeta?.homeCountdownUnit || defaults.homeCountdownUnit).trim() || '天',
    homeApps: normalizePhoneHomeApps(Array.isArray(shared.homeApps) && shared.homeApps.length ? shared.homeApps : savedMeta?.homeApps),
    manualGroupCount: Number.isFinite(Number(savedMeta?.manualGroupCount)) && Number(savedMeta?.manualGroupCount) > 0 ? Number(savedMeta.manualGroupCount) : null,
    avatars: {
      ...(savedMeta?.avatars && typeof savedMeta.avatars === 'object' ? savedMeta.avatars : {}),
      ...(shared.avatars && typeof shared.avatars === 'object' ? shared.avatars : {})
    }
  };
  const messages = savedMessages.length
    ? savedMessages
    : chatStarterMessages(episode).map((item, index) => normalizeChatItem({ ...item, id: `starter-${episode.number}-${index + 1}` }, index));
  meta.wechatContacts = normalizePhoneWechatContacts(
    Array.isArray(shared.wechatContacts) ? shared.wechatContacts : savedMeta?.wechatContacts,
    { meta }
  );
  const groupMemberSource = Array.isArray(shared.groupMembers) && shared.groupMembers.length ? shared.groupMembers : savedMeta?.groupMembers;
  const groupCount = phoneGroupEffectiveCount({ meta }, messages);
  const sharedGroupCount = Math.max(groupCount, Array.isArray(groupMemberSource) ? groupMemberSource.length : 0);
  meta.groupMembers = normalizePhoneGroupMembers(groupMemberSource, { meta }, sharedGroupCount);
  appState.chatDraft = { meta, messages };
  appState.chatProjectId = project.id;
  appState.chatEpisodeId = episode.id;
  appState.chatEditingId = null;
  appState.chatSaveStatus = savedMessages.length ? 'saved' : 'draft';
  return appState.chatDraft;
}

function chatEstimateDuration(item) {
  if (item?.kind === 'chat-system') return 1.3;
  if (item?.kind === 'chat-thread') return 2.1;
  if (item?.kind === 'chat-image') return 3.6;
  const text = String(item?.text || '');
  return Math.max(1.5, Math.min(6, Math.round((text.length / 9 + 1.1) * 10) / 10));
}

function chatDurationText(totalSeconds) {
  const seconds = Math.max(0, Math.round(Number(totalSeconds) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function chatStats(draft) {
  const exportThreads = buildPhoneThreads(draft, false);
  const segments = buildPhoneVideoSegments(draft, exportThreads);
  const total = segments.reduce((sum, segment) => sum + Number(segment.duration || 0), 0);
  const imageCount = (draft?.messages || []).filter((item) => item.kind === 'chat-image').length;
  const speakers = new Set((draft?.messages || []).filter((item) => item.kind !== 'chat-system').map((item) => item.speaker).filter(Boolean));
  return { total, imageCount, speakerCount: speakers.size, messageCount: draft?.messages?.length || 0 };
}

function chatAvatarColor(name = '') {
  let hash = 0;
  for (const char of String(name)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return CHAT_AVATAR_COLORS[hash % CHAT_AVATAR_COLORS.length];
}

function liveAiSegmentView(segmentId) {
  const episodes = appState.liveAiLibrary?.episodes || [];
  for (const episode of episodes) {
    const segment = episode.segments.find((item) => item.id === segmentId);
    if (segment) return { episode, segment };
  }
  return null;
}

function canDeleteLiveAiSegments(project = appState.project) {
  const user = appState.user;
  if (!user || !project) return false;
  if (user.role === 'admin' || user.permissions?.manageUsers) return true;
  const memberRole = project.myRole || project.members?.find((member) => member.userId === user.id)?.role || '';
  return ['producer', 'director'].includes(user.professionalRole) || ['producer', 'director'].includes(memberRole);
}

function liveAiStatusLabel(segment) {
  if (segment.noMoreChanges) return { label: '已确认无修改', className: 'complete' };
  if (segment.revisions?.length) return { label: `已有 ${segment.revisions.length} 个修改片段`, className: 'updated' };
  if (segment.sourceVideo) return { label: '待 AI 制作', className: 'pending' };
  return { label: '待上传实拍片段', className: 'pending' };
}

function renderLiveAiEpisodes() {
  const library = appState.liveAiLibrary;
  if (!library || appState.liveAiLoading) {
    return `<div class="empty-state"><div><strong>正在读取实拍+AI项目</strong><span>正在连接西漫云创外置机械硬盘…</span></div></div>`;
  }
  const episodes = library.episodes || [];
  const selected = liveAiSegmentView(appState.liveAiSelectedSegmentId);
  const totalSegments = episodes.reduce((sum, episode) => sum + episode.segments.length, 0);
  return `
    <div class="live-ai-page">
      <header class="page-head live-ai-page-head">
        <div>
          <span class="eyebrow">LIVE ACTION + AI · ${esc(appState.project.title)}</span>
          <h1>需要AI化部分剧集</h1>
          <p>不要求按剧本顺序导入。可以直接创建任意集数，为每一集添加需要 AI 制作的片段，上传实拍视频并填写制作要求。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-primary" data-action="create-live-ai-episode">${icon('plus')} 新建需要AI化的剧集</button>
        </div>
      </header>
      <section class="live-ai-storage-banner">
        <span>${icon('folder')}</span>
        <div><strong>项目素材统一存储在外置硬盘</strong><p>${esc(library.storage?.externalPath || '')}/ZNeeStudio/实拍+AI/${esc(library.storage?.projectFolder || '')}</p></div>
        <div class="live-ai-summary-pills"><span>${formatNumber(episodes.length)} 集</span><span>${formatNumber(totalSegments)} 个片段</span></div>
      </section>
      ${selected ? renderLiveAiSegmentEditor(selected.episode, selected.segment) : ''}
      <div class="live-ai-episode-list">
        ${episodes.length ? episodes.map((episode) => renderLiveAiEpisodeCard(episode)).join('') : `
          <div class="empty-state"><div><strong>还没有需要AI化的剧集</strong><span>点击右上角创建任意一集，再添加需要 AI 处理的片段。</span></div></div>
        `}
      </div>
    </div>
  `;
}

function renderLiveAiEpisodeCard(episode) {
  const collapsed = appState.liveAiCollapsedEpisodes.has(episode.id);
  return `
    <section class="live-ai-episode-card ${collapsed ? 'is-collapsed' : ''}" data-live-ai-episode-card="${esc(episode.id)}">
      <header>
        <div class="live-ai-episode-title"><b>${formatNumber(episode.number)}</b><div><small>EPISODE ${formatNumber(episode.number)}</small><h2>${esc(episode.title)}</h2><p>${esc(episode.notes || '这一集还没有备注')}</p></div></div>
        <div class="live-ai-episode-actions"><span class="chip muted">${formatNumber(episode.segments.length)} 个片段</span><button class="button button-ghost compact" type="button" data-action="toggle-live-ai-episode" data-id="${esc(episode.id)}">${collapsed ? '展开片段' : '折叠片段'}</button><button class="button button-ghost compact" data-action="add-live-ai-segment" data-id="${esc(episode.id)}">${icon('plus')} 添加片段</button></div>
      </header>
      <div class="live-ai-segment-grid" ${collapsed ? 'hidden' : ''}>
        ${episode.segments.length ? episode.segments.map((segment) => {
          const status = liveAiStatusLabel(segment);
          return `<div class="live-ai-segment-item">
            <button class="live-ai-segment-card has-actions ${appState.liveAiSelectedSegmentId === segment.id ? 'is-active' : ''}" data-action="select-live-ai-segment" data-id="${esc(segment.id)}">
              <span class="live-ai-segment-preview">${segment.sourceVideo ? `<video muted preload="metadata" src="${esc(segment.sourceVideo.url)}"></video>` : icon('film')}</span>
              <span class="live-ai-segment-copy"><small>第 ${formatNumber(segment.number)} 片段</small><strong>${esc(segment.title)}</strong><span>${esc(segment.instructions || '尚未填写 AI 制作要求')}</span></span>
              <span class="folder-upload-state ${status.className}"><i></i>${esc(status.label)}</span>
            </button>
            <div class="live-ai-segment-item-actions">
              <button class="live-ai-segment-edit" type="button" data-action="edit-live-ai-segment-title" data-id="${esc(segment.id)}" title="编辑片段标题">${icon('edit')}</button>
              ${canDeleteLiveAiSegments() ? `<button class="live-ai-segment-delete" type="button" data-action="delete-live-ai-segment" data-id="${esc(segment.id)}" data-episode-number="${esc(episode.number)}" data-segment-number="${esc(segment.number)}" title="删除第 ${formatNumber(segment.number)} 片段">${icon('trash')}</button>` : ''}
            </div>
          </div>`;
        }).join('') : `<button class="live-ai-add-segment-card" data-action="add-live-ai-segment" data-id="${esc(episode.id)}">${icon('plus')}<strong>添加第一个片段</strong><span>上传本集需要 AI 制作的实拍视频</span></button>`}
      </div>
    </section>
  `;
}

function renderLiveAiSegmentEditor(episode, segment) {
  const source = segment.sourceVideo;
  const annotations = segment.sourceAnnotations || [];
  const markerHtml = annotations.map((annotation, index) => `<button type="button" class="live-ai-source-note-marker" style="left:0%" data-live-ai-source-note-locate="${esc(annotation.id)}" data-live-ai-source-note-seconds="${annotation.timecodeSeconds}" title="${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)} · ${esc(annotation.authorName)} · ${esc(truncate(annotation.content, 60))}">${index + 1}</button>`).join('');
  return `
    <section class="live-ai-segment-editor">
      <header>
        <div><span class="eyebrow">AI SEGMENT WORKSPACE</span><h2>第 ${formatNumber(episode.number)} 集 · 第 ${formatNumber(segment.number)} 片段 · ${esc(segment.title)}</h2></div>
        <div class="live-ai-segment-editor-head-actions">
          ${source ? `<button class="button button-ghost compact" type="button" data-action="download-live-ai-media" data-url="${esc(source.downloadUrl)}" data-name="${esc(source.originalName)}">${icon('download')} 下载实拍视频</button>` : ''}
          <button class="button button-ghost compact" type="button" data-action="edit-live-ai-segment-title" data-id="${esc(segment.id)}">${icon('edit')} 编辑标题</button>
          ${canDeleteLiveAiSegments() ? `<button class="button button-danger compact" type="button" data-action="delete-live-ai-segment" data-id="${esc(segment.id)}" data-episode-number="${esc(episode.number)}" data-segment-number="${esc(segment.number)}">${icon('trash')} 删除片段</button>` : ''}
          <button class="icon-button" type="button" data-action="close-live-ai-segment" title="关闭编辑器">${icon('close')}</button>
        </div>
      </header>
      ${source ? `
        <div class="live-ai-source-annotator" data-live-ai-source-annotator data-segment-id="${esc(segment.id)}">
          <div class="live-ai-source-annotation-layout">
            <div class="live-ai-source-media-column">
              <div class="live-ai-annotation-stage" data-live-ai-annotation-stage>
            <video controls preload="metadata" data-live-ai-annotation-video src="${esc(source.url)}"></video>
            <div class="live-ai-annotation-overlay">
              ${annotations.filter((annotation) => annotation.x !== null && annotation.x !== undefined && annotation.y !== null && annotation.y !== undefined).map((annotation, index) => `<button type="button" class="live-ai-source-note-pin ${annotation.authorUserId === appState.user?.id ? 'is-mine' : ''}" style="left:${Number(annotation.x) * 100}%;top:${Number(annotation.y) * 100}%" data-live-ai-source-note-locate="${esc(annotation.id)}" title="${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)} · ${esc(annotation.authorName)} · ${esc(truncate(annotation.content, 60))}"><span>${index + 1}</span></button>`).join('')}
              <span class="live-ai-source-draft-pin" data-live-ai-source-draft-pin hidden><span>+</span></span>
            </div>
              <div class="live-ai-annotation-counter"><span data-live-ai-annotation-frame>FRAME 0</span><b data-live-ai-annotation-time>${finalReviewTimecode(0, 25)}</b></div>
              </div>
              <div class="live-ai-annotation-transport">
                <button class="icon-button" type="button" data-live-ai-annotation-step="-1" title="上一帧">|◀</button>
                <button class="live-ai-annotation-play" type="button" data-live-ai-annotation-play title="播放 / 暂停">▶</button>
                <button class="icon-button" type="button" data-live-ai-annotation-step="1" title="下一帧">▶|</button>
                <span data-live-ai-annotation-time>${finalReviewTimecode(0, 25)}</span>
                <input type="range" min="0" max="1" step="0.001" value="0" data-live-ai-annotation-timeline aria-label="实拍片段时间轴" />
                <button class="button button-ghost compact" type="button" data-live-ai-annotation-pin-mode>${icon('crosshair')} 画面定位</button>
              </div>
              <div class="live-ai-annotation-timeline-wrap">
                <div class="live-ai-annotation-timeline-track" data-live-ai-source-note-track>${markerHtml}</div>
                <span>时间轴编号与画面批注点一一对应，点击后自动跳到批注所在帧。</span>
              </div>
            </div>
            <aside class="live-ai-source-note-side">
          <form class="live-ai-source-note-composer" data-live-ai-source-note-form>
            <div class="live-ai-source-note-composer-head"><strong>添加实拍片段分秒帧批注</strong><b data-live-ai-annotation-composer-time>${finalReviewTimecode(0, 25)}</b></div>
            <textarea name="content" rows="3" maxlength="4000" placeholder="描述这一帧需要 AI 注意或修改的内容…" required></textarea>
            <div><span data-live-ai-source-pin-hint>可开启画面定位，在画面上点击具体位置。</span><button type="submit" class="button button-primary compact">${icon('plus')} 添加批注点</button></div>
          </form>
          <div class="live-ai-source-note-list">
            <div class="live-ai-source-note-list-head"><h3>实拍片段批注</h3><span class="chip muted">${formatNumber(annotations.length)} 条</span></div>
            ${annotations.length ? annotations.map((annotation, index) => `<article class="${appState.liveAiSourceFocusId === annotation.id ? 'is-active' : ''}" data-live-ai-source-note-card="${esc(annotation.id)}">
              <header><button type="button" data-live-ai-source-note-locate="${esc(annotation.id)}">${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)}</button><span>#${index + 1}</span><strong>${esc(annotation.authorName)}</strong><small>${formatDate(annotation.createdAt, true)} ${formatTime(annotation.createdAt)}</small></header>
              <p>${esc(annotation.content)}</p>
              ${annotation.authorUserId === appState.user?.id || canDeleteLiveAiSegments() ? `<button type="button" class="text-button danger-text" data-live-ai-source-note-delete="${esc(annotation.id)}">删除批注</button>` : ''}
            </article>`).join('') : '<p class="field-hint">还没有实拍片段批注。暂停到需要说明的帧，在右侧添加批注点。</p>'}
          </div>
            </aside>
          </div>
        </div>
      ` : `<label class="upload-drop live-ai-source-drop">${icon('upload')}<span class="upload-drop-copy"><strong>拖拽或点击上传实拍视频</strong><span>支持 MP4 / MOV / WebM / M4V，单个最大 10 GB</span></span><input type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v" data-live-ai-source-upload="${esc(segment.id)}" data-max-file-size="10737418240" /></label>`}
      ${source ? `<div class="live-ai-source-actions"><label class="button button-ghost compact">${icon('upload')} 替换实拍视频<input type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v" data-live-ai-source-upload="${esc(segment.id)}" data-max-file-size="10737418240" /></label><button class="button button-ghost compact" type="button" data-action="download-live-ai-media" data-url="${esc(source.downloadUrl)}" data-name="${esc(source.originalName)}">${icon('download')} 下载实拍</button><button class="button button-danger compact" type="button" data-action="delete-live-ai-source" data-id="${esc(segment.id)}">${icon('trash')} 删除实拍</button></div>` : ''}
      <div class="live-ai-editor-copy">
        <label class="field"><span>本片段需要 AI 做哪些内容</span><textarea data-live-ai-instructions="${esc(segment.id)}" rows="7" placeholder="例如：背景替换为末世城市，增加火光与烟尘；人物衣服做破损处理；保持人物面部和动作不变……">${esc(segment.instructions || '')}</textarea></label>
        <div class="live-ai-editor-actions">
          <span class="field-hint">${source ? `实拍文件：${esc(source.originalName)}` : '先上传实拍片段'}</span>
          <button class="button button-primary compact" type="button" data-action="save-live-ai-instructions" data-id="${esc(segment.id)}">${icon('check')} 保存制作要求</button>
          <button class="button button-ghost compact" type="button" data-view="draw-assets">${icon('spark')} 进入 AI 片段素材库</button>
        </div>
        <div class="upload-progress-card" data-live-ai-source-progress hidden><div class="upload-progress-head"><span data-upload-progress-label>准备上传实拍视频…</span><b data-upload-progress-percent>0%</b></div><div class="upload-progress-track"><i data-upload-progress-fill></i></div></div>
      </div>
    </section>
  `;
}

function renderLiveAiDrawAssets() {
  const library = appState.liveAiLibrary;
  if (!library || appState.liveAiLoading) {
    return `<div class="empty-state"><div><strong>正在读取 AI 片段素材库</strong><span>正在同步剧集与片段…</span></div></div>`;
  }
  const episodes = library.episodes || [];
  return `
    <div class="live-ai-page live-ai-draw-page">
      <header class="page-head">
        <div><span class="eyebrow">AI SEGMENT LIBRARY · ${esc(appState.project.title)}</span><h1>AI 片段素材库</h1><p>剧集和片段会自动对应“需要AI化部分剧集”。每个片段可以创建多次修改版本，确认无修改后发送到成片数据库的 AI 制作成品。</p></div>
        <div class="page-head-actions"><button class="button button-ghost compact" data-action="refresh-live-ai" data-view="draw-assets">${icon('users')} 刷新素材库</button></div>
      </header>
      <section class="live-ai-storage-banner"><span>${icon('folder')}</span><div><strong>AI 修改片段存储在外置硬盘</strong><p>${formatNumber(library.totalEpisodes)} 集 · ${formatNumber(library.totalSegments)} 个片段 · ${formatNumber(library.totalRevisions)} 个修改片段</p></div></section>
      <div class="live-ai-draw-episodes">
        ${episodes.length ? episodes.map((episode) => {
          const collapsed = appState.liveAiCollapsedEpisodes.has(episode.id);
          return `<section class="live-ai-draw-episode ${collapsed ? 'is-collapsed' : ''}" data-live-ai-episode="${esc(episode.id)}">
            <button class="live-ai-draw-episode-head" type="button" data-action="toggle-live-ai-episode" data-id="${esc(episode.id)}">
              <span>${icon('film')}</span><div><small>EPISODE ${formatNumber(episode.number)}</small><strong>${esc(episode.title)}</strong></div><span>${formatNumber(episode.segments.length)} 个片段</span><b>${collapsed ? '展开' : '折叠'}</b>
            </button>
            <div class="live-ai-draw-segment-list" ${collapsed ? 'hidden' : ''}>
              ${episode.segments.length ? episode.segments.map((segment) => {
                const status = liveAiStatusLabel(segment);
                const previewVideo = segment.latestRevision || segment.sourceVideo;
                const cardCopy = segment.latestRevision?.feedback || (segment.latestRevision ? '尚未填写AI成片修改意见' : segment.instructions || '尚未填写最初制作要求');
                return `<article class="live-ai-draw-segment">
                  <div class="live-ai-draw-preview">${previewVideo ? `<video muted preload="metadata" src="${esc(previewVideo.url)}"></video>` : icon('film')}</div>
                  <div class="live-ai-draw-copy"><small>第 ${formatNumber(segment.number)} 片段</small><strong>${esc(segment.title)}</strong><p>${esc(cardCopy)}</p><span class="folder-upload-state ${status.className}"><i></i>${esc(status.label)}</span></div>
                  <div class="live-ai-draw-actions"><span>${formatNumber(segment.revisions.length)} 个版本</span><button class="button button-primary compact" type="button" data-action="open-live-ai-segment" data-id="${esc(segment.id)}">${segment.noMoreChanges ? '查看片段' : '进入片段工作台'}</button></div>
                </article>`;
              }).join('') : '<div class="live-ai-draw-empty">这一集还没有片段，请先在“需要AI化部分剧集”中添加。</div>'}
            </div>
          </section>`;
        }).join('') : `<div class="empty-state"><div><strong>还没有 AI 片段</strong><span>先去“需要AI化部分剧集”创建剧集和片段。</span></div></div>`}
      </div>
    </div>
  `;
}

function renderStoryboard() {
  const library = appState.liveAiLibrary;
  if (!library || appState.liveAiLoading) {
    return `<div class="empty-state"><div><strong>正在生成故事板页面</strong><span>正在读取剧集和片段…</span></div></div>`;
  }
  const episodes = library.episodes || [];
  return `
    <div class="live-ai-page storyboard-page">
      <header class="page-head"><div><span class="eyebrow">STORYBOARD · ${esc(appState.project.title)}</span><h1>故事板</h1><p>系统根据“需要AI化部分剧集”自动识别每一集和每一个片段。点击上传即可为对应片段补充故事板画面。</p></div></header>
      <div class="storyboard-episodes">
        ${episodes.length ? episodes.map((episode) => `<section class="storyboard-episode">
          <header><div><small>EPISODE ${formatNumber(episode.number)}</small><h2>${esc(episode.title)}</h2></div><span class="chip muted">${formatNumber(episode.segments.length)} 个片段</span></header>
          <div class="storyboard-grid">
            ${episode.segments.length ? episode.segments.map((segment) => {
              const boards = segment.storyboards || [];
              return `<article class="storyboard-card">
                <div class="storyboard-card-images">
                  ${boards.length ? boards.map((board) => `<div class="storyboard-image-item"><button class="storyboard-preview-button" type="button" data-action="preview-image" data-url="${esc(board.url)}" data-name="${esc(board.originalName)}"><img src="${esc(board.url)}" alt="" loading="lazy" /></button><button class="storyboard-image-delete" type="button" data-action="delete-live-ai-storyboard" data-id="${esc(segment.id)}" data-image-id="${esc(board.id)}" title="删除这张故事板">${icon('trash')}</button></div>`).join('') : `<div class="storyboard-card-empty">${icon('image')}<span>还没有故事板图片</span></div>`}
                </div>
                <div class="storyboard-card-copy"><small>第 ${formatNumber(segment.number)} 片段 · ${formatNumber(boards.length)} 张</small><strong>${esc(segment.title)}</strong><span>${esc(segment.instructions || '等待制作要求')}</span></div>
                <label class="upload-drop storyboard-upload-button">${icon('upload')}<span>${boards.length ? '继续添加图片' : '拖拽或点击上传图片'}</span><input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" data-live-ai-storyboard-upload="${esc(segment.id)}" data-max-file-size="104857600" /></label>
              </article>`;
            }).join('') : '<div class="live-ai-draw-empty">这一集还没有片段。</div>'}
          </div>
        </section>`).join('') : `<div class="empty-state"><div><strong>还没有可生成的故事板</strong><span>先在“需要AI化部分剧集”创建剧集和片段。</span></div></div>`}
      </div>
    </div>
  `;
}

function renderLiveAiFinalFilms() {
  const library = appState.liveAiLibrary;
  const outputs = [...(library?.outputs || [])].sort((a, b) => a.episodeNumber - b.episodeNumber || a.segmentNumber - b.segmentNumber);
  const grouped = new Map();
  for (const output of outputs) {
    if (!grouped.has(output.episodeNumber)) grouped.set(output.episodeNumber, []);
    grouped.get(output.episodeNumber).push(output);
  }
  const episodeGroups = [...grouped.entries()].sort((a, b) => a[0] - b[0]);
  const oldCount = outputs.reduce((sum, output) => sum + (output.previousVersions?.length || 0), 0);
  return `
    <div class="live-ai-page live-ai-final-page">
      <header class="page-head"><div><span class="eyebrow">AI FINISHED · ${esc(appState.project.title)}</span><h1>成片数据库</h1><p>这里收集 AI 片段素材库中“确定无修改”的最终片段。确认后会在 AI制作成品下建立对应集数文件夹，并把最终视频放入该集文件夹。</p></div></header>
      <section class="live-ai-final-summary"><article><span>AI制作成品</span><strong>${formatNumber(outputs.length)}</strong><small>当前最终片段</small></article><article><span>旧版本AI制作完成</span><strong>${formatNumber(oldCount)}</strong><small>历史覆盖版本</small></article></section>
      <section class="live-ai-final-folder">
        <header>${icon('folder')}<div><small>FINAL OUTPUT FOLDER</small><h2>AI制作成品</h2></div></header>
        <div class="live-ai-final-episode-list">
          ${episodeGroups.length ? episodeGroups.map(([episodeNumber, episodeOutputs]) => `
            <section class="live-ai-final-episode-folder">
              <header>${icon('folder')}<div><small>EPISODE ${formatNumber(episodeNumber)}</small><h3>第${formatNumber(episodeNumber)}集</h3></div><span class="chip muted">${formatNumber(episodeOutputs.length)} 个最终片段</span></header>
              <div class="live-ai-final-grid">
                ${episodeOutputs.map((output) => `<article class="live-ai-final-card">
                  <video controls preload="metadata" src="${esc(output.url)}"></video>
                  <div><small>第 ${formatNumber(output.episodeNumber)} 集 · 第 ${formatNumber(output.segmentNumber)} 片段 · 修改 ${formatNumber(output.revisionVersion)}</small><strong>${esc(output.fileName)}</strong><p>${esc(output.instructions || '无制作说明')}</p><span>${output.previousVersions?.length ? `已归档 ${output.previousVersions.length} 个旧版本` : '尚无旧版本'}</span></div>
                  <button class="button button-ghost compact" type="button" data-action="download-live-ai-media" data-url="${esc(output.downloadUrl)}" data-name="${esc(output.fileName)}">${icon('download')} 下载片段</button>
                </article>`).join('')}
              </div>
            </section>
          `).join('') : `<div class="empty-state"><div><strong>AI制作成品还是空的</strong><span>在 AI 片段素材库中确认无修改后，最终片段会自动进入对应集数文件夹。</span></div></div>`}
        </div>
      </section>
    </div>
  `;
}

function parseFeedbackTimecode(value) {
  const parts = String(value || '00:00:00').replaceAll('：', ':').split(':').map((part) => Number(part) || 0);
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  if (parts.length >= 3) [hours, minutes, seconds] = parts;
  else if (parts.length === 2) [minutes, seconds] = parts;
  else if (parts.length === 1) [seconds] = parts;
  return {
    hours: Math.max(0, Math.min(99, Math.floor(hours))),
    minutes: Math.max(0, Math.min(59, Math.floor(minutes))),
    seconds: Math.max(0, Math.min(59, Math.floor(seconds)))
  };
}

function feedbackTimeOptions(max) {
  return Array.from({ length: max + 1 }, (_, index) => String(index).padStart(2, '0'));
}

function renderLiveAiFeedbackTable() {
  const feedback = appState.liveAiFeedback;
  if (!feedback || appState.liveAiLoading) {
    return `<div class="empty-state"><div><strong>正在读取修改意见反馈表</strong><span>正在加载大厨小婿反馈内容…</span></div></div>`;
  }
  const tables = feedback.tables || [];
  const table = tables.find((item) => item.id === appState.feedbackActiveTableId) || tables[0];
  if (!table) return `<div class="empty-state"><div><strong>反馈表不存在</strong></div></div>`;
  appState.feedbackActiveTableId = table.id;
  const selectedRow = table.rows.find((row) => row.id === appState.feedbackSelectedRowId);
  const columnDisplayWidth = (col) => col.kind === 'timecode' ? 230 : Math.max(70, Number(col.width) || 150);
  const hourOptions = feedbackTimeOptions(99);
  const minuteOptions = feedbackTimeOptions(59);
  return `
    <div class="live-ai-page feedback-page">
      <header class="page-head feedback-page-head">
        <div><span class="eyebrow">AI FEEDBACK · ${esc(appState.project.title)}</span><h1>修改意见反馈表</h1><p>所有人都可以编辑。可选择一行后在它的上方或下方插入多行，也可以继续增加表格列，并导出 Excel。</p></div>
        <div class="page-head-actions"><button class="button button-primary compact" data-action="export-live-ai-feedback">${icon('download')} 导出 Excel</button></div>
      </header>
      <nav class="feedback-table-tabs" aria-label="反馈表">
        ${tables.map((item) => `<button class="${item.id === table.id ? 'is-active' : ''}" type="button" data-action="select-feedback-table" data-id="${esc(item.id)}">${esc(item.name)}<span>${formatNumber(item.rows.length)} 行</span></button>`).join('')}
      </nav>
      <section class="feedback-toolbar">
        <div class="feedback-selected-info">${selectedRow ? `已选择第 ${formatNumber(table.rows.findIndex((row) => row.id === selectedRow.id) + 1)} 行` : '点击任意一行左侧圆点选择该行'}</div>
        <label>插入行数<input type="number" min="1" max="100" value="1" data-feedback-row-count /></label>
        <button class="button button-ghost compact" type="button" data-action="insert-feedback-row-above" ${selectedRow ? '' : 'disabled'}>${icon('plus')} 在上方插入</button>
        <button class="button button-ghost compact" type="button" data-action="insert-feedback-row-below" ${selectedRow ? '' : 'disabled'}>${icon('plus')} 在下方插入</button>
        <button class="button button-ghost compact" type="button" data-action="add-feedback-column">${icon('plus')} 增加一列</button>
      </section>
      <section class="feedback-sheet-wrap">
        <table class="feedback-sheet" style="--feedback-table-width:${table.columns.reduce((sum, col) => sum + columnDisplayWidth(col), 48)}px">
          <thead><tr>
            <th class="feedback-select-column">选择</th>
            ${table.columns.map((col) => `<th class="feedback-header-${esc(col.color || 'blue')}" style="width:${columnDisplayWidth(col)}px;min-width:${columnDisplayWidth(col)}px">${esc(col.label)}</th>`).join('')}
          </tr></thead>
          <tbody>
            ${table.rows.map((row, rowIndex) => {
              const selected = row.id === appState.feedbackSelectedRowId;
              return `<tr class="${selected ? 'is-selected' : ''}" data-feedback-row="${esc(row.id)}">
                <td class="feedback-select-column"><button type="button" class="feedback-row-selector ${selected ? 'is-selected' : ''}" data-action="select-feedback-row" data-id="${esc(row.id)}" aria-label="选择第 ${rowIndex + 1} 行"></button></td>
                ${table.columns.map((col) => {
                  const value = String(row.cells?.[col.id] || '');
                  if (col.kind === 'timecode') {
                    const time = parseFeedbackTimecode(value);
                    return `<td class="feedback-timecode-cell" data-feedback-timecode-cell data-row-id="${esc(row.id)}" data-column-id="${esc(col.id)}"><div class="feedback-timecode-display">${['hours','minutes','seconds'].map((part) => `<select data-feedback-timecode-part="${part}" aria-label="${part === 'hours' ? '时' : part === 'minutes' ? '分' : '秒'}">${(part === 'hours' ? hourOptions : minuteOptions).map((option) => `<option value="${option}" ${time[part] === Number(option) ? 'selected' : ''}>${option}</option>`).join('')}</select>`).join('<b>:</b>')}</div></td>`;
                  }
                  return `<td><div class="feedback-editable-cell" contenteditable="true" spellcheck="false" data-feedback-cell data-row-id="${esc(row.id)}" data-column-id="${esc(col.id)}">${esc(value)}</div></td>`;
                }).join('')}
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </section>
    </div>
  `;
}

function renderChatPreviewItem(item) {
  if (item.kind === 'chat-system') {
    return `<div class="chat-preview-system"><span>${esc(item.text || '系统消息')}</span></div>`;
  }
  if (item.kind === 'chat-thread') {
    return `<div class="chat-preview-thread-switch">${icon('chat')}<span>${esc(item.text || '切换会话')}</span></div>`;
  }
  const out = item.side === 'out';
  const avatar = `<span class="chat-preview-avatar" style="--avatar:${chatAvatarColor(item.speaker)}">${esc((item.speaker || (out ? '我' : '同学')).slice(0, 1))}</span>`;
  if (item.kind === 'chat-image') {
    const image = item.imageUrl
      ? `<img src="${esc(item.imageUrl)}" alt="${esc(item.text || '聊天图片')}" />`
      : `<div class="chat-image-placeholder">${icon('image')}<span>聊天证据图</span></div>`;
    return `
      <div class="chat-preview-row ${out ? 'out' : 'in'}">
        ${out ? '' : avatar}
        <div class="chat-preview-bubble-stack">
          ${out ? '' : `<span class="chat-preview-speaker">${esc(item.speaker)}</span>`}
          <div class="chat-preview-bubble evidence">
            ${image}
            ${item.text ? `<p>${esc(item.text)}</p>` : ''}
          </div>
          <span class="chat-preview-meta">${esc(item.time || '')}${item.time ? ' · ' : ''}${esc(chatDurationText(item.duration))}</span>
        </div>
        ${out ? avatar : ''}
      </div>
    `;
  }
  return `
    <div class="chat-preview-row ${out ? 'out' : 'in'}">
      ${out ? '' : avatar}
      <div class="chat-preview-bubble-stack">
        ${out ? '' : `<span class="chat-preview-speaker">${esc(item.speaker)}</span>`}
        <div class="chat-preview-bubble">${esc(item.text).replaceAll('\n', '<br />')}</div>
        <span class="chat-preview-meta">${esc(item.time || '')}${item.time ? ' · ' : ''}${esc(chatDurationText(item.duration))}</span>
      </div>
      ${out ? avatar : ''}
    </div>
  `;
}

function phoneThreadDisplayName(text) {
  return String(text || '').replace(/^(私聊|群聊)\s*[:：]\s*/, '').trim();
}

function buildPhoneThreads(draft, includeMemberThreads = false) {
  const threads = [];
  const byName = new Map();
  let groupName = String(draft?.meta?.groupName || '聊天群').trim() || '聊天群';
  let currentName = groupName;
  let currentType = 'group';
  function ensureThread(name, isGroup) {
    const displayName = phoneThreadDisplayName(name) || '聊天群';
    if (!byName.has(displayName)) {
      const thread = { name: displayName, type: isGroup ? 'group' : 'private', messages: [] };
      byName.set(displayName, thread);
      threads.push(thread);
    }
    return byName.get(displayName);
  }
  ensureThread(groupName, true);
  for (const item of draft?.messages || []) {
    if (item.kind === 'chat-thread') {
      const raw = String(item.text || '').trim();
      const displayName = phoneThreadDisplayName(raw);
      const isPrivate = /^私聊/.test(raw);
      const isGroup = /^群聊/.test(raw) || (!isPrivate && /群|班/.test(displayName));
      if (isGroup) groupName = displayName || groupName;
      currentName = displayName || currentName;
      currentType = isPrivate ? 'private' : isGroup ? 'group' : currentType;
      ensureThread(currentName, currentType === 'group');
      continue;
    }
    if (currentType === 'private' && item.kind !== 'chat-system' && item.side !== 'out') {
      const matchesPrivateContact = String(item.speaker || '') === currentName || String(item.speaker || '').startsWith(currentName);
      if (!matchesPrivateContact) {
        currentName = groupName;
        currentType = 'group';
      }
    }
    const thread = ensureThread(currentName, currentType === 'group');
    thread.messages.push(item);
  }
  if (!includeMemberThreads) return threads;
  const existingNames = new Set(threads.map((thread) => thread.name));
  const operator = String(draft?.meta?.operator || '').trim();
  const groupMessages = threads.filter((thread) => thread.type === 'group').flatMap((thread) => thread.messages);
  const roster = PHONE_CONSISTENT_CONTACTS
    .filter((speaker) => speaker && speaker !== operator && !existingNames.has(speaker));
  for (const speaker of roster) {
    const memberMessages = groupMessages
      .filter((item) => {
        if (item.kind === 'chat-system' || item.side === 'out') return false;
        const cleanSpeaker = String(item.speaker || '').replace(/（.*?）/g, '').trim();
        return cleanSpeaker === speaker;
      })
      .slice(-6);
    threads.push({
      name: speaker,
      type: 'member',
      previewOnly: true,
      messages: [
        {
          id: `preview-${speaker}`,
          kind: 'chat-system',
          text: memberMessages.length ? '群聊片段 · 仅展示该成员在群里的发言' : '群聊片段 · 本集暂无发言',
          time: memberMessages[0]?.time || '',
          delay: 0.2,
          duration: 1.2
        },
        ...memberMessages
      ]
    });
  }
  return threads;
}

function phoneStableWechatThreads(threads, draft) {
  const mainGroup = (threads || []).find((thread) => thread.type === 'group') || null;
  const available = (threads || []).filter((thread) => thread.type !== 'group');
  const contacts = phoneEnsureWechatContacts(draft).map((contact) => {
    const existing = available.find((thread) => thread.name === contact.sourceName || thread.name === contact.name);
    const thread = existing || {
      name: contact.sourceName || `custom-${contact.id}`,
      type: 'member',
      previewOnly: true,
      messages: [
        { id: `preview-${contact.id}`, kind: 'chat-system', text: '群聊片段 · 本集暂无发言', time: '', delay: 0.2, duration: 1.2 }
      ]
    };
    return { ...thread, contactId: contact.id };
  });
  return [mainGroup, ...contacts].filter(Boolean);
}

function phoneThreadAvatar(thread, draft) {
  const contact = phoneWechatContactForThread(thread, draft);
  if (contact?.avatarUrl) return contact.avatarUrl;
  return draft?.meta?.avatars?.[thread.name] || draft?.meta?.avatars?.[thread.name.replace(/^群聊：|^私聊：/, '')] || '';
}

function phoneSpeakerAvatar(draft, speaker, fallback = '') {
  return draft?.meta?.avatars?.[speaker] || draft?.meta?.avatars?.[String(speaker || '').replace(/（.*?）/g, '')] || fallback || '';
}

function phoneLastMessage(thread) {
  const items = [...(thread.messages || [])].reverse();
  const last = items.find((item) => item.kind !== 'chat-system') || items[0];
  if (!last) return '暂无消息';
  if (last.kind === 'chat-image') return `[图片] ${last.text || ''}`.trim();
  if (last.kind === 'chat-system') return last.text || '系统消息';
  return last.text || '';
}

function renderPhoneAvatar(name, url, className = '') {
  const initial = String(name || '?').slice(0, 1).toUpperCase();
  return url
    ? `<span class="phone-avatar ${className}"><img src="${esc(url)}" alt="${esc(name)}" /></span>`
    : `<span class="phone-avatar ${className}" style="--avatar:${chatAvatarColor(name)}">${esc(initial)}</span>`;
}

function renderPhoneStatusBar(meta, screen = '') {
  const locked = screen === 'lock';
  return `
    <div class="chat-phone-statusbar ${locked ? 'is-locked' : ''}">
      <span>${locked ? '中国移动' : esc(meta.clock || '23:47')}</span>
      <span class="chat-phone-signal"><i class="phone-signal-bars"></i><i class="phone-wifi-mark">⌁</i><b>100%</b></span>
    </div>
  `;
}

function renderPhoneLockScreen(draft) {
  const meta = draft.meta;
  const firstThread = buildPhoneThreads(draft)[0];
  const wallpaper = meta.lockWallpaperUrl ? `style="background-image:url('${esc(meta.lockWallpaperUrl)}')"` : '';
  return `
    <div class="phone-lock-screen" ${wallpaper}>
      <div class="phone-lock-date">${esc(meta.lockDate || '3月2日 星期一')}</div>
      <div class="phone-lock-time">${esc(meta.clock || '23:47')}</div>
      <div class="phone-lock-lock">⌁</div>
      <div class="phone-lock-notification">
        ${renderPhoneAvatar(firstThread?.name || '微信', phoneThreadAvatar(firstThread, draft), 'tiny')}
        <div><strong>微信</strong><span>${esc(firstThread?.name || '聊天群')}</span><p>${esc(truncate(phoneLastMessage(firstThread || { messages: [] }), 38))}</p></div>
        <small>现在</small>
      </div>
      <div class="phone-lock-controls">
        <button type="button" class="phone-lock-control" data-action="phone-unlock" aria-label="手电筒"><span>⌁</span><small>手电筒</small></button>
        <button type="button" class="phone-lock-control" data-action="phone-unlock" aria-label="相机"><span>◉</span><small>相机</small></button>
      </div>
      <button class="phone-lock-unlock" type="button" data-action="phone-unlock">上滑解锁</button>
    </div>
  `;
}

function renderPhoneHomeApp(app, dock = false) {
  const label = esc(app.label || '应用');
  const badge = app.badge ? `<i class="phone-app-badge">${esc(app.badge)}</i>` : '';
  const glyph = app.iconUrl
    ? `<img src="${esc(app.iconUrl)}" alt="" />`
    : icon(app.glyph || 'spark');
  const content = `<span class="phone-app-glyph">${glyph}${badge}</span><b data-phone-app-label-preview="${esc(app.id)}">${label}</b>`;
  const className = `phone-app-icon phone-app-tone-${esc(app.tone || 'default')} ${dock ? 'is-dock-app' : ''}`;
  if (app.action) {
    return `<button class="${className}" type="button" data-action="${esc(app.action)}" aria-label="${label}">${content}</button>`;
  }
  return `<div class="${className}" aria-label="${label}">${content}</div>`;
}

function renderPhoneHomeScreen(draft) {
  const meta = draft.meta;
  const homeApps = normalizePhoneHomeApps(meta.homeApps);
  const gridApps = homeApps.filter((app) => !app.dock);
  const dockApps = homeApps.filter((app) => app.dock);
  const wallpaper = meta.homeWallpaperUrl ? `style="background-image:url('${esc(meta.homeWallpaperUrl)}')"` : '';
  return `
    <div class="phone-home-screen" ${wallpaper}>
      <section class="phone-home-hero" aria-label="主页面时间与高考倒计时">
        <div class="phone-home-date" data-phone-home-date>${esc(meta.homeDateText || '2月27日')}</div>
        <div class="phone-home-time" data-phone-home-clock>${esc(meta.clock || '20:08')}</div>
        <div class="phone-home-countdown"><span data-phone-home-countdown-label>${esc(meta.homeCountdownLabel || '距离高考还有')}</span><strong data-phone-home-countdown-days>${esc(meta.homeCountdownDays ?? 132)}</strong><span data-phone-home-countdown-unit>${esc(meta.homeCountdownUnit || '天')}</span></div>
        <div class="phone-home-search">${icon('search')}<span>搜索</span></div>
      </section>
      <div class="phone-home-grid">
        ${gridApps.map((app) => renderPhoneHomeApp(app)).join('')}
      </div>
      <div class="phone-home-dock">
        ${dockApps.map((app) => renderPhoneHomeApp(app, true)).join('')}
      </div>
    </div>
  `;
}

function renderPhoneWechatList(draft, threads) {
  return `
    <div class="phone-wechat-list">
      <header class="phone-wechat-head">
        <button type="button" data-action="phone-screen" data-screen="home" aria-label="返回主页面">‹</button>
        <strong>微信</strong>
        <button class="phone-wechat-add" type="button" data-action="phone-open-contact-editor" aria-label="编辑微信联系人">＋</button>
      </header>
      <div class="phone-wechat-search">⌕ 搜索</div>
      <div class="phone-thread-list">
        ${threads.map((thread) => {
          const last = phoneLastMessage(thread);
          const lastItem = [...thread.messages].reverse().find((item) => item.kind !== 'chat-system') || thread.messages[thread.messages.length - 1];
          const displayName = phoneThreadDisplayLabel(thread, draft, null, true);
          return `
            <button class="phone-thread-row" type="button" data-action="phone-open-thread" data-thread="${esc(thread.name)}">
              ${renderPhoneThreadAvatar(thread, draft)}
              <span class="phone-thread-copy"><strong>${esc(displayName)}</strong><small>${esc(truncate(last, 42))}</small></span>
              <time>${esc(lastItem?.time || '')}</time>
            </button>
          `;
        }).join('') || '<div class="phone-empty">暂无会话</div>'}
      </div>
      <nav class="phone-wechat-tabs"><span class="active">微信</span><span>通讯录</span><span>发现</span><span>我</span></nav>
    </div>
  `;
}

function renderPhoneChatItem(item, draft, thread) {
  if (item.kind === 'chat-system') {
    return `<div class="phone-chat-system" data-phone-anim data-delay="${esc(item.delay || 0)}" data-duration="${esc(item.duration || 1.2)}" data-kind="chat-system" data-item-id="${esc(item.id || '')}"><span>${esc(item.text || '')}</span></div>`;
  }
  const out = item.side === 'out';
  const singleThread = thread?.type === 'private' || thread?.previewOnly;
  const member = !out && thread?.type === 'group' ? phoneGroupMemberForSpeaker(draft, item.speaker) : null;
  const displaySpeaker = out ? (draft.meta.operator || item.speaker) : (singleThread ? phoneThreadDisplayLabel(thread, draft) : (member?.name || item.speaker));
  const incomingAvatar = singleThread ? phoneThreadAvatar(thread, draft) : (member?.avatarUrl || phoneSpeakerAvatar(draft, displaySpeaker));
  const hasSender = !out && thread?.type === 'group';
  if (item.kind === 'chat-image') {
    return `
      <div class="phone-chat-row ${out ? 'out' : 'in'} ${hasSender ? 'has-sender' : ''}" data-phone-anim data-delay="${esc(item.delay || 0)}" data-duration="${esc(item.duration || 3.6)}" data-kind="chat-image" data-text="${esc(item.text || '')}" data-sender="${esc(displaySpeaker)}" data-item-id="${esc(item.id || '')}">
        ${out ? '' : renderPhoneAvatar(displaySpeaker, incomingAvatar, 'tiny')}
        <div class="phone-chat-bubble-stack ${out ? 'right' : ''}">
          ${out || thread?.type !== 'group' ? '' : `<span class="phone-chat-sender">${esc(displaySpeaker)}</span>`}
          <div class="phone-chat-bubble image ${out ? 'green' : ''}">
            ${item.imageUrl ? `<img src="${esc(item.imageUrl)}" alt="${esc(item.text || '聊天图片')}" />` : `<div class="phone-chat-image-placeholder">${icon('image')}<span>聊天图片</span></div>`}
            ${item.text ? `<p>${esc(item.text)}</p>` : ''}
          </div>
          <small>${esc(item.time || '')}</small>
        </div>
        ${out ? renderPhoneAvatar(draft.meta.operator || item.speaker, phoneSpeakerAvatar(draft, draft.meta.operator || item.speaker), 'tiny') : ''}
      </div>
    `;
  }
  return `
    <div class="phone-chat-row ${out ? 'out' : 'in'} ${hasSender ? 'has-sender' : ''}" data-phone-anim data-delay="${esc(item.delay || 0)}" data-duration="${esc(item.duration || 2)}" data-kind="chat-message" data-text="${esc(item.text || '')}" data-sender="${esc(displaySpeaker)}" data-item-id="${esc(item.id || '')}">
      ${out ? '' : renderPhoneAvatar(displaySpeaker, incomingAvatar, 'tiny')}
      <div class="phone-chat-bubble-stack ${out ? 'right' : ''}">
        ${out || thread?.type !== 'group' ? '' : `<span class="phone-chat-sender">${esc(displaySpeaker)}</span>`}
        <div class="phone-chat-bubble ${out ? 'green' : ''}">${esc(item.text || '').replaceAll('\n', '<br />')}</div>
        <small>${esc(item.time || '')}</small>
      </div>
      ${out ? renderPhoneAvatar(draft.meta.operator || item.speaker, phoneSpeakerAvatar(draft, draft.meta.operator || item.speaker), 'tiny') : ''}
    </div>
  `;
}

function playPhoneMessageTone(volume = 0.42) {
  try {
    const audio = new Audio('/seed/message-tone.mp3');
    audio.preload = 'auto';
    audio.volume = volume;
    audio.play().catch(() => undefined);
  } catch {
    // Audio is enhancement only; visual playback continues if unavailable.
  }
}

async function loadPhoneMessageToneBuffer(audioContext) {
  try {
    const response = await fetch('/seed/message-tone.mp3', { cache: 'force-cache' });
    if (!response.ok) return null;
    const data = await response.arrayBuffer();
    return await audioContext.decodeAudioData(data.slice(0));
  } catch {
    return null;
  }
}

function phoneGroupMemberCount(thread, draft) {
  if (!thread || thread.type !== 'group') return 1;
  const match = /[（(](\d+)[）)]/.exec(thread.name || '');
  return match ? Number(match[1]) : Math.max(1, Number(draft?.meta?.memberCount) || 1);
}

function phoneMemberId(name) {
  let hash = 0;
  for (const char of String(name || '')) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return `wxid_${hash.toString(16).padStart(8, '0').slice(-8)}`;
}

function phoneThreadMemberList(thread, draft, countOverride = null) {
  if (!thread) return [];
  if (thread.type !== 'group') {
    return [{ name: thread.name, avatar: phoneThreadAvatar(thread, draft), id: phoneMemberId(thread.name), self: false }];
  }
  const count = Math.max(0, Number(countOverride ?? phoneGroupCountInfo(thread, draft).final) || 0);
  const allMembers = phoneEnsureGroupMembers(draft);
  const members = allMembers.slice(0, count).map((member) => ({
    name: member.name,
    avatar: member.avatarUrl || phoneSpeakerAvatar(draft, member.name),
    id: member.id,
    self: member.name === draft.meta.operator
  }));
  while (members.length < count) {
    const index = members.length + 1;
    const name = `成员${index}`;
    members.push({ name, avatar: '', id: phoneStableContactId(`group-${name}`, index), self: false, placeholder: true });
  }
  return members;
}

function renderPhoneThreadAvatar(thread, draft, className = '') {
  if (!thread || thread.type !== 'group') {
    return renderPhoneAvatar(thread?.name || '聊天', phoneThreadAvatar(thread, draft), className);
  }
  const members = phoneThreadMemberList(thread, draft).slice(0, 4);
  const cells = Array.from({ length: 4 }, (_, index) => {
    const member = members[index];
    if (member?.avatar) return `<img src="${esc(member.avatar)}" alt="" />`;
    if (member) return `<i style="--avatar:${chatAvatarColor(member.name)}">${esc(member.name.slice(0, 1))}</i>`;
    return '<i></i>';
  }).join('');
  return `<span class="phone-avatar phone-avatar-group ${className}" aria-label="${esc(thread.name)}">${cells}</span>`;
}

function renderPhoneChatInfoSheet(thread, draft) {
  const isGroup = thread?.type === 'group';
  const count = isGroup ? Math.max(1, Number(appState.phoneChatCount ?? phoneGroupCountInfo(thread, draft).final) || 1) : 1;
  const members = phoneThreadMemberList(thread, draft, count);
  const displayName = phoneThreadDisplayLabel(thread, draft, count, true);
  return `
    <div class="phone-chat-info-layer">
      <button class="phone-chat-info-backdrop" type="button" data-action="phone-chat-info-close" aria-label="关闭聊天信息"></button>
      <section class="phone-chat-info-sheet">
        <header>
          <button class="phone-info-back" type="button" data-action="phone-chat-info-close">‹</button>
          <strong>聊天信息${isGroup ? `（${count}）` : ''}</strong>
          <span class="phone-info-search">${icon('search')}</span>
        </header>
        ${isGroup ? `
          <div class="phone-chat-info-grid">
            ${members.map((member) => `
              <div class="phone-chat-info-member">
                ${renderPhoneAvatar(member.name, member.avatar, 'info')}
                <span>${esc(member.name)}</span>
              </div>
            `).join('')}
            <button class="phone-chat-info-member phone-chat-info-add" type="button" data-action="phone-add-group-member"><span>＋</span><b>添加</b></button>
            <button class="phone-chat-info-member phone-chat-info-add" type="button" data-action="phone-remove-group-member"><span>−</span><b>移除</b></button>
          </div>
          <p class="phone-chat-info-note">群内共 ${count} 人 · 已显示 ${members.length} 个头像</p>
          <div class="phone-chat-info-rows">
            <div><span>群聊名称</span><b>${esc(displayName)}</b><i>›</i></div>
            <div><span>群二维码</span><em>▦</em><i>›</i></div>
            <div class="multiline"><span>群公告</span><p>本剧剧情及画面均为虚构，与现实人物、地点和事件无对应关系。</p><i>›</i></div>
            <div data-action="phone-open-group-editor"><span>群成员管理</span><b>${count}人</b><i>›</i></div>
            <div><span>群管理</span><i>›</i></div>
            <div><span>备注</span><i>›</i></div>
          </div>
        ` : `
          <div class="phone-chat-info-single">
            ${renderPhoneAvatar(phoneThreadDisplayLabel(thread, draft), phoneThreadAvatar(thread, draft), 'large')}
            <strong>${esc(phoneThreadDisplayLabel(thread, draft))}</strong>
          </div>
          <div class="phone-chat-info-rows">
            <div><span>备注</span><b>${esc(thread?.name || '')}</b><i>›</i></div>
            <div><span>朋友圈</span><i>›</i></div>
            <div><span>更多信息</span><i>›</i></div>
          </div>
        `}
      </section>
    </div>
  `;
}

function renderPhoneChatScreen(draft, thread) {
  const items = thread?.messages || [];
  const groupCount = thread?.type === 'group'
    ? Math.max(1, Number(appState.phoneChatCount ?? phoneGroupCountInfo(thread, draft).final) || 1)
    : 1;
  const headerName = phoneThreadDisplayLabel(thread, draft, groupCount, false);
  return `
    <div class="phone-chat-screen">
      <header class="phone-chat-header">
        <button type="button" data-action="phone-back" data-screen="wechat">‹</button>
        ${renderPhoneThreadAvatar(thread, draft, 'header')}
        <div><strong data-phone-chat-group-name>${esc(headerName)}</strong><small data-phone-chat-group-count>${thread?.type === 'group' ? `群聊 · ${groupCount}人` : thread?.previewOnly ? '群聊片段' : '私聊'}</small></div>
        <button class="phone-chat-more" type="button" data-action="phone-chat-info" aria-label="聊天信息">${icon('more')}</button>
      </header>
      <div class="phone-message-banner" data-phone-banner hidden></div>
      <div class="phone-chat-thread" style="background-image:url('${esc(draft.meta.chatWallpaperUrl || '')}')">
        ${items.map((item) => renderPhoneChatItem(item, draft, thread)).join('') || '<div class="phone-empty">暂无消息</div>'}
      </div>
      <div class="phone-chat-composer"><span class="phone-composer-voice">◉</span><i data-phone-typed>输入消息…</i><span class="phone-composer-emoji">☺</span><span class="phone-composer-plus">＋</span></div>
      <div class="phone-keyboard" hidden aria-hidden="true">
        <div class="phone-keyboard-input"><span data-phone-keyboard-text></span><b>发送</b></div>
        <div class="phone-keyboard-keys">
          <div><kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd><kbd>R</kbd><kbd>T</kbd><kbd>Y</kbd><kbd>U</kbd><kbd>I</kbd><kbd>O</kbd><kbd>P</kbd></div>
          <div><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd><kbd>G</kbd><kbd>H</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd></div>
          <div><kbd>⇧</kbd><kbd>Z</kbd><kbd>X</kbd><kbd>C</kbd><kbd>V</kbd><kbd>B</kbd><kbd>N</kbd><kbd>M</kbd><kbd>⌫</kbd></div>
          <div><kbd>123</kbd><kbd>中 / 英</kbd><kbd>空格</kbd><kbd>换行</kbd></div>
        </div>
      </div>
      ${appState.phoneChatInfoOpen ? renderPhoneChatInfoSheet(thread, draft) : ''}
    </div>
  `;
}

function renderPhoneMonitorApp(draft) {
  const hasVideo = Boolean(draft.meta.monitorVideoUrl);
  return `
    <div class="phone-monitor-app">
      <header class="phone-app-header"><button type="button" data-action="phone-back" data-screen="home">‹</button><strong>监控</strong><span>•••</span></header>
      <div class="phone-monitor-app-title"><strong>设备</strong><small>本地监控</small></div>
      <div class="phone-monitor-device-grid">
        <button class="phone-monitor-device" type="button" data-action="phone-monitor-camera">
          <span class="phone-monitor-device-preview">${icon('monitor')}</span>
          <strong>${esc(draft.meta.monitorTitle || '校园监控')}</strong>
          <small>DORM HALL · CAM 03</small>
          <em class="${hasVideo ? 'online' : 'offline'}">${hasVideo ? '● 在线' : '○ 未上传视频'}</em>
        </button>
        <div class="phone-monitor-device is-muted">
          <span class="phone-monitor-device-preview">${icon('monitor')}</span>
          <strong>教学楼</strong>
          <small>TEACHING · CAM 01</small>
          <em class="offline">○ 离线</em>
        </div>
        <div class="phone-monitor-device is-muted">
          <span class="phone-monitor-device-preview">${icon('monitor')}</span>
          <strong>食堂</strong>
          <small>CANTEEN · CAM 02</small>
          <em class="offline">○ 离线</em>
        </div>
        <div class="phone-monitor-device is-muted">
          <span class="phone-monitor-device-preview">${icon('monitor')}</span>
          <strong>操场</strong>
          <small>PLAYGROUND · CAM 04</small>
          <em class="offline">○ 离线</em>
        </div>
      </div>
      <div class="phone-monitor-app-tabs"><span class="active">设备</span><span>回放</span><span>消息</span><span>我的</span></div>
    </div>
  `;
}

function renderPhoneMonitorScreen(draft) {
  const meta = draft.meta;
  return `
    <div class="phone-monitor-screen">
      <header class="phone-chat-header phone-monitor-header">
        <button type="button" data-action="phone-back" data-screen="monitor-app">‹</button>
        <div><strong>${esc(meta.monitorTitle || '校园监控')}</strong><small>DORM HALL · CAM 03</small></div>
        <span class="phone-monitor-live">● LIVE</span>
      </header>
      <div class="phone-monitor-body">
        ${meta.monitorVideoUrl
          ? `<video id="phone-monitor-video" class="phone-monitor-video" src="${esc(meta.monitorVideoUrl)}" muted autoplay loop playsinline preload="metadata" data-action="phone-monitor-enlarge" title="点击放大"></video><button class="phone-monitor-enlarge" type="button" data-action="phone-monitor-enlarge">${icon('monitor')} 点击放大</button>`
          : `<div class="phone-monitor-placeholder">${icon('monitor')}<strong>等待上传监控视频</strong><span>在右侧“手机素材”中选择视频</span><button type="button" class="phone-monitor-upload-trigger" data-action="phone-upload-monitor">选择监控视频</button></div>`
        }
        <div class="phone-monitor-overlay"><span>REC</span><time>${esc(meta.clock || '23:47')}</time><b>CAM 03</b></div>
      </div>
    </div>
  `;
}

function renderPhoneSimulator(draft, threads) {
  let screen = appState.phoneScreen || 'lock';
  if (!['lock', 'home', 'wechat', 'chat', 'monitor-app', 'monitor'].includes(screen)) screen = 'lock';
  const stableThreads = phoneStableWechatThreads(threads, draft);
  if (!appState.phoneThreadName) appState.phoneThreadName = stableThreads[0]?.name || '';
  let thread = stableThreads.find((item) => item.name === appState.phoneThreadName) || threads.find((item) => item.name === appState.phoneThreadName) || stableThreads[0] || null;
  if (screen === 'chat' && !thread) screen = 'wechat';
  const body = screen === 'lock'
    ? renderPhoneLockScreen(draft)
    : screen === 'home'
      ? renderPhoneHomeScreen(draft)
      : screen === 'wechat'
        ? renderPhoneWechatList(draft, stableThreads)
        : screen === 'monitor-app'
          ? renderPhoneMonitorApp(draft)
          : screen === 'monitor'
            ? renderPhoneMonitorScreen(draft)
            : renderPhoneChatScreen(draft, thread);
  return `
    <div class="chat-phone-shell phone-simulator" data-phone-screen="${screen}" data-transition="${esc(appState.phoneTransition || 'none')}" style="--app-origin:${esc(appState.phoneTransitionOrigin || '50% 70%')}">
      ${renderPhoneStatusBar(draft.meta, screen)}
      <div class="phone-screen-body">${body}</div>
      <button class="phone-home-gesture" type="button" data-action="phone-screen" data-screen="home" aria-label="返回手机主页面"></button>
    </div>
  `;
}

function renderChatPreview(draft) {
  const meta = draft.meta;
  return `
    <div class="chat-phone-shell">
      <div class="chat-phone-statusbar">
        <span id="chat-preview-clock">${esc(meta.clock || '23:47')}</span>
        <span class="chat-phone-signal">▮▮▮ <b>100%</b></span>
      </div>
      <div class="chat-phone-header">
        <span class="chat-phone-back">‹</span>
        <div>
          <strong id="chat-preview-title">${esc(meta.groupName || '聊天群')}</strong>
          <small>${esc(meta.platform || 'iPhone 深色模式')} · ${Number(meta.memberCount) || 17}人</small>
        </div>
        <span class="chat-phone-more">•••</span>
      </div>
      <div class="chat-phone-screen" id="chat-phone-screen">
        ${meta.warningEnabled ? `
          <div class="chat-preview-warning" id="chat-preview-warning">
            <span>△</span>
            <strong id="chat-preview-warning-title">${esc(meta.warningTitle)}</strong>
            <p id="chat-preview-warning-body">${esc(meta.warningBody)}</p>
            <small>片头 0–3 秒</small>
          </div>
        ` : ''}
        <div class="chat-preview-thread">
          ${(draft.messages || []).map(renderChatPreviewItem).join('')}
        </div>
      </div>
      <div class="chat-phone-compose">
        <span>⌨</span><i>输入消息…</i><b>＋</b>
      </div>
    </div>
  `;
}

function renderChatEditorItem(item, index) {
  const active = appState.chatEditingId === item.id;
  const kindLabel = CHAT_KIND_LABELS[item.kind] || '消息';
  const preview = item.text || (item.imageUrl ? '图片证据' : '未填写');
  return `
    <article class="chat-editor-item ${active ? 'is-editing' : ''}" data-chat-item="${esc(item.id)}">
      <div class="chat-editor-index">${String(index + 1).padStart(2, '0')}</div>
      <div class="chat-editor-main">
        <div class="chat-editor-tags">
          <span class="chip ${item.side === 'out' ? 'accent' : item.kind === 'chat-system' ? 'muted' : 'teal'}">${esc(kindLabel)}</span>
          ${!['chat-system','chat-thread'].includes(item.kind) ? `<span>${esc(item.speaker)}</span>` : ''}
          <span data-chat-duration-label="${esc(item.id)}">延迟 ${Number(item.delay || 0).toFixed(1)}s · 停留 ${esc(chatDurationText(item.duration))}</span>
        </div>
        <p>${esc(truncate(preview, 100))}</p>
        ${item.kind === 'chat-image' && item.imageUrl ? `<img class="chat-editor-thumb" src="${esc(item.imageUrl)}" alt="" />` : ''}
      </div>
      <div class="chat-editor-actions">
        <button class="icon-button tiny" type="button" data-action="chat-edit" data-id="${esc(item.id)}" title="编辑">${icon('edit')}</button>
        <button class="icon-button tiny" type="button" data-action="chat-move-up" data-id="${esc(item.id)}" title="上移" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button class="icon-button tiny" type="button" data-action="chat-move-down" data-id="${esc(item.id)}" title="下移">↓</button>
        <button class="icon-button tiny danger" type="button" data-action="chat-delete-message" data-id="${esc(item.id)}" title="删除">${icon('trash')}</button>
      </div>
    </article>
  `;
}

function singleChatItem(id) {
  return ensureChatDraft()?.messages.find((item) => item.id === id) || null;
}

function renderChatFast() {
  const project = appState.project;
  if (!project) return renderProjects();
  if (!project.episodes?.length) {
    return `
      <div class="empty-state">
        <div>
          <strong>先创建一集</strong>
          <p>聊天恐怖快制页会按剧集保存消息序列、图片证据和视频提示词。</p>
          <button class="button button-primary" data-action="new-episode">${icon('plus')} 新建剧集</button>
        </div>
      </div>
    `;
  }
  const episode = currentEpisode();
  const draft = ensureChatDraft();
  const phoneThreads = buildPhoneThreads(draft, true);
  const phoneSpeakers = [...new Set(draft.messages.filter((item) => item.kind !== 'chat-system').map((item) => item.speaker).filter(Boolean))];
  const editableContacts = phoneEnsureWechatContacts(draft);
  const editableGroupMembers = phoneEnsureGroupMembers(draft);
  const stats = chatStats(draft);
  const editing = appState.chatEditingId ? singleChatItem(appState.chatEditingId) : null;
  const saveLabel = appState.chatSaveStatus === 'draft' ? '待保存' : appState.chatSaveStatus === 'saving' ? '保存中…' : '已保存';
  return `
    <div class="chat-fast-page ${appState.phonePreviewFocus ? 'is-phone-focus' : ''}">
      <header class="page-head chat-fast-head">
        <div>
          <span class="eyebrow">CHAT HORROR · QUICK PRODUCTION</span>
          <h1>聊天恐怖快制</h1>
          <p>按 9:16 手机聊天录屏制作：群聊 / 私聊切换、图片证据、时间跳转和未读消息钩子。每一集独立保存。</p>
        </div>
        <div class="chat-fast-head-actions">
          <select id="chat-episode-select" class="compact-select" aria-label="选择剧集">
            ${project.episodes.map((item) => `<option value="${esc(item.id)}" ${item.id === episode.id ? 'selected' : ''}>第 ${formatNumber(item.number)} 集 · ${esc(item.title)}</option>`).join('')}
          </select>
          <span class="chip muted">${esc(saveLabel)}</span>
        </div>
      </header>

      <section class="chat-method-strip">
        <div><b>01</b><span>先写消息，不写镜头</span><small>观众只看聊天记录推进</small></div>
        <div><b>02</b><span>每 40–60 秒放一件证据</span><small>名单 / 监控 / 通知 / 照片</small></div>
        <div><b>03</b><span>结尾停在未读消息</span><small>让下一集自动成立</small></div>
        <div class="chat-method-stats">
          <span><b>${stats.messageCount}</b> 条消息</span>
          <span><b>${chatDurationText(stats.total)}</b> 预估</span>
          <span><b>${stats.imageCount}</b> 张证据</span>
          <span><b>${stats.speakerCount}</b> 个发言者</span>
        </div>
      </section>

      <div class="chat-fast-layout">
        <section class="chat-preview-panel">
          <div class="chat-preview-label">
            <span class="dot"></span>
            9:16 手机模拟器 · 第 ${formatNumber(episode.number)} 集
          </div>
          <div class="phone-screen-tabs">
            <button type="button" data-action="phone-screen" data-screen="lock" class="${appState.phoneScreen === 'lock' ? 'is-active' : ''}">锁屏</button>
            <button type="button" data-action="phone-screen" data-screen="home" class="${appState.phoneScreen === 'home' ? 'is-active' : ''}">主页面</button>
            <button type="button" data-action="phone-preview-focus" class="${appState.phonePreviewFocus ? 'is-active' : ''}" aria-pressed="${appState.phonePreviewFocus ? 'true' : 'false'}">${appState.phonePreviewFocus ? '退出完整预览' : '完整预览'}</button>
            <button type="button" data-action="phone-edit-home-apps">编辑桌面</button>
          </div>
          ${renderPhoneSimulator(draft, phoneThreads)}
          <div class="phone-screen-actions">
            <button type="button" class="button button-ghost compact" data-action="phone-play-thread">${icon('spark')} 播放当前聊天</button>
            <button type="button" class="button button-primary compact" data-action="phone-export-video">${icon('download')} 导出 9:16 视频</button>
          </div>
          <div class="chat-preview-tips">
            <span>锁屏 → 主页面 → 微信会话 → 聊天页 → 监控</span>
            <span>点击会话头像进入聊天</span>
            <span>点击“完整预览”放大查看</span>
            <span>消息弹出与停留时间可调</span>
          </div>
        </section>

        <section class="chat-control-panel">
          <form id="chat-settings-form" class="chat-panel-card">
            <div class="chat-panel-head">
              <div><span class="eyebrow">SCENE SETUP</span><h2>聊天外壳</h2></div>
              <span class="chip muted">壁纸、图标与人员全剧共享</span>
            </div>
            <div class="form-grid chat-settings-grid">
              <div class="field"><label for="chat-group-name">群名 / 联系人</label><input id="chat-group-name" name="groupName" value="${esc(draft.meta.groupName)}" /></div>
              <div class="field"><label for="chat-clock">主页面时间</label><input id="chat-clock" name="clock" value="${esc(draft.meta.clock)}" placeholder="20:08" /></div>
              <div class="field"><label for="chat-home-date">主页面日期</label><input id="chat-home-date" name="homeDateText" value="${esc(draft.meta.homeDateText || '2月27日')}" placeholder="2月27日" /></div>
              <div class="field"><label for="chat-countdown-label">倒计时文字</label><input id="chat-countdown-label" name="homeCountdownLabel" value="${esc(draft.meta.homeCountdownLabel || '距离高考还有')}" /></div>
              <div class="field"><label for="chat-countdown-days">剩余天数</label><input id="chat-countdown-days" name="homeCountdownDays" type="number" min="0" max="9999" value="${Number(draft.meta.homeCountdownDays) || 0}" /></div>
              <div class="field"><label for="chat-countdown-unit">天数单位</label><input id="chat-countdown-unit" name="homeCountdownUnit" value="${esc(draft.meta.homeCountdownUnit || '天')}" placeholder="天" /></div>
              <div class="field"><label for="chat-operator">“我”的名字</label><input id="chat-operator" name="operator" value="${esc(draft.meta.operator)}" /></div>
              <div class="field"><label for="chat-member-count">群成员数</label><input id="chat-member-count" name="memberCount" type="number" min="1" max="999" value="${Number(draft.meta.memberCount) || 17}" /></div>
              <div class="field"><label for="chat-lock-date">锁屏日期</label><input id="chat-lock-date" name="lockDate" value="${esc(draft.meta.lockDate || '')}" /></div>
              <div class="field"><label for="chat-monitor-title">监控软件标题</label><input id="chat-monitor-title" name="monitorTitle" value="${esc(draft.meta.monitorTitle || '校园监控')}" /></div>
              <div class="field span-2"><label for="chat-warning-title">片头警告标题</label><input id="chat-warning-title" name="warningTitle" value="${esc(draft.meta.warningTitle)}" /></div>
              <div class="field span-2"><label for="chat-warning-body">片头警告说明</label><textarea id="chat-warning-body" name="warningBody" class="compact-area">${esc(draft.meta.warningBody)}</textarea></div>
              <label class="check-row span-2"><input type="checkbox" name="warningEnabled" ${draft.meta.warningEnabled ? 'checked' : ''} /> 保留 0–3 秒片头警告</label>
              <label class="check-row span-2"><input type="checkbox" name="seriesFinale" ${draft.meta.seriesFinale ? 'checked' : ''} /> 本集为系列大结局（导出不追加监控片尾）</label>
            </div>
          </form>

          <div class="chat-panel-card phone-material-card">
            <div class="chat-panel-head">
              <div><span class="eyebrow">PHONE ASSETS</span><h2>手机素材</h2></div>
              <span class="chip muted">全剧共享手机档案 · 可随时修改</span>
            </div>
            <details id="phone-home-app-editor" class="phone-asset-details phone-home-editor">
              <summary>主页面图标与名称 · ${normalizePhoneHomeApps(draft.meta.homeApps).length} 个</summary>
              <p class="field-hint">直接修改图标名称，或为每个应用上传自己的图片。微信和监控图标保留原有进入功能。</p>
              <div class="phone-home-app-editor-grid">
                ${normalizePhoneHomeApps(draft.meta.homeApps).map((app) => `
                  <div class="phone-home-app-editor" data-phone-home-app-row="${esc(app.id)}">
                    <span class="phone-home-app-editor-icon phone-app-tone-${esc(app.tone || 'default')}">${app.iconUrl ? `<img src="${esc(app.iconUrl)}" alt="" />` : icon(app.glyph || 'spark')}</span>
                    <div class="phone-home-app-editor-fields">
                      <small>${app.dock ? '底部 Dock' : '主页面图标'}</small>
                      <input type="text" value="${esc(app.label)}" data-phone-home-app-label="${esc(app.id)}" aria-label="${esc(app.label)}名称" />
                      <input type="file" accept="image/*" data-phone-home-app-icon="${esc(app.id)}" />
                    </div>
                  </div>
                `).join('')}
              </div>
            </details>
            <div class="phone-upload-grid">
              <label class="phone-upload-item"><span>锁屏壁纸</span><input type="file" accept="image/*" data-phone-asset="lockWallpaperUrl" /><small>${esc(draft.meta.lockWallpaperUrl ? '已上传' : '未上传')}</small></label>
              <label class="phone-upload-item"><span>主页面壁纸</span><input type="file" accept="image/*" data-phone-asset="homeWallpaperUrl" /><small>${esc(draft.meta.homeWallpaperUrl ? '已上传' : '未上传')}</small></label>
              <label class="phone-upload-item"><span>聊天背景</span><input type="file" accept="image/*" data-phone-asset="chatWallpaperUrl" /><small>${esc(draft.meta.chatWallpaperUrl ? '已上传' : '未上传')}</small></label>
              <label class="phone-upload-item"><span>监控视频</span><input type="file" accept="video/mp4,video/webm,video/quicktime" data-phone-asset="monitorVideoUrl" /><small>${esc(draft.meta.monitorVideoUrl ? '已上传，可点击放大' : '等待上传视频')}</small></label>
            </div>
            <details id="phone-contact-editor" class="phone-asset-details phone-people-editor-section">
              <summary>微信主页面联系人 · ${editableContacts.length} 个</summary>
              <p class="field-hint">可以修改联系人称呼和头像，也可以新增或删除联系人。</p>
              <button type="button" class="button button-ghost compact" data-action="phone-add-wechat-contact">${icon('plus')} 添加联系人</button>
              <div class="phone-people-editor-list">
                ${editableContacts.map((contact) => `
                  <div class="phone-people-editor" data-wechat-contact-row="${esc(contact.id)}">
                    ${renderPhoneAvatar(contact.name, contact.avatarUrl, 'editor')}
                    <div class="phone-people-editor-fields">
                      <input type="text" value="${esc(contact.name)}" data-wechat-contact-name="${esc(contact.id)}" aria-label="联系人称呼" />
                      <input type="file" accept="image/*" data-wechat-contact-avatar="${esc(contact.id)}" />
                    </div>
                    <button type="button" class="icon-button tiny danger" data-action="phone-remove-wechat-contact" data-id="${esc(contact.id)}" title="删除联系人">${icon('trash')}</button>
                  </div>
                `).join('')}
              </div>
            </details>
            <details id="phone-group-member-editor" class="phone-asset-details phone-people-editor-section">
              <summary>群成员共享资料库 · ${editableGroupMembers.length} 人</summary>
              <p class="field-hint">这里维护全剧共享的群成员称呼与头像；本集群人数仍会随剧情和增删操作变化。</p>
              <button type="button" class="button button-ghost compact" data-action="phone-add-group-member">${icon('plus')} 添加群成员</button>
              <div class="phone-people-editor-list">
                ${editableGroupMembers.map((member) => `
                  <div class="phone-people-editor" data-group-member-row="${esc(member.id)}">
                    ${renderPhoneAvatar(member.name, member.avatarUrl, 'editor')}
                    <div class="phone-people-editor-fields">
                      <input type="text" value="${esc(member.name)}" data-group-member-name="${esc(member.id)}" aria-label="群成员称呼" />
                      <input type="file" accept="image/*" data-group-member-avatar="${esc(member.id)}" />
                    </div>
                    <button type="button" class="icon-button tiny danger" data-action="phone-remove-group-member" data-id="${esc(member.id)}" title="删除群成员">${icon('trash')}</button>
                  </div>
                `).join('')}
              </div>
            </details>
            <details class="phone-asset-details">
              <summary>聊天发送图片 · ${draft.messages.filter((item) => item.kind === 'chat-image').length} 张</summary>
              <div class="phone-chat-image-editor-grid">
                ${draft.messages.filter((item) => item.kind === 'chat-image').map((item) => `
                  <label class="phone-chat-image-editor" data-phone-image-row="${esc(item.id)}">
                    ${item.imageUrl ? `<img src="${esc(item.imageUrl)}" alt="" />` : `<div class="phone-chat-image-editor-empty">${icon('image')}</div>`}
                    <span>${esc(truncate(item.text || '聊天图片', 28))}</span>
                    <input type="file" accept="image/*" data-phone-message-image="${esc(item.id)}" />
                  </label>
                `).join('') || '<p class="field-hint">当前剧集没有图片消息。</p>'}
              </div>
            </details>
          </div>

          <form id="chat-message-form" class="chat-panel-card chat-message-form" novalidate>
            <div class="chat-panel-head">
              <div><span class="eyebrow">MESSAGE BUILDER</span><h2>${editing ? '编辑消息' : '添加消息'}</h2></div>
              ${editing ? `<button class="text-button" type="button" data-action="chat-cancel-edit">取消编辑</button>` : '<span class="chip muted">支持图片证据</span>'}
            </div>
            <input type="hidden" name="messageId" value="${esc(editing?.id || '')}" />
            <div class="form-grid chat-message-grid">
              <div class="field"><label for="chat-message-kind">消息类型</label><select id="chat-message-kind" name="kind">
                ${Object.entries(CHAT_KIND_LABELS).map(([value, label]) => `<option value="${value}" ${editing?.kind === value ? 'selected' : ''}>${label}</option>`).join('')}
              </select></div>
              <div class="field"><label for="chat-message-side">方向</label><select id="chat-message-side" name="side">
                <option value="in" ${!editing || editing.side === 'in' ? 'selected' : ''}>左侧 / 对方</option>
                <option value="out" ${editing?.side === 'out' ? 'selected' : ''}>右侧 / 我</option>
              </select></div>
              <div class="field"><label for="chat-speaker">发言者</label><input id="chat-speaker" name="speaker" value="${esc(editing?.speaker || draft.meta.operator)}" placeholder="周启 / 许北" /></div>
              <div class="field"><label for="chat-message-time">消息时间</label><input id="chat-message-time" name="time" value="${esc(editing?.time || draft.meta.clock)}" placeholder="23:48" /></div>
              <div class="field"><label for="chat-message-delay">弹出延迟（秒）</label><input id="chat-message-delay" name="delay" type="number" min="0" max="30" step="any" value="${Number(editing?.delay ?? 0.35)}" placeholder="0.35" /></div>
              <div class="field"><label for="chat-message-duration">停留秒数</label><input id="chat-message-duration" name="duration" type="number" min="0.6" max="30" step="any" value="${Number(editing?.duration) || ''}" placeholder="自动按字数估算" /></div>
              <div class="field span-2"><label for="chat-message-image">图片 URL</label><input id="chat-message-image" name="imageUrl" value="${esc(editing?.imageUrl || '')}" placeholder="上传后自动填入" /></div>
              <div class="field span-2"><label for="chat-message-file">上传聊天证据图</label><input id="chat-message-file" name="chatImage" type="file" accept="image/png,image/jpeg,image/webp,image/gif" /></div>
              <div class="field span-2"><label for="chat-message-text">消息 / 图片说明</label><textarea id="chat-message-text" name="text" class="tall-area" placeholder="输入聊天内容。图片消息可以把名单、监控、通知内容写在这里。">${esc(editing?.text || '')}</textarea></div>
            </div>
            <p class="field-hint">快捷操作：先填内容，停留秒数留空会自动估算。图片可上传到本地资产库后再发送到聊天里。</p>
            <button class="button button-primary" type="submit" data-action="chat-add-message">${editing ? '保存修改' : '添加到时间线'}</button>
          </form>

          <div class="chat-panel-card">
            <div class="chat-panel-head">
              <div><span class="eyebrow">MESSAGE TIMELINE</span><h2>消息时间线</h2></div>
              <span class="chip muted">${stats.messageCount} 条</span>
            </div>
            <div class="chat-editor-list">
              ${draft.messages.map(renderChatEditorItem).join('') || '<div class="empty-state compact"><div><strong>还没有消息</strong><p>可以手动添加，或在下面批量导入。</p></div></div>'}
            </div>
          </div>

          <form id="chat-import-form" class="chat-panel-card">
            <div class="chat-panel-head">
              <div><span class="eyebrow">BULK IMPORT</span><h2>批量导入消息</h2></div>
              <span class="chip muted">快速贴剧本</span>
            </div>
            <div class="field"><label for="chat-import-text">每行一条消息</label><textarea id="chat-import-text" name="importText" class="script-area compact-script" placeholder="[系统] 2月28日 18:44
[切换] 私聊：周启
[左] 周启 | 你睡了吗？群里怎么多了一个人？
[右] 林予安 | 什么多了一个人？
[图片] 左 | 许北 | 名单最后一行被划掉了 | /uploads/xxx.png"></textarea></div>
            <p class="field-hint">支持：[系统]、[切换]、[左]、[右]、[图片]；也支持“周启：你睡了吗”。批量导入会追加到当前时间线。</p>
            <button class="button button-ghost" type="submit" data-action="chat-import">${icon('upload')} 导入并追加</button>
          </form>

          <div class="chat-panel-card chat-action-card">
            <div class="chat-panel-head">
              <div><span class="eyebrow">DELIVER</span><h2>导出与制作</h2></div>
              <span class="chip ${draft.meta.warningEnabled ? 'teal' : 'muted'}">${draft.meta.warningEnabled ? '含片头警告' : '无片头警告'}</span>
            </div>
            <div class="chat-action-grid">
              <button class="button button-primary" type="button" data-action="chat-save">${icon('check')} 保存本集时间线</button>
              <button class="button button-ghost" type="button" data-action="phone-play-thread">${icon('spark')} 播放当前聊天</button>
              <button class="button button-ghost" type="button" data-action="phone-stop-play">停止播放</button>
              <button class="button button-primary" type="button" data-action="phone-export-video">${icon('download')} 导出手机 9:16 视频</button>
              <button class="button button-ghost" type="button" data-action="chat-generate-prompts">${icon('spark')} 生成逐条视频提示词</button>
              <button class="button button-ghost" type="button" data-action="chat-export-json">${icon('download')} 导出 JSON</button>
              <button class="button button-ghost" type="button" data-action="chat-export-markdown">${icon('download')} 导出 Markdown</button>
            </div>
            <p class="field-hint">生成提示词后会同步写入当前剧集的“视频提示词”，并按消息估算修改本集时长。</p>
          </div>
        </section>
      </div>
    </div>
  `;
}

function clearPhonePlaybackTimers() {
  appState.phonePlaybackToken = (appState.phonePlaybackToken || 0) + 1;
  for (const timer of appState.phonePlaybackTimers || []) clearTimeout(timer);
  appState.phonePlaybackTimers = [];
  hidePhoneMessageBanner();
  const keyboard = document.querySelector('.phone-keyboard');
  if (keyboard) {
    keyboard.classList.remove('is-visible');
    keyboard.hidden = true;
  }
}

function hidePhoneMessageBanner() {
  if (appState.phoneBannerTimer) clearTimeout(appState.phoneBannerTimer);
  appState.phoneBannerTimer = null;
  const banner = document.querySelector('[data-phone-banner]');
  if (banner) {
    banner.classList.remove('is-visible');
    banner.hidden = true;
  }
}

function showPhoneMessageBanner(title, sender, text, avatarUrl = '') {
  const banner = document.querySelector('[data-phone-banner]');
  if (!banner) return;
  if (appState.phoneBannerTimer) clearTimeout(appState.phoneBannerTimer);
  banner.innerHTML = `
    ${renderPhoneAvatar(sender || title, avatarUrl, 'banner')}
    <div><strong>${esc(title)}</strong><span>${esc(sender || '')}</span><p>${esc(truncate(text || '你收到一条新消息', 52))}</p></div>
  `;
  banner.hidden = false;
  requestAnimationFrame(() => banner.classList.add('is-visible'));
  appState.phoneBannerTimer = setTimeout(() => {
    banner.classList.remove('is-visible');
    setTimeout(() => { banner.hidden = true; }, 220);
    appState.phoneBannerTimer = null;
  }, 2400);
}

function phonePlaybackWait(ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    appState.phonePlaybackTimers.push(timer);
  });
}

async function typePhoneMessage(text, token) {
  const keyboard = document.querySelector('.phone-keyboard');
  const typed = document.querySelector('[data-phone-typed]');
  const keyboardText = document.querySelector('[data-phone-keyboard-text]');
  if (!keyboard || !typed || !keyboardText) return;
  keyboard.hidden = false;
  requestAnimationFrame(() => keyboard.classList.add('is-visible'));
  typed.textContent = '';
  keyboardText.textContent = '';
  await phonePlaybackWait(420);
  for (const char of String(text || '')) {
    if (appState.phonePlaybackToken !== token) return;
    typed.textContent += char;
    keyboardText.textContent += char;
    const punctuationPause = /[，。！？、,.!?]/.test(char) ? 130 : 0;
    await phonePlaybackWait(105 + punctuationPause);
  }
  if (appState.phonePlaybackToken !== token) return;
  keyboard.classList.add('is-sending');
  playPhoneMessageTone(0.34);
  await phonePlaybackWait(220);
  keyboard.classList.remove('is-sending', 'is-visible');
  keyboard.hidden = true;
  typed.textContent = '输入消息…';
  keyboardText.textContent = '';
}

function queuePhoneTransitionReset() {
  if (appState.phoneTransitionTimer) clearTimeout(appState.phoneTransitionTimer);
  appState.phoneTransitionTimer = setTimeout(() => {
    appState.phoneTransition = 'none';
    appState.phoneTransitionTimer = null;
  }, 520);
}

function setPhoneScreen(screen) {
  const draft = ensureChatDraft();
  if (!draft) return;
  clearPhonePlaybackTimers();
  appState.phoneChatInfoOpen = false;
  if (screen !== 'chat') appState.phoneChatCount = null;
  const previous = appState.phoneScreen;
  let transition = 'fade';
  if (previous === 'lock' && screen === 'home') transition = 'unlock';
  else if (previous === 'home' && (screen === 'wechat' || screen === 'monitor-app')) transition = 'zoom-in';
  else if (previous === 'monitor-app' && screen === 'monitor') transition = 'push-in';
  else if (previous === 'monitor' && screen === 'monitor-app') transition = 'push-back';
  else if (['wechat', 'chat', 'monitor-app', 'monitor'].includes(previous) && screen === 'home') transition = 'home-return';
  else if (previous === 'wechat' && screen === 'chat') transition = 'push-in';
  else if (previous === 'chat' && screen === 'wechat') transition = 'push-back';
  appState.phoneTransition = transition;
  appState.phoneTransitionOrigin = screen === 'wechat' ? '18% 45%' : (screen === 'monitor-app' || screen === 'monitor') ? '48% 45%' : previous === 'wechat' ? '18% 45%' : (previous === 'monitor-app' || previous === 'monitor') ? '48% 45%' : '50% 70%';
  const threads = buildPhoneThreads(draft, true);
  if (!appState.phoneThreadName) appState.phoneThreadName = threads[0]?.name || '';
  if (screen === 'chat' && !threads.some((thread) => thread.name === appState.phoneThreadName)) {
    appState.phoneThreadName = threads[0]?.name || '';
  }
  appState.phoneScreen = ['lock', 'home', 'wechat', 'chat', 'monitor-app', 'monitor'].includes(screen) ? screen : 'lock';
  render();
  queuePhoneTransitionReset();
}

function openPhoneThread(threadName) {
  const draft = ensureChatDraft();
  if (!draft) return;
  const threads = phoneStableWechatThreads(buildPhoneThreads(draft, true), draft);
  if (!threads.some((thread) => thread.name === threadName)) return;
  clearPhonePlaybackTimers();
  appState.phoneChatInfoOpen = false;
  appState.phoneThreadName = threadName;
  appState.phoneChatCount = null;
  appState.phoneScreen = 'chat';
  appState.phoneTransition = 'push-in';
  appState.phoneTransitionOrigin = '50% 70%';
  render();
  queuePhoneTransitionReset();
}

function updatePhoneChatGroupHeader(thread, count) {
  if (!thread || thread.type !== 'group') return;
  appState.phoneChatCount = Math.max(1, Number(count) || 1);
  const nameNode = document.querySelector('[data-phone-chat-group-name]');
  const countNode = document.querySelector('[data-phone-chat-group-count]');
  if (nameNode) nameNode.textContent = phoneGroupNameWithCount(thread.name, count);
  if (countNode) countNode.textContent = `群聊 · ${count}人`;
}

async function playPhoneChat() {
  const draft = ensureChatDraft();
  if (!draft) return;
  const threads = phoneStableWechatThreads(buildPhoneThreads(draft, true), draft);
  if (!threads.length) return toast('当前剧集没有聊天消息', 'error');
  clearPhonePlaybackTimers();
  const token = appState.phonePlaybackToken;
  if (!threads.some((thread) => thread.name === appState.phoneThreadName)) appState.phoneThreadName = threads[0].name;
  const activeThread = threads.find((item) => item.name === appState.phoneThreadName) || threads[0];
  const groupInfo = activeThread?.type === 'group' ? phoneGroupCountInfo(activeThread, draft) : null;
  appState.phoneChatCount = groupInfo ? groupInfo.initial : null;
  appState.phoneScreen = 'chat';
  render();
  const thread = viewRoot.querySelector('.phone-chat-thread');
  if (!thread) return;
  const groupEvents = new Map((groupInfo?.events || []).map((event) => [event.itemId, event.count]));
  const items = [...thread.querySelectorAll('[data-phone-anim]')];
  items.forEach((item) => item.classList.add('is-hidden'));
  thread.scrollTop = 0;
  for (const item of items) {
    if (appState.phonePlaybackToken !== token) return;
    const delay = Math.max(0, Number(item.dataset.delay) || 0.35) * 1000;
    await phonePlaybackWait(280 + delay);
    if (appState.phonePlaybackToken !== token) return;
    const outgoing = item.classList.contains('out') && item.dataset.kind === 'chat-message';
    if (outgoing) {
      await typePhoneMessage(item.dataset.text || '', token);
      if (appState.phonePlaybackToken !== token) return;
    }
    if (!outgoing && item.dataset.kind && item.dataset.kind !== 'chat-system') {
      playPhoneMessageTone(0.44);
    }
    item.classList.remove('is-hidden');
    item.classList.add('is-popping');
    item.addEventListener('animationend', () => item.classList.remove('is-popping'), { once: true });
    const itemId = item.dataset.itemId;
    if (groupEvents.has(itemId)) updatePhoneChatGroupHeader(activeThread, groupEvents.get(itemId));
    requestAnimationFrame(() => {
      const rect = item.getBoundingClientRect();
      const threadRect = thread.getBoundingClientRect();
      const topLimit = threadRect.top + 8;
      const bottomLimit = threadRect.bottom - 54;
      if (rect.bottom > bottomLimit) {
        thread.scrollTo({ top: thread.scrollTop + (rect.bottom - bottomLimit), behavior: 'smooth' });
      } else if (rect.top < topLimit) {
        thread.scrollTo({ top: thread.scrollTop - (topLimit - rect.top), behavior: 'smooth' });
      }
    });
    const hold = Math.max(0.6, Number(item.dataset.duration) || 2) * 1000;
    await phonePlaybackWait(hold);
  }
  if (appState.phonePlaybackToken === token) toast('当前聊天播放完成');
}

function stopPhonePlayback() {
  clearPhonePlaybackTimers();
  viewRoot.querySelectorAll('.phone-chat-thread [data-phone-anim].is-hidden').forEach((item) => item.classList.remove('is-hidden'));
  toast('已停止播放');
}

function openMonitorVideoModal() {
  const draft = ensureChatDraft();
  const url = draft?.meta?.monitorVideoUrl;
  if (!url) return toast('请先在“手机素材”中上传监控视频', 'error');
  modalRoot.innerHTML = `
    <div class="modal-backdrop phone-video-modal-backdrop">
      <div class="phone-video-modal">
        <header><div><span class="eyebrow">MONITOR PLAYBACK</span><h2>${esc(draft.meta.monitorTitle || '校园监控')}</h2></div><button class="icon-button" type="button" data-phone-video-close>${icon('close')}</button></header>
        <video src="${esc(url)}" controls autoplay playsinline></video>
        <p>点击视频控制条可暂停、拖动和查看时长。</p>
      </div>
    </div>
  `;
  const close = () => { modalRoot.innerHTML = ''; };
  modalRoot.querySelector('[data-phone-video-close]')?.addEventListener('click', close);
  modalRoot.querySelector('.modal-backdrop')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) close();
  });
}

async function handlePhoneAssetUpload(input) {
  const field = input.dataset.phoneAsset;
  const file = input.files?.[0];
  if (!field || !file) return;
  const draft = ensureChatDraft();
  if (!draft) return;
  try {
    const url = field === 'monitorVideoUrl' ? await uploadVideoFile(file) : await uploadImageFile(file);
    draft.meta[field] = url;
    await saveChatDraft({ silent: true });
    render();
    toast(field === 'monitorVideoUrl' ? '监控视频已上传' : '手机壁纸已替换');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function handlePhoneHomeAppIconUpload(input) {
  const appId = input.dataset.phoneHomeAppIcon;
  const file = input.files?.[0];
  if (!appId || !file) return;
  const draft = ensureChatDraft();
  if (!draft) return;
  try {
    const url = await uploadImageFile(file);
    const apps = normalizePhoneHomeApps(draft.meta.homeApps);
    const target = apps.find((app) => app.id === appId);
    if (target) target.iconUrl = url;
    draft.meta.homeApps = apps;
    await saveChatDraft({ silent: true });
    render();
    toast('主页面图标已替换');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function savePhoneRosterChange() {
  appState.chatSaveStatus = 'draft';
  const saveChip = document.querySelector('.chat-fast-head-actions .chip');
  if (saveChip) saveChip.textContent = '待保存';
  queueChatMetaSave();
}

function addPhoneWechatContact() {
  const draft = ensureChatDraft();
  if (!draft) return;
  const contacts = phoneEnsureWechatContacts(draft);
  const number = contacts.length + 1;
  const id = `contact-${Date.now().toString(36)}`;
  contacts.push({
    id,
    sourceName: `custom-${id}`,
    name: `新联系人${number}`,
    avatarUrl: ''
  });
  draft.meta.wechatContacts = contacts;
  savePhoneRosterChange();
  render();
  toast('已添加微信联系人');
}

function removePhoneWechatContact(id) {
  const draft = ensureChatDraft();
  if (!draft) return;
  const contacts = phoneEnsureWechatContacts(draft);
  const target = contacts.find((contact) => contact.id === id);
  draft.meta.wechatContacts = contacts.filter((contact) => contact.id !== id);
  if (target && appState.phoneThreadName === target.sourceName) {
    appState.phoneThreadName = '';
    if (appState.phoneScreen === 'chat') appState.phoneScreen = 'wechat';
  }
  savePhoneRosterChange();
  render();
  toast('联系人已删除');
}

function addPhoneGroupMember() {
  const draft = ensureChatDraft();
  if (!draft) return;
  const members = phoneEnsureGroupMembers(draft);
  const index = members.length + 1;
  const name = `成员${index}`;
  members.push({
    id: phoneStableContactId(`group-member-${Date.now()}`, index),
    sourceName: name,
    name,
    avatarUrl: ''
  });
  draft.meta.groupMembers = members;
  draft.meta.manualGroupCount = members.length;
  draft.meta.memberCount = members.length;
  appState.phoneChatCount = null;
  savePhoneRosterChange();
  render();
  toast('已添加群成员');
}

function removePhoneGroupMember(id = '') {
  const draft = ensureChatDraft();
  if (!draft) return;
  const members = phoneEnsureGroupMembers(draft);
  if (members.length <= 1) return toast('群聊至少保留一位成员', 'error');
  const targetId = id || members[members.length - 1]?.id;
  draft.meta.groupMembers = members.filter((member) => member.id !== targetId);
  draft.meta.manualGroupCount = draft.meta.groupMembers.length;
  draft.meta.memberCount = draft.meta.groupMembers.length;
  appState.phoneChatCount = null;
  savePhoneRosterChange();
  render();
  toast('群成员已删除');
}

function updateWechatContactName(input) {
  const draft = ensureChatDraft();
  if (!draft) return;
  const contacts = phoneEnsureWechatContacts(draft);
  const contact = contacts.find((item) => item.id === input.dataset.wechatContactName);
  if (!contact) return;
  contact.name = String(input.value || '').trim() || contact.name;
  savePhoneRosterChange();
  render();
}

async function handleWechatContactAvatarUpload(input) {
  const draft = ensureChatDraft();
  const file = input.files?.[0];
  if (!draft || !file) return;
  const contacts = phoneEnsureWechatContacts(draft);
  const contact = contacts.find((item) => item.id === input.dataset.wechatContactAvatar);
  if (!contact) return;
  try {
    const url = await uploadImageFile(file);
    contact.avatarUrl = url;
    if (contact.sourceName) draft.meta.avatars = { ...(draft.meta.avatars || {}), [contact.sourceName]: url };
    await saveChatDraft({ silent: true });
    render();
    toast('联系人头像已更新');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function updateGroupMemberName(input) {
  const draft = ensureChatDraft();
  if (!draft) return;
  const members = phoneEnsureGroupMembers(draft);
  const member = members.find((item) => item.id === input.dataset.groupMemberName);
  if (!member) return;
  const oldName = member.name;
  member.name = String(input.value || '').trim() || oldName;
  if (draft.meta.avatars?.[oldName]) {
    draft.meta.avatars = { ...(draft.meta.avatars || {}), [member.name]: draft.meta.avatars[oldName] };
  }
  savePhoneRosterChange();
  render();
}

async function handleGroupMemberAvatarUpload(input) {
  const draft = ensureChatDraft();
  const file = input.files?.[0];
  if (!draft || !file) return;
  const members = phoneEnsureGroupMembers(draft);
  const member = members.find((item) => item.id === input.dataset.groupMemberAvatar);
  if (!member) return;
  try {
    const url = await uploadImageFile(file);
    member.avatarUrl = url;
    draft.meta.avatars = { ...(draft.meta.avatars || {}), [member.name]: url, [member.sourceName || member.name]: url };
    await saveChatDraft({ silent: true });
    render();
    toast('群成员头像已更新');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function handlePhoneAvatarUpload(input) {
  const threadName = input.dataset.phoneAvatar;
  const file = input.files?.[0];
  if (!threadName || !file) return;
  const draft = ensureChatDraft();
  if (!draft) return;
  try {
    const url = await uploadImageFile(file);
    draft.meta.avatars = { ...(draft.meta.avatars || {}), [threadName]: url };
    await saveChatDraft({ silent: true });
    render();
    toast(`「${threadName}」头像已替换`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function handlePhoneChatImageReplace(input) {
  const messageId = input.dataset.phoneMessageImage;
  const file = input.files?.[0];
  if (!messageId || !file) return;
  const item = singleChatItem(messageId);
  if (!item) return;
  try {
    const url = await uploadImageFile(file);
    item.imageUrl = url;
    await saveChatDraft({ silent: true });
    render();
    toast('聊天发送图片已替换');
  } catch (error) {
    toast(error.message, 'error');
  }
}

const PHONE_CANVAS_WIDTH = 1080;
const PHONE_CANVAS_HEIGHT = 1920;
const PHONE_CANVAS_SCALE = 3;
const phoneCanvasImageCache = new Map();

async function loadPhoneCanvasImage(url) {
  if (!url) return null;
  if (phoneCanvasImageCache.has(url)) return phoneCanvasImageCache.get(url);
  const promise = new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
  phoneCanvasImageCache.set(url, promise);
  return promise;
}

function drawCanvasRoundRect(ctx, x, y, width, height, radius, fill, stroke = null) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

function drawCanvasText(ctx, text, x, y, options = {}) {
  ctx.save();
  ctx.fillStyle = options.color || '#ffffff';
  ctx.font = `${options.weight || 400} ${options.size || 12}px ${options.font || 'PingFang SC, Arial, sans-serif'}`;
  ctx.textAlign = options.align || 'left';
  ctx.textBaseline = options.baseline || 'top';
  ctx.fillText(String(text ?? ''), x, y);
  ctx.restore();
}

function drawCanvasLines(ctx, lines, x, y, lineHeight, options = {}) {
  ctx.save();
  ctx.fillStyle = options.color || '#ffffff';
  ctx.font = `${options.weight || 400} ${options.size || 12}px ${options.font || 'PingFang SC, Arial, sans-serif'}`;
  ctx.textAlign = options.align || 'left';
  ctx.textBaseline = 'top';
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  ctx.restore();
}

function wrapCanvasText(ctx, text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const paragraph of paragraphs) {
    if (!paragraph) { lines.push(''); continue; }
    let line = '';
    for (const char of paragraph) {
      const test = line + char;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
  }
  ctx.restore();
  return lines.length ? lines : [''];
}

function fitCanvasText(ctx, text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const value = String(text || '');
  if (ctx.measureText(value).width <= maxWidth) { ctx.restore(); return value; }
  let result = value;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) result = result.slice(0, -1);
  ctx.restore();
  return `${result}…`;
}

function drawCanvasImageCover(ctx, image, x, y, width, height, radius = 0) {
  if (!image) return false;
  ctx.save();
  if (radius) {
    drawCanvasRoundRect(ctx, x, y, width, height, radius, '#151b20');
    ctx.clip();
  }
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
  ctx.restore();
  return true;
}

function drawCanvasAvatar(ctx, name, image, x, y, size) {
  if (image) {
    drawCanvasRoundRect(ctx, x, y, size, size, 6, '#222b31');
    ctx.save();
    drawCanvasRoundRect(ctx, x, y, size, size, 6, null);
    ctx.clip();
    drawCanvasImageCover(ctx, image, x, y, size, size);
    ctx.restore();
    return;
  }
  drawCanvasRoundRect(ctx, x, y, size, size, 6, chatAvatarColor(name));
  drawCanvasText(ctx, String(name || '?').slice(0, 1), x + size / 2, y + size / 2 - 6, { size: Math.round(size * 0.4), weight: 700, align: 'center' });
}

function drawCanvasGroupAvatar(ctx, thread, draft, assets, x, y, size) {
  if (!thread || thread.type !== 'group') {
    drawCanvasAvatar(ctx, thread?.name || '聊天', assets.get(phoneThreadAvatar(thread, draft)), x, y, size);
    return;
  }
  const members = phoneThreadMemberList(thread, draft).slice(0, 4);
  drawCanvasRoundRect(ctx, x, y, size, size, 6, '#d9d9d9');
  const cell = size / 2;
  for (let index = 0; index < 4; index += 1) {
    const member = members[index];
    const cx = x + (index % 2) * cell;
    const cy = y + Math.floor(index / 2) * cell;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + 0.6, cy + 0.6, cell - 1.2, cell - 1.2);
    ctx.clip();
    if (member?.avatar && assets.get(member.avatar)) {
      drawCanvasImageCover(ctx, assets.get(member.avatar), cx + 0.6, cy + 0.6, cell - 1.2, cell - 1.2);
    } else {
      drawCanvasRoundRect(ctx, cx + 0.6, cy + 0.6, cell - 1.2, cell - 1.2, 0, member ? chatAvatarColor(member.name) : '#ededed');
      if (member) drawCanvasText(ctx, member.name.slice(0, 1), cx + cell / 2, cy + cell / 2 - 6, { size: Math.round(size * 0.18), weight: 700, align: 'center' });
    }
    ctx.restore();
  }
}

function drawCanvasStatusBar(ctx, clockText, dark = false) {
  drawCanvasText(ctx, clockText || '23:47', 16, 8, { size: 10, weight: 600, color: dark ? '#111' : '#fff' });
  drawCanvasText(ctx, '▮▮▮  100%', 344, 8, { size: 8, color: dark ? 'rgba(20,20,20,.78)' : 'rgba(255,255,255,.72)', align: 'right' });
}

async function preloadPhoneCanvasAssets(draft, threads) {
  const urls = new Set();
  if (draft.meta.lockWallpaperUrl) urls.add(draft.meta.lockWallpaperUrl);
  if (draft.meta.homeWallpaperUrl) urls.add(draft.meta.homeWallpaperUrl);
  if (draft.meta.chatWallpaperUrl) urls.add(draft.meta.chatWallpaperUrl);
  for (const app of normalizePhoneHomeApps(draft.meta.homeApps)) {
    if (app.iconUrl) urls.add(app.iconUrl);
  }
  for (const thread of threads) {
    const avatar = phoneThreadAvatar(thread, draft);
    if (avatar) urls.add(avatar);
  }
  for (const item of draft.messages) {
    if (item.imageUrl) urls.add(item.imageUrl);
    const speakerAvatar = item.side === 'out' ? phoneSpeakerAvatar(draft, draft.meta.operator || item.speaker) : phoneSpeakerAvatar(draft, item.speaker);
    if (speakerAvatar) urls.add(speakerAvatar);
  }
  const operatorAvatar = phoneSpeakerAvatar(draft, draft.meta.operator);
  if (operatorAvatar) urls.add(operatorAvatar);
  const pairs = await Promise.all([...urls].map(async (url) => [url, await loadPhoneCanvasImage(url)]));
  return new Map(pairs);
}

async function prepareMonitorVideo(url) {
  if (!url) return null;
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    const finish = (result) => { video.pause(); resolve(result); };
    video.addEventListener('loadeddata', () => finish(video), { once: true });
    video.addEventListener('error', () => finish(null), { once: true });
    setTimeout(() => { if (video.readyState >= 1) finish(video); else finish(null); }, 5000);
    video.src = url;
    video.load();
  });
}

function phoneMessageTiming(thread) {
  let cursor = 0.8;
  return (thread.messages || []).map((item) => {
    cursor += Math.max(0, Number(item.delay) || 0.35);
    const outgoingText = item.kind === 'chat-message' && item.side === 'out';
    const typingDuration = outgoingText ? Math.max(0.9, Math.min(4.2, String(item.text || '').length * 0.095)) : 0;
    const typeStart = cursor;
    const start = cursor + typingDuration;
    const result = { item, typeStart, typingDuration, start };
    cursor = start + Math.max(0.6, Number(item.duration) || 2.1);
    return result;
  });
}

function buildPhoneVideoSegments(draft, threads) {
  const segments = [];
  if (draft.meta.warningEnabled !== false) segments.push({ screen: 'warning', duration: 1.8 });
  segments.push({ screen: 'lock', duration: 2.2 });
  segments.push({ screen: 'home', duration: 2.2 });
  segments.push({ screen: 'wechat', duration: 2.4 });
  for (const thread of threads) {
    const timings = phoneMessageTiming(thread);
    const duration = Math.max(1.5, (timings[timings.length - 1]?.start || 0.8) + Number(timings[timings.length - 1]?.item?.duration || 0) + 0.6);
    segments.push({ screen: 'chat', thread, timings, duration });
  }
  if (!draft.meta.seriesFinale) {
    segments.push({ screen: 'home', duration: 1.0 });
    segments.push({ screen: 'monitor-app', duration: 1.5 });
    segments.push({ screen: 'monitor', duration: 2.8 });
  }
  return segments;
}

function drawCanvasLockScreen(ctx, draft, assets) {
  ctx.fillStyle = '#080b0f';
  ctx.fillRect(0, 0, 360, 640);
  const wallpaper = draft.meta.lockWallpaperUrl ? assets.get(draft.meta.lockWallpaperUrl) : null;
  if (wallpaper) drawCanvasImageCover(ctx, wallpaper, 0, 0, 360, 640);
  const gradient = ctx.createLinearGradient(0, 0, 0, 640);
  gradient.addColorStop(0, 'rgba(5,8,12,.18)');
  gradient.addColorStop(1, 'rgba(5,8,12,.74)');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 360, 640);
  drawCanvasText(ctx, '中国移动', 16, 8, { size: 9, weight: 600 });
  drawCanvasText(ctx, '▮▮▮  100%', 344, 8, { size: 8, color: 'rgba(255,255,255,.72)', align: 'right' });
  drawCanvasText(ctx, draft.meta.lockDate || '3月2日 星期一', 180, 120, { size: 11, color: 'rgba(255,255,255,.68)', align: 'center' });
  drawCanvasText(ctx, draft.meta.clock || '23:47', 180, 145, { size: 62, weight: 300, align: 'center', font: 'Georgia, serif' });
  drawCanvasText(ctx, '⌁', 180, 218, { size: 22, color: 'rgba(255,255,255,.58)', align: 'center' });
  drawCanvasRoundRect(ctx, 15, 440, 330, 105, 15, 'rgba(26,31,35,.88)', 'rgba(255,255,255,.12)');
  drawCanvasAvatar(ctx, '微信', null, 27, 456, 34);
  drawCanvasText(ctx, '微信', 70, 454, { size: 10, weight: 600 });
  drawCanvasText(ctx, '高三七班留校群', 70, 470, { size: 8, color: 'rgba(255,255,255,.48)' });
  drawCanvasText(ctx, '群里怎么多了一个人？', 70, 490, { size: 9, color: 'rgba(255,255,255,.76)' });
  drawCanvasText(ctx, '现在', 326, 456, { size: 7, color: 'rgba(255,255,255,.34)', align: 'right' });
  drawCanvasRoundRect(ctx, 127, 570, 106, 25, 13, 'rgba(255,255,255,.12)');
  drawCanvasText(ctx, '上滑解锁', 180, 577, { size: 8, color: 'rgba(255,255,255,.72)', align: 'center' });
}

function drawCanvasHomeApp(ctx, app, x, y, assets, showLabel = true) {
  const colors = {
    wechat: '#1fb85e', monitor: '#168da5', album: '#ef6ca5', camera: '#d7dde1',
    browser: '#2a9df0', clock: '#24282d', files: '#ffb743', settings: '#8b9499',
    music: '#f05d79', map: '#5b9fe0', weather: '#4b9be9', notes: '#f7dc78',
    phone: '#2fc565', messages: '#2fb5ee'
  };
  const glyphs = { chat: '◌', monitor: '▣', image: '▧', globe: '◎', clock: '◷', folder: '▤', grid: '⚙', spark: '✦', book: '▥', smartphone: '☎' };
  const size = showLabel ? 52 : 49;
  const radius = size * .27;
  const image = app.iconUrl ? assets.get(app.iconUrl) : null;
  if (image) {
    drawCanvasRoundRect(ctx, x, y, size, size, radius, '#ddd');
    ctx.save();
    drawCanvasRoundRect(ctx, x, y, size, size, radius, null);
    ctx.clip();
    drawCanvasImageCover(ctx, image, x, y, size, size);
    ctx.restore();
  } else {
    drawCanvasRoundRect(ctx, x, y, size, size, radius, colors[app.tone] || 'rgba(255,255,255,.16)', 'rgba(255,255,255,.14)');
    drawCanvasText(ctx, glyphs[app.glyph] || '•', x + size / 2, y + size / 2 - 9, { size: showLabel ? 22 : 20, align: 'center', weight: 600, color: app.tone === 'camera' ? '#4d5860' : '#ffffff' });
  }
  if (app.badge) {
    drawCanvasRoundRect(ctx, x + size - 10, y - 7, 20, 20, 10, '#f04444', '#f1f1f1');
    drawCanvasText(ctx, fitCanvasText(ctx, app.badge, 16, '600 9px PingFang SC, Arial'), x + size, y - 3, { size: 9, weight: 600, align: 'center' });
  }
  if (showLabel) drawCanvasText(ctx, fitCanvasText(ctx, app.label || '应用', 76, '600 8px PingFang SC, Arial'), x + size / 2, y + size + 8, { size: 8, weight: 600, align: 'center' });
}

function drawCanvasHomeScreen(ctx, draft, threads, assets) {
  ctx.fillStyle = '#080b0f'; ctx.fillRect(0, 0, 360, 640);
  const wallpaper = draft.meta.homeWallpaperUrl ? assets.get(draft.meta.homeWallpaperUrl) : null;
  if (wallpaper) drawCanvasImageCover(ctx, wallpaper, 0, 0, 360, 640);
  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, 'rgba(5,8,12,.20)'); grad.addColorStop(.48, 'rgba(5,8,12,.08)'); grad.addColorStop(1, 'rgba(5,8,12,.52)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 360, 640);
  drawCanvasStatusBar(ctx, draft.meta.clock);
  drawCanvasText(ctx, draft.meta.homeDateText || '2月27日', 18, 49, { size: 11, weight: 600, color: 'rgba(255,255,255,.94)' });
  drawCanvasText(ctx, draft.meta.clock || '20:08', 17, 68, { size: 47, weight: 300, color: '#ffffff' });
  const countdownLabel = draft.meta.homeCountdownLabel || '距离高考还有';
  const countdownDays = String(draft.meta.homeCountdownDays ?? 132);
  const countdownUnit = draft.meta.homeCountdownUnit || '天';
  ctx.save();
  ctx.font = '600 12px PingFang SC, Arial';
  const countdownLabelWidth = ctx.measureText(countdownLabel).width;
  ctx.font = '700 13px PingFang SC, Arial';
  const countdownDaysWidth = ctx.measureText(countdownDays).width;
  ctx.restore();
  drawCanvasText(ctx, countdownLabel, 19, 128, { size: 12, weight: 600, color: 'rgba(255,255,255,.94)' });
  const countdownX = 19 + countdownLabelWidth + 7;
  drawCanvasText(ctx, countdownDays, countdownX, 128, { size: 13, weight: 700 });
  drawCanvasText(ctx, countdownUnit, countdownX + countdownDaysWidth + 6, 128, { size: 12, weight: 600 });
  drawCanvasRoundRect(ctx, 18, 158, 324, 31, 16, 'rgba(30,35,40,.38)', 'rgba(255,255,255,.05)');
  drawCanvasText(ctx, '⌕', 32, 164, { size: 14, color: 'rgba(255,255,255,.76)' });
  drawCanvasText(ctx, '搜索', 53, 166, { size: 10, color: 'rgba(255,255,255,.76)' });
  const apps = normalizePhoneHomeApps(draft.meta.homeApps);
  const gridApps = apps.filter((app) => !app.dock);
  gridApps.slice(0, 12).forEach((app, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = 18 + col * 84;
    const y = 205 + row * 85;
    drawCanvasHomeApp(ctx, app, x, y, assets, true);
  });
  drawCanvasRoundRect(ctx, 14, 548, 332, 72, 24, 'rgba(20,25,30,.52)', 'rgba(255,255,255,.12)');
  apps.filter((app) => app.dock).slice(0, 4).forEach((app, index) => {
    drawCanvasHomeApp(ctx, app, 31 + index * 79, 559, assets, false);
  });
  drawCanvasRoundRect(ctx, 130, 632, 100, 4, 2, 'rgba(255,255,255,.62)');
}

function drawCanvasWechatList(ctx, draft, threads, assets) {
  ctx.fillStyle = '#ededed'; ctx.fillRect(0, 0, 360, 640);
  drawCanvasStatusBar(ctx, draft.meta.clock, true);
  drawCanvasText(ctx, '‹', 15, 31, { size: 27, color: '#111' });
  drawCanvasText(ctx, '微信', 180, 37, { size: 16, weight: 600, color: '#111', align: 'center' });
  drawCanvasRoundRect(ctx, 326, 33, 20, 20, 10, null, '#333');
  drawCanvasText(ctx, '＋', 336, 34, { size: 16, color: '#222', align: 'center' });
  drawCanvasRoundRect(ctx, 12, 68, 336, 30, 7, '#ffffff');
  drawCanvasText(ctx, '⌕  搜索', 24, 77, { size: 9, color: '#8f8f8f' });
  threads.slice(0, 7).forEach((thread, index) => {
    const y = 105 + index * 70;
    drawCanvasGroupAvatar(ctx, thread, draft, assets, 13, y, 48);
    const displayName = phoneThreadDisplayLabel(thread, draft, null, true);
    drawCanvasText(ctx, fitCanvasText(ctx, displayName, 218, '600 11px PingFang SC, Arial'), 72, y + 2, { size: 11, weight: 600, color: '#111' });
    drawCanvasText(ctx, fitCanvasText(ctx, phoneLastMessage(thread), 240, '9px PingFang SC, Arial'), 72, y + 22, { size: 9, color: '#999' });
    const last = [...thread.messages].reverse().find((item) => item.kind !== 'chat-system');
    drawCanvasText(ctx, last?.time || '', 346, y + 2, { size: 8, color: '#b1b1b1', align: 'right' });
    ctx.strokeStyle = '#e5e5e5'; ctx.beginPath(); ctx.moveTo(72, y + 66); ctx.lineTo(350, y + 66); ctx.stroke();
  });
  ctx.fillStyle = '#f7f7f7'; ctx.fillRect(0, 600, 360, 40);
  ['微信', '通讯录', '发现', '我'].forEach((label, index) => {
    drawCanvasText(ctx, label, 45 + index * 90, 614, { size: 8, color: index === 0 ? '#07c160' : '#8a8a8a', align: 'center' });
  });
  drawCanvasRoundRect(ctx, 130, 632, 100, 4, 2, 'rgba(0,0,0,.34)');
}

function measureChatCanvasItem(ctx, item) {
  if (item.kind === 'chat-system') return 26;
  if (item.kind === 'chat-image') return 154;
  const font = '11px PingFang SC, Arial, sans-serif';
  const lines = wrapCanvasText(ctx, item.text || '', 208, font);
  return Math.min(154, lines.length * 15 + 24 + (item.side === 'out' ? 0 : 10));
}

function drawChatCanvasItem(ctx, item, y, localTime, timing, assets, draft, thread) {
  const age = Math.max(0, localTime - timing.start);
  const alpha = age < 0.28 ? Math.max(0.05, age / 0.28) : 1;
  const offset = age < 0.28 ? (1 - age / 0.28) * 10 : 0;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (item.kind === 'chat-system') {
    drawCanvasRoundRect(ctx, 101, y + 4, 158, 18, 4, 'rgba(0,0,0,.24)');
    drawCanvasText(ctx, fitCanvasText(ctx, item.text || '', 144, '8px PingFang SC, Arial'), 180, y + 8, { size: 8, color: 'rgba(255,255,255,.76)', align: 'center' });
    ctx.restore();
    return;
  }
  const out = item.side === 'out';
  const singleThread = thread?.type === 'private' || thread?.previewOnly;
  const displaySpeaker = out ? (draft.meta.operator || item.speaker) : (singleThread ? thread.name : item.speaker);
  const avatarX = out ? 322 : 9;
  const avatarUrl = out ? phoneSpeakerAvatar(draft, draft.meta.operator || item.speaker) : singleThread ? phoneThreadAvatar(thread, draft) : phoneSpeakerAvatar(draft, item.speaker);
  drawCanvasAvatar(ctx, displaySpeaker, avatarUrl ? assets.get(avatarUrl) : null, avatarX, y + offset + 11, 28);
  const maxWidth = 224;
  const font = '11px PingFang SC, Arial, sans-serif';
  if (item.kind === 'chat-image') {
    const bubbleX = out ? 108 : 43;
    const bubbleY = y + offset + 10;
    drawCanvasRoundRect(ctx, bubbleX, bubbleY, 202, 136, 9, '#ffffff');
    const image = assets.get(item.imageUrl);
    if (image) {
      ctx.save();
      drawCanvasRoundRect(ctx, bubbleX + 4, bubbleY + 4, 194, 94, 6, '#eeeeee');
      ctx.clip();
      drawCanvasImageCover(ctx, image, bubbleX + 4, bubbleY + 4, 194, 94, 6);
      ctx.restore();
    } else {
      drawCanvasRoundRect(ctx, bubbleX + 4, bubbleY + 4, 194, 94, 6, '#eeeeee');
      drawCanvasText(ctx, '聊天图片', bubbleX + 101, bubbleY + 46, { size: 9, color: '#999', align: 'center' });
    }
    drawCanvasLines(ctx, wrapCanvasText(ctx, item.text || '', 188, '9px PingFang SC, Arial').slice(0, 2), bubbleX + 8, bubbleY + 105, 12, { size: 9, color: '#333' });
  } else {
    const lines = wrapCanvasText(ctx, item.text || '', 204, font);
    const maxLine = Math.min(210, Math.max(...lines.map((line) => ctx.measureText(line).width || 0)));
    const bubbleWidth = Math.max(54, Math.min(maxWidth, maxLine + 20));
    const bubbleHeight = Math.min(134, lines.length * 15 + 18);
    const bubbleX = out ? 314 - bubbleWidth : 43;
    const bubbleY = y + offset + 11;
    if (!out && thread?.type === 'group') drawCanvasText(ctx, fitCanvasText(ctx, displaySpeaker || '', 96, '8px PingFang SC, Arial'), 44, y + offset, { size: 8, color: 'rgba(225,225,225,.74)' });
    const bubbleColor = out ? '#95ec69' : '#ffffff';
    drawCanvasRoundRect(ctx, bubbleX, bubbleY, bubbleWidth, bubbleHeight, out ? 10 : 9, bubbleColor);
    drawCanvasLines(ctx, lines.slice(0, 8), bubbleX + 10, bubbleY + 8, 15, { size: 11, color: '#111' });
  }
  ctx.restore();
}

function drawCanvasKeyboard(ctx, typedText) {
  ctx.fillStyle = '#20242a';
  ctx.fillRect(0, 415, 360, 225);
  ctx.fillStyle = '#111419';
  drawCanvasRoundRect(ctx, 7, 422, 346, 31, 7, '#111419');
  drawCanvasText(ctx, fitCanvasText(ctx, typedText || '', 250, '9px PingFang SC, Arial'), 16, 432, { size: 9, color: '#f1f1f1' });
  drawCanvasRoundRect(ctx, 300, 426, 43, 22, 5, '#4dab68');
  drawCanvasText(ctx, '发送', 321.5, 432, { size: 8, color: '#ffffff', align: 'center' });
  const row1 = ['Q','W','E','R','T','Y','U','I','O','P'];
  const row2 = ['A','S','D','F','G','H','J','K','L'];
  const row3 = ['⇧','Z','X','C','V','B','N','M','⌫'];
  row1.forEach((key, index) => {
    const x = 7 + index * 34.5;
    drawCanvasRoundRect(ctx, x, 461, 30, 28, 4, '#464c55');
    drawCanvasText(ctx, key, x + 15, 469, { size: 8, align: 'center' });
  });
  row2.forEach((key, index) => {
    const x = 24 + index * 34.5;
    drawCanvasRoundRect(ctx, x, 493, 30, 28, 4, '#464c55');
    drawCanvasText(ctx, key, x + 15, 501, { size: 8, align: 'center' });
  });
  row3.forEach((key, index) => {
    const width = index === 0 || index === 8 ? 41 : 28;
    const x = index === 0 ? 7 : index === 8 ? 311 : 50 + (index - 1) * 29.4;
    drawCanvasRoundRect(ctx, x, 525, width, 28, 4, index === 0 || index === 8 ? '#353a42' : '#464c55');
    drawCanvasText(ctx, key, x + width / 2, 533, { size: key.length > 1 ? 7 : 8, align: 'center' });
  });
  drawCanvasRoundRect(ctx, 7, 557, 60, 28, 4, '#353a42');
  drawCanvasText(ctx, '123', 37, 565, { size: 7, align: 'center' });
  drawCanvasRoundRect(ctx, 72, 557, 60, 28, 4, '#353a42');
  drawCanvasText(ctx, '中 / 英', 102, 565, { size: 7, align: 'center' });
  drawCanvasRoundRect(ctx, 137, 557, 158, 28, 4, '#dfe3e8');
  drawCanvasText(ctx, '空格', 216, 565, { size: 7, color: '#1d2127', align: 'center' });
  drawCanvasRoundRect(ctx, 300, 557, 53, 28, 4, '#353a42');
  drawCanvasText(ctx, '换行', 326.5, 565, { size: 7, align: 'center' });
  drawCanvasRoundRect(ctx, 130, 625, 100, 4, 2, 'rgba(255,255,255,.55)');
}

function drawCanvasChatHeader(ctx, segment, draft, assets, localTime = Infinity) {
  ctx.fillStyle = '#ededed';
  ctx.fillRect(0, 28, 360, 48);
  ctx.strokeStyle = '#d6d6d6'; ctx.beginPath(); ctx.moveTo(0, 76); ctx.lineTo(360, 76); ctx.stroke();
  drawCanvasText(ctx, '‹', 12, 34, { size: 27, color: '#111' });
  drawCanvasGroupAvatar(ctx, segment.thread, draft, assets, 42, 35, 30);
  const groupCount = segment.thread.type === 'group'
    ? phoneGroupCountAtTimings(segment.thread, draft, segment.timings, localTime)
    : 1;
  const headerName = phoneThreadDisplayLabel(segment.thread, draft, groupCount, false);
  drawCanvasText(ctx, fitCanvasText(ctx, headerName, 226, '600 11px PingFang SC, Arial'), 80, 39, { size: 11, weight: 600, color: '#111' });
  drawCanvasText(ctx, segment.thread.type === 'group' ? `群聊 · ${groupCount}人` : segment.thread.previewOnly ? '群聊片段' : '私聊', 80, 57, { size: 8, color: '#888' });
  ctx.fillStyle = '#222';
  [338, 345, 352].forEach((x) => { ctx.beginPath(); ctx.arc(x, 45, 1.3, 0, Math.PI * 2); ctx.fill(); });
}

function drawCanvasMessageBanner(ctx, segment, draft, localTime, assets) {
  const incoming = [...segment.timings].reverse().find((timing) => {
    if (timing.item.side === 'out' || timing.item.kind === 'chat-system') return false;
    return localTime >= timing.start && localTime < timing.start + 1.9;
  });
  if (!incoming) return;
  const age = Math.max(0, localTime - incoming.start);
  const reveal = Math.min(1, age / 0.18);
  const y = 82 - (1 - reveal) * 10;
  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.shadowColor = 'rgba(0,0,0,.24)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  drawCanvasRoundRect(ctx, 10, y, 340, 60, 14, 'rgba(249,249,249,.97)', 'rgba(255,255,255,.8)');
  ctx.shadowColor = 'transparent';
  drawCanvasGroupAvatar(ctx, segment.thread, draft, assets, 20, y + 12, 36);
  const sender = incoming.item.side === 'out' ? '' : (segment.thread.type === 'group' ? incoming.item.speaker : '');
  drawCanvasText(ctx, fitCanvasText(ctx, segment.thread.name || '微信', 270, '600 9px PingFang SC, Arial'), 66, y + 9, { size: 9, weight: 600, color: '#111' });
  if (sender) drawCanvasText(ctx, fitCanvasText(ctx, sender, 270, '7px PingFang SC, Arial'), 66, y + 23, { size: 7, color: '#777' });
  drawCanvasText(ctx, fitCanvasText(ctx, incoming.item.text || '你收到一条新消息', 274, '9px PingFang SC, Arial'), 66, y + (sender ? 37 : 28), { size: 9, color: '#222' });
  ctx.restore();
}

function drawCanvasChatScreen(ctx, segment, draft, localTime, assets) {
  ctx.fillStyle = '#ededed'; ctx.fillRect(0, 0, 360, 640);
  drawCanvasStatusBar(ctx, draft.meta.clock, true);
  const chatWallpaper = draft.meta.chatWallpaperUrl ? assets.get(draft.meta.chatWallpaperUrl) : null;
  if (chatWallpaper) drawCanvasImageCover(ctx, chatWallpaper, 0, 76, 360, 528);
  ctx.fillStyle = 'rgba(4,8,11,.24)'; ctx.fillRect(0, 76, 360, 528);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 76, 360, 515); ctx.clip();
  const visible = segment.timings.filter((timing) => localTime >= timing.start).slice(-20);
  const measured = visible.map((timing) => ({ timing, height: measureChatCanvasItem(ctx, timing.item) }));
  const gap = 7;
  const totalHeight = measured.reduce((sum, item) => sum + item.height + gap, 0);
  const availableHeight = 504;
  const scrollOffset = Math.max(0, totalHeight - availableHeight);
  let cursorY = 82 - scrollOffset;
  for (const layout of measured) {
    drawChatCanvasItem(ctx, layout.timing.item, cursorY, localTime, layout.timing, assets, draft, segment.thread);
    cursorY += layout.height + gap;
  }
  ctx.restore();
  ctx.fillStyle = '#f5f5f5'; ctx.fillRect(0, 604, 360, 36);
  drawCanvasRoundRect(ctx, 8, 611, 30, 23, 11, null, '#c9c9c9');
  drawCanvasText(ctx, '◉', 23, 613, { size: 12, color: '#222', align: 'center' });
  drawCanvasRoundRect(ctx, 45, 611, 252, 23, 5, '#ffffff');
  drawCanvasText(ctx, '输入消息…', 56, 617, { size: 8, color: '#a7a7a7' });
  drawCanvasText(ctx, '☺', 312, 611, { size: 15, color: '#222', align: 'center' });
  drawCanvasText(ctx, '＋', 342, 610, { size: 18, color: '#222', align: 'center' });
  const typing = segment.timings.find((timing) => timing.typingDuration > 0 && localTime >= timing.typeStart && localTime < timing.start);
  if (typing) {
    const progress = Math.min(1, Math.max(0, (localTime - typing.typeStart) / typing.typingDuration));
    const text = String(typing.item.text || '');
    const typed = text.slice(0, Math.max(0, Math.round(text.length * progress)));
    drawCanvasKeyboard(ctx, typed);
  }
  drawCanvasChatHeader(ctx, segment, draft, assets, localTime);
}

function drawCanvasMonitorApp(ctx, draft) {
  ctx.fillStyle = '#0d1115'; ctx.fillRect(0, 0, 360, 640);
  drawCanvasStatusBar(ctx, draft.meta.clock);
  ctx.fillStyle = '#151b21'; ctx.fillRect(0, 28, 360, 48);
  drawCanvasText(ctx, '‹', 12, 35, { size: 27, color: '#eeeeee' });
  drawCanvasText(ctx, '监控', 180, 43, { size: 12, weight: 600, align: 'center' });
  drawCanvasText(ctx, '•••', 344, 43, { size: 10, color: 'rgba(255,255,255,.48)', align: 'right' });
  drawCanvasText(ctx, '设备', 16, 97, { size: 15, weight: 600 });
  drawCanvasText(ctx, '本地监控', 16, 116, { size: 8, color: 'rgba(255,255,255,.35)' });
  drawCanvasRoundRect(ctx, 14, 146, 332, 112, 13, '#152028');
  drawCanvasRoundRect(ctx, 26, 158, 88, 70, 9, draft.meta.monitorVideoUrl ? '#193b48' : '#222b31');
  drawCanvasText(ctx, '▣', 70, 180, { size: 28, color: 'rgba(255,255,255,.55)', align: 'center' });
  drawCanvasText(ctx, draft.meta.monitorTitle || '校园监控', 130, 165, { size: 11, weight: 600 });
  drawCanvasText(ctx, 'DORM HALL · CAM 03', 130, 185, { size: 7, color: 'rgba(255,255,255,.38)' });
  drawCanvasText(ctx, draft.meta.monitorVideoUrl ? '● 在线' : '○ 未上传视频', 130, 207, { size: 7, color: draft.meta.monitorVideoUrl ? '#54c586' : '#e5aa62' });
  ['教学楼 · CAM 01', '食堂 · CAM 02', '操场 · CAM 04'].forEach((label, index) => {
    const x = 14 + (index % 2) * 168;
    const y = 274 + Math.floor(index / 2) * 116;
    drawCanvasRoundRect(ctx, x, y, 160, 104, 13, '#171c22');
    drawCanvasText(ctx, '▣', x + 36, y + 25, { size: 25, color: 'rgba(255,255,255,.28)' });
    drawCanvasText(ctx, label, x + 16, y + 64, { size: 8, color: 'rgba(255,255,255,.55)' });
    drawCanvasText(ctx, '○ 离线', x + 16, y + 82, { size: 7, color: 'rgba(255,255,255,.28)' });
  });
  ['设备', '回放', '消息', '我的'].forEach((label, index) => {
    drawCanvasText(ctx, label, 45 + index * 90, 616, { size: 7, color: index === 0 ? '#64c98a' : 'rgba(255,255,255,.34)', align: 'center' });
  });
}

function drawCanvasMonitorScreen(ctx, draft, monitorVideo, assets) {
  ctx.fillStyle = '#050708'; ctx.fillRect(0, 0, 360, 640);
  drawCanvasStatusBar(ctx, draft.meta.clock);
  ctx.fillStyle = '#0d1318'; ctx.fillRect(0, 28, 360, 48);
  drawCanvasText(ctx, '‹', 12, 34, { size: 27, color: '#eeeeee' });
  drawCanvasText(ctx, draft.meta.monitorTitle || '校园监控', 42, 42, { size: 11, weight: 600 });
  drawCanvasText(ctx, 'DORM HALL · CAM 03', 42, 57, { size: 7, color: 'rgba(255,255,255,.34)' });
  drawCanvasText(ctx, '● LIVE', 344, 43, { size: 7, color: '#f06b73', align: 'right' });
  if (monitorVideo && monitorVideo.readyState >= 2) {
    drawCanvasImageCover(ctx, monitorVideo, 0, 76, 360, 564);
  } else {
    ctx.fillStyle = '#0a0f13'; ctx.fillRect(0, 76, 360, 564);
    drawCanvasText(ctx, '▣', 180, 300, { size: 46, color: 'rgba(255,255,255,.3)', align: 'center' });
    drawCanvasText(ctx, '等待上传监控视频', 180, 360, { size: 11, color: 'rgba(255,255,255,.55)', align: 'center' });
    drawCanvasText(ctx, '在右侧“手机素材”中选择视频', 180, 382, { size: 8, color: 'rgba(255,255,255,.3)', align: 'center' });
  }
  drawCanvasText(ctx, '● REC', 15, 90, { size: 7, color: '#f06b73' });
  drawCanvasText(ctx, draft.meta.clock || '23:47', 180, 90, { size: 7, color: 'rgba(255,255,255,.45)', align: 'center' });
  drawCanvasText(ctx, 'CAM 03', 345, 90, { size: 7, color: 'rgba(255,255,255,.45)', align: 'right' });
}

function drawCanvasWarning(ctx) {
  ctx.fillStyle = '#080909'; ctx.fillRect(0, 0, 360, 640);
  drawCanvasText(ctx, '△', 180, 180, { size: 54, color: '#ff6673', align: 'center' });
  drawCanvasText(ctx, '观看须知', 180, 255, { size: 13, color: '#ff6673', align: 'center' });
  drawCanvasText(ctx, '本剧含惊吓画面', 180, 288, { size: 20, color: '#ff6673', align: 'center', weight: 700 });
  drawCanvasText(ctx, '请谨慎观看', 180, 320, { size: 12, color: '#ffffff', align: 'center' });
  drawCanvasText(ctx, '剧情及画面均为虚构', 180, 390, { size: 9, color: 'rgba(255,255,255,.72)', align: 'center' });
  drawCanvasText(ctx, '与现实人物、地点和事件无对应关系', 180, 408, { size: 9, color: 'rgba(255,255,255,.72)', align: 'center' });
}

function drawCanvasSegment(ctx, segment, draft, threads, localTime, assets, monitorVideo) {
  if (segment.screen === 'warning') return drawCanvasWarning(ctx);
  if (segment.screen === 'lock') return drawCanvasLockScreen(ctx, draft, assets);
  if (segment.screen === 'home') return drawCanvasHomeScreen(ctx, draft, threads, assets);
  if (segment.screen === 'wechat') return drawCanvasWechatList(ctx, draft, threads, assets);
  if (segment.screen === 'monitor-app') return drawCanvasMonitorApp(ctx, draft);
  if (segment.screen === 'monitor') return drawCanvasMonitorScreen(ctx, draft, monitorVideo, assets);
  return drawCanvasChatScreen(ctx, segment, draft, localTime, assets);
}

function pickPhoneVideoMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

const PHONE_EXPORT_FPS = 30;

function audioBufferToWavBlob(buffer) {
  const channels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const dataSize = length * channels * bytesPerSample;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);
  const writeString = (offset, text) => {
    for (let index = 0; index < text.length; index += 1) view.setUint8(offset + index, text.charCodeAt(index));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * bytesPerSample, true);
  view.setUint16(32, channels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);
  const channelData = Array.from({ length: channels }, (_, index) => buffer.getChannelData(index));
  let offset = 44;
  for (let sample = 0; sample < length; sample += 1) {
    for (let channel = 0; channel < channels; channel += 1) {
      const value = Math.max(-1, Math.min(1, channelData[channel][sample] || 0));
      view.setInt16(offset, value < 0 ? value * 0x8000 : value * 0x7fff, true);
      offset += bytesPerSample;
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

async function renderPhoneExportAudio(segments, totalDuration) {
  const sampleRate = 44100;
  const frameCount = Math.max(1, Math.ceil(totalDuration * sampleRate));
  const audioContext = new OfflineAudioContext(2, frameCount, sampleRate);
  const toneBuffer = await loadPhoneMessageToneBuffer(audioContext);
  if (toneBuffer) {
    let segmentStart = 0;
    for (const segment of segments) {
      if (segment.screen === 'chat') {
        for (const timing of segment.timings || []) {
          if (timing.item.kind === 'chat-system') continue;
          const when = segmentStart + timing.start;
          if (when < 0 || when >= totalDuration) continue;
          const source = audioContext.createBufferSource();
          const gain = audioContext.createGain();
          source.buffer = toneBuffer;
          gain.gain.value = timing.item.side === 'out' ? 0.32 : 0.44;
          source.connect(gain).connect(audioContext.destination);
          source.start(when);
        }
      }
      segmentStart += segment.duration;
    }
  }
  const rendered = await audioContext.startRendering();
  return audioBufferToWavBlob(rendered);
}

async function uploadChatExportForRepair(videoBlob, audioBlob, duration, filename) {
  const uploadResponse = await fetch('/api/chat-export/upload', {
    method: 'POST',
    headers: {
      'Content-Type': videoBlob.type || 'video/mp4',
      'x-duration': String(duration),
      'x-filename': encodeURIComponent(filename)
    },
    body: videoBlob
  });
  const upload = await uploadResponse.json().catch(() => ({}));
  if (!uploadResponse.ok) throw new Error(upload.error || '上传导出视频失败');
  const finalizeResponse = await fetch(`/api/chat-export/finalize?jobId=${encodeURIComponent(upload.jobId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'audio/wav' },
    body: audioBlob
  });
  const finalized = await finalizeResponse.json().catch(() => ({}));
  if (!finalizeResponse.ok) throw new Error(finalized.error || '视频时间轴校正失败');
  return finalized;
}

async function exportPhoneVideo(options = {}) {
  if (appState.phoneRecording) return toast('视频正在导出，请稍候', 'error');
  const draft = ensureChatDraft();
  const episode = currentEpisode();
  if (!draft || !episode) return;
  const displayThreads = buildPhoneThreads(draft, true);
  const threads = displayThreads.filter((thread) => !thread.previewOnly);
  if (!threads.length) return toast('当前剧集没有可导出的聊天内容', 'error');
  const mimeType = pickPhoneVideoMime();
  if (!mimeType) return toast('当前浏览器不支持 9:16 视频录制，请使用 Chrome', 'error');
  const exportButton = document.querySelector('[data-action="phone-export-video"]');
  setBusy(exportButton, true, '准备导出…');
  appState.phoneRecording = true;
  try {
    const assets = await preloadPhoneCanvasAssets(draft, displayThreads);
    const monitorVideo = await prepareMonitorVideo(draft.meta.monitorVideoUrl);
    const segments = buildPhoneVideoSegments(draft, threads);
    let totalDuration = segments.reduce((sum, segment) => sum + segment.duration, 0);
    if (Number(options.testDuration) > 0) totalDuration = Math.min(totalDuration, Number(options.testDuration));
    if (exportButton) exportButton.textContent = '生成音轨…';
    const audioBlob = await renderPhoneExportAudio(segments, totalDuration);
    const canvas = document.createElement('canvas');
    canvas.width = PHONE_CANVAS_WIDTH;
    canvas.height = PHONE_CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d');
    const videoStream = canvas.captureStream(PHONE_EXPORT_FPS);
    const recorder = new MediaRecorder(videoStream, { mimeType, videoBitsPerSecond: 4_500_000 });
    const chunks = [];
    recorder.ondataavailable = (event) => { if (event.data?.size) chunks.push(event.data); };
    const finished = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = (event) => reject(event.error || new Error('视频录制失败'));
    });
    recorder.start(1000);
    let lastCurrent = null;
    const totalFrames = Math.max(1, Math.ceil(totalDuration * PHONE_EXPORT_FPS));
    const drawFrameAt = (elapsed) => {
      let cursor = 0;
      let current = segments[segments.length - 1];
      let localTime = 0;
      for (const segment of segments) {
        if (elapsed < cursor + segment.duration) {
          current = segment;
          localTime = elapsed - cursor;
          break;
        }
        cursor += segment.duration;
      }
      const previous = lastCurrent;
      lastCurrent = current;
      if (current.screen === 'monitor' && monitorVideo) {
        const videoDuration = Number(monitorVideo.duration) || 0;
        if (videoDuration > 0) monitorVideo.currentTime = Math.min(Math.max(0, localTime), Math.max(0, videoDuration - 0.05));
      }
      ctx.setTransform(PHONE_CANVAS_SCALE, 0, 0, PHONE_CANVAS_SCALE, 0, 0);
      ctx.fillStyle = '#050709';
      ctx.fillRect(0, 0, 360, 640);
      ctx.save();
      const transitionProgress = Math.min(1, Math.max(0, localTime / 0.36));
      const eased = 1 - Math.pow(1 - transitionProgress, 3);
      const previousScreen = previous?.screen;
      if (previousScreen && transitionProgress < 1) {
        if (current.screen === 'home' && previousScreen === 'lock') {
          ctx.globalAlpha = eased;
          ctx.translate(0, 110 * (1 - eased));
        } else if ((current.screen === 'wechat' || current.screen === 'monitor') && previousScreen === 'home') {
          ctx.globalAlpha = 0.2 + eased * 0.8;
          ctx.translate(180, 448);
          ctx.scale(0.8 + eased * 0.2, 0.8 + eased * 0.2);
          ctx.translate(-180, -448);
        } else if (current.screen === 'home' && (previousScreen === 'wechat' || previousScreen === 'monitor' || previousScreen === 'monitor-app' || previousScreen === 'chat')) {
          ctx.globalAlpha = 0.2 + eased * 0.8;
          ctx.translate(180, 448);
          ctx.scale(0.82 + eased * 0.18, 0.82 + eased * 0.18);
          ctx.translate(-180, -448);
        } else if (current.screen === 'monitor-app' && previousScreen === 'home') {
          ctx.globalAlpha = 0.2 + eased * 0.8;
          ctx.translate(180, 448);
          ctx.scale(0.8 + eased * 0.2, 0.8 + eased * 0.2);
          ctx.translate(-180, -448);
        } else if (current.screen === 'chat' && previousScreen === 'wechat') {
          ctx.globalAlpha = 0.35 + eased * 0.65;
          ctx.translate(64 * (1 - eased), 0);
        } else if (current.screen === 'monitor' && previousScreen === 'monitor-app') {
          ctx.globalAlpha = 0.35 + eased * 0.65;
          ctx.translate(64 * (1 - eased), 0);
        } else if (current.screen === 'monitor-app' && previousScreen === 'monitor') {
          ctx.globalAlpha = 0.35 + eased * 0.65;
          ctx.translate(-54 * (1 - eased), 0);
        } else {
          ctx.globalAlpha = eased;
        }
      }
      drawCanvasSegment(ctx, current, draft, displayThreads, localTime, assets, monitorVideo);
      ctx.restore();
    };
    await new Promise((resolve) => {
      const startedAt = performance.now();
      let frameIndex = 0;
      const step = () => {
        const elapsed = Math.min(totalDuration, frameIndex / PHONE_EXPORT_FPS);
        drawFrameAt(elapsed);
        if (exportButton) exportButton.textContent = `录制中 ${Math.round(Math.min(1, frameIndex / totalFrames) * 100)}%`;
        frameIndex += 1;
        if (frameIndex >= totalFrames) {
          setTimeout(resolve, Math.ceil(1000 / PHONE_EXPORT_FPS) * 2);
          return;
        }
        const targetAt = startedAt + (frameIndex / PHONE_EXPORT_FPS) * 1000;
        setTimeout(step, Math.max(0, targetAt - performance.now()));
      };
      step();
    });
    if (monitorVideo) monitorVideo.pause();
    recorder.stop();
    await finished;
    videoStream.getTracks().forEach((track) => track.stop());
    const videoBlob = new Blob(chunks, { type: mimeType });
    if (exportButton) exportButton.textContent = '校正时间轴…';
    const filename = `第${formatNumber(episode.number)}集-${episode.title}-手机9x16-修复版`;
    const fixed = await uploadChatExportForRepair(videoBlob, audioBlob, totalDuration, filename);
    const fileResponse = await fetch(fixed.url, { cache: 'no-store' });
    if (!fileResponse.ok) throw new Error('下载校正后的视频失败');
    const fixedBlob = await fileResponse.blob();
    const url = URL.createObjectURL(fixedBlob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${filename}.mp4`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast(`手机 9:16 视频已导出并校正时长（${chatDurationText(totalDuration)}）`);
  } catch (error) {
    toast(error.message || '视频导出失败', 'error');
  } finally {
    appState.phoneRecording = false;
    setBusy(exportButton, false);
  }
}

function chatPayload() {
  const draft = ensureChatDraft();
  if (!draft) return null;
  const meta = {
    ...draft.meta,
    kind: 'chat-meta',
    groupName: String(draft.meta.groupName || '').trim(),
    clock: String(draft.meta.clock || '').trim(),
    operator: String(draft.meta.operator || '').trim(),
    warningTitle: String(draft.meta.warningTitle || '').trim(),
    warningBody: String(draft.meta.warningBody || '').trim(),
    memberCount: Math.max(1, Number(draft.meta.memberCount) || 1),
    warningEnabled: draft.meta.warningEnabled !== false,
    seriesFinale: draft.meta.seriesFinale === true,
    lockDate: String(draft.meta.lockDate || '').trim(),
    lockWallpaperUrl: String(draft.meta.lockWallpaperUrl || '').trim(),
    homeWallpaperUrl: String(draft.meta.homeWallpaperUrl || '').trim(),
    chatWallpaperUrl: String(draft.meta.chatWallpaperUrl || '').trim(),
    homeDateText: String(draft.meta.homeDateText || '').trim(),
    homeCountdownLabel: String(draft.meta.homeCountdownLabel || '').trim(),
    homeCountdownDays: Math.max(0, Number(draft.meta.homeCountdownDays) || 0),
    homeCountdownUnit: String(draft.meta.homeCountdownUnit || '').trim(),
    homeApps: normalizePhoneHomeApps(draft.meta.homeApps),
    wechatContacts: phoneEnsureWechatContacts(draft).map((contact) => ({ ...contact })),
    groupMembers: phoneEnsureGroupMembers(draft).map((member) => ({ ...member })),
    manualGroupCount: Number.isFinite(Number(draft.meta.manualGroupCount)) && Number(draft.meta.manualGroupCount) > 0 ? Number(draft.meta.manualGroupCount) : null,
    monitorVideoUrl: String(draft.meta.monitorVideoUrl || '').trim(),
    monitorTitle: String(draft.meta.monitorTitle || '').trim(),
    avatars: draft.meta.avatars && typeof draft.meta.avatars === 'object' ? { ...draft.meta.avatars } : {}
  };
  const messages = draft.messages.map((item, index) => ({
    id: item.id || chatUid(),
    kind: item.kind,
    side: item.side === 'out' ? 'out' : 'in',
    speaker: String(item.speaker || '').trim(),
    text: String(item.text || '').trim(),
    imageUrl: String(item.imageUrl || '').trim(),
    time: String(item.time || '').trim(),
    delay: Math.max(0, Number(item.delay) || 0),
    duration: Math.max(0.6, Number(item.duration) || chatEstimateDuration(item)),
    order: index + 1
  }));
  return { meta, messages };
}

async function saveChatDraft({ silent = false } = {}) {
  const episode = currentEpisode();
  const draft = ensureChatDraft();
  if (!episode || !draft || !appState.project) return;
  appState.chatSaveStatus = 'saving';
  try {
    const payload = chatPayload();
    const existingNonChat = Array.isArray(episode.shotList)
      ? episode.shotList.filter((item) => !String(item?.kind || '').startsWith('chat-'))
      : [];
    const shotList = [payload.meta, ...payload.messages, ...existingNonChat];
    const stats = chatStats(draft);
    const duration = chatDurationText(stats.total);
    const result = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/episodes/${encodeURIComponent(episode.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ shotList, duration })
    });
    const localEpisode = getEpisode(episode.id);
    if (localEpisode) {
      localEpisode.shotList = result.episode.shotList;
      localEpisode.duration = result.episode.duration;
      localEpisode.updatedAt = result.episode.updatedAt;
    }
    const sharedProfile = phoneProfileFromMeta(draft.meta);
    if (JSON.stringify(sharedProfile) !== JSON.stringify(appState.project.phoneProfile || {})) {
      const profileResult = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/phone-profile`, {
        method: 'PUT',
        body: JSON.stringify({ phoneProfile: sharedProfile })
      });
      appState.project.phoneProfile = profileResult.phoneProfile;
    }
    appState.chatSaveStatus = 'saved';
    const saveChip = document.querySelector('.chat-fast-head-actions .chip');
    if (saveChip) saveChip.textContent = '已保存';
    if (!silent) toast('聊天时间线已保存到本集');
  } catch (error) {
    appState.chatSaveStatus = 'error';
    toast(error.message, 'error');
  }
}

function chatMetaFromForm() {
  const draft = ensureChatDraft();
  const form = document.getElementById('chat-settings-form');
  if (!draft || !form) return;
  const data = new FormData(form);
  draft.meta.groupName = String(data.get('groupName') || '').trim() || '聊天群';
  draft.meta.clock = String(data.get('clock') || '').trim() || '23:47';
  draft.meta.homeDateText = String(data.get('homeDateText') || '').trim() || '2月27日';
  draft.meta.homeCountdownLabel = String(data.get('homeCountdownLabel') || '').trim() || '距离高考还有';
  draft.meta.homeCountdownDays = Math.max(0, Number(data.get('homeCountdownDays')) || 0);
  draft.meta.homeCountdownUnit = String(data.get('homeCountdownUnit') || '').trim() || '天';
  draft.meta.operator = String(data.get('operator') || '').trim() || '我';
  const nextMemberCount = Math.max(1, Number(data.get('memberCount')) || 17);
  if (nextMemberCount !== Number(draft.meta.memberCount)) {
    draft.meta.manualGroupCount = nextMemberCount;
    draft.meta.groupMembers = normalizePhoneGroupMembers(draft.meta.groupMembers, draft, nextMemberCount);
  }
  draft.meta.memberCount = nextMemberCount;
  draft.meta.lockDate = String(data.get('lockDate') || '').trim();
  draft.meta.monitorTitle = String(data.get('monitorTitle') || '').trim() || '校园监控';
  draft.meta.warningTitle = String(data.get('warningTitle') || '').trim();
  draft.meta.warningBody = String(data.get('warningBody') || '').trim();
  draft.meta.warningEnabled = data.get('warningEnabled') === 'on';
  draft.meta.seriesFinale = data.get('seriesFinale') === 'on';
  appState.chatSaveStatus = 'draft';
}

function queueChatMetaSave() {
  if (appState.chatMetaSaveTimer) clearTimeout(appState.chatMetaSaveTimer);
  appState.chatMetaSaveTimer = setTimeout(() => {
    appState.chatMetaSaveTimer = null;
    saveChatDraft({ silent: true });
  }, 700);
}

function updatePhoneHomeAppLabel(input) {
  const appId = input.dataset.phoneHomeAppLabel;
  const draft = ensureChatDraft();
  if (!appId || !draft) return;
  const apps = normalizePhoneHomeApps(draft.meta.homeApps);
  const target = apps.find((app) => app.id === appId);
  if (!target) return;
  target.label = String(input.value || '').trim() || target.label;
  draft.meta.homeApps = apps;
  appState.chatSaveStatus = 'draft';
  viewRoot.querySelectorAll('[data-phone-app-label-preview]').forEach((node) => {
    if (node.dataset.phoneAppLabelPreview === appId) node.textContent = target.label;
  });
  const saveChip = document.querySelector('.chat-fast-head-actions .chip');
  if (saveChip) saveChip.textContent = '待保存';
  queueChatMetaSave();
}

function updateChatMetaPreview() {
  const draft = ensureChatDraft();
  if (!draft) return;
  chatMetaFromForm();
  const title = document.getElementById('chat-preview-title');
  const clock = document.getElementById('chat-preview-clock');
  const warning = document.getElementById('chat-preview-warning');
  const warningTitle = document.getElementById('chat-preview-warning-title');
  const warningBody = document.getElementById('chat-preview-warning-body');
  if (title) title.textContent = draft.meta.groupName;
  if (clock) clock.textContent = draft.meta.clock;
  const homeDate = viewRoot.querySelector('[data-phone-home-date]');
  const homeClock = viewRoot.querySelector('[data-phone-home-clock]');
  const countdownLabel = viewRoot.querySelector('[data-phone-home-countdown-label]');
  const countdownDays = viewRoot.querySelector('[data-phone-home-countdown-days]');
  const countdownUnit = viewRoot.querySelector('[data-phone-home-countdown-unit]');
  if (homeDate) homeDate.textContent = draft.meta.homeDateText;
  if (homeClock) homeClock.textContent = draft.meta.clock;
  if (countdownLabel) countdownLabel.textContent = draft.meta.homeCountdownLabel;
  if (countdownDays) countdownDays.textContent = String(draft.meta.homeCountdownDays);
  if (countdownUnit) countdownUnit.textContent = draft.meta.homeCountdownUnit;
  if (warning) warning.hidden = !draft.meta.warningEnabled;
  if (warningTitle) warningTitle.textContent = draft.meta.warningTitle;
  if (warningBody) warningBody.textContent = draft.meta.warningBody;
  const saveChip = document.querySelector('.chat-fast-head-actions .chip');
  if (saveChip) saveChip.textContent = '待保存';
  queueChatMetaSave();
}

async function saveEditedMessageDuration(input) {
  const draft = ensureChatDraft();
  const id = appState.chatEditingId;
  if (!draft || !id) return;
  const item = draft.messages.find((message) => message.id === id);
  if (!item) return;
  const duration = Math.max(0.6, Number(input.value) || Number(item.duration) || 0.6);
  item.duration = duration;
  appState.chatSaveStatus = 'draft';
  const label = document.querySelector(`[data-chat-duration-label="${CSS.escape(id)}"]`);
  if (label) label.textContent = `延迟 ${Number(item.delay || 0).toFixed(1)}s · 停留 ${chatDurationText(duration)}`;
  await saveChatDraft({ silent: true });
}

async function addChatMessageFromForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const draft = ensureChatDraft();
  if (!draft) return;
  const data = new FormData(form);
  const file = form.elements.namedItem('chatImage')?.files?.[0];
  const submit = form.querySelector('button[type="submit"]');
  setBusy(submit, true, '处理中…');
  try {
    if (file) {
      const url = await uploadImageFile(file);
      form.elements.namedItem('imageUrl').value = url;
      data.set('imageUrl', url);
    }
    const item = {
      id: String(data.get('messageId') || '') || chatUid(),
      kind: String(data.get('kind') || 'chat-message'),
      side: data.get('side') === 'out' ? 'out' : 'in',
      speaker: String(data.get('speaker') || (data.get('side') === 'out' ? draft.meta.operator : '同学')).trim(),
      text: String(data.get('text') || '').trim(),
      imageUrl: String(data.get('imageUrl') || '').trim(),
      time: String(data.get('time') || '').trim(),
      delay: Math.max(0, Number(data.get('delay')) || 0.35),
      duration: Math.max(0.6, Number(data.get('duration')) || chatEstimateDuration({ kind: data.get('kind'), text: data.get('text') }))
    };
    if (!item.text && !item.imageUrl) throw new Error('请填写消息内容或上传图片');
    const index = draft.messages.findIndex((message) => message.id === item.id);
    if (index >= 0) draft.messages[index] = item;
    else draft.messages.push(item);
    appState.chatEditingId = null;
    appState.chatSaveStatus = 'draft';
    await saveChatDraft({ silent: true });
    render();
    toast(index >= 0 ? '消息已更新' : '消息已添加');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(submit, false);
  }
}

async function deleteChatMessage(id) {
  const draft = ensureChatDraft();
  if (!draft) return;
  draft.messages = draft.messages.filter((item) => item.id !== id);
  if (appState.chatEditingId === id) appState.chatEditingId = null;
  appState.chatSaveStatus = 'draft';
  await saveChatDraft({ silent: true });
  render();
  toast('消息已删除');
}

async function moveChatMessage(id, delta) {
  const draft = ensureChatDraft();
  if (!draft) return;
  const index = draft.messages.findIndex((item) => item.id === id);
  const next = index + delta;
  if (index < 0 || next < 0 || next >= draft.messages.length) return;
  const [item] = draft.messages.splice(index, 1);
  draft.messages.splice(next, 0, item);
  appState.chatSaveStatus = 'draft';
  await saveChatDraft({ silent: true });
  render();
}

function editChatMessage(id) {
  appState.chatEditingId = id;
  render();
  document.getElementById('chat-message-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function parseChatImport(text) {
  const draft = ensureChatDraft();
  const operator = draft?.meta?.operator || '林予安';
  const lines = String(text || '').split('\n').map((line) => line.trim()).filter(Boolean);
  return lines.map((line, index) => {
    let time = '';
    let rest = line.replace(/^[-*]\s*/, '');
    const timeMatch = /^\[(\d{1,2}:\d{2})\]\s*(.*)$/.exec(rest);
    if (timeMatch) {
      time = timeMatch[1];
      rest = timeMatch[2];
    }
    if (/^\[系统\]/.test(rest)) {
      return normalizeChatItem({ kind: 'chat-system', text: rest.replace(/^\[系统\]\s*/, ''), time, duration: 1.3, id: chatUid() }, index);
    }
    if (/^\[(切换|会话)\]/.test(rest)) {
      return normalizeChatItem({ kind: 'chat-thread', speaker: '会话', text: rest.replace(/^\[(切换|会话)\]\s*/, ''), time, duration: 2.1, id: chatUid() }, index);
    }
    if (/^\[图片\]/.test(rest)) {
      const parts = rest.replace(/^\[图片\]\s*/, '').split('|').map((part) => part.trim());
      const side = /^(右|out|我)$/i.test(parts[0]) ? 'out' : 'in';
      return normalizeChatItem({
        kind: 'chat-image', side,
        speaker: parts[1] || (side === 'out' ? operator : '同学'),
        text: parts[2] || '',
        imageUrl: parts[3] || '',
        time, delay: 0.35, duration: 3.8, id: chatUid()
      }, index);
    }
    const sideMatch = /^\[(左|右|in|out)\]\s*(.*)$/i.exec(rest);
    let side = 'in';
    if (sideMatch) {
      side = /^(右|out)$/i.test(sideMatch[1]) ? 'out' : 'in';
      rest = sideMatch[2];
    }
    const separator = rest.includes('|') ? '|' : rest.includes('：') ? '：' : ':';
    const [speakerRaw, ...textParts] = rest.split(separator);
    const speaker = speakerRaw.trim() || (side === 'out' ? operator : '同学');
    const text = textParts.join(separator).trim();
    if (!text) return null;
    if (speaker === '我' || speaker.includes('（我）') || speaker === operator) side = 'out';
    return normalizeChatItem({ kind: 'chat-message', side, speaker, text, time, delay: 0.35, id: chatUid() }, index);
  }).filter(Boolean);
}

async function importChatMessages(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const draft = ensureChatDraft();
  if (!draft) return;
  const text = form.elements.namedItem('importText')?.value || '';
  const imported = parseChatImport(text);
  if (!imported.length) return toast('没有识别到可导入的消息', 'error');
  draft.messages.push(...imported);
  appState.chatSaveStatus = 'draft';
  await saveChatDraft({ silent: true });
  render();
  toast(`已导入 ${imported.length} 条消息`);
}

function chatMarkdownExport() {
  const episode = currentEpisode();
  const payload = chatPayload();
  if (!episode || !payload) return '';
  const lines = [
    `# 第 ${formatNumber(episode.number)} 集 · ${episode.title} · 聊天时间线`,
    '',
    `- 群名：${payload.meta.groupName}`,
    `- 状态栏时间：${payload.meta.clock}`,
    `- “我”：${payload.meta.operator}`,
    `- 预估时长：${chatDurationText(chatStats(ensureChatDraft()).total)}`,
    '',
    '## 消息序列',
    ''
  ];
  payload.messages.forEach((item, index) => {
    if (item.kind === 'chat-system') {
      lines.push(`${String(index + 1).padStart(3, '0')}｜[系统] ${item.text}｜${item.duration}s（延迟${item.delay || 0}s）`);
    } else if (item.kind === 'chat-thread') {
      lines.push(`${String(index + 1).padStart(3, '0')}｜[切换] ${item.text}｜${item.duration}s（延迟${item.delay || 0}s）`);
    } else if (item.kind === 'chat-image') {
      lines.push(`${String(index + 1).padStart(3, '0')}｜[图片/${item.side === 'out' ? '右' : '左'}] ${item.speaker}｜${item.text || '图片证据'}${item.imageUrl ? `｜${item.imageUrl}` : ''}｜${item.duration}s（延迟${item.delay || 0}s）`);
    } else {
      lines.push(`${String(index + 1).padStart(3, '0')}｜[${item.side === 'out' ? '右' : '左'}] ${item.speaker}｜${item.text}｜${item.duration}s（延迟${item.delay || 0}s）`);
    }
  });
  return lines.join('\n');
}

function chatJsonExport() {
  const episode = currentEpisode();
  const payload = chatPayload();
  if (!episode || !payload) return '';
  return JSON.stringify({
    project: appState.project?.title || '',
    episode: { number: episode.number, title: episode.title, id: episode.id },
    format: '9:16',
    estimatedDuration: chatDurationText(chatStats(ensureChatDraft()).total),
    ...payload
  }, null, 2);
}

function exportChatJson() {
  const content = chatJsonExport();
  if (!content) return;
  const episode = currentEpisode();
  downloadText(content, `第${formatNumber(episode.number)}集-${episode.title}-聊天时间线.json`);
}

function exportChatMarkdown() {
  const content = chatMarkdownExport();
  if (!content) return;
  const episode = currentEpisode();
  downloadText(content, `第${formatNumber(episode.number)}集-${episode.title}-聊天时间线.md`);
}

function buildChatVideoPrompts() {
  const draft = ensureChatDraft();
  const episode = currentEpisode();
  if (!draft || !episode) return '';
  const stats = chatStats(draft);
  const lines = [
    `# 第 ${formatNumber(episode.number)} 集《${episode.title}》聊天恐怖视频提示词`,
    '',
    '## 统一制作规范',
    '',
    '9:16 1080×1920，30fps，手机屏幕录屏质感。深色 iOS/微信聊天界面，顶部状态栏、返回箭头、群名、成员数、右上角菜单完整可见；底部输入框保持真实但可弱化。聊天背景为近黑色，对方气泡深灰，我方气泡绿色，所有文字清晰可读。真实手机 UI，不要加电影滤镜、不要加字幕条、不要出现真实品牌 Logo。',
    '',
    draft.meta.seriesFinale
      ? '声音：无旁白；保留轻微键盘声、消息提示音、低频环境底噪和关键证据冲击。最后“本剧终”用一声提示音与低频尾音收束，不追加彩蛋。'
      : '声音：无旁白；仅保留轻微键盘声、消息提示音、低频环境底噪、关键证据出现时的一次低频冲击。结尾停在未读消息提示音和黑屏。',
    '',
    `群名：${draft.meta.groupName}｜状态栏：${draft.meta.clock}｜“我”：${draft.meta.operator}｜预估总时长：${chatDurationText(stats.total)}`,
    '',
    '## 手机全流程',
    '',
    '1. 手机锁屏：显示时间、日期、微信通知，向上滑动解锁。',
    '2. 手机主页面：微信与监控两个可点击 App 图标，其余为相册、文件、备忘录和时钟。',
    '3. 微信会话列表：展示所有群聊与私聊头像，点击头像或会话行进入对应聊天。',
    '4. 多聊天页面：按剧本中的群聊/私聊切换顺序播放消息，气泡按弹出延迟和停留时长出现。',
    draft.meta.seriesFinale
      ? '5. 大结局：最后停在“本剧终”，不再追加监控片尾、彩蛋或下一集钩子。'
      : draft.meta.monitorVideoUrl ? '5. 监控页面：播放本地上传的监控视频，点击视频可放大查看。' : '5. 监控页面：预留监控 App，上传视频后替换等待画面。',
    '',
    `锁屏壁纸：${draft.meta.lockWallpaperUrl || '未上传，使用深色默认'}；主页面壁纸：${draft.meta.homeWallpaperUrl || '未上传，使用深色默认'}。`,
    '',
    '## 逐条镜头卡',
    ''
  ];
  if (draft.meta.warningEnabled) {
    lines.push('### C000｜片头警告', '', '**时长**：3 秒', `**画面**：黑底，细线三角警示图标，红字“${draft.meta.warningTitle}”，下方白字“${draft.meta.warningBody}”。`, '**动画**：静止 2 秒后轻微淡出。', '**音效**：低频暗音起。', '');
  }
  draft.messages.forEach((item, index) => {
    const no = String(index + 1).padStart(3, '0');
    if (item.kind === 'chat-system') {
      lines.push(`### C${no}｜系统时间条`, '', `**弹出延迟**：${Number(item.delay || 0).toFixed(1)} 秒｜**停留**：${item.duration.toFixed(1)} 秒`, `**画面**：聊天界面中央出现灰色时间/系统提示“${item.text}”。`, '**动画**：消息从下方弹入，屏幕轻微上移。', '**音效**：无提示音或极轻震动。', '');
      return;
    }
    if (item.kind === 'chat-thread') {
      lines.push(`### C${no}｜切换会话`, '', `**弹出延迟**：${Number(item.delay || 0).toFixed(1)} 秒｜**停留**：${item.duration.toFixed(1)} 秒`, `**画面**：手机从群聊切到私聊或从私聊切回群聊，顶部标题变为“${item.text}”。`, '**动画**：整屏向左滑动切换聊天窗口，保留聊天 App 状态栏。', '**音效**：轻触返回键和一次消息提示音。', '');
      return;
    }
    if (item.kind === 'chat-image') {
      lines.push(`### C${no}｜图片证据`, '', `**弹出延迟**：${Number(item.delay || 0).toFixed(1)} 秒｜**停留**：${item.duration.toFixed(1)} 秒`, `**画面**：${item.side === 'out' ? '右侧绿色' : '左侧深灰'}图片消息，发送者“${item.speaker}”。图片内容：${item.text || '名单、监控、通知或现场照片'}。${item.imageUrl ? `参考图：${item.imageUrl}` : ''}`, '**动画**：图片先以缩略图弹出，停止 0.6 秒后轻微放大，观众有时间读完关键信息。', '**音效**：一次消息提示音 + 低频冲击。', '');
      return;
    }
    lines.push(`### C${no}｜聊天消息`, '', `**弹出延迟**：${Number(item.delay || 0).toFixed(1)} 秒｜**停留**：${item.duration.toFixed(1)} 秒`, `**画面**：${item.side === 'out' ? '右侧绿色发送气泡' : `左侧深灰接收气泡，发送者“${item.speaker}”`}。文字：“${item.text}”。`, '**动画**：气泡按打字节奏出现，整屏缓慢上滚；关键句停留更久。', `**音效**：${item.side === 'out' ? '键盘轻响' : '消息提示音'}。`, '');
  });
  if (draft.meta.seriesFinale) {
    lines.push('## 大结局收束', '', '最后一条“本剧终”停留 3 秒，所有重复身份消失，群成员数稳定为 4。随后直接切黑，不追加监控片尾，不添加续集钩子。', '');
  } else {
    lines.push('## 结尾钩子', '', '最后一条消息出现后，不要让界面恢复平静。保留 1–2 秒未读状态、输入中状态或群成员数变化，再切黑。', '');
  }
  return lines.join('\n');
}

async function generateChatVideoPrompts() {
  const episode = currentEpisode();
  const prompts = buildChatVideoPrompts();
  if (!episode || !prompts || !appState.project) return;
  try {
    const stats = chatStats(ensureChatDraft());
    const result = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/episodes/${encodeURIComponent(episode.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ videoPrompts: prompts, duration: chatDurationText(stats.total) })
    });
    const localEpisode = getEpisode(episode.id);
    if (localEpisode) {
      localEpisode.videoPrompts = result.episode.videoPrompts;
      localEpisode.duration = result.episode.duration;
    }
    await copyText(prompts, '逐条视频提示词已生成并复制');
    render();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function bindChatFastEvents() {
  const episodeSelect = document.getElementById('chat-episode-select');
  episodeSelect?.addEventListener('change', () => {
    appState.episodeId = episodeSelect.value;
    appState.chatDraft = null;
    appState.chatProjectId = null;
    appState.chatEpisodeId = null;
    appState.chatEditingId = null;
    if (appState.chatMetaSaveTimer) clearTimeout(appState.chatMetaSaveTimer);
    appState.chatMetaSaveTimer = null;
    appState.phoneScreen = 'lock';
    appState.phonePreviewFocus = false;
    appState.phoneThreadName = '';
    appState.phoneChatCount = null;
    clearPhonePlaybackTimers();
    render();
  });
  document.getElementById('chat-settings-form')?.addEventListener('input', updateChatMetaPreview);
  document.getElementById('chat-settings-form')?.addEventListener('change', updateChatMetaPreview);
  document.getElementById('chat-message-form')?.addEventListener('submit', addChatMessageFromForm);
  document.getElementById('chat-message-duration')?.addEventListener('change', (event) => saveEditedMessageDuration(event.currentTarget));
  document.getElementById('chat-import-form')?.addEventListener('submit', importChatMessages);
  viewRoot.querySelectorAll('[data-phone-asset]').forEach((input) => input.addEventListener('change', () => handlePhoneAssetUpload(input)));
  viewRoot.querySelectorAll('[data-phone-home-app-icon]').forEach((input) => input.addEventListener('change', () => handlePhoneHomeAppIconUpload(input)));
  viewRoot.querySelectorAll('[data-phone-home-app-label]').forEach((input) => input.addEventListener('input', () => updatePhoneHomeAppLabel(input)));
  viewRoot.querySelectorAll('[data-wechat-contact-name]').forEach((input) => input.addEventListener('change', () => updateWechatContactName(input)));
  viewRoot.querySelectorAll('[data-wechat-contact-avatar]').forEach((input) => input.addEventListener('change', () => handleWechatContactAvatarUpload(input)));
  viewRoot.querySelectorAll('[data-group-member-name]').forEach((input) => input.addEventListener('change', () => updateGroupMemberName(input)));
  viewRoot.querySelectorAll('[data-group-member-avatar]').forEach((input) => input.addEventListener('change', () => handleGroupMemberAvatarUpload(input)));
  viewRoot.querySelectorAll('[data-phone-avatar]').forEach((input) => input.addEventListener('change', () => handlePhoneAvatarUpload(input)));
  viewRoot.querySelectorAll('[data-phone-message-image]').forEach((input) => input.addEventListener('change', () => handlePhoneChatImageReplace(input)));
  const kindSelect = document.getElementById('chat-message-kind');
  kindSelect?.addEventListener('change', () => {
    const isSystem = kindSelect.value === 'chat-system';
    const side = document.getElementById('chat-message-side');
    const speaker = document.getElementById('chat-speaker');
    if (side) side.disabled = isSystem;
    if (speaker) speaker.disabled = isSystem;
  });
}


/* Project schedule */
function scheduleStage(stageKey) {
  return SCHEDULE_STAGE_MAP[stageKey] || SCHEDULE_STAGE_MAP[''];
}

function projectGroup(project = appState.project) {
  return project?.group || 'production';
}

function scheduleStagesForProject(project = appState.project) {
  const group = projectGroup(project);
  if (group === 'technology') return TECH_SCHEDULE_STAGES;
  if (group === 'operations') return OPS_SCHEDULE_STAGES;
  return SCHEDULE_STAGES;
}

function schedulePlanForProject(project = appState.project) {
  const group = projectGroup(project);
  if (group === 'technology') return TECH_SCHEDULE_PLAN;
  if (group === 'operations') return OPS_SCHEDULE_PLAN;
  return STANDARD_SCHEDULE_PLAN;
}

function scheduleCopy(project = appState.project) {
  const group = projectGroup(project);
  if (group === 'technology') {
    return {
      eyebrow: 'TECH DELIVERY SCHEDULE',
      description: '按日期管理需求、选型、工作流原型、推理服务、压测、安全、私有化交付和上线迭代；每个节点可多选。',
      templateLabel: '套用技术项目 4 周排期',
      creditEyebrow: 'COMPUTE & MODEL COST',
      creditTitle: '算力消耗表',
      creditDescription: '记录模型、GPU、生成平台或第三方 API 的算力用量、费用与人员工作小时，用于成本核算和容量复盘。',
      platformLabel: '模型 / 算力平台',
      pointsLabel: '算力单位',
      pointsShort: '算力',
      costLabel: '费用',
      workTitle: '人员工作时长',
      workEyebrow: 'PEOPLE HOURS',
      workDescription: '记录技术组成员在模型调试、工作流搭建、压测、部署和修复上的实际工时。',
      workDurationLabel: '工作时长',
      workEmpty: '还没有人员工时记录。',
      workNotePlaceholder: '模型调试、工作流、压测、部署或故障处理'
    };
  }
  if (group === 'operations') {
    return {
      eyebrow: 'CONTENT OPERATIONS CALENDAR',
      description: '按日期管理选题、关键词与受众确认、内容生产、审核、渠道排期、7 天观察和 30 天复盘；每个节点可多选。',
      templateLabel: '套用运营 4 周排期',
      creditEyebrow: 'POINTS, CHANNEL COST & CAPACITY',
      creditTitle: '积分消耗与资源成本表',
      creditDescription: '记录渠道、素材、算力或外部服务的积分消耗、费用与人员工作小时，用于内容产能和单位成本核算。',
      platformLabel: '平台 / 渠道',
      pointsLabel: '积分消耗',
      pointsShort: '积分',
      costLabel: '费用',
      workTitle: '人员工作时长',
      workEyebrow: 'OPERATIONS PEOPLE HOURS',
      workDescription: '记录选题、内容制作、审核、发布、用户维护和复盘的实际工时。',
      workDurationLabel: '工作时长',
      workEmpty: '还没有运营人员工时记录。',
      workNotePlaceholder: '选题、内容制作、发布、社群或复盘'
    };
  }
  return {
    eyebrow: 'PROJECT NODE TABLE',
    description: '按日期管理立项、脚本、分镜、拍摄、后期和交片节点，并记录积分与剪辑消耗；每个节点可多选。',
    templateLabel: '套用影视制作 4 周排期',
    creditEyebrow: 'GENERATION COST',
    creditTitle: '积分消耗表',
    creditDescription: '记录每天由哪位项目成员在哪个生成式平台使用了多少积分、换算人民币以及工作小时。',
    platformLabel: '生成平台',
    pointsLabel: '积分消耗',
    pointsShort: '积分',
    costLabel: '换算人民币',
    workTitle: '剪辑消耗表',
    workEyebrow: 'EDITING COST',
    workDescription: '记录每天由哪位项目成员完成剪辑工作及对应时长。',
    workDurationLabel: '剪辑时长',
    workEmpty: '还没有剪辑消耗记录。',
    workNotePlaceholder: '剪辑内容、版本、修改轮次'
  };
}

function normalizedScheduleStages(source = {}) {
  if (Array.isArray(source.stages)) return [...new Set(source.stages.filter(Boolean))];
  return source.stage ? [source.stage] : [];
}

function scheduleNodeLabels(day, separator = ' / ') {
  return normalizedScheduleStages(day).map((key) => scheduleStage(key).short).join(separator);
}

function scheduleSelectedStageChips(stageKeys = []) {
  if (!stageKeys.length) return '多选项目节点';
  return stageKeys.map((key) => {
    const item = scheduleStage(key);
    return `<b style="--selected-stage-bg:${item.color};--selected-stage-text:${item.text}">${esc(item.label)}</b>`;
  }).join('');
}

function parseScheduleDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return new Date(Date.UTC(2026, 10, 30));
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

function scheduleDateOnly(date) {
  return date.toISOString().slice(0, 10);
}

function addScheduleDays(date, days) {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function defaultScheduleProfile(project) {
  const start = parseScheduleDate(project.schedule?.startDate || '2026-11-30');
  const weekCount = Math.max(1, Math.min(16, Number(project.schedule?.weekCount) || 4));
  const existing = Array.isArray(project.schedule?.days) ? project.schedule.days : [];
  const days = Array.from({ length: weekCount * 7 }, (_, index) => {
    const source = existing[index] || {};
    const stages = normalizedScheduleStages(source);
    return {
      date: scheduleDateOnly(addScheduleDays(start, index)),
      stage: stages[0] || '',
      stages,
      detail: source.detail || '',
      note: source.note || ''
    };
  });
  return {
    startDate: scheduleDateOnly(start),
    weekCount,
    days,
    creditEntries: Array.isArray(project.schedule?.creditEntries)
      ? project.schedule.creditEntries.map((entry) => ({
          id: entry.id,
          date: entry.date,
          editorUserId: entry.editorUserId || '',
          editorName: entry.editorName || '',
          platform: entry.platform || '',
          points: Number(entry.points) || 0,
          rmb: Number(entry.rmb) || 0,
          hours: Number(entry.hours) || 0,
          note: entry.note || ''
        }))
      : [],
    editingEntries: Array.isArray(project.schedule?.editingEntries)
      ? project.schedule.editingEntries.map((entry) => ({
          id: entry.id,
          date: entry.date,
          editorUserId: entry.editorUserId || '',
          editorName: entry.editorName || '',
          hours: Number(entry.hours) || 0,
          note: entry.note || ''
        }))
      : [],
    updatedAt: project.schedule?.updatedAt || null
  };
}

function getScheduleDraft(project) {
  if (appState.scheduleProjectId !== project.id || !appState.scheduleDraft) {
    appState.scheduleDraft = defaultScheduleProfile(project);
    appState.scheduleProjectId = project.id;
    appState.scheduleSaveStatus = 'saved';
    appState.scheduleSavedAt = project.schedule?.updatedAt || null;
  }
  return appState.scheduleDraft;
}

function scheduleGroups(draft) {
  const groups = [];
  for (let index = 0; index < draft.days.length; index += 7) {
    groups.push(draft.days.slice(index, index + 7));
  }
  return groups;
}

function scheduleDateParts(value) {
  const date = parseScheduleDate(value);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const weekday = WEEKDAY_NAMES[date.getUTCDay()];
  return { year, month, day, weekday, date };
}

function scheduleRangeLabel(days) {
  if (!days?.length) return '';
  const first = scheduleDateParts(days[0].date);
  const last = scheduleDateParts(days[days.length - 1].date);
  return `${first.month}.${String(first.day).padStart(2, '0')} – ${last.month}.${String(last.day).padStart(2, '0')}`;
}

function nextScheduleNode(draft) {
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return draft.days.find((day) => normalizedScheduleStages(day).length && day.date >= todayIso) || draft.days.find((day) => normalizedScheduleStages(day).length) || null;
}

function renderProjectSchedule() {
  const project = appState.project;
  if (!project) return renderProjects();
  const draft = getScheduleDraft(project);
  const stages = scheduleStagesForProject(project);
  const copy = scheduleCopy(project);
  const weeks = scheduleGroups(draft);
  const nextNode = nextScheduleNode(draft);
  const nextParts = nextNode ? scheduleDateParts(nextNode.date) : null;
  const nextStageLabel = nextNode ? scheduleNodeLabels(nextNode) : '';
  const statusText = appState.scheduleSaveStatus === 'saving'
    ? '自动保存中…'
    : appState.scheduleSaveStatus === 'error'
      ? '保存失败'
      : '已自动保存';
  const exportAllowed = canExportSchedule();

  return `
    <div class="schedule-page">
      <header class="page-head schedule-page-head">
        <div>
          <span class="eyebrow">${esc(copy.eyebrow)} · ${esc(project.title)}</span>
          <h1>项目排期</h1>
          <p>${esc(copy.description)}</p>
        </div>
        <div class="page-head-actions">
          <span class="schedule-save-pill ${appState.scheduleSaveStatus}" data-schedule-status>
            <i></i>${statusText}${appState.scheduleSavedAt ? ` · ${formatTime(appState.scheduleSavedAt)}` : ''}
          </span>
          ${exportAllowed ? `<button class="button button-ghost compact" data-action="export-schedule-excel">${icon('download')} 导出 Excel</button>` : '<span class="chip muted">仅制片和管理员可导出</span>'}
          <button class="button button-primary compact" data-action="save-schedule">${icon('check')} 立即保存</button>
        </div>
      </header>

      <section class="schedule-control-panel">
        <div class="schedule-control-grid">
          <label class="schedule-control"><span>起始日期</span><input type="date" id="schedule-start-date" value="${esc(draft.startDate)}" /></label>
          <label class="schedule-control"><span>排期周期</span><select id="schedule-week-count">${Array.from({ length: 12 }, (_, index) => index + 1).map((weeks) => `<option value="${weeks}" ${Number(draft.weekCount) === weeks ? 'selected' : ''}>${weeks} 周</option>`).join('')}</select></label>
          <div class="schedule-control schedule-next-node">
            <span>下一节点</span>
            <strong>${nextNode ? `${nextParts.month}月${nextParts.day}日 · ${esc(nextStageLabel)}` : '尚未排期'}</strong>
            <small>${nextNode ? esc(nextNode.detail || nextNode.note || '待补充节点内容') : '在表格中多选项目节点'}</small>
          </div>
          <div class="schedule-control-actions">
            <button class="button button-ghost compact" data-action="apply-schedule-template">${icon('calendar')} ${esc(copy.templateLabel)}</button>
            <button class="button button-danger compact" data-action="clear-schedule">${icon('trash')} 清空内容</button>
          </div>
        </div>
        <div class="schedule-stage-legend">
          <span class="schedule-legend-label">快速阶段</span>
          ${stages.filter((stage) => stage.key).map((stage) => `
            <span class="schedule-stage-chip" style="--chip-bg:${stage.color};--chip-text:${stage.text}"><i></i>${esc(stage.short)}</span>
          `).join('')}
        </div>
      </section>

      <div class="schedule-board-wrap">
        <div class="schedule-board">
          ${weeks.map((week, weekIndex) => `
            <section class="schedule-week">
              <div class="schedule-week-caption">
                <span>WEEK ${formatNumber(weekIndex + 1)}</span>
                <b>${esc(scheduleRangeLabel(week))}</b>
              </div>
              <div class="schedule-week-grid">
        ${week.map((day) => renderScheduleDay(day, stages)).join('')}
              </div>
            </section>
          `).join('')}
        </div>
      </div>

      ${renderCreditUsageSection(draft)}
      ${renderEditingUsageSection(draft)}

      <div class="schedule-footnote">
        <span>${icon('clock')} 修改单元格后 0.7 秒自动保存</span>
        <span>${icon('calendar')} 日期按 7 天一周连续生成</span>
        <span>${icon('check')} 本表只属于「${esc(project.title)}」</span>
      </div>
    </div>
  `;
}

function renderScheduleDay(day, stages = scheduleStagesForProject()) {
  const info = scheduleDateParts(day.date);
  const selectedStages = normalizedScheduleStages(day);
  const stage = scheduleStage(selectedStages[0] || '');
  const index = appState.scheduleDraft.days.findIndex((item) => item.date === day.date && item === day);
  return `
    <article class="schedule-day" data-schedule-day data-index="${index}" style="--stage-bg:${stage.color};--stage-text:${stage.text};--stage-border:${stage.text}22">
      <header class="schedule-date-cell">
        <div><strong>${info.month}月${info.day}日</strong><span>${info.year}</span></div>
        <em class="${info.weekday === '周六' || info.weekday === '周日' ? 'weekend' : ''}">${info.weekday}</em>
      </header>
      <div class="schedule-stage-cell">
        <details class="schedule-stage-picker" data-schedule-index="${index}">
          <summary aria-label="${info.month}月${info.day}日项目节点">
            <span class="schedule-stage-selected ${selectedStages.length ? '' : 'is-empty'}">
              ${scheduleSelectedStageChips(selectedStages)}
            </span>
            <i>${selectedStages.length ? `${selectedStages.length} 项` : '选择'}</i>
          </summary>
          <div class="schedule-stage-options">
            ${stages.filter((item) => item.key).map((item) => `
              <label style="--option-bg:${item.color};--option-text:${item.text}">
                <input type="checkbox" data-schedule-stage data-index="${index}" value="${esc(item.key)}" ${selectedStages.includes(item.key) ? 'checked' : ''} />
                <span><i></i>${esc(item.label)}</span>
              </label>
            `).join('')}
          </div>
        </details>
        <textarea class="schedule-detail-input" data-schedule-detail data-index="${index}" rows="2" placeholder="节点 / 交付物">${esc(day.detail || '')}</textarea>
        <input class="schedule-note-input" data-schedule-note data-index="${index}" value="${esc(day.note || '')}" placeholder="备注" />
      </div>
    </article>
  `;
}

let floatingSchedulePicker = null;

function closeFloatingSchedulePicker(forceClosed = true) {
  if (!floatingSchedulePicker) return;
  const { details, options, host } = floatingSchedulePicker;
  options.classList.remove('schedule-floating-options');
  options.removeAttribute('style');
  if (host?.isConnected && options.parentElement !== host) host.appendChild(options);
  if (forceClosed && details?.isConnected) details.open = false;
  floatingSchedulePicker = null;
}

function positionFloatingScheduleOptions(details, options) {
  const summary = details.querySelector('summary');
  if (!summary) return;
  const summaryRect = summary.getBoundingClientRect();
  const padding = 12;
  const gap = 6;
  const width = Math.min(310, window.innerWidth - padding * 2);
  const preferredHeight = Math.min(options.scrollHeight + 12, 380);
  const spaceBelow = window.innerHeight - summaryRect.bottom - padding;
  const spaceAbove = summaryRect.top - padding;
  const openAbove = spaceBelow < Math.min(preferredHeight, 220) && spaceAbove > spaceBelow;
  const available = Math.max(160, (openAbove ? spaceAbove : spaceBelow) - gap);
  const maxHeight = Math.min(380, available, window.innerHeight - padding * 2);
  const finalHeight = Math.min(options.scrollHeight + 12, maxHeight);
  const left = Math.max(padding, Math.min(summaryRect.left, window.innerWidth - width - padding));
  const top = openAbove
    ? Math.max(padding, summaryRect.top - finalHeight - gap)
    : Math.min(window.innerHeight - finalHeight - padding, summaryRect.bottom + gap);
  options.style.left = `${left}px`;
  options.style.top = `${Math.max(padding, top)}px`;
  options.style.width = `${width}px`;
  options.style.maxHeight = `${maxHeight}px`;
}

function openFloatingSchedulePicker(details) {
  if (!details?.open) return;
  if (floatingSchedulePicker?.details === details) {
    positionFloatingScheduleOptions(details, floatingSchedulePicker.options);
    return;
  }
  closeFloatingSchedulePicker();
  const options = details.querySelector('.schedule-stage-options');
  if (!options) return;
  const host = options.parentElement;
  document.body.appendChild(options);
  options.classList.add('schedule-floating-options');
  floatingSchedulePicker = { details, options, host };
  positionFloatingScheduleOptions(details, options);
}

function handleScheduleStageSelection(event) {
  if (!event.target.matches('[data-schedule-stage]')) return;
  const index = Number(event.target.dataset.index);
  const day = appState.scheduleDraft?.days[index];
  if (!day) return;
  const options = event.target.closest('.schedule-stage-options');
  const details = document.querySelector(`.schedule-stage-picker[data-schedule-index="${index}"]`);
  const scope = options || details;
  if (!scope) return;
  day.stages = [...scope.querySelectorAll(`[data-schedule-stage][data-index="${index}"]:checked`)].map((input) => input.value);
  day.stage = day.stages[0] || '';
  const labelNode = details?.querySelector('.schedule-stage-selected');
  const counter = details?.querySelector('summary i');
  if (labelNode) {
    labelNode.classList.toggle('is-empty', !day.stages.length);
    labelNode.innerHTML = scheduleSelectedStageChips(day.stages);
  }
  if (counter) counter.textContent = day.stages.length ? `${day.stages.length} 项` : '选择';
  applyScheduleStageStyle(index, day.stage);
  queueScheduleSave();
}

function addCreditEntry(event) {
  event.preventDefault();
  if (!appState.scheduleDraft) return;
  const form = event.currentTarget;
  const data = new FormData(form);
  const platform = String(data.get('creditPlatform') || '').trim();
  if (!platform) return toast('请选择或填写生成平台', 'error');
  const date = String(data.get('creditDate') || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('请选择有效日期', 'error');
  const editorUserId = String(data.get('creditEditorUserId') || '').trim();
  const members = creditTeamMembers();
  const editor = members.find((member) => member.userId === editorUserId);
  if (!editor) return toast('请选择项目团队中的编辑人', 'error');
  const entry = {
    id: `credit-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    date,
    editorUserId,
    editorName: editor.name,
    platform,
    points: Number(data.get('creditPoints')) || 0,
    rmb: Number(data.get('creditRmb')) || 0,
    hours: Number(data.get('creditHours')) || 0,
    note: String(data.get('creditNote') || '').trim()
  };
  appState.scheduleDraft.creditEntries.push(entry);
  render();
  queueScheduleSave(0);
  toast(`${scheduleCopy().creditTitle.replace('表', '')}记录已添加`);
}

function deleteCreditEntry(id) {
  const entry = appState.scheduleDraft?.creditEntries.find((item) => item.id === id);
  if (!entry) return;
  if (!window.confirm(`确定删除「${entry.date} · ${entry.platform || '未填写平台'}」这笔消耗记录吗？`)) return;
  appState.scheduleDraft.creditEntries = appState.scheduleDraft.creditEntries.filter((item) => item.id !== id);
  render();
  queueScheduleSave(0);
  toast('消耗记录已删除');
}

function creditTeamMembers() {
  const teamMembers = appState.teamProjectId === appState.project?.id ? appState.teamData?.members : null;
  if (Array.isArray(teamMembers) && teamMembers.length) {
    return teamMembers
      .filter((member) => member.user)
      .map((member) => ({
        userId: member.userId,
        name: member.user.displayName || member.user.username,
        username: member.user.username,
        professionalRole: member.user?.professionalRole || member.role || '',
        roleLabel: member.user?.professionalRoleLabel || professionalRoleLabel(member.user?.professionalRole) || member.roleLabel || projectRoleLabel(member.role)
      }));
  }
  if (appState.user) {
    return [{
      userId: appState.user.id,
      name: appState.user.displayName || appState.user.username,
      username: appState.user.username,
      roleLabel: '当前用户'
    }];
  }
  return [];
}

function creditEditorOptions(members, selectedId = '', historicalName = '') {
  const options = members.map((member) => `<option value="${esc(member.userId)}" data-name="${esc(member.name)}" ${member.userId === selectedId ? 'selected' : ''}>${esc(member.name)} · ${esc(member.roleLabel)}</option>`);
  if (selectedId && !members.some((member) => member.userId === selectedId)) {
    options.push(`<option value="${esc(selectedId)}" data-name="${esc(historicalName || '历史成员')}" selected>${esc(historicalName || '历史成员')}（已不在团队）</option>`);
  }
  return `<option value="">未指定</option>${options.join('')}`;
}

function renderCreditEditorSummary(entries, members, copy = scheduleCopy()) {
  const map = new Map();
  for (const entry of entries) {
    const key = entry.editorUserId || 'unassigned';
    const member = members.find((item) => item.userId === entry.editorUserId);
    const name = member?.name || entry.editorName || '未指定';
    const current = map.get(key) || { name, points: 0, rmb: 0, hours: 0 };
    current.points += Number(entry.points || 0);
    current.rmb += Number(entry.rmb || 0);
    current.hours += Number(entry.hours || 0);
    map.set(key, current);
  }
  if (!map.size) return '<span class="credit-editor-summary-empty">还没有成员消耗记录</span>';
  return [...map.values()].map((item) => `
    <div class="credit-editor-summary-item">
      <strong>${esc(item.name)}</strong>
      <span>${formatCreditNumber(item.points)} ${esc(copy.pointsShort)} · ¥${formatCreditNumber(item.rmb)} · ${formatCreditNumber(item.hours)} 小时</span>
    </div>
  `).join('');
}

function renderPlatformPointTotals(entries, copy = scheduleCopy()) {
  const platformMap = new Map();
  for (const entry of entries) {
    const platform = String(entry.platform || '').trim() || '未填写平台';
    platformMap.set(platform, (platformMap.get(platform) || 0) + Number(entry.points || 0));
  }
  if (!platformMap.size) return `<span class="credit-platform-total-empty">暂无平台${esc(copy.pointsShort)}</span>`;
  return [...platformMap.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .map(([platform, points]) => `<span class="credit-platform-total-item"><b>${esc(platform)}</b><em>${formatCreditNumber(points)}</em></span>`)
    .join('');
}

function renderCreditUsageSection(draft) {
  const copy = scheduleCopy();
  const entries = [...(draft.creditEntries || [])].sort((a, b) => a.date.localeCompare(b.date) || String(a.platform).localeCompare(String(b.platform), 'zh-CN'));
  const totalPoints = entries.reduce((sum, entry) => sum + Number(entry.points || 0), 0);
  const totalRmb = entries.reduce((sum, entry) => sum + Number(entry.rmb || 0), 0);
  const totalHours = entries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
  const members = creditTeamMembers();
  const defaultEditor = members.find((member) => member.userId === appState.user?.id) || members[0] || null;
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const defaultDate = draft.days.some((day) => day.date === todayIso) ? todayIso : draft.startDate;
  return `
    <section class="credit-usage-panel">
      <header class="credit-usage-head">
        <div>
          <span class="eyebrow">SECONDARY TABLE · ${esc(copy.creditEyebrow)}</span>
          <h2>${esc(copy.creditTitle)}</h2>
          <p>${esc(copy.creditDescription)} 同一天可以添加多条不同成员或不同资源记录。</p>
        </div>
        <div class="credit-total-cards">
          <div class="credit-platform-total-card"><span>总${esc(copy.pointsShort)}（按平台）</span><strong data-credit-total-points>${formatCreditNumber(totalPoints)}</strong><div class="credit-platform-total-list" data-credit-platform-totals>${renderPlatformPointTotals(entries, copy)}</div></div>
          <div><span>${esc(copy.costLabel)}总计</span><strong data-credit-total-rmb>¥ ${formatCreditNumber(totalRmb)}</strong></div>
          <div><span>总工作时长</span><strong data-credit-total-hours>${formatCreditNumber(totalHours)} h</strong></div>
        </div>
      </header>

      <form id="credit-entry-form" class="credit-entry-form">
        <label><span>日期</span><input name="creditDate" type="date" value="${esc(defaultDate)}" required /></label>
        <label class="credit-editor-field"><span>编辑人</span><select name="creditEditorUserId" required>${creditEditorOptions(members, defaultEditor?.userId || '')}</select></label>
        <label class="credit-platform-field"><span>${esc(copy.platformLabel)}</span><input name="creditPlatform" list="generative-platform-list" placeholder="选择或输入平台" required /></label>
        <label><span>${esc(copy.pointsLabel)}</span><input name="creditPoints" type="number" min="0" step="1" placeholder="0" required /></label>
        <label><span>${esc(copy.costLabel)}</span><div class="rmb-input"><b>¥</b><input name="creditRmb" type="number" min="0" step="0.01" placeholder="0.00" required /></div></label>
        <label class="credit-hours-field"><span>工作小时</span><div class="hours-input"><input name="creditHours" type="number" min="0" step="0.5" placeholder="0" required /><b>h</b></div></label>
        <label class="credit-note-field"><span>备注</span><input name="creditNote" placeholder="模型、张数、镜头或订单号" /></label>
        <button class="button button-primary compact" type="submit">${icon('plus')} 添加记录</button>
      </form>

      <datalist id="generative-platform-list">
        ${GENERATIVE_PLATFORMS.map((platform) => `<option value="${esc(platform)}"></option>`).join('')}
      </datalist>

      <div class="credit-table-wrap">
        <table class="credit-table">
          <thead>
            <tr><th>日期</th><th>编辑人</th><th>${esc(copy.platformLabel)}</th><th>${esc(copy.pointsLabel)}</th><th>${esc(copy.costLabel)}</th><th>工作小时</th><th>备注</th><th></th></tr>
          </thead>
          <tbody>
            ${entries.length ? entries.map((entry) => renderCreditEntryRow(entry, members, copy)).join('') : `<tr><td colspan="8" class="credit-empty">还没有${esc(copy.creditTitle.replace('表', ''))}记录。选择成员、平台并添加今天的第一笔消耗。</td></tr>`}
          </tbody>
        </table>
      </div>
      <div class="credit-editor-summary">
        <span class="eyebrow">MEMBER BREAKDOWN</span>
        <div class="credit-editor-summary-list" data-credit-editor-summary>${renderCreditEditorSummary(entries, members, copy)}</div>
      </div>
      <div class="credit-platform-hint">
        <span>快捷平台：</span>
        ${GENERATIVE_PLATFORM_GROUPS.map((group) => `<span class="credit-platform-group"><b>${esc(group.label)}</b>${group.platforms.slice(0, 6).join(' / ')}</span>`).join('')}
        <small>列表包含西漫云创、LibTV、TapNow 以及常用国内外生成式平台；不在列表中的平台可以直接输入。</small>
      </div>
    </section>
  `;
}

function renderCreditEntryRow(entry, members, copy = scheduleCopy()) {
  return `
    <tr data-credit-entry data-id="${esc(entry.id)}">
      <td><input type="date" data-credit-field="date" value="${esc(entry.date)}" /></td>
      <td><select data-credit-field="editorUserId">${creditEditorOptions(members, entry.editorUserId || '', entry.editorName || '')}</select></td>
      <td><input list="generative-platform-list" data-credit-field="platform" value="${esc(entry.platform)}" placeholder="平台" /></td>
      <td><div class="credit-number-input"><input type="number" min="0" step="1" data-credit-field="points" value="${Number(entry.points) || 0}" /><span>${esc(copy.pointsShort)}</span></div></td>
      <td><div class="credit-number-input rmb"><b>¥</b><input type="number" min="0" step="0.01" data-credit-field="rmb" value="${Number(entry.rmb) || 0}" /></div></td>
      <td><div class="credit-number-input hours"><input type="number" min="0" step="0.5" data-credit-field="hours" value="${Number(entry.hours) || 0}" /><span>h</span></div></td>
      <td><input data-credit-field="note" value="${esc(entry.note || '')}" placeholder="备注" /></td>
      <td><button class="icon-button danger" type="button" data-action="delete-credit-entry" data-id="${esc(entry.id)}" title="删除记录">${icon('trash')}</button></td>
    </tr>
  `;
}

function formatCreditNumber(value) {
  const number = Number(value) || 0;
  return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 }).format(number);
}

function updateCreditTotalsDom() {
  const copy = scheduleCopy();
  const entries = appState.scheduleDraft?.creditEntries || [];
  const members = creditTeamMembers();
  const points = entries.reduce((sum, entry) => sum + Number(entry.points || 0), 0);
  const rmb = entries.reduce((sum, entry) => sum + Number(entry.rmb || 0), 0);
  const hours = entries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
  const pointsEl = document.querySelector('[data-credit-total-points]');
  const platformTotalsEl = document.querySelector('[data-credit-platform-totals]');
  const rmbEl = document.querySelector('[data-credit-total-rmb]');
  const hoursEl = document.querySelector('[data-credit-total-hours]');
  const summaryEl = document.querySelector('[data-credit-editor-summary]');
  if (pointsEl) pointsEl.textContent = formatCreditNumber(points);
  if (platformTotalsEl) platformTotalsEl.innerHTML = renderPlatformPointTotals(entries, copy);
  if (rmbEl) rmbEl.textContent = `¥ ${formatCreditNumber(rmb)}`;
  if (hoursEl) hoursEl.textContent = `${formatCreditNumber(hours)} h`;
  if (summaryEl) summaryEl.innerHTML = renderCreditEditorSummary(entries, members, copy);
}

function addEditingEntry(event) {
  event.preventDefault();
  if (!appState.scheduleDraft) return;
  const form = event.currentTarget;
  const data = new FormData(form);
  const date = String(data.get('editingDate') || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('请选择有效日期', 'error');
  const editorUserId = String(data.get('editingEditorUserId') || '').trim();
  const members = creditTeamMembers();
  const editor = members.find((member) => member.userId === editorUserId);
  if (!editor) return toast('请选择项目团队中的成员', 'error');
  const hours = Number(data.get('editingHours')) || 0;
  if (hours <= 0) return toast(`${scheduleCopy().workDurationLabel}必须大于 0`, 'error');
  const entry = {
    id: `editing-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    date,
    editorUserId,
    editorName: editor.name,
    hours,
    note: String(data.get('editingNote') || '').trim()
  };
  appState.scheduleDraft.editingEntries.push(entry);
  render();
  queueScheduleSave(0);
  toast(`${scheduleCopy().workTitle}记录已添加`);
}

function deleteEditingEntry(id) {
  const entry = appState.scheduleDraft?.editingEntries.find((item) => item.id === id);
  if (!entry) return;
  if (!window.confirm(`确定删除「${entry.date} · ${entry.editorName || '项目成员'} · ${formatCreditNumber(entry.hours)} 小时」吗？`)) return;
  appState.scheduleDraft.editingEntries = appState.scheduleDraft.editingEntries.filter((item) => item.id !== id);
  render();
  queueScheduleSave(0);
  toast('人员工时记录已删除');
}

function renderEditingEntryRow(entry, members, copy = scheduleCopy()) {
  return `
    <tr data-editing-entry data-id="${esc(entry.id)}">
      <td><input type="date" data-editing-field="date" value="${esc(entry.date)}" /></td>
      <td><select data-editing-field="editorUserId">${creditEditorOptions(members, entry.editorUserId || '', entry.editorName || '')}</select></td>
      <td><div class="credit-number-input hours"><input type="number" min="0" step="0.5" data-editing-field="hours" value="${Number(entry.hours) || 0}" /><span>h</span></div></td>
      <td><input data-editing-field="note" value="${esc(entry.note || '')}" placeholder="${esc(copy.workNotePlaceholder)}" /></td>
      <td><button class="icon-button danger" type="button" data-action="delete-editing-entry" data-id="${esc(entry.id)}" title="删除记录">${icon('trash')}</button></td>
    </tr>
  `;
}

function renderEditingUsageSection(draft) {
  const copy = scheduleCopy();
  const entries = [...(draft.editingEntries || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const totalHours = entries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
  const members = creditTeamMembers();
  const defaultEditor = members.find((member) => member.userId === appState.user?.id && ['editor', 'producer', 'director'].includes(member.professionalRole)) || members[0] || null;
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const defaultDate = draft.days.some((day) => day.date === todayIso) ? todayIso : draft.startDate;
  return `
    <section class="credit-usage-panel editing-usage-panel">
      <header class="credit-usage-head">
        <div>
          <span class="eyebrow">SECONDARY TABLE · ${esc(copy.workEyebrow)}</span>
          <h2>${esc(copy.workTitle)}</h2>
          <p>${esc(copy.workDescription)} 该表与项目排期和消耗记录一起保存。</p>
        </div>
        <div class="credit-total-cards">
          <div><span>人员总工时</span><strong data-editing-total-hours>${formatCreditNumber(totalHours)} h</strong></div>
        </div>
      </header>

      <form id="editing-entry-form" class="credit-entry-form editing-entry-form">
        <label><span>日期</span><input name="editingDate" type="date" value="${esc(defaultDate)}" required /></label>
        <label class="credit-editor-field"><span>编辑人</span><select name="editingEditorUserId" required>${creditEditorOptions(members, defaultEditor?.userId || '')}</select></label>
        <label><span>${esc(copy.workDurationLabel)}</span><div class="hours-input"><input name="editingHours" type="number" min="0" step="0.5" placeholder="0" required /><b>h</b></div></label>
        <label class="credit-note-field"><span>备注</span><input name="editingNote" placeholder="${esc(copy.workNotePlaceholder)}" /></label>
        <button class="button button-primary compact" type="submit">${icon('plus')} 添加记录</button>
      </form>

      <div class="credit-table-wrap">
        <table class="credit-table editing-table">
          <thead><tr><th>日期</th><th>项目成员</th><th>${esc(copy.workDurationLabel)}</th><th>备注</th><th></th></tr></thead>
          <tbody>
            ${entries.length ? entries.map((entry) => renderEditingEntryRow(entry, members, copy)).join('') : `<tr><td colspan="5" class="credit-empty">${esc(copy.workEmpty)}</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function updateEditingTotalsDom() {
  const entries = appState.scheduleDraft?.editingEntries || [];
  const hours = entries.reduce((sum, entry) => sum + Number(entry.hours || 0), 0);
  const el = document.querySelector('[data-editing-total-hours]');
  if (el) el.textContent = `${formatCreditNumber(hours)} h`;
}

function updateScheduleStatusDom() {
  const el = document.querySelector('[data-schedule-status]');
  if (!el) return;
  el.className = `schedule-save-pill ${appState.scheduleSaveStatus}`;
  const text = appState.scheduleSaveStatus === 'saving'
    ? '自动保存中…'
    : appState.scheduleSaveStatus === 'error'
      ? '保存失败'
      : '已自动保存';
  el.innerHTML = `<i></i>${text}${appState.scheduleSavedAt ? ` · ${formatTime(appState.scheduleSavedAt)}` : ''}`;
}

function applyScheduleStageStyle(index, stageKey) {
  const dayEl = document.querySelector(`[data-schedule-day][data-index="${index}"]`);
  if (!dayEl) return;
  const stage = scheduleStage(stageKey);
  dayEl.style.setProperty('--stage-bg', stage.color);
  dayEl.style.setProperty('--stage-text', stage.text);
  dayEl.style.setProperty('--stage-border', `${stage.text}22`);
}

function queueScheduleSave(delay = 700) {
  if (appState.scheduleSaveTimer) clearTimeout(appState.scheduleSaveTimer);
  appState.scheduleSaveStatus = 'saving';
  updateScheduleStatusDom();
  appState.scheduleSaveTimer = setTimeout(() => {
    saveScheduleDraft(false);
  }, delay);
}

async function saveScheduleDraft(rerender = false) {
  if (!appState.scheduleDraft || !appState.project) return;
  if (appState.scheduleSaveTimer) {
    clearTimeout(appState.scheduleSaveTimer);
    appState.scheduleSaveTimer = null;
  }
  appState.scheduleSaveStatus = 'saving';
  updateScheduleStatusDom();
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/schedule`, {
      method: 'PUT',
      body: JSON.stringify(appState.scheduleDraft)
    });
    appState.scheduleDraft = payload.schedule;
    appState.project.schedule = payload.schedule;
    appState.scheduleSaveStatus = 'saved';
    appState.scheduleSavedAt = payload.schedule.updatedAt;
    updateScheduleStatusDom();
    if (rerender) render();
  } catch (error) {
    appState.scheduleSaveStatus = 'error';
    updateScheduleStatusDom();
    toast(error.message, 'error');
  }
}

function resizeScheduleDraft(startDate, weekCount) {
  const start = parseScheduleDate(startDate);
  const count = Math.max(1, Math.min(12, Number(weekCount) || 4));
  const existing = appState.scheduleDraft.days || [];
  const days = Array.from({ length: count * 7 }, (_, index) => {
    const source = existing[index] || {};
    const stages = normalizedScheduleStages(source);
    return {
      date: scheduleDateOnly(addScheduleDays(start, index)),
      stage: stages[0] || '',
      stages,
      detail: source.detail || '',
      note: source.note || ''
    };
  });
  appState.scheduleDraft = {
    ...appState.scheduleDraft,
    startDate,
    weekCount: count,
    days
  };
}

function applyStandardScheduleTemplate() {
  if (!appState.scheduleDraft) return;
  const plan = schedulePlanForProject();
  const copy = scheduleCopy();
  const hasContent = appState.scheduleDraft.days.some((day) => normalizedScheduleStages(day).length || day.detail || day.note);
  if (hasContent && !window.confirm(`套用${copy.templateLabel.replace('套用', '')}会覆盖当前 4 周内的阶段和节点内容，是否继续？`)) return;
  resizeScheduleDraft(appState.scheduleDraft.startDate, 4);
  appState.scheduleDraft.days = appState.scheduleDraft.days.map((day, index) => {
    const item = plan[index];
    return item ? { ...day, stage: item[0], stages: [item[0]], detail: item[1], note: item[2] } : day;
  });
  render();
  queueScheduleSave(0);
  toast(`已套用${copy.templateLabel.replace('套用', '')}`);
}

function clearScheduleContent() {
  if (!appState.scheduleDraft) return;
  if (!window.confirm('确定清空当前排期中的所有阶段、节点和备注吗？日期会保留。')) return;
  appState.scheduleDraft.days = appState.scheduleDraft.days.map((day) => ({ ...day, stage: '', stages: [], detail: '', note: '' }));
  render();
  queueScheduleSave(0);
  toast('排期内容已清空');
}

async function exportScheduleExcel() {
  if (!appState.project) return;
  if (!canExportSchedule()) return toast('当前身份不能导出项目排期 Excel', 'error');
  try {
    await saveScheduleDraft(false);
    if (appState.scheduleSaveStatus === 'error') throw new Error('排期保存失败，未导出 Excel');
    const response = await fetch(`/api/projects/${encodeURIComponent(appState.project.id)}/schedule/export.xlsx`);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || `导出失败 (${response.status})`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${appState.project.title}-项目排期与消耗.xlsx`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Excel 文件已导出');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function exportScheduleCsv() {
  if (!appState.scheduleDraft) return;
  const copy = scheduleCopy();
  const rows = [['日期', '星期', '阶段', '节点 / 交付物', '备注']];
  appState.scheduleDraft.days.forEach((day) => {
    const info = scheduleDateParts(day.date);
    rows.push([day.date, info.weekday, normalizedScheduleStages(day).map((stage) => scheduleStage(stage).label).join(' / '), day.detail || '', day.note || '']);
  });
  rows.push([]);
  rows.push([copy.creditTitle, copy.platformLabel, copy.pointsLabel, copy.costLabel, '备注']);
  const creditEntries = [...(appState.scheduleDraft.creditEntries || [])].sort((a, b) => a.date.localeCompare(b.date));
  creditEntries.forEach((entry) => {
    rows.push([entry.date, entry.platform || '', Number(entry.points) || 0, Number(entry.rmb) || 0, entry.note || '']);
  });
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${appState.project.title}-项目排期.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* Characters */
function renderCharacters() {
  const project = appState.project;
  if (!project) return renderProjects();
  const characters = project.characters || [];
  const episodes = project.episodes || [];
  return `
    <div>
      <header class="page-head">
        <div>
          <span class="eyebrow">CHARACTER BIBLE · ${esc(project.title)}</span>
          <h1>人物档案</h1>
          <p>这里的每个人物只属于「${esc(project.title)}」项目。其他项目看不到这些人物和图片。</p>
        </div>
        <div class="page-head-actions"><button class="button button-primary" data-action="add-character">${icon('plus')} 新建人物</button></div>
      </header>

      <div class="toolbar">
        <label class="search-field"><span data-icon="search"></span><input type="search" placeholder="搜索人物、身份、标签……" data-character-search value="${esc(appState.characterQuery || '')}" /></label>
        <span class="chip muted">${characters.length} 个人物</span>
      </div>

      <div class="character-grid" id="character-grid">
        ${characters.length ? characters.map((character) => renderCharacterCard(character, episodes)).join('') : `
          <div class="empty-state" style="grid-column:1/-1"><div><strong>这个项目还没有人物</strong>先建立一个角色档案。</div></div>
        `}
      </div>
      <div id="character-no-results" class="empty-state" hidden style="margin-top:16px"><div><strong>没有匹配的人物</strong>换一个关键词试试。</div></div>
    </div>
  `;
}

function renderCharacterCard(character, episodes) {
  const linkedEpisodes = episodes.filter((episode) => (character.episodeIds || []).includes(episode.id));
  const images = characterImages(character);
  const coverImage = images[0] || character.primaryImageUrl || '';
  const searchText = [character.name, character.role, character.species, character.description, ...(character.tags || [])].join(' ').toLowerCase();
  return `
    <article class="character-card" data-character-item data-search="${esc(searchText)}">
      <div class="character-image-wrap">
        <span class="character-role chip accent">${esc(character.role || '人物')}</span>
        <button class="character-cover-button" type="button" data-action="open-character-gallery" data-id="${esc(character.id)}" data-url="${esc(coverImage)}" aria-label="查看 ${esc(character.name)} 的全部图片">
          <img src="${esc(imageOrPlaceholder(coverImage))}" alt="${esc(character.name)}" loading="lazy" />
        </button>
        <span class="character-image-count">${formatNumber(images.length)} 张</span>
        <div class="character-name"><h2>${esc(character.name)}</h2><span>${esc([character.species, character.age].filter(Boolean).join(' · ') || '角色档案')}</span></div>
      </div>
      ${images.length ? `<div class="character-thumbnail-strip">
        ${images.map((url, index) => `<div class="character-thumbnail-item">
          <button type="button" class="character-thumbnail-open" data-action="open-character-gallery" data-id="${esc(character.id)}" data-url="${esc(url)}" title="查看第 ${index + 1} 张图片"><img src="${esc(url)}" alt="" loading="lazy" /></button>
          <button type="button" class="character-thumbnail-delete" data-action="delete-character-image" data-id="${esc(character.id)}" data-url="${esc(url)}" title="删除这张图片">×</button>
        </div>`).join('')}
      </div>` : ''}
      <div class="character-copy">
        <p>${esc(character.description || character.visualNotes || '尚未填写人物描述。')}</p>
        <div class="character-chips">
          ${(character.tags || []).slice(0, 3).map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}
          ${linkedEpisodes.slice(0, 1).map((episode) => `<span class="chip teal">第 ${formatNumber(episode.number)} 集</span>`).join('')}
        </div>
        <div class="character-actions">
          <span class="table-muted">${linkedEpisodes.length} 集关联</span>
          <div class="character-card-actions">
            <label class="text-button character-inline-upload">${icon('upload')} 上传多图<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" data-character-upload="${esc(character.id)}" /></label>
            ${coverImage ? `<button class="text-button" data-action="download-character-image" data-url="${esc(coverImage)}" data-name="${esc(character.name)}">${icon('download')} 下载封面</button>` : ''}
            <button class="text-button" data-action="edit-character" data-id="${esc(character.id)}">${icon('edit')} 编辑</button>
            <button class="text-button" data-action="delete-character" data-id="${esc(character.id)}" style="color:var(--danger)">${icon('trash')}</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

/* Draw / video assets by episode */
function formatFileSize(bytes) {
  const value = Number(bytes) || 0;
  if (value >= 1024 ** 3) return `${(value / 1024 ** 3).toFixed(2)} GB`;
  if (value >= 1024 ** 2) return `${(value / 1024 ** 2).toFixed(1)} MB`;
  if (value >= 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${value} B`;
}

function renderDrawAssets() {
  if (isLiveAiProject()) return renderLiveAiDrawAssets();
  const project = appState.project;
  if (!project) return renderProjects();
  const library = appState.drawLibrary;
  if (!library || appState.drawLoading) {
    return `<div class="empty-state"><div><strong>正在读取抽卡素材库</strong><span>正在按剧集创建文件夹并检查外置机械硬盘…</span></div></div>`;
  }
  const folders = library.folders || [];
  const totalVideos = Number(library.totalVideos) || 0;
  return `
    <div class="draw-assets-page">
      <header class="page-head draw-assets-head">
        <div>
          <span class="eyebrow">DRAW VIDEO LIBRARY · ${esc(project.title)}</span>
          <h1>抽卡素材库</h1>
          <p>文件夹根据当前剧集自动创建。每个剧集可上传多个视频，支持拖拽、预览、单视频下载和整个文件夹下载；文件夹删除仅限导演、制片、管理组和管理员。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-primary compact" data-action="open-draw-batch-download">${icon('download')} 多选下载</button>
          <button class="button button-ghost compact" data-action="refresh-draw-assets">${icon('users')} 刷新素材库</button>
        </div>
      </header>
      <section class="draw-storage-banner ${library.storage?.externalAvailable ? 'external' : 'local'}">
        <span class="draw-storage-icon">${icon('folder')}</span>
        <div>
          <strong>${library.storage?.externalAvailable ? '外置机械硬盘已连接' : '外置机械硬盘未连接，使用本机回退存储'}</strong>
          <p>${library.storage?.externalAvailable ? `新上传视频保存至：${esc(library.storage.externalPath)}` : '新上传视频将保存到本机 data/draw-assets，重新连接外置硬盘不影响已上传文件。'}</p>
        </div>
      </section>
      <section class="draw-library-summary">
        <div><span>剧集文件夹</span><strong>${formatNumber(folders.length)}</strong></div>
        <div><span>视频总数</span><strong>${formatNumber(totalVideos)}</strong></div>
        <div><span>项目剧集</span><strong>${formatNumber(project.episodes.length)}</strong></div>
        <div><span>删除权限</span><strong>${library.canDelete ? '可删除' : '仅查看/上传'}</strong></div>
      </section>
      <div class="draw-folder-grid">
        ${folders.length ? folders.map(renderDrawFolderCard).join('') : '<div class="empty-state" style="grid-column:1/-1"><div><strong>当前项目还没有剧集</strong>导入或新建剧集后会自动生成抽卡素材文件夹。</div></div>'}
      </div>
    </div>
  `;
}

function folderUploadStateMeta(state) {
  if (state === 'complete') return { className: 'complete', label: '已全部上传' };
  if (state === 'updated') return { className: 'updated', label: '有素材更新' };
  return { className: 'pending', label: '待确认全部上传' };
}

function drawBatchStateMeta(state) {
  if (state === 'complete') return { className: 'complete', label: '已全部上传' };
  if (state === 'updated') return { className: 'updated', label: '有更新' };
  return { className: 'pending', label: '待上传' };
}

function drawBatchStateHtml(state) {
  const meta = drawBatchStateMeta(state);
  return `<span class="folder-upload-state ${meta.className}"><i></i>${esc(meta.label)}</span>`;
}

function renderDrawFolderCard(folder) {
  const library = appState.drawLibrary;
  const previewVideo = folder.videos?.[0];
  const stateMeta = folderUploadStateMeta(folder.uploadState);
  return `
    <article class="draw-folder-card ${folder.hasNew ? 'has-new' : ''} folder-state-${stateMeta.className}" data-draw-folder-card="${esc(folder.episodeId)}">
      <button class="draw-folder-main" type="button" data-action="open-draw-folder" data-id="${esc(folder.episodeId)}">
        <span class="draw-folder-visual">${previewVideo ? icon('film') : icon('folder')}<b>${formatNumber(folder.videoCount)}</b></span>
        <span class="draw-folder-copy">
          <small>EPISODE ${formatNumber(folder.episodeNumber)}</small>
          <strong>${esc(folder.folderName)}</strong>
          <span>${folder.videoCount ? `${formatNumber(folder.videoCount)} 个视频 · 点击预览` : '空文件夹 · 点击上传视频'}</span>
        </span>
        <span class="project-enter-arrow">${icon('arrow')}</span>
      </button>
      <footer>
        <span class="folder-upload-state ${stateMeta.className}"><i></i>${esc(stateMeta.label)}</span>
        <div>
          ${folder.hasNew ? `<span class="draw-new-asset-badge" data-draw-new-badge>${icon('spark')}有新素材上传${folder.newVideoCount > 1 ? ` · ${folder.newVideoCount}` : ''}</span>` : ''}
          ${folder.uploadState === 'pending' && folder.videoCount ? `<button class="text-button" data-action="complete-draw-folder" data-id="${esc(folder.episodeId)}">${icon('check')} 完全上传</button>` : ''}
          ${folder.videoCount ? `<button class="text-button" data-action="download-draw-folder" data-id="${esc(folder.episodeId)}">${icon('download')} 下载文件夹</button>` : ''}
          ${library?.canDelete ? `<button class="text-button danger-text" data-action="delete-draw-folder" data-id="${esc(folder.episodeId)}">${icon('trash')} 删除文件夹</button>` : ''}
        </div>
      </footer>
    </article>
  `;
}

async function uploadDrawVideoFile(episodeId, file, onProgress, folderUserId = '') {
  if (!appState.project) throw new Error('项目不存在');
  const query = new URLSearchParams({ episodeId });
  if (folderUserId) query.set('folderUserId', folderUserId);
  const payload = await uploadWithProgress(
    `/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/upload?${query.toString()}`,
    file,
    onProgress
  );
  return payload.video;
}

function renderDrawVideoCard(video, episodeId, folderUserId = '') {
  return `
    <article class="draw-video-card">
      <video controls preload="metadata" src="${esc(video.url)}"></video>
      <div class="draw-video-copy">
        <strong>${esc(video.originalName)}</strong>
        <span>${formatFileSize(video.size)} · ${esc(video.storageLabel)} · ${formatDate(video.createdAt, true)}</span>
      </div>
      <div class="draw-video-actions">
        <a class="button button-ghost compact" href="${esc(video.downloadUrl)}" download>${icon('download')} 下载视频</a>
        ${video.canDelete ? `<button class="button button-danger compact" type="button" data-action="delete-draw-video" data-id="${esc(video.id)}" data-episode-id="${esc(episodeId)}" data-folder-user-id="${esc(folderUserId)}">${icon('trash')} 删除视频</button>` : ''}
      </div>
    </article>
  `;
}

function renderDrawMemberFolderCard(memberFolder, episodeId) {
  const preview = memberFolder.videos?.[0];
  return `
    <article class="draw-member-folder-card ${memberFolder.hasNew ? 'has-new' : ''}" data-draw-member-folder="${esc(memberFolder.userId)}">
      <button class="draw-member-folder-main" type="button" data-action="open-draw-member-folder" data-id="${esc(episodeId)}" data-user-id="${esc(memberFolder.userId)}">
        <span class="draw-member-folder-icon">${icon('folder')}<b>${formatNumber(memberFolder.videoCount)}</b></span>
        <span class="draw-member-folder-copy">
          <small>${esc(memberFolder.roleLabel)}</small>
          <strong>${esc(memberFolder.name)}</strong>
          <span>${memberFolder.videoCount ? `${formatNumber(memberFolder.videoCount)} 个视频 · 点击进入上传` : '空文件夹 · 点击上传视频'}</span>
        </span>
        ${preview ? `<video class="draw-member-folder-thumb" muted preload="metadata" src="${esc(preview.url)}"></video>` : ''}
        <span class="project-enter-arrow">${icon('arrow')}</span>
      </button>
      <footer>
        <span class="chip ${memberFolder.canUpload ? 'accent' : 'muted'}">${memberFolder.canUpload ? '可上传' : '只读'}</span>
        ${memberFolder.hasNew ? `<span class="draw-new-asset-badge">${icon('spark')} 有新素材</span>` : ''}
      </footer>
    </article>
  `;
}

function clearDrawFolderUnreadDom(episodeId) {
  const card = document.querySelector(`[data-draw-folder-card="${CSS.escape(episodeId)}"]`);
  card?.classList.remove('has-new');
  card?.querySelector('[data-draw-new-badge]')?.remove();
}

async function markDrawFolderRead(episodeId) {
  const folder = appState.drawLibrary?.folders?.find((item) => item.episodeId === episodeId);
  if (!folder || (!folder.hasNew && folder.uploadState !== 'updated')) return;
  const previousNewCount = folder.newVideoCount || 0;
  const previousUploadState = folder.uploadState;
  folder.hasNew = false;
  folder.newVideoCount = 0;
  clearDrawFolderUnreadDom(episodeId);
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/folders/${encodeURIComponent(episodeId)}/read`, { method: 'POST' });
    if (payload.uploadState) folder.uploadState = payload.uploadState;
    if (folder.uploadState !== previousUploadState && appState.view === 'draw-assets') render();
  } catch (error) {
    folder.hasNew = true;
    folder.newVideoCount = previousNewCount;
    folder.uploadState = previousUploadState;
    if (appState.view === 'draw-assets') render();
    toast(`新素材已读状态同步失败：${error.message}`, 'error');
  }
}

function openDrawFolder(episodeId) {
  const library = appState.drawLibrary;
  const folder = library?.folders?.find((item) => item.episodeId === episodeId);
  if (!folder) return toast('抽卡素材文件夹不存在', 'error');
  const stateMeta = folderUploadStateMeta(folder.uploadState);
  showModal({
    title: folder.folderName,
    subtitle: library.storage?.externalAvailable ? '外置机械硬盘已连接，新上传视频优先保存到外置机械硬盘。' : '外置机械硬盘未连接，新上传视频会自动保存到本机回退目录。',
    submitLabel: '关闭',
    wide: true,
    body: `
      <div class="draw-folder-detail" data-draw-folder-detail data-episode-id="${esc(episodeId)}">
        <div class="draw-folder-toolbar">
          <div class="draw-member-folder-note">
            <span>${icon('users')}</span>
            <div><strong>按抽卡老师和导演自动建立个人文件夹</strong><p>进入本人文件夹后上传视频。人员中途加入项目时，这里会自动增加对应文件夹。</p></div>
          </div>
          <div class="draw-folder-toolbar-actions">
            ${folder.canAddMemberFolder ? `<button class="button button-primary compact" type="button" data-action="create-draw-member-folder" data-id="${esc(episodeId)}">${icon('plus')} 添加我的${esc(folder.myMemberRoleLabel || '成员')}文件夹</button>` : folder.myMemberFolderExists ? `<span class="chip accent">我的${esc(folder.myMemberRoleLabel || '成员')}文件夹已创建</span>` : ''}
            ${folder.uploadState === 'pending' && folder.videoCount ? `<button class="button button-primary compact" type="button" data-action="complete-draw-folder" data-id="${esc(episodeId)}">${icon('check')} 完全上传</button>` : ''}
            <span class="folder-upload-state ${stateMeta.className}"><i></i>${esc(stateMeta.label)}</span>
            ${folder.videoCount ? `<button class="button button-ghost compact" type="button" data-action="download-draw-folder" data-id="${esc(episodeId)}">${icon('download')} 下载整个文件夹</button>` : ''}
            ${library.canDelete ? `<button class="button button-danger compact" type="button" data-action="delete-draw-folder" data-id="${esc(episodeId)}">${icon('trash')} 删除文件夹</button>` : '<span class="chip muted">剧集文件夹不能由抽卡或导演删除</span>'}
          </div>
        </div>
        <div class="draw-member-folder-grid">
          ${folder.memberFolders?.length ? folder.memberFolders.map((memberFolder) => renderDrawMemberFolderCard(memberFolder, episodeId)).join('') : '<div class="empty-state" style="grid-column:1/-1"><div><strong>还没有抽卡或导演成员</strong><span>在项目团队中加入抽卡老师或导演后，对应文件夹会自动建立。</span></div></div>'}
        </div>
        ${folder.unassignedVideos?.length ? `
          <div class="draw-unassigned-folder">
            <div class="section-heading"><div><h3>未分配历史素材</h3><p>旧版本上传、尚未归属到个人文件夹的视频。</p></div><span class="chip muted">${formatNumber(folder.unassignedVideos.length)} 个视频</span></div>
            <div class="draw-video-grid">${folder.unassignedVideos.map((video) => renderDrawVideoCard(video, episodeId)).join('')}</div>
          </div>
        ` : ''}
      </div>
    `,
    onSubmit: async () => {}
  });
  void markDrawFolderRead(episodeId);
}

function openDrawMemberFolder(episodeId, userId) {
  const library = appState.drawLibrary;
  const episodeFolder = library?.folders?.find((item) => item.episodeId === episodeId);
  const memberFolder = episodeFolder?.memberFolders?.find((item) => item.userId === userId);
  if (!memberFolder) return toast('成员文件夹不存在', 'error');
  showModal({
    title: `${episodeFolder.folderName} / ${memberFolder.folderName}`,
    subtitle: `${memberFolder.roleLabel} ${memberFolder.name} 的个人素材文件夹。${memberFolder.canUpload ? '你可以在这里上传和管理本人视频。' : '当前身份只能查看。'}`,
    submitLabel: '返回剧集文件夹',
    wide: true,
    body: `
      <div class="draw-member-folder-detail" data-draw-member-folder-detail data-episode-id="${esc(episodeId)}" data-folder-user-id="${esc(userId)}">
        ${memberFolder.canUpload ? `
          <label class="upload-drop draw-video-upload">
            <input type="file" multiple accept="video/mp4,video/webm,video/quicktime,video/x-m4v" data-draw-member-upload="${esc(userId)}" data-episode-id="${esc(episodeId)}" />
            <span class="upload-drop-copy">${icon('upload')}<strong>上传到「${esc(memberFolder.folderName)}」</strong><span>支持 MP4 / WebM / MOV / M4V，单个视频最大 500 MB</span></span>
          </label>
          <div class="upload-progress-card" data-upload-progress hidden>
            <div class="upload-progress-head"><span data-upload-progress-label>准备上传…</span><b data-upload-progress-percent>0%</b></div>
            <div class="upload-progress-track"><i data-upload-progress-fill></i></div>
          </div>
        ` : '<div class="draw-member-folder-readonly">当前文件夹已锁定，只有该抽卡/导演本人或管理员可以上传。</div>'}
        <div class="draw-member-folder-summary"><span>${formatNumber(memberFolder.videoCount)} 个视频</span><span>${esc(memberFolder.roleLabel)}</span><strong>${esc(memberFolder.name)}</strong></div>
        <div class="draw-video-grid">
          ${memberFolder.videos?.length ? memberFolder.videos.map((video) => renderDrawVideoCard(video, episodeId, userId)).join('') : '<div class="empty-state" style="grid-column:1/-1"><div><strong>这个成员文件夹还是空的</strong>上传后会显示在这里。</div></div>'}
        </div>
      </div>
    `,
    onSubmit: async () => {}
  });
  const upload = modalRoot.querySelector('[data-draw-member-upload]');
  upload?.addEventListener('change', async () => {
    const files = [...(upload.files || [])];
    if (!files.length) return;
    const progress = modalRoot.querySelector('[data-upload-progress]');
    try {
      for (const [index, file] of files.entries()) {
        updateUploadProgress(progress, index / files.length * 100, `正在上传 ${index + 1} / ${files.length}：${file.name}`);
        await uploadDrawVideoFile(episodeId, file, (percent) => {
          updateUploadProgress(progress, (index + percent / 100) / files.length * 100, `正在上传 ${index + 1} / ${files.length}：${file.name}`);
        }, userId);
      }
      updateUploadProgress(progress, 100, `已完成上传 ${files.length} 个视频`);
      await loadDrawAssets(appState.project.id);
      closeModal();
      render();
      openDrawMemberFolder(episodeId, userId);
      toast(`已上传 ${files.length} 个视频到 ${memberFolder.folderName}`);
    } catch (error) {
      updateUploadProgress(progress, 0, `上传失败：${error.message}`);
      toast(error.message, 'error');
    }
  });
}

async function createDrawMemberFolder(episodeId) {
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/folders/${encodeURIComponent(episodeId)}/member-folders`, { method: 'POST' });
    await loadDrawAssets(appState.project.id, { silent: true });
    render();
    openDrawFolder(episodeId);
    toast(`已创建个人素材文件夹：${payload.folder.folderName}`);
  } catch (error) {
    toast(error.message === '你已经创建过本集的个人文件夹，不能重复添加' ? '你已经创建过本集文件夹，不能重复添加' : error.message, 'error');
  }
}

async function deleteDrawVideo(videoId, episodeId, folderUserId = '') {
  const video = appState.drawLibrary?.folders
    ?.flatMap((folder) => [
      ...(folder.videos || []),
      ...(folder.memberFolders?.flatMap((member) => member.videos || []) || []),
      ...(folder.unassignedVideos || [])
    ])
    .find((item) => item.id === videoId);
  if (!video || !video.canDelete) return toast('没有删除该视频的权限', 'error');
  if (!window.confirm(`确定删除视频「${video.originalName}」吗？\n\n只会删除视频文件，不会删除剧集文件夹。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/${encodeURIComponent(videoId)}`, { method: 'DELETE' });
    await loadDrawAssets(appState.project.id);
    render();
    if (folderUserId) openDrawMemberFolder(episodeId, folderUserId);
    else openDrawFolder(episodeId);
    toast('视频已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteDrawFolder(episodeId) {
  if (!appState.drawLibrary?.canDelete) return toast('没有删除文件夹权限', 'error');
  const folder = appState.drawLibrary.folders.find((item) => item.episodeId === episodeId);
  if (!folder) return;
  if (!window.confirm(`确定删除「${folder.folderName}」及里面的 ${folder.videoCount} 个视频吗？\n\n此操作会删除视频文件，不能撤销。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/folders/${encodeURIComponent(episodeId)}`, { method: 'DELETE' });
    if (modalRoot.querySelector('.draw-folder-detail')) closeModal();
    await loadDrawAssets(appState.project.id);
    render();
    toast('抽卡素材文件夹已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function completeDrawFolder(episodeId) {
  const folder = appState.drawLibrary?.folders?.find((item) => item.episodeId === episodeId);
  if (!folder) return;
  if (!window.confirm(`确定「${folder.folderName}」中的所有视频都已全部上传完成吗？\n\n确认后文件夹会变成绿色；如果之后又上传新视频，会变成红色并等待剪辑人员查看。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/folders/${encodeURIComponent(episodeId)}/complete`, { method: 'POST' });
    const reopen = Boolean(modalRoot.querySelector(`[data-draw-folder-detail][data-episode-id="${CSS.escape(episodeId)}"]`));
    if (reopen) closeModal();
    await loadDrawAssets(appState.project.id);
    render();
    if (reopen) openDrawFolder(episodeId);
    toast('已确认全部上传完成');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openDrawBatchDownloadModal() {
  const library = appState.drawLibrary;
  const allFolders = (library?.folders || []).filter((folder) => folder.videoCount > 0);
  if (!allFolders.length) return toast('当前项目还没有可下载的抽卡素材', 'error');
  const folders = allFolders.filter((folder) => (
    !folder.downloadedForUser || folder.uploadState === 'updated' || folder.hasNew
  ));
  const downloadedCount = allFolders.length - folders.length;
  if (!folders.length) return toast(`当前账号已下载全部 ${downloadedCount} 个剧集；上传新素材后会自动恢复`, 'success');
  const downloadable = folders;
  const modalToken = `${Date.now()}-${Math.random()}`;
  showModal({
    title: '多选下载抽卡素材',
    subtitle: `按住鼠标左键上下拖动可连续勾选。已下载的剧集会自动隐藏${downloadedCount ? `（当前 ${downloadedCount} 集）` : ''}；剧集上传新素材后会重新出现。`,
    submitLabel: '下载所选文件夹',
    wide: true,
    body: `
      <div class="draw-batch-download" data-draw-batch-download data-modal-token="${esc(modalToken)}">
        <label class="draw-batch-select-all">
          <input type="checkbox" data-draw-select-all />
          <span>全选文件夹</span>
          <small>${downloadable.length} 个可下载文件夹</small>
          <div class="draw-batch-quick-actions">
            <button class="text-button" type="button" data-draw-select-state="complete">全选已全部上传</button>
            <button class="text-button" type="button" data-draw-select-state="updated">全选有更新</button>
          </div>
        </label>
        <div class="upload-progress-card" data-batch-download-progress hidden>
          <div class="upload-progress-head"><span data-upload-progress-label>准备打包下载…</span><b data-upload-progress-percent>0%</b></div>
          <div class="upload-progress-track"><i data-upload-progress-fill></i></div>
        </div>
        <div class="analytics-table-wrap">
          <table class="draw-batch-table">
            <thead><tr><th>选择</th><th>文件夹名称</th><th>视频数量</th><th>上传状态</th></tr></thead>
            <tbody>
              ${folders.map((folder) => `
                <tr class="draw-batch-row" data-draw-batch-row="${esc(folder.episodeId)}" data-draw-batch-state-value="${esc(folder.uploadState)}" aria-selected="false">
                  <td><input class="draw-batch-checkbox" type="checkbox" name="episodeIds" value="${esc(folder.episodeId)}" data-draw-batch-checkbox ${folder.videoCount ? '' : 'disabled'} /></td>
                  <td><strong>${esc(folder.folderName)}</strong></td>
                  <td data-draw-batch-count>${formatNumber(folder.videoCount)}</td>
                  <td data-draw-batch-state>${drawBatchStateHtml(folder.uploadState)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const episodeIds = [...form.querySelectorAll('[data-draw-batch-checkbox]:checked')].map((input) => input.value);
      if (!episodeIds.length) throw new Error('请至少选择一个文件夹');
      const progress = modalRoot.querySelector('[data-batch-download-progress]');
      updateUploadProgress(progress, 0, '正在打包所选文件夹…');
      const blob = await downloadBatchZipWithProgress(
        `/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/folders/download`,
        { episodeIds },
        (percent, loaded, total) => updateUploadProgress(progress, percent, `正在下载 ZIP：${formatFileSize(loaded)} / ${formatFileSize(total)}`)
      );
      updateUploadProgress(progress, 100, 'ZIP 已下载完成');
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${appState.project.title}-抽卡素材批量下载.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      await loadDrawAssets(appState.project.id, { silent: true });
      toast(`已下载 ${episodeIds.length} 个文件夹，下次打开将自动隐藏；有新素材时恢复`);
    }
  });
  const selectAll = modalRoot.querySelector('[data-draw-select-all]');
  const quickButtons = [...modalRoot.querySelectorAll('[data-draw-select-state]')];
  const setRowSelected = (row, checked) => {
    const checkbox = row?.querySelector('[data-draw-batch-checkbox]');
    if (!checkbox || checkbox.disabled) return;
    checkbox.checked = checked;
    row.classList.toggle('is-selected', checked);
    row.setAttribute('aria-selected', String(checked));
  };
  const syncSelectAll = () => {
    if (!selectAll) return;
    const currentCheckboxes = [...modalRoot.querySelectorAll('[data-draw-batch-checkbox]:not(:disabled)')];
    const checked = currentCheckboxes.filter((input) => input.checked).length;
    selectAll.checked = currentCheckboxes.length > 0 && checked === currentCheckboxes.length;
    selectAll.indeterminate = checked > 0 && checked < currentCheckboxes.length;
  };
  selectAll?.addEventListener('change', () => {
    modalRoot.querySelectorAll('[data-draw-batch-row]').forEach((row) => setRowSelected(row, selectAll.checked));
    syncSelectAll();
  });
  modalRoot.querySelectorAll('[data-draw-batch-checkbox]').forEach((input) => input.addEventListener('change', () => {
    input.closest('[data-draw-batch-row]')?.classList.toggle('is-selected', input.checked);
    input.closest('[data-draw-batch-row]')?.setAttribute('aria-selected', String(input.checked));
    syncSelectAll();
  }));
  const batchRows = [...modalRoot.querySelectorAll('[data-draw-batch-row]')];
  let dragState = null;
  const clearDragState = () => {
    if (dragState?.row) dragState.row.classList.remove('is-dragging');
    dragState = null;
    document.removeEventListener('pointermove', handleBatchDrag);
    document.removeEventListener('pointerup', endBatchDrag);
    document.removeEventListener('pointercancel', endBatchDrag);
  };
  const handleBatchDrag = (event) => {
    if (!dragState) return;
    event.preventDefault();
    const targetRow = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-draw-batch-row]');
    if (!targetRow || !modalRoot.contains(targetRow)) return;
    const targetIndex = batchRows.indexOf(targetRow);
    if (targetIndex < 0) return;
    const start = Math.min(dragState.startIndex, targetIndex);
    const end = Math.max(dragState.startIndex, targetIndex);
    for (let index = start; index <= end; index += 1) setRowSelected(batchRows[index], dragState.value);
    syncSelectAll();
  };
  const endBatchDrag = () => clearDragState();
  batchRows.forEach((row, index) => {
    row.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const checkbox = row.querySelector('[data-draw-batch-checkbox]');
      if (!checkbox || checkbox.disabled) return;
      event.preventDefault();
      clearDragState();
      dragState = { startIndex: index, value: !checkbox.checked, row };
      row.classList.add('is-dragging');
      setRowSelected(row, dragState.value);
      syncSelectAll();
      document.addEventListener('pointermove', handleBatchDrag, { passive: false });
      document.addEventListener('pointerup', endBatchDrag, { once: true });
      document.addEventListener('pointercancel', endBatchDrag, { once: true });
    });
  });
  const syncQuickButtons = () => {
    quickButtons.forEach((button) => {
      const state = button.dataset.drawSelectState;
      button.disabled = ![...modalRoot.querySelectorAll(`[data-draw-batch-row][data-draw-batch-state-value="${state}"] [data-draw-batch-checkbox]:not(:disabled)`)].length;
    });
  };
  quickButtons.forEach((button) => button.addEventListener('click', () => {
    const state = button.dataset.drawSelectState;
    modalRoot.querySelectorAll('[data-draw-batch-row]').forEach((row) => {
      setRowSelected(row, row.dataset.drawBatchStateValue === state);
    });
    syncSelectAll();
  }));
  syncQuickButtons();
  const projectId = appState.project.id;
  const timer = setInterval(async () => {
    const panel = modalRoot.querySelector(`[data-draw-batch-download][data-modal-token="${CSS.escape(modalToken)}"]`);
    if (!panel) {
      clearInterval(timer);
      return;
    }
    try {
      await loadDrawAssets(projectId, { silent: true });
      const latestFolders = new Map((appState.drawLibrary?.folders || []).map((folder) => [folder.episodeId, folder]));
      panel.querySelectorAll('[data-draw-batch-row]').forEach((row) => {
        const folder = latestFolders.get(row.dataset.drawBatchRow);
        if (!folder) return;
        row.querySelector('[data-draw-batch-state]').innerHTML = drawBatchStateHtml(folder.uploadState);
        row.querySelector('[data-draw-batch-count]').textContent = formatNumber(folder.videoCount);
        row.querySelector('[data-draw-batch-checkbox]').disabled = !folder.videoCount;
        row.dataset.drawBatchStateValue = folder.uploadState || 'pending';
        if (folder.downloadedForUser && folder.uploadState !== 'updated' && !folder.hasNew) row.remove();
      });
      syncSelectAll();
      syncQuickButtons();
    } catch {
      // Keep the current statuses visible when a background refresh fails.
    }
  }, 3000);
}

function downloadDrawFolder(episodeId) {
  if (!appState.project) return;
  window.location.href = `/api/projects/${encodeURIComponent(appState.project.id)}/draw-assets/folders/${encodeURIComponent(episodeId)}/download`;
}

/* Final film database */
function renderFinalFilmVideoCard(video) {
  const openCount = Number(video.openReviewCount) || 0;
  const totalCount = Number(video.reviewCommentCount) || 0;
  return `
    <article class="final-video-card ${openCount ? 'has-feedback' : ''}" data-final-video-id="${esc(video.id)}">
      <div class="final-video-preview">
        <video controls preload="metadata" src="${esc(video.url)}"></video>
        <span class="final-version-badge">${esc(video.versionLabel)}</span>
        <button class="final-review-enter" type="button" data-action="open-final-review" data-id="${esc(video.id)}" title="进入逐帧审片台">
          ${icon('edit')} 逐帧审片
        </button>
      </div>
      <div class="final-video-copy">
        <strong title="${esc(video.fileName)}">${esc(video.fileName)}</strong>
        <span>${formatFileSize(video.size)} · ${esc(video.storageLabel)} · ${formatDate(video.createdAt, true)}</span>
        <small>${video.frameRate || 25} FPS · 原始文件：${esc(video.originalName)}</small>
      </div>
      <div class="final-video-uploader">剪辑：<strong>${esc(video.uploaderName || '未记录')}</strong></div>
      <div class="final-review-summary ${openCount ? 'has-open' : ''}">
        <span><b>${formatNumber(openCount)}</b> 条待处理</span>
        <span>${formatNumber(totalCount)} 条逐帧批注</span>
        ${openCount ? '<strong>抽卡 / 剪辑待返修</strong>' : '<strong>暂无待处理意见</strong>'}
      </div>
      ${video.feedback ? `<details class="final-legacy-feedback"><summary>历史整体批注</summary><p>${esc(video.feedback)}</p></details>` : ''}
      <div class="final-video-actions">
        <button class="button button-primary compact" type="button" data-action="open-final-review" data-id="${esc(video.id)}">${icon('edit')} 进入逐帧审片台</button>
        <a class="button button-ghost compact" href="${esc(video.downloadUrl)}" download>${icon('download')} 下载成片</a>
        ${appState.finalFilmLibrary?.canDeleteVideos ? `<button class="button button-danger compact" type="button" data-action="delete-final-video" data-id="${esc(video.id)}" data-type="${esc(video.type || 'complete')}">${icon('trash')} 删除视频</button>` : ''}
      </div>
    </article>
  `;
}

function renderFinalFolderCard(folder) {
  const library = appState.finalFilmLibrary;
  const latestVideo = folder.videos?.[0];
  const stateMeta = folderUploadStateMeta(folder.uploadState);
  return `
    <article class="final-folder-card final-type-${esc(folder.type || 'complete')} folder-state-${stateMeta.className} ${folder.openReviewCount || folder.feedbackCount ? 'has-feedback' : ''}" data-final-folder-type="${esc(folder.type || 'complete')}">
      <button class="final-folder-main" type="button" data-action="open-final-folder" data-id="${esc(folder.episodeId)}" data-type="${esc(folder.type || 'complete')}">
        <span class="final-folder-visual">${icon('film')}<b>${folder.latestVersion ? `v${folder.latestVersion}` : '0'}</b></span>
        <span class="final-folder-copy">
          <small>EPISODE ${formatNumber(folder.episodeNumber)} ${folder.openReviewCount ? `<b class="final-feedback-count">${formatNumber(folder.openReviewCount)} 条待处理审片</b>` : folder.reviewCommentCount ? `<b class="final-feedback-count is-clear">${formatNumber(folder.reviewCommentCount)} 条已处理批注</b>` : ''}</small>
          <strong>${esc(folder.folderName)}</strong>
          <span>${folder.videoCount ? `${formatNumber(folder.videoCount)} 个版本 · 最新 v${folder.latestVersion}` : '空文件夹 · 点击上传成片'}</span>
        </span>
        <span class="project-enter-arrow">${icon('arrow')}</span>
      </button>
      <footer>
        <span class="folder-upload-state ${stateMeta.className}"><i></i>${esc(stateMeta.label)}</span>
        <div>
          ${folder.videoCount ? `<button class="text-button" data-action="download-final-folder" data-id="${esc(folder.episodeId)}" data-type="${esc(folder.type || 'complete')}">${icon('download')} 下载文件夹</button>` : ''}
          ${library?.canDelete ? `<button class="text-button danger-text" data-action="delete-final-folder" data-id="${esc(folder.episodeId)}" data-type="${esc(folder.type || 'complete')}">${icon('trash')} 删除文件夹</button>` : ''}
        </div>
      </footer>
    </article>
  `;
}

function finalLibrarySections(library = appState.finalFilmLibrary) {
  if (library?.sections?.length) return library.sections;
  return [{
    type: 'complete',
    label: '完整版成片',
    masterFolderName: '成片总文件夹',
    videoCount: library?.totalVideos || 0,
    latestVideoCount: library?.masterFolder?.videoCount || 0,
    folders: library?.folders || [],
    masterFolder: library?.masterFolder || { type: 'complete', folderName: '成片总文件夹', videoCount: 0, videos: [] }
  }];
}

function saveFinalCollapsedTypes() {
  try {
    localStorage.setItem('znee:final-collapsed-types', JSON.stringify([...appState.finalCollapsedTypes]));
  } catch {}
}

function toggleFinalFilmType(type) {
  if (appState.finalCollapsedTypes.has(type)) appState.finalCollapsedTypes.delete(type);
  else appState.finalCollapsedTypes.add(type);
  saveFinalCollapsedTypes();
  render();
}

function renderFinalTypeSection(section) {
  const collapsed = appState.finalCollapsedTypes.has(section.type);
  const master = section.masterFolder || { type: section.type, folderName: section.masterFolderName, videoCount: 0, videos: [] };
  return `
    <section class="final-type-section final-type-${esc(section.type)} ${collapsed ? 'is-collapsed' : ''}" data-final-type-section="${esc(section.type)}">
      <header class="final-type-section-head">
        <button class="final-type-toggle" type="button" data-action="toggle-final-type" data-type="${esc(section.type)}" aria-expanded="${collapsed ? 'false' : 'true'}">
          <span class="final-type-chevron">${icon('arrow')}</span>
          <span class="final-type-title">
            <small>${section.type === 'complete' ? 'COMPLETE CUT' : section.type === 'clean' ? 'CLEAN CUT' : 'PURE CUT'}</small>
            <strong>${esc(section.label)}</strong>
          </span>
          <span class="final-type-stats">${formatNumber(section.folders?.length || 0)} 个剧集文件夹 · ${formatNumber(section.videoCount || 0)} 个版本 · ${formatNumber(section.openReviewCount || 0)} 条待处理审片 · 最新汇总 ${formatNumber(master.videoCount || 0)}</span>
          <span class="chip muted">${collapsed ? '已折叠' : '点击折叠'}</span>
        </button>
      </header>
      <div class="final-type-section-body">
        <article class="final-master-card">
          <button class="final-master-main" type="button" data-action="open-final-master" data-type="${esc(section.type)}">
            <span class="final-master-icon">${icon('folder')}<b>${formatNumber(master.videoCount || 0)}</b></span>
            <span class="final-folder-copy">
              <small>MASTER COLLECTION</small>
              <strong>${esc(master.folderName || section.masterFolderName)}</strong>
              <span>只汇总${esc(section.label)}中每一集当前最后一个版本，历史版本保留在对应剧集文件夹中。</span>
            </span>
            <span class="project-enter-arrow">${icon('arrow')}</span>
          </button>
          <footer>
            <span>每集最新${esc(section.label)}汇总</span>
            <div>${master.videoCount ? `<button class="text-button" data-action="download-final-master" data-type="${esc(section.type)}">${icon('download')} 下载${esc(master.folderName || section.masterFolderName)}</button>` : ''}</div>
          </footer>
        </article>
        <div class="final-folder-grid">
          ${section.folders?.length ? section.folders.map(renderFinalFolderCard).join('') : '<div class="empty-state" style="grid-column:1/-1"><div><strong>当前类型还没有剧集文件夹</strong>先建立剧集，或检查该类型文件夹是否已删除。</div></div>'}
        </div>
      </div>
    </section>
  `;
}

function renderFinalSupplementSection(folder) {
  const collapsed = appState.finalCollapsedTypes.has('supplement');
  const canDeleteSupplement = Boolean(appState.finalFilmLibrary?.canDeleteSupplement);
  const categories = [
    { key: 'psd', label: 'PSD / PSB 文件', files: folder.psd || [] },
    { key: 'image', label: '图片文件', files: folder.image || [] }
  ];
  const renderSupplementFile = (category, asset) => {
    const content = category.key === 'image'
      ? `<button class="final-supplement-file final-supplement-preview" type="button" data-action="preview-image" data-url="${esc(asset.url)}" data-name="${esc(asset.originalName)}"><img class="final-supplement-thumb" src="${esc(asset.url)}" alt="" loading="lazy" /><span>${esc(asset.originalName)}</span><small>${formatFileSize(asset.size)} · 点击预览</small>${icon('image')}</button>`
      : `<a class="final-supplement-file" href="${esc(asset.downloadUrl)}" download><span>${esc(asset.originalName)}</span><small>${formatFileSize(asset.size)} · ${formatDate(asset.createdAt, true)}</small>${icon('download')}</a>`;
    return `<div class="final-supplement-asset">${content}${canDeleteSupplement ? `<button class="final-supplement-delete" type="button" data-action="delete-final-supplement" data-id="${esc(asset.id)}" data-name="${esc(asset.originalName)}" title="删除 ${esc(asset.originalName)}">${icon('trash')}</button>` : ''}</div>`;
  };
  return `
    <section class="final-type-section final-type-supplement ${collapsed ? 'is-collapsed' : ''}" data-final-type-section="supplement">
      <header class="final-type-section-head">
        <button class="final-type-toggle" type="button" data-action="toggle-final-type" data-type="supplement" aria-expanded="${collapsed ? 'false' : 'true'}">
          <span class="final-type-chevron">${icon('arrow')}</span>
          <span class="final-type-title"><small>COVER & EDIT SCREENS</small><strong>封面格式与剪辑页面截图</strong></span>
          <span class="final-type-stats">PSD / PSB ${formatNumber((folder.psd || []).length)} 个 · 图片 ${formatNumber((folder.image || []).length)} 个</span>
          <span class="chip muted">${collapsed ? '已折叠' : '点击折叠'}</span>
        </button>
      </header>
      <div class="final-type-section-body">
        <div class="final-supplement-grid">
          ${categories.map((category) => `
            <article class="final-supplement-card">
              <header><div><small>${category.key === 'psd' ? 'PSD / PSB SOURCE' : 'IMAGE REFERENCE'}</small><h3>${category.label}</h3></div><span class="chip muted">${formatNumber(category.files.length)} 个文件</span></header>
              <label class="upload-drop final-supplement-upload">
                <input type="file" multiple ${category.key === 'psd' ? 'accept=".psd,.psb"' : 'accept="image/png,image/jpeg,image/webp,image/gif"'} data-final-supplement-upload="${category.key}" data-max-file-size="10737418240" />
                <span class="upload-drop-copy">${icon('upload')}<strong>上传${category.label}</strong><span>${category.key === 'psd' ? '支持 .psd / .psb，单个文件可超过 300 MB，最大 10 GB' : '支持 PNG / JPG / WebP / GIF，单个文件最大 10 GB'}</span></span>
              </label>
              <div class="final-supplement-actions">
                ${category.files.length ? `<button class="button button-ghost compact" type="button" data-action="download-final-supplement" data-category="${category.key}">${icon('download')} 下载全部${category.label}</button>` : ''}
              </div>
              <div class="final-supplement-files">
                ${category.files.length ? category.files.map((asset) => renderSupplementFile(category, asset)).join('') : '<div class="final-supplement-empty">还没有上传文件</div>'}
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function bindFinalSupplementUploads() {
  viewRoot.querySelectorAll('[data-final-supplement-upload]').forEach((input) => {
    input.addEventListener('change', async () => {
      const category = input.dataset.finalSupplementUpload;
      const files = [...(input.files || [])];
      if (!files.length) return;
      for (const file of files) {
        const task = createBackgroundUploadTask(`${category === 'psd' ? 'PSD / PSB 文件' : '图片文件'} · 上传`, file);
        try {
          await uploadWithProgress(
            `/api/projects/${encodeURIComponent(appState.project.id)}/final-films/supplement/upload?category=${encodeURIComponent(category)}`,
            file,
            (percent) => task.update(percent)
          );
          task.finish('上传完成');
          await loadFinalFilms(appState.project.id);
          if (appState.view === 'final-films') render();
          toast(`${file.name} 上传完成`);
        } catch (error) {
          task.finish(`上传失败：${error.message}`, 'error');
          toast(`${file.name} 上传失败：${error.message}`, 'error');
        }
      }
    });
  });
}

function downloadFinalSupplement(category = 'all') {
  if (!appState.project) return;
  window.location.href = `/api/projects/${encodeURIComponent(appState.project.id)}/final-films/supplement/download?category=${encodeURIComponent(category)}`;
}

async function deleteFinalSupplement(assetId, name = '素材文件') {
  if (!appState.project || !assetId) return;
  if (!appState.finalFilmLibrary?.canDeleteSupplement) return toast('只有导演、制片或管理员可以删除该文件', 'error');
  if (!window.confirm(`确定删除「${name}」吗？\n\n删除后文件会从图片 / PSD / PSB 素材列表中移除。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/supplement/${encodeURIComponent(assetId)}`, { method: 'DELETE' });
    await loadFinalFilms(appState.project.id);
    if (appState.view === 'final-films') render();
    toast('素材文件已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function renderFinalFilms() {
  if (isLiveAiProject()) return renderLiveAiFinalFilms();
  const project = appState.project;
  if (!project) return renderProjects();
  const library = appState.finalFilmLibrary;
  if (!library || appState.finalFilmLoading) {
    return `<div class="empty-state"><div><strong>正在读取成片数据库</strong><span>正在按剧本集数创建成片文件夹并检查外置机械硬盘…</span></div></div>`;
  }
  const sections = finalLibrarySections(library);
  const totalFolders = sections.reduce((sum, section) => sum + (section.folders?.length || 0), 0);
  const totalLatest = sections.reduce((sum, section) => sum + (section.masterFolder?.videoCount || 0), 0);
  return `
    <div class="final-films-page">
      <header class="page-head final-films-head">
        <div>
          <span class="eyebrow">FINAL FILM DATABASE · ${esc(project.title)}</span>
          <h1>成片数据库</h1>
          <p>完整版、清水版和纯净版分别按剧集创建文件夹。进入成片后可逐帧定位、在画面上做批注、按时间码汇总意见，并自动通知抽卡与剪辑处理。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-ghost compact" data-action="open-final-add-type">${icon('plus')} 添加版本</button>
          <button class="button button-primary compact" data-action="open-final-batch-upload">${icon('upload')} 批量上传</button>
          <button class="button button-ghost compact" data-action="refresh-final-films">${icon('users')} 刷新成片库</button>
        </div>
      </header>
      <section class="draw-storage-banner ${library.storage?.externalAvailable ? 'external' : 'local'}">
        <span class="draw-storage-icon">${icon('folder')}</span>
        <div>
          <strong>${library.storage?.externalAvailable ? '外置机械硬盘已连接' : '外置机械硬盘未连接，使用本机回退存储'}</strong>
          <p>${library.storage?.externalAvailable ? `成片保存至：${esc(library.storage.externalPath)}/ZNeeStudio/成片数据库` : '成片将保存到本机 data/final-films，重新连接外置硬盘不影响已上传文件。'}</p>
        </div>
      </section>
      <section class="draw-library-summary final-library-summary">
        <div><span>三类剧集文件夹</span><strong>${formatNumber(totalFolders)}</strong></div>
        <div><span>成片版本总数</span><strong>${formatNumber(library.totalVideos || 0)}</strong></div>
        <div><span>最新汇总版本</span><strong>${formatNumber(totalLatest)}</strong></div>
        <div><span>待处理逐帧批注</span><strong>${formatNumber(library.openReviewCount || 0)}</strong></div>
      </section>
      <div class="final-type-sections">
        ${sections.map(renderFinalTypeSection).join('')}
        ${renderFinalSupplementSection(library.supplementFolder || { psd: [], image: [] })}
      </div>
    </div>
  `;
}

async function uploadFinalFilmFile(episodeId, file, onProgress, type = 'complete') {
  if (!appState.project) throw new Error('项目不存在');
  const payload = await uploadWithProgress(
    `/api/projects/${encodeURIComponent(appState.project.id)}/final-films/upload?episodeId=${encodeURIComponent(episodeId)}&type=${encodeURIComponent(type)}`,
    file,
    onProgress
  );
  return payload.video;
}

function openFinalFilmFolder(episodeId, type = 'complete', focusVideoId = '') {
  const library = appState.finalFilmLibrary;
  const section = finalLibrarySections(library).find((item) => item.type === type);
  const folder = section?.folders?.find((item) => item.episodeId === episodeId);
  if (!folder) return toast('成片文件夹不存在', 'error');
  showModal({
    title: folder.folderName,
    subtitle: '上传后自动命名为“年月日 + 项目名称 + 集数 + 版本号”；删除视频后空出的版本号会自动补回，再按 v1、v2、v3 继续使用。',
    submitLabel: '关闭',
    wide: true,
    body: `
      <div class="final-folder-detail" data-final-folder-detail data-episode-id="${esc(episodeId)}" data-final-type="${esc(type)}">
        <div class="final-auto-name-note">
          <strong>自动命名示例</strong>
          <span>${esc(`${new Date().getFullYear()}-${new Date().getMonth() + 1}-${new Date().getDate()}${folder.folderName.replace(/成片$/, '')}${String(appState.project.title).replace(/\s+/g, '')}（${String(folder.typeLabel || '完整版成片').replace(/成片$/, '')}）v${Math.max(1, Number(folder.nextVersion) || Number(folder.latestVersion) + 1)}`)}</span>
        </div>
        <label class="upload-drop final-video-upload">
          <input type="file" multiple accept="video/mp4,video/webm,video/quicktime,video/x-m4v" data-final-upload="${esc(episodeId)}" data-final-type="${esc(type)}" data-max-file-size="10737418240" />
          <span class="upload-drop-copy">${icon('upload')}<strong>拖拽或点击上传成片</strong><span>支持多个视频连续上传，单个视频最大 10 GB；删除后的版本号会自动补回</span></span>
        </label>
        <div class="upload-progress-card" data-upload-progress hidden>
          <div class="upload-progress-head"><span data-upload-progress-label>准备上传…</span><b data-upload-progress-percent>0%</b></div>
          <div class="upload-progress-track"><i data-upload-progress-fill></i></div>
        </div>
        <div class="final-folder-toolbar-actions">
          <span class="folder-upload-state ${folderUploadStateMeta(folder.uploadState).className}"><i></i>${esc(folderUploadStateMeta(folder.uploadState).label)}</span>
          ${folder.videoCount ? `<button class="button button-ghost compact" type="button" data-action="download-final-folder" data-id="${esc(episodeId)}" data-type="${esc(type)}">${icon('download')} 下载本集成片</button>` : ''}
          ${library.canDelete ? `<button class="button button-danger compact" type="button" data-action="delete-final-folder" data-id="${esc(episodeId)}" data-type="${esc(type)}">${icon('trash')} 删除文件夹</button>` : '<span class="chip muted">只有管理员、导演或制片可以删除文件夹</span>'}
        </div>
        <div class="final-video-grid">
          ${folder.videos?.length ? folder.videos.map(renderFinalFilmVideoCard).join('') : '<div class="empty-state" style="grid-column:1/-1"><div><strong>还没有上传成片</strong>拖入视频后会生成 v1，并同步一份最新版本到成片总文件夹。</div></div>'}
        </div>
      </div>
    `,
    onSubmit: async () => {}
  });
  if (focusVideoId) {
    requestAnimationFrame(() => {
      const target = modalRoot.querySelector(`[data-final-video-id="${CSS.escape(focusVideoId)}"]`);
      if (!target) return;
      target.classList.add('is-feedback-highlight');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
  void reviewFinalFilmFolder(episodeId, type);
  const upload = modalRoot.querySelector('[data-final-upload]');
  upload?.addEventListener('change', async () => {
    const files = [...(upload.files || [])];
    if (!files.length) return;
    const progress = modalRoot.querySelector('[data-upload-progress]');
    for (const [index, file] of files.entries()) {
      const task = createBackgroundUploadTask(`${folder.folderName} · 上传成片`, file);
      updateUploadProgress(progress, index / files.length * 100, `正在上传 ${index + 1} / ${files.length}：${file.name}`);
      try {
        await uploadFinalFilmFile(episodeId, file, (percent) => {
          const overall = (index + percent / 100) / files.length * 100;
          updateUploadProgress(progress, overall, `正在上传 ${index + 1} / ${files.length}：${file.name}`);
          task.update(percent);
        }, type);
        task.finish('上传完成');
        await loadFinalFilms(appState.project.id);
        if (appState.view === 'final-films') render();
        toast(`${file.name} 上传完成`);
      } catch (error) {
        task.finish(`上传失败：${error.message}`, 'error');
        updateUploadProgress(progress, index / files.length * 100, `上传失败：${file.name}`);
        toast(`${file.name} 上传失败：${error.message}`, 'error');
      }
    }
    updateUploadProgress(progress, 100, `本轮上传已处理 ${files.length} 个文件`);
  });
}

function openFinalMasterFolder(type = 'complete') {
  const library = appState.finalFilmLibrary;
  const section = finalLibrarySections(library).find((item) => item.type === type);
  const master = section?.masterFolder;
  if (!master) return toast('成片总文件夹不存在', 'error');
  showModal({
    title: master.folderName || section.masterFolderName,
    subtitle: `这里只保留${section.label}中每一集当前最后一个版本；上传新版本时，旧版本会从总文件夹移除，但仍保留在对应剧集文件夹中。`,
    submitLabel: '关闭',
    wide: true,
    body: `
      <div class="final-master-detail">
        <div class="final-folder-toolbar-actions">
          ${master.videoCount ? `<button class="button button-primary compact" type="button" data-action="download-final-master" data-type="${esc(type)}">${icon('download')} 下载全部最新成片</button>` : ''}
        </div>
        <div class="final-video-grid">
          ${master.videos?.length ? master.videos.map(renderFinalFilmVideoCard).join('') : '<div class="empty-state" style="grid-column:1/-1"><div><strong>成片总文件夹还是空的</strong>在任意剧集文件夹上传成片后会自动汇总。</div></div>'}
        </div>
      </div>
    `,
    onSubmit: async () => {}
  });
}

function findFinalVideoById(videoId) {
  const sections = finalLibrarySections();
  return sections.flatMap((section) => (section.folders || []).flatMap((folder) => folder.videos || []))
    .find((video) => video.id === videoId)
    || sections.flatMap((section) => section.masterFolder?.videos || []).find((video) => video.id === videoId)
    || null;
}

function finalReviewFrameRateValue(value) {
  return Math.max(1, Math.min(60, Math.round(Number(value) || 25)));
}

function finalReviewTimecode(seconds, frameRate = 25) {
  const fps = finalReviewFrameRateValue(frameRate);
  const totalFrames = Math.max(0, Math.floor((Number(seconds) || 0) * fps + 0.0001));
  const frames = totalFrames % fps;
  const totalSeconds = Math.floor(totalFrames / fps);
  const secs = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mins = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return [hours, mins, secs, frames].map((value) => String(value).padStart(2, '0')).join(':');
}

function finalReviewPriorityMeta(priority) {
  if (priority === 'urgent') return { key: 'urgent', label: '紧急' };
  if (priority === 'high') return { key: 'high', label: '重要' };
  return { key: 'normal', label: '普通' };
}

function finalReviewAssigneeLabel(role) {
  if (role === 'gacha') return '抽卡处理';
  if (role === 'editor') return '剪辑处理';
  return '抽卡 + 剪辑';
}

function finalReviewVersions(video) {
  if (!video) return [];
  const folder = finalLibrarySections()
    .flatMap((section) => section.folders || [])
    .find((item) => item.episodeId === video.episodeId && item.type === (video.type || 'complete'));
  return [...(folder?.videos || [video])].sort((a, b) => Number(b.version) - Number(a.version));
}

function finalReviewCommentCanDelete(comment) {
  return comment.authorUserId === appState.user?.id
    || Boolean(appState.finalFilmLibrary?.canDelete)
    || Boolean(appState.finalFilmLibrary?.canDeleteVideos);
}

function renderFinalReviewReplies(comment) {
  if (!comment.replies?.length) return '';
  return `
    <div class="review-comment-replies">
      ${comment.replies.map((reply) => `
        <div class="review-comment-reply">
          <span>${esc((reply.authorName || '成员').slice(0, 1).toUpperCase())}</span>
          <div><strong>${esc(reply.authorName || '成员')}</strong><p>${esc(reply.content)}</p><small>${formatDate(reply.createdAt, true)} ${formatTime(reply.createdAt)}</small></div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderFinalReviewComment(comment) {
  const index = (appState.finalReview?.comments || []).findIndex((item) => item.id === comment.id);
  const priority = finalReviewPriorityMeta(comment.priority);
  const active = appState.finalReviewFocusCommentId === comment.id;
  return `
    <article class="review-comment ${active ? 'is-active' : ''} ${comment.status === 'resolved' ? 'is-resolved' : 'is-open'}" data-review-comment-card="${esc(comment.id)}">
      <header class="review-comment-head">
        <button type="button" class="review-comment-time" data-review-action="locate" data-comment-id="${esc(comment.id)}">${finalReviewTimecode(comment.timecodeSeconds, comment.frameRate)}</button>
        <span class="review-comment-number">#${String(index + 1).padStart(2, '0')}</span>
        <span class="review-priority priority-${priority.key}">${priority.label}</span>
        <span class="review-status ${comment.status === 'resolved' ? 'resolved' : 'open'}">${comment.status === 'resolved' ? '已解决' : '待处理'}</span>
      </header>
      <div class="review-comment-body">
        <span class="review-comment-avatar">${esc((comment.authorName || '成员').slice(0, 1).toUpperCase())}</span>
        <div>
          <strong>${esc(comment.authorName || '成员')}</strong>
          <small>通知本片上传者：${esc(comment.notifyUserName || appState.finalReview?.video?.uploaderName || '未记录')} · ${formatDate(comment.createdAt, true)} ${formatTime(comment.createdAt)}</small>
          <p>${esc(comment.content)}</p>
        </div>
      </div>
      ${renderFinalReviewReplies(comment)}
      <footer class="review-comment-actions">
        <button type="button" class="text-button" data-review-action="locate" data-comment-id="${esc(comment.id)}">定位画面</button>
        <button type="button" class="text-button" data-review-action="reply" data-comment-id="${esc(comment.id)}">${icon('send')} 回复${comment.replies?.length ? ` ${comment.replies.length}` : ''}</button>
        <button type="button" class="text-button" data-review-action="resolve" data-comment-id="${esc(comment.id)}">${comment.status === 'resolved' ? '重新打开' : icon('check') + ' 标为已解决'}</button>
        ${finalReviewCommentCanDelete(comment) ? `<button type="button" class="text-button danger-text" data-review-action="delete" data-comment-id="${esc(comment.id)}">删除</button>` : ''}
      </footer>
      ${appState.finalReviewReplyOpen === comment.id ? `
        <form class="review-reply-form" data-review-reply-form="${esc(comment.id)}">
          <textarea rows="2" name="reply" placeholder="回复这条审片意见…" required></textarea>
          <div><button type="button" class="text-button" data-review-action="reply" data-comment-id="${esc(comment.id)}">取消</button><button type="submit" class="button button-primary compact">发送回复</button></div>
        </form>
      ` : ''}
    </article>
  `;
}

function finalReviewVisibleComments() {
  const comments = [...(appState.finalReview?.comments || [])];
  const query = String(appState.finalReviewSearch || '').trim().toLowerCase();
  const filtered = comments.filter((comment) => {
    if (appState.finalReviewFilter === 'open' && comment.status !== 'open') return false;
    if (appState.finalReviewFilter === 'resolved' && comment.status !== 'resolved') return false;
    if (!query) return true;
    return [comment.content, comment.authorName, ...(comment.replies || []).map((reply) => `${reply.authorName} ${reply.content}`)]
      .some((value) => String(value || '').toLowerCase().includes(query));
  });
  return filtered.sort((a, b) => {
    if (appState.finalReviewSort === 'newest') return String(b.createdAt).localeCompare(String(a.createdAt));
    return a.timecodeSeconds - b.timecodeSeconds || String(a.createdAt).localeCompare(String(b.createdAt));
  });
}

function renderFinalReviewCommentListHtml() {
  const comments = finalReviewVisibleComments();
  if (!comments.length) {
    return `<div class="review-comments-empty"><strong>${appState.finalReviewFilter === 'resolved' ? '还没有已解决批注' : appState.finalReviewFilter === 'open' ? '当前没有待处理批注' : '还没有逐帧批注'}</strong><span>拖动时间轴到需要修改的画面，然后在下方填写批注。</span></div>`;
  }
  return comments.map(renderFinalReviewComment).join('');
}

function finalReviewSummary() {
  const comments = appState.finalReview?.comments || [];
  return {
    total: comments.length,
    open: comments.filter((comment) => comment.status === 'open').length,
    resolved: comments.filter((comment) => comment.status === 'resolved').length,
    urgent: comments.filter((comment) => comment.status === 'open' && comment.priority === 'urgent').length
  };
}

function renderFinalReviewTimelineMarkers(frameRate = 25, duration = 1) {
  const comments = appState.finalReview?.comments || [];
  const safeDuration = Math.max(0.001, Number(duration) || 0.001);
  return comments.map((comment, index) => {
    const left = Math.max(0, Math.min(100, comment.timecodeSeconds / safeDuration * 100));
    return `<button type="button" class="review-timeline-marker ${comment.status === 'resolved' ? 'is-resolved' : ''} ${comment.priority === 'urgent' ? 'is-urgent' : ''}" style="left:${left}%" data-review-action="locate" data-comment-id="${esc(comment.id)}" title="${finalReviewTimecode(comment.timecodeSeconds, comment.frameRate)} · ${esc(truncate(comment.content, 60))}">${index + 1}</button>`;
  }).join('');
}

function renderFinalReviewOverlayMarkers() {
  const comments = appState.finalReview?.comments || [];
  return comments.filter((comment) => comment.x !== null && comment.x !== undefined && comment.y !== null && comment.y !== undefined).map((comment, index) => `
    <button type="button" class="review-frame-pin ${comment.status === 'resolved' ? 'is-resolved' : ''} ${comment.priority === 'urgent' ? 'is-urgent' : ''}" style="left:${Number(comment.x) * 100}%;top:${Number(comment.y) * 100}%" data-review-action="locate" data-comment-id="${esc(comment.id)}" title="${finalReviewTimecode(comment.timecodeSeconds, comment.frameRate)} · ${esc(truncate(comment.content, 60))}"><span>${index + 1}</span></button>
  `).join('');
}

function refreshFinalReviewMarkers() {
  const videoEl = modalRoot.querySelector('#review-video');
  const frameRate = finalReviewFrameRateValue(modalRoot.querySelector('[data-review-fps]')?.value || appState.finalReview?.video?.frameRate);
  const duration = Number.isFinite(videoEl?.duration) && videoEl.duration > 0 ? videoEl.duration : Number(appState.finalReview?.video?.duration) || 1;
  const track = document.querySelector('.review-timeline-markers');
  if (track) track.innerHTML = renderFinalReviewTimelineMarkers(frameRate, duration);
  const overlay = document.querySelector('.review-frame-overlay');
  if (overlay) {
    overlay.querySelectorAll('.review-frame-pin').forEach((node) => node.remove());
    overlay.insertAdjacentHTML('afterbegin', renderFinalReviewOverlayMarkers());
  }
}

function refreshFinalReviewSidebar() {
  const list = document.getElementById('review-comment-list');
  if (list) list.innerHTML = renderFinalReviewCommentListHtml();
  const summary = finalReviewSummary();
  const openNode = document.querySelector('[data-review-open-count]');
  const resolvedNode = document.querySelector('[data-review-resolved-count]');
  const urgentNode = document.querySelector('[data-review-urgent-count]');
  const totalNode = document.querySelector('[data-review-total-count]');
  if (openNode) openNode.textContent = formatNumber(summary.open);
  if (resolvedNode) resolvedNode.textContent = formatNumber(summary.resolved);
  if (urgentNode) urgentNode.textContent = formatNumber(summary.urgent);
  if (totalNode) totalNode.textContent = formatNumber(summary.total);
  document.querySelectorAll('[data-review-filter]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.reviewFilter === appState.finalReviewFilter);
  });
}

function renderFinalReviewStudio() {
  const data = appState.finalReview;
  if (!data?.video) return '';
  const video = data.video;
  const fps = finalReviewFrameRateValue(video.frameRate);
  const duration = Math.max(0.001, Number(video.duration) || 0.001);
  const currentTime = Math.max(0, Math.min(Number(appState.finalReviewCurrentTime) || 0, duration));
  const comments = data.comments || [];
  const summary = finalReviewSummary();
  const versions = finalReviewVersions(video);
  const editingComment = comments.find((comment) => comment.id === appState.finalReviewEditingCommentId) || null;
  const editingIndex = editingComment ? comments.findIndex((comment) => comment.id === editingComment.id) : -1;
  const fpsOptions = [...new Set([fps, 24, 25, 30, 50, 60])].sort((a, b) => a - b);
  const markerHtml = renderFinalReviewTimelineMarkers(fps, duration);
  const overlayHtml = renderFinalReviewOverlayMarkers();
  return `
    <div class="review-studio-backdrop">
      <section class="review-studio" data-review-studio data-video-id="${esc(video.id)}">
        <header class="review-studio-head">
          <div class="review-studio-title">
            <span class="eyebrow">FRAME-ACCURATE REVIEW · 分秒帧审片</span>
            <h2>第${formatNumber(video.episodeNumber)}集 · ${esc(video.typeLabel || '完整版成片')} · ${esc(video.versionLabel)}</h2>
            <p>${esc(video.fileName)}</p>
          </div>
          <div class="review-studio-head-actions">
            <label class="review-version-select"><span>版本</span><select data-review-version ${versions.length < 2 ? 'disabled' : ''}>${versions.map((item) => `<option value="${esc(item.id)}" ${item.id === video.id ? 'selected' : ''}>${esc(item.versionLabel)}${item.openReviewCount ? ` · ${item.openReviewCount} 待处理` : ''}</option>`).join('')}</select></label>
            <button class="icon-button" type="button" data-review-close title="返回成片文件夹">${icon('close')}</button>
          </div>
        </header>
        <div class="review-studio-layout">
          <main class="review-studio-main">
            <div class="review-video-stage" data-review-stage>
              <video id="review-video" controls preload="metadata" src="${esc(video.url)}"></video>
              <div class="review-frame-overlay">${overlayHtml}<span class="review-draft-pin" data-review-draft-pin hidden><span>+</span></span></div>
              <div class="review-frame-counter"><span data-review-frame-badge>FRAME ${Math.floor(currentTime * fps)}</span><b data-review-current-time>${finalReviewTimecode(currentTime, fps)}</b></div>
            </div>
            <div class="review-transport">
              <button class="icon-button" type="button" data-review-step="-1" title="上一帧（←）">|◀</button>
              <button class="review-play-button" type="button" data-review-play title="播放 / 暂停（空格）">▶</button>
              <button class="icon-button" type="button" data-review-step="1" title="下一帧（→）">▶|</button>
              <span class="review-transport-time" data-review-current-time>${finalReviewTimecode(currentTime, fps)}</span>
              <input class="review-timeline" id="review-timeline" data-review-timeline type="range" min="0" max="${duration}" step="0.001" value="${currentTime}" aria-label="审片时间轴" />
              <label class="review-fps"><span>帧率</span><select data-review-fps>${fpsOptions.map((value) => `<option value="${value}" ${value === fps ? 'selected' : ''}>${value} FPS</option>`).join('')}</select></label>
              <button class="button button-ghost compact ${appState.finalReviewPinMode ? 'is-active' : ''}" type="button" data-review-pin-mode>${icon('crosshair')} 画面定位</button>
            </div>
            <div class="review-timeline-wrap">
              <div class="review-timeline-track"><div class="review-timeline-markers">${markerHtml}</div></div>
              <span>时间轴编号对应右侧批注；空格播放/暂停，←/→逐帧移动。</span>
            </div>
            <form class="review-composer" data-review-composer>
              <div class="review-composer-head">
                <div><span class="review-live-dot"></span><strong data-review-composer-title>${editingComment ? `正在查看并编辑批注 #${String(editingIndex + 1).padStart(2, '0')}` : '在当前画面添加逐帧批注'}</strong><button type="button" class="text-button" data-review-new-comment ${editingComment ? '' : 'hidden'}>新建批注</button></div>
                <b data-review-composer-time>${finalReviewTimecode(currentTime, fps)}</b>
              </div>
              <textarea name="content" rows="4" maxlength="4000" placeholder="描述这一帧需要修改的内容，例如：人物服装颜色不一致，镜头衔接提前 2 帧，字幕从这里开始……" required>${esc(editingComment?.content || '')}</textarea>
              <div class="review-composer-options">
                <span class="review-notify-target">${icon('bell')} 修改提醒将只发送给：<strong>${esc(appState.finalReview.video.uploaderName || '未记录')}</strong>（本片上传者）</span>
                <label><span>优先级</span><select name="priority"><option value="normal" ${(editingComment?.priority || 'normal') === 'normal' ? 'selected' : ''}>普通</option><option value="high" ${editingComment?.priority === 'high' ? 'selected' : ''}>重要</option><option value="urgent" ${editingComment?.priority === 'urgent' ? 'selected' : ''}>紧急</option></select></label>
                <span class="review-pin-hint" data-review-pin-hint>${appState.finalReviewPin ? `画面定位：${Math.round(appState.finalReviewPin.x * 100)}% / ${Math.round(appState.finalReviewPin.y * 100)}%` : editingComment ? '已载入该批注的文字和处理设置，可直接修改后更新。' : '可开启画面定位，在视频画面上点击问题位置。'}</span>
                <button type="submit" class="button button-primary compact">${editingComment ? `${icon('check')} 更新此条批注` : `${icon('send')} 保存批注并通知`}</button>
              </div>
            </form>
          </main>
          <aside class="review-sidebar">
            <header class="review-sidebar-head">
              <div><span class="eyebrow">REVIEW NOTES</span><h3>审片意见</h3><button type="button" class="text-button" data-review-export>${icon('download')} 导出审片意见</button></div>
              <span class="chip accent">${formatNumber(summary.total)} 条</span>
            </header>
            <div class="review-summary-grid">
              <div><span>待处理</span><strong data-review-open-count>${formatNumber(summary.open)}</strong></div>
              <div><span>已解决</span><strong data-review-resolved-count>${formatNumber(summary.resolved)}</strong></div>
              <div><span>紧急</span><strong data-review-urgent-count>${formatNumber(summary.urgent)}</strong></div>
            </div>
            <div class="review-sidebar-tools">
              <div class="review-filter-tabs">
                <button type="button" data-review-filter="open" class="${appState.finalReviewFilter === 'open' ? 'is-active' : ''}">待处理</button>
                <button type="button" data-review-filter="resolved" class="${appState.finalReviewFilter === 'resolved' ? 'is-active' : ''}">已解决</button>
                <button type="button" data-review-filter="all" class="${appState.finalReviewFilter === 'all' ? 'is-active' : ''}">全部</button>
              </div>
              <input type="search" data-review-search value="${esc(appState.finalReviewSearch || '')}" placeholder="搜索意见、作者或回复…" />
              <select data-review-sort aria-label="排序方式"><option value="timecode" ${appState.finalReviewSort === 'timecode' ? 'selected' : ''}>按时间码</option><option value="newest" ${appState.finalReviewSort === 'newest' ? 'selected' : ''}>按发表时间</option></select>
            </div>
            <div class="review-comment-list" id="review-comment-list">${renderFinalReviewCommentListHtml()}</div>
          </aside>
        </div>
      </section>
    </div>
  `;
}

function closeFinalReviewStudio() {
  const returnContext = appState.finalReviewReturn;
  const projectId = appState.project?.id;
  closeModal();
  appState.finalReview = null;
  appState.finalReviewVideoId = '';
  appState.finalReviewFocusCommentId = '';
  appState.finalReviewEditingCommentId = '';
  appState.finalReviewPinMode = false;
  appState.finalReviewPin = null;
  appState.finalReviewReplyOpen = '';
  appState.finalReviewReturn = null;
  if (!returnContext || !projectId || appState.view !== 'final-films') return;
  void loadFinalFilms(projectId)
    .then(() => {
      if (appState.view === 'final-films') render();
      openFinalFilmFolder(returnContext.episodeId, returnContext.type, returnContext.videoId);
    })
    .catch(() => {});
}

function exportFinalReviewCsv() {
  const data = appState.finalReview;
  if (!data?.video) return;
  const video = data.video;
  const rows = [[
    '集数', '版本', '成片类型', '时间码', '绝对帧', '帧率', '状态', '优先级', '处理角色', '批注人', '批注时间', '批注内容', '回复'
  ]];
  const priorityLabels = { normal: '普通', high: '重要', urgent: '紧急' };
  for (const comment of data.comments || []) {
    rows.push([
      `第${video.episodeNumber}集`,
      video.versionLabel,
      video.typeLabel,
      finalReviewTimecode(comment.timecodeSeconds, comment.frameRate),
      comment.frame,
      comment.frameRate,
      comment.status === 'resolved' ? '已解决' : '待处理',
      priorityLabels[comment.priority] || '普通',
      comment.notifyUserName || appState.finalReview?.video?.uploaderName || '未记录',
      comment.authorName,
      `${formatDate(comment.createdAt, true)} ${formatTime(comment.createdAt)}`,
      comment.content,
      (comment.replies || []).map((reply) => `${reply.authorName}：${reply.content}`).join('\n')
    ]);
  }
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${appState.project.title}-第${video.episodeNumber}集-${video.typeLabel}-${video.versionLabel}-审片意见.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('逐帧审片意见已导出 CSV');
}

async function openFinalReviewStudio(videoId, focusCommentId = '', initialTime = null) {
  const video = findFinalVideoById(videoId);
  if (!video) return toast('成片视频不存在', 'error');
  closeNotificationMenu();
  appState.finalReviewReturn = { episodeId: video.episodeId, type: video.type || 'complete', videoId };
  modalRoot.innerHTML = `
    <div class="review-studio-backdrop">
      <div class="review-studio-loading"><strong>正在打开逐帧审片台</strong><span>读取该成片的批注、时间码和版本信息…</span></div>
    </div>
  `;
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(videoId)}/review`);
    appState.finalReview = payload;
    appState.finalReviewVideoId = videoId;
    appState.finalReviewFocusCommentId = focusCommentId || '';
    appState.finalReviewEditingCommentId = focusCommentId && payload.comments.some((comment) => comment.id === focusCommentId) ? focusCommentId : '';
    appState.finalReviewReplyOpen = '';
    appState.finalReviewPinMode = false;
    appState.finalReviewPin = null;
    if (focusCommentId) {
      const focus = payload.comments.find((comment) => comment.id === focusCommentId);
      if (focus) {
        appState.finalReviewCurrentTime = focus.timecodeSeconds;
        if (focus.status === 'resolved') appState.finalReviewFilter = 'all';
      }
    } else {
      appState.finalReviewCurrentTime = initialTime === null ? 0 : Math.max(0, Number(initialTime) || 0);
    }
    modalRoot.innerHTML = renderFinalReviewStudio();
    hydrateIcons(modalRoot);
    bindFinalReviewStudio(focusCommentId);
  } catch (error) {
    closeModal();
    toast(`打开审片台失败：${error.message}`, 'error');
    openFinalFilmFolder(video.episodeId, video.type || 'complete', video.id);
  }
}

function setFinalReviewComposerComment(comment = null, { focus = true } = {}) {
  appState.finalReviewEditingCommentId = comment?.id || '';
  const composer = modalRoot.querySelector('[data-review-composer]');
  if (!composer) return;
  const title = composer.querySelector('[data-review-composer-title]');
  const newButton = composer.querySelector('[data-review-new-comment]');
  const textarea = composer.querySelector('textarea[name="content"]');
  const priority = composer.querySelector('select[name="priority"]');
  const submit = composer.querySelector('[type="submit"]');
  const pinHint = composer.querySelector('[data-review-pin-hint]');
  if (comment) {
    const index = (appState.finalReview.comments || []).findIndex((item) => item.id === comment.id);
    if (title) title.textContent = `正在查看并编辑批注 #${String(index + 1).padStart(2, '0')}`;
    if (textarea) textarea.value = comment.content || '';
    if (priority) priority.value = comment.priority || 'normal';
    if (submit) submit.innerHTML = `${icon('check')} 更新此条批注`;
    if (newButton) newButton.hidden = false;
    if (pinHint) pinHint.textContent = '已载入该批注的文字和处理设置，可直接修改后更新。';
    if (focus) textarea?.focus({ preventScroll: true });
  } else {
    if (title) title.textContent = '在当前画面添加逐帧批注';
    if (textarea) textarea.value = '';
    if (assignee) assignee.value = 'all';
    if (priority) priority.value = 'normal';
    if (submit) submit.innerHTML = `${icon('send')} 保存批注并通知`;
    if (newButton) newButton.hidden = true;
    if (pinHint && !appState.finalReviewPin) pinHint.textContent = '可开启画面定位，在视频画面上点击问题位置。';
  }
}

function bindFinalReviewStudio(focusCommentId = '') {
  const studio = modalRoot.querySelector('[data-review-studio]');
  if (!studio || !appState.finalReview) return;
  const video = appState.finalReview.video;
  const videoEl = studio.querySelector('#review-video');
  const timeline = studio.querySelector('[data-review-timeline]');
  const playButton = studio.querySelector('[data-review-play]');
  const pinModeButton = studio.querySelector('[data-review-pin-mode]');
  const pinHint = studio.querySelector('[data-review-pin-hint]');
  const draftPin = studio.querySelector('[data-review-draft-pin]');
  let patchedDuration = false;
  let initialSeek = Math.max(0, Number(appState.finalReviewCurrentTime) || 0);

  const currentFps = () => finalReviewFrameRateValue(studio.querySelector('[data-review-fps]')?.value || video.frameRate);
  const syncPinUi = () => {
    const active = Boolean(appState.finalReviewPinMode);
    pinModeButton?.classList.toggle('is-active', active);
    if (pinHint) pinHint.textContent = appState.finalReviewPin
      ? `画面定位：${Math.round(appState.finalReviewPin.x * 100)}% / ${Math.round(appState.finalReviewPin.y * 100)}%`
      : active ? '画面定位已开启，请在视频画面上点击问题位置。' : '可开启画面定位，在视频画面上点击问题位置。';
    if (draftPin && appState.finalReviewPin) {
      draftPin.hidden = false;
      draftPin.style.left = `${appState.finalReviewPin.x * 100}%`;
      draftPin.style.top = `${appState.finalReviewPin.y * 100}%`;
    } else if (draftPin) {
      draftPin.hidden = true;
    }
  };
  const syncTransport = () => {
    const fps = currentFps();
    const time = Math.max(0, Number(videoEl.currentTime) || 0);
    appState.finalReviewCurrentTime = time;
    if (timeline) {
      const max = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : Math.max(0.001, Number(video.duration) || 0.001);
      timeline.max = String(max);
      timeline.value = String(Math.min(time, max));
    }
    studio.querySelectorAll('[data-review-current-time]').forEach((node) => { node.textContent = finalReviewTimecode(time, fps); });
    const frameBadge = studio.querySelector('[data-review-frame-badge]');
    if (frameBadge) frameBadge.textContent = `FRAME ${Math.floor(time * fps)}`;
    const composerTime = studio.querySelector('[data-review-composer-time]');
    if (composerTime) composerTime.textContent = finalReviewTimecode(time, fps);
    if (playButton) playButton.textContent = videoEl.paused ? '▶' : '❚❚';
  };
  const seekTo = (seconds) => {
    const max = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : Math.max(0.001, Number(video.duration) || 0.001);
    videoEl.currentTime = Math.max(0, Math.min(Number(seconds) || 0, max));
    syncTransport();
  };
  const stepFrames = (direction) => {
    videoEl.pause();
    const fps = currentFps();
    seekTo((Number(videoEl.currentTime) || 0) + direction / fps);
  };
  const patchSettings = () => {
    const body = {
      frameRate: currentFps(),
      duration: Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : video.duration
    };
    appState.finalReview.video.frameRate = body.frameRate;
    appState.finalReview.video.duration = body.duration;
    void api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(video.id)}/review`, {
      method: 'PATCH',
      body: JSON.stringify(body)
    }).catch(() => {});
  };

  videoEl.addEventListener('timeupdate', syncTransport);
  videoEl.addEventListener('seeked', syncTransport);
  videoEl.addEventListener('play', syncTransport);
  videoEl.addEventListener('pause', syncTransport);
  videoEl.addEventListener('loadedmetadata', () => {
    if (initialSeek) {
      seekTo(initialSeek);
      initialSeek = 0;
    } else {
      syncTransport();
    }
    if (!patchedDuration) {
      patchedDuration = true;
      patchSettings();
    }
  });
  if (videoEl.readyState >= 1) {
    if (initialSeek) seekTo(initialSeek);
    else syncTransport();
    if (!patchedDuration) {
      patchedDuration = true;
      patchSettings();
    }
  }
  if (focusCommentId) {
    const focus = appState.finalReview.comments.find((comment) => comment.id === focusCommentId);
    if (focus) seekTo(focus.timecodeSeconds);
  }
  syncPinUi();

  studio.querySelector('[data-review-close]')?.addEventListener('click', closeFinalReviewStudio);
  studio.querySelector('[data-review-export]')?.addEventListener('click', exportFinalReviewCsv);
  studio.querySelector('[data-review-new-comment]')?.addEventListener('click', () => {
    appState.finalReviewFocusCommentId = '';
    setFinalReviewComposerComment(null);
    refreshFinalReviewSidebar();
  });
  studio.querySelector('.review-studio-backdrop')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeFinalReviewStudio();
  });
  studio.querySelector('[data-review-play]')?.addEventListener('click', () => {
    if (videoEl.paused) void videoEl.play().catch(() => {});
    else videoEl.pause();
  });
  studio.querySelectorAll('[data-review-step]').forEach((button) => button.addEventListener('click', () => stepFrames(Number(button.dataset.reviewStep) || 1)));
  timeline?.addEventListener('input', () => seekTo(Number(timeline.value) || 0));
  studio.querySelector('[data-review-pin-mode]')?.addEventListener('click', () => {
    appState.finalReviewPinMode = !appState.finalReviewPinMode;
    syncPinUi();
  });
  studio.querySelector('[data-review-fps]')?.addEventListener('change', (event) => {
    appState.finalReview.video.frameRate = finalReviewFrameRateValue(event.target.value);
    syncTransport();
    refreshFinalReviewSidebar();
    patchSettings();
  });
  studio.querySelector('[data-review-version]')?.addEventListener('change', (event) => {
    const currentTime = Number(videoEl.currentTime) || 0;
    openFinalReviewStudio(event.target.value, '', currentTime);
  });
  studio.querySelectorAll('[data-review-filter]').forEach((button) => button.addEventListener('click', () => {
    appState.finalReviewFilter = button.dataset.reviewFilter || 'open';
    refreshFinalReviewSidebar();
  }));
  studio.querySelector('[data-review-sort]')?.addEventListener('change', (event) => {
    appState.finalReviewSort = event.target.value === 'newest' ? 'newest' : 'timecode';
    refreshFinalReviewSidebar();
  });
  studio.querySelector('[data-review-search]')?.addEventListener('input', (event) => {
    appState.finalReviewSearch = event.target.value;
    refreshFinalReviewSidebar();
  });

  const stage = studio.querySelector('[data-review-stage]');
  stage?.addEventListener('pointerdown', (event) => {
    if (!appState.finalReviewPinMode || event.target.closest('[data-review-action]')) return;
    event.preventDefault();
    const rect = videoEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    appState.finalReviewPin = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    };
    syncPinUi();
  }, true);

  studio.addEventListener('click', async (event) => {
    const actionButton = event.target.closest('[data-review-action]');
    if (!actionButton) return;
    const action = actionButton.dataset.reviewAction;
    const commentId = actionButton.dataset.commentId || '';
    const comment = (appState.finalReview.comments || []).find((item) => item.id === commentId);
    if (action === 'locate' && comment) {
      appState.finalReviewFocusCommentId = comment.id;
      appState.finalReviewPin = null;
      appState.finalReviewPinMode = false;
      seekTo(comment.timecodeSeconds);
      refreshFinalReviewSidebar();
      syncPinUi();
      setFinalReviewComposerComment(comment);
      return;
    }
    if (action === 'reply' && comment) {
      appState.finalReviewReplyOpen = appState.finalReviewReplyOpen === comment.id ? '' : comment.id;
      refreshFinalReviewSidebar();
      requestAnimationFrame(() => studio.querySelector(`[data-review-reply-form="${CSS.escape(comment.id)}"] textarea`)?.focus());
      return;
    }
    if (action === 'resolve' && comment) {
      try {
        const status = comment.status === 'resolved' ? 'open' : 'resolved';
        const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(video.id)}/review/comments/${encodeURIComponent(comment.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status })
        });
        Object.assign(comment, payload.comment);
        refreshFinalReviewSidebar();
        refreshFinalReviewMarkers();
        toast(status === 'resolved' ? '批注已标为已解决' : '批注已重新打开');
      } catch (error) {
        toast(error.message, 'error');
      }
      return;
    }
    if (action === 'delete' && comment) {
      if (!window.confirm(`确定删除 ${finalReviewTimecode(comment.timecodeSeconds, comment.frameRate)} 的这条批注吗？`)) return;
      try {
        await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(video.id)}/review/comments/${encodeURIComponent(comment.id)}`, { method: 'DELETE' });
        appState.finalReview.comments = appState.finalReview.comments.filter((item) => item.id !== comment.id);
        if (appState.finalReviewFocusCommentId === comment.id) appState.finalReviewFocusCommentId = '';
        if (appState.finalReviewEditingCommentId === comment.id) setFinalReviewComposerComment(null, { focus: false });
        refreshFinalReviewSidebar();
        refreshFinalReviewMarkers();
        toast('批注已删除');
      } catch (error) {
        toast(error.message, 'error');
      }
    }
  });

  studio.addEventListener('submit', async (event) => {
    event.preventDefault();
    const replyForm = event.target.closest('[data-review-reply-form]');
    if (replyForm) {
      const commentId = replyForm.dataset.reviewReplyForm;
      const comment = appState.finalReview.comments.find((item) => item.id === commentId);
      const reply = String(new FormData(replyForm).get('reply') || '').trim();
      if (!comment || !reply) return;
      const submit = replyForm.querySelector('[type="submit"]');
      setBusy(submit, true, '发送中…');
      try {
        const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(video.id)}/review/comments/${encodeURIComponent(comment.id)}/replies`, {
          method: 'POST',
          body: JSON.stringify({ content: reply })
        });
        Object.assign(comment, payload.comment);
        appState.finalReviewReplyOpen = '';
        refreshFinalReviewSidebar();
        toast('回复已发送');
      } catch (error) {
        toast(error.message, 'error');
        setBusy(submit, false);
      }
      return;
    }
    const composer = event.target.closest('[data-review-composer]');
    if (!composer) return;
    const formData = new FormData(composer);
    const content = String(formData.get('content') || '').trim();
    if (!content) return toast('请输入批注内容', 'error');
    const submit = composer.querySelector('[type="submit"]');
    const editingCommentId = appState.finalReviewEditingCommentId;
    const editingComment = (appState.finalReview.comments || []).find((item) => item.id === editingCommentId);
    if (editingComment) {
      setBusy(submit, true, '更新批注中…');
      try {
        const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(video.id)}/review/comments/${encodeURIComponent(editingComment.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            content,
            priority: formData.get('priority')
          })
        });
        Object.assign(editingComment, payload.comment);
        appState.finalReviewFocusCommentId = editingComment.id;
        appState.finalReviewEditingCommentId = editingComment.id;
        refreshFinalReviewSidebar();
        refreshFinalReviewMarkers();
        setFinalReviewComposerComment(editingComment, { focus: false });
        setBusy(submit, false);
        submit.innerHTML = `${icon('check')} 更新此条批注`;
        if (payload.notifiedCount > 0) {
          toast(`批注已更新，已重新通知 ${payload.notifiedCount} 位抽卡/剪辑人员`);
        } else {
          toast('批注已更新');
        }
      } catch (error) {
        toast(error.message, 'error');
        setBusy(submit, false);
        submit.innerHTML = `${icon('check')} 更新此条批注`;
      }
      return;
    }
    setBusy(submit, true, '保存并通知中…');
    try {
      const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(video.id)}/review/comments`, {
        method: 'POST',
        body: JSON.stringify({
          content,
          timecodeSeconds: Number(videoEl.currentTime) || 0,
          frameRate: currentFps(),
          duration: Number.isFinite(videoEl.duration) ? videoEl.duration : video.duration,
          x: appState.finalReviewPin?.x ?? null,
          y: appState.finalReviewPin?.y ?? null,
          priority: formData.get('priority')
        })
      });
      appState.finalReview.comments.push(payload.comment);
      appState.finalReview.video = payload.video;
      appState.finalReviewFocusCommentId = payload.comment.id;
      appState.finalReviewEditingCommentId = '';
      appState.finalReviewPin = null;
      appState.finalReviewPinMode = false;
      composer.reset();
      syncPinUi();
      appState.finalReviewFilter = 'all';
      refreshFinalReviewSidebar();
      refreshFinalReviewMarkers();
      if (payload.notifiedCount > 0) {
        const names = [...new Set((payload.notified || []).map((item) => item.displayName || item.professionalRoleLabel).filter(Boolean))];
        toast(`逐帧批注已保存，已通知 ${payload.notifiedCount} 位抽卡/剪辑人员${names.length ? `：${names.join('、')}` : ''}`);
      } else {
        toast('逐帧批注已保存，但当前项目没有对应角色的接收成员', 'error');
      }
      setBusy(submit, false);
    } catch (error) {
      toast(error.message, 'error');
      setBusy(submit, false);
    }
  });

  requestAnimationFrame(() => {
    syncTransport();
    syncPinUi();
  });
}

function handleFinalReviewKeyboard(event) {
  const studio = modalRoot.querySelector('[data-review-studio]');
  if (!studio) return;
  if (event.target.closest('input, textarea, select, button')) return;
  const video = studio.querySelector('#review-video');
  if (!video) return;
  if (event.code === 'Space') {
    event.preventDefault();
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const fps = finalReviewFrameRateValue(studio.querySelector('[data-review-fps]')?.value || appState.finalReview?.video?.frameRate);
    video.pause();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    video.currentTime = Math.max(0, (Number(video.currentTime) || 0) + direction / fps);
  }
}

function parseFinalEpisodeNumber(value) {
  const text = String(value || '').trim();
  if (/^\d+$/.test(text)) return Number(text);
  const digits = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  const units = { 十: 10, 百: 100, 千: 1000 };
  let total = 0;
  let current = 0;
  for (const char of text) {
    if (char in digits) current = digits[char];
    else if (char in units) total += (current || 1) * units[char], current = 0;
  }
  return total + current;
}

function extractFinalEpisodeNumber(filename) {
  const raw = String(filename || '');
  const stem = raw.replace(/\.[^.]+$/, '');
  const patterns = [
    /第\s*(\d+|[零〇一二两三四五六七八九十百千]+)\s*集/u,
    /(?:^|[^a-z0-9])(?:episode|ep|e)\s*[._-]?\s*(\d{1,4})(?=\D|$)/i,
    /(?:^|[\s._-])(\d{1,4})\s*(?:集|话)(?=\D|$)/u,
    /^\s*(\d{1,4})(?=[\s._-]|$)/,
    /(?:^|[\s._-])(\d{1,4})(?=[\s._-]|$)/
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(stem);
    if (!match) continue;
    const value = parseFinalEpisodeNumber(match[1]);
    if (value > 0 && value <= 9999) return value;
  }
  return 0;
}

let finalBatchUploadRunning = false;

function createFinalBatchProgress(total, label) {
  document.getElementById('final-batch-progress')?.remove();
  const root = document.createElement('section');
  root.id = 'final-batch-progress';
  root.className = 'final-batch-progress';
  root.innerHTML = `
    <div class="final-batch-progress-head">
      <span class="final-batch-progress-icon">${icon('upload')}</span>
      <div><strong>${esc(label || '成片批量上传')}</strong><small>准备上传 ${formatNumber(total)} 个文件</small></div>
      <b data-final-batch-percent>0%</b>
      <button class="icon-button" type="button" data-final-batch-close title="关闭" hidden>${icon('close')}</button>
    </div>
    <div class="final-batch-progress-track"><i data-final-batch-fill></i></div>
    <p data-final-batch-status>正在准备…</p>
    <div class="final-batch-progress-stats">
      <span>已完成 <b data-final-batch-done>0</b> / ${formatNumber(total)}</span>
      <span class="success">成功 <b data-final-batch-success>0</b></span>
      <span class="error">失败 <b data-final-batch-failed>0</b></span>
    </div>
  `;
  document.body.appendChild(root);
  hydrateIcons(root);
  let removeTimer = null;
  const close = () => {
    if (removeTimer) clearTimeout(removeTimer);
    root.remove();
  };
  root.querySelector('[data-final-batch-close]')?.addEventListener('click', close);
  const update = (percent, status, stats = {}) => {
    const value = Math.max(0, Math.min(100, Number(percent) || 0));
    root.querySelector('[data-final-batch-percent]').textContent = `${Math.round(value)}%`;
    root.querySelector('[data-final-batch-fill]').style.width = `${value}%`;
    if (status) root.querySelector('[data-final-batch-status]').textContent = status;
    if (stats.done !== undefined) root.querySelector('[data-final-batch-done]').textContent = String(stats.done);
    if (stats.success !== undefined) root.querySelector('[data-final-batch-success]').textContent = String(stats.success);
    if (stats.failed !== undefined) root.querySelector('[data-final-batch-failed]').textContent = String(stats.failed);
  };
  const finish = ({ success, failed, errors = [] }) => {
    root.classList.add(failed ? 'has-error' : 'is-complete');
    root.querySelector('[data-final-batch-close]').hidden = false;
    update(100, failed ? `批量上传完成，${failed} 个文件失败` : `批量上传完成，共 ${success} 个文件`, { done: success + failed, success, failed });
    if (failed && errors.length) {
      const detail = errors.slice(0, 3).map((item) => `${item.name}：${item.error}`).join('；');
      root.querySelector('[data-final-batch-status]').textContent += `。${detail}`;
    }
    if (!failed) removeTimer = setTimeout(close, 10000);
  };
  return { root, update, finish, close };
}

async function startFinalBatchUploads(items, type) {
  if (finalBatchUploadRunning) {
    toast('已有批量上传任务正在进行，请等待完成', 'error');
    return;
  }
  const section = finalLibrarySections().find((item) => item.type === type);
  const monitor = createFinalBatchProgress(items.length, `${section?.label || '成片'} · 批量上传`);
  let success = 0;
  let failed = 0;
  const errors = [];
  finalBatchUploadRunning = true;
  try {
    for (const [index, item] of items.entries()) {
      monitor.update(index / items.length * 100, `正在上传 ${index + 1} / ${items.length}：${item.file.name}`, { done: success + failed, success, failed });
      try {
        await uploadFinalFilmFile(item.episodeId, item.file, (percent) => {
          const overall = (index + percent / 100) / items.length * 100;
          monitor.update(overall, `正在上传 ${index + 1} / ${items.length}：${item.file.name}`, { done: success + failed, success, failed });
        }, type);
        success += 1;
      } catch (error) {
        failed += 1;
        errors.push({ name: item.file.name, error: error.message || String(error) });
      }
    }
    try {
      await loadFinalFilms(appState.project.id);
      if (appState.view === 'final-films') render();
    } catch (error) {
      errors.push({ name: '刷新成片库', error: error.message || String(error) });
    }
    monitor.finish({ success, failed, errors });
    toast(failed ? `批量上传完成：成功 ${success} 个，失败 ${failed} 个` : `批量上传完成：${success} 个文件全部上传成功`, failed ? 'error' : 'success');
  } finally {
    finalBatchUploadRunning = false;
  }
}

function openFinalBatchUploadModal() {
  const sections = finalLibrarySections();
  showModal({
    title: '批量上传成片',
    subtitle: '先选择目标成片类型，再选择多个视频。系统支持“第X集、EP01、01_文件名”等集数命名，并显示整体上传进度。',
    submitLabel: '开始批量上传',
    wide: true,
    body: `
      <div class="final-batch-upload">
        <div class="field">
          <label for="final-batch-type">上传到文件夹类型</label>
          <select id="final-batch-type" name="type" required>
            ${sections.map((section) => `<option value="${esc(section.type)}">${esc(section.label)}</option>`).join('')}
          </select>
        </div>
        <label class="upload-drop final-video-upload">
          <input type="file" multiple accept="video/mp4,video/webm,video/quicktime,video/x-m4v" name="files" data-max-file-size="10737418240" required />
          <span class="upload-drop-copy">${icon('upload')}<strong>选择或拖入多个成片文件</strong><span>支持“第10集”“EP10”“10_文件名”等命名，单个文件最大 10 GB</span></span>
        </label>
        <div class="final-batch-hint">
          <strong>自动归纳示例</strong>
          <p>第01集末日完整版.mp4 → 第01集<br />EP10_清水版.mp4 → 第10集<br />86_纯净版.mp4 → 第86集</p>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const type = form.elements.type?.value || 'complete';
      const section = finalLibrarySections().find((item) => item.type === type);
      const files = [...(form.elements.files?.files || [])];
      if (!files.length) throw new Error('请选择要上传的成片文件');
      const episodeByNumber = new Map((section?.folders || []).map((folder) => [Number(folder.episodeNumber), folder]));
      const missing = [];
      const items = files.map((file) => {
        const episodeNumber = extractFinalEpisodeNumber(file.name);
        const folder = episodeByNumber.get(episodeNumber);
        if (!episodeNumber || !folder) missing.push(file.name);
        return folder ? { file, episodeId: folder.episodeId, folderName: folder.folderName } : null;
      }).filter(Boolean);
      if (missing.length) throw new Error(`以下文件没有识别到有效集数或对应文件夹：${missing.join('、')}`);
      if (finalBatchUploadRunning) throw new Error('已有批量上传任务正在进行，请等待完成');
      void startFinalBatchUploads(items, type);
      toast(`已开始批量上传 ${items.length} 个文件，进度会显示在右下角`);
    }
  });
}

function openFinalAddTypeModal() {
  showModal({
    title: '添加成片版本',
    subtitle: '创建后会像完整版、清水版、纯净版一样，按剧集自动生成可折叠的文件夹和最新版本汇总文件夹。',
    submitLabel: '创建版本',
    body: `
      <div class="form-section">
        <div class="field">
          <label for="final-type-name">版本名称</label>
          <input id="final-type-name" name="label" required maxlength="30" placeholder="例如：导演版、海外版、送审版" />
          <small class="field-hint">系统会自动创建“第X集导演版成片”和“导演版总文件夹”等目录。</small>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const label = String(form.elements.label?.value || '').trim();
      if (!label) throw new Error('请输入版本名称');
      const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/types`, {
        method: 'POST',
        body: JSON.stringify({ label })
      });
      appState.finalCollapsedTypes.delete(payload.type.id);
      saveFinalCollapsedTypes();
      await loadFinalFilms(appState.project.id);
      render();
      toast(`已创建“${payload.type.label}”版本`);
    }
  });
}

async function reviewFinalFilmFolder(episodeId, type = 'complete') {
  const library = appState.finalFilmLibrary;
  const section = finalLibrarySections(library).find((item) => item.type === type);
  const folder = section?.folders?.find((item) => item.episodeId === episodeId);
  if (!folder || !library.canReview || folder.uploadState !== 'updated') return;
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/folders/${encodeURIComponent(episodeId)}/review?type=${encodeURIComponent(type)}`, { method: 'POST' });
    if (payload.uploadState && folder.uploadState !== payload.uploadState) {
      folder.uploadState = payload.uploadState;
      if (appState.view === 'final-films') render();
    }
  } catch (error) {
    toast(`成片更新状态同步失败：${error.message}`, 'error');
  }
}

async function saveFinalFilmFeedback(videoId, type = 'complete') {
  const input = modalRoot.querySelector(`[data-final-feedback-input="${CSS.escape(videoId)}"]`);
  if (!input) return toast('没有找到修改批注输入框', 'error');
  const button = modalRoot.querySelector(`[data-action="save-final-feedback"][data-id="${CSS.escape(videoId)}"]`);
  const feedback = input.value.trim();
  const video = finalLibrarySections().flatMap((section) => (section.folders || []).flatMap((folder) => folder.videos || []))
    .find((item) => item.id === videoId)
    || finalLibrarySections().flatMap((section) => section.masterFolder?.videos || []).find((item) => item.id === videoId);
  if (!video) return toast('成片视频不存在', 'error');
  const fromMaster = Boolean(modalRoot.querySelector('.final-master-detail'));
  const originalType = type || video.type || 'complete';
  if (button) {
    button.disabled = true;
    button.textContent = '正在保存…';
  }
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(videoId)}/feedback`, {
      method: 'PUT',
      body: JSON.stringify({ feedback })
    });
    if (payload.unchanged) {
      toast('修改批注没有变化');
      if (button) {
        button.disabled = false;
        button.textContent = '保存并提醒处理';
      }
      return;
    }
    closeModal();
    await loadFinalFilms(appState.project.id);
    render();
    if (fromMaster) openFinalMasterFolder(originalType);
    else openFinalFilmFolder(video.episodeId, originalType, videoId);
    if (!feedback) {
      toast('修改批注已清空');
    } else if (payload.notifiedCount > 0) {
      const names = [...new Set((payload.notified || []).map((item) => item.displayName || item.professionalRoleLabel).filter(Boolean))];
      toast(`批注已保存，已提醒 ${payload.notifiedCount} 位抽卡/剪辑人员尽快处理${names.length ? `：${names.join('、')}` : ''}`);
    } else {
      toast('批注已保存，但当前项目没有可接收提醒的抽卡或剪辑成员', 'error');
    }
  } catch (error) {
    toast(error.message, 'error');
    if (button) {
      button.disabled = false;
      button.textContent = '保存并提醒处理';
    }
  }
}

async function deleteFinalFilmFolder(episodeId, type = 'complete') {
  if (!appState.finalFilmLibrary?.canDelete) return toast('没有删除成片文件夹权限', 'error');
  const section = finalLibrarySections().find((item) => item.type === type);
  const folder = section?.folders?.find((item) => item.episodeId === episodeId);
  if (!folder) return;
  if (!window.confirm(`确定删除「${folder.folderName}」及其中 ${folder.videoCount} 个成片版本吗？\n\n成片总文件夹中的对应版本也会一起删除，此操作不能撤销。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/folders/${encodeURIComponent(episodeId)}?type=${encodeURIComponent(type)}`, { method: 'DELETE' });
    if (modalRoot.querySelector('[data-final-folder-detail]')) closeModal();
    await loadFinalFilms(appState.project.id);
    render();
    toast('成片文件夹已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteFinalFilmVideo(videoId) {
  if (!appState.finalFilmLibrary?.canDeleteVideos) return toast('只有管理员或管理组可以删除成片视频', 'error');
  const sections = finalLibrarySections();
  const video = sections.flatMap((section) => (section.folders || []).flatMap((folder) => folder.videos || []))
    .find((item) => item.id === videoId)
    || sections.flatMap((section) => section.masterFolder?.videos || []).find((item) => item.id === videoId);
  if (!video) return;
  if (!window.confirm(`确定删除成片「${video.fileName}」吗？\n\n删除后这个版本号会自动空出，下次上传优先补回空位；成片总文件夹仍保留当前最高版本。`)) return;
  const fromMaster = Boolean(modalRoot.querySelector('.final-master-detail'));
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/final-films/${encodeURIComponent(videoId)}`, { method: 'DELETE' });
    closeModal();
    await loadFinalFilms(appState.project.id);
    render();
    if (fromMaster) openFinalMasterFolder(video.type || 'complete');
    else openFinalFilmFolder(video.episodeId, video.type || 'complete');
    toast('成片视频已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function downloadFinalFilmFolder(episodeId, type = 'complete') {
  if (!appState.project) return;
  window.location.href = `/api/projects/${encodeURIComponent(appState.project.id)}/final-films/folders/${encodeURIComponent(episodeId)}/download?type=${encodeURIComponent(type)}`;
}

function downloadFinalMasterFolder(type = 'complete') {
  if (!appState.project) return;
  window.location.href = `/api/projects/${encodeURIComponent(appState.project.id)}/final-films/master/download?type=${encodeURIComponent(type)}`;
}

/* Assets */
function renderAssets() {
  const project = appState.project;
  if (!project) return renderProjects();
  const assets = project.assets || [];
  const episodes = project.episodes || [];
  const existingCategories = [...new Set(assets.map((asset) => asset.category).filter(Boolean))];
  const categories = [...new Set([...ASSET_CATEGORIES, ...existingCategories])];
  const groups = categories
    .map((category) => ({ category, items: assets.filter((asset) => asset.category === category) }))
    .filter((group) => group.items.length > 0);
  const activeCategory = categories.includes(appState.assetCategory) || appState.assetCategory === 'all' ? appState.assetCategory : 'all';
  appState.assetCategory = activeCategory;

  return `
    <div>
      <header class="page-head">
        <div>
          <span class="eyebrow">VISUAL ASSET LIBRARY · ${esc(project.title)}</span>
          <h1>图片资产库</h1>
          <p>按人物、场景、道具、服装造型、表情动作、氛围参考和封面物料分类管理。所有图片只属于「${esc(project.title)}」项目。</p>
        </div>
        <div class="page-head-actions">
          <button class="button button-ghost" data-action="export-assets">${icon('download')} 导出资产库</button>
          <button class="button button-primary" data-action="add-asset">${icon('upload')} 上传图片资产</button>
        </div>
      </header>

      <div class="asset-category-strip" role="tablist" aria-label="资产分类">
        <button class="asset-category-tab ${activeCategory === 'all' ? 'is-active' : ''}" data-asset-filter-tab="all" role="tab" aria-selected="${activeCategory === 'all'}">
          <span class="asset-category-tab-icon">${icon('layers')}</span>
          <span><strong>全部分类</strong><small>所有资产</small></span>
          <b>${assets.length}</b>
        </button>
        ${categories.map((category) => {
          const meta = ASSET_CATEGORY_META[category] || { icon: 'folder', description: '自定义分类' };
          const count = assets.filter((asset) => asset.category === category).length;
          return `
            <button class="asset-category-tab ${activeCategory === category ? 'is-active' : ''}" data-asset-filter-tab="${esc(category)}" role="tab" aria-selected="${activeCategory === category}">
              <span class="asset-category-tab-icon">${icon(meta.icon)}</span>
              <span><strong>${esc(category)}</strong><small>${esc(meta.description)}</small></span>
              <b>${count}</b>
            </button>
          `;
        }).join('')}
      </div>

      <div class="toolbar asset-toolbar">
        <label class="search-field"><span data-icon="search"></span><input type="search" placeholder="搜索资产名称、人物、标签……" data-asset-search /></label>
        <select class="select-compact" data-asset-category aria-label="按分类筛选">
          <option value="all" ${activeCategory === 'all' ? 'selected' : ''}>全部分类</option>
          ${categories.map((category) => `<option value="${esc(category)}" ${activeCategory === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}
        </select>
        <span class="chip muted">${assets.length} 张图片 · ${groups.length} 个分类</span>
      </div>

      <div class="asset-groups">
        ${groups.length ? groups.map((group) => renderAssetCategorySection(group.category, group.items, episodes)).join('') : `
          <div class="empty-state"><div><strong>这个项目还没有图片资产</strong>上传第一批人物、场景或道具资产。</div></div>
        `}
      </div>
      <div id="asset-no-results" class="empty-state" hidden style="margin-top:16px"><div><strong>没有匹配的资产</strong>调整关键词或分类筛选。</div></div>
    </div>
  `;
}

function renderAssetCategorySection(category, assets, episodes) {
  const meta = ASSET_CATEGORY_META[category] || { icon: 'folder', description: '自定义分类' };
  return `
    <section class="asset-group" data-asset-group data-category="${esc(category)}">
      <header class="asset-group-head">
        <div class="asset-group-title">
          <span class="asset-group-icon">${icon(meta.icon)}</span>
          <div><h2>${esc(category)}</h2><p>${esc(meta.description)}</p></div>
        </div>
        <div class="asset-group-actions">
          <span class="chip muted"><b data-asset-visible-count>${assets.length}</b> 项</span>
          <button class="button button-ghost compact" data-action="add-asset" data-category="${esc(category)}">${icon('plus')} 上传到${esc(category)}</button>
        </div>
      </header>
      <div class="asset-table-wrap">
        <table class="asset-table">
          <thead><tr><th>图片 / 资产</th><th>分类</th><th>关联人物</th><th>关联剧集</th><th>更新时间</th><th style="text-align:right">操作</th></tr></thead>
          <tbody>${assets.map((asset) => renderAssetRow(asset, episodes)).join('')}</tbody>
        </table>
      </div>
    </section>
  `;
}

function renderAssetRow(asset, episodes) {
  const linkedCharacter = getCharacter(asset.characterId);
  const linkedEpisodes = episodes.filter((episode) => (asset.episodeIds || []).includes(episode.id));
  const searchText = [asset.name, asset.category, linkedCharacter?.name, asset.notes, ...(asset.tags || [])].join(' ').toLowerCase();
  return `
    <tr data-asset-row data-category="${esc(asset.category)}" data-search="${esc(searchText)}">
      <td><div class="asset-cell">${asset.imageUrl ? `<button class="asset-thumb asset-thumb-button" type="button" data-action="preview-image" data-url="${esc(asset.imageUrl)}" data-name="${esc(asset.name)}" title="点击预览 ${esc(asset.name)}"><img src="${esc(asset.imageUrl)}" alt="" loading="lazy" /></button>` : `<div class="asset-thumb"><img src="${esc(imageOrPlaceholder(''))}" alt="" loading="lazy" /></div>`}<div class="asset-name"><strong>${esc(asset.name)}</strong><span>${esc(asset.notes || (asset.tags || []).join(' · ') || '未填写说明')}</span></div></div></td>
      <td><span class="chip ${asset.category === '人物' ? 'accent' : asset.category === '场景' ? 'teal' : ''}">${esc(asset.category)}</span></td>
      <td class="table-muted">${esc(linkedCharacter?.name || '—')}</td>
      <td><div class="table-episodes">${linkedEpisodes.length ? linkedEpisodes.map((episode) => `<span class="chip muted">EP${formatNumber(episode.number)}</span>`).join('') : '<span class="table-muted">—</span>'}</div></td>
      <td class="table-muted">${esc(formatDate(asset.updatedAt))}</td>
      <td><div class="table-actions"><button class="icon-button" data-action="edit-asset" data-id="${esc(asset.id)}" title="编辑资产">${icon('edit')}</button><button class="icon-button danger" data-action="delete-asset" data-id="${esc(asset.id)}" title="删除资产">${icon('trash')}</button></div></td>
    </tr>
  `;
}

/* World settings */
function renderWorld() {
  const project = appState.project;
  if (!project) return renderProjects();
  return `
    <div>
      <header class="page-head">
        <div>
          <span class="eyebrow">WORLD BIBLE · ${esc(project.title)}</span>
          <h1>世界设定</h1>
          <p>这里的内容只属于「${esc(project.title)}」项目。修改标题、核心命题、规则和封面，不会影响其他项目。</p>
        </div>
        <div class="page-head-actions">${project.isOwner ? `<button class="button button-danger compact" data-action="delete-project" data-id="${esc(project.id)}">${icon('trash')} 删除项目</button>` : ''}</div>
      </header>

      <div class="world-layout">
        <form id="world-form" class="form-panel">
          <div class="form-panel-title"><h2>项目总设定</h2><span>${esc(formatDate(project.updatedAt))} 更新</span></div>
          <div class="form-grid">
            <div class="field"><label for="project-title">项目名称</label><input id="project-title" name="title" value="${esc(project.title)}" /></div>
            <div class="field"><label for="project-english-title">英文名</label><input id="project-english-title" name="englishTitle" value="${esc(project.englishTitle)}" /></div>
            <div class="field"><label for="project-status">项目状态</label><select id="project-status" name="status">${['构思中', '开发中', '制作中', '已上线', '已归档'].map((status) => `<option ${project.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select></div>
            <div class="field"><label for="project-genre">类型</label><input id="project-genre" name="genre" value="${esc(project.genre)}" /></div>
            <div class="field"><label for="project-format">形式</label><input id="project-format" name="format" value="${esc(project.format)}" /></div>
            <div class="field"><label for="project-target-duration">单集目标时长</label><input id="project-target-duration" name="targetDuration" value="${esc(project.targetDuration)}" placeholder="例如 每集 6–8 分钟" /></div>
            <div class="field span-2"><label for="project-subtitle">副标题</label><input id="project-subtitle" name="subtitle" value="${esc(project.subtitle)}" /></div>
            <div class="field span-2"><label for="project-logline">核心梗概</label><textarea id="project-logline" name="logline" class="compact-area">${esc(project.logline)}</textarea></div>
            <div class="field span-2"><label for="project-synopsis">完整故事简介</label><textarea id="project-synopsis" name="synopsis" class="tall-area">${esc(project.synopsis)}</textarea></div>
            <div class="field span-2"><label for="project-theme">核心命题</label><textarea id="project-theme" name="theme" class="compact-area">${esc(project.theme)}</textarea></div>
            <div class="field span-2"><label for="project-visual-style">视觉风格</label><textarea id="project-visual-style" name="visualStyle" class="compact-area">${esc(project.visualStyle)}</textarea></div>
            <div class="field span-2"><label for="project-rules">项目规则 <span class="field-hint">一行一条</span></label><textarea id="project-rules" name="rules" class="tall-area">${esc((project.rules || []).join('\n'))}</textarea></div>
            <div class="field span-2"><label for="project-world-notes">制作规范 / 创作笔记</label><textarea id="project-world-notes" name="worldNotes" style="min-height:300px">${esc(project.worldNotes || '')}</textarea></div>
          </div>

          <div class="editor-savebar" style="margin-top:20px">
            <p><span class="dirty-indicator">所有改动已保存</span> · 只影响当前项目</p>
            <button class="button button-primary" type="submit">${icon('check')} 保存世界设定</button>
          </div>
        </form>

        <aside class="world-side">
          <div class="world-cover-card ${isLandscapeFormat(project.format) ? 'landscape' : ''}">
            <img src="${esc(imageOrPlaceholder(project.coverImageUrl))}" alt="项目封面" />
            <div class="world-cover-copy"><strong>${esc(project.title)}</strong><p>${esc(project.englishTitle || project.genre)} · ${esc(project.status)}</p></div>
          </div>
          <div class="world-note-card">
            <h3>更换项目封面</h3>
            <p>建议使用 ${aspectLabel(project.format)} 封面。上传后只会替换当前项目的封面。</p>
            <label class="upload-drop" style="min-height:130px;margin-top:12px">
              <input type="file" name="coverFile" form="world-form" accept="image/png,image/jpeg,image/webp,image/gif" data-preview-target="world-cover-preview" />
              <span class="upload-drop-copy">${icon('upload')}<strong>选择新封面</strong><span>PNG / JPG / WebP / GIF</span></span>
            </label>
            <img id="world-cover-preview" hidden alt="新封面预览" style="width:100%;border-radius:11px;margin-top:12px" />
          </div>
          <div class="world-note-card">
            <h3>项目隔离</h3>
            <p>剧集、人物和图片资产都保存在当前项目下。删除项目会移除这些索引，但不会自动删除已经上传到本地的图片文件。</p>
          </div>
        </aside>
      </div>
    </div>
  `;
}

/* View events */
function bindViewEvents() {
  bindFilePreviews(viewRoot);
  bindChatFastEvents();
  viewRoot.querySelectorAll('[data-project-progress]').forEach((select) => {
    select.addEventListener('change', () => updateProjectProgress(select.dataset.id, select.value));
  });

  const episodeForm = document.getElementById('episode-form');
  if (episodeForm) {
    episodeForm.addEventListener('submit', saveEpisode);
    episodeForm.addEventListener('input', () => markDirty(episodeForm));
    const progress = episodeForm.querySelector('[name="progress"]');
    const progressValue = document.getElementById('progress-value');
    progress?.addEventListener('input', () => {
      if (progressValue) progressValue.textContent = `${progress.value}%`;
    });
    const script = episodeForm.querySelector('[name="script"]');
    const scriptStats = document.getElementById('script-stats');
    script?.addEventListener('input', () => {
      if (scriptStats) scriptStats.textContent = `${script.value.length} 字符`;
    });
    const videoPrompts = episodeForm.querySelector('[name="videoPrompts"]');
    const videoPromptStats = document.getElementById('video-prompt-stats');
    videoPrompts?.addEventListener('input', () => {
      if (videoPromptStats) videoPromptStats.textContent = `${videoPrompts.value.length} 字符`;
    });
  }

  bindFinalSupplementUploads();

  const worldForm = document.getElementById('world-form');
  if (worldForm) {
    worldForm.addEventListener('submit', saveWorld);
    worldForm.addEventListener('input', () => markDirty(worldForm));
  }

  const scheduleBoard = document.querySelector('.schedule-board');
  if (scheduleBoard) {
    scheduleBoard.querySelectorAll('.schedule-stage-picker').forEach((details) => {
      details.addEventListener('toggle', () => {
        if (details.open) openFloatingSchedulePicker(details);
        else if (floatingSchedulePicker?.details === details) closeFloatingSchedulePicker(false);
      });
    });
    scheduleBoard.addEventListener('input', (event) => {
      const index = Number(event.target.dataset.index);
      if (!Number.isInteger(index)) return;
      const day = appState.scheduleDraft?.days[index];
      if (!day) return;
      if (event.target.matches('[data-schedule-detail]')) day.detail = event.target.value;
      if (event.target.matches('[data-schedule-note]')) day.note = event.target.value;
      if (event.target.matches('[data-schedule-detail], [data-schedule-note]')) queueScheduleSave();
    });
  }

  document.getElementById('schedule-start-date')?.addEventListener('change', (event) => {
    resizeScheduleDraft(event.target.value, appState.scheduleDraft.weekCount);
    render();
    queueScheduleSave(0);
  });

  document.getElementById('schedule-week-count')?.addEventListener('change', (event) => {
    resizeScheduleDraft(appState.scheduleDraft.startDate, event.target.value);
    render();
    queueScheduleSave(0);
  });

  document.getElementById('credit-entry-form')?.addEventListener('submit', addCreditEntry);
  document.getElementById('editing-entry-form')?.addEventListener('submit', addEditingEntry);
  const editingTable = document.querySelector('.editing-table');
  editingTable?.addEventListener('input', (event) => {
    const field = event.target.dataset.editingField;
    if (!field || field === 'editorUserId') return;
    const row = event.target.closest('[data-editing-entry]');
    const entry = appState.scheduleDraft?.editingEntries.find((item) => item.id === row?.dataset.id);
    if (!entry) return;
    if (field === 'hours') entry.hours = Number(event.target.value) || 0;
    else entry[field] = event.target.value;
    updateEditingTotalsDom();
    queueScheduleSave();
  });
  editingTable?.addEventListener('change', (event) => {
    const field = event.target.dataset.editingField;
    if (!field) return;
    const row = event.target.closest('[data-editing-entry]');
    const entry = appState.scheduleDraft?.editingEntries.find((item) => item.id === row?.dataset.id);
    if (!entry) return;
    if (field === 'editorUserId') {
      entry.editorUserId = event.target.value;
      entry.editorName = event.target.selectedOptions?.[0]?.dataset.name || event.target.selectedOptions?.[0]?.textContent?.split(' · ')[0] || '';
    } else if (field === 'hours') entry.hours = Number(event.target.value) || 0;
    else entry[field] = event.target.value;
    updateEditingTotalsDom();
    queueScheduleSave();
  });
  const creditTable = document.querySelector('.credit-table:not(.editing-table)');
  const updateCreditEntryFromEvent = (event) => {
    const field = event.target.dataset.creditField;
    if (!field) return;
    const row = event.target.closest('[data-credit-entry]');
    const entry = appState.scheduleDraft?.creditEntries.find((item) => item.id === row?.dataset.id);
    if (!entry) return;
    if (field === 'points' || field === 'rmb' || field === 'hours') entry[field] = Number(event.target.value) || 0;
    else {
      entry[field] = event.target.value;
      if (field === 'editorUserId') {
        entry.editorName = event.target.selectedOptions?.[0]?.dataset.name || event.target.selectedOptions?.[0]?.textContent?.split(' · ')[0] || '';
      }
    }
    updateCreditTotalsDom();
    queueScheduleSave();
  };
  creditTable?.addEventListener('input', updateCreditEntryFromEvent);
  creditTable?.addEventListener('change', (event) => {
    if (event.target.matches('[data-credit-field="editorUserId"]')) updateCreditEntryFromEvent(event);
  });

  const projectPromptsForm = document.getElementById('project-prompts-form');
  if (projectPromptsForm) {
    projectPromptsForm.addEventListener('submit', saveProjectPrompts);
    projectPromptsForm.addEventListener('input', () => {
      markDirty(projectPromptsForm);
      updateProjectPromptStats();
    });
  }

  document.querySelector('[data-prompt-search]')?.addEventListener('input', filterPrompts);
  const promptCategory = document.querySelector('[data-prompt-category]');
  promptCategory?.addEventListener('change', () => {
    appState.promptCategory = promptCategory.value;
    filterPrompts();
  });
  if (document.querySelector('[data-prompt-item]')) filterPrompts();

  document.querySelector('[data-skill-search]')?.addEventListener('input', filterSkills);
  const skillCategory = document.querySelector('[data-skill-category]');
  skillCategory?.addEventListener('change', () => {
    appState.skillCategory = skillCategory.value;
    filterSkills();
  });
  if (document.querySelector('[data-skill-item]')) filterSkills();

  document.querySelector('[data-color-search]')?.addEventListener('input', filterColors);
  const colorCategory = document.querySelector('[data-color-category]');
  colorCategory?.addEventListener('change', () => {
    appState.colorCategory = colorCategory.value;
    filterColors();
  });
  const colorTemperature = document.querySelector('[data-color-temperature]');
  colorTemperature?.addEventListener('change', () => {
    appState.colorTemperature = colorTemperature.value;
    filterColors();
  });
  if (document.querySelector('[data-color-item]')) filterColors();

  document.querySelector('[data-hot-search]')?.addEventListener('input', filterHotTopics);
  const hotPlatform = document.querySelector('[data-hot-platform]');
  hotPlatform?.addEventListener('change', () => {
    appState.hotPlatform = hotPlatform.value;
    filterHotTopics();
  });
  const hotCategory = document.querySelector('[data-hot-category]');
  hotCategory?.addEventListener('change', () => {
    appState.hotCategory = hotCategory.value;
    filterHotTopics();
  });
  if (document.querySelector('[data-hot-item]')) filterHotTopics();

  document.querySelector('[data-user-search]')?.addEventListener('input', filterUsers);
  if (document.querySelector('[data-user-row]')) filterUsers();
  document.querySelectorAll('[data-user-row]').forEach((row) => {
    row.addEventListener('change', (event) => {
      if (event.target.matches('[data-user-permission="edit"]') && event.target.checked) {
        const viewInput = row.querySelector('[data-user-permission="view"]');
        if (viewInput) viewInput.checked = true;
      }
      if (event.target.matches('[data-user-permission="createUsers"], [data-user-permission="deleteUsers"]') && event.target.checked) {
        const manageInput = row.querySelector('[data-user-permission="manageUsers"]');
        const viewInput = row.querySelector('[data-user-permission="view"]');
        if (manageInput) manageInput.checked = true;
        if (viewInput) viewInput.checked = true;
      }
      const status = row.querySelector('[data-user-save-status]');
      if (status) status.textContent = '有未保存改动';
    });
  });

  document.getElementById('team-search-form')?.addEventListener('submit', searchCollaborators);

  const assetSearch = document.querySelector('[data-asset-search]');
  const assetCategory = document.querySelector('[data-asset-category]');
  assetSearch?.addEventListener('input', filterAssets);
  assetCategory?.addEventListener('change', () => {
    appState.assetCategory = assetCategory.value;
    filterAssets();
  });
  document.querySelectorAll('[data-asset-filter-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      appState.assetCategory = button.dataset.assetFilterTab || 'all';
      if (assetCategory) assetCategory.value = appState.assetCategory;
      filterAssets();
    });
  });
  if (assetSearch || assetCategory || document.querySelector('[data-asset-group]')) filterAssets();

  document.querySelector('[data-character-search]')?.addEventListener('input', filterCharacters);
  if (document.querySelector('[data-character-item]')) filterCharacters();
  document.querySelectorAll('[data-character-upload]').forEach((input) => {
    input.addEventListener('change', async () => {
      const files = [...(input.files || [])];
      if (files.length) await uploadCharacterImages(input.dataset.characterUpload, files);
    });
  });
}

function updateProjectPromptStats() {
  const form = document.getElementById('project-prompts-form');
  if (!form) return;
  const fields = ['masterPrompt', 'characterPrompt', 'scenePrompt', 'cameraPrompt', 'negativePrompt', 'technicalNotes'];
  const length = fields.reduce((sum, name) => sum + String(form.elements.namedItem(name)?.value || '').length, 0);
  const stats = document.getElementById('project-prompt-stats');
  if (stats) stats.textContent = `${length} 字符`;
  const note = document.querySelector('.prompt-count-note strong');
  if (note) note.textContent = String(length);
}

function filterPrompts() {
  const query = (document.querySelector('[data-prompt-search]')?.value || '').trim().toLowerCase();
  const category = document.querySelector('[data-prompt-category]')?.value || 'all';
  let visible = 0;
  document.querySelectorAll('[data-prompt-item]').forEach((item) => {
    const matchQuery = !query || item.dataset.search.includes(query);
    const matchCategory = category === 'all' || item.dataset.category === category;
    const show = matchQuery && matchCategory;
    item.hidden = !show;
    if (show) visible += 1;
  });
  const noResults = document.getElementById('prompt-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-prompt-item]');
}

function filterSkills() {
  const query = (document.querySelector('[data-skill-search]')?.value || '').trim().toLowerCase();
  const category = document.querySelector('[data-skill-category]')?.value || 'all';
  let visible = 0;
  document.querySelectorAll('[data-skill-item]').forEach((item) => {
    const matchQuery = !query || item.dataset.search.includes(query);
    const matchCategory = category === 'all' || item.dataset.category === category;
    const show = matchQuery && matchCategory;
    item.hidden = !show;
    if (show) visible += 1;
  });
  const noResults = document.getElementById('skill-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-skill-item]');
}

function filterColors() {
  const query = (document.querySelector('[data-color-search]')?.value || '').trim().toLowerCase();
  const category = document.querySelector('[data-color-category]')?.value || 'all';
  const temperature = document.querySelector('[data-color-temperature]')?.value || 'all';
  let visible = 0;
  document.querySelectorAll('[data-color-item]').forEach((item) => {
    const matchQuery = !query || item.dataset.search.includes(query);
    const matchCategory = category === 'all' || item.dataset.category === category;
    const matchTemperature = temperature === 'all' || item.dataset.temperature === temperature;
    const show = matchQuery && matchCategory && matchTemperature;
    item.hidden = !show;
    if (show) visible += 1;
  });
  const noResults = document.getElementById('color-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-color-item]');
}

function filterHotTopics() {
  const query = (document.querySelector('[data-hot-search]')?.value || '').trim().toLowerCase();
  const platform = document.querySelector('[data-hot-platform]')?.value || 'all';
  const category = document.querySelector('[data-hot-category]')?.value || 'all';
  let visible = 0;
  document.querySelectorAll('[data-hot-item]').forEach((item) => {
    const matchQuery = !query || item.dataset.search.includes(query);
    const matchPlatform = platform === 'all' || item.dataset.platform === platform;
    const matchCategory = category === 'all' || item.dataset.category === category;
    const show = matchQuery && matchPlatform && matchCategory;
    item.hidden = !show;
    if (show) visible += 1;
  });
  const noResults = document.getElementById('hot-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-hot-item]');
}

function markDirty(form) {
  const savebar = form.querySelector('.editor-savebar');
  savebar?.classList.add('is-dirty');
  const indicator = savebar?.querySelector('.dirty-indicator');
  if (indicator) indicator.textContent = '有未保存改动';
}

function filterAssets() {
  const query = (document.querySelector('[data-asset-search]')?.value || '').trim().toLowerCase();
  const category = appState.assetCategory || document.querySelector('[data-asset-category]')?.value || 'all';
  let visible = 0;
  document.querySelectorAll('[data-asset-group]').forEach((group) => {
    let groupVisible = 0;
    group.querySelectorAll('[data-asset-row]').forEach((row) => {
      const matchQuery = !query || row.dataset.search.includes(query);
      const matchCategory = category === 'all' || row.dataset.category === category;
      const show = matchQuery && matchCategory;
      row.hidden = !show;
      if (show) groupVisible += 1;
    });
    group.hidden = groupVisible === 0;
    const count = group.querySelector('[data-asset-visible-count]');
    if (count) count.textContent = String(groupVisible);
    visible += groupVisible;
  });
  document.querySelectorAll('[data-asset-filter-tab]').forEach((button) => {
    const active = (button.dataset.assetFilterTab || 'all') === category;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
  });
  const select = document.querySelector('[data-asset-category]');
  if (select && select.value !== category) select.value = category;
  const noResults = document.getElementById('asset-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-asset-row]');
}

function filterCharacters() {
  const input = document.querySelector('[data-character-search]');
  appState.characterQuery = input?.value ?? appState.characterQuery ?? '';
  const query = String(appState.characterQuery).trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll('[data-character-item]').forEach((item) => {
    const show = !query || item.dataset.search.includes(query);
    item.hidden = !show;
    if (show) visible += 1;
  });
  const noResults = document.getElementById('character-no-results');
  if (noResults) noResults.hidden = visible > 0 || !document.querySelector('[data-character-item]');
}

/* Forms */
async function saveEpisode(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  const episodeId = form.dataset.id;
  const projectId = appState.project.id;
  setBusy(submit, true, '保存中…');
  try {
    const data = new FormData(form);
    const cover = await uploadSelectedImage(form, 'coverFile');
    const existing = getEpisode(episodeId);
    const payload = {
      number: Number(data.get('number')),
      title: data.get('title'),
      status: data.get('status'),
      duration: data.get('duration'),
      logline: data.get('logline'),
      script: data.get('script'),
      videoPrompts: data.get('videoPrompts'),
      notes: data.get('notes'),
      keyBeats: splitLines(data.get('keyBeats')),
      nextActions: splitLines(data.get('nextActions')),
      characterIds: data.getAll('characterIds'),
      assetIds: data.getAll('assetIds'),
      publishCopy: data.get('publishCopy'),
      progress: Number(data.get('progress')),
      coverImageUrl: cover || existing?.coverImageUrl || '',
      syncProjectCover: Boolean(cover)
    };
    await api(`/api/projects/${encodeURIComponent(projectId)}/episodes/${encodeURIComponent(episodeId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    appState.episodeId = episodeId;
    await refreshProjectData();
    render();
    toast('本集内容已保存');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(submit, false);
  }
}

async function saveWorld(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  const projectId = appState.project.id;
  setBusy(submit, true, '保存中…');
  try {
    const data = new FormData(form);
    const cover = await uploadSelectedImage(form, 'coverFile');
    const payload = {
      title: data.get('title'),
      englishTitle: data.get('englishTitle'),
      subtitle: data.get('subtitle'),
      status: data.get('status'),
      genre: data.get('genre'),
      format: data.get('format'),
      targetDuration: data.get('targetDuration'),
      logline: data.get('logline'),
      synopsis: data.get('synopsis'),
      theme: data.get('theme'),
      visualStyle: data.get('visualStyle'),
      rules: splitLines(data.get('rules')),
      worldNotes: data.get('worldNotes'),
      coverImageUrl: cover || appState.project.coverImageUrl || ''
    };
    await api(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    await refreshProjectData();
    render();
    toast('项目设定已保存');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(submit, false);
  }
}

async function saveProjectPrompts(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  const projectId = appState.project.id;
  setBusy(submit, true, '保存中…');
  try {
    const data = new FormData(form);
    await api(`/api/projects/${encodeURIComponent(projectId)}/prompts`, {
      method: 'PUT',
      body: JSON.stringify({
        masterPrompt: data.get('masterPrompt'),
        characterPrompt: data.get('characterPrompt'),
        scenePrompt: data.get('scenePrompt'),
        cameraPrompt: data.get('cameraPrompt'),
        negativePrompt: data.get('negativePrompt'),
        technicalNotes: data.get('technicalNotes')
      })
    });
    await refreshProjectData();
    render();
    toast('项目固定提示词已保存');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(submit, false);
  }
}

function openPromptTemplateModal(id = null) {
  const prompt = id ? appState.promptLibrary?.find((item) => item.id === id) : null;
  showModal({
    title: prompt ? '编辑风格提示词' : '新建风格提示词',
    subtitle: '这是全局模板，可被任意项目导入；不会自动修改任何项目。',
    submitLabel: prompt ? '保存模板' : '创建模板',
    wide: true,
    body: `
      <div class="form-section">
        <div class="form-grid">
          <div class="field"><label for="prompt-name">模板名称</label><input id="prompt-name" name="name" value="${esc(prompt?.name || '')}" required placeholder="例如 冷调都市悬疑" /></div>
          <div class="field"><label for="prompt-category">风格分类</label><input id="prompt-category" name="category" value="${esc(prompt?.category || '')}" required placeholder="例如 电影写实 / 日系治愈" /></div>
          <div class="field span-2"><label for="prompt-summary">适用场景</label><textarea id="prompt-summary" name="summary" class="compact-area" placeholder="这个模板适合什么故事、情绪或题材？">${esc(prompt?.summary || '')}</textarea></div>
          <div class="field span-2"><label for="prompt-positive">正向提示词</label><textarea id="prompt-positive" name="prompt" style="min-height:240px" placeholder="主体 + 动作 + 场景 + 风格 + 镜头 + 光线 + 一致性 + 画幅">${esc(prompt?.prompt || '')}</textarea></div>
          <div class="field span-2"><label for="prompt-negative">负面提示词</label><textarea id="prompt-negative" name="negative" class="tall-area">${esc(prompt?.negative || '')}</textarea></div>
          <div class="field span-2"><label for="prompt-tips">使用提示</label><textarea id="prompt-tips" name="tips" class="compact-area" placeholder="哪些地方最容易翻车、如何加强一致性？">${esc(prompt?.tips || '')}</textarea></div>
          <div class="field span-2"><label for="prompt-tags">标签 <span class="field-hint">用逗号分隔</span></label><input id="prompt-tags" name="tags" class="tag-input" value="${esc((prompt?.tags || []).join(', '))}" placeholder="写实, 冷调, 都市" /></div>
          <div class="field span-2"><label for="prompt-source">来源备注</label><input id="prompt-source" name="source" value="${esc(prompt?.source || '手动整理')}" /></div>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const payload = {
        name: data.get('name'),
        category: data.get('category'),
        summary: data.get('summary'),
        prompt: data.get('prompt'),
        negative: data.get('negative'),
        tips: data.get('tips'),
        tags: data.get('tags'),
        source: data.get('source')
      };
      if (!payload.name.trim()) throw new Error('请填写模板名称');
      if (!payload.prompt.trim()) throw new Error('请填写正向提示词');
      if (prompt) {
        await api(`/api/prompt-library/${encodeURIComponent(prompt.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast('风格模板已保存');
      } else {
        await api('/api/prompt-library', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        toast('风格模板已创建');
      }
      await loadPromptLibrary();
      render();
    }
  });
}

async function deletePromptTemplate(id) {
  if (!canDeleteGlobalLibrary()) return toast('只有管理员可以删除全局提示词模板', 'error');
  const prompt = appState.promptLibrary?.find((item) => item.id === id);
  if (!prompt) return;
  if (!window.confirm(`管理员确认删除风格模板「${prompt.name}」吗？\n\n已经导入到项目里的文字不会自动变化。`)) return;
  try {
    await api(`/api/prompt-library/${encodeURIComponent(id)}?confirm=1`, { method: 'DELETE' });
    await loadPromptLibrary();
    render();
    toast('风格模板已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function copyText(text, successMessage = '已复制') {
  if (!text) return toast('当前没有可复制的内容', 'error');
  navigator.clipboard.writeText(text)
    .then(() => toast(successMessage))
    .catch(() => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      toast(successMessage);
    });
}

function copyPromptTemplate(id) {
  const prompt = appState.promptLibrary?.find((item) => item.id === id);
  if (!prompt) return;
  copyText(`【风格】${prompt.name}\n【适用】${prompt.summary || ''}\n\n【正向提示词】\n${prompt.prompt}\n\n【负面提示词】\n${prompt.negative}`, '完整提示词已复制');
}

function combinedProjectPrompt() {
  const form = document.getElementById('project-prompts-form');
  if (!form) return '';
  const get = (name) => String(form.elements.namedItem(name)?.value || '').trim();
  const sections = [
    ['项目总风格', get('masterPrompt')],
    ['人物一致性', get('characterPrompt')],
    ['场景与美术', get('scenePrompt')],
    ['镜头与运动', get('cameraPrompt')],
    ['负面提示词', get('negativePrompt')],
    ['技术参数', get('technicalNotes')]
  ].filter(([, value]) => value);
  return sections.map(([title, value]) => `【${title}】\n${value}`).join('\n\n');
}

function copyProjectPrompts() {
  copyText(combinedProjectPrompt(), '项目组合提示词已复制');
}

function importPromptTemplate() {
  const select = document.getElementById('style-template-select');
  const promptId = select?.value;
  const prompt = appState.promptLibrary?.find((item) => item.id === promptId);
  const form = document.getElementById('project-prompts-form');
  if (!prompt || !form) return toast('请先选择一个风格模板', 'error');
  const master = form.elements.namedItem('masterPrompt');
  const negative = form.elements.namedItem('negativePrompt');
  if ((master?.value.trim() || negative?.value.trim()) && !window.confirm('导入会覆盖当前的“项目总风格”和“负面提示词”，是否继续？')) return;
  master.value = prompt.prompt;
  negative.value = prompt.negative;
  form.dispatchEvent(new Event('input', { bubbles: true }));
  toast(`已导入「${prompt.name}」，请检查后保存`);
}

function openSkillModal(id = null) {
  const skill = id ? appState.skillLibrary?.find((item) => item.id === id) : null;
  showModal({
    title: skill ? '编辑影视 Skill' : '新建影视 Skill',
    subtitle: 'Skill 会作为全局模板保存，可供所有项目复制和下载。',
    submitLabel: skill ? '保存 Skill' : '创建 Skill',
    wide: true,
    body: `
      <div class="form-section">
        <div class="form-grid">
          <div class="field"><label for="skill-title">Skill 名称</label><input id="skill-title" name="title" value="${esc(skill?.title || '')}" required placeholder="例如 剧本拆解与节拍表" /></div>
          <div class="field"><label for="skill-category">分类</label><input id="skill-category" name="category" value="${esc(skill?.category || '')}" required placeholder="例如 剧本开发 / 分镜导演" /></div>
          <div class="field span-2"><label for="skill-summary">一句话说明</label><textarea id="skill-summary" name="summary" class="compact-area" placeholder="这个 Skill 解决什么问题、适合什么时候使用？">${esc(skill?.summary || '')}</textarea></div>
          <div class="field span-2"><label for="skill-content">Skill 文件内容 <span class="field-hint">Markdown</span></label><textarea id="skill-content" name="content" class="skill-editor-area" spellcheck="false" placeholder="# 用途\n\n## 输入\n\n## 工作流\n\n## 输出模板\n\n## 质检清单">${esc(skill?.content || '')}</textarea></div>
          <div class="field span-2"><label for="skill-tags">标签 <span class="field-hint">用逗号分隔</span></label><input id="skill-tags" name="tags" class="tag-input" value="${esc((skill?.tags || []).join(', '))}" /></div>
          <div class="field"><label for="skill-version">版本</label><input id="skill-version" name="version" value="${esc(skill?.version || '1.0')}" /></div>
          <div class="field"><label for="skill-source">来源备注</label><input id="skill-source" name="source" value="${esc(skill?.source || '原创整理')}" /></div>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const payload = {
        title: data.get('title'),
        category: data.get('category'),
        summary: data.get('summary'),
        content: data.get('content'),
        tags: data.get('tags'),
        version: data.get('version'),
        source: data.get('source'),
        fileName: skill?.fileName || `${safeSkillFileName(data.get('title'))}.md`
      };
      if (!payload.title.trim()) throw new Error('请填写 Skill 名称');
      if (!payload.content.trim()) throw new Error('请填写 Skill 内容');
      if (skill) {
        await api(`/api/skill-library/${encodeURIComponent(skill.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast('Skill 已保存');
      } else {
        await api('/api/skill-library', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        toast('Skill 已创建');
      }
      await loadSkillLibrary();
      render();
    }
  });
}

function parseSkillFrontMatter(content) {
  const match = /^---\s*\n([\s\S]*?)\n---\s*\n?/.exec(content);
  if (!match) return {};
  const meta = {};
  for (const line of match[1].split('\n')) {
    const index = line.indexOf(':');
    if (index < 0) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (key) meta[key] = value;
  }
  return meta;
}

function safeSkillFileName(title = 'skill-template') {
  return String(title)
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '') || 'skill-template';
}

function openSkillImportModal() {
  showModal({
    title: '导入 Skill 文件',
    subtitle: '支持 Markdown、TXT 或 JSON。文件内容会原样保存为本地 Skill 模板。',
    submitLabel: '导入 Skill',
    wide: true,
    body: `
      <div class="skill-import-box">
        <div class="skill-import-icon">${icon('book')}</div>
        <h3>选择一个 Skill 文件</h3>
        <p>推荐使用带 frontmatter 的 Markdown：<code>title / category / summary / tags / version</code>。</p>
        <label class="upload-drop" style="min-height:150px">
          <input type="file" name="skillFile" accept=".md,.markdown,.txt,.json" required />
          <span class="upload-drop-copy">
            ${icon('upload')}
            <strong>选择 .md / .txt / .json 文件</strong>
            <span>导入后可以继续在网站里编辑</span>
          </span>
        </label>
      </div>
      <div class="form-section" style="margin-top:20px">
        <div class="form-grid">
          <div class="field"><label for="import-skill-category">导入到分类</label><input id="import-skill-category" name="fallbackCategory" placeholder="留空则读取文件内分类" /></div>
          <div class="field"><label for="import-skill-source">来源备注</label><input id="import-skill-source" name="fallbackSource" value="本地导入 · 平台模板整理" /></div>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const file = form.elements.namedItem('skillFile')?.files?.[0];
      if (!file) throw new Error('请选择 Skill 文件');
      const text = await file.text();
      let parsed = {};
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.json')) {
        try { parsed = JSON.parse(text); } catch { throw new Error('JSON 文件格式无效'); }
      } else {
        const meta = parseSkillFrontMatter(text);
        parsed = {
          title: meta.title,
          category: meta.category,
          summary: meta.summary,
          tags: meta.tags,
          version: meta.version,
          source: meta.source,
          content: text
        };
      }
      const fallbackCategory = String(new FormData(form).get('fallbackCategory') || '').trim();
      const fallbackSource = String(new FormData(form).get('fallbackSource') || '').trim();
      const title = String(parsed.title || file.name.replace(/\.[^.]+$/, '')).trim();
      const payload = {
        title,
        category: String(parsed.category || fallbackCategory || '导入模板').trim(),
        summary: String(parsed.summary || (parsed.content || text).replace(/\s+/g, ' ').slice(0, 120)).trim(),
        content: String(parsed.content || text),
        tags: parsed.tags || [],
        version: String(parsed.version || '1.0'),
        source: String(parsed.source || fallbackSource || '本地导入'),
        fileName: file.name
      };
      if (!payload.content.trim()) throw new Error('文件内容为空');
      await api('/api/skill-library', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      await loadSkillLibrary();
      render();
      toast('Skill 文件已导入');
    }
  });
}

async function deleteSkill(id) {
  if (!canDeleteGlobalLibrary()) return toast('只有管理员可以删除全局 Skill 模板', 'error');
  const skill = appState.skillLibrary?.find((item) => item.id === id);
  if (!skill) return;
  if (!window.confirm(`管理员确认删除 Skill「${skill.title}」吗？\n\n已经下载到硬盘的 Markdown 文件不会被删除。`)) return;
  try {
    await api(`/api/skill-library/${encodeURIComponent(id)}?confirm=1`, { method: 'DELETE' });
    await loadSkillLibrary();
    render();
    toast('Skill 已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function copySkill(id) {
  const skill = appState.skillLibrary?.find((item) => item.id === id);
  if (!skill) return;
  copyText(skill.content, `「${skill.title}」已复制`);
}

function downloadSkill(id) {
  const skill = appState.skillLibrary?.find((item) => item.id === id);
  if (!skill) return;
  downloadText(skill.content, skill.fileName || `${safeSkillFileName(skill.title)}.md`);
}

async function refreshHotTopicsNow() {
  const button = document.querySelector('[data-action="refresh-hot-topics"]');
  setBusy(button, true, '刷新中…');
  try {
    await loadHotTopics(true);
    render();
    toast('热点已刷新');
  } catch (error) {
    toast(error.message, 'error');
    setBusy(button, false);
  }
}

function openManualHotTopicModal() {
  const categories = [...new Set((appState.hotTopics || []).map((topic) => topic.category).filter(Boolean))];
  showModal({
    title: '录入小红书热点',
    subtitle: '小红书官方热榜需要登录，因此用本地手动录入补充。标题、热度和链接都由你确认后保存。',
    submitLabel: '保存热点',
    body: `
      <div class="form-section">
        <div class="form-grid">
          <div class="field span-2"><label for="manual-hot-title">热点标题</label><input id="manual-hot-title" name="title" required placeholder="粘贴小红书热点或搜索词" /></div>
          <div class="field"><label for="manual-hot-category">选题分类</label><input id="manual-hot-category" name="category" list="manual-hot-categories" placeholder="例如 情感关系 / 生活方式" /><datalist id="manual-hot-categories">${categories.map((category) => `<option value="${esc(category)}"></option>`).join('')}</datalist></div>
          <div class="field"><label for="manual-hot-heat">热度数值 <span class="field-hint">可选</span></label><input id="manual-hot-heat" name="heatScore" type="number" min="0" placeholder="例如 128000" /></div>
          <div class="field span-2"><label for="manual-hot-url">原帖 / 搜索链接 <span class="field-hint">可选</span></label><input id="manual-hot-url" name="url" placeholder="https://www.xiaohongshu.com/..." /></div>
        </div>
      </div>
      <div class="skill-import-box" style="margin-top:18px">
        <h3>建议录入方式</h3>
        <p>优先记录你真正想做的方向，不要只搬运热词。比如把“冬日彩色穿搭”写成“冬日彩色穿搭”，同时在分类里选择“生活方式”，页面会自动给出短剧选题角度。</p>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const title = String(data.get('title') || '').trim();
      if (!title) throw new Error('请填写热点标题');
      const payload = await api('/api/hot-topics/manual', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category: data.get('category'),
          heatScore: Number(data.get('heatScore')) || null,
          url: data.get('url')
        })
      });
      appState.hotTopics = payload.topics;
      appState.hotSources = payload.sources;
      appState.hotMeta = {
        updatedAt: payload.updatedAt,
        nextRefreshAt: payload.nextRefreshAt,
        cacheTtlMs: payload.cacheTtlMs
      };
      render();
      toast('小红书热点已录入');
    }
  });
}

async function deleteManualHotTopic(id) {
  const topic = appState.hotTopics?.find((item) => item.id === id);
  if (!topic) return;
  if (!window.confirm(`确定删除手动录入的热点「${topic.title}」吗？`)) return;
  try {
    const payload = await api(`/api/hot-topics/manual/${encodeURIComponent(id)}`, { method: 'DELETE' });
    appState.hotTopics = payload.topics;
    appState.hotSources = payload.sources;
    appState.hotMeta = {
      updatedAt: payload.updatedAt,
      nextRefreshAt: payload.nextRefreshAt,
      cacheTtlMs: payload.cacheTtlMs
    };
    render();
    toast('热点已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function copyHotTopic(id) {
  const topic = appState.hotTopics?.find((item) => item.id === id);
  if (!topic) return;
  const platform = topic.platform === 'douyin' ? '抖音' : topic.platform === 'bilibili' ? '哔哩哔哩' : '小红书';
  const text = [
    `【热点选题】${topic.title}`,
    `平台：${platform}`,
    `分类：${topic.category}`,
    topic.heatLabel ? `热度：${topic.heatLabel}` : '',
    topic.rank ? `排名：${topic.rank}` : '',
    '',
    '可转化选题角度：',
    ...(topic.angles || []).map((angle, index) => `${index + 1}. ${angle}`),
    '',
    topic.url ? `来源：${topic.url}` : ''
  ].filter(Boolean).join('\n');
  copyText(text, '热点选题卡已复制');
}

function openColorCardModal(id = null) {
  const color = id ? appState.colorLibrary?.find((item) => item.id === id) : null;
  const defaultPalette = ['#0d1b1d', '#1d4a43', '#7b1e20', '#b83f33', '#d8a760'];
  const palette = Array.isArray(color?.palette) ? color.palette.join(', ') : defaultPalette.join(', ');
  showModal({
    title: color ? '编辑影调卡' : '新建影调卡',
    subtitle: '一张影调卡只描述一种明确的色彩与光线逻辑，可链接 FilmGrab 或其他参考页。',
    submitLabel: color ? '保存影调卡' : '创建影调卡',
    wide: true,
    body: `
      <div class="form-section">
        <div class="form-grid">
          <div class="field"><label for="color-film-title">影片 / 影调名称</label><input id="color-film-title" name="filmTitle" value="${esc(color?.filmTitle || '')}" required placeholder="例如 花样年华" /></div>
          <div class="field"><label for="color-original-title">原名 / 英文名</label><input id="color-original-title" name="originalTitle" value="${esc(color?.originalTitle || '')}" placeholder="In the Mood for Love" /></div>
          <div class="field"><label for="color-year">年份</label><input id="color-year" name="year" value="${esc(color?.year || '')}" placeholder="2000" /></div>
          <div class="field"><label for="color-director">导演</label><input id="color-director" name="director" value="${esc(color?.director || '')}" /></div>
          <div class="field"><label for="color-cinematographer">摄影指导</label><input id="color-cinematographer" name="cinematographer" value="${esc(color?.cinematographer || '')}" /></div>
          <div class="field"><label for="color-category">影调分类</label><input id="color-category" name="category" value="${esc(color?.category || '')}" placeholder="例如 都市霓虹 / 自然光暖调" /></div>
          <div class="field"><label for="color-temperature">色温</label><input id="color-temperature" name="temperature" value="${esc(color?.temperature || '')}" placeholder="冷 / 暖 / 混合" /></div>
          <div class="field"><label for="color-contrast">对比度</label><input id="color-contrast" name="contrast" value="${esc(color?.contrast || '')}" placeholder="低 / 中 / 高" /></div>
          <div class="field span-2"><label for="color-palette">色板 HEX <span class="field-hint">用逗号分隔，建议 5 个</span></label><input id="color-palette" name="palette" class="tag-input" value="${esc(palette)}" /></div>
          <div class="field span-2"><label for="color-tone">整体影调</label><textarea id="color-tone" name="tone" class="compact-area" placeholder="色彩关系和情绪气质">${esc(color?.tone || '')}</textarea></div>
          <div class="field span-2"><label for="color-lighting">光线结构</label><textarea id="color-lighting" name="lighting" class="compact-area">${esc(color?.lighting || '')}</textarea></div>
          <div class="field"><label for="color-materials">材质与空气</label><textarea id="color-materials" name="materials" class="compact-area">${esc(color?.materials || '')}</textarea></div>
          <div class="field"><label for="color-camera">镜头与构图</label><textarea id="color-camera" name="camera" class="compact-area">${esc(color?.camera || '')}</textarea></div>
          <div class="field span-2"><label for="color-prompt">可复制影调提示词</label><textarea id="color-prompt" name="prompt" style="min-height:180px">${esc(color?.prompt || '')}</textarea></div>
          <div class="field span-2"><label for="color-negative">负面提示词</label><textarea id="color-negative" name="negative" class="tall-area">${esc(color?.negative || '')}</textarea></div>
          <div class="field span-2"><label for="color-reference-url">参考链接</label><input id="color-reference-url" name="referenceUrl" value="${esc(color?.referenceUrl || '')}" placeholder="https://film-grab.com/?s=..." /></div>
          <div class="field span-2"><label for="color-tags">标签 <span class="field-hint">用逗号分隔</span></label><input id="color-tags" name="tags" class="tag-input" value="${esc((color?.tags || []).join(', '))}" /></div>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const payload = {
        filmTitle: data.get('filmTitle'),
        originalTitle: data.get('originalTitle'),
        year: data.get('year'),
        director: data.get('director'),
        cinematographer: data.get('cinematographer'),
        category: data.get('category'),
        temperature: data.get('temperature'),
        contrast: data.get('contrast'),
        palette: data.get('palette'),
        tone: data.get('tone'),
        lighting: data.get('lighting'),
        materials: data.get('materials'),
        camera: data.get('camera'),
        prompt: data.get('prompt'),
        negative: data.get('negative'),
        referenceUrl: data.get('referenceUrl'),
        tags: data.get('tags'),
        source: color?.source || '本地影调卡'
      };
      if (!payload.filmTitle.trim()) throw new Error('请填写影片或影调名称');
      if (!payload.prompt.trim()) throw new Error('请填写影调提示词');
      if (color) {
        await api(`/api/color-library/${encodeURIComponent(color.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast('影调卡已保存');
      } else {
        await api('/api/color-library', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        toast('影调卡已创建');
      }
      await loadColorLibrary();
      render();
    }
  });
}

async function deleteColorCard(id) {
  if (!canDeleteGlobalLibrary()) return toast('只有管理员可以删除全局影调卡', 'error');
  const color = appState.colorLibrary?.find((item) => item.id === id);
  if (!color) return;
  if (!window.confirm(`管理员确认删除影调卡「${color.filmTitle}」吗？`)) return;
  try {
    await api(`/api/color-library/${encodeURIComponent(id)}?confirm=1`, { method: 'DELETE' });
    await loadColorLibrary();
    render();
    toast('影调卡已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function copyColorPrompt(id) {
  const color = appState.colorLibrary?.find((item) => item.id === id);
  if (!color) return;
  copyText(`【影调】${color.filmTitle}${color.year ? `（${color.year}）` : ''}\n【色板】${(color.palette || []).join(', ')}\n【整体影调】${color.tone}\n\n${color.prompt}\n\n【负面提示词】\n${color.negative}`, '影调提示词已复制');
}

function splitLines(value) {
  return String(value || '').split('\n').map((line) => line.trim()).filter(Boolean);
}

function setBusy(button, busy, text = '保存中…') {
  if (!button) return;
  if (busy) {
    button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.textContent = text;
  } else {
    button.disabled = false;
    if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
  }
}

/* Uploads */
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
}

function uploadWithProgress(url, file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('X-Filename', encodeURIComponent(file.name));
    xhr.upload.addEventListener('progress', (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.max(0, Math.min(100, event.loaded / event.total * 100)), event.loaded, event.total);
    });
    xhr.addEventListener('load', () => {
      let payload = {};
      try { payload = JSON.parse(xhr.responseText || '{}'); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100, file.size, file.size);
        resolve(payload);
      } else {
        reject(new Error(payload.error || `上传失败 (${xhr.status})`));
      }
    });
    xhr.addEventListener('error', () => reject(new Error('网络中断，上传失败')));
    xhr.addEventListener('abort', () => reject(new Error('上传已取消')));
    xhr.send(file);
  });
}

function downloadBatchZipWithProgress(url, body, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.responseType = 'blob';
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.addEventListener('progress', (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.max(0, Math.min(100, event.loaded / event.total * 100)), event.loaded, event.total);
    });
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        let payload = {};
        try { payload = JSON.parse(String(reader.result || '{}')); } catch {}
        reject(new Error(payload.error || `批量下载失败 (${xhr.status})`));
      };
      reader.onerror = () => reject(new Error(`批量下载失败 (${xhr.status})`));
      reader.readAsText(xhr.response);
    });
    xhr.addEventListener('error', () => reject(new Error('网络中断，批量下载失败')));
    xhr.addEventListener('abort', () => reject(new Error('批量下载已取消')));
    xhr.send(JSON.stringify(body));
  });
}

function updateUploadProgress(container, percent, label = '') {
  if (!container) return;
  container.hidden = false;
  const value = Math.max(0, Math.min(100, Number(percent) || 0));
  const fill = container.querySelector('[data-upload-progress-fill]');
  const percentNode = container.querySelector('[data-upload-progress-percent]');
  const labelNode = container.querySelector('[data-upload-progress-label]');
  if (fill) fill.style.width = `${value}%`;
  if (percentNode) percentNode.textContent = `${Math.round(value)}%`;
  if (labelNode && label) labelNode.textContent = label;
}

function createBackgroundUploadTask(title, file) {
  let root = document.getElementById('upload-task-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'upload-task-root';
    root.className = 'upload-task-root';
    document.body.appendChild(root);
  }
  const node = document.createElement('div');
  node.className = 'upload-task';
  node.innerHTML = `
    <div class="upload-task-head"><strong></strong><b>0%</b></div>
    <span class="upload-task-file"></span>
    <div class="upload-task-track"><i></i></div>
  `;
  node.querySelector('strong').textContent = title;
  node.querySelector('.upload-task-file').textContent = file.name;
  root.appendChild(node);
  const update = (percent, label = '') => {
    const value = Math.max(0, Math.min(100, Number(percent) || 0));
    node.querySelector('b').textContent = `${Math.round(value)}%`;
    node.querySelector('.upload-task-track i').style.width = `${value}%`;
    if (label) node.querySelector('.upload-task-file').textContent = label;
  };
  const finish = (message, type = 'success') => {
    node.classList.add(type);
    update(100, message);
    setTimeout(() => node.remove(), type === 'error' ? 8000 : 4000);
  };
  return { update, finish, node };
}

async function uploadImageFile(file) {
  if (!file) return '';
  if (!file.type.startsWith('image/')) throw new Error('请选择图片文件');
  if (isLiveAiProject(appState.project)) {
    if (file.size > 200 * 1024 * 1024) throw new Error('实拍+AI项目单张图片不能超过 200 MB');
    const response = await fetch(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/images/upload`, {
      method: 'POST',
      headers: { 'Content-Type': file.type || 'image/png', 'X-Filename': encodeURIComponent(file.name) },
      body: file
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || '实拍+AI图片上传失败');
    return payload.url;
  }
  if (file.size > 12 * 1024 * 1024) throw new Error('单张图片不能超过 12 MB');
  const dataUrl = await readFileAsDataUrl(file);
  const result = await api('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ filename: file.name, dataUrl })
  });
  return result.url;
}

async function uploadVideoFile(file) {
  if (!file) return '';
  if (!file.type.startsWith('video/')) throw new Error('请选择视频文件');
  if (file.size > 200 * 1024 * 1024) throw new Error('单个视频不能超过 200 MB');
  const response = await fetch('/api/upload-video', {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'video/mp4',
      'X-Filename': encodeURIComponent(file.name)
    },
    body: file
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || '视频上传失败');
  return payload.url;
}

async function uploadSelectedImage(form, inputName) {
  const input = form.elements.namedItem(inputName);
  const file = input?.files?.[0];
  return file ? uploadImageFile(file) : '';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

async function openScriptImportModal() {
  if (!appState.project) return;
  let llmStatus = null;
  try {
    llmStatus = await api('/api/llm/status');
  } catch {}
  const modelLabel = llmStatus?.available ? llmStatus.model : '本机模型暂不可用，将使用基础分段回退';
  showModal({
    title: '导入剧本并智能拆解',
    subtitle: '上传 Word 或 TXT 后，本机大模型会拆分剧集、整理视频提示词、提取人物与道具，先预览再写入项目。',
    submitLabel: '开始分析',
    wide: true,
    body: `
      <div class="script-import-flow">
        <div class="script-import-status">
          <span class="script-import-status-dot ${llmStatus?.available ? 'online' : ''}"></span>
          <div><strong>${llmStatus?.available ? '本机大语言模型已就绪' : '本机模型未就绪'}</strong><small>${esc(modelLabel)}</small></div>
        </div>
        <label class="upload-drop script-import-drop">
          <input type="file" name="scriptFile" accept=".docx,.txt,.md,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required />
          <span class="upload-drop-copy">${icon('upload')}<strong>选择剧本文件或拖拽到这里</strong><span>支持 .docx / .txt / .md，最大 12 MB；旧版 .doc 请先另存为 .docx</span></span>
        </label>
        <div class="script-uploaded-status" data-script-uploaded hidden></div>
        <div class="script-import-notes">
          <span>${icon('spark')} 自动识别集数、剧集正文、AI 视频提示词、人物档案、人物关系线索和关键道具。</span>
          <span>${icon('shield')} 分析先在本机完成并显示预览，确认后才会写入当前项目。</span>
          <span>${icon('clock')} 长剧本分析可能需要几十秒到数分钟，请保持页面打开。</span>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const file = form.elements.namedItem('scriptFile')?.files?.[0];
      if (!file) throw new Error('请选择剧本文件');
      if (file.size > 12 * 1024 * 1024) throw new Error('剧本文件不能超过 12 MB');
      const dataBase64 = await readFileAsDataUrl(file);
      const result = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/script-import/analyze`, {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataBase64 })
      });
      setTimeout(() => showScriptImportPreview(result), 0);
    }
  });
  const scriptInput = modalRoot.querySelector('input[name="scriptFile"]');
  const uploadedStatus = modalRoot.querySelector('[data-script-uploaded]');
  scriptInput?.addEventListener('change', () => {
    const file = scriptInput.files?.[0];
    if (!uploadedStatus) return;
    uploadedStatus.hidden = !file;
    if (!file) return;
    const isWord = /\.docx$/i.test(file.name);
    uploadedStatus.innerHTML = `${icon(isWord ? 'book' : 'check')}<div><strong>${isWord ? 'Word 文档已上传' : '剧本文档已上传'}</strong><span>${esc(file.name)} · ${formatCreditNumber(file.size / 1024)} KB</span></div>`;
    hydrateIcons(uploadedStatus);
  });
}

function showScriptImportPreview(result) {
  const analysis = result.analysis || {};
  const episodes = analysis.episodes || [];
  const characters = analysis.characters || [];
  const scenes = analysis.scenes || [];
  const props = analysis.props || [];
  showModal({
    title: '剧本分析预览',
    subtitle: `已读取 ${formatNumber(result.textLength || 0)} 个字符。确认以下结构后再导入当前项目。`,
    submitLabel: '导入到当前项目',
    wide: true,
    body: `
      ${result.warning ? `<div class="script-import-warning">${icon('shield')}<span>${esc(result.warning)}</span></div>` : ''}
      <div class="script-analysis-summary">
        <article><span>剧集</span><strong>${formatNumber(episodes.length)}</strong></article>
        <article><span>人物</span><strong>${formatNumber(characters.length)}</strong></article>
        <article><span>场景</span><strong>${formatNumber(scenes.length)}</strong></article>
        <article><span>道具</span><strong>${formatNumber(props.length)}</strong></article>
        <article><span>分析模型</span><strong>${esc(result.model || '规则回退')}</strong></article>
      </div>
      <div class="script-analysis-columns">
        <section class="script-analysis-card">
          <h3>剧集与提示词</h3>
          <div class="script-analysis-list">
            ${episodes.map((episode) => `<article><b>第 ${formatNumber(episode.number)} 集</b><div><strong>${esc(episode.title)}</strong><p>${esc(truncate(episode.logline || episode.script, 120))}</p><small>提示词 ${episode.videoPrompts ? '已生成' : '待补充'} · 节点 ${episode.keyBeats?.length || 0}</small></div></article>`).join('') || '<span class="table-muted">没有识别到剧集。</span>'}
          </div>
        </section>
        <section class="script-analysis-card">
          <h3>人物档案</h3>
          <div class="script-analysis-tags">${characters.map((character) => `<span>${esc(character.name)}${character.role ? ` · ${esc(character.role)}` : ''}</span>`).join('') || '<span class="table-muted">没有识别到人物。</span>'}</div>
          <h3>场景档案</h3>
          <div class="script-analysis-tags">${scenes.map((scene) => `<span>${esc(scene.name)}</span>`).join('') || '<span class="table-muted">没有识别到场景。</span>'}</div>
          <h3>道具与场景物</h3>
          <div class="script-analysis-tags">${props.map((prop) => `<span>${esc(prop.name)}</span>`).join('') || '<span class="table-muted">没有识别到道具。</span>'}</div>
        </section>
      </div>
      <label class="script-replace-option">
        <input type="checkbox" name="replaceEpisodes" ${result.longScript || episodes.length >= 20 ? 'checked' : ''} />
        <span><strong>重整剧集</strong><small>删除无剧情空白集、重新从第 1 集连续编号，并按本次分析重建剧集列表。人物、场景和道具仍会复用同名档案。</small></span>
      </label>
      <div class="script-analysis-hint">未勾选“重整剧集”时使用合并模式，只删除空白集并补充同名内容；勾选后会按本次分析重建全部剧集。人物、场景和道具会进入资产库，可稍后上传参考图。</div>
    `,
    onSubmit: async (form) => {
      const replaceEpisodes = Boolean(form.elements.namedItem('replaceEpisodes')?.checked);
      const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/script-import/apply`, {
        method: 'POST',
        body: JSON.stringify({ filename: result.filename, analysis, replaceEpisodes })
      });
      await refreshProjectData();
      appState.episodeId = payload.episodeIds?.[0] || appState.project.episodes[0]?.id || null;
      goProjectSection('episodes');
      toast(`已重整 ${payload.episodes} 集，并导入 ${payload.characters} 个人物、${payload.scenes} 个场景和 ${payload.props} 个道具`);
    }
  });
}

function openSectionNoteEditor(sectionKey) {
  if (!appState.project) return;
  const meta = SECTION_EDITOR_META[sectionKey] || {
    title: `${NAV_META[sectionKey]?.title || '项目页面'}说明`,
    focus: ['项目目标', '负责人和协作边界', '风险与下一步']
  };
  const currentNote = appState.project.sectionNotes?.[sectionKey] || '';
  showModal({
    title: meta.title,
    subtitle: '这里的说明会保存到当前项目，项目团队成员进入本页时都能看到，并可以继续修改。',
    submitLabel: '保存本页说明',
    wide: true,
    body: `
      <div class="form-section">
        <div class="section-editor-focus-grid">
          ${meta.focus.map((item, index) => `<div><b>${formatNumber(index + 1)}</b><span>${esc(item)}</span></div>`).join('')}
        </div>
      </div>
      <div class="form-section">
        <div class="field">
          <label for="section-note-editor">项目工作说明 / 当前进展 / 待办</label>
          <textarea id="section-note-editor" name="sectionNote" class="tall-area" placeholder="填写本页对应的项目目标、负责人、交付标准、风险和下一步工作。">${esc(currentNote)}</textarea>
          <span class="field-hint">建议按“目标 → 负责人 → 当前进展 → 阻塞 → 下一步”记录，便于协作编辑和交接。</span>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const note = String(new FormData(form).get('sectionNote') || '').trim();
      const sectionNotes = {
        ...(appState.project.sectionNotes || {}),
        [sectionKey]: note
      };
      const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ sectionNotes })
      });
      appState.project = payload.project;
      render();
      toast('本页工作说明已保存');
    }
  });
}

/* New project */
function openProjectModal(groupHint = null) {
  const roleGroup = PROFESSIONAL_ROLE_PROJECT_GROUP[appState.user?.professionalRole] || null;
  const selectedGroup = roleGroup || groupHint || groupForCurrentView() || 'production';
  const groupLocked = Boolean(roleGroup);
  const isTech = selectedGroup === 'technology';
  const isOps = selectedGroup === 'operations';
  const workflowChoiceEnabled = selectedGroup === 'production';
  const projectBriefLabel = isTech ? '技术目标' : isOps ? '运营目标' : '一句话梗概';
  const projectBriefPlaceholder = isTech ? '要解决的业务问题、交付物与验收目标' : isOps ? '目标用户、渠道、增长或转化目标' : '这个项目最核心的一句话是什么？';
  showModal({
    title: '新建项目',
    subtitle: isTech ? '技术项目会使用模型服务、生产流水线、任务算力、安全合规与交付视图。' : isOps ? '运营项目会使用内容日历、用户增长、数据复盘和交付协作视图。' : '普通影视制作沿用现有流程；实拍+AI 使用独立剧集、片段、故事板和 AI 成品流程。',
    submitLabel: '创建项目',
    wide: true,
    body: `
      ${workflowChoiceEnabled ? `
        <div class="form-section">
          <h3>项目制作方式</h3>
          <div class="project-workflow-choice">
            <label><input type="radio" name="workflowType" value="standard" checked /><span><strong>普通影视制作</strong><small>沿用现在的剧本、剧集、抽卡和成片流程</small></span></label>
            <label><input type="radio" name="workflowType" value="live-ai" /><span><strong>实拍 + AI</strong><small>实拍片段、AI 修改片段、故事板与 AI 成品流程</small></span></label>
          </div>
        </div>
      ` : ''}
      <div class="form-section">
        <div class="form-grid">
          <div class="field"><label for="new-project-title">项目名称</label><input id="new-project-title" name="title" required placeholder="例如 第二部短剧" /></div>
          <div class="field"><label for="new-project-english-title">英文名 / 代号</label><input id="new-project-english-title" name="englishTitle" placeholder="PROJECT 02" /></div>
          <div class="field"><label for="new-project-genre">项目类型</label><input id="new-project-genre" name="genre" placeholder="${isTech ? '内部平台 / 客户定制 / SaaS 私有化' : isOps ? '内容运营 / 账号矩阵 / 活动项目' : '例如 奇幻 / 悬疑'}" /></div>
          <div class="field"><label for="new-project-format">${isTech ? '交付形态' : isOps ? '运营范围' : '形式'}</label><input id="new-project-format" name="format" placeholder="${isTech ? '云端 / 私有化 / API / 工作台' : isOps ? '日常运营 / 发布 / 增长 / 投放' : '例如 横屏 16:9 / 竖屏 9:16'}" /></div>
          <div class="field span-2">
            <label for="new-project-group">项目组</label>
            <select id="new-project-group" name="group" ${groupLocked ? 'disabled' : ''}>${projectGroupOptionsHtml(selectedGroup)}</select>
            ${groupLocked ? `<input type="hidden" name="group" value="${esc(selectedGroup)}" />` : ''}
            <span class="field-hint">${groupLocked ? `当前身份固定进入${esc(projectGroupLabel(selectedGroup))}，项目创建后会自动加入全部制片账号。` : '技术组与运营组项目对对应组全员可见，并自动加入全部制片账号。'}</span>
          </div>
          <div class="field span-2"><label for="new-project-logline">${projectBriefLabel}</label><textarea id="new-project-logline" name="logline" class="compact-area" placeholder="${projectBriefPlaceholder}"></textarea></div>
          <div class="field span-2"><label for="new-project-subtitle">副标题</label><input id="new-project-subtitle" name="subtitle" placeholder="可选" /></div>
        </div>
      </div>
      <div class="form-section">
        <h3>项目封面</h3>
        <label class="upload-drop">
          <input type="file" name="coverFile" accept="image/png,image/jpeg,image/webp,image/gif" data-preview-target="new-project-cover-preview" />
          <img id="new-project-cover-preview" src="/seed/placeholder.svg" alt="" />
          <span class="upload-drop-copy">${icon('upload')}<strong>上传项目封面</strong><span>PNG / JPG / WebP / GIF，最大 12 MB</span></span>
        </label>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const cover = await uploadSelectedImage(form, 'coverFile');
      const title = String(data.get('title') || '').trim();
      const requestedGroup = String(data.get('group') || selectedGroup || 'production');
      const workflowType = String(data.get('workflowType') || 'standard');
      const projectGroup = workflowType === 'live-ai' ? 'production' : requestedGroup;
      if (!title) throw new Error('请填写项目名称');
      const result = await api('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title,
          workflowType,
          englishTitle: data.get('englishTitle'),
          subtitle: data.get('subtitle'),
          group: projectGroup,
          genre: data.get('genre'),
          format: data.get('format'),
          targetDuration: '',
          logline: data.get('logline'),
          synopsis: '',
          theme: '',
          visualStyle: '',
          rules: [],
          worldNotes: '',
          coverImageUrl: cover,
          status: '开发中'
        })
      });
      await loadWorkspace();
      const createdGroup = result.project.group || projectGroup;
      if (createdGroup === 'technology' || createdGroup === 'operations') {
        appState.project = null;
        appState.episodeId = null;
        appState.view = createdGroup === 'technology' ? 'technology-projects' : 'operations-projects';
        setHash(`#${appState.view}`);
      } else if (workflowType === 'live-ai') {
        await loadProject(result.project.id);
        await loadLiveAiLibrary(result.project.id);
        appState.view = 'episodes';
        appState.episodeId = null;
        appState.liveAiSelectedSegmentId = '';
        setHash(projectHash('episodes', result.project.id));
      } else {
        await loadProject(result.project.id);
        appState.view = 'dashboard';
        appState.episodeId = null;
        setHash(projectHash('dashboard', result.project.id));
      }
      render();
      toast(workflowType === 'live-ai' ? '实拍+AI项目已创建' : `项目已创建并归入${projectGroupLabel(createdGroup)}`);
    }
  });
}

/* Character modal */
function openCharacterModal(id = null) {
  const character = id ? getCharacter(id) : null;
  const existingImages = characterImages(character);
  const episodes = appState.project?.episodes || [];
  const episodeChecks = episodes.map((episode) => `
    <label class="check-card">
      <input type="checkbox" name="episodeIds" value="${esc(episode.id)}" ${(character?.episodeIds || []).includes(episode.id) ? 'checked' : ''} />
      <span class="check-card-copy"><strong>第 ${formatNumber(episode.number)} 集</strong><span>${esc(episode.title)}</span></span>
    </label>
  `).join('');

  showModal({
    title: character ? '编辑人物档案' : '新建人物档案',
    subtitle: '人物只属于当前项目，可继续在图片资产库补充多张参考图。',
    submitLabel: character ? '保存人物' : '创建人物',
    wide: true,
    body: `
      <div class="form-section">
        <div class="form-grid">
          <div class="field"><label for="character-name">姓名</label><input id="character-name" name="name" value="${esc(character?.name || '')}" required placeholder="例如 林见" /></div>
          <div class="field"><label for="character-role">身份 / 定位</label><input id="character-role" name="role" value="${esc(character?.role || '')}" placeholder="例如 主角 / 单元人物" /></div>
          <div class="field"><label for="character-age">年龄</label><input id="character-age" name="age" value="${esc(character?.age || '')}" /></div>
          <div class="field"><label for="character-species">物种</label><input id="character-species" name="species" value="${esc(character?.species || '')}" /></div>
        </div>
      </div>
      <div class="form-section">
        <h3>人物图片 / 多套服装造型</h3>
        ${existingImages.length ? `<div class="character-modal-image-grid">${existingImages.map((url, index) => `<figure><img src="${esc(url)}" alt="" /><figcaption>${index === 0 ? '当前封面' : `造型 ${index + 1}`}</figcaption></figure>`).join('')}</div>` : ''}
        <label class="upload-drop">
          <input type="file" name="imageFiles" multiple accept="image/png,image/jpeg,image/webp,image/gif" data-preview-target="character-image-preview" />
          <img id="character-image-preview" src="${esc(imageOrPlaceholder(character?.primaryImageUrl))}" alt="" />
          <span class="upload-drop-copy">${icon('upload')}<strong>点击或拖拽上传多张人物图片</strong><span>可一次选择多套服装、多角度和表情参考；第一张或当前封面作为卡片封面</span></span>
        </label>
      </div>
      <div class="form-section">
        <div class="form-grid">
          <div class="field span-2"><label for="character-description">人物描述</label><textarea id="character-description" name="description" class="compact-area">${esc(character?.description || '')}</textarea></div>
          <div class="field span-2"><label for="character-visual-notes">视觉与表演提示</label><textarea id="character-visual-notes" name="visualNotes" class="compact-area">${esc(character?.visualNotes || '')}</textarea></div>
          <div class="field"><label for="character-color">识别色</label><input id="character-color" name="color" type="color" value="${safeColor(character?.color)}" style="height:44px;padding:5px" /></div>
          <div class="field"><label for="character-tags">标签 <span class="field-hint">用逗号分隔</span></label><input id="character-tags" name="tags" class="tag-input" value="${esc((character?.tags || []).join(', '))}" /></div>
          <div class="field span-2"><span class="field-label">关联剧集</span><div class="check-grid">${episodeChecks || '<span class="field-hint">当前项目还没有剧集。</span>'}</div></div>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const files = [...(form.elements.namedItem('imageFiles')?.files || [])];
      const uploadedUrls = [];
      for (const file of files) {
        uploadedUrls.push(await uploadImageFile(file));
      }
      const imageUrls = [...new Set([...characterImages(character), ...uploadedUrls].filter(Boolean))];
      const payload = {
        name: data.get('name'),
        role: data.get('role'),
        age: data.get('age'),
        species: data.get('species'),
        description: data.get('description'),
        visualNotes: data.get('visualNotes'),
        color: data.get('color'),
        tags: data.get('tags'),
        episodeIds: data.getAll('episodeIds'),
        primaryImageUrl: character?.primaryImageUrl || imageUrls[0] || '',
        imageUrls
      };
      if (!payload.name.trim()) throw new Error('请填写人物姓名');
      const projectId = appState.project.id;
      if (character) {
        await api(`/api/projects/${encodeURIComponent(projectId)}/characters/${encodeURIComponent(character.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast('人物档案已保存');
      } else {
        await api(`/api/projects/${encodeURIComponent(projectId)}/characters`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        toast('人物已创建，并加入当前项目资产库');
      }
      await refreshProjectData();
      render();
    }
  });
}

async function uploadCharacterImages(characterId, files) {
  const character = getCharacter(characterId);
  if (!character || !appState.project) return;
  const list = [...(files || [])].filter(Boolean);
  if (!list.length) return;
  try {
    const uploadedUrls = [];
    for (const file of list) uploadedUrls.push(await uploadImageFile(file));
    const imageUrls = [...new Set([...characterImages(character), ...uploadedUrls])];
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/characters/${encodeURIComponent(characterId)}`, {
      method: 'PUT',
      body: JSON.stringify({
        imageUrls,
        primaryImageUrl: character.primaryImageUrl || imageUrls[0] || ''
      })
    });
    await refreshProjectData();
    render();
    toast(`已为「${character.name}」添加 ${uploadedUrls.length} 张图片`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

function imageDownloadFilename(name, url, index = 0) {
  const ext = (String(url || '').match(/\.(png|jpe?g|webp|gif)(?:\?|$)/i)?.[1] || 'jpg').toLowerCase();
  const safeName = String(name || '人物图片').replace(/[\\/:*?"<>|]+/g, '-').trim() || '人物图片';
  return `${safeName}-${String(index + 1).padStart(2, '0')}.${ext}`;
}

async function downloadCharacterImage(url, name, index = 0) {
  if (!url) return toast('当前没有可下载的图片', 'error');
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('图片下载失败');
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = imageDownloadFilename(name, url, index);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
    toast('人物图片已开始下载');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteCharacterImage(characterId, imageUrl) {
  const character = getCharacter(characterId);
  if (!character || !imageUrl) return;
  if (!window.confirm(`确定从「${character.name}」的人物档案中删除这张图片吗？\n\n关联的图片资产和剧集图片引用也会一起清理。`)) return;
  const galleryOpen = Boolean(modalRoot.querySelector('[data-character-gallery]'));
  const previousImages = characterImages(character);
  const deletedIndex = Math.max(0, previousImages.indexOf(imageUrl));
  const nextUrl = previousImages[deletedIndex + 1] || previousImages[deletedIndex - 1] || '';
  const scrollTop = window.scrollY;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/characters/${encodeURIComponent(characterId)}/images`, {
      method: 'DELETE',
      body: JSON.stringify({ imageUrl })
    });
    await refreshProjectData();
    render();
    requestAnimationFrame(() => window.scrollTo({ top: scrollTop, behavior: 'auto' }));
    if (galleryOpen) {
      const nextCharacter = getCharacter(characterId);
      const remainingImages = characterImages(nextCharacter);
      if (nextCharacter && remainingImages.length) openCharacterGallery(characterId, nextUrl || remainingImages[0]);
      else closeModal();
    }
    toast('人物图片已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openCharacterGallery(characterId, initialUrl = '') {
  const character = getCharacter(characterId);
  if (!character) return;
  const images = characterImages(character);
  if (!images.length) return toast('这个人物还没有上传图片', 'error');
  let selectedUrl = images.includes(initialUrl) ? initialUrl : images[0];
  const canEdit = Boolean(appState.user?.permissions?.edit);
  showModal({
    title: `${character.name} · 人物图片`,
    subtitle: '点击缩略图可切换放大预览；可下载当前图片，也可把当前图片设为人物卡片封面。',
    submitLabel: '关闭',
    wide: true,
    body: `
      <div class="character-gallery" data-character-gallery data-character-id="${esc(character.id)}">
        <div class="character-gallery-stage">
          <button type="button" class="character-gallery-nav prev" data-gallery-prev aria-label="上一张">‹</button>
          <img data-gallery-main src="${esc(selectedUrl)}" alt="${esc(character.name)} 人物图片" />
          <button type="button" class="character-gallery-nav next" data-gallery-next aria-label="下一张">›</button>
          <span class="character-gallery-counter" data-gallery-counter>1 / ${images.length}</span>
        </div>
        <div class="character-gallery-toolbar">
          <button class="button button-primary compact" type="button" data-gallery-download>${icon('download')} 下载当前图片</button>
          ${canEdit ? `<button class="button button-ghost compact" type="button" data-gallery-set-cover>${icon('check')} 设为卡片封面</button>` : ''}
          ${canEdit ? `<button class="button button-danger compact" type="button" data-gallery-delete>${icon('trash')} 删除当前图片</button>` : ''}
        </div>
        <div class="character-gallery-thumbnails">
          ${images.map((url, index) => `<button type="button" class="${url === selectedUrl ? 'is-active' : ''}" data-gallery-thumb data-index="${index}" data-url="${esc(url)}"><img src="${esc(url)}" alt="缩略图 ${index + 1}" loading="lazy" /><span>${index + 1}</span></button>`).join('')}
        </div>
        ${canEdit ? `<label class="upload-drop character-gallery-upload">
          <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" data-gallery-upload />
          <span class="upload-drop-copy">${icon('upload')}<strong>继续上传多张人物图片</strong><span>可继续补充服装、角度、表情与不同阶段造型</span></span>
        </label>` : ''}
      </div>
    `,
    onSubmit: async () => {}
  });

  const gallery = modalRoot.querySelector('[data-character-gallery]');
  if (!gallery) return;
  const main = gallery.querySelector('[data-gallery-main]');
  const counter = gallery.querySelector('[data-gallery-counter]');
  const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
  const update = (url) => {
    const index = Math.max(0, images.indexOf(url));
    selectedUrl = images[index] || images[0];
    if (main) main.src = selectedUrl;
    if (counter) counter.textContent = `${index + 1} / ${images.length}`;
    thumbs.forEach((button, thumbIndex) => button.classList.toggle('is-active', thumbIndex === index));
  };
  update(selectedUrl);
  thumbs.forEach((button) => button.addEventListener('click', () => update(button.dataset.url)));
  gallery.querySelector('[data-gallery-prev]')?.addEventListener('click', () => {
    const index = images.indexOf(selectedUrl);
    update(images[(index - 1 + images.length) % images.length]);
  });
  gallery.querySelector('[data-gallery-next]')?.addEventListener('click', () => {
    const index = images.indexOf(selectedUrl);
    update(images[(index + 1) % images.length]);
  });
  gallery.querySelector('[data-gallery-download]')?.addEventListener('click', () => {
    downloadCharacterImage(selectedUrl, character.name, images.indexOf(selectedUrl));
  });
  gallery.querySelector('[data-gallery-delete]')?.addEventListener('click', () => {
    deleteCharacterImage(character.id, selectedUrl);
  });
  gallery.querySelector('[data-gallery-set-cover]')?.addEventListener('click', async () => {
    try {
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/characters/${encodeURIComponent(character.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ primaryImageUrl: selectedUrl, imageUrls: images })
      });
      await refreshProjectData();
      closeModal();
      render();
      toast('已设为人物卡片封面');
    } catch (error) {
      toast(error.message, 'error');
    }
  });
  gallery.querySelector('[data-gallery-upload]')?.addEventListener('change', async (event) => {
    const files = [...(event.target.files || [])];
    if (!files.length) return;
    await uploadCharacterImages(character.id, files);
    closeModal();
  });
}

/* Asset modal */
function openAssetModal(id = null, initialCategory = '') {
  const asset = id ? getAsset(id) : null;
  const project = appState.project;
  const categories = [...new Set([...ASSET_CATEGORIES, ...(project.assets || []).map((item) => item.category).filter(Boolean)])];
  const selectedCategory = asset?.category || initialCategory || '人物';
  const characterOptions = project.characters.map((character) => `<option value="${esc(character.id)}" ${asset?.characterId === character.id ? 'selected' : ''}>${esc(character.name)}</option>`).join('');
  const episodeChecks = project.episodes.map((episode) => `
    <label class="check-card">
      <input type="checkbox" name="episodeIds" value="${esc(episode.id)}" ${(asset?.episodeIds || []).includes(episode.id) ? 'checked' : ''} />
      <span class="check-card-copy"><strong>第 ${formatNumber(episode.number)} 集</strong><span>${esc(episode.title)}</span></span>
    </label>
  `).join('');

  showModal({
    title: asset ? '编辑图片资产' : '上传图片资产',
    subtitle: `图片会归档到「${project.title}」项目，不会出现在其他项目。`,
    submitLabel: asset ? '保存资产' : '上传并保存',
    wide: true,
    body: `
      <div class="form-section">
        <label class="upload-drop">
          <input type="file" name="imageFile" accept="image/png,image/jpeg,image/webp,image/gif" data-preview-target="asset-image-preview" ${asset ? '' : 'required'} />
          <img id="asset-image-preview" src="${esc(asset ? imageOrPlaceholder(asset.imageUrl) : '/seed/placeholder.svg')}" alt="" />
          <span class="upload-drop-copy">${icon('upload')}<strong>${asset ? '替换这张资产图片' : '选择一张图片'}</strong><span>PNG / JPG / WebP / GIF，最大 12 MB</span></span>
        </label>
      </div>
      <div class="form-section">
        <div class="form-grid">
          <div class="field span-2"><label for="asset-name">资产名称</label><input id="asset-name" name="name" value="${esc(asset?.name || '')}" required /></div>
          <div class="field">
            <label for="asset-category">资产分类</label>
            <input id="asset-category" name="category" list="asset-category-options" value="${esc(selectedCategory)}" placeholder="选择或输入分类" />
            <datalist id="asset-category-options">${categories.map((category) => `<option value="${esc(category)}"></option>`).join('')}</datalist>
            <small>可使用预置分类，也可以直接输入自定义分类。</small>
          </div>
          <div class="field"><label for="asset-character">关联人物</label><select id="asset-character" name="characterId"><option value="">不关联</option>${characterOptions}</select></div>
          <div class="field span-2"><label for="asset-notes">说明与使用方式</label><textarea id="asset-notes" name="notes" class="compact-area">${esc(asset?.notes || '')}</textarea></div>
          <div class="field span-2"><label for="asset-tags">标签 <span class="field-hint">用逗号分隔</span></label><input id="asset-tags" name="tags" class="tag-input" value="${esc((asset?.tags || []).join(', '))}" /></div>
          <div class="field span-2"><span class="field-label">关联剧集</span><div class="check-grid">${episodeChecks || '<span class="field-hint">当前项目还没有剧集。</span>'}</div></div>
        </div>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const uploaded = await uploadSelectedImage(form, 'imageFile');
      const payload = {
        name: data.get('name'),
        category: data.get('category'),
        characterId: data.get('characterId') || null,
        notes: data.get('notes'),
        tags: data.get('tags'),
        episodeIds: data.getAll('episodeIds'),
        imageUrl: uploaded || asset?.imageUrl || ''
      };
      if (!payload.name.trim()) throw new Error('请填写资产名称');
      if (!payload.imageUrl) throw new Error('请先选择图片');
      const projectId = project.id;
      if (asset) {
        await api(`/api/projects/${encodeURIComponent(projectId)}/assets/${encodeURIComponent(asset.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        toast('图片资产已保存');
      } else {
        await api(`/api/projects/${encodeURIComponent(projectId)}/assets`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        toast('图片已上传到当前项目资产库');
      }
      await refreshProjectData();
      render();
    }
  });
}

/* Generic modal */
function closeModal() {
  modalRoot.innerHTML = '';
  document.body.classList.remove('modal-open');
}

function showModal({ title, subtitle = '', body, submitLabel = '保存', onSubmit, wide = false, modalClass = '' }) {
  document.body.classList.add('modal-open');
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <form class="modal ${wide ? 'wide' : ''} ${esc(modalClass)}">
        <div class="modal-form">
          <header class="modal-header">
            <div><h2>${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>
            <button class="icon-button" type="button" data-modal-close title="关闭">${icon('close')}</button>
          </header>
          <div class="modal-body">${body}</div>
          <footer class="modal-footer">
            <button class="button button-ghost" type="button" data-modal-close>取消</button>
            <button class="button button-primary" type="submit">${icon('check')} ${esc(submitLabel)}</button>
          </footer>
        </div>
      </form>
    </div>
  `;
  hydrateIcons(modalRoot);
  const form = modalRoot.querySelector('form');
  const backdrop = modalRoot.querySelector('.modal-backdrop');
  const submit = form.querySelector('[type="submit"]');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setBusy(submit, true, '处理中…');
    try {
      await onSubmit(form);
      closeModal();
    } catch (error) {
      toast(error.message, 'error');
      setBusy(submit, false);
    }
  });
  modalRoot.querySelectorAll('[data-modal-close]').forEach((button) => button.addEventListener('click', closeModal));
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeModal();
  });
  bindFilePreviews(modalRoot);
  enhanceFileDropZones(modalRoot);
  modalRoot.querySelector('input:not([type="file"]), textarea, select')?.focus();
}

function bindFilePreviews(root) {
  root.querySelectorAll('input[type="file"][data-preview-target]').forEach((input) => {
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      const target = document.getElementById(input.dataset.previewTarget);
      if (!file || !target) return;
      const reader = new FileReader();
      reader.onload = () => {
        target.src = reader.result;
        target.hidden = false;
      };
      reader.readAsDataURL(file);
    });
  });
}

function fileMatchesAccept(file, accept = '') {
  if (!accept.trim()) return true;
  const filename = String(file.name || '').toLowerCase();
  const mime = String(file.type || '').toLowerCase();
  return accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith('.')) return filename.endsWith(rule);
    if (rule.endsWith('/*')) return mime.startsWith(rule.slice(0, -1));
    return mime === rule;
  });
}

function enhanceFileDropZones(root = document) {
  root.querySelectorAll('input[type="file"]').forEach((input) => {
    if (input.dataset.dropZoneBound === '1') return;
    input.dataset.dropZoneBound = '1';
    const zone = input.closest('.upload-drop, label, .field, .credit-note-field') || input.parentElement;
    if (!zone) return;
    zone.classList.add('drag-file-zone');
    let dragDepth = 0;
    zone.addEventListener('dragenter', (event) => {
      event.preventDefault();
      dragDepth += 1;
      zone.classList.add('is-dragover');
    });
    zone.addEventListener('dragover', (event) => {
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    });
    zone.addEventListener('dragleave', (event) => {
      event.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) zone.classList.remove('is-dragover');
    });
    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      dragDepth = 0;
      zone.classList.remove('is-dragover');
      const file = event.dataTransfer?.files?.[0];
      if (!file) return;
      if (!fileMatchesAccept(file, input.accept)) {
        toast('这个文件类型不符合当前上传窗口要求', 'error');
        return;
      }
      const explicitMaxBytes = Number(input.dataset.maxFileSize) || 0;
      const maxBytes = explicitMaxBytes || (String(file.type || '').startsWith('video/') ? 200 * 1024 * 1024 : 12 * 1024 * 1024);
      if (file.size > maxBytes) {
        toast(`文件不能超过 ${formatFileSize(maxBytes)}`, 'error');
        return;
      }
      try {
        input.files = event.dataTransfer.files;
      } catch {
        Object.defineProperty(input, 'files', { value: event.dataTransfer.files, configurable: true });
      }
      input.dispatchEvent(new Event('change', { bubbles: true }));
      toast(`已选择文件：${file.name}`);
    });
  });
}

/* Actions */
function createEpisode() {
  if (!appState.project) return;
  const maxNumber = Math.max(0, ...appState.project.episodes.map((episode) => Number(episode.number) || 0));
  const nextNumber = maxNumber + 1;
  showModal({
    title: '添加剧集',
    subtitle: '填写剧集集数和名称，创建后仍可在“剧集信息”或右上角“修改名称”中继续调整。',
    submitLabel: '创建剧集',
    body: `
      <div class="form-grid">
        <div class="field"><label for="new-episode-number">集数</label><input id="new-episode-number" name="number" type="number" min="1" max="9999" value="${nextNumber}" required /></div>
        <div class="field"><label for="new-episode-title">剧集名称</label><input id="new-episode-title" name="title" maxlength="120" value="第${nextNumber}集" placeholder="例如 初入末世 / 系统觉醒" required /></div>
      </div>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const number = Math.max(1, Math.floor(Number(data.get('number')) || 1));
      const title = String(data.get('title') || '').trim();
      if (!title) throw new Error('请输入剧集名称');
      if (appState.project.episodes.some((episode) => Number(episode.number) === number)) throw new Error('该集数已经存在');
      const projectId = appState.project.id;
      const result = await api(`/api/projects/${encodeURIComponent(projectId)}/episodes`, {
        method: 'POST',
        body: JSON.stringify({ number, title, status: '构思中', duration: '', logline: '', script: '', notes: '', keyBeats: [], nextActions: [], characterIds: [], assetIds: [], progress: 0, publishCopy: '' })
      });
      appState.episodeId = result.episode.id;
      await refreshProjectData();
      appState.view = 'episodes';
      setHash(projectHash('episodes', projectId));
      render();
      toast(`已创建第${formatNumber(number)}集「${title}」`);
    }
  });
}

function openRenameEpisodeModal(episodeId) {
  const episode = getEpisode(episodeId);
  if (!episode) return toast('剧集不存在', 'error');
  showModal({
    title: '修改剧集名称',
    subtitle: `第 ${formatNumber(episode.number)} 集 · 修改后会同步到剧集列表和所有导出内容。`,
    submitLabel: '保存名称',
    body: `
      <div class="field">
        <label for="rename-episode-title">剧集名称</label>
        <input id="rename-episode-title" name="title" maxlength="120" required value="${esc(episode.title)}" placeholder="填写剧集名称" />
      </div>
    `,
    onSubmit: async (form) => {
      const title = String(new FormData(form).get('title') || '').trim();
      if (!title) throw new Error('请输入剧集名称');
      const projectId = appState.project.id;
      await api(`/api/projects/${encodeURIComponent(projectId)}/episodes/${encodeURIComponent(episodeId)}`, {
        method: 'PUT',
        body: JSON.stringify({ title })
      });
      appState.episodeId = episodeId;
      await refreshProjectData();
      render();
      toast(`剧集名称已修改为「${title}」`);
    }
  });
}

async function duplicateEpisode(id) {
  const episode = getEpisode(id);
  if (!episode || !appState.project) return;
  try {
    const projectId = appState.project.id;
    const maxNumber = Math.max(0, ...appState.project.episodes.map((item) => Number(item.number) || 0));
    const result = await api(`/api/projects/${encodeURIComponent(projectId)}/episodes`, {
      method: 'POST',
      body: JSON.stringify({ ...episode, number: maxNumber + 1, title: `${episode.title}（副本）`, status: '构思中', progress: 0 })
    });
    appState.episodeId = result.episode.id;
    await refreshProjectData();
    render();
    toast('剧集副本已创建');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteEpisode(id) {
  const episode = getEpisode(id);
  if (!episode || !appState.project) return;
  if (!canDirectDeleteEpisode()) {
    if (canRequestEpisodeDeletion()) return requestEpisodeDeletion(id);
    return toast('只有导演可以申请删除剧集，管理员负责审批', 'error');
  }
  if (!window.confirm(`确定删除「第 ${formatNumber(episode.number)} 集 · ${episode.title}」吗？\n\n管理员直接删除后不可撤销。`)) return;
  try {
    const projectId = appState.project.id;
    await api(`/api/projects/${encodeURIComponent(projectId)}/episodes/${encodeURIComponent(id)}`, { method: 'DELETE' });
    appState.episodeId = null;
    await refreshProjectData();
    render();
    toast('剧集已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function requestEpisodeDeletion(id) {
  const episode = getEpisode(id);
  if (!episode) return toast('剧集不存在', 'error');
  if (!canRequestEpisodeDeletion()) return toast('只有导演可以申请删除剧集', 'error');
  showModal({
    title: '申请删除剧集',
    subtitle: '提交后需要管理员同意，管理员审批前不会删除剧集内容。',
    submitLabel: '提交删除申请',
    body: `
      <div class="field">
        <label for="episode-delete-reason">删除原因</label>
        <textarea id="episode-delete-reason" name="reason" class="compact-area" maxlength="500" placeholder="说明为什么需要删除第 ${formatNumber(episode.number)} 集「${esc(episode.title)}」"></textarea>
        <small class="field-hint">管理员会在制作提醒中收到申请，并可选择同意或拒绝。</small>
      </div>
    `,
    onSubmit: async (form) => {
      const reason = String(new FormData(form).get('reason') || '').trim();
      const projectId = appState.project.id;
      const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/episodes/${encodeURIComponent(id)}/deletion-request`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
      await refreshProjectData();
      render();
      toast(`删除申请已提交给管理员${payload.notifiedAdmins ? `（${payload.notifiedAdmins} 位）` : ''}`);
    }
  });
}

async function reviewEpisodeDeletion(id, decision) {
  const episode = getEpisode(id);
  if (!episode) return toast('剧集不存在', 'error');
  if (!canDirectDeleteEpisode()) return toast('只有管理员可以审批剧集删除申请', 'error');
  const approve = decision === 'approve';
  const message = approve
    ? `确定同意删除第 ${formatNumber(episode.number)} 集「${episode.title}」吗？\n\n同意后会删除该集内容、抽卡视频索引和成片索引，此操作不可撤销。`
    : `确定拒绝第 ${formatNumber(episode.number)} 集「${episode.title}」的删除申请吗？`;
  if (!window.confirm(message)) return;
  const note = approve ? '' : (window.prompt('可填写拒绝原因（取消则放弃本次操作）', '') ?? null);
  if (!approve && note === null) return;
  try {
    const projectId = appState.project.id;
    await api(`/api/projects/${encodeURIComponent(projectId)}/episodes/${encodeURIComponent(id)}/deletion-request/review`, {
      method: 'POST',
      body: JSON.stringify({ decision, note })
    });
    if (approve) appState.episodeId = null;
    await refreshProjectData();
    render();
    toast(approve ? '已同意删除，剧集已移除' : '已拒绝删除申请');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteCharacter(id) {
  const character = getCharacter(id);
  if (!character || !appState.project) return;
  if (!window.confirm(`确定删除「${character.name}」吗？相关剧集关联会被移除，这个项目中的图片资产本身会保留。`)) return;
  try {
    const projectId = appState.project.id;
    await api(`/api/projects/${encodeURIComponent(projectId)}/characters/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshProjectData();
    render();
    toast('人物已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteAsset(id) {
  const asset = getAsset(id);
  if (!asset || !appState.project) return;
  if (!window.confirm(`确定删除图片资产「${asset.name}」吗？\n\n图片原文件会继续留在本地目录中。`)) return;
  try {
    const projectId = appState.project.id;
    await api(`/api/projects/${encodeURIComponent(projectId)}/assets/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshProjectData();
    render();
    toast('资产记录已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function updateProjectProgress(projectId, progressTag) {
  const project = appState.projects.find((item) => item.id === projectId);
  if (!project) return;
  const previous = projectProgressTag(project);
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(projectId)}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ progressTag })
    });
    project.progressTag = payload.project.progressTag;
    project.updatedAt = payload.project.updatedAt;
    const card = document.querySelector(`[data-project-card="${CSS.escape(projectId)}"]`);
    if (card) {
      const badge = card.querySelector('.project-progress-badge');
      if (badge) {
        badge.textContent = payload.project.progressTag;
        badge.className = `project-progress-badge project-progress-${projectProgressMeta(project).short}`;
      }
      const select = card.querySelector('[data-project-progress]');
      if (select) select.value = payload.project.progressTag;
      const footerCopy = card.querySelector('.project-card-footer-copy > span');
      if (footerCopy) footerCopy.textContent = `${formatDate(payload.project.updatedAt, true)} 更新 · ${Number(project.counts?.progress || 0)}%`;
    }
    toast(`项目进展已更新为「${payload.project.progressTag}」`);
  } catch (error) {
    const select = document.querySelector(`[data-project-progress][data-id="${CSS.escape(projectId)}"]`);
    if (select) select.value = previous;
    toast(error.message, 'error');
  }
}

async function deleteProject(id) {
  const project = appState.projects.find((item) => item.id === id) || (appState.project?.id === id ? appState.project : null);
  if (!project) return;
  if (!window.confirm(`确定删除项目「${project.title}」吗？\n\n这会移除该项目下的剧集、人物和资产索引。图片原文件会继续保留在 data/uploads 中。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await goProjects({ replace: true });
    toast('项目已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function exportEpisode(id) {
  const episode = getEpisode(id);
  if (!episode || !appState.project) return;
  const characters = episodeCharacters(episode).map((character) => character.name).join('、') || '未关联';
  const content = [
    `# 《${appState.project.title}》 第 ${formatNumber(episode.number)} 集 · ${episode.title}`,
    '',
    `- 状态：${episode.status}`,
    `- 时长：${episode.duration || '待定'}`,
    `- 人物：${characters}`,
    `- 完成度：${Number(episode.progress) || 0}%`,
    '',
    '## 一句话梗概',
    '',
    episode.logline || '',
    '',
    '## 关键情节点',
    '',
    ...(episode.keyBeats || []).map((item) => `- ${item}`),
    '',
    '## 剧本',
    '',
    episode.script || '',
    '',
    '## 下一步工作',
    '',
    ...(episode.nextActions || []).map((item) => `- ${item}`),
    ''
  ].join('\n');
  downloadText(content, `第${formatNumber(episode.number)}集-${episode.title}.md`);
}

function downloadText(text, filename) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function saveScheduleNow() {
  await saveScheduleDraft(false);
  if (appState.scheduleSaveStatus === 'saved') toast('项目排期已保存');
}

function copyVideoPrompts() {
  const value = document.querySelector('[name="videoPrompts"]')?.value || '';
  copyText(value, '本集视频提示词已复制');
}

function composeProjectPromptPrefix() {
  const profile = appState.project?.promptProfile || {};
  const sections = [
    ['项目总风格', profile.masterPrompt],
    ['人物一致性', profile.characterPrompt],
    ['场景与美术', profile.scenePrompt],
    ['镜头与运动', profile.cameraPrompt],
    ['负面提示词', profile.negativePrompt],
    ['技术参数', profile.technicalNotes]
  ].filter(([, value]) => String(value || '').trim());
  if (!sections.length) return '';
  return `【项目固定提示词】\n${sections.map(([title, value]) => `【${title}】\n${value}`).join('\n\n')}`;
}

function prependProjectPromptsToEpisode() {
  const textarea = document.querySelector('[name="videoPrompts"]');
  if (!textarea) return;
  const prefix = composeProjectPromptPrefix();
  if (!prefix) return toast('项目固定提示词为空，请先去“项目固定提示词”页面填写', 'error');
  if (textarea.value.includes('【项目固定提示词】')) return toast('视频提示词中已经包含项目固定前缀');
  textarea.value = `${prefix}\n\n---\n\n${textarea.value.trim()}`;
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  toast('项目固定提示词已插入本集视频提示词');
}

function insertVideoShotTemplate() {
  const textarea = document.querySelector('[name="videoPrompts"]');
  if (!textarea) return;
  const template = `## S__｜镜头名称

**时长**：5 秒
**画面**：
**镜头**：
**光线**：
**人物一致性**：
**提示词**：
**负面约束**：

`;
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? start;
  textarea.setRangeText(template, start, end, 'end');
  textarea.focus();
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  toast('已插入单镜头提示词模板');
}

async function copyCurrentScript() {
  const script = document.querySelector('[name="script"]')?.value || '';
  if (!script) return toast('当前剧本为空', 'error');
  try {
    await navigator.clipboard.writeText(script);
    toast('剧本全文已复制');
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = script;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
    toast('剧本全文已复制');
  }
}

function openImagePreview(url, name = '图片预览') {
  if (!url) return toast('当前没有可预览的图片', 'error');
  showModal({
    title: String(name || '图片预览'),
    subtitle: '点击下载原图，或直接关闭预览。',
    submitLabel: '关闭',
    wide: true,
    body: `
      <div class="image-preview-modal">
        <img src="${esc(url)}" alt="${esc(name)}" />
        <div><a class="button button-ghost compact" href="${esc(url)}" download>${icon('download')} 下载原图</a></div>
      </div>
    `,
    onSubmit: async () => {}
  });
}

function activeFeedbackTable() {
  const tables = appState.liveAiFeedback?.tables || [];
  return tables.find((table) => table.id === appState.feedbackActiveTableId) || tables[0] || null;
}

async function saveFeedbackCell(rowId, columnId, value) {
  const table = activeFeedbackTable();
  if (!table) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/feedback/tables/${encodeURIComponent(table.id)}/cells`, {
      method: 'PUT', body: JSON.stringify({ rowId, columnId, value })
    });
    const row = table.rows.find((item) => item.id === rowId);
    if (row) row.cells[columnId] = value;
  } catch (error) {
    toast(error.message, 'error');
  }
}

function bindLiveAiFeedbackEvents() {
  viewRoot.querySelectorAll('[data-action="select-feedback-row"]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const id = button.dataset.id || '';
      appState.feedbackSelectedRowId = id;
      viewRoot.querySelectorAll('[data-feedback-row]').forEach((row) => row.classList.toggle('is-selected', row.dataset.feedbackRow === id));
      viewRoot.querySelectorAll('[data-action="select-feedback-row"]').forEach((node) => node.classList.toggle('is-selected', node.dataset.id === id));
      const info = viewRoot.querySelector('.feedback-selected-info');
      const table = activeFeedbackTable();
      const index = table?.rows.findIndex((row) => row.id === id) ?? -1;
      if (info) info.textContent = index >= 0 ? `已选择第 ${formatNumber(index + 1)} 行` : '点击任意一行左侧圆点选择该行';
      viewRoot.querySelectorAll('[data-action="insert-feedback-row-above"], [data-action="insert-feedback-row-below"]').forEach((node) => { node.disabled = false; });
    });
  });
  viewRoot.querySelectorAll('[data-feedback-cell]').forEach((cell) => {
    cell.addEventListener('paste', (event) => {
      event.preventDefault();
      const text = event.clipboardData?.getData('text/plain') || '';
      document.execCommand('insertText', false, text);
    });
    cell.addEventListener('blur', async () => {
      const table = activeFeedbackTable();
      if (!table) return;
      const row = table.rows.find((item) => item.id === cell.dataset.rowId);
      const previous = row?.cells?.[cell.dataset.columnId] || '';
      const value = cell.textContent || '';
      if (value === previous) return;
      await saveFeedbackCell(cell.dataset.rowId, cell.dataset.columnId, value);
    });
  });
  viewRoot.querySelectorAll('[data-feedback-timecode-cell]').forEach((cell) => {
    cell.querySelectorAll('select').forEach((select) => {
      select.addEventListener('change', async () => {
        const parts = {};
        cell.querySelectorAll('select[data-feedback-timecode-part]').forEach((node) => { parts[node.dataset.feedbackTimecodePart] = node.value; });
        const value = `${parts.hours || '00'}:${parts.minutes || '00'}:${parts.seconds || '00'}`;
        await saveFeedbackCell(cell.dataset.rowId, cell.dataset.columnId, value);
      });
    });
  });
}

async function insertFeedbackRows(position) {
  const table = activeFeedbackTable();
  if (!table) return;
  if (!appState.feedbackSelectedRowId) return toast('请先选择一行', 'error');
  const count = Math.max(1, Math.min(100, Number(document.querySelector('[data-feedback-row-count]')?.value) || 1));
  try {
    const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/feedback/tables/${encodeURIComponent(table.id)}/rows`, {
      method: 'POST',
      body: JSON.stringify({ anchorRowId: appState.feedbackSelectedRowId, position, count })
    });
    appState.liveAiFeedback.tables = appState.liveAiFeedback.tables.map((item) => item.id === table.id ? payload.table : item);
    render();
    toast(`已在${position === 'above' ? '上方' : '下方'}插入 ${count} 行`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openAddFeedbackColumnModal() {
  const table = activeFeedbackTable();
  if (!table) return;
  showModal({
    title: '增加表格列',
    subtitle: '新列会添加到反馈表最后，并自动出现在导出 Excel 中。',
    submitLabel: '增加列',
    body: `<div class="form-grid"><div class="field"><label>列名称</label><input name="label" required maxlength="80" placeholder="例如：审核状态" /></div><div class="field"><label>列类型</label><select name="kind"><option value="text">普通文字</option><option value="timecode">时间码（时:分:秒）</option></select></div></div>`,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/feedback/tables/${encodeURIComponent(table.id)}/columns`, {
        method: 'POST', body: JSON.stringify({ label: data.get('label'), kind: data.get('kind') })
      });
      appState.liveAiFeedback.tables = appState.liveAiFeedback.tables.map((item) => item.id === table.id ? payload.table : item);
      render();
      toast('表格列已增加');
    }
  });
}

function downloadFileWithProgress(url, filename, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.addEventListener('progress', (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.max(0, Math.min(100, event.loaded / event.total * 100)), event.loaded, event.total);
    });
    xhr.addEventListener('load', () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(`下载失败 (${xhr.status})`));
        return;
      }
      const objectUrl = URL.createObjectURL(xhr.response);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename || 'download';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 3000);
      onProgress(100);
      resolve();
    });
    xhr.addEventListener('error', () => reject(new Error('网络中断，下载失败')));
    xhr.addEventListener('abort', () => reject(new Error('下载已取消')));
    xhr.send();
  });
}

async function downloadLiveAiMedia(url, filename) {
  if (!url) return toast('没有可下载的文件', 'error');
  const task = createBackgroundUploadTask('实拍+AI · 下载', { name: filename || '文件' });
  try {
    await downloadFileWithProgress(url, filename, (percent, loaded, total) => {
      task.update(percent, total ? `${formatFileSize(loaded)} / ${formatFileSize(total)}` : '');
    });
    task.finish('下载完成');
    toast('文件下载完成');
  } catch (error) {
    task.finish(`下载失败：${error.message}`, 'error');
    toast(error.message, 'error');
  }
}

async function deleteLiveAiSource(segmentId) {
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/source`, { method: 'DELETE' });
    await loadLiveAiLibrary(appState.project.id);
    appState.liveAiSelectedSegmentId = segmentId;
    render();
    toast('实拍视频已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function deleteLiveAiStoryboard(segmentId, imageId) {
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/storyboards/${encodeURIComponent(imageId)}`, { method: 'DELETE' });
    await loadLiveAiLibrary(appState.project.id);
    if (appState.view === 'storyboard') render();
    toast('故事板图片已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function unconfirmLiveAiRevision(segmentId, revisionId, version) {
  if (!window.confirm(`确定取消修改片段 v${version} 的“确认无修改”吗？取消后会从 AI制作成品移除该版本，并重新开放修改意见和分秒帧批注编辑。`)) return;
  const button = document.querySelector('[data-live-ai-unconfirm]');
  if (button) {
    button.disabled = true;
    button.textContent = '正在取消确认…';
  }
  try {
    const result = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/revisions/${encodeURIComponent(revisionId)}/unconfirm`, { method: 'POST' });
    appState.liveAiLibrary = result;
    appState.liveAiSelectedSegmentId = segmentId;
    appState.liveAiSelectedRevisionId = revisionId;
    appState.liveAiRevisionFocusId = '';
    closeModal();
    if (appState.view === 'draw-assets') render();
    openLiveAiSegmentWorkbench(segmentId);
    toast(`已取消 v${version} 的确认无修改，现在可以继续添加修改意见和分秒帧批注`);
  } catch (error) {
    if (button) {
      button.disabled = false;
      button.textContent = '取消确认无修改';
    }
    toast(error.message, 'error');
  }
}

async function deleteLiveAiRevision(segmentId, revisionId, version) {
  try {
    const found = liveAiSegmentView(segmentId);
    const revision = found?.segment?.revisions?.find((item) => item.id === revisionId);
    if (revision?.confirmedAt) {
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/revisions/${encodeURIComponent(revisionId)}/unconfirm`, { method: 'POST' });
    }
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/revisions/${encodeURIComponent(revisionId)}`, { method: 'DELETE' });
    await loadLiveAiLibrary(appState.project.id);
    closeModal();
    openLiveAiSegmentWorkbench(segmentId);
    if (appState.view === 'draw-assets') render();
    toast(revision?.confirmedAt ? `已取消确认并删除修改片段 ${version}` : '修改片段已删除');
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function refreshLiveAiView(silent = false) {
  if (!appState.project) return;
  try {
    await loadLiveAiLibrary(appState.project.id, { silent });
    if (['episodes', 'draw-assets', 'storyboard', 'final-films'].includes(appState.view)) render();
  } catch (error) {
    if (!silent) toast(error.message, 'error');
  }
}

function openCreateLiveAiEpisodeModal() {
  const next = Math.max(0, ...(appState.liveAiLibrary?.episodes || []).map((episode) => Number(episode.number) || 0)) + 1;
  showModal({
    title: '新建需要AI化的剧集',
    subtitle: '实拍+AI项目不限制剧集顺序，可以直接创建任意集数。',
    submitLabel: '创建剧集',
    body: `<div class="form-grid"><div class="field"><label>集数</label><input type="number" name="number" min="1" max="9999" value="${next}" required /></div><div class="field"><label>剧集标题</label><input name="title" value="第${next}集" required /></div><div class="field span-2"><label>本集说明</label><textarea name="notes" class="compact-area" placeholder="填写本集实拍内容、AI处理范围或交付备注"></textarea></div></div>`,
    onSubmit: async (form) => {
      const data = new FormData(form);
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/episodes`, {
        method: 'POST',
        body: JSON.stringify({ number: Number(data.get('number')), title: data.get('title'), notes: data.get('notes') })
      });
      await loadLiveAiLibrary(appState.project.id);
      appState.view = 'episodes';
      render();
      toast('需要AI化的剧集已创建');
    }
  });
}

function openAddLiveAiSegmentModal(episodeId) {
  const episode = appState.liveAiLibrary?.episodes?.find((item) => item.id === episodeId);
  if (!episode) return;
  const next = Math.max(0, ...episode.segments.map((segment) => Number(segment.number) || 0)) + 1;
  showModal({
    title: `第 ${formatNumber(episode.number)} 集 · 添加 AI 片段`,
    subtitle: '创建后上传该片段的实拍视频，并在下方填写需要 AI 修改或生成的内容。',
    submitLabel: '添加片段',
    body: `<div class="form-grid"><div class="field"><label>片段编号</label><input type="number" name="number" min="1" value="${next}" required /></div><div class="field"><label>片段标题</label><input name="title" value="第${next}片段" required /></div><div class="field span-2"><label>AI 制作要求</label><textarea name="instructions" class="tall-area" placeholder="填写本片段需要 AI 处理的环境、人物、特效、替换、延伸等内容"></textarea></div></div>`,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const payload = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/episodes/${encodeURIComponent(episodeId)}/segments`, {
        method: 'POST',
        body: JSON.stringify({ number: Number(data.get('number')), title: data.get('title'), instructions: data.get('instructions') })
      });
      await loadLiveAiLibrary(appState.project.id);
      appState.liveAiSelectedSegmentId = payload.segment.id;
      render();
      toast('AI 片段已添加');
    }
  });
}

async function saveLiveAiInstructions(segmentId) {
  const textarea = document.querySelector(`[data-live-ai-instructions="${CSS.escape(segmentId)}"]`);
  if (!textarea) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}`, {
      method: 'PUT',
      body: JSON.stringify({ instructions: textarea.value })
    });
    await loadLiveAiLibrary(appState.project.id);
    render();
    toast('AI 制作要求已保存');
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openEditLiveAiSegmentTitleModal(segmentId) {
  const found = liveAiSegmentView(segmentId);
  if (!found) return toast('片段不存在', 'error');
  const { episode, segment } = found;
  showModal({
    title: '修改片段标题',
    subtitle: `第 ${formatNumber(episode.number)} 集 · 第 ${formatNumber(segment.number)} 片段`,
    submitLabel: '保存标题',
    body: `
      <div class="field">
        <label for="live-ai-segment-title">片段标题</label>
        <input id="live-ai-segment-title" name="title" maxlength="120" required value="${esc(segment.title)}" placeholder="填写片段标题" />
        <small class="field-hint">标题用于区分本集内的不同 AI 制作片段，修改后不会影响已上传的视频和制作要求。</small>
      </div>
    `,
    onSubmit: async (form) => {
      const title = String(new FormData(form).get('title') || '').trim();
      if (!title) throw new Error('请输入片段标题');
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}`, {
        method: 'PUT',
        body: JSON.stringify({ title })
      });
      appState.liveAiSelectedSegmentId = segmentId;
      await loadLiveAiLibrary(appState.project.id);
      if (['episodes', 'draw-assets', 'storyboard', 'final-films'].includes(appState.view)) render();
      toast('片段标题已更新');
    }
  });
}

async function deleteLiveAiSegment(segmentId) {
  const found = liveAiSegmentView(segmentId);
  if (!found) return toast('片段不存在', 'error');
  if (!canDeleteLiveAiSegments()) return toast('只有导演、制片或管理员可以删除片段', 'error');
  const { episode, segment } = found;
  const detail = `第${episode.number}集 · 第${segment.number}片段 · ${segment.title}`;
  if (!window.confirm(`确定删除「${detail}」吗？\n\n该片段的实拍视频、AI修改片段、故事板及已同步的AI制作成品会一起删除，此操作不能撤销。`)) return;
  try {
    await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}`, { method: 'DELETE' });
    if (appState.liveAiSelectedSegmentId === segmentId) appState.liveAiSelectedSegmentId = '';
    closeModal();
    await loadLiveAiLibrary(appState.project.id);
    if (['episodes', 'draw-assets', 'storyboard', 'final-films'].includes(appState.view)) render();
    toast(`已删除第${episode.number}集第${segment.number}片段`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

function openLiveAiSegmentWorkbench(segmentId) {
  const found = liveAiSegmentView(segmentId);
  if (!found) return toast('片段不存在', 'error');
  const { episode, segment } = found;
  const latest = segment.latestRevision || null;
  const selectedRevision = segment.revisions.find((revision) => revision.id === appState.liveAiSelectedRevisionId) || latest;
  const canEditSelectedRevision = Boolean(selectedRevision && !selectedRevision.confirmedAt);
  const sourceAnnotations = segment.sourceAnnotations || [];
  const sourcePinHtml = sourceAnnotations.filter((annotation) => annotation.x !== null && annotation.x !== undefined && annotation.y !== null && annotation.y !== undefined).map((annotation, index) => `<button type="button" class="live-ai-revision-note-pin live-ai-source-compare-note-pin ${annotation.authorUserId === appState.user?.id ? 'is-mine' : ''}" style="left:${Number(annotation.x) * 100}%;top:${Number(annotation.y) * 100}%" data-live-ai-workbench-source-note="${annotation.timecodeSeconds}" title="${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)} · ${esc(annotation.authorName)} · ${esc(truncate(annotation.content, 60))}"><span>${index + 1}</span></button>`).join('');
  const revisionAnnotations = selectedRevision?.annotations || [];
  const revisionMarkerHtml = revisionAnnotations.map((annotation, index) => `<button type="button" class="live-ai-revision-note-marker" style="left:0%" data-live-ai-revision-note-locate="${esc(annotation.id)}" data-live-ai-revision-note-seconds="${annotation.timecodeSeconds}" title="${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)} · ${esc(annotation.authorName)} · ${esc(truncate(annotation.content, 60))}">${index + 1}</button>`).join('');
  const revisionPinHtml = revisionAnnotations.filter((annotation) => annotation.x !== null && annotation.x !== undefined && annotation.y !== null && annotation.y !== undefined).map((annotation, index) => `<button type="button" class="live-ai-revision-note-pin ${annotation.authorUserId === appState.user?.id ? 'is-mine' : ''}" style="left:${Number(annotation.x) * 100}%;top:${Number(annotation.y) * 100}%" data-live-ai-revision-note-locate="${esc(annotation.id)}" title="${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)} · ${esc(annotation.authorName)} · ${esc(truncate(annotation.content, 60))}"><span>${index + 1}</span></button>`).join('');
  if (selectedRevision) appState.liveAiSelectedRevisionId = selectedRevision.id;
  const nextVersion = Math.max(0, ...segment.revisions.map((revision) => revision.version)) + 1;
  showModal({
    title: `第 ${formatNumber(episode.number)} 集 · 第 ${formatNumber(segment.number)} 片段`,
    subtitle: '左侧为对应上传的实拍原片，右侧为当前 AI 制作片段，两段视频独立播放。下方只针对已经制作完成的 AI 视频记录修改意见，每个上传版本单独保存。',
    submitLabel: '关闭',
    wide: true,
    modalClass: 'live-ai-workbench-shell',
    body: `
      <div class="live-ai-workbench-modal" data-live-ai-workbench="${esc(segment.id)}">
        <div class="live-ai-workbench-review-grid ${selectedRevision ? "has-revision" : "no-revision"}">
        <div class="live-ai-compare-grid">
          <section class="live-ai-compare-pane source">
            <header><div><small>LIVE ACTION SOURCE</small><strong>实拍原片</strong></div><span>对应上传的剧集视频</span></header>
            ${segment.sourceVideo ? `<div class="live-ai-source-compare-stage"><video controls preload="metadata" data-live-ai-source-compare-video src="${esc(segment.sourceVideo.url)}"></video><div class="live-ai-source-compare-overlay">${sourcePinHtml}</div></div><footer>${esc(segment.sourceVideo.originalName)}${sourceAnnotations.length ? ` · ${formatNumber(sourceAnnotations.length)} 条实拍批注` : ''}</footer>` : `<div class="live-ai-video-empty compact">${icon('film')}<strong>还没有上传实拍视频</strong><span>请先在“需要AI化部分剧集”上传对应片段</span></div>`}
          </section>
          <section class="live-ai-compare-pane result">
            <header><div><small>AI RESULT</small><strong>AI制作片段</strong></div><span>${selectedRevision ? `当前播放 v${formatNumber(selectedRevision.version)}` : '尚无修改片段'}</span></header>
            ${selectedRevision ? `<div class="live-ai-revision-video-stage" data-live-ai-revision-stage><video controls preload="metadata" data-live-ai-revision-video src="${esc(selectedRevision.url)}"></video><div class="live-ai-revision-note-overlay">${revisionPinHtml}<span class="live-ai-revision-draft-pin" data-live-ai-revision-draft-pin hidden><span>+</span></span></div><div class="live-ai-revision-annotation-counter"><span data-live-ai-revision-frame>FRAME 0</span><b data-live-ai-revision-time>${finalReviewTimecode(0, 25)}</b></div></div><footer>${esc(selectedRevision.fileName)} · 上传人：${esc(selectedRevision.uploadedByName || '未记录')} · ${formatNumber(segment.revisions.length)} 个版本</footer>` : `<div class="live-ai-video-empty compact">${icon('film')}<strong>还没有上传 AI 片段</strong><span>上传 AI 修改片段后可在这里与实拍原片对比</span></div>`}
          </section>
        </div>
        <div class="live-ai-compare-note">${icon('monitor')} 左右视频使用各自独立的播放控件，可分别播放、暂停和拖动进度。</div>
        <div class="live-ai-original-requirement">
          <div class="live-ai-original-requirement-head"><span>${icon('prompt')}</span><div><small>ORIGINAL AI REQUIREMENT</small><strong>实拍片段最初修改要求</strong></div><b>${formatNumber(sourceAnnotations.length)} 条分秒帧批注</b></div>
          <p>${esc(segment.instructions || '尚未填写最初制作要求。')}</p>
          ${sourceAnnotations.length ? `<div class="live-ai-original-note-list">${sourceAnnotations.map((annotation) => `<button type="button" data-live-ai-workbench-source-note="${annotation.timecodeSeconds}" title="点击跳转到实拍视频对应帧"><b>${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)}</b><span>${esc(annotation.authorName)}</span><em>${esc(annotation.content)}</em></button>`).join('')}</div>` : '<small class="field-hint">还没有实拍片段分秒帧批注。</small>'}
        </div>
        ${selectedRevision ? `
          <div class="live-ai-revision-annotator" data-live-ai-revision-annotator data-segment-id="${esc(segment.id)}" data-revision-id="${esc(selectedRevision.id)}">
            <div class="live-ai-revision-annotation-head"><div><small>AI FRAME NOTES</small><strong>当前修改 v${formatNumber(selectedRevision.version)} 分秒帧批注</strong></div><span>上传人：${esc(selectedRevision.uploadedByName || '未记录')} · ${formatNumber(revisionAnnotations.length)} 条批注</span></div>
            <div class="live-ai-annotation-transport">
              <button class="icon-button" type="button" data-live-ai-revision-step="-1" title="上一帧">|◀</button>
              <button class="live-ai-annotation-play" type="button" data-live-ai-revision-play title="播放 / 暂停">▶</button>
              <button class="icon-button" type="button" data-live-ai-revision-step="1" title="下一帧">▶|</button>
              <span data-live-ai-revision-time>${finalReviewTimecode(0, 25)}</span>
              <input type="range" min="0" max="1" step="0.001" value="0" data-live-ai-revision-timeline aria-label="AI片段时间轴" />
              <button class="button button-ghost compact" type="button" data-live-ai-revision-pin-mode>${icon('crosshair')} 画面定位</button>
            </div>
            <div class="live-ai-annotation-timeline-wrap">
              <div class="live-ai-annotation-timeline-track" data-live-ai-revision-note-track>${revisionMarkerHtml}</div>
              <span>点击批次编号可跳转；切换下方历史版本时，视频与批注会一起切换。</span>
            </div>
            ${canEditSelectedRevision ? `<div class="live-ai-source-note-composer" data-live-ai-revision-note-form>
              <div class="live-ai-source-note-composer-head"><strong>添加当前 AI 修改片段批注</strong><b data-live-ai-revision-composer-time>${finalReviewTimecode(0, 25)}</b></div>
              <textarea name="content" rows="3" maxlength="4000" placeholder="描述当前 AI 修改版本在这一帧需要调整的内容…" required></textarea>
              <div><span data-live-ai-revision-pin-hint>可开启画面定位，在右侧视频画面上点击具体位置。</span><button type="button" class="button button-primary compact" data-live-ai-revision-note-submit>${icon('plus')} 添加批注点</button></div>
            </div>` : `<div class="live-ai-confirmed-edit-lock">${icon('shield')}<div><strong>已确认无修改，批注编辑已锁定</strong><span>如果还需要补充修改意见，请点击下方“取消确认无修改”，取消后即可继续编辑当前版本的分秒帧批注和修改意见。</span></div></div>`}
            <div class="live-ai-source-note-list">
              <div class="live-ai-source-note-list-head"><h3>v${formatNumber(selectedRevision.version)} 批注</h3><span class="chip muted">${formatNumber(revisionAnnotations.length)} 条</span></div>
              ${revisionAnnotations.length ? revisionAnnotations.map((annotation, index) => `<article class="${appState.liveAiRevisionFocusId === annotation.id ? 'is-active' : ''}" data-live-ai-revision-note-card="${esc(annotation.id)}"><header><button type="button" data-live-ai-revision-note-locate="${esc(annotation.id)}">${finalReviewTimecode(annotation.timecodeSeconds, annotation.frameRate)}</button><span>#${index + 1}</span><strong>批注：${esc(annotation.authorName)}</strong><small>视频上传人：${esc(selectedRevision.uploadedByName || '未记录')}</small></header><p>${esc(annotation.content)}</p>${canEditSelectedRevision && (annotation.authorUserId === appState.user?.id || canDeleteLiveAiSegments()) ? `<button type="button" class="text-button danger-text" data-live-ai-revision-note-delete="${esc(annotation.id)}">删除批注</button>` : ''}</article>`).join('') : '<p class="field-hint">当前修改版本还没有分秒帧批注。</p>'}
            </div>
          </div>
        ` : ''}
        </div>
        <div class="live-ai-workbench-copy">
          <label class="field live-ai-feedback-field">
            <span>当前 v${selectedRevision ? formatNumber(selectedRevision.version) : '—'} AI成片修改意见 <b class="live-ai-new-feedback-badge" data-live-ai-feedback-badge ${selectedRevision?.feedback ? '' : 'hidden'}>有新修改意见</b></span>
            <textarea data-live-ai-workbench-feedback rows="6" class="${selectedRevision?.feedback ? 'has-feedback' : ''}" ${canEditSelectedRevision ? '' : 'disabled'} placeholder="${selectedRevision ? (selectedRevision.confirmedAt ? '已确认无修改，取消确认后可以继续编辑修改意见' : '填写这段AI成片需要修改的内容') : '请先上传AI成片片段'}">${esc(selectedRevision?.feedback || '')}</textarea>
          </label>
          <div class="live-ai-workbench-actions">
            <button class="button button-ghost compact" type="button" data-live-ai-save-feedback ${canEditSelectedRevision ? '' : 'disabled'}>${icon('check')} 保存当前版本意见</button>
            ${selectedRevision?.canUnconfirm ? `<button class="button button-ghost compact" type="button" data-live-ai-unconfirm="${esc(segment.id)}" data-revision-id="${esc(selectedRevision.id)}" data-version="${selectedRevision.version}">${icon('edit')} 取消确认无修改</button>` : ''}
            ${selectedRevision?.canDelete ? `<button class="button button-danger compact" type="button" data-live-ai-delete-current="${esc(segment.id)}">${icon('trash')} ${selectedRevision.confirmedAt ? '取消确定并' : ''}删除当前修改片段 ${formatNumber(selectedRevision.version)}</button>` : selectedRevision && selectedRevision.confirmedAt && !selectedRevision.canUnconfirm ? `<span class="live-ai-revision-lock">${icon('shield')} 已确认锁定</span>` : ''}
            ${selectedRevision && !selectedRevision.confirmedAt ? `<button class="button button-primary compact" type="button" data-live-ai-confirm="${esc(segment.id)}">${icon('check')} 确定无修改</button>` : ''}
          </div>
          <label class="upload-drop live-ai-revision-drop">
            <input type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v" data-live-ai-revision-upload="${esc(segment.id)}" data-max-file-size="10737418240" data-drop-zone-bound="1" />
            <span class="upload-drop-copy">${icon('upload')}<strong>创建修改片段 ${formatNumber(nextVersion)}</strong><span>拖拽视频到这里，或点击选择文件；支持 MP4 / MOV / WebM / M4V，最大 10 GB</span></span>
          </label>
          <div class="upload-progress-card" data-live-ai-workbench-progress hidden><div class="upload-progress-head"><span data-upload-progress-label>准备上传…</span><b data-upload-progress-percent>0%</b></div><div class="upload-progress-track"><i data-upload-progress-fill></i></div></div>
          <div class="live-ai-revision-list">
            <h3>修改片段历史</h3>
            ${segment.revisions.length ? [...segment.revisions].reverse().map((revision) => `<article class="${revision.id === segment.confirmedRevisionId ? 'is-confirmed' : ''} ${revision.id === selectedRevision?.id ? 'is-active-revision' : ''}"><span>修改片段 ${formatNumber(revision.version)}</span><small>${formatFileSize(revision.size)} · 上传人：${esc(revision.uploadedByName || '未记录')} · ${formatDate(revision.createdAt, true)}</small>${revision.id === segment.confirmedRevisionId ? '<b>已确认</b>' : ''}${revision.feedback ? `<p class="live-ai-revision-feedback-text">${esc(revision.feedback)}</p>` : ''}<button class="text-button ${revision.id === selectedRevision?.id ? 'is-current' : ''}" type="button" data-live-ai-select-revision="${esc(revision.id)}">${revision.id === selectedRevision?.id ? '当前播放' : '切换播放'}</button><button class="text-button" type="button" data-action="download-live-ai-media" data-url="${esc(revision.downloadUrl)}" data-name="${esc(revision.fileName)}">${icon('download')} 下载</button>${revision.canDelete ? `<button class="text-button danger-text" type="button" data-action="delete-live-ai-revision" data-id="${esc(segment.id)}" data-revision-id="${esc(revision.id)}" data-version="${revision.version}">${icon('trash')} ${revision.confirmedAt ? '取消确定并删除' : '删除'}</button>` : `<span class="live-ai-revision-lock" title="已确认无修改，只有导演、制片或管理员可以删除">${icon('shield')} 已确认锁定</span>`}</article>`).join('') : '<p class="field-hint">还没有修改片段。点击“创建修改片段 1”上传第一个 AI 片段。</p>'}
          </div>
        </div>
      </div>
    `,
    onSubmit: async () => {}
  });
  const panel = modalRoot.querySelector('[data-live-ai-workbench]');
  bindLiveAiRevisionAnnotator(segment.id, selectedRevision?.id || '');
  panel?.querySelectorAll('[data-live-ai-select-revision]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      appState.liveAiSelectedRevisionId = button.dataset.liveAiSelectRevision || '';
      openLiveAiSegmentWorkbench(segment.id);
    });
  });
  panel?.querySelector('[data-live-ai-unconfirm]')?.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    unconfirmLiveAiRevision(segment.id, selectedRevision?.id || '', selectedRevision?.version || 0);
  });
  panel?.querySelectorAll('[data-action="delete-live-ai-revision"]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteLiveAiRevision(button.dataset.id || '', button.dataset.revisionId || '', button.dataset.version || '');
    });
  });
  panel?.querySelector('[data-live-ai-delete-current]')?.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const currentLatest = liveAiSegmentView(segment.id)?.segment?.revisions?.find((revision) => revision.id === appState.liveAiSelectedRevisionId) || liveAiSegmentView(segment.id)?.segment?.latestRevision;
    if (!currentLatest) return toast('没有可删除的修改片段', 'error');
    deleteLiveAiRevision(segment.id, currentLatest.id, currentLatest.version);
  });
  const sourceCompareVideo = panel?.querySelector('[data-live-ai-source-compare-video]');
  panel?.querySelectorAll('[data-live-ai-workbench-source-note]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!sourceCompareVideo) return;
      sourceCompareVideo.currentTime = Math.max(0, Number(button.dataset.liveAiWorkbenchSourceNote) || 0);
      sourceCompareVideo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  const feedbackTextarea = panel?.querySelector('[data-live-ai-workbench-feedback]');
  const feedbackBadge = panel?.querySelector('[data-live-ai-feedback-badge]');
  const syncFeedbackState = () => {
    const hasFeedback = Boolean(feedbackTextarea?.value.trim());
    feedbackTextarea?.classList.toggle('has-feedback', hasFeedback);
    if (feedbackBadge) feedbackBadge.hidden = !hasFeedback;
  };
  feedbackTextarea?.addEventListener('input', syncFeedbackState);
  syncFeedbackState();
  panel?.querySelector('[data-live-ai-save-feedback]')?.addEventListener('click', async () => {
    const currentLatest = liveAiSegmentView(segment.id)?.segment?.revisions?.find((revision) => revision.id === appState.liveAiSelectedRevisionId) || liveAiSegmentView(segment.id)?.segment?.latestRevision;
    if (!currentLatest) return toast('请先上传AI成片片段', 'error');
    try {
      const result = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segment.id)}/revisions/${encodeURIComponent(currentLatest.id)}/feedback`, {
        method: 'PUT', body: JSON.stringify({ feedback: feedbackTextarea?.value || '' })
      });
      appState.liveAiLibrary = result;
      closeModal();
      openLiveAiSegmentWorkbench(segment.id);
      toast('AI成片修改意见已保存');
    } catch (error) { toast(error.message, 'error'); }
  });
  const revisionInput = panel?.querySelector('[data-live-ai-revision-upload]');
  const revisionDrop = panel?.querySelector('.live-ai-revision-drop');
  const uploadRevisionFile = async (file) => {
    if (!file) return;
    const maxBytes = Number(revisionInput?.dataset.maxFileSize || 10737418240);
    if (!fileMatchesAccept(file, revisionInput?.accept || '')) return toast('请选择 MP4、MOV、WebM 或 M4V 视频文件', 'error');
    if (file.size > maxBytes) return toast(`视频文件不能超过 ${formatFileSize(maxBytes)}`, 'error');
    const progress = panel.querySelector('[data-live-ai-workbench-progress]');
    const task = createBackgroundUploadTask(`第${episode.number}集 · 第${segment.number}片段 · 修改 ${nextVersion}`, file);
    try {
      const uploadResult = await uploadWithProgress(
        `/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segment.id)}/revisions/upload`,
        file,
        (percent) => { task.update(percent); updateUploadProgress(progress, percent, `正在上传修改片段 ${nextVersion}：${file.name}`); }
      );
      task.finish('上传完成');
      await loadLiveAiLibrary(appState.project.id);
      appState.liveAiSelectedRevisionId = liveAiSegmentView(segment.id)?.segment?.latestRevision?.id || '';
      closeModal();
      openLiveAiSegmentWorkbench(segment.id);
      const notified = uploadResult?.notifiedAnnotators || [];
      toast(notified.length ? `修改片段 ${nextVersion} 已上传，已通知 ${notified.length} 位批注人查看新修改` : `修改片段 ${nextVersion} 已上传`);
    } catch (error) {
      task.finish(`上传失败：${error.message}`, 'error');
      updateUploadProgress(progress, 0, `上传失败：${error.message}`);
      toast(error.message, 'error');
    }
  };
  revisionInput?.addEventListener('change', async (event) => {
    await uploadRevisionFile(event.target.files?.[0]);
  });
  panel?.addEventListener('dragenter', (event) => {
    event.preventDefault();
    panel.classList.add('is-dragover');
  });
  panel?.addEventListener('dragover', (event) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    panel.classList.add('is-dragover');
  });
  panel?.addEventListener('dragleave', (event) => {
    if (event.relatedTarget && panel.contains(event.relatedTarget)) return;
    panel.classList.remove('is-dragover');
  });
  panel?.addEventListener('drop', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    panel.classList.remove('is-dragover');
    const files = [...(event.dataTransfer?.files || [])];
    if (!files.length) {
      toast('没有读取到拖入的视频文件，请重新拖拽', 'error');
      return;
    }
    await uploadRevisionFile(files[0]);
  });
  panel?.querySelector('[data-live-ai-confirm]')?.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const confirmButton = event.currentTarget;
    const currentLatest = liveAiSegmentView(segment.id)?.segment?.revisions?.find((revision) => revision.id === appState.liveAiSelectedRevisionId) || liveAiSegmentView(segment.id)?.segment?.latestRevision;
    if (!currentLatest) return toast('还没有可确认的修改片段', 'error');
    confirmButton.disabled = true;
    confirmButton.textContent = '正在发送…';
    try {
      const result = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segment.id)}/revisions/${encodeURIComponent(currentLatest.id)}/confirm`, { method: 'POST' });
      appState.liveAiLibrary = result;
      closeModal();
      if (appState.view === 'draw-assets') render();
      toast(`已发送到成片数据库：AI制作成品 / 第${episode.number}集 / ${currentLatest.fileName}；如需继续修改，重新打开片段后点击“取消确认无修改”`);
    } catch (error) {
      confirmButton.disabled = false;
      confirmButton.textContent = '确定无修改';
      toast(error.message, 'error');
    }
  });
}

function bindLiveAiRevisionAnnotator(segmentId, revisionId) {
  const root = modalRoot.querySelector('[data-live-ai-revision-annotator]');
  if (!root || !revisionId) return;
  const video = modalRoot.querySelector('[data-live-ai-revision-video]');
  const stage = modalRoot.querySelector('[data-live-ai-revision-stage]');
  const timeline = root.querySelector('[data-live-ai-revision-timeline]');
  const playButton = root.querySelector('[data-live-ai-revision-play]');
  const pinButton = root.querySelector('[data-live-ai-revision-pin-mode]');
  const pinHint = root.querySelector('[data-live-ai-revision-pin-hint]');
  const draftPin = modalRoot.querySelector('[data-live-ai-revision-draft-pin]');
  if (!video || !stage) return;
  const frameRate = 25;
  appState.liveAiRevisionPinMode = false;
  appState.liveAiRevisionPin = null;

  const syncTime = () => {
    const current = Math.max(0, Number(video.currentTime) || 0);
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
    if (timeline) {
      timeline.max = String(duration);
      timeline.value = String(Math.min(current, duration));
    }
    root.querySelectorAll('[data-live-ai-revision-time]').forEach((node) => { node.textContent = finalReviewTimecode(current, frameRate); });
    const frameNode = root.querySelector('[data-live-ai-revision-frame]');
    if (frameNode) frameNode.textContent = `FRAME ${Math.floor(current * frameRate)}`;
    const composerTime = root.querySelector('[data-live-ai-revision-composer-time]');
    if (composerTime) composerTime.textContent = finalReviewTimecode(current, frameRate);
    root.querySelectorAll('[data-live-ai-revision-note-seconds]').forEach((node) => {
      const seconds = Number(node.dataset.liveAiRevisionNoteSeconds) || 0;
      node.style.left = `${Math.max(0, Math.min(100, seconds / duration * 100))}%`;
    });
    if (playButton) playButton.textContent = video.paused ? '▶' : '❚❚';
  };
  const seekTo = (seconds) => {
    video.currentTime = Math.max(0, Number(seconds) || 0);
    syncTime();
  };
  const syncPinUi = () => {
    pinButton?.classList.toggle('is-active', appState.liveAiRevisionPinMode);
    if (pinHint) pinHint.textContent = appState.liveAiRevisionPin
      ? `画面定位：${Math.round(appState.liveAiRevisionPin.x * 100)}% / ${Math.round(appState.liveAiRevisionPin.y * 100)}%`
      : appState.liveAiRevisionPinMode ? '画面定位已开启，请点击右侧视频中的具体位置。' : '可开启画面定位，在右侧视频画面上点击具体位置。';
    if (draftPin && appState.liveAiRevisionPin) {
      draftPin.hidden = false;
      draftPin.style.left = `${appState.liveAiRevisionPin.x * 100}%`;
      draftPin.style.top = `${appState.liveAiRevisionPin.y * 100}%`;
    } else if (draftPin) {
      draftPin.hidden = true;
    }
  };

  video.addEventListener('timeupdate', syncTime);
  video.addEventListener('seeked', syncTime);
  video.addEventListener('play', syncTime);
  video.addEventListener('pause', syncTime);
  video.addEventListener('loadedmetadata', syncTime);
  if (video.readyState >= 1) syncTime();
  syncPinUi();
  playButton?.addEventListener('click', () => {
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  });
  root.querySelectorAll('[data-live-ai-revision-step]').forEach((button) => button.addEventListener('click', () => {
    video.pause();
    seekTo((Number(video.currentTime) || 0) + (Number(button.dataset.liveAiRevisionStep) || 1) / frameRate);
  }));
  timeline?.addEventListener('input', () => seekTo(Number(timeline.value) || 0));
  pinButton?.addEventListener('click', () => {
    appState.liveAiRevisionPinMode = !appState.liveAiRevisionPinMode;
    syncPinUi();
  });
  stage.addEventListener('pointerdown', (event) => {
    if (!appState.liveAiRevisionPinMode || event.target.closest('[data-live-ai-revision-note-locate]')) return;
    event.preventDefault();
    const rect = video.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    appState.liveAiRevisionPin = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    };
    syncPinUi();
  }, true);
  root.querySelectorAll('[data-live-ai-revision-note-locate]').forEach((button) => button.addEventListener('click', () => {
    const revision = liveAiSegmentView(segmentId)?.segment?.revisions?.find((item) => item.id === revisionId);
    const annotation = revision?.annotations?.find((item) => item.id === button.dataset.liveAiRevisionNoteLocate);
    if (!annotation) return;
    appState.liveAiRevisionFocusId = annotation.id;
    seekTo(annotation.timecodeSeconds);
    root.querySelectorAll('[data-live-ai-revision-note-card]').forEach((card) => card.classList.toggle('is-active', card.dataset.liveAiRevisionNoteCard === annotation.id));
    root.querySelector(`[data-live-ai-revision-note-card="${CSS.escape(annotation.id)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));
  root.querySelectorAll('[data-live-ai-revision-note-delete]').forEach((button) => button.addEventListener('click', async () => {
    if (!window.confirm('确定删除这条 AI 修改片段批注吗？')) return;
    try {
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/revisions/${encodeURIComponent(revisionId)}/annotations/${encodeURIComponent(button.dataset.liveAiRevisionNoteDelete)}`, { method: 'DELETE' });
      await loadLiveAiLibrary(appState.project.id);
      appState.liveAiSelectedSegmentId = segmentId;
      appState.liveAiSelectedRevisionId = revisionId;
      openLiveAiSegmentWorkbench(segmentId);
      toast('AI修改片段批注已删除');
    } catch (error) {
      toast(error.message, 'error');
    }
  }));
  const revisionComposer = root.querySelector('[data-live-ai-revision-note-form]');
  const revisionSubmit = revisionComposer?.querySelector('[data-live-ai-revision-note-submit]');
  revisionSubmit?.addEventListener('click', async () => {
    const content = String(revisionComposer.querySelector('textarea')?.value || '').trim();
    if (!content) return toast('请输入批注内容', 'error');
    setBusy(revisionSubmit, true, '添加中…');
    try {
      const annotationResult = await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/revisions/${encodeURIComponent(revisionId)}/annotations`, {
        method: 'POST',
        body: JSON.stringify({
          content,
          timecodeSeconds: Number(video.currentTime) || 0,
          frameRate,
          x: appState.liveAiRevisionPin?.x ?? null,
          y: appState.liveAiRevisionPin?.y ?? null
        })
      });
      await loadLiveAiLibrary(appState.project.id);
      appState.liveAiSelectedSegmentId = segmentId;
      appState.liveAiSelectedRevisionId = revisionId;
      appState.liveAiRevisionPinMode = false;
      appState.liveAiRevisionPin = null;
      openLiveAiSegmentWorkbench(segmentId);
      const notifiedName = annotationResult?.notified?.[0]?.displayName || '';
      toast(annotationResult?.notifiedCount ? `批注已添加，已通知视频上传人${notifiedName ? `：${notifiedName}` : ''}` : '批注已添加');
    } catch (error) {
      toast(error.message, 'error');
      setBusy(revisionSubmit, false);
    }
  });
}

function bindLiveAiSourceAnnotator() {
  const root = viewRoot.querySelector('[data-live-ai-source-annotator]');
  if (!root) return;
  const segmentId = root.dataset.segmentId || '';
  const video = root.querySelector('[data-live-ai-annotation-video]');
  const stage = root.querySelector('[data-live-ai-annotation-stage]');
  const timeline = root.querySelector('[data-live-ai-annotation-timeline]');
  const playButton = root.querySelector('[data-live-ai-annotation-play]');
  const pinButton = root.querySelector('[data-live-ai-annotation-pin-mode]');
  const pinHint = root.querySelector('[data-live-ai-source-pin-hint]');
  const draftPin = root.querySelector('[data-live-ai-source-draft-pin]');
  if (!video || !stage) return;
  const frameRate = 25;
  appState.liveAiSourcePinMode = false;
  appState.liveAiSourcePin = null;

  const syncTime = () => {
    const current = Math.max(0, Number(video.currentTime) || 0);
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
    if (timeline) {
      timeline.max = String(duration);
      timeline.value = String(Math.min(current, duration));
    }
    root.querySelectorAll('[data-live-ai-annotation-time]').forEach((node) => { node.textContent = finalReviewTimecode(current, frameRate); });
    const frameNode = root.querySelector('[data-live-ai-annotation-frame]');
    if (frameNode) frameNode.textContent = `FRAME ${Math.floor(current * frameRate)}`;
    const composerTime = root.querySelector('[data-live-ai-annotation-composer-time]');
    if (composerTime) composerTime.textContent = finalReviewTimecode(current, frameRate);
    root.querySelectorAll('[data-live-ai-source-note-seconds]').forEach((node) => {
      const seconds = Number(node.dataset.liveAiSourceNoteSeconds) || 0;
      node.style.left = `${Math.max(0, Math.min(100, seconds / duration * 100))}%`;
    });
    if (playButton) playButton.textContent = video.paused ? '▶' : '❚❚';
  };
  const seekTo = (seconds) => {
    video.currentTime = Math.max(0, Number(seconds) || 0);
    syncTime();
  };
  const syncPinUi = () => {
    pinButton?.classList.toggle('is-active', appState.liveAiSourcePinMode);
    if (pinHint) pinHint.textContent = appState.liveAiSourcePin
      ? `画面定位：${Math.round(appState.liveAiSourcePin.x * 100)}% / ${Math.round(appState.liveAiSourcePin.y * 100)}%`
      : appState.liveAiSourcePinMode ? '画面定位已开启，请点击视频中的具体位置。' : '可开启画面定位，在画面上点击具体位置。';
    if (draftPin && appState.liveAiSourcePin) {
      draftPin.hidden = false;
      draftPin.style.left = `${appState.liveAiSourcePin.x * 100}%`;
      draftPin.style.top = `${appState.liveAiSourcePin.y * 100}%`;
    } else if (draftPin) {
      draftPin.hidden = true;
    }
  };

  video.addEventListener('timeupdate', syncTime);
  video.addEventListener('seeked', syncTime);
  video.addEventListener('play', syncTime);
  video.addEventListener('pause', syncTime);
  video.addEventListener('loadedmetadata', syncTime);
  if (video.readyState >= 1) syncTime();
  syncPinUi();
  playButton?.addEventListener('click', () => {
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  });
  root.querySelectorAll('[data-live-ai-annotation-step]').forEach((button) => button.addEventListener('click', () => {
    video.pause();
    seekTo((Number(video.currentTime) || 0) + (Number(button.dataset.liveAiAnnotationStep) || 1) / frameRate);
  }));
  timeline?.addEventListener('input', () => seekTo(Number(timeline.value) || 0));
  pinButton?.addEventListener('click', () => {
    appState.liveAiSourcePinMode = !appState.liveAiSourcePinMode;
    syncPinUi();
  });
  stage.addEventListener('pointerdown', (event) => {
    if (!appState.liveAiSourcePinMode || event.target.closest('[data-live-ai-source-note-locate]')) return;
    event.preventDefault();
    const rect = video.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    appState.liveAiSourcePin = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    };
    syncPinUi();
  }, true);
  root.querySelectorAll('[data-live-ai-source-note-locate]').forEach((button) => button.addEventListener('click', () => {
    const annotation = liveAiSegmentView(segmentId)?.segment?.sourceAnnotations?.find((item) => item.id === button.dataset.liveAiSourceNoteLocate);
    if (!annotation) return;
    appState.liveAiSourceFocusId = annotation.id;
    seekTo(annotation.timecodeSeconds);
    root.querySelectorAll('[data-live-ai-source-note-card]').forEach((card) => card.classList.toggle('is-active', card.dataset.liveAiSourceNoteCard === annotation.id));
    root.querySelector(`[data-live-ai-source-note-card="${CSS.escape(annotation.id)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));
  root.querySelectorAll('[data-live-ai-source-note-delete]').forEach((button) => button.addEventListener('click', async () => {
    if (!window.confirm('确定删除这条实拍片段批注吗？')) return;
    try {
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/source-annotations/${encodeURIComponent(button.dataset.liveAiSourceNoteDelete)}`, { method: 'DELETE' });
      await loadLiveAiLibrary(appState.project.id);
      appState.liveAiSelectedSegmentId = segmentId;
      render();
      requestAnimationFrame(() => viewRoot.querySelector('.live-ai-segment-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      toast('实拍片段批注已删除');
    } catch (error) {
      toast(error.message, 'error');
    }
  }));
  root.querySelector('[data-live-ai-source-note-form]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const content = String(new FormData(form).get('content') || '').trim();
    if (!content) return toast('请输入批注内容', 'error');
    const submit = form.querySelector('[type="submit"]');
    setBusy(submit, true, '添加中…');
    try {
      await api(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/source-annotations`, {
        method: 'POST',
        body: JSON.stringify({
          content,
          timecodeSeconds: Number(video.currentTime) || 0,
          frameRate,
          x: appState.liveAiSourcePin?.x ?? null,
          y: appState.liveAiSourcePin?.y ?? null
        })
      });
      await loadLiveAiLibrary(appState.project.id);
      appState.liveAiSelectedSegmentId = segmentId;
      appState.liveAiSourcePinMode = false;
      appState.liveAiSourcePin = null;
      render();
      requestAnimationFrame(() => viewRoot.querySelector('.live-ai-segment-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      toast('实拍片段分秒帧批注已添加');
    } catch (error) {
      toast(error.message, 'error');
      setBusy(submit, false);
    }
  });
}

function bindLiveAiEvents() {
  bindLiveAiSourceAnnotator();
  viewRoot.querySelectorAll('[data-action="delete-live-ai-source"]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteLiveAiSource(button.dataset.id || '');
    });
  });
  viewRoot.querySelectorAll('[data-action="delete-live-ai-storyboard"]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteLiveAiStoryboard(button.dataset.id || '', button.dataset.imageId || '');
    });
  });
  viewRoot.querySelectorAll('[data-live-ai-source-upload]').forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      const segmentId = input.dataset.liveAiSourceUpload;
      const task = createBackgroundUploadTask('实拍素材 · 上传', file);
      const progress = document.querySelector('[data-live-ai-source-progress]');
      try {
        await uploadWithProgress(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(segmentId)}/source/upload`, file, (percent) => {
          task.update(percent);
          updateUploadProgress(progress, percent, `正在上传实拍视频：${file.name}`);
        });
        task.finish('上传完成');
        updateUploadProgress(progress, 100, '实拍视频上传完成');
        await loadLiveAiLibrary(appState.project.id);
        appState.liveAiSelectedSegmentId = segmentId;
        render();
        toast('实拍视频已上传');
      } catch (error) {
        task.finish(`上传失败：${error.message}`, 'error');
        toast(error.message, 'error');
      }
    });
  });
  viewRoot.querySelectorAll('[data-live-ai-storyboard-upload]').forEach((input) => {
    input.addEventListener('change', async () => {
      const files = [...(input.files || [])];
      if (!files.length) return;
      let uploaded = 0;
      let failed = 0;
      for (const file of files) {
        const task = createBackgroundUploadTask('故事板 · 上传', file);
        try {
          await uploadWithProgress(`/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/segments/${encodeURIComponent(input.dataset.liveAiStoryboardUpload)}/storyboard/upload`, file, (percent) => task.update(percent));
          task.finish('上传完成');
          uploaded += 1;
        } catch (error) {
          failed += 1;
          task.finish(`上传失败：${error.message}`, 'error');
        }
      }
      if (uploaded) {
        await loadLiveAiLibrary(appState.project.id);
        if (appState.view === 'storyboard') render();
        toast(`已上传 ${uploaded} 张故事板图片${failed ? `，${failed} 张失败` : ''}`, failed ? 'error' : 'success');
      } else {
        toast('故事板图片上传失败', 'error');
      }
    });
  });
}

let notificationMenu = null;

function closeNotificationMenu() {
  if (!notificationMenu) return;
  notificationMenu.remove();
  notificationMenu = null;
  topNotifications?.setAttribute('aria-expanded', 'false');
}

function notificationPreview(item) {
  return truncate(item.feedback || item.message || '有新的成片修改需要处理', 72);
}

function openNotificationMenu(anchor = topNotifications) {
  if (!appState.user || !anchor) return;
  closeAccountMenu();
  closeNotificationMenu();
  const unread = Number(appState.notificationCount) || 0;
  const notifications = (appState.notifications || []).slice(0, 30);
  const menu = document.createElement('div');
  menu.className = 'notification-menu';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', '制作提醒');
  menu.innerHTML = `
    <div class="notification-menu-head">
      <div><strong>制作提醒</strong><small>${unread ? `${unread} 条未读修改通知` : '所有修改通知已读'}</small></div>
      ${unread ? '<button type="button" class="text-button" data-action="read-notifications">全部标为已读</button>' : ''}
    </div>
    <div class="notification-menu-list">
      ${notifications.length ? notifications.map((item) => `
        <button type="button" class="notification-menu-item ${item.readAt ? '' : 'is-unread'}" data-action="open-notification" data-id="${esc(item.id)}">
          <span class="notification-menu-dot"></span>
          <span class="notification-menu-copy">
            <strong>${esc(item.title || '成片修改提醒')}</strong>
            <span>${esc(notificationPreview(item))}</span>
            <small>${esc(item.projectTitle || '')} · 第${formatNumber(item.episodeNumber)}集 · ${item.commentId ? `${finalReviewTimecode(item.timecodeSeconds, item.frameRate)} · ` : ''}${esc(item.typeLabel || '成片')} v${Number(item.version) || 1} · ${formatDate(item.updatedAt || item.createdAt, true)}</small>
          </span>
        </button>
      `).join('') : '<div class="notification-menu-empty"><strong>暂无制作提醒</strong><span>成片或AI片段保存修改批注后，相关上传人和批注人会在这里收到处理通知。</span></div>'}
    </div>
  `;
  document.body.appendChild(menu);
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(400, window.innerWidth - 24);
  const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.right - width));
  menu.style.width = `${width}px`;
  menu.style.left = `${left}px`;
  menu.style.top = `${rect.bottom + 9}px`;
  anchor.setAttribute('aria-expanded', 'true');
  notificationMenu = menu;
}

async function markNotificationsRead(ids = [], all = false) {
  await api('/api/notifications/read', {
    method: 'POST',
    body: JSON.stringify(all ? { all: true } : { ids })
  });
  const readAt = new Date().toISOString();
  appState.notifications = (appState.notifications || []).map((item) => {
    if (all || ids.includes(item.id)) return { ...item, readAt: item.readAt || readAt };
    return item;
  });
  appState.notificationCount = appState.notifications.filter((item) => !item.readAt).length;
  updateNotificationBadges();
}

async function openNotification(notificationId) {
  const notification = (appState.notifications || []).find((item) => item.id === notificationId);
  if (!notification) return;
  try {
    if (!notification.readAt) await markNotificationsRead([notificationId]);
  } catch (error) {
    toast(`提醒已读状态同步失败：${error.message}`, 'error');
  }
  closeNotificationMenu();
  if (!notification.projectId) return;
  try {
    if (String(notification.kind || '').startsWith('live-ai-revision-')) {
      await openProject(notification.projectId, 'draw-assets');
      appState.liveAiSelectedSegmentId = notification.liveSegmentId || '';
      appState.liveAiSelectedRevisionId = notification.liveRevisionId || '';
      appState.liveAiRevisionFocusId = notification.liveAnnotationId || '';
      if (notification.liveSegmentId) {
        openLiveAiSegmentWorkbench(notification.liveSegmentId);
        if (notification.liveAnnotationId) {
          setTimeout(() => {
            const card = document.querySelector(`[data-live-ai-revision-note-card="${CSS.escape(notification.liveAnnotationId)}"]`);
            card?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 80);
        }
      }
      return;
    }
    if (String(notification.kind || '').startsWith('episode-deletion-')) {
      await openProject(notification.projectId, 'episodes');
      if (notification.episodeId) appState.episodeId = notification.episodeId;
      render();
      return;
    }
    if (appState.project?.id !== notification.projectId || appState.view !== 'final-films') {
      await openProject(notification.projectId, 'final-films');
    }
    if (notification.commentId && notification.videoId) {
      openFinalReviewStudio(notification.videoId, notification.commentId);
    } else {
      openFinalFilmFolder(notification.episodeId, notification.finalType || 'complete', notification.videoId || '');
    }
  } catch (error) {
    toast(error.message, 'error');
  }
}

let accountMenu = null;

function closeAccountMenu() {
  if (!accountMenu) return;
  accountMenu.remove();
  accountMenu = null;
  document.getElementById('current-user')?.setAttribute('aria-expanded', 'false');
}

function openAccountMenu(anchor = document.getElementById('current-user')) {
  if (!appState.user || !anchor) return;
  closeAccountMenu();
  const user = appState.user;
  const menu = document.createElement('div');
  menu.className = 'account-menu';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = `
    <div class="account-menu-head">
      <span class="current-user-avatar">${esc((user.displayName || user.username || 'U').slice(0, 1).toUpperCase())}</span>
      <div><strong>${esc(user.displayName || user.username || '当前用户')}</strong><small>${esc(user.professionalRoleLabel || user.username || '')}</small></div>
    </div>
    <button type="button" class="account-menu-item" role="menuitem" data-action="change-password">${icon('shield')} 修改密码</button>
  `;
  document.body.appendChild(menu);
  const rect = anchor.getBoundingClientRect();
  const width = 224;
  const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.right - width));
  menu.style.left = `${left}px`;
  menu.style.top = `${rect.bottom + 9}px`;
  hydrateIcons(menu);
  anchor.setAttribute('aria-expanded', 'true');
  accountMenu = menu;
}

function openChangePasswordModal() {
  closeAccountMenu();
  showModal({
    title: '修改密码',
    subtitle: '先验证旧密码，再设置新的登录密码。新密码长度需为 8–128 位。',
    submitLabel: '确认修改',
    body: `
      <div class="password-form-grid">
        <label class="field"><span>旧密码</span><input type="password" name="currentPassword" autocomplete="current-password" required /></label>
        <label class="field"><span>新密码</span><input type="password" name="newPassword" autocomplete="new-password" minlength="8" maxlength="128" required /></label>
        <label class="field"><span>确认新密码</span><input type="password" name="confirmPassword" autocomplete="new-password" minlength="8" maxlength="128" required /></label>
      </div>
      <p class="field-hint">修改成功后当前登录状态会保留，下次登录请使用新密码。</p>
    `,
    onSubmit: async (form) => {
      const data = new FormData(form);
      const currentPassword = String(data.get('currentPassword') || '');
      const newPassword = String(data.get('newPassword') || '');
      const confirmPassword = String(data.get('confirmPassword') || '');
      if (!currentPassword) throw new Error('请输入旧密码');
      if (newPassword.length < 8 || newPassword.length > 128) throw new Error('新密码长度需为 8–128 位');
      if (newPassword !== confirmPassword) throw new Error('两次输入的新密码不一致');
      await api('/api/auth/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      toast('密码已修改，下次登录请使用新密码');
    }
  });
}

/* Global events */
document.addEventListener('change', handleScheduleStageSelection);
document.addEventListener('pointerdown', (event) => {
  if (!floatingSchedulePicker) return;
  if (floatingSchedulePicker.options.contains(event.target) || floatingSchedulePicker.details.contains(event.target)) return;
  closeFloatingSchedulePicker();
}, true);
window.addEventListener('resize', () => closeFloatingSchedulePicker());
window.addEventListener('scroll', (event) => {
  if (!floatingSchedulePicker) return;
  if (event.target === floatingSchedulePicker.options || floatingSchedulePicker.options.contains(event.target)) return;
  closeFloatingSchedulePicker();
}, { capture: true, passive: true });

document.addEventListener('click', async (event) => {
  if (!event.target.closest('#current-user') && !event.target.closest('.account-menu')) closeAccountMenu();
  if (!event.target.closest('#top-notifications') && !event.target.closest('.notification-menu')) closeNotificationMenu();
  const navButton = event.target.closest('[data-view]');
  if (navButton) {
    event.preventDefault();
    const view = navButton.dataset.view;
    if (view === 'projects') await goProjects();
    else if (view === 'global-data') await goGlobalAnalytics();
    else if (view === 'technology-projects' || view === 'operations-projects') {
      const group = view === 'technology-projects' ? 'technology' : 'operations';
      if (!canOpenGroupPortal(group)) {
        toast('当前身份无权进入该项目组', 'error');
        return;
      }
      appState.view = view;
      appState.project = null;
      appState.episodeId = null;
      setHash(`#${view}`);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else if (view === 'prompt-library') await goPromptLibrary();
    else if (view === 'skill-library') await goSkillLibrary();
    else if (view === 'color-library') await goColorLibrary();
    else if (view === 'hot-topics') await goHotTopics();
    else if (view === 'user-management') await goUserManagement();
    else if (view === 'invitations') await goInvitations();
    else await goProjectSection(view);
    return;
  }

  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  const id = actionButton.dataset.id;
  const type = actionButton.dataset.type || 'complete';

  if (action === 'preview-image') return openImagePreview(actionButton.dataset.url || '', actionButton.dataset.name || '图片预览');
  if (action === 'select-feedback-table') {
    appState.feedbackActiveTableId = id;
    appState.feedbackSelectedRowId = '';
    render();
    return;
  }
  if (action === 'select-feedback-row') {
    appState.feedbackSelectedRowId = id;
    viewRoot.querySelectorAll('[data-feedback-row]').forEach((row) => row.classList.toggle('is-selected', row.dataset.feedbackRow === id));
    viewRoot.querySelectorAll('[data-action="select-feedback-row"]').forEach((button) => button.classList.toggle('is-selected', button.dataset.id === id));
    const info = viewRoot.querySelector('.feedback-selected-info');
    const table = activeFeedbackTable();
    const index = table?.rows.findIndex((row) => row.id === id) ?? -1;
    if (info) info.textContent = index >= 0 ? `已选择第 ${formatNumber(index + 1)} 行` : '点击任意一行左侧圆点选择该行';
    return;
  }
  if (action === 'insert-feedback-row-above') return insertFeedbackRows('above');
  if (action === 'insert-feedback-row-below') return insertFeedbackRows('below');
  if (action === 'add-feedback-column') return openAddFeedbackColumnModal();
  if (action === 'export-live-ai-feedback') return void (window.location.href = `/api/projects/${encodeURIComponent(appState.project.id)}/live-ai/feedback/export.xlsx`);
  if (action === 'create-live-ai-episode') return openCreateLiveAiEpisodeModal();
  if (action === 'add-live-ai-segment') return openAddLiveAiSegmentModal(id);
  if (action === 'edit-live-ai-segment-title') return openEditLiveAiSegmentTitleModal(id);
  if (action === 'delete-live-ai-segment') return deleteLiveAiSegment(id);
  if (action === 'select-live-ai-segment') {
    const found = liveAiSegmentView(id);
    if (found) appState.liveAiCollapsedEpisodes.delete(found.episode.id);
    appState.liveAiSelectedSegmentId = id;
    render();
    requestAnimationFrame(() => {
      const editor = viewRoot.querySelector('.live-ai-segment-editor');
      editor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return;
  }
  if (action === 'close-live-ai-segment') {
    const previousSegmentId = appState.liveAiSelectedSegmentId;
    const previousScroll = window.scrollY;
    appState.liveAiSelectedSegmentId = '';
    render();
    requestAnimationFrame(() => {
      const segmentCard = previousSegmentId ? viewRoot.querySelector(`[data-action="select-live-ai-segment"][data-id="${CSS.escape(previousSegmentId)}"]`) : null;
      if (segmentCard) segmentCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      else window.scrollTo({ top: previousScroll, behavior: 'auto' });
    });
    return;
  }
  if (action === 'toggle-live-ai-episode') {
    if (appState.liveAiCollapsedEpisodes.has(id)) appState.liveAiCollapsedEpisodes.delete(id);
    else appState.liveAiCollapsedEpisodes.add(id);
    render();
    return;
  }
  if (action === 'open-live-ai-segment') return openLiveAiSegmentWorkbench(id);
  if (action === 'download-live-ai-media') return downloadLiveAiMedia(actionButton.dataset.url || '', actionButton.dataset.name || '文件');
  if (action === 'delete-live-ai-source') return deleteLiveAiSource(id);
  if (action === 'delete-live-ai-revision') return deleteLiveAiRevision(id, actionButton.dataset.revisionId || '', actionButton.dataset.version || '');
  if (action === 'delete-live-ai-storyboard') return deleteLiveAiStoryboard(id, actionButton.dataset.imageId || '');
  if (action === 'refresh-live-ai') return void refreshLiveAiView(false);
  if (action === 'save-live-ai-instructions') return saveLiveAiInstructions(id);
  if (action === 'notifications-menu') return openNotificationMenu(actionButton);
  if (action === 'read-notifications') return markNotificationsRead([], true).then(() => openNotificationMenu(topNotifications)).catch((error) => toast(error.message, 'error'));
  if (action === 'open-notification') return openNotification(id);
  if (action === 'account-menu') return openAccountMenu(actionButton);
  if (action === 'change-password') return openChangePasswordModal();
  if (action === 'export-assets') {
    toast('正在分类打包图片资产，请稍候…');
    setTimeout(() => {
      window.location.href = `/api/projects/${encodeURIComponent(appState.project.id)}/assets/export.zip`;
    }, 250);
    return;
  }
  if (action === 'backup') {
    if (!isBuiltInZneeAdmin()) return toast('只有内置 ZNee 管理员可以导出完整备份', 'error');
    return void (window.location.href = '/api/export');
  }
  if (action === 'logout') return logoutUser();
  if (action === 'refresh-invitations') return refreshInvitationsNow();
  if (action === 'accept-invitation') return respondToInvitation(id, 'accept');
  if (action === 'decline-invitation') return respondToInvitation(id, 'decline');
  if (action === 'invite-collaborator') return inviteCollaborator(id);
  if (action === 'save-member-role') return saveTeamMemberRole(id);
  if (action === 'remove-project-member') return removeProjectMember(id);
  if (action === 'cancel-team-invitation') return cancelTeamInvitation(id);
  if (action === 'refresh-users') return refreshUsersNow();
  if (action === 'refresh-draw-assets') return loadDrawAssets(appState.project.id).then(() => { render(); toast('抽卡素材库已刷新'); }).catch((error) => toast(error.message, 'error'));
  if (action === 'refresh-final-films') return loadFinalFilms(appState.project.id).then(() => { render(); toast('成片数据库已刷新'); }).catch((error) => toast(error.message, 'error'));
  if (action === 'refresh-global-analytics' || action === 'retry-global-analytics') return refreshAnalyticsDashboard('global');
  if (action === 'refresh-project-analytics' || action === 'retry-project-analytics') return refreshAnalyticsDashboard('project');
  if (action === 'open-draw-folder') return openDrawFolder(id);
  if (action === 'open-draw-member-folder') return openDrawMemberFolder(id, actionButton.dataset.userId || '');
  if (action === 'create-draw-member-folder') return createDrawMemberFolder(id);
  if (action === 'delete-draw-video') return deleteDrawVideo(id, actionButton.dataset.episodeId || '', actionButton.dataset.folderUserId || '');
  if (action === 'open-final-folder') return openFinalFilmFolder(id, type);
  if (action === 'open-final-review') return openFinalReviewStudio(id);
  if (action === 'open-final-master') return openFinalMasterFolder(type);
  if (action === 'download-final-folder') return downloadFinalFilmFolder(id, type);
  if (action === 'download-final-master') return downloadFinalMasterFolder(type);
  if (action === 'delete-final-folder') return deleteFinalFilmFolder(id, type);
  if (action === 'save-final-feedback') return saveFinalFilmFeedback(id, actionButton.dataset.videoType || type);
  if (action === 'delete-final-video') return deleteFinalFilmVideo(id, type);
  if (action === 'toggle-final-type') return toggleFinalFilmType(type);
  if (action === 'open-final-batch-upload') return openFinalBatchUploadModal();
  if (action === 'open-final-add-type') return openFinalAddTypeModal();
  if (action === 'download-final-supplement') return downloadFinalSupplement(actionButton.dataset.category || 'all');
  if (action === 'delete-final-supplement') return deleteFinalSupplement(id, actionButton.dataset.name || '素材文件');
  if (action === 'delete-draw-folder') return deleteDrawFolder(id);
  if (action === 'complete-draw-folder') return completeDrawFolder(id);
  if (action === 'open-draw-batch-download') return openDrawBatchDownloadModal();
  if (action === 'download-draw-folder') return downloadDrawFolder(id);
  if (action === 'create-user') return openCreateUserModal();
  if (action === 'delete-user') return deleteUserAccount(id);
  if (action === 'save-user-permissions') return saveUserPermissions(id);
  if (action === 'refresh-hot-topics') return refreshHotTopicsNow();
  if (action === 'add-xhs-topic') return openManualHotTopicModal();
  if (action === 'copy-hot-topic') return copyHotTopic(id);
  if (action === 'delete-hot-topic') return deleteManualHotTopic(id);
  if (action === 'new-color-card') return openColorCardModal();
  if (action === 'edit-color-card') return openColorCardModal(id);
  if (action === 'delete-color-card') return deleteColorCard(id);
  if (action === 'copy-color-prompt') return copyColorPrompt(id);
  if (action === 'new-skill') return openSkillModal();
  if (action === 'edit-skill') return openSkillModal(id);
  if (action === 'delete-skill') return deleteSkill(id);
  if (action === 'copy-skill') return copySkill(id);
  if (action === 'download-skill') return downloadSkill(id);
  if (action === 'import-skill') return openSkillImportModal();
  if (action === 'new-prompt-template') return openPromptTemplateModal();
  if (action === 'edit-prompt-template') return openPromptTemplateModal(id);
  if (action === 'copy-prompt-template') return copyPromptTemplate(id);
  if (action === 'open-prompt-library') return goPromptLibrary();
  if (action === 'import-prompt-template') return importPromptTemplate();
  if (action === 'copy-project-prompts') return copyProjectPrompts();
  if (action === 'delete-prompt-template') return deletePromptTemplate(id);
  if (action === 'projects-home' || action === 'project-home') {
    if (action === 'projects-home') await goProjects();
    else goProjectSection(defaultProjectView());
    return;
  }
  if (action === 'edit-section-note') return openSectionNoteEditor(actionButton.dataset.section || appState.view);
  if (action === 'open-group-workstream') return openGroupWorkstream(actionButton.dataset.group || 'technology', actionButton.dataset.view);
  if (action === 'new-project') return openProjectModal(actionButton.dataset.group || groupForCurrentView());
  if (action === 'delete-project') return deleteProject(id);
  if (action === 'open-project') return openProject(id);
  if (action === 'import-script') return openScriptImportModal();
  if (action === 'new-episode') return createEpisode();
  if (action === 'rename-episode') return openRenameEpisodeModal(id);
  if (action === 'select-episode' || action === 'edit-episode') {
    appState.episodeId = id;
    goProjectSection('episodes');
    return;
  }
  if (action === 'delete-episode') return deleteEpisode(id);
  if (action === 'request-delete-episode') return requestEpisodeDeletion(id);
  if (action === 'review-episode-deletion') return reviewEpisodeDeletion(id, actionButton.dataset.decision || 'reject');
  if (action === 'duplicate-episode') return duplicateEpisode(id);
  if (action === 'export-episode') return exportEpisode(id);
  if (action === 'copy-script') return copyCurrentScript();
  if (action === 'copy-video-prompts') return copyVideoPrompts();
  if (action === 'phone-screen') return setPhoneScreen(actionButton.dataset.screen);
  if (action === 'phone-preview-focus') { appState.phonePreviewFocus = !appState.phonePreviewFocus; render(); return; }
  if (action === 'phone-edit-home-apps') {
    appState.phonePreviewFocus = false;
    render();
    requestAnimationFrame(() => {
      const details = document.getElementById('phone-home-app-editor');
      if (!details) return;
      details.open = true;
      details.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return;
  }
  if (action === 'phone-unlock' || action === 'phone-wechat') return setPhoneScreen(action === 'phone-unlock' ? 'home' : 'wechat');
  if (action === 'phone-monitor') return setPhoneScreen('monitor-app');
  if (action === 'phone-monitor-camera') return setPhoneScreen('monitor');
  if (action === 'phone-open-thread') return openPhoneThread(actionButton.dataset.thread);
  if (action === 'phone-back') return setPhoneScreen(actionButton.dataset.screen || 'home');
  if (action === 'phone-play-thread') return playPhoneChat();
  if (action === 'phone-stop-play') return stopPhonePlayback();
  if (action === 'phone-monitor-enlarge') return openMonitorVideoModal();
  if (action === 'phone-chat-info') { appState.phoneChatInfoOpen = true; render(); return; }
  if (action === 'phone-chat-info-close') { appState.phoneChatInfoOpen = false; render(); return; }
  if (action === 'phone-open-group-editor') {
    appState.phoneChatInfoOpen = false;
    render();
    requestAnimationFrame(() => {
      const details = document.getElementById('phone-group-member-editor');
      if (!details) return;
      details.open = true;
      details.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return;
  }
  if (action === 'phone-open-contact-editor') {
    appState.phoneChatInfoOpen = false;
    appState.phoneScreen = 'wechat';
    render();
    requestAnimationFrame(() => {
      const details = document.getElementById('phone-contact-editor');
      if (!details) return;
      details.open = true;
      details.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return;
  }
  if (action === 'phone-add-wechat-contact') return addPhoneWechatContact();
  if (action === 'phone-remove-wechat-contact') return removePhoneWechatContact(id);
  if (action === 'phone-add-group-member') return addPhoneGroupMember();
  if (action === 'phone-remove-group-member') return removePhoneGroupMember(id);
  if (action === 'phone-upload-monitor') { const input = document.querySelector('[data-phone-asset="monitorVideoUrl"]'); input?.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => input?.click(), 300); return; }
  if (action === 'phone-export-video') return exportPhoneVideo();
  if (action === 'chat-save') return saveChatDraft();
  if (action === 'chat-edit') return editChatMessage(id);
  if (action === 'chat-delete-message') return deleteChatMessage(id);
  if (action === 'chat-move-up') return moveChatMessage(id, -1);
  if (action === 'chat-move-down') return moveChatMessage(id, 1);
  if (action === 'chat-cancel-edit') { appState.chatEditingId = null; render(); return; }
  if (action === 'chat-generate-prompts') return generateChatVideoPrompts();
  if (action === 'chat-export-json') return exportChatJson();
  if (action === 'chat-export-markdown') return exportChatMarkdown();
  if (action === 'save-schedule') return saveScheduleNow();
  if (action === 'export-schedule' || action === 'export-schedule-excel') return exportScheduleExcel();
  if (action === 'delete-editing-entry') return deleteEditingEntry(id);
  if (action === 'apply-schedule-template') return applyStandardScheduleTemplate();
  if (action === 'clear-schedule') return clearScheduleContent();
  if (action === 'delete-credit-entry') return deleteCreditEntry(id);
  if (action === 'prepend-project-prompts') return prependProjectPromptsToEpisode();
  if (action === 'insert-video-shot-template') return insertVideoShotTemplate();
  if (action === 'add-character') return openCharacterModal();
  if (action === 'edit-character') return openCharacterModal(id);
  if (action === 'open-character-gallery') return openCharacterGallery(id, actionButton.dataset.url || '');
  if (action === 'download-character-image') return downloadCharacterImage(actionButton.dataset.url, actionButton.dataset.name || '人物图片', 0);
  if (action === 'delete-character-image') return deleteCharacterImage(id, actionButton.dataset.url || '');
  if (action === 'delete-character') return deleteCharacter(id);
  if (action === 'add-asset') return openAssetModal(null, actionButton.dataset.category || '');
  if (action === 'edit-asset') return openAssetModal(id);
  if (action === 'delete-asset') return deleteAsset(id);
});

document.addEventListener('keydown', handleFinalReviewKeyboard);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modalRoot.innerHTML) {
    if (modalRoot.querySelector('[data-review-studio]')) closeFinalReviewStudio();
    else closeModal();
    return;
  }
  if (event.key === 'Escape' && appState.phonePreviewFocus) {
    appState.phonePreviewFocus = false;
    render();
    return;
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    const form = document.getElementById('episode-form') || document.getElementById('world-form');
    if (form) {
      event.preventDefault();
      form.requestSubmit();
    }
  }
});

window.addEventListener('popstate', async () => {
  await applyRoute();
});

window.addEventListener('hashchange', async () => {
  await applyRoute();
});

window.addEventListener('beforeunload', (event) => {
  if (document.querySelector('.editor-savebar.is-dirty')) {
    event.preventDefault();
    event.returnValue = '';
  }
});

async function applyRoute() {
  const route = routeFromHash();
  const scopedGroup = scopedPortalGroup();
  const scopedGlobalViews = new Set(['projects', 'global-data', 'invitations', 'hot-topics', 'prompt-library', 'skill-library', 'color-library', 'user-management']);
  if (scopedGroup && scopedGlobalViews.has(route.view)) {
    const view = portalViewForGroup(scopedGroup);
    appState.view = view;
    appState.project = null;
    appState.episodeId = null;
    setHash(`#${view}`, true);
    render();
    return;
  }
  if (route.view === 'projects') {
    appState.view = 'projects';
    appState.project = null;
    appState.episodeId = null;
    render();
    return;
  }
  if (route.view === 'technology-projects' || route.view === 'operations-projects') {
    const group = route.view === 'technology-projects' ? 'technology' : 'operations';
    if (!canOpenGroupPortal(group)) {
      setHash('#projects', true);
      appState.view = 'projects';
      appState.project = null;
      render();
      return;
    }
    appState.view = route.view;
    appState.project = null;
    appState.episodeId = null;
    render();
    return;
  }
  if (route.view === 'global-data') {
    if (!canViewGlobalAnalytics()) {
      setHash('#projects', true);
      appState.view = 'projects';
      appState.project = null;
      render();
      return;
    }
    try {
      await loadGlobalAnalytics();
    } catch (error) {
      toast(error.message, 'error');
    }
    appState.view = 'global-data';
    appState.project = null;
    appState.episodeId = null;
    render();
    return;
  }
  if (route.view === 'user-management') {
    if (!appState.user?.permissions?.manageUsers) {
      setHash('#projects', true);
      appState.view = 'projects';
      appState.project = null;
      render();
      return;
    }
    try {
      await loadUsers();
    } catch (error) {
      toast(error.message, 'error');
    }
    appState.view = 'user-management';
    appState.project = null;
    appState.episodeId = null;
    render();
    return;
  }
  if (route.view === 'invitations') {
    try {
      await loadInvitations();
    } catch (error) {
      toast(error.message, 'error');
    }
    appState.view = 'invitations';
    appState.project = null;
    appState.episodeId = null;
    render();
    return;
  }
  if (route.view === 'prompt-library' || route.view === 'skill-library' || route.view === 'color-library' || route.view === 'hot-topics') {
    try {
      if (route.view === 'prompt-library') await ensurePromptLibrary();
      else if (route.view === 'skill-library') await ensureSkillLibrary();
      else if (route.view === 'color-library') await ensureColorLibrary();
      else await loadHotTopics(false);
    } catch (error) {
      toast(error.message, 'error');
    }
    appState.view = route.view;
    appState.project = null;
    appState.episodeId = null;
    render();
    return;
  }
  try {
    if (!appState.project || appState.project.id !== route.projectId) {
      await loadProject(route.projectId);
    }
    if (route.view === 'project-prompts') await ensurePromptLibrary();
    if (route.view === 'project-team' || route.view === 'project-schedule') await loadTeam(route.projectId);
    if (route.view === 'project-data' && !canViewProjectAnalytics(appState.project)) {
      appState.view = defaultProjectView(appState.project);
      setHash(projectHash(appState.view, route.projectId), true);
      render();
      return;
    }
    if (['episodes', 'draw-assets', 'storyboard', 'final-films'].includes(route.view) && isLiveAiProject(appState.project)) {
      await loadLiveAiLibrary(route.projectId);
    } else if (route.view === 'feedback-table' && isLiveAiProject(appState.project)) {
      await loadLiveAiFeedback(route.projectId);
    } else {
      if (route.view === 'draw-assets') await loadDrawAssets(route.projectId);
      if (route.view === 'final-films') await loadFinalFilms(route.projectId);
    }
    if (route.view === 'project-data') await loadProjectAnalytics(route.projectId);
    if (route.view === 'chat-fast' && !supportsChatFast(appState.project)) {
      appState.view = defaultProjectView(appState.project);
      setHash(projectHash(appState.view, route.projectId), true);
      render();
      return;
    }
    if (!projectViewAllowed(route.view, appState.project)) {
      appState.view = defaultProjectView(appState.project);
      setHash(projectHash(appState.view, route.projectId), true);
      render();
      return;
    }
    appState.view = route.view;
    if (!isLiveAiProject(appState.project) && !getEpisode(appState.episodeId)) appState.episodeId = appState.project.episodes[0]?.id || null;
    render();
  } catch (error) {
    toast(error.message, 'error');
    appState.project = null;
    appState.view = scopedPortalGroup() ? portalViewForGroup(scopedPortalGroup()) : 'projects';
    setHash(`#${appState.view}`, true);
    render();
  }
}

let deviceResizeTimer = null;
window.addEventListener('resize', () => {
  if (deviceResizeTimer) clearTimeout(deviceResizeTimer);
  deviceResizeTimer = setTimeout(() => {
    applyDeviceMode();
  }, 150);
}, { passive: true });

async function boot() {
  hydrateIcons(document);
  applyDeviceMode();
  viewRoot.innerHTML = `
    <div class="empty-state boot-state">
      <div><strong>正在打开项目库</strong><span>读取本地项目数据…</span></div>
    </div>
  `;
  try {
    await loadAuthUser();
    try { await loadNotifications({ silent: true }); } catch {}
    await loadWorkspace();
    if (!location.hash || location.hash === '#') setHash(`#${portalViewForGroup()}`, true);
    await applyRoute();
    startInvitationPolling();
    startNotificationPolling();
  } catch (error) {
    viewRoot.innerHTML = `
      <div class="empty-state">
        <div>
          <strong>无法连接本地服务</strong>
          <p>${esc(error.message)}</p>
          <button class="button button-primary" onclick="location.reload()">重新加载</button>
        </div>
      </div>
    `;
  }
}

boot();
