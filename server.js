const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { createDefaultStore } = require('./lib/default-store');
const {
  COMMON_NEGATIVE,
  createDefaultPromptLibrary,
  createEmptyProjectPromptProfile
} = require('./lib/prompt-library');
const { createDefaultSkillLibrary } = require('./lib/default-skills');
const { createEmptySchedule, createInfiniteCanvasSchedule, normalizeSchedule } = require('./lib/project-schedule');
const { buildXlsx } = require('./lib/simple-xlsx');
const { StreamingZipWriter, sanitizeSegment, uniqueName } = require('./lib/streaming-zip');
const LIVE_AI_FEEDBACK_SEED = require('./lib/live-ai-feedback-seed.json');
const { COLOR_NEGATIVE, createDefaultColorLibrary } = require('./lib/film-color-library');
const {
  refreshHotTopics,
  addManualTopic,
  deleteManualTopic
} = require('./lib/hot-topics');
const {
  ensureUsers,
  createCaptcha,
  registerUser,
  loginUser,
  changeOwnPassword,
  createSession,
  destroySession,
  getSessionUser,
  sessionCookie,
  clearSessionCookie,
  publicUser,
  listUsersPublic,
  getAdminUserId,
  searchUsersByUsername,
  getUsersByIds,
  getUserAccessInfoById,
  updateUserById,
  createUserByAdmin,
  deleteUserById,
  ADMIN_USERNAME,
  normalizeProfessionalRole,
  professionalRoleLabel
} = require('./lib/auth');

const ROOT = __dirname;
const PUBLIC_DIR = process.env.ZNEE_PUBLIC_DIR ? path.resolve(process.env.ZNEE_PUBLIC_DIR) : path.join(ROOT, 'public');
const DATA_DIR = process.env.ZNEE_DATA_DIR ? path.resolve(process.env.ZNEE_DATA_DIR) : path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const EXPORT_JOB_DIR = path.join(DATA_DIR, 'export-jobs');
const DRAW_VIDEO_LOCAL_DIR = path.join(DATA_DIR, 'draw-assets');
const DRAW_VIDEO_EXTERNAL_DIR = process.env.ZNEE_DRAW_VIDEO_EXTERNAL_DIR || '/Volumes/西漫云创外置机械硬盘';
const DRAW_VIDEO_EXTERNAL_BASE = path.join(DRAW_VIDEO_EXTERNAL_DIR, 'ZNeeStudio', '抽卡素材库');
const DRAW_VIDEO_LOCAL_BASE = path.join(DRAW_VIDEO_LOCAL_DIR, '抽卡素材库');
const FINAL_FILM_LOCAL_DIR = path.join(DATA_DIR, 'final-films');
const FINAL_FILM_EXTERNAL_BASE = path.join(DRAW_VIDEO_EXTERNAL_DIR, 'ZNeeStudio', '成片数据库');
const LIVE_AI_EXTERNAL_BASE = path.join(DRAW_VIDEO_EXTERNAL_DIR, 'ZNeeStudio', '实拍+AI');
const FINAL_FILM_LOCAL_BASE = path.join(FINAL_FILM_LOCAL_DIR, '成片数据库');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const ANALYTICS_CACHE_FILE = path.join(DATA_DIR, 'analytics-cache.json');
const ANALYTICS_CACHE_VERSION = 1;
const ANALYTICS_TIMEZONE = 'Asia/Shanghai';
const ANALYTICS_SCHEDULE_TIMES = ['00:00', '19:00'];
const MAX_JSON_BYTES = 18 * 1024 * 1024;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
const MAX_EXPORT_BYTES = 500 * 1024 * 1024;
const MAX_SCRIPT_BYTES = 12 * 1024 * 1024;
const MAX_DRAW_VIDEO_BYTES = 500 * 1024 * 1024;
const MAX_FINAL_VIDEO_BYTES = 10 * 1024 * 1024 * 1024;
const FINAL_FILM_UPLOAD_TEMP_DIR = path.join(DATA_DIR, 'final-film-uploads');
const FINAL_FILM_TYPES = {
  complete: { key: 'complete', label: '完整版成片', fileNameSuffix: '完整版', folderSuffix: '成片', masterFolderName: '成片总文件夹' },
  clean: { key: 'clean', label: '清水版成片', fileNameSuffix: '清水版', folderSuffix: '清水版成片', masterFolderName: '清水成片总文件夹' },
  pure: { key: 'pure', label: '纯净版成片', fileNameSuffix: '纯净版', folderSuffix: '纯净版成片', masterFolderName: '纯净版成片总文件夹' }
};
const FINAL_FILM_TYPE_KEYS = Object.keys(FINAL_FILM_TYPES);
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || '';
const OLLAMA_NUM_CTX = Math.max(8192, Number(process.env.OLLAMA_NUM_CTX) || 65536);
const OLLAMA_ENTITY_NUM_CTX = Math.max(8192, Number(process.env.OLLAMA_ENTITY_NUM_CTX) || 16384);
const execFileAsync = promisify(execFile);
const exportJobs = new Map();

const PORT_ARG_INDEX = process.argv.findIndex((arg) => arg === '--port');
const PORT = Number(
  process.env.PORT || (PORT_ARG_INDEX >= 0 ? process.argv[PORT_ARG_INDEX + 1] : 0) || 4318
);
const BIND_HOST = process.env.BIND_HOST || '127.0.0.1';

function lanAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((item) => item && item.family === 'IPv4' && !item.internal)
    .map((item) => item.address)
    .filter((address, index, list) => list.indexOf(address) === index);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v'
};

let storeQueue = Promise.resolve();

const PROJECT_ROLE_KEYS = ['producer', 'technology', 'operations', 'management', 'director', 'screenwriter', 'editor', 'gacha', 'art', 'shoot'];
const PROJECT_ROLE_SET = new Set(PROJECT_ROLE_KEYS);
const PROJECT_GROUP_LABELS = {
  production: '影视制作',
  technology: '技术组',
  operations: '运营组'
};
const PROJECT_GROUP_KEYS = Object.keys(PROJECT_GROUP_LABELS);
const PROJECT_GROUP_SET = new Set(PROJECT_GROUP_KEYS);
const INVITATION_STATUS_SET = new Set(['pending', 'accepted', 'declined', 'cancelled']);
const SCHEDULE_STAGE_LABELS = {
  '': '未排期',
  kickoff: '立项',
  script: '创意脚本',
  board: '分镜脚本',
  production: '美术 / 场景 / 资产',
  ppm: 'PPM / 客户确认',
  review: '会议 / 审片 / 测试',
  gacha: '抽卡 / 生成测试',
  shoot: '拍摄日',
  post: '剪辑 / 后期',
  vfx: 'CG / 合成 / 动画',
  sound: '声音设计',
  color: '调色',
  mix: '混音',
  delivery: '交片 / 发布',
  buffer: '预留 / 值守',
  'tech-brief': '需求评审',
  'tech-stack': '方案选型',
  'tech-prototype': '工作流原型',
  'tech-model': '模型 / 推理服务',
  'tech-queue': '任务队列与网关',
  'tech-console': '前端工作台',
  'tech-quality': '一致性与质量调优',
  'tech-load': '压测与显存容量',
  'tech-monitor': '监控告警与日志',
  'tech-security': '内容安全与合规',
  'tech-private': '私有化交付 / UAT',
  'tech-release': '上线与版本回滚',
  'tech-iterate': '持续迭代与成本优化',
  'ops-topic': '选题与需求',
  'ops-keyword': '关键词 / 受众确认',
  'ops-draft': '内容初稿',
  'ops-review': '审核与定稿',
  'ops-schedule': '渠道排期',
  'ops-publish': '发布执行',
  'ops-observe': '7 天观察',
  'ops-growth': '用户增长 / 社群',
  'ops-campaign': '活动执行',
  'ops-convert': '转化与私域',
  'ops-data': '数据口径与看板校准',
  'ops-retro': '30 天复盘',
  'ops-iterate': '内容迭代'
};
const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const PROJECT_PROGRESS_TAGS = ['剧本编写中', '资产制作中', '抽卡制作中', '剪辑制作中', '修改制作中', '已交付'];
const PROJECT_PROGRESS_TAG_SET = new Set(PROJECT_PROGRESS_TAGS);

function normalizeProjectProgressTag(value, fallback = '剧本编写中') {
  return PROJECT_PROGRESS_TAG_SET.has(value) ? value : fallback;
}

function normalizeProjectGroup(value, fallback = 'production') {
  return PROJECT_GROUP_SET.has(value) ? value : fallback;
}

function professionalRoleProjectGroup(role) {
  return role === 'technology' || role === 'operations' ? role : null;
}

function normalizeProjectMembers(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value
    .filter((member) => member && typeof member.userId === 'string')
    .map((member) => ({
      userId: member.userId,
      role: PROJECT_ROLE_SET.has(member.role) ? member.role : 'screenwriter',
      addedBy: typeof member.addedBy === 'string' ? member.addedBy : '',
      joinedAt: member.joinedAt || new Date().toISOString()
    }))
    .filter((member) => {
      if (seen.has(member.userId)) return false;
      seen.add(member.userId);
      return true;
    });
}

function normalizeInvitations(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((invitation) => invitation && invitation.id && invitation.projectId && invitation.toUserId)
    .map((invitation) => ({
      id: invitation.id,
      projectId: invitation.projectId,
      fromUserId: invitation.fromUserId || '',
      toUserId: invitation.toUserId,
      role: PROJECT_ROLE_SET.has(invitation.role) ? invitation.role : 'screenwriter',
      status: INVITATION_STATUS_SET.has(invitation.status) ? invitation.status : 'pending',
      createdAt: invitation.createdAt || new Date().toISOString(),
      respondedAt: invitation.respondedAt || null
    }));
}

function normalizeNotifications(value) {
  return (Array.isArray(value) ? value : [])
    .filter((item) => item && typeof item.id === 'string' && typeof item.userId === 'string')
    .map((item) => ({
      id: item.id,
      userId: item.userId,
      kind: normalizeString(item.kind, 'notice'),
      title: normalizeString(item.title, '制作提醒').slice(0, 120),
      message: normalizeString(item.message, '').slice(0, 1200),
      feedback: normalizeString(item.feedback, '').slice(0, 12000),
      projectId: normalizeString(item.projectId, ''),
      projectTitle: normalizeString(item.projectTitle, '').slice(0, 180),
      episodeId: normalizeString(item.episodeId, ''),
      episodeNumber: Math.max(0, Number(item.episodeNumber) || 0),
      episodeTitle: normalizeString(item.episodeTitle, '').slice(0, 180),
      finalType: normalizeString(item.finalType, 'complete') || 'complete',
      typeLabel: normalizeString(item.typeLabel, '完整版成片').slice(0, 120),
      videoId: normalizeString(item.videoId, ''),
      commentId: normalizeString(item.commentId, ''),
      liveSegmentId: normalizeString(item.liveSegmentId, ''),
      liveRevisionId: normalizeString(item.liveRevisionId, ''),
      liveAnnotationId: normalizeString(item.liveAnnotationId, ''),
      timecodeSeconds: Math.max(0, Number(item.timecodeSeconds) || 0),
      frame: Math.max(0, Math.floor(Number(item.frame) || 0)),
      frameRate: Math.max(1, Math.min(120, Number(item.frameRate) || 25)),
      assigneeRole: ['all', 'gacha', 'editor'].includes(item.assigneeRole) ? item.assigneeRole : 'all',
      priority: ['normal', 'high', 'urgent'].includes(item.priority) ? item.priority : 'normal',
      version: Math.max(1, Number(item.version) || 1),
      actorUserId: normalizeString(item.actorUserId, ''),
      actorName: normalizeString(item.actorName, '').slice(0, 120),
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || item.createdAt || new Date().toISOString(),
      readAt: normalizeString(item.readAt, '')
    }))
    .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))
    .slice(0, 1000);
}

function projectMemberRole(project, userId) {
  const member = project.members?.find((item) => item.userId === userId);
  if (member) return member.role;
  if (project.ownerUserId === userId) return 'producer';
  return null;
}

function canManageProjectTeam(role) {
  return role === 'producer' || role === 'director';
}

function projectRoleLabel(role) {
  return ({
    producer: '制片',
    technology: '技术组',
    operations: '运营组',
    management: '管理组',
    director: '导演',
    screenwriter: '编剧',
    editor: '剪辑',
    gacha: '抽卡老师',
    art: '美术',
    shoot: '拍摄'
  })[role] || '成员';
}

function isGlobalAdmin(user) {
  return Boolean(user && (user.role === 'admin' || user.permissions?.manageUsers));
}

function isBuiltInZneeUser(user) {
  return Boolean(user && user.role === 'admin' && String(user.username || '').toLowerCase() === ADMIN_USERNAME.toLowerCase());
}

function canViewAllProjects(user) {
  return isGlobalAdmin(user) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'management';
}

function canAccessProject(project, user) {
  if (!project || !user) return false;
  if (canViewAllProjects(user)) return true;
  const roleGroup = professionalRoleProjectGroup(normalizeProfessionalRole(user.professionalRole, 'screenwriter'));
  if (roleGroup) return normalizeProjectGroup(project.group) === roleGroup;
  return Boolean(projectMemberRole(project, user.id));
}

function ensureLibraryDeleteAllowed(req) {
  if (!isGlobalAdmin(req.auth.user)) {
    throw Object.assign(new Error('只有管理员可以删除全局模板'), { status: 403 });
  }
  if (req.query?.get('confirm') !== '1') {
    throw Object.assign(new Error('删除操作需要管理员确认'), { status: 400 });
  }
}

function ensureTeamManager(project, user) {
  const role = projectMemberRole(project, user.id);
  if (project.ownerUserId !== user.id && !canManageProjectTeam(role) && !canViewAllProjects(user)) {
    throw Object.assign(new Error('只有项目创建者、制片或导演可以管理项目团队'), { status: 403 });
  }
  return role || 'producer';
}

function canExportScheduleReport(user, project) {
  const group = normalizeProjectGroup(project?.group, 'production');
  if (group === 'technology' || group === 'operations') return true;
  return isGlobalAdmin(user) || ['producer', 'management'].includes(normalizeProfessionalRole(user?.professionalRole, 'screenwriter'));
}

function canEditProjectProgress(user, project = null) {
  if (isGlobalAdmin(user)) return true;
  if (project?.ownerUserId && project.ownerUserId === user?.id) return true;
  if (['producer', 'director'].includes(projectMemberRole(project, user?.id))) return true;
  return ['producer', 'director', 'management'].includes(normalizeProfessionalRole(user?.professionalRole, 'screenwriter'));
}

function canManageDrawFolders(user, project) {
  if (isGlobalAdmin(user) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'management') return true;
  return ['producer', 'director'].includes(projectMemberRole(project, user.id));
}

function canDeleteDrawFolders(user) {
  return isGlobalAdmin(user) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'management';
}

function drawMemberRoleForUser(project, user) {
  const role = projectMemberRole(project, user?.id) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
  return ['gacha', 'director'].includes(role) ? role : '';
}

function drawMemberFolderNameFor(user, role) {
  const name = user?.displayName || user?.username || '成员';
  return `${role === 'director' ? '导演' : '抽卡'}-${safeStorageSegment(name, '成员')}`;
}

function drawEpisodeMemberFolders(project, episodeId, users = [], videos = []) {
  const usersById = new Map(users.map((user) => [user.id, user]));
  const folders = (normalizeDrawMemberFolders(project.drawMemberFolders)[episodeId] || []).map((folder) => {
    const user = usersById.get(folder.userId);
    return {
      ...folder,
      name: user?.displayName || user?.username || folder.name,
      roleLabel: folder.role === 'gacha' ? '抽卡' : '导演',
      active: user?.active !== false,
      legacy: false
    };
  });
  const knownUserIds = new Set(folders.map((folder) => folder.userId));
  for (const video of videos.filter((item) => item.episodeId === episodeId && item.folderUserId && !knownUserIds.has(item.folderUserId))) {
    const user = usersById.get(video.folderUserId);
    const role = ['gacha', 'director'].includes(video.folderRole) ? video.folderRole : 'gacha';
    const name = user?.displayName || user?.username || video.folderUserName || '历史成员';
    folders.push({
      id: `legacy-${episodeId}-${video.folderUserId}`,
      userId: video.folderUserId,
      name,
      role,
      roleLabel: role === 'gacha' ? '抽卡' : '导演',
      folderName: `${role === 'gacha' ? '抽卡' : '导演'}-${safeStorageSegment(name, '成员')}`,
      createdAt: video.createdAt,
      active: user?.active !== false,
      legacy: true
    });
    knownUserIds.add(video.folderUserId);
  }
  return folders.sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name, 'zh-CN'));
}

function canUploadDrawMemberFolder(user, project, folderUserId) {
  if (!folderUserId) return false;
  if (isGlobalAdmin(user) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'management') return true;
  if (user.id !== folderUserId) return false;
  const role = projectMemberRole(project, user.id) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
  return ['gacha', 'director'].includes(role);
}

function canDeleteDrawVideo(user, project, video) {
  if (isGlobalAdmin(user) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'management') return true;
  if (video.uploadedBy === user.id || video.folderUserId === user.id) {
    const role = projectMemberRole(project, user.id) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
    return ['gacha', 'director'].includes(role);
  }
  return false;
}

function isDrawEditor(user, project) {
  return normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'editor' || projectMemberRole(project, user.id) === 'editor';
}

function drawUnreadRecipients(project, extraUserId = '') {
  return [...new Set([
    project.ownerUserId,
    ...((project.members || []).map((member) => member.userId)),
    extraUserId
  ].filter(Boolean))];
}

function invitationView(invitation, project, usersById) {
  return {
    id: invitation.id,
    projectId: invitation.projectId,
    projectTitle: project?.title || '项目已不存在',
    projectLogline: project?.logline || '',
    role: invitation.role,
    roleLabel: projectRoleLabel(invitation.role),
    status: invitation.status,
    createdAt: invitation.createdAt,
    respondedAt: invitation.respondedAt,
    inviter: usersById.get(invitation.fromUserId) || null,
    invitee: usersById.get(invitation.toUserId) || null
  };
}

function normalizeWorkflowType(value) {
  return value === 'live-ai' ? 'live-ai' : 'standard';
}

function normalizeLiveAiMedia(value) {
  if (!value || typeof value !== 'object' || typeof value.relativePath !== 'string' || !value.relativePath) return null;
  return {
    id: normalizeString(value.id, ''),
    originalName: normalizeString(value.originalName, '素材文件'),
    fileName: normalizeString(value.fileName, path.basename(value.relativePath)),
    relativePath: value.relativePath,
    mimeType: normalizeString(value.mimeType, 'application/octet-stream'),
    size: Math.max(0, Number(value.size) || 0),
    uploadedBy: normalizeString(value.uploadedBy, ''),
    uploadedByName: normalizeString(value.uploadedByName, '').slice(0, 120),
    createdAt: normalizeString(value.createdAt, new Date().toISOString())
  };
}

function normalizeLiveAiRevision(value) {
  const media = normalizeLiveAiMedia(value);
  if (!media) return null;
  return {
    ...media,
    version: Math.max(1, Number(value.version) || 1),
    feedback: normalizeString(value.feedback, ''),
    instructions: normalizeString(value.instructions, ''),
    annotations: normalizeLiveAiSourceAnnotations(value.annotations),
    confirmedAt: normalizeString(value.confirmedAt, '')
  };
}

function normalizeLiveAiSourceAnnotations(value) {
  return (Array.isArray(value) ? value : []).filter((item) => item && typeof item.id === 'string').map((item) => {
    const frameRate = Math.max(1, Math.min(120, Number(item.frameRate) || 25));
    const timecodeSeconds = Math.max(0, Number(item.timecodeSeconds) || 0);
    return {
      id: item.id,
      timecodeSeconds: Math.round(timecodeSeconds * 1000) / 1000,
      frame: Math.max(0, Math.floor(Number(item.frame) || timecodeSeconds * frameRate)),
      frameRate,
      x: item.x === null || item.x === undefined ? null : Math.max(0, Math.min(1, Number(item.x) || 0)),
      y: item.y === null || item.y === undefined ? null : Math.max(0, Math.min(1, Number(item.y) || 0)),
      content: normalizeString(item.content, '').slice(0, 4000),
      authorUserId: normalizeString(item.authorUserId, ''),
      authorName: normalizeString(item.authorName, '成员').slice(0, 120),
      createdAt: item.createdAt || new Date().toISOString()
    };
  }).filter((item) => item.content.trim()).sort((a, b) => a.timecodeSeconds - b.timecodeSeconds);
}

function normalizeLiveAiSegment(value) {
  if (!value || typeof value.id !== 'string') return null;
  const legacyStoryboard = normalizeLiveAiMedia(value.storyboard);
  const storyboards = (Array.isArray(value.storyboards) ? value.storyboards : []).map(normalizeLiveAiMedia).filter(Boolean);
  if (legacyStoryboard && !storyboards.some((item) => item.id === legacyStoryboard.id || item.relativePath === legacyStoryboard.relativePath)) {
    storyboards.unshift(legacyStoryboard);
  }
  return {
    id: value.id,
    number: Math.max(1, Number(value.number) || 1),
    title: normalizeString(value.title, ''),
    instructions: normalizeString(value.instructions, ''),
    sourceVideo: normalizeLiveAiMedia(value.sourceVideo),
    revisions: (Array.isArray(value.revisions) ? value.revisions : []).map(normalizeLiveAiRevision).filter(Boolean).sort((a, b) => a.version - b.version),
    confirmedRevisionId: normalizeString(value.confirmedRevisionId, ''),
    noMoreChanges: value.noMoreChanges === true,
    storyboard: storyboards[storyboards.length - 1] || null,
    storyboards,
    sourceAnnotations: normalizeLiveAiSourceAnnotations(value.sourceAnnotations),
    createdAt: normalizeString(value.createdAt, new Date().toISOString()),
    updatedAt: normalizeString(value.updatedAt, new Date().toISOString())
  };
}

function normalizeLiveAiEpisode(value) {
  if (!value || typeof value.id !== 'string') return null;
  return {
    id: value.id,
    number: Math.max(1, Number(value.number) || 1),
    title: normalizeString(value.title, ''),
    notes: normalizeString(value.notes, ''),
    segments: (Array.isArray(value.segments) ? value.segments : []).map(normalizeLiveAiSegment).filter(Boolean).sort((a, b) => a.number - b.number),
    createdAt: normalizeString(value.createdAt, new Date().toISOString()),
    updatedAt: normalizeString(value.updatedAt, new Date().toISOString())
  };
}

function normalizeLiveAiOutputs(value) {
  return (Array.isArray(value) ? value : []).filter((item) => item && typeof item.id === 'string' && typeof item.relativePath === 'string').map((item) => ({
    id: item.id,
    episodeId: normalizeString(item.episodeId, ''),
    episodeNumber: Math.max(1, Number(item.episodeNumber) || 1),
    segmentId: normalizeString(item.segmentId, ''),
    segmentNumber: Math.max(1, Number(item.segmentNumber) || 1),
    revisionId: normalizeString(item.revisionId, ''),
    revisionVersion: Math.max(1, Number(item.revisionVersion) || 1),
    fileName: normalizeString(item.fileName, path.basename(item.relativePath)),
    relativePath: item.relativePath,
    mimeType: normalizeString(item.mimeType, 'video/mp4'),
    size: Math.max(0, Number(item.size) || 0),
    instructions: normalizeString(item.instructions, ''),
    confirmedAt: normalizeString(item.confirmedAt, new Date().toISOString()),
    previousVersions: (Array.isArray(item.previousVersions) ? item.previousVersions : []).map((old) => ({
      fileName: normalizeString(old.fileName, ''),
      relativePath: normalizeString(old.relativePath, ''),
      revisionId: normalizeString(old.revisionId, ''),
      revisionVersion: Math.max(1, Number(old.revisionVersion) || 1),
      confirmedAt: normalizeString(old.confirmedAt, '')
    })).filter((old) => old.fileName && old.relativePath)
  }));
}

function liveAiFeedbackDefaultColumns() {
  return [
    { id: 'col-1', label: '序号', kind: 'text', width: 90, color: 'blue' },
    { id: 'col-2', label: '集数', kind: 'text', width: 120, color: 'blue' },
    { id: 'col-3', label: '镜头号', kind: 'text', width: 150, color: 'blue' },
    { id: 'col-4', label: '时间码', kind: 'timecode', width: 150, color: 'blue' },
    { id: 'col-5', label: '截图', kind: 'text', width: 150, color: 'blue' },
    { id: 'col-6', label: '帧数', kind: 'text', width: 90, color: 'blue' },
    { id: 'col-7', label: '时长', kind: 'text', width: 100, color: 'red' },
    { id: 'col-8', label: '特效描述', kind: 'text', width: 260, color: 'blue' },
    { id: 'col-9', label: '备注', kind: 'text', width: 180, color: 'blue' },
    { id: 'col-10', label: '制作方', kind: 'text', width: 140, color: 'blue' },
    { id: 'col-11', label: '提交版本', kind: 'text', width: 170, color: 'blue' },
    { id: 'col-12', label: 'AI制作修改意见', kind: 'text', width: 520, color: 'yellow' }
  ];
}

function renumberFeedbackRows(table) {
  const sequenceColumn = table.columns.find((col) => col.label === '序号');
  if (!sequenceColumn) return;
  table.rows.forEach((row, index) => { row.cells[sequenceColumn.id] = String(index + 1); });
}

function normalizeLiveAiFeedbackTable(value, index = 0) {
  if (!value || typeof value !== 'object') return null;
  const columns = (Array.isArray(value.columns) ? value.columns : []).filter((col) => col && typeof col.id === 'string').map((col) => ({
    id: col.id,
    label: normalizeString(col.label, '未命名列').slice(0, 80),
    kind: col.kind === 'timecode' ? 'timecode' : 'text',
    width: Math.max(70, Math.min(900, Number(col.width) || 150)),
    color: ['blue', 'red', 'yellow'].includes(col.color) ? col.color : 'blue'
  }));
  if (!columns.length) return null;
  const columnIds = new Set(columns.map((col) => col.id));
  const rows = (Array.isArray(value.rows) ? value.rows : []).filter((row) => row && typeof row.id === 'string').map((row) => ({
    id: row.id,
    cells: Object.fromEntries(columns.map((col) => [col.id, normalizeString(row.cells?.[col.id], '')]))
  }));
  return {
    id: normalizeString(value.id, `feedback-table-${index + 1}`),
    name: normalizeString(value.name, `反馈表${index + 1}`).slice(0, 80),
    columns,
    rows,
    createdAt: normalizeString(value.createdAt, new Date().toISOString()),
    updatedAt: normalizeString(value.updatedAt, new Date().toISOString())
  };
}

function createBlankLiveAiFeedbackTable(name = '修改意见反馈') {
  const now = new Date().toISOString();
  const columns = liveAiFeedbackDefaultColumns();
  const rows = Array.from({ length: 8 }, (_, index) => ({
    id: `feedback-row-${Date.now()}-${index + 1}-${crypto.randomBytes(3).toString('hex')}`,
    cells: Object.fromEntries(columns.map((col) => [col.id, col.label === '序号' ? String(index + 1) : '']))
  }));
  return { id: `feedback-table-${crypto.randomBytes(5).toString('hex')}`, name, columns, rows, createdAt: now, updatedAt: now };
}

function seededLiveAiFeedback(projectContext = {}) {
  const projectId = String(projectContext.id || '');
  const title = String(projectContext.title || '');
  if (projectId !== 'project-8e9d100e' && !title.includes('大厨小婿')) return null;
  const now = new Date().toISOString();
  return LIVE_AI_FEEDBACK_SEED.tables.map((table, index) => ({
    ...table,
    id: `feedback-table-seed-${index + 1}`,
    createdAt: now,
    updatedAt: now,
    rows: table.rows.map((row) => ({ id: row.id, cells: { ...row.cells } }))
  }));
}

function normalizeFeedbackTimecode(value) {
  const text = String(value || '').trim().replaceAll('：', ':');
  const parts = text.split(':').map((part) => Number(part) || 0);
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  if (parts.length >= 3) [hours, minutes, seconds] = parts;
  else if (parts.length === 2) [minutes, seconds] = parts;
  else if (parts.length === 1) [seconds] = parts;
  hours = Math.max(0, Math.min(99, Math.floor(hours)));
  minutes = Math.max(0, Math.min(59, Math.floor(minutes)));
  seconds = Math.max(0, Math.min(59, Math.floor(seconds)));
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function normalizeLiveAiFeedback(value, projectContext = {}) {
  const now = new Date().toISOString();
  const tables = (Array.isArray(value?.tables) ? value.tables : []).map(normalizeLiveAiFeedbackTable).filter(Boolean);
  if (tables.length) return { tables, createdAt: normalizeString(value?.createdAt, now), updatedAt: normalizeString(value?.updatedAt, now) };
  const seeded = seededLiveAiFeedback(projectContext);
  return {
    tables: seeded || [createBlankLiveAiFeedbackTable()],
    createdAt: normalizeString(value?.createdAt, now),
    updatedAt: normalizeString(value?.updatedAt, now)
  };
}

function normalizeLiveAiState(value, projectContext = {}) {
  const raw = value && typeof value === 'object' ? value : {};
  return {
    episodes: (Array.isArray(raw.episodes) ? raw.episodes : []).map(normalizeLiveAiEpisode).filter(Boolean).sort((a, b) => a.number - b.number),
    outputs: normalizeLiveAiOutputs(raw.outputs),
    feedback: normalizeLiveAiFeedback(raw.feedback, projectContext),
    createdAt: normalizeString(raw.createdAt, new Date().toISOString()),
    updatedAt: normalizeString(raw.updatedAt, new Date().toISOString())
  };
}

function createEmptyLiveAiState(projectContext = {}) {
  const now = new Date().toISOString();
  return { episodes: [], outputs: [], feedback: normalizeLiveAiFeedback(null, projectContext), createdAt: now, updatedAt: now };
}

function normalizeStore(raw) {
  const now = new Date().toISOString();
  if (Array.isArray(raw?.projects)) {
    return {
      version: 9,
      workspace: {
        title: raw.workspace?.title || '影视专业制作管理',
        subtitle: raw.workspace?.subtitle || '一个项目，一套剧集、人物与视觉资产。',
        description: raw.workspace?.description || '管理多个短剧项目的本地创作中枢。',
        promptLibrary: Array.isArray(raw.workspace?.promptLibrary)
          ? raw.workspace.promptLibrary
          : createDefaultPromptLibrary(now),
        skillLibrary: Array.isArray(raw.workspace?.skillLibrary)
          ? raw.workspace.skillLibrary
          : createDefaultSkillLibrary(now),
        colorLibrary: Array.isArray(raw.workspace?.colorLibrary)
          ? raw.workspace.colorLibrary
          : createDefaultColorLibrary(now),
        createdAt: raw.workspace?.createdAt || raw.createdAt || now,
        updatedAt: raw.workspace?.updatedAt || raw.updatedAt || now
      },
      projects: raw.projects.map((project) => ({
        ...project,
        group: normalizeProjectGroup(project.group, 'production'),
        workflowType: normalizeWorkflowType(project.workflowType),
        liveAi: normalizeLiveAiState(project.liveAi, project),
        episodes: Array.isArray(project.episodes) ? project.episodes : [],
        characters: Array.isArray(project.characters) ? project.characters : [],
        assets: Array.isArray(project.assets) ? project.assets : [],
        promptProfile: {
          ...createEmptyProjectPromptProfile(now),
          ...(project.promptProfile || {})
        },
        drawVideos: normalizeDrawVideos(project.drawVideos),
        drawFolders: normalizeDrawFolders(project.drawFolders),
        drawDownloadHistory: normalizeDrawDownloadHistory(project.drawDownloadHistory),
        drawMemberFolders: normalizeDrawMemberFolders(project.drawMemberFolders),
        finalVideos: normalizeFinalVideos(project.finalVideos),
        finalReviewComments: normalizeFinalReviewComments(project.finalReviewComments),
        finalFolders: normalizeDrawFolders(project.finalFolders),
        finalVersionCounters: normalizeFinalVersionCounters(project.finalVersionCounters),
        drawFolderStates: normalizeFolderUploadStates(project.drawFolderStates),
        finalFolderStates: normalizeFolderUploadStates(project.finalFolderStates),
        finalCustomTypes: normalizeFinalCustomTypes(project.finalCustomTypes),
        finalSupplementAssets: normalizeFinalSupplementAssets(project.finalSupplementAssets),
        sectionNotes: normalizeSectionNotes(project.sectionNotes),
        schedule: normalizeSchedule(project.schedule, now),
        phoneProfile: project.phoneProfile && typeof project.phoneProfile === 'object' ? project.phoneProfile : {},
        ownerUserId: typeof project.ownerUserId === 'string' ? project.ownerUserId : '',
        members: normalizeProjectMembers(project.members)
      })),
      invitations: normalizeInvitations(raw.invitations),
      notifications: normalizeNotifications(raw.notifications),
      createdAt: raw.createdAt || now,
      updatedAt: raw.updatedAt || now
    };
  }

  if (raw?.project) {
    const project = raw.project;
    return {
      version: 9,
      workspace: {
        title: '影视专业制作管理',
        subtitle: '一个项目，一套剧集、人物与视觉资产。',
        description: '管理多个短剧项目的本地创作中枢。',
        promptLibrary: createDefaultPromptLibrary(now),
        skillLibrary: createDefaultSkillLibrary(now),
        colorLibrary: createDefaultColorLibrary(now),
        createdAt: raw.createdAt || now,
        updatedAt: now
      },
      projects: [
        {
          id: project.id || 'project-infinite-canvas',
          title: project.title || '未命名项目',
          englishTitle: project.englishTitle || '',
          subtitle: project.subtitle || '',
          status: project.status || '开发中',
          progressTag: normalizeProjectProgressTag(project.progressTag, '剧本编写中'),
          genre: project.genre || '',
          format: project.format || '',
          targetDuration: project.targetDuration || '',
          logline: project.logline || '',
          synopsis: project.synopsis || '',
          theme: project.theme || '',
          visualStyle: project.visualStyle || '',
          rules: Array.isArray(project.rules) ? project.rules : [],
          worldNotes: project.worldNotes || '',
          sectionNotes: normalizeSectionNotes(project.sectionNotes),
          coverImageUrl: project.coverImageUrl || '',
          workflowType: normalizeWorkflowType(project.workflowType),
          liveAi: normalizeLiveAiState(project.liveAi, project),
          episodes: Array.isArray(raw.episodes) ? raw.episodes : [],
          characters: Array.isArray(raw.characters) ? raw.characters : [],
          assets: Array.isArray(raw.assets) ? raw.assets : [],
          promptProfile: createEmptyProjectPromptProfile(now),
          drawVideos: [],
          drawFolders: {},
          drawDownloadHistory: {},
          drawMemberFolders: {},
          finalVideos: [],
          finalReviewComments: [],
          finalFolders: {},
          finalVersionCounters: {},
          drawFolderStates: {},
          finalFolderStates: {},
          finalCustomTypes: [],
          finalSupplementAssets: [],
          schedule: createInfiniteCanvasSchedule(now),
          ownerUserId: '',
          members: [],
          createdAt: project.createdAt || now,
          updatedAt: project.updatedAt || now
        }
      ],
      invitations: [],
      notifications: [],
      createdAt: raw.createdAt || now,
      updatedAt: now
    };
  }

  throw new Error('数据文件结构无法识别');
}

async function ensureStore() {
  await fsp.mkdir(UPLOAD_DIR, { recursive: true });
  await fsp.mkdir(EXPORT_JOB_DIR, { recursive: true });
  try {
    const raw = JSON.parse(await fsp.readFile(STORE_FILE, 'utf8'));
    const normalized = normalizeStore(raw);
    if (raw.version !== 9 || !Array.isArray(raw.projects) || !Array.isArray(raw.invitations) || !Array.isArray(raw.notifications) || !Array.isArray(raw.workspace?.promptLibrary) || !Array.isArray(raw.workspace?.skillLibrary) || !Array.isArray(raw.workspace?.colorLibrary) || raw.projects.some((project) => !PROJECT_GROUP_SET.has(project.group) || !Array.isArray(project.finalReviewComments) || !project.drawMemberFolders || typeof project.drawMemberFolders !== 'object')) {
      await writeStore(normalized);
      console.log('已将项目数据升级为多项目 + 提示词库 + 影视 Skill + 影调库 + 项目排期结构。');
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeStore(normalizeStore(createDefaultStore()));
    } else {
      throw error;
    }
  }
}

async function readStore() {
  const raw = await fsp.readFile(STORE_FILE, 'utf8');
  return normalizeStore(JSON.parse(raw));
}

async function writeStore(store) {
  const temp = `${STORE_FILE}.${process.pid}.tmp`;
  const raw = `${JSON.stringify(store, null, 2)}\n`;
  await fsp.writeFile(temp, raw, 'utf8');
  await fsp.rename(temp, STORE_FILE);
}

function mutateStore(mutator) {
  const operation = storeQueue.then(async () => {
    const store = await readStore();
    const result = await mutator(store, new Date().toISOString());
    store.updatedAt = new Date().toISOString();
    await writeStore(store);
    return result;
  });
  storeQueue = operation.catch(() => undefined);
  return operation;
}

function json(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(payload),
    ...extraHeaders
  });
  res.end(payload);
}

function apiError(res, status, message) {
  json(res, status, { ok: false, error: message });
}

function readRawBody(req, limit) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limit) {
        reject(Object.assign(new Error('上传文件过大'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function receiveFinalFilmUpload(req, limit = MAX_FINAL_VIDEO_BYTES, label = '成片视频') {
  const limitLabel = limit >= 1024 ** 3 ? `${Math.round(limit / 1024 ** 3)} GB` : `${Math.round(limit / 1024 ** 2)} MB`;
  const declaredLength = Number(req.headers['content-length'] || 0);
  if (Number.isFinite(declaredLength) && declaredLength > limit) {
    throw Object.assign(new Error(`单个${label}不能超过 ${limitLabel}`), { status: 413 });
  }
  await fsp.mkdir(FINAL_FILM_UPLOAD_TEMP_DIR, { recursive: true });
  const tempPath = path.join(FINAL_FILM_UPLOAD_TEMP_DIR, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.upload`);
  let total = 0;
  const limiter = new Transform({
    transform(chunk, _encoding, callback) {
      total += chunk.length;
      if (total > limit) {
        callback(Object.assign(new Error(`单个${label}不能超过 ${limitLabel}`), { status: 413 }));
        return;
      }
      callback(null, chunk);
    }
  });
  try {
    await pipeline(req, limiter, fs.createWriteStream(tempPath, { flags: 'wx' }));
    if (!total) throw Object.assign(new Error('视频内容为空'), { status: 400 });
    return { tempPath, size: total };
  } catch (error) {
    await fsp.rm(tempPath, { force: true }).catch(() => {});
    throw error;
  }
}

async function readJson(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_JSON_BYTES) {
        reject(Object.assign(new Error('请求内容过大'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('JSON 格式无效'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function pick(source, keys) {
  const out = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) out[key] = source[key];
  }
  return out;
}

function normalizeIds(value) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()))]
    : [];
}

function normalizeTags(value) {
  if (Array.isArray(value)) return normalizeIds(value);
  if (typeof value === 'string') {
    return [...new Set(value.split(/[,，\n]/).map((item) => item.trim()).filter(Boolean))];
  }
  return [];
}

function normalizeString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function normalizeLines(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split('\n').map((item) => item.trim()).filter(Boolean);
  return [];
}

function normalizeSectionNotes(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, note]) => typeof key === 'string' && typeof note === 'string')
      .map(([key, note]) => [key, note.slice(0, 12000)])
  );
}

function normalizeDrawVideos(value) {
  return (Array.isArray(value) ? value : []).filter((item) => item && typeof item.id === 'string' && typeof item.relativePath === 'string').map((item) => ({
    id: item.id,
    episodeId: normalizeString(item.episodeId, ''),
    episodeNumber: Math.max(0, Number(item.episodeNumber) || 0),
    originalName: normalizeString(item.originalName, '视频'),
    storedName: normalizeString(item.storedName, path.basename(item.relativePath || 'video.mp4')),
    relativePath: item.relativePath,
    storage: item.storage === 'external' ? 'external' : 'local',
    mimeType: normalizeString(item.mimeType, 'video/mp4'),
    size: Math.max(0, Number(item.size) || 0),
    uploadedBy: normalizeString(item.uploadedBy, ''),
    folderUserId: normalizeString(item.folderUserId, ''),
    folderUserName: normalizeString(item.folderUserName, ''),
    folderRole: ['gacha', 'director'].includes(item.folderRole) ? item.folderRole : '',
    unreadFor: normalizeIds(item.unreadFor),
    createdAt: item.createdAt || new Date().toISOString()
  }));
}

function normalizeFinalReviewReplies(value) {
  return (Array.isArray(value) ? value : [])
    .filter((item) => item && typeof item.id === 'string')
    .map((item) => ({
      id: item.id,
      authorUserId: normalizeString(item.authorUserId, ''),
      authorName: normalizeString(item.authorName, '成员').slice(0, 120),
      content: normalizeString(item.content, '').slice(0, 4000),
      createdAt: item.createdAt || new Date().toISOString()
    }))
    .filter((item) => item.content.trim())
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

function normalizeFinalReviewComments(value) {
  return (Array.isArray(value) ? value : [])
    .filter((item) => item && typeof item.id === 'string' && typeof item.videoId === 'string')
    .map((item) => {
      const frameRate = Math.max(1, Math.min(120, Number(item.frameRate) || 25));
      const timecodeSeconds = Math.max(0, Number(item.timecodeSeconds) || 0);
      return {
        id: item.id,
        videoId: item.videoId,
        episodeId: normalizeString(item.episodeId, ''),
        finalType: normalizeString(item.finalType, 'complete') || 'complete',
        timecodeSeconds: Math.round(timecodeSeconds * 1000) / 1000,
        frame: Math.max(0, Math.floor(Number(item.frame) || timecodeSeconds * frameRate)),
        frameRate,
        x: item.x === null || item.x === undefined ? null : Math.max(0, Math.min(1, Number(item.x) || 0)),
        y: item.y === null || item.y === undefined ? null : Math.max(0, Math.min(1, Number(item.y) || 0)),
        content: normalizeString(item.content, '').slice(0, 4000),
        priority: ['normal', 'high', 'urgent'].includes(item.priority) ? item.priority : 'normal',
        assigneeRole: ['all', 'gacha', 'editor'].includes(item.assigneeRole) ? item.assigneeRole : 'all',
        notifyUserId: normalizeString(item.notifyUserId, ''),
        notifyUserName: normalizeString(item.notifyUserName, '').slice(0, 120),
        status: item.status === 'resolved' ? 'resolved' : 'open',
        authorUserId: normalizeString(item.authorUserId, ''),
        authorName: normalizeString(item.authorName, '成员').slice(0, 120),
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: item.updatedAt || item.createdAt || new Date().toISOString(),
        resolvedAt: normalizeString(item.resolvedAt, ''),
        resolvedBy: normalizeString(item.resolvedBy, ''),
        replies: normalizeFinalReviewReplies(item.replies)
      };
    })
    .filter((item) => item.content.trim())
    .sort((a, b) => a.timecodeSeconds - b.timecodeSeconds || String(a.createdAt).localeCompare(String(b.createdAt)));
}

function normalizeFinalVideos(value) {
  return (Array.isArray(value) ? value : []).filter((item) => item && typeof item.id === 'string' && typeof item.relativePath === 'string').map((item) => ({
    id: item.id,
    episodeId: normalizeString(item.episodeId, ''),
    episodeNumber: Math.max(0, Number(item.episodeNumber) || 0),
    type: normalizeString(item.type, 'complete') || 'complete',
    typeLabel: normalizeString(item.typeLabel, ''),
    version: Math.max(1, Number(item.version) || 1),
    originalName: normalizeString(item.originalName, '成片视频'),
    fileName: normalizeString(item.fileName, path.basename(item.relativePath || 'final-film.mp4')),
    relativePath: item.relativePath,
    masterRelativePath: normalizeString(item.masterRelativePath, ''),
    storage: item.storage === 'external' ? 'external' : 'local',
    mimeType: normalizeString(item.mimeType, 'video/mp4'),
    size: Math.max(0, Number(item.size) || 0),
    uploadedBy: normalizeString(item.uploadedBy, ''),
    feedback: normalizeString(item.feedback, '').slice(0, 12000),
    feedbackUpdatedAt: normalizeString(item.feedbackUpdatedAt, ''),
    feedbackUpdatedBy: normalizeString(item.feedbackUpdatedBy, ''),
    frameRate: Math.max(1, Math.min(120, Number(item.frameRate) || 25)),
    duration: Math.max(0, Number(item.duration) || 0),
    createdAt: item.createdAt || new Date().toISOString()
  }));
}

function normalizeFinalVersionCounters(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value)
    .filter(([episodeId]) => typeof episodeId === 'string' && episodeId)
    .map(([episodeId, version]) => [episodeId, Math.max(0, Number(version) || 0)]));
}

function normalizeFinalCustomTypes(value) {
  return (Array.isArray(value) ? value : []).filter((item) => item && typeof item.id === 'string' && typeof item.label === 'string').map((item) => ({
    id: item.id,
    label: item.label,
    fileNameSuffix: normalizeString(item.fileNameSuffix, item.label),
    folderSuffix: normalizeString(item.folderSuffix, `${item.label}成片`),
    masterFolderName: normalizeString(item.masterFolderName, `${item.label}总文件夹`),
    createdAt: item.createdAt || new Date().toISOString()
  }));
}

function normalizeFinalSupplementAssets(value) {
  return (Array.isArray(value) ? value : []).filter((item) => item && typeof item.id === 'string' && typeof item.relativePath === 'string').map((item) => ({
    id: item.id,
    category: item.category === 'psd' ? 'psd' : 'image',
    originalName: normalizeString(item.originalName, '素材文件'),
    fileName: normalizeString(item.fileName, path.basename(item.relativePath)),
    relativePath: item.relativePath,
    storage: item.storage === 'external' ? 'external' : 'local',
    mimeType: normalizeString(item.mimeType, 'application/octet-stream'),
    size: Math.max(0, Number(item.size) || 0),
    uploadedBy: normalizeString(item.uploadedBy, ''),
    createdAt: item.createdAt || new Date().toISOString()
  }));
}

function normalizeDrawFolders(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([, folder]) => folder && typeof folder === 'object').map(([episodeId, folder]) => [episodeId, {
    deleted: folder.deleted === true,
    deletedAt: normalizeString(folder.deletedAt, ''),
    deletedBy: normalizeString(folder.deletedBy, '')
  }]));
}

function normalizeDrawMemberFolders(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([episodeId]) => typeof episodeId === 'string' && episodeId).map(([episodeId, folders]) => {
    const seen = new Set();
    const normalized = (Array.isArray(folders) ? folders : [])
      .filter((folder) => folder && typeof folder.userId === 'string' && folder.userId)
      .map((folder) => ({
        id: normalizeString(folder.id, `draw-member-${folder.userId}`),
        userId: folder.userId,
        name: normalizeString(folder.name, '成员').slice(0, 120),
        role: ['gacha', 'director'].includes(folder.role) ? folder.role : 'gacha',
        folderName: normalizeString(folder.folderName, '成员文件夹').slice(0, 160),
        createdAt: folder.createdAt || new Date().toISOString()
      }))
      .filter((folder) => {
        if (seen.has(folder.userId)) return false;
        seen.add(folder.userId);
        return true;
      });
    return [episodeId, normalized];
  }));
}

function normalizeFolderUploadStates(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value)
    .filter(([episodeId, state]) => typeof episodeId === 'string' && state && typeof state === 'object')
    .map(([episodeId, state]) => [episodeId, {
      status: state.status === 'updated' ? 'updated' : state.status === 'complete' ? 'complete' : '',
      completedAt: normalizeString(state.completedAt, ''),
      completedBy: normalizeString(state.completedBy, ''),
      reviewedAt: normalizeString(state.reviewedAt, ''),
      reviewedBy: normalizeString(state.reviewedBy, '')
    }]));
}

function normalizeDrawDownloadHistory(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value)
    .filter(([userId, history]) => typeof userId === 'string' && history && typeof history === 'object' && !Array.isArray(history))
    .map(([userId, history]) => [userId, Object.fromEntries(Object.entries(history)
      .filter(([episodeId, record]) => typeof episodeId === 'string' && record && typeof record === 'object' && !Array.isArray(record))
      .map(([episodeId, record]) => [episodeId, {
        videoIds: normalizeIds(record.videoIds),
        downloadedAt: normalizeString(record.downloadedAt, ''),
        episodeNumber: Math.max(0, Number(record.episodeNumber) || 0),
        latestVideoCreatedAt: normalizeString(record.latestVideoCreatedAt, '')
      }]))]));
}

function recordDrawDownloadHistory(project, userId, episodes, videos, now) {
  if (!userId || !Array.isArray(episodes) || !episodes.length) return;
  project.drawDownloadHistory = normalizeDrawDownloadHistory(project.drawDownloadHistory);
  if (!project.drawDownloadHistory[userId]) project.drawDownloadHistory[userId] = {};
  const userHistory = project.drawDownloadHistory[userId];
  for (const episode of episodes) {
    const episodeVideos = (Array.isArray(videos) ? videos : []).filter((video) => video.episodeId === episode.id);
    if (!episodeVideos.length) continue;
    const existing = userHistory[episode.id] || {};
    const latestVideoCreatedAt = episodeVideos.reduce((latest, video) => String(video.createdAt || '') > latest ? String(video.createdAt || '') : latest, '');
    userHistory[episode.id] = {
      videoIds: normalizeIds([...(existing.videoIds || []), ...episodeVideos.map((video) => video.id)]),
      downloadedAt: now,
      episodeNumber: Number(episode.number) || 0,
      latestVideoCreatedAt: latestVideoCreatedAt || existing.latestVideoCreatedAt || ''
    };
  }
}

function safeJoin(root, unsafePath) {
  const resolved = path.resolve(root, `.${path.posix.normalize(`/${unsafePath}`)}`);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) return null;
  return resolved;
}

async function serveFile(res, filePath) {
  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) return false;
    const ext = path.extname(filePath).toLowerCase();
    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': ['.html', '.js', '.css'].includes(ext) ? 'no-cache' : 'public, max-age=300'
    };
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
    return true;
  } catch {
    return false;
  }
}

function newId(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function cleanProject(input, existing = {}) {
  const data = pick(input, [
    'title',
    'englishTitle',
    'subtitle',
    'status',
    'progressTag',
    'group',
    'genre',
    'format',
    'targetDuration',
    'logline',
    'synopsis',
    'theme',
    'visualStyle',
    'rules',
    'worldNotes',
    'sectionNotes',
    'coverImageUrl'
  ]);
  return {
    ...existing,
    title: normalizeString(data.title ?? existing.title, '未命名项目'),
    englishTitle: normalizeString(data.englishTitle ?? existing.englishTitle, ''),
    subtitle: normalizeString(data.subtitle ?? existing.subtitle, ''),
    status: normalizeString(data.status ?? existing.status, '开发中'),
    progressTag: normalizeProjectProgressTag(data.progressTag ?? existing.progressTag, '剧本编写中'),
    group: normalizeProjectGroup(data.group ?? existing.group, 'production'),
    genre: normalizeString(data.genre ?? existing.genre, ''),
    format: normalizeString(data.format ?? existing.format, ''),
    targetDuration: normalizeString(data.targetDuration ?? existing.targetDuration, ''),
    logline: normalizeString(data.logline ?? existing.logline, ''),
    synopsis: normalizeString(data.synopsis ?? existing.synopsis, ''),
    theme: normalizeString(data.theme ?? existing.theme, ''),
    visualStyle: normalizeString(data.visualStyle ?? existing.visualStyle, ''),
    rules: normalizeLines(data.rules ?? existing.rules),
    worldNotes: normalizeString(data.worldNotes ?? existing.worldNotes, ''),
    sectionNotes: normalizeSectionNotes(data.sectionNotes ?? existing.sectionNotes),
    coverImageUrl: normalizeString(data.coverImageUrl ?? existing.coverImageUrl, '')
  };
}

function cleanPhoneProfile(input = {}, existing = {}) {
  const merged = { ...existing, ...(input && typeof input === 'object' ? input : {}) };
  return {
    ...merged,
    lockWallpaperUrl: normalizeString(merged.lockWallpaperUrl, ''),
    homeWallpaperUrl: normalizeString(merged.homeWallpaperUrl, ''),
    chatWallpaperUrl: normalizeString(merged.chatWallpaperUrl, ''),
    homeDateText: normalizeString(merged.homeDateText, ''),
    homeCountdownLabel: normalizeString(merged.homeCountdownLabel, ''),
    homeCountdownDays: Math.max(0, Number(merged.homeCountdownDays) || 0),
    homeCountdownUnit: normalizeString(merged.homeCountdownUnit, '天'),
    homeApps: Array.isArray(merged.homeApps) ? merged.homeApps : [],
    wechatContacts: Array.isArray(merged.wechatContacts) ? merged.wechatContacts : [],
    groupMembers: Array.isArray(merged.groupMembers) ? merged.groupMembers : [],
    avatars: merged.avatars && typeof merged.avatars === 'object' ? merged.avatars : {}
  };
}

function cleanPromptProfile(input = {}, existing = {}) {
  const data = pick(input, [
    'masterPrompt',
    'characterPrompt',
    'scenePrompt',
    'cameraPrompt',
    'negativePrompt',
    'technicalNotes'
  ]);
  return {
    ...existing,
    masterPrompt: normalizeString(data.masterPrompt ?? existing.masterPrompt, ''),
    characterPrompt: normalizeString(data.characterPrompt ?? existing.characterPrompt, ''),
    scenePrompt: normalizeString(data.scenePrompt ?? existing.scenePrompt, ''),
    cameraPrompt: normalizeString(data.cameraPrompt ?? existing.cameraPrompt, ''),
    negativePrompt: normalizeString(data.negativePrompt ?? existing.negativePrompt, COMMON_NEGATIVE),
    technicalNotes: normalizeString(data.technicalNotes ?? existing.technicalNotes, '')
  };
}

function cleanPromptTemplate(input = {}, existing = {}) {
  return {
    ...existing,
    category: normalizeString(input.category ?? existing.category, '未分类'),
    name: normalizeString(input.name ?? existing.name, '未命名提示词'),
    summary: normalizeString(input.summary ?? existing.summary, ''),
    prompt: normalizeString(input.prompt ?? existing.prompt, ''),
    negative: normalizeString(input.negative ?? existing.negative, COMMON_NEGATIVE),
    tips: normalizeString(input.tips ?? existing.tips, ''),
    tags: normalizeTags(input.tags ?? existing.tags),
    source: normalizeString(input.source ?? existing.source, '手动整理')
  };
}

function cleanSkill(input = {}, existing = {}) {
  return {
    ...existing,
    title: normalizeString(input.title ?? existing.title, '未命名 Skill'),
    category: normalizeString(input.category ?? existing.category, '影视技巧'),
    summary: normalizeString(input.summary ?? existing.summary, ''),
    content: normalizeString(input.content ?? existing.content, ''),
    tags: normalizeTags(input.tags ?? existing.tags),
    source: normalizeString(input.source ?? existing.source, '本地整理'),
    version: normalizeString(input.version ?? existing.version, '1.0'),
    fileName: normalizeString(input.fileName ?? existing.fileName, ''),
    sortOrder: Number(input.sortOrder ?? existing.sortOrder ?? 999)
  };
}

function cleanColorCard(input = {}, existing = {}) {
  const palette = Array.isArray(input.palette)
    ? input.palette
    : typeof input.palette === 'string'
      ? input.palette.split(/[,，\n]/).map((item) => item.trim()).filter(Boolean)
      : existing.palette || [];
  return {
    ...existing,
    filmTitle: normalizeString(input.filmTitle ?? existing.filmTitle, '未命名影调参考'),
    originalTitle: normalizeString(input.originalTitle ?? existing.originalTitle, ''),
    year: normalizeString(input.year ?? existing.year, ''),
    director: normalizeString(input.director ?? existing.director, ''),
    cinematographer: normalizeString(input.cinematographer ?? existing.cinematographer, ''),
    category: normalizeString(input.category ?? existing.category, '自定义影调'),
    temperature: normalizeString(input.temperature ?? existing.temperature, '混合'),
    contrast: normalizeString(input.contrast ?? existing.contrast, '中'),
    palette: palette.slice(0, 8),
    tone: normalizeString(input.tone ?? existing.tone, ''),
    lighting: normalizeString(input.lighting ?? existing.lighting, ''),
    materials: normalizeString(input.materials ?? existing.materials, ''),
    camera: normalizeString(input.camera ?? existing.camera, ''),
    prompt: normalizeString(input.prompt ?? existing.prompt, ''),
    negative: normalizeString(input.negative ?? existing.negative, COLOR_NEGATIVE),
    referenceUrl: normalizeString(input.referenceUrl ?? existing.referenceUrl, ''),
    source: normalizeString(input.source ?? existing.source, '本地整理'),
    tags: normalizeTags(input.tags ?? existing.tags),
    sortOrder: Number(input.sortOrder ?? existing.sortOrder ?? 999)
  };
}

function cleanEpisode(input, existing = {}) {
  const data = pick(input, [
    'number',
    'title',
    'status',
    'duration',
    'logline',
    'script',
    'videoPrompts',
    'notes',
    'keyBeats',
    'nextActions',
    'characterIds',
    'assetIds',
    'coverImageUrl',
    'progress',
    'publishCopy',
    'shotList',
    'createdByUserId',
    'updatedByUserId'
  ]);
  return {
    ...existing,
    ...data,
    number: Number(data.number ?? existing.number ?? 1),
    title: normalizeString(data.title ?? existing.title, '未命名剧集'),
    status: normalizeString(data.status ?? existing.status, '构思中'),
    duration: normalizeString(data.duration ?? existing.duration, ''),
    logline: normalizeString(data.logline ?? existing.logline, ''),
    script: normalizeString(data.script ?? existing.script, ''),
    videoPrompts: normalizeString(data.videoPrompts ?? existing.videoPrompts, ''),
    notes: normalizeString(data.notes ?? existing.notes, ''),
    keyBeats: normalizeLines(data.keyBeats ?? existing.keyBeats),
    nextActions: normalizeLines(data.nextActions ?? existing.nextActions),
    characterIds: normalizeIds(data.characterIds ?? existing.characterIds),
    assetIds: normalizeIds(data.assetIds ?? existing.assetIds),
    coverImageUrl: normalizeString(data.coverImageUrl ?? existing.coverImageUrl, ''),
    publishCopy: normalizeString(data.publishCopy ?? existing.publishCopy, ''),
    progress: Math.max(0, Math.min(100, Number(data.progress ?? existing.progress ?? 0))),
    shotList: Array.isArray(data.shotList ?? existing.shotList) ? (data.shotList ?? existing.shotList) : [],
    createdByUserId: normalizeString(data.createdByUserId ?? existing.createdByUserId, ''),
    updatedByUserId: normalizeString(data.updatedByUserId ?? existing.updatedByUserId, '')
  };
}

function cleanCharacter(input, existing = {}) {
  const primaryImageUrl = normalizeString(input.primaryImageUrl ?? existing.primaryImageUrl, '');
  const imageUrls = normalizeIds(input.imageUrls ?? existing.imageUrls);
  const orderedImageUrls = primaryImageUrl ? [primaryImageUrl, ...imageUrls.filter((url) => url !== primaryImageUrl)] : imageUrls;
  return {
    ...existing,
    name: normalizeString(input.name ?? existing.name, '未命名人物'),
    role: normalizeString(input.role ?? existing.role, ''),
    age: normalizeString(input.age ?? existing.age, ''),
    species: normalizeString(input.species ?? existing.species, ''),
    color: normalizeString(input.color ?? existing.color, '#e6aa57'),
    description: normalizeString(input.description ?? existing.description, ''),
    visualNotes: normalizeString(input.visualNotes ?? existing.visualNotes, ''),
    primaryImageUrl: primaryImageUrl || orderedImageUrls[0] || '',
    imageUrls: orderedImageUrls,
    episodeIds: normalizeIds(input.episodeIds ?? existing.episodeIds),
    tags: normalizeTags(input.tags ?? existing.tags)
  };
}

function cleanAsset(input, existing = {}) {
  return {
    ...existing,
    name: normalizeString(input.name ?? existing.name, '未命名资产'),
    category: normalizeString(input.category ?? existing.category, '参考'),
    characterId: input.characterId === null ? null : normalizeString(input.characterId ?? existing.characterId, '') || null,
    imageUrl: normalizeString(input.imageUrl ?? existing.imageUrl, ''),
    notes: normalizeString(input.notes ?? existing.notes, ''),
    episodeIds: normalizeIds(input.episodeIds ?? existing.episodeIds),
    tags: normalizeTags(input.tags ?? existing.tags),
    uploadedByUserId: normalizeString(input.uploadedByUserId ?? existing.uploadedByUserId, ''),
    updatedByUserId: normalizeString(input.updatedByUserId ?? existing.updatedByUserId, '')
  };
}

function projectSummary(project, user) {
  const userId = typeof user === 'string' ? user : user?.id;
  const professionalRole = normalizeProfessionalRole(
    typeof user === 'string' ? '' : user?.professionalRole,
    'screenwriter'
  );
  const group = normalizeProjectGroup(project.group, 'production');
  return {
    id: project.id,
    title: project.title,
    englishTitle: project.englishTitle,
    subtitle: project.subtitle,
    status: project.status,
    progressTag: normalizeProjectProgressTag(project.progressTag, '剧本编写中'),
    genre: project.genre,
    format: project.format,
    targetDuration: project.targetDuration,
    logline: project.logline,
    coverImageUrl: project.coverImageUrl,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    group,
    groupLabel: PROJECT_GROUP_LABELS[group],
    workflowType: normalizeWorkflowType(project.workflowType),
    myRole: projectMemberRole(project, userId) || professionalRole,
    isOwner: project.ownerUserId === userId,
    counts: {
      episodes: normalizeWorkflowType(project.workflowType) === 'live-ai'
        ? (project.liveAi?.episodes?.length || 0)
        : project.episodes.length,
      characters: project.characters.length,
      assets: project.assets.length,
      progress: normalizeWorkflowType(project.workflowType) === 'live-ai'
        ? (() => {
            const segments = (project.liveAi?.episodes || []).flatMap((episode) => episode.segments || []);
            return segments.length ? Math.round(segments.filter((segment) => segment.noMoreChanges).length / segments.length * 100) : 0;
          })()
        : project.episodes.length
          ? Math.round(project.episodes.reduce((sum, episode) => sum + Number(episode.progress || 0), 0) / project.episodes.length)
          : 0
    }
  };
}

function analyticsTodayDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function analyticsUserInfo(usersById, userId, fallback = '未记录') {
  const user = usersById.get(userId);
  if (!user) return { userId: userId || '', name: fallback, username: '', professionalRole: '', professionalRoleLabel: '未记录' };
  return {
    userId: user.id,
    name: user.displayName || user.username,
    username: user.username,
    professionalRole: user.professionalRole,
    professionalRoleLabel: user.professionalRoleLabel
  };
}

function canViewProjectAnalytics(user, project) {
  if (isGlobalAdmin(user)) return true;
  const role = normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
  if (role === 'management' || role === 'producer' || role === 'director') return true;
  return ['producer', 'director'].includes(projectMemberRole(project, user.id));
}

function canViewGlobalAnalytics(user) {
  if (isGlobalAdmin(user)) return true;
  return ['producer', 'director', 'management'].includes(normalizeProfessionalRole(user?.professionalRole, 'screenwriter'));
}

function buildProjectAnalytics(project, usersById) {
  const schedule = normalizeSchedule(project.schedule || {}, project.schedule?.updatedAt || new Date().toISOString());
  const today = analyticsTodayDate();
  const credits = schedule.creditEntries || [];
  const editingEntries = schedule.editingEntries || [];
  const personMap = new Map();
  const ensurePerson = (userId, fallback) => {
    const key = userId || `unknown:${fallback}`;
    if (!personMap.has(key)) {
      personMap.set(key, {
        ...analyticsUserInfo(usersById, userId, fallback),
        points: 0,
        todayPoints: 0,
        rmb: 0,
        creditHours: 0,
        editingHours: 0,
        totalHours: 0
      });
    }
    return personMap.get(key);
  };
  for (const entry of credits) {
    const person = ensurePerson(entry.editorUserId, entry.editorName || '未指定');
    const points = Number(entry.points) || 0;
    const hours = Number(entry.hours) || 0;
    person.points += points;
    person.rmb += Number(entry.rmb) || 0;
    person.creditHours += hours;
    person.totalHours += hours;
    if (entry.date === today) person.todayPoints += points;
  }
  for (const entry of editingEntries) {
    const person = ensurePerson(entry.editorUserId, entry.editorName || '未指定');
    const hours = Number(entry.hours) || 0;
    person.editingHours += hours;
    person.totalHours += hours;
  }
  const uploads = [];
  for (const asset of project.assets || []) {
    const info = analyticsUserInfo(usersById, asset.uploadedByUserId || asset.updatedByUserId || project.ownerUserId, '项目创建者');
    uploads.push({ userId: info.userId, uploaderName: info.name, username: info.username, professionalRoleLabel: info.professionalRoleLabel, type: asset.imageUrl ? '图片资产' : '素材索引', itemName: asset.name, category: asset.category, createdAt: asset.createdAt || asset.updatedAt || '' });
  }
  for (const video of normalizeDrawVideos(project.drawVideos)) {
    const info = analyticsUserInfo(usersById, video.uploadedBy, '未记录');
    uploads.push({ userId: info.userId, uploaderName: info.name, username: info.username, professionalRoleLabel: info.professionalRoleLabel, type: '抽卡视频', itemName: video.originalName, category: '视频', createdAt: video.createdAt, storage: video.storage });
  }
  uploads.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const episodeAuthorMap = new Map();
  for (const episode of project.episodes || []) {
    const authorId = episode.createdByUserId || episode.updatedByUserId || project.ownerUserId;
    const key = authorId || 'unknown';
    const current = episodeAuthorMap.get(key) || {
      ...analyticsUserInfo(usersById, authorId, '项目创建者'),
      episodeCount: 0,
      episodes: []
    };
    current.episodeCount += 1;
    current.episodes.push({ id: episode.id, number: episode.number, title: episode.title, createdAt: episode.createdAt || '' });
    episodeAuthorMap.set(key, current);
  }
  const people = [...personMap.values()].sort((a, b) => b.points - a.points || b.totalHours - a.totalHours);
  const writingHours = people.filter((person) => person.professionalRole === 'screenwriter').reduce((sum, person) => sum + person.totalHours, 0);
  const editingHours = editingEntries.reduce((sum, entry) => sum + (Number(entry.hours) || 0), 0);
  const totalPoints = credits.reduce((sum, entry) => sum + (Number(entry.points) || 0), 0);
  const totalHours = people.reduce((sum, person) => sum + person.totalHours, 0);
  const dailyMap = new Map();
  for (const entry of credits) {
    if (!entry.date) continue;
    dailyMap.set(entry.date, (dailyMap.get(entry.date) || 0) + (Number(entry.points) || 0));
  }
  const dailyPoints = [...dailyMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-14).map(([date, points]) => ({ date, points }));
  return {
    project: { id: project.id, title: project.title, group: project.group, status: project.status },
    summary: {
      episodes: project.episodes?.length || 0,
      assets: project.assets?.length || 0,
      videos: normalizeDrawVideos(project.drawVideos).length,
      totalPoints,
      totalHours,
      editingHours,
      writingHours
    },
    people,
    episodeAuthors: [...episodeAuthorMap.values()].sort((a, b) => b.episodeCount - a.episodeCount),
    uploads: uploads.slice(0, 60),
    dailyPoints,
    today
  };
}

function buildGlobalAnalytics(store, usersById) {
  const projectRows = store.projects.map((project) => buildProjectAnalytics(project, usersById));
  const peopleMap = new Map();
  const personProjectRows = [];
  for (const projectAnalytics of projectRows) {
    for (const person of projectAnalytics.people) {
      const key = person.userId || `unknown:${person.name}`;
      if (!peopleMap.has(key)) {
        peopleMap.set(key, {
          userId: person.userId,
          name: person.name,
          username: person.username,
          professionalRole: person.professionalRole,
          professionalRoleLabel: person.professionalRoleLabel,
          points: 0,
          todayPoints: 0,
          rmb: 0,
          totalHours: 0,
          editingHours: 0,
          writingHours: 0,
          projects: []
        });
      }
      const target = peopleMap.get(key);
      target.points += person.points;
      target.todayPoints += person.todayPoints;
      target.rmb += person.rmb;
      target.totalHours += person.totalHours;
      target.editingHours += person.editingHours;
      if (person.professionalRole === 'screenwriter') target.writingHours += person.totalHours;
      target.projects.push({
        projectId: projectAnalytics.project.id,
        projectTitle: projectAnalytics.project.title,
        points: person.points,
        todayPoints: person.todayPoints,
        totalHours: person.totalHours,
        editingHours: person.editingHours
      });
      if (person.points || person.totalHours || person.todayPoints) {
        personProjectRows.push({
          ...person,
          projectId: projectAnalytics.project.id,
          projectTitle: projectAnalytics.project.title
        });
      }
    }
  }
  return {
    today: analyticsTodayDate(),
    summary: {
      projects: projectRows.length,
      episodes: projectRows.reduce((sum, item) => sum + item.summary.episodes, 0),
      assets: projectRows.reduce((sum, item) => sum + item.summary.assets, 0),
      videos: projectRows.reduce((sum, item) => sum + item.summary.videos, 0),
      points: projectRows.reduce((sum, item) => sum + item.summary.totalPoints, 0),
      hours: projectRows.reduce((sum, item) => sum + item.summary.totalHours, 0),
      editingHours: projectRows.reduce((sum, item) => sum + item.summary.editingHours, 0),
      todayPoints: [...peopleMap.values()].reduce((sum, person) => sum + person.todayPoints, 0)
    },
    projects: projectRows.map((item) => ({
      ...item.project,
      ...item.summary,
      people: item.people.map((person) => ({ ...person })),
      episodeAuthors: item.episodeAuthors
    })).sort((a, b) => b.totalPoints - a.totalPoints || b.totalHours - a.totalHours),
    people: [...peopleMap.values()].sort((a, b) => b.todayPoints - a.todayPoints || b.points - a.points),
    personProjects: personProjectRows.sort((a, b) => b.points - a.points || b.totalHours - a.totalHours)
  };
}

function analyticsDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ANALYTICS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

function nextAnalyticsRunAt(now = new Date()) {
  const shanghaiOffsetMs = 8 * 60 * 60 * 1000;
  const localNow = new Date(now.getTime() + shanghaiOffsetMs);
  const year = localNow.getUTCFullYear();
  const month = localNow.getUTCMonth();
  const day = localNow.getUTCDate();
  const candidates = ANALYTICS_SCHEDULE_TIMES.map((time) => {
    const [hour, minute] = time.split(':').map(Number);
    return new Date(Date.UTC(year, month, day, hour, minute, 0, 0) - shanghaiOffsetMs);
  });
  const nextToday = candidates.find((candidate) => candidate.getTime() > now.getTime());
  if (nextToday) return nextToday;
  const [hour, minute] = ANALYTICS_SCHEDULE_TIMES[0].split(':').map(Number);
  return new Date(Date.UTC(year, month, day + 1, hour, minute, 0, 0) - shanghaiOffsetMs);
}

async function readAnalyticsCache() {
  try {
    const cache = JSON.parse(await fsp.readFile(ANALYTICS_CACHE_FILE, 'utf8'));
    return cache?.version === ANALYTICS_CACHE_VERSION ? cache : null;
  } catch {
    return null;
  }
}

async function writeAnalyticsCache(cache) {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  const temp = `${ANALYTICS_CACHE_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(temp, `${JSON.stringify(cache, null, 2)}\n`, 'utf8');
  await fsp.rename(temp, ANALYTICS_CACHE_FILE);
}

async function analyticsSourceContext() {
  await storeQueue;
  const store = await readStore();
  const users = await listUsersPublic();
  const usersById = new Map(users.map((user) => [user.id, user]));
  const usersStat = await fsp.stat(path.join(DATA_DIR, 'users.json')).catch(() => null);
  return {
    store,
    usersById,
    storeUpdatedAt: String(store.updatedAt || ''),
    usersUpdatedAt: usersStat ? String(usersStat.mtimeMs) : '',
    today: analyticsDateString()
  };
}

function analyticsCacheMatches(cache, context) {
  return Boolean(
    cache
    && cache.version === ANALYTICS_CACHE_VERSION
    && cache.storeUpdatedAt === context.storeUpdatedAt
    && String(cache.usersUpdatedAt || '') === String(context.usersUpdatedAt || '')
    && cache.global?.analytics?.today === context.today
  );
}

function deterministicAnalyticsInsight(scope, data) {
  const summary = data.summary || {};
  if (scope === 'global') {
    const topProject = data.projects?.[0];
    const topPerson = data.people?.[0];
    const highlights = [
      `当前共 ${summary.projects || 0} 个项目、${summary.episodes || 0} 集、${summary.assets || 0} 个图片资产和 ${summary.videos || 0} 个抽卡视频。`,
      `累计积分 ${summary.points || 0}，累计工时 ${summary.hours || 0} 小时，其中剪辑工时 ${summary.editingHours || 0} 小时。`
    ];
    if (topProject) highlights.push(`积分最高的项目是《${topProject.title}》，共 ${topProject.totalPoints || 0} 积分。`);
    if (topPerson) highlights.push(`当前积分最高的成员是 ${topPerson.name}，共 ${topPerson.points || 0} 积分。`);
    return {
      status: 'data',
      generatedAt: new Date().toISOString(),
      headline: '数据台账汇总完成',
      summary: `今日积分 ${summary.todayPoints || 0} 分。以下结论直接依据项目排期、积分、工时、剧集和资产记录生成。`,
      highlights,
      risks: [],
      actions: ['如需纳入刚刚录入的数据，请点击“刷新并汇总”。']
    };
  }
  return {
    status: 'data',
    generatedAt: new Date().toISOString(),
    headline: '项目数据汇总完成',
    summary: `本项目共 ${summary.episodes || 0} 集、${summary.assets || 0} 个图片资产、${summary.videos || 0} 个抽卡视频，累计积分 ${summary.totalPoints || 0}，工时 ${summary.totalHours || 0} 小时。`,
    highlights: [
      `剪辑工时 ${summary.editingHours || 0} 小时，编剧工时 ${summary.writingHours || 0} 小时。`
    ],
    risks: [],
    actions: ['如需纳入刚刚录入的数据，请点击“刷新并汇总”。']
  };
}

function analyticsDigest(scope, data) {
  if (scope === 'global') {
    return {
      summary: data.summary,
      topProjects: (data.projects || []).slice(0, 5).map((project) => ({
        title: project.title,
        points: project.totalPoints,
        hours: project.totalHours,
        editingHours: project.editingHours,
        episodes: project.episodes,
        assets: project.assets,
        videos: project.videos
      })),
      topPeople: (data.people || []).slice(0, 8).map((person) => ({
        name: person.name,
        role: person.professionalRoleLabel,
        points: person.points,
        todayPoints: person.todayPoints,
        hours: person.totalHours,
        editingHours: person.editingHours
      }))
    };
  }
  return {
    project: data.project,
    summary: data.summary,
    people: (data.people || []).slice(0, 10).map((person) => ({
      name: person.name,
      role: person.professionalRoleLabel,
      points: person.points,
      todayPoints: person.todayPoints,
      hours: person.totalHours,
      editingHours: person.editingHours
    })),
    episodeAuthors: (data.episodeAuthors || []).slice(0, 10),
    dailyPoints: (data.dailyPoints || []).slice(-14)
  };
}

async function generateAnalyticsInsight(scope, data) {
  if (process.env.ZNEE_ANALYTICS_LLM === '0') return deterministicAnalyticsInsight(scope, data);
  const fallback = deterministicAnalyticsInsight(scope, data);
  try {
    const models = await getOllamaModels();
    const model = OLLAMA_MODEL || models.find((name) => /qwen3|qwen/i.test(name)) || models[0];
    if (!model) throw new Error('本机 Ollama 没有可用模型');
    const digest = analyticsDigest(scope, data);
    const topProject = scope === 'global' ? data.projects?.[0] : null;
    const topPerson = scope === 'global' ? data.people?.[0] : null;
    const prompt = `你是影视制作公司的数据分析师。请根据下面的真实台账摘要，用简体中文输出严格 JSON，不要 Markdown，不要编造数据。
JSON 结构：{"headline":"一句话结论","summary":"一段不超过120字的汇总","highlights":["最多4条"],"risks":["最多3条，没有就空数组"],"actions":["最多3条可执行建议"]}
分析范围：${scope === 'global' ? '全部项目' : '单个项目'}
程序已计算的事实（必须严格遵守）：
- 汇总数据：${JSON.stringify(data.summary || {})}
- 积分最高项目：${topProject ? `${topProject.title}（${topProject.totalPoints} 积分）` : '不适用'}
- 积分最高成员：${topPerson ? `${topPerson.name}（${topPerson.points} 积分）` : '不适用'}
- 排名以程序结果为准，不得把其他项目或其他成员写成最高、最多或主导。
台账摘要：${JSON.stringify(digest)}`;
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        think: false,
        messages: [
          { role: 'system', content: '你是严谨的影视制作数据分析师，只输出合法 JSON，只使用给定数据。' },
          { role: 'user', content: prompt }
        ],
        options: { temperature: 0.1, num_predict: 700, num_ctx: 8192 }
      }),
      signal: AbortSignal.timeout(120000)
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `本地模型汇总失败 (${response.status})`);
    const parsed = parseModelJson(payload.message?.content || '');
    const parsedText = [parsed.headline, parsed.summary, ...(Array.isArray(parsed.highlights) ? parsed.highlights : [])].join(' ');
    const makesTopClaim = /最高|最多|最大|主导|核心项目/.test(parsedText);
    const topProjectMentioned = !topProject || parsedText.includes(topProject.title);
    const corrected = makesTopClaim && !topProjectMentioned;
    return {
      status: 'ok',
      model,
      generatedAt: new Date().toISOString(),
      headline: normalizeString(corrected ? fallback.headline : parsed.headline, '本地模型汇总完成').slice(0, 120),
      summary: normalizeString(corrected ? fallback.summary : parsed.summary, '').slice(0, 500),
      highlights: (corrected ? fallback.highlights : normalizeLines(parsed.highlights)).slice(0, 4),
      risks: normalizeLines(parsed.risks).slice(0, 3),
      actions: normalizeLines(parsed.actions).slice(0, 3),
      corrected
    };
  } catch (error) {
    return {
      ...fallback,
      status: 'fallback',
      error: String(error?.message || error || '本地模型暂不可用').slice(0, 240)
    };
  }
}

let analyticsRefreshQueue = Promise.resolve();
const analyticsInsightJobs = new Set();

async function createAnalyticsCache({ source = 'manual', includeLlm = true, projectId = '' } = {}) {
  const context = await analyticsSourceContext();
  const globalAnalytics = buildGlobalAnalytics(context.store, context.usersById);
  const projectAnalyticsEntries = Object.fromEntries(context.store.projects.map((project) => {
    const projectAnalytics = buildProjectAnalytics(project, context.usersById);
    return [project.id, {
      analytics: projectAnalytics,
      insight: deterministicAnalyticsInsight('project', projectAnalytics)
    }];
  }));
  const generatedAt = new Date().toISOString();
  const nextRunAt = nextAnalyticsRunAt(new Date(generatedAt)).toISOString();
  const globalInsight = includeLlm
    ? await generateAnalyticsInsight('global', globalAnalytics)
    : deterministicAnalyticsInsight('global', globalAnalytics);
  if (includeLlm && projectId && projectAnalyticsEntries[projectId]) {
    projectAnalyticsEntries[projectId].insight = await generateAnalyticsInsight('project', projectAnalyticsEntries[projectId].analytics);
  }
  const schedule = { timezone: ANALYTICS_TIMEZONE, times: ANALYTICS_SCHEDULE_TIMES, nextRunAt };
  const decorate = (analytics, insight) => ({
    ...analytics,
    insight,
    meta: {
      generatedAt,
      source,
      schedule,
      llm: insight.status === 'ok' ? 'local' : insight.status,
      llmModel: insight.model || ''
    }
  });
  const cache = {
    version: ANALYTICS_CACHE_VERSION,
    generatedAt,
    source,
    timezone: ANALYTICS_TIMEZONE,
    schedule,
    storeUpdatedAt: context.storeUpdatedAt,
    usersUpdatedAt: context.usersUpdatedAt,
    global: { analytics: decorate(globalAnalytics, globalInsight) },
    projects: Object.fromEntries(Object.entries(projectAnalyticsEntries).map(([id, item]) => [id, {
      analytics: decorate(item.analytics, item.insight)
    }]))
  };
  await writeAnalyticsCache(cache);
  return cache;
}

function refreshAnalyticsCache(options = {}) {
  const operation = analyticsRefreshQueue.then(() => createAnalyticsCache(options));
  analyticsRefreshQueue = operation.catch(() => undefined);
  return operation;
}

function scheduleAnalyticsInsightEnrichment(cache, projectId = '') {
  if (process.env.ZNEE_ANALYTICS_LLM === '0') return;
  if (!cache || cache.global?.analytics?.insight?.status === 'ok') return;
  const jobKey = `${cache.storeUpdatedAt || cache.generatedAt}:${projectId || 'global'}`;
  if (analyticsInsightJobs.has(jobKey)) return;
  analyticsInsightJobs.add(jobKey);
  const operation = analyticsRefreshQueue.then(async () => {
    const current = await readAnalyticsCache();
    if (!current || current.storeUpdatedAt !== cache.storeUpdatedAt) return current;
    const enrich = async (analytics, scope) => {
      if (analytics?.insight?.status === 'ok') return analytics;
      const insight = await generateAnalyticsInsight(scope, analytics);
      const now = insight.generatedAt || new Date().toISOString();
      return {
        ...analytics,
        insight,
        meta: {
          ...(analytics.meta || {}),
          generatedAt: now,
          llm: insight.status === 'ok' ? 'local' : insight.status,
          llmModel: insight.model || ''
        }
      };
    };
    if (projectId && current.projects?.[projectId]?.analytics) {
      current.projects[projectId].analytics = await enrich(current.projects[projectId].analytics, 'project');
    }
    current.global.analytics = await enrich(current.global.analytics, 'global');
    current.generatedAt = current.global.analytics.meta.generatedAt;
    current.insightsUpdatedAt = new Date().toISOString();
    await writeAnalyticsCache(current);
    return current;
  }).finally(() => {
    analyticsInsightJobs.delete(jobKey);
  });
  analyticsRefreshQueue = operation.catch(() => undefined);
}

async function getOrCreateAnalyticsCache(options = {}) {
  const context = await analyticsSourceContext();
  const existing = options.force ? null : await readAnalyticsCache();
  if (analyticsCacheMatches(existing, context)) {
    if (!options.includeLlm && existing.global?.analytics?.insight?.status !== 'ok') {
      scheduleAnalyticsInsightEnrichment(existing, options.projectId || '');
    }
    return existing;
  }
  const cache = await refreshAnalyticsCache({ ...options, force: true, includeLlm: Boolean(options.includeLlm) });
  if (!options.includeLlm) scheduleAnalyticsInsightEnrichment(cache, options.projectId || '');
  return cache;
}

function analyticsStatusMeta(cache) {
  return {
    generatedAt: cache.generatedAt,
    source: cache.source,
    timezone: cache.timezone,
    schedule: cache.schedule,
    cacheVersion: cache.version
  };
}

function getProjectOrThrow(store, projectId, user) {
  const project = store.projects.find((item) => item.id === projectId);
  if (!project || !canAccessProject(project, user)) {
    throw Object.assign(new Error('项目不存在'), { status: 404 });
  }
  return project;
}

async function ensureProjectOwnership() {
  const adminUserId = await getAdminUserId();
  if (!adminUserId) return;
  await mutateStore((store, now) => {
    let changed = false;
    if (!Array.isArray(store.invitations)) {
      store.invitations = [];
      changed = true;
    }
    for (const project of store.projects) {
      if (!project.ownerUserId) {
        project.ownerUserId = adminUserId;
        project.updatedAt = now;
        changed = true;
      }
      if (!Array.isArray(project.members)) {
        project.members = [];
        changed = true;
      }
      if (!project.members.some((member) => member.userId === project.ownerUserId)) {
        project.members.push({
          userId: project.ownerUserId,
          role: 'producer',
          addedBy: project.ownerUserId,
          joinedAt: project.createdAt || now
        });
        project.updatedAt = now;
        changed = true;
      }
    }
    return changed;
  });
}

async function syncProjectMemberIdentities() {
  const users = await listUsersPublic();
  const identityByUserId = new Map(users.map((user) => [user.id, normalizeProfessionalRole(user.professionalRole, 'screenwriter')]));
  await mutateStore((store, now) => {
    let changed = false;
    for (const project of store.projects) {
      for (const member of project.members || []) {
        const identityRole = identityByUserId.get(member.userId);
        if (identityRole && member.role !== identityRole) {
          member.role = identityRole;
          project.updatedAt = now;
          changed = true;
        }
      }
    }
    for (const invitation of store.invitations || []) {
      if (invitation.status !== 'pending') continue;
      const identityRole = identityByUserId.get(invitation.toUserId);
      if (identityRole && invitation.role !== identityRole) {
        invitation.role = identityRole;
        changed = true;
      }
    }
    return changed;
  });
}

function touchProject(project, now) {
  project.updatedAt = now;
  return project;
}

function saveImage(dataUrl) {
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl || '');
  if (!match) {
    throw Object.assign(new Error('仅支持 PNG、JPG、WebP 或 GIF 图片'), { status: 400 });
  }
  const mime = match[1];
  const buffer = Buffer.from(match[2].replace(/\s/g, ''), 'base64');
  if (!buffer.length) throw Object.assign(new Error('图片内容为空'), { status: 400 });
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error('单张图片不能超过 12 MB'), { status: 413 });
  }
  const extMap = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif' };
  const filename = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${extMap[mime]}`;
  return fsp.writeFile(path.join(UPLOAD_DIR, filename), buffer).then(() => `/uploads/${filename}`);
}

function decodeXmlEntities(value = '') {
  return String(value)
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'");
}

function extractDocxText(xml = '') {
  return decodeXmlEntities(
    String(xml)
      .replace(/<w:tab[^>]*\/>/g, '\t')
      .replace(/<w:br[^>]*\/>/g, '\n')
      .replace(/<\/w:p>/g, '\n')
      .replace(/<[^>]+>/g, '')
  ).replace(/\n{4,}/g, '\n\n\n').trim();
}

async function extractScriptFileText(filename, base64) {
  const cleanName = path.basename(String(filename || 'script.txt'));
  const ext = path.extname(cleanName).toLowerCase();
  if (!['.txt', '.md', '.docx'].includes(ext)) {
    throw Object.assign(new Error('仅支持 .docx、.txt 或 .md 文件；旧版 .doc 请先另存为 .docx'), { status: 400 });
  }
  const buffer = Buffer.from(String(base64 || '').replace(/^data:[^,]+,/, ''), 'base64');
  if (!buffer.length) throw Object.assign(new Error('文件内容为空'), { status: 400 });
  if (buffer.length > MAX_SCRIPT_BYTES) throw Object.assign(new Error('剧本文件不能超过 12 MB'), { status: 413 });

  if (ext === '.txt' || ext === '.md') {
    const text = buffer.toString('utf8').replace(/^\uFEFF/, '').trim();
    if (!text) throw Object.assign(new Error('文本文件内容为空'), { status: 400 });
    return { filename: cleanName, ext, text };
  }

  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'znee-script-'));
  const docxPath = path.join(tempDir, 'script.docx');
  try {
    await fsp.writeFile(docxPath, buffer);
    const { stdout } = await execFileAsync('/usr/bin/unzip', ['-p', docxPath, 'word/document.xml'], {
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024
    });
    const text = extractDocxText(stdout);
    if (!text) throw Object.assign(new Error('Word 文档中没有可读取的正文'), { status: 400 });
    return { filename: cleanName, ext, text };
  } finally {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function getOllamaModels() {
  const response = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Ollama 状态异常 (${response.status})`);
  const payload = await response.json();
  return (payload.models || []).map((item) => item.name).filter(Boolean);
}

function parseModelJson(content) {
  const raw = String(content || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(raw.slice(start, end + 1));
    throw new Error('本地模型没有返回有效 JSON');
  }
}

function splitFallbackEpisodes(text, filename) {
  const source = String(text || '').trim();
  const marker = /(?:第\s*[0-9一二三四五六七八九十百零两]+\s*集|EPISODE\s+\d+|第\s*\d+\s*章)/gi;
  const matches = [...source.matchAll(marker)];
  if (matches.length <= 1) {
    return [{ number: 1, title: path.basename(filename, path.extname(filename)) || '导入剧本', script: source, videoPrompts: '', keyBeats: [], nextActions: [], characterNames: [], propNames: [] }];
  }
  return matches.map((match, index) => {
    const start = match.index || 0;
    const end = matches[index + 1]?.index ?? source.length;
    const block = source.slice(start, end).trim();
    const firstLine = block.split('\n').map((line) => line.trim()).find(Boolean) || `第 ${index + 1} 集`;
    return {
      number: index + 1,
      title: firstLine.slice(0, 80),
      script: block,
      videoPrompts: '',
      keyBeats: [],
      nextActions: [],
      characterNames: [],
      propNames: []
    };
  });
}

function extractNumberedEpisodeSections(text) {
  const source = String(text || '');
  const marker = /^第\s*(\d+)\s*集\s*$/gm;
  const matches = [...source.matchAll(marker)].filter((match) => Number(match[1]) > 0);
  if (matches.length < 2) return [];
  return matches.map((match, index) => {
    const start = (match.index || 0) + match[0].length;
    const end = matches[index + 1]?.index ?? source.length;
    let block = source.slice(start, end).trim();
    const lines = block.split('\n');
    const heading = lines.shift()?.trim() || '';
    block = lines.join('\n').trim();
    const sceneLines = block.split('\n').map((line) => line.trim()).filter((line) => /^\d+\s*-\s*\d+/.test(line));
    return {
      number: Number(match[1]),
      title: heading && /^第.+集$/.test(heading) ? heading : `第 ${match[1]} 集`,
      script: block,
      videoPrompts: '',
      keyBeats: sceneLines.slice(0, 30),
      nextActions: [],
      characterNames: [],
      propNames: []
    };
  }).filter((episode) => episode.script.trim().length > 20);
}

function buildEntityDigest(text) {
  const source = String(text || '');
  const lines = source.split('\n').map((line) => line.trim()).filter(Boolean);
  const intro = source.slice(0, 3500);
  const characterLines = [...new Set(lines.filter((line) => /^人物[:：]/.test(line)))].slice(0, 120);
  const sceneLines = [...new Set(lines.filter((line) => /^\d+\s*-\s*\d+/.test(line)))].slice(0, 120);
  const episodes = extractNumberedEpisodeSections(source);
  const samples = episodes.filter((_, index) => index % 20 === 0 || index === episodes.length - 1).map((episode) => `第${episode.number}集 ${episode.script.slice(0, 450)}`);
  return ['【故事梗概与人物小传】', intro, '【全剧人物出场行】', ...characterLines, '【全剧场景标题】', ...sceneLines, '【剧集采样】', ...samples].join('\n').slice(0, 12000);
}

function extractCharacterProfilesFromText(text) {
  const source = String(text || '');
  const characters = new Map();
  const bioStart = source.indexOf('人物小传');
  const bioEnd = source.indexOf('集梗概', bioStart >= 0 ? bioStart : 0);
  const bioBlock = bioStart >= 0 ? source.slice(bioStart + 4, bioEnd > bioStart ? bioEnd : bioStart + 8000) : '';
  for (const line of bioBlock.split('\n').map((item) => item.trim()).filter(Boolean)) {
    const match = /^([\u4e00-\u9fa5A-Za-z0-9·\-]{2,16})[:：](.+)$/.exec(line);
    if (!match) continue;
    const name = match[1].trim();
    const description = match[2].trim();
    const role = /男主/.test(description) ? '男主' : /女主/.test(description) ? '女主' : /反派/.test(description) ? '主要反派' : /医生/.test(description) ? '医生' : /技术/.test(description) ? '技术人员' : '主要人物';
    characters.set(name, {
      name,
      role,
      age: '',
      description,
      visualNotes: '根据人物小传与剧本情节保持服装、发型、年龄和面部识别一致。',
      tags: ['剧本主要人物', ...(role ? [role] : [])]
    });
  }
  const ignored = new Set(['人物', '众人', '众混混', '众队员', '众幸存者', '丧尸', '丧尸群', '普通丧尸群', '变异犬', '变异丧尸', '保卫', '保安', '队员', '手下', '群演']);
  const exactGeneric = new Set(['三当家', '仓库看守甲乙', '门卫', '工人', '石兽', '石甲熊', '账房先生', '首都基地负责人', '黑鸦会夜袭队']);
  const genericName = (name) => exactGeneric.has(name) || /众|若干|甲乙丙|同伙|暴徒|炮灰|手下|成员|队员|幸存者|门卫|同事|前台|丧尸|混混|保安|路人|群众|头目|首领|男人|女人|队长|残部|部队|异兽|保镖|车队|使者|士兵|参谋|实验体|变异|工人|炮手|侦察兵|被关押|看守|三批/.test(name) || name.length > 12;
  for (const line of source.split('\n').map((item) => item.trim()).filter((item) => /^人物[:：]/.test(item))) {
    for (const rawName of line.replace(/^人物[:：]/, '').split(/\s+/)) {
      const name = rawName.replace(/[，。、；：]/g, '').trim();
      if (!name || name.length < 2 || name.length > 12 || ignored.has(name) || genericName(name) || characters.has(name)) continue;
      characters.set(name, {
        name,
        role: '剧中人物',
        age: '',
        description: '由剧本人物出场行自动识别，具体关系和背景可继续补充。',
        visualNotes: '保持剧本中的年龄、身份和服装连续性。',
        tags: ['剧本出场人物']
      });
    }
  }
  return [...characters.values()].slice(0, 50);
}

function extractScenesFromText(text) {
  const scenes = new Map();
  for (const line of String(text || '').split('\n').map((item) => item.trim())) {
    const match = /^\d+\s*-\s*\d+\s+(?:日|夜)?\s*(?:内|外)\s+(.+)$/.exec(line);
    if (!match) continue;
    const name = match[1].replace(/[，。；：!?！？]/g, '').trim().slice(0, 40);
    if (!name || scenes.has(name)) continue;
    scenes.set(name, { name, description: `剧本场景：${name}`, tags: ['剧本场景'] });
  }
  return [...scenes.values()].slice(0, 50);
}

function inferPropsFromText(text) {
  const source = String(text || '');
  const known = [
    ['透视系统', '林风觉醒的系统能力与信息界面'],
    ['晶核', '异兽与变异体掉落的能量核心，用于升级与交易'],
    ['本源晶核', '高价值核心资源，用于关键能力升级'],
    ['钥匙', '开启物业室、仓库或安全区域的钥匙'],
    ['建筑图纸', '用于判断建筑通道、设备间和逃生路线'],
    ['旧手机', '推动线索或联系幸存者的设备'],
    ['充电宝', '维持手机和通讯设备运行的关键物资'],
    ['对讲机', '小队行动与基地联络设备'],
    ['无人机', '侦察、安防与区域巡查设备'],
    ['监控', '基地和据点安防系统'],
    ['电脑', '技术调试、数据读取与监控终端'],
    ['实验笔记', '记录病毒和变异实验线索'],
    ['实验资料', '揭开病毒来源与实验目的的书面材料'],
    ['血清', '黑鸦会用于制造变异能力的实验制品'],
    ['病毒母体', '地下研究所中的核心污染源'],
    ['解药', '联合首都基地研发的病毒解决方案'],
    ['药品', '医疗站和外出搜集的重要生存资源'],
    ['食物', '基地生存与外出搜救的基础物资'],
    ['汽油', '车辆、发电机和基地运转资源'],
    ['发电机', '基地供电与关键设备运转设备'],
    ['武器', '小队战斗与基地防守装备'],
    ['消防斧', '近战与破拆工具'],
    ['望远镜', '侦察和危险预判工具'],
    ['无线电', '远距离通讯与基地联络设备']
  ];
  return known.filter(([name]) => source.includes(name)).map(([name, description]) => ({ name, description, tags: ['剧本关键道具'] })).slice(0, 40);
}

function buildHybridLongScriptAnalysis(text, filename, episodes) {
  const titleMatch = String(text || '').split('\n').map((line) => line.trim()).find(Boolean);
  const summaryStart = String(text || '').indexOf('故事梗概');
  const summary = summaryStart >= 0 ? String(text).slice(summaryStart + 4, summaryStart + 360).trim() : '';
  return {
    project: {
      title: titleMatch || path.basename(filename, path.extname(filename)),
      logline: summary.slice(0, 160),
      synopsis: summary,
      genre: '末世、系统异能、生存冒险、群像博弈',
      visualStyle: '废土末世、冷灰色城市、异能界面冷光、写实电影感'
    },
    prompts: {
      masterPrompt: '末世废土写实电影质感，冷灰色城市废墟，真实材质，手持镜头与强烈空间纵深；异能系统界面使用冷蓝青微光，人物面容与服装保持连续。',
      characterPrompt: '统一角色年龄、发型、面部特征、体型和服装磨损状态；战斗后保留灰尘、血迹与汗水。',
      scenePrompt: '城市废墟、小区楼道、旧书店、物业办公室、地下研究所与幸存者基地保持清晰空间关系和光线连续性。',
      cameraPrompt: '竖屏短剧构图，关键动作使用中近景，危险预判与系统扫描使用主观镜头和界面叠层。',
      negativePrompt: COMMON_NEGATIVE,
      technicalNotes: '长剧本采用确定性拆集与人物/场景/道具混合提取；每集正文按原文保留。'
    },
    episodes,
    characters: extractCharacterProfilesFromText(text),
    scenes: extractScenesFromText(text),
    props: inferPropsFromText(text)
  };
}

function normalizeImportedAnalysis(raw, { text = '', filename = '' } = {}) {
  const analysis = raw && typeof raw === 'object' ? raw : {};
  const fallbackEpisodes = splitFallbackEpisodes(text, filename);
  const episodeSource = Array.isArray(analysis.episodes) && analysis.episodes.length ? analysis.episodes : fallbackEpisodes;
  const episodes = episodeSource.map((episode, index) => ({
    number: Math.max(1, Number(episode?.number) || index + 1),
    title: normalizeString(episode?.title, `第 ${index + 1} 集`).slice(0, 120),
    logline: normalizeString(episode?.logline, ''),
    script: normalizeString(episode?.script, ''),
    videoPrompts: normalizeString(episode?.videoPrompts, ''),
    keyBeats: normalizeLines(episode?.keyBeats),
    nextActions: normalizeLines(episode?.nextActions),
    characterNames: normalizeLines(episode?.characterNames),
    sceneNames: normalizeLines(episode?.sceneNames),
    propNames: normalizeLines(episode?.propNames)
  })).filter((episode) => episode.script.trim().length > 20 || episode.videoPrompts.trim().length > 20 || episode.logline.trim().length > 10).sort((a, b) => a.number - b.number);
  const characters = (Array.isArray(analysis.characters) ? analysis.characters : []).map((character) => ({
    name: normalizeString(character?.name, '未命名人物').slice(0, 80),
    role: normalizeString(character?.role, ''),
    age: normalizeString(character?.age, ''),
    description: normalizeString(character?.description, ''),
    visualNotes: normalizeString(character?.visualNotes, ''),
    tags: normalizeTags(character?.tags)
  })).filter((character) => character.name && character.name !== '未命名人物');
  const props = (Array.isArray(analysis.props) ? analysis.props : []).map((prop) => ({
    name: normalizeString(prop?.name, '未命名道具').slice(0, 80),
    description: normalizeString(prop?.description, ''),
    tags: normalizeTags(prop?.tags)
  })).filter((prop) => prop.name && prop.name !== '未命名道具');
  const scenes = (Array.isArray(analysis.scenes) ? analysis.scenes : []).map((scene) => ({
    name: normalizeString(scene?.name, '未命名场景').slice(0, 80),
    description: normalizeString(scene?.description, ''),
    tags: normalizeTags(scene?.tags)
  })).filter((scene) => scene.name && scene.name !== '未命名场景');
  const project = analysis.project && typeof analysis.project === 'object' ? analysis.project : {};
  const prompts = analysis.prompts && typeof analysis.prompts === 'object' ? analysis.prompts : {};
  return {
    project: {
      title: normalizeString(project.title, path.basename(filename, path.extname(filename)) || ''),
      logline: normalizeString(project.logline, ''),
      synopsis: normalizeString(project.synopsis, ''),
      genre: normalizeString(project.genre, ''),
      visualStyle: normalizeString(project.visualStyle, '')
    },
    prompts: {
      masterPrompt: normalizeString(prompts.masterPrompt, ''),
      characterPrompt: normalizeString(prompts.characterPrompt, ''),
      scenePrompt: normalizeString(prompts.scenePrompt, ''),
      cameraPrompt: normalizeString(prompts.cameraPrompt, ''),
      negativePrompt: normalizeString(prompts.negativePrompt, COMMON_NEGATIVE),
      technicalNotes: normalizeString(prompts.technicalNotes, '')
    },
    episodes,
    characters,
    scenes,
    props
  };
}

async function analyzeScriptEntitiesWithOllama(text, filename) {
  const models = await getOllamaModels();
  const model = OLLAMA_MODEL || models.find((name) => /qwen3|qwen/i.test(name)) || models[0];
  if (!model) throw new Error('本机 Ollama 没有可用模型');
  const source = buildEntityDigest(text);
  const prompt = `你是专业短剧剧本统筹。请从完整剧本中提取可用于制作的人物、场景和关键道具，输出严格 JSON，不要 Markdown，不要解释。

要求：
1. 人物必须合并同一人的不同称呼，写明身份、年龄、人物关系、性格和视觉一致性。
2. 场景提取反复出现或有明确戏剧功能的地点，例如写字楼、小区、物业办公室、秘境、基地、研究所。
3. 道具提取推动剧情的物品，例如系统界面、晶核、钥匙、药品、武器、实验资料。
4. 不要为普通群众生成大量低价值人物。
5. project/prompts 仅填写能从全剧稳定归纳的内容。

JSON 结构：
{"project":{"title":"","logline":"","synopsis":"","genre":"","visualStyle":""},"prompts":{"masterPrompt":"","characterPrompt":"","scenePrompt":"","cameraPrompt":"","negativePrompt":"","technicalNotes":""},"characters":[{"name":"","role":"","age":"","description":"","visualNotes":"","tags":[""]}],"scenes":[{"name":"","description":"","tags":[""]}],"props":[{"name":"","description":"","tags":[""]}]}

文件名：${filename}
剧本全文：
${source}`;
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      format: 'json',
      think: false,
      messages: [
        { role: 'system', content: '你是严谨的影视剧本实体抽取器，只输出合法 JSON。' },
        { role: 'user', content: prompt }
      ],
      options: { temperature: 0.15, num_predict: 3072, num_ctx: OLLAMA_ENTITY_NUM_CTX }
    }),
    signal: AbortSignal.timeout(600000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `本地模型实体分析失败 (${response.status})`);
  return { model, raw: parseModelJson(payload.message?.content || '') };
}

async function analyzeScriptWithOllama(text, filename) {
  const models = await getOllamaModels();
  const model = OLLAMA_MODEL || models.find((name) => /qwen3|qwen/i.test(name)) || models[0];
  if (!model) throw new Error('本机 Ollama 没有可用模型');
  const maxChars = 110000;
  const source = String(text || '').slice(0, maxChars);
  const prompt = `你是专业短剧剧本统筹和 AI 视频制作制片。请分析用户上传的剧本全文，输出严格 JSON，不要 Markdown，不要解释。

要求：
1. 按剧情自然分段识别每一集，保留原文，不能编造不存在的情节。
2. 为每一集整理可直接用于 AI 视频生成的提示词 videoPrompts，包含画面、人物、场景、镜头、光线、运动、时长建议。
3. 提取人物，包含姓名、身份、年龄、人物描述、视觉一致性备注、标签。
4. 提取关键场景写入 scenes，提取关键道具与场景物写入 props。
5. 生成项目级 prompts，包括 masterPrompt、characterPrompt、scenePrompt、cameraPrompt、negativePrompt、technicalNotes。
6. 每集的 characterNames / sceneNames / propNames 使用提取出的标准名称。

JSON 结构：
{"project":{"title":"","logline":"","synopsis":"","genre":"","visualStyle":""},"prompts":{"masterPrompt":"","characterPrompt":"","scenePrompt":"","cameraPrompt":"","negativePrompt":"","technicalNotes":""},"episodes":[{"number":1,"title":"","logline":"","script":"","videoPrompts":"","keyBeats":[""],"nextActions":[""],"characterNames":[""],"sceneNames":[""],"propNames":[""]}],"characters":[{"name":"","role":"","age":"","description":"","visualNotes":"","tags":[""]}],"scenes":[{"name":"","description":"","tags":[""]}],"props":[{"name":"","description":"","tags":[""]}]}

文件名：${filename}
剧本全文：
${source}`;
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      format: 'json',
      messages: [
        { role: 'system', content: '你是严谨的影视剧本结构化分析器，只输出合法 JSON。' },
        { role: 'user', content: prompt }
      ],
      options: { temperature: 0.2, num_predict: 8192, num_ctx: OLLAMA_NUM_CTX }
    }),
    signal: AbortSignal.timeout(180000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `本地模型分析失败 (${response.status})`);
  return { model, raw: parseModelJson(payload.message?.content || '') };
}

function redirect(res, location) {
  res.writeHead(302, { Location: location, 'Cache-Control': 'no-store' });
  res.end();
}

async function handleAuthApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/auth/captcha') {
    return json(res, 200, { ok: true, ...createCaptcha() });
  }

  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const body = await readJson(req);
    const user = await registerUser(body);
    const token = createSession(user.id);
    return json(res, 201, { ok: true, user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJson(req);
    const user = await loginUser(req, body.identifier, body.password);
    const token = createSession(user.id);
    return json(res, 200, { ok: true, user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) });
  }

  if (req.method === 'POST' && pathname === '/api/auth/password') {
    const session = await getSessionUser(req);
    if (!session) return apiError(res, 401, '请先登录');
    const body = await readJson(req);
    const user = await changeOwnPassword(session.user.id, body.currentPassword, body.newPassword);
    return json(res, 200, { ok: true, user: publicUser(user) });
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const session = await getSessionUser(req);
    destroySession(session?.token);
    return json(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const session = await getSessionUser(req);
    if (!session) return apiError(res, 401, '请先登录');
    return json(res, 200, { ok: true, user: publicUser(session.user) });
  }

  return apiError(res, 404, '认证接口不存在');
}

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/admin/users') {
    const users = await listUsersPublic();
    return json(res, 200, { ok: true, users });
  }

  if (req.method === 'POST' && pathname === '/api/admin/users') {
    const body = await readJson(req);
    const user = await createUserByAdmin(req.auth.user.id, body);
    return json(res, 201, { ok: true, user: publicUser(user) });
  }

  const userAdminMatch = /^\/api\/admin\/users\/([^/]+)$/.exec(pathname);
  if (userAdminMatch && req.method === 'PATCH') {
    const targetId = decodeURIComponent(userAdminMatch[1]);
    const body = await readJson(req);
    const user = await updateUserById(req.auth.user.id, targetId, body);
    const identityRole = normalizeProfessionalRole(user.professionalRole, 'screenwriter');
    await mutateStore((store, now) => {
      for (const project of store.projects) {
        const member = project.members?.find((item) => item.userId === targetId);
        if (member && member.role !== identityRole) {
          member.role = identityRole;
          project.updatedAt = now;
        }
      }
      for (const invitation of store.invitations) {
        if (invitation.toUserId === targetId && invitation.status === 'pending') invitation.role = identityRole;
      }
    });
    return json(res, 200, { ok: true, user: publicUser(user) });
  }

  if (userAdminMatch && req.method === 'DELETE') {
    const targetId = decodeURIComponent(userAdminMatch[1]);
    const deletedUser = await deleteUserById(req.auth.user.id, targetId);
    const ownerRole = normalizeProfessionalRole(req.auth.user.professionalRole, 'screenwriter');
    await mutateStore((store, now) => {
      for (const project of store.projects) {
        const wasOwner = project.ownerUserId === targetId;
        if (wasOwner) project.ownerUserId = req.auth.user.id;
        project.members = (project.members || []).filter((member) => member.userId !== targetId);
        if (wasOwner && !project.members.some((member) => member.userId === req.auth.user.id)) {
          project.members.push({
            userId: req.auth.user.id,
            role: ownerRole,
            addedBy: req.auth.user.id,
            joinedAt: now
          });
        }
        if (wasOwner) project.updatedAt = now;
      }
      store.invitations = (store.invitations || []).filter((invitation) => invitation.fromUserId !== targetId && invitation.toUserId !== targetId);
    });
    return json(res, 200, { ok: true, user: publicUser(deletedUser) });
  }

  if (req.method === 'GET' && pathname === '/api/invitations') {
    await storeQueue;
    const store = await readStore();
    const pending = store.invitations.filter((invitation) => invitation.toUserId === req.auth.user.id && invitation.status === 'pending');
    const userIds = [...new Set(pending.flatMap((invitation) => [invitation.fromUserId, invitation.toUserId]).filter(Boolean))];
    const users = await getUsersByIds(userIds);
    const usersById = new Map(users.map((user) => [user.id, user]));
    return json(res, 200, {
      ok: true,
      invitations: pending.map((invitation) => {
        const project = store.projects.find((item) => item.id === invitation.projectId);
        return invitationView(invitation, project, usersById);
      })
    });
  }

  if (req.method === 'GET' && pathname === '/api/notifications') {
    await storeQueue;
    const store = await readStore();
    const notifications = store.notifications
      .filter((item) => item.userId === req.auth.user.id)
      .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    return json(res, 200, {
      ok: true,
      notifications: notifications.slice(0, 100),
      unreadCount: notifications.filter((item) => !item.readAt).length
    });
  }

  if (req.method === 'POST' && pathname === '/api/notifications/read') {
    const body = await readJson(req);
    const ids = normalizeIds(body.ids);
    const result = await mutateStore((store, now) => {
      store.notifications = normalizeNotifications(store.notifications);
      let changed = 0;
      for (const item of store.notifications) {
        if (item.userId !== req.auth.user.id || item.readAt) continue;
        if (body.all === true || ids.includes(item.id)) {
          item.readAt = now;
          changed += 1;
        }
      }
      return { changed };
    });
    return json(res, 200, { ok: true, ...result });
  }

  const invitationResponseMatch = /^\/api\/invitations\/([^/]+)\/(accept|decline)$/.exec(pathname);
  if (invitationResponseMatch && req.method === 'POST') {
    const invitationId = decodeURIComponent(invitationResponseMatch[1]);
    const action = invitationResponseMatch[2];
    const result = await mutateStore((store, now) => {
      const invitation = store.invitations.find((item) => item.id === invitationId);
      if (!invitation || invitation.toUserId !== req.auth.user.id) {
        throw Object.assign(new Error('邀请不存在'), { status: 404 });
      }
      if (invitation.status !== 'pending') {
        throw Object.assign(new Error('该邀请已处理'), { status: 409 });
      }
      const project = store.projects.find((item) => item.id === invitation.projectId);
      if (!project) throw Object.assign(new Error('项目不存在'), { status: 404 });
      if (action === 'accept') {
        if (!project.members.some((member) => member.userId === req.auth.user.id)) {
          project.members.push({
            userId: req.auth.user.id,
            role: normalizeProfessionalRole(req.auth.user.professionalRole, 'screenwriter'),
            addedBy: invitation.fromUserId,
            joinedAt: now
          });
        }
        invitation.role = normalizeProfessionalRole(req.auth.user.professionalRole, 'screenwriter');
        invitation.status = 'accepted';
        touchProject(project, now);
      } else {
        invitation.status = 'declined';
      }
      invitation.respondedAt = now;
      return { invitation, projectId: project.id, projectTitle: project.title, role: invitation.role };
    });
    return json(res, 200, { ok: true, ...result });
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    return json(res, 200, { ok: true, service: 'infinite-canvas-studio', version: 10, time: new Date().toISOString() });
  }

  if (req.method === 'GET' && (pathname === '/api/workspace' || pathname === '/api/state')) {
    await storeQueue;
    const store = await readStore();
    const accessibleProjects = store.projects.filter((project) => canAccessProject(project, req.auth.user));
    return json(res, 200, {
      ok: true,
      workspace: store.workspace,
      projects: accessibleProjects
        .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
        .map((project) => projectSummary(project, req.auth.user)),
      invitations: store.invitations.filter((invitation) => invitation.toUserId === req.auth.user.id && invitation.status === 'pending').length
    });
  }

  if (req.method === 'GET' && pathname === '/api/llm/status') {
    try {
      const models = await getOllamaModels();
      const model = OLLAMA_MODEL || models.find((name) => /qwen3|qwen/i.test(name)) || models[0] || '';
      return json(res, 200, { ok: true, available: Boolean(model), url: OLLAMA_URL, model, models });
    } catch (error) {
      return json(res, 200, { ok: true, available: false, url: OLLAMA_URL, model: '', models: [], error: error.message });
    }
  }

  if (req.method === 'GET' && pathname === '/api/analytics/overview') {
    if (!canViewGlobalAnalytics(req.auth.user)) return apiError(res, 403, '只有导演、制片、管理组或管理员可以查看全局数据看板');
    const cache = await getOrCreateAnalyticsCache({ source: 'on-demand', includeLlm: false });
    return json(res, 200, {
      ok: true,
      analytics: cache.global.analytics,
      meta: analyticsStatusMeta(cache)
    });
  }

  if (req.method === 'POST' && pathname === '/api/analytics/refresh') {
    if (!canViewGlobalAnalytics(req.auth.user)) return apiError(res, 403, '只有导演、制片、管理组或管理员可以刷新全局数据看板');
    const cache = await refreshAnalyticsCache({ source: 'manual', includeLlm: true });
    return json(res, 200, {
      ok: true,
      analytics: cache.global.analytics,
      meta: analyticsStatusMeta(cache)
    });
  }

  const projectAnalyticsMatch = /^\/api\/projects\/([^/]+)\/analytics(?:\/refresh)?$/.exec(pathname);
  if (projectAnalyticsMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(projectAnalyticsMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    if (!canViewProjectAnalytics(req.auth.user, project)) {
      return apiError(res, 403, '只有导演、制片、管理组或管理员可以查看项目数据看板');
    }
    let cache = await getOrCreateAnalyticsCache({ source: 'on-demand', includeLlm: false, projectId });
    if (!cache.projects?.[projectId]?.analytics) {
      cache = await refreshAnalyticsCache({ source: 'on-demand', includeLlm: false });
    }
    return json(res, 200, {
      ok: true,
      analytics: cache.projects[projectId].analytics,
      meta: analyticsStatusMeta(cache)
    });
  }

  if (projectAnalyticsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(projectAnalyticsMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    if (!canViewProjectAnalytics(req.auth.user, project)) {
      return apiError(res, 403, '只有导演、制片、管理组或管理员可以刷新项目数据看板');
    }
    const cache = await refreshAnalyticsCache({ source: 'manual', includeLlm: true, projectId });
    return json(res, 200, {
      ok: true,
      analytics: cache.projects[projectId].analytics,
      meta: analyticsStatusMeta(cache)
    });
  }

  if (req.method === 'GET' && pathname === '/api/export') {
    if (!isBuiltInZneeUser(req.auth.user)) {
      return apiError(res, 403, '只有内置 ZNee 管理员可以导出完整备份');
    }
    await storeQueue;
    const store = await readStore();
    const payload = JSON.stringify({
      ...store,
      projects: store.projects.filter((project) => canAccessProject(project, req.auth.user))
    }, null, 2);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="znze-studio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store'
    });
    return res.end(payload);
  }

  if (req.method === 'POST' && pathname === '/api/chat-export/upload') {
    const duration = Math.max(1, Number(req.headers['x-duration']) || 0);
    if (!duration) return apiError(res, 400, '缺少目标视频时长');
    const buffer = await readRawBody(req, MAX_EXPORT_BYTES);
    if (!buffer.length) return apiError(res, 400, '导出视频内容为空');
    const mimeType = String(req.headers['content-type'] || 'video/mp4').split(';')[0].toLowerCase();
    const ext = mimeType.includes('webm') ? '.webm' : '.mp4';
    const jobId = crypto.randomBytes(8).toString('hex');
    const videoPath = path.join(EXPORT_JOB_DIR, `${jobId}-video${ext}`);
    const audioPath = path.join(EXPORT_JOB_DIR, `${jobId}-audio.wav`);
    await fsp.writeFile(videoPath, buffer);
    exportJobs.set(jobId, {
      jobId,
      duration,
      videoPath,
      audioPath: '',
      createdAt: Date.now()
    });
    return json(res, 201, { ok: true, jobId, duration });
  }

  if (req.method === 'POST' && pathname === '/api/chat-export/finalize') {
    const jobId = String(req.query.get('jobId') || '');
    const job = exportJobs.get(jobId);
    if (!job) return apiError(res, 404, '导出任务不存在或已过期');
    if (job.processing) return apiError(res, 409, '该导出任务正在处理中');
    job.processing = true;
    const audioBuffer = await readRawBody(req, MAX_EXPORT_BYTES);
    if (!audioBuffer.length) {
      cleanExportJobFiles(jobId);
      return apiError(res, 400, '导出音轨内容为空');
    }
    if (!job.audioPath) job.audioPath = path.join(EXPORT_JOB_DIR, `${jobId}-audio.wav`);
    await fsp.writeFile(job.audioPath, audioBuffer);
    try {
      const result = await repairChatExportVideo({
        videoPath: job.videoPath,
        audioPath: job.audioPath,
        duration: job.duration,
        jobId
      });
      return json(res, 200, {
        ok: true,
        url: `/uploads/${result.outputName}`,
        duration: job.duration,
        frameCount: result.frameCount,
        sourceFps: result.sourceFps
      });
    } finally {
      cleanExportJobFiles(jobId);
    }
  }

  if (req.method === 'POST' && pathname === '/api/upload-video') {
    const mimeType = String(req.headers['content-type'] || '').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || 'monitor.mp4'));
    const buffer = await readRawBody(req, MAX_VIDEO_BYTES);
    const url = await saveVideo(buffer, originalName, mimeType);
    return json(res, 201, { ok: true, url });
  }

  if (req.method === 'POST' && pathname === '/api/upload') {
    const body = await readJson(req);
    const url = await saveImage(body.dataUrl);
    return json(res, 201, { ok: true, url });
  }

  if (req.method === 'GET' && pathname === '/api/hot-topics') {
    const data = await refreshHotTopics({ force: false });
    return json(res, 200, { ok: true, ...data });
  }

  if (req.method === 'POST' && pathname === '/api/hot-topics/refresh') {
    const data = await refreshHotTopics({ force: true });
    return json(res, 200, { ok: true, ...data });
  }

  if (req.method === 'POST' && pathname === '/api/hot-topics/manual') {
    const body = await readJson(req);
    const topic = await addManualTopic(body);
    const data = await refreshHotTopics({ force: false });
    return json(res, 201, { ok: true, topic, ...data });
  }

  const manualHotMatch = /^\/api\/hot-topics\/manual\/([^/]+)$/.exec(pathname);
  if (manualHotMatch && req.method === 'DELETE') {
    const id = decodeURIComponent(manualHotMatch[1]);
    await deleteManualTopic(id);
    const data = await refreshHotTopics({ force: false });
    return json(res, 200, { ok: true, ...data });
  }

  if (req.method === 'GET' && pathname === '/api/color-library') {
    await storeQueue;
    const store = await readStore();
    return json(res, 200, {
      ok: true,
      colors: [...store.workspace.colorLibrary].sort((a, b) => Number(a.sortOrder ?? 999) - Number(b.sortOrder ?? 999))
    });
  }

  if (req.method === 'POST' && pathname === '/api/color-library') {
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const maxOrder = Math.max(-1, ...store.workspace.colorLibrary.map((item) => Number(item.sortOrder) || 0));
      const color = {
        id: newId('color'),
        ...cleanColorCard(body),
        sortOrder: Number(body.sortOrder ?? maxOrder + 1),
        createdAt: now,
        updatedAt: now
      };
      store.workspace.colorLibrary.push(color);
      store.workspace.updatedAt = now;
      return color;
    });
    return json(res, 201, { ok: true, color: result });
  }

  const colorLibraryItemMatch = /^\/api\/color-library\/([^/]+)$/.exec(pathname);
  if (colorLibraryItemMatch) {
    const colorId = decodeURIComponent(colorLibraryItemMatch[1]);
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const index = store.workspace.colorLibrary.findIndex((item) => item.id === colorId);
        if (index < 0) throw Object.assign(new Error('影调卡不存在'), { status: 404 });
        store.workspace.colorLibrary[index] = {
          ...cleanColorCard(body, store.workspace.colorLibrary[index]),
          updatedAt: now
        };
        store.workspace.updatedAt = now;
        return store.workspace.colorLibrary[index];
      });
      return json(res, 200, { ok: true, color: result });
    }
    if (req.method === 'DELETE') {
      ensureLibraryDeleteAllowed(req);
      await mutateStore((store, now) => {
        const index = store.workspace.colorLibrary.findIndex((item) => item.id === colorId);
        if (index < 0) throw Object.assign(new Error('影调卡不存在'), { status: 404 });
        store.workspace.colorLibrary.splice(index, 1);
        store.workspace.updatedAt = now;
      });
      return json(res, 200, { ok: true });
    }
  }

  if (req.method === 'GET' && pathname === '/api/skill-library') {
    await storeQueue;
    const store = await readStore();
    return json(res, 200, {
      ok: true,
      skills: [...store.workspace.skillLibrary].sort((a, b) => Number(a.sortOrder ?? 999) - Number(b.sortOrder ?? 999))
    });
  }

  if (req.method === 'POST' && pathname === '/api/skill-library') {
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const maxOrder = Math.max(0, ...store.workspace.skillLibrary.map((skill) => Number(skill.sortOrder) || 0));
      const skill = {
        id: newId('skill'),
        ...cleanSkill(body),
        sortOrder: Number(body.sortOrder ?? maxOrder + 1),
        createdAt: now,
        updatedAt: now
      };
      store.workspace.skillLibrary.push(skill);
      store.workspace.updatedAt = now;
      return skill;
    });
    return json(res, 201, { ok: true, skill: result });
  }

  const skillLibraryItemMatch = /^\/api\/skill-library\/([^/]+)$/.exec(pathname);
  if (skillLibraryItemMatch) {
    const skillId = decodeURIComponent(skillLibraryItemMatch[1]);
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const index = store.workspace.skillLibrary.findIndex((skill) => skill.id === skillId);
        if (index < 0) throw Object.assign(new Error('Skill 文件不存在'), { status: 404 });
        store.workspace.skillLibrary[index] = {
          ...cleanSkill(body, store.workspace.skillLibrary[index]),
          updatedAt: now
        };
        store.workspace.updatedAt = now;
        return store.workspace.skillLibrary[index];
      });
      return json(res, 200, { ok: true, skill: result });
    }
    if (req.method === 'DELETE') {
      ensureLibraryDeleteAllowed(req);
      await mutateStore((store, now) => {
        const index = store.workspace.skillLibrary.findIndex((skill) => skill.id === skillId);
        if (index < 0) throw Object.assign(new Error('Skill 文件不存在'), { status: 404 });
        store.workspace.skillLibrary.splice(index, 1);
        store.workspace.updatedAt = now;
      });
      return json(res, 200, { ok: true });
    }
  }

  if (req.method === 'GET' && pathname === '/api/prompt-library') {
    await storeQueue;
    const store = await readStore();
    return json(res, 200, {
      ok: true,
      prompts: [...store.workspace.promptLibrary].sort((a, b) => String(a.category).localeCompare(String(b.category), 'zh-CN') || String(a.name).localeCompare(String(b.name), 'zh-CN'))
    });
  }

  if (req.method === 'POST' && pathname === '/api/prompt-library') {
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const prompt = {
        id: newId('prompt'),
        ...cleanPromptTemplate(body),
        createdAt: now,
        updatedAt: now
      };
      store.workspace.promptLibrary.push(prompt);
      store.workspace.updatedAt = now;
      return prompt;
    });
    return json(res, 201, { ok: true, prompt: result });
  }

  const promptLibraryItemMatch = /^\/api\/prompt-library\/([^/]+)$/.exec(pathname);
  if (promptLibraryItemMatch) {
    const promptId = decodeURIComponent(promptLibraryItemMatch[1]);
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const index = store.workspace.promptLibrary.findIndex((prompt) => prompt.id === promptId);
        if (index < 0) throw Object.assign(new Error('提示词模板不存在'), { status: 404 });
        store.workspace.promptLibrary[index] = {
          ...cleanPromptTemplate(body, store.workspace.promptLibrary[index]),
          updatedAt: now
        };
        store.workspace.updatedAt = now;
        return store.workspace.promptLibrary[index];
      });
      return json(res, 200, { ok: true, prompt: result });
    }
    if (req.method === 'DELETE') {
      ensureLibraryDeleteAllowed(req);
      await mutateStore((store, now) => {
        const index = store.workspace.promptLibrary.findIndex((prompt) => prompt.id === promptId);
        if (index < 0) throw Object.assign(new Error('提示词模板不存在'), { status: 404 });
        store.workspace.promptLibrary.splice(index, 1);
        store.workspace.updatedAt = now;
      });
      return json(res, 200, { ok: true });
    }
  }

  if (req.method === 'POST' && pathname === '/api/projects') {
    const body = await readJson(req);
    const creatorRole = normalizeProfessionalRole(req.auth.user.professionalRole, 'screenwriter');
    const forcedGroup = professionalRoleProjectGroup(creatorRole);
    const projectGroup = forcedGroup || normalizeProjectGroup(body.group, 'production');
    const workflowType = normalizeWorkflowType(body.workflowType);
    const projectId = newId('project');
    let liveAiFolders = null;
    if (workflowType === 'live-ai') {
      liveAiFolders = await ensureLiveAiProjectFolders({ id: projectId, title: body.title || '未命名项目' });
      if (String(body.coverImageUrl || '').startsWith('/uploads/')) {
        const originalCover = path.join(UPLOAD_DIR, path.basename(body.coverImageUrl));
        try {
          await fsp.access(originalCover);
          const ext = path.extname(originalCover).toLowerCase() || '.png';
          const fileName = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}-项目封面${ext}`;
          await fsp.copyFile(originalCover, path.join(liveAiFolders.root, '图片资产', fileName));
          body.coverImageUrl = `/api/projects/${encodeURIComponent(projectId)}/live-ai/images/${encodeURIComponent(fileName)}/file`;
          await fsp.rm(originalCover, { force: true }).catch(() => {});
        } catch {}
      }
    }
    const producerUsers = forcedGroup
      ? (await listUsersPublic()).filter((user) => user.active !== false && user.professionalRole === 'producer')
      : [];
    const result = await mutateStore((store, now) => {
      const members = [
        {
          userId: req.auth.user.id,
          role: creatorRole,
          addedBy: req.auth.user.id,
          joinedAt: now
        },
        ...producerUsers
          .filter((user) => user.id !== req.auth.user.id)
          .map((user) => ({
            userId: user.id,
            role: 'producer',
            addedBy: req.auth.user.id,
            joinedAt: now
          }))
      ];
      const project = {
        id: projectId,
        ...cleanProject({ ...body, group: projectGroup }, {}),
        workflowType,
        liveAi: createEmptyLiveAiState({ id: projectId, title: body.title || '未命名项目' }),
        episodes: [],
        characters: [],
        assets: [],
        promptProfile: createEmptyProjectPromptProfile(now),
        drawVideos: [],
        drawFolders: {},
        drawDownloadHistory: {},
        drawMemberFolders: {},
        finalVideos: [],
        finalFolders: {},
        finalVersionCounters: {},
        drawFolderStates: {},
        finalFolderStates: {},
        finalCustomTypes: [],
        finalSupplementAssets: [],
        schedule: createEmptySchedule(undefined, 4, now),
        phoneProfile: {},
        ownerUserId: req.auth.user.id,
        members,
        createdAt: now,
        updatedAt: now
      };
      store.projects.push(project);
      return project;
    });
    return json(res, 201, { ok: true, project: result, summary: projectSummary(result, req.auth.user) });
  }

  const episodeCollectionMatch = /^\/api\/projects\/([^/]+)\/episodes$/.exec(pathname);
  if (episodeCollectionMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(episodeCollectionMatch[1]);
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const nextNumber = body.number || Math.max(0, ...project.episodes.map((episode) => Number(episode.number) || 0)) + 1;
      const episode = {
        id: newId('ep'),
        ...cleanEpisode({ ...body, number: nextNumber, createdByUserId: req.auth.user.id, updatedByUserId: req.auth.user.id }),
        createdAt: now,
        updatedAt: now
      };
      episode.title = String(episode.title || '').trim().slice(0, 120);
      if (!episode.title) throw Object.assign(new Error('请输入剧集名称'), { status: 400 });
      if (project.episodes.some((item) => Number(item.number) === Number(episode.number))) {
        throw Object.assign(new Error('该集数已经存在'), { status: 409 });
      }
      project.episodes.push(episode);
      project.episodes.sort((a, b) => Number(a.number) - Number(b.number));
      touchProject(project, now);
      return episode;
    });
    return json(res, 201, { ok: true, episode: result });
  }

  const episodeItemMatch = /^\/api\/projects\/([^/]+)\/episodes\/([^/]+)$/.exec(pathname);
  if (episodeItemMatch) {
    const projectId = decodeURIComponent(episodeItemMatch[1]);
    const episodeId = decodeURIComponent(episodeItemMatch[2]);
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const index = project.episodes.findIndex((episode) => episode.id === episodeId);
        if (index < 0) throw Object.assign(new Error('剧集不存在'), { status: 404 });
        const nextEpisode = { ...cleanEpisode({ ...body, updatedByUserId: req.auth.user.id }, project.episodes[index]), updatedAt: now };
        nextEpisode.title = String(nextEpisode.title || '').trim().slice(0, 120);
        if (!nextEpisode.title) throw Object.assign(new Error('请输入剧集名称'), { status: 400 });
        if (project.episodes.some((item) => item.id !== episodeId && Number(item.number) === Number(nextEpisode.number))) {
          throw Object.assign(new Error('该集数已经存在'), { status: 409 });
        }
        project.episodes[index] = nextEpisode;
        if (body.syncProjectCover === true && project.episodes[index].coverImageUrl) {
          project.coverImageUrl = project.episodes[index].coverImageUrl;
        }
        project.episodes.sort((a, b) => Number(a.number) - Number(b.number));
        touchProject(project, now);
        return project.episodes[index];
      });
      return json(res, 200, { ok: true, episode: result });
    }
    if (req.method === 'DELETE') {
      if (!isGlobalAdmin(req.auth.user)) {
        throw Object.assign(new Error('导演不能直接删除剧集，请提交管理员审批'), { status: 403 });
      }
      await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const index = project.episodes.findIndex((episode) => episode.id === episodeId);
        if (index < 0) throw Object.assign(new Error('剧集不存在'), { status: 404 });
        project.episodes.splice(index, 1);
        touchProject(project, now);
      });
      return json(res, 200, { ok: true });
    }
  }

  const episodeDeletionRequestMatch = /^\/api\/projects\/([^/]+)\/episodes\/([^/]+)\/deletion-request$/.exec(pathname);
  if (episodeDeletionRequestMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(episodeDeletionRequestMatch[1]);
    const episodeId = decodeURIComponent(episodeDeletionRequestMatch[2]);
    const body = await readJson(req);
    const users = await listUsersPublic();
    const adminUsers = users.filter((user) => user.active !== false && (user.role === 'admin' || user.permissions?.manageUsers));
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const role = projectMemberRole(project, req.auth.user.id) || normalizeProfessionalRole(req.auth.user.professionalRole, 'screenwriter');
      if (role !== 'director') {
        throw Object.assign(new Error('只有导演可以申请删除剧集'), { status: 403 });
      }
      if (episode.deleteRequest?.status === 'pending') {
        throw Object.assign(new Error('该剧集已有待管理员审批的删除申请'), { status: 409 });
      }
      const reason = normalizeString(body.reason, '').slice(0, 500);
      episode.deleteRequest = {
        status: 'pending',
        requestedByUserId: req.auth.user.id,
        requestedByName: req.auth.user.displayName || req.auth.user.username || '导演',
        requestedAt: now,
        reason,
        reviewedByUserId: '',
        reviewedAt: '',
        reviewNote: ''
      };
      touchProject(project, now);
      store.notifications = normalizeNotifications(store.notifications);
      for (const adminUser of adminUsers) {
        store.notifications.push({
          id: `notification-${crypto.randomBytes(8).toString('hex')}`,
          userId: adminUser.id,
          kind: 'episode-deletion-request',
          title: `${project.title} · 第${episode.number}集删除申请`,
          message: `${episode.deleteRequest.requestedByName} 申请删除第${episode.number}集「${episode.title}」${reason ? `，原因：${reason}` : ''}。请管理员审批。`,
          feedback: reason,
          projectId: project.id,
          projectTitle: project.title,
          episodeId: episode.id,
          episodeNumber: Number(episode.number) || 0,
          episodeTitle: episode.title || '',
          actorUserId: req.auth.user.id,
          actorName: episode.deleteRequest.requestedByName,
          createdAt: now,
          updatedAt: now,
          readAt: ''
        });
      }
      return { episodeId: episode.id, episodeNumber: episode.number, episodeTitle: episode.title, requestedByName: episode.deleteRequest.requestedByName };
    });
    return json(res, 201, { ok: true, ...result, notifiedAdmins: adminUsers.length });
  }

  const episodeDeletionReviewMatch = /^\/api\/projects\/([^/]+)\/episodes\/([^/]+)\/deletion-request\/review$/.exec(pathname);
  if (episodeDeletionReviewMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(episodeDeletionReviewMatch[1]);
    const episodeId = decodeURIComponent(episodeDeletionReviewMatch[2]);
    if (!isGlobalAdmin(req.auth.user)) {
      throw Object.assign(new Error('只有管理员可以审批剧集删除申请'), { status: 403 });
    }
    const body = await readJson(req);
    const decision = body.decision === 'approve' ? 'approve' : 'reject';
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const index = project.episodes.findIndex((episode) => episode.id === episodeId);
      if (index < 0) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const episode = project.episodes[index];
      const request = episode.deleteRequest;
      if (!request || request.status !== 'pending') {
        throw Object.assign(new Error('该剧集没有待审批的删除申请'), { status: 409 });
      }
      const requesterId = request.requestedByUserId;
      const drawVideos = normalizeDrawVideos(project.drawVideos).filter((video) => video.episodeId === episodeId);
      const finalVideos = normalizeFinalVideos(project.finalVideos).filter((video) => video.episodeId === episodeId);
      if (decision === 'approve') {
        project.episodes.splice(index, 1);
        project.drawVideos = normalizeDrawVideos(project.drawVideos).filter((video) => video.episodeId !== episodeId);
        project.finalVideos = normalizeFinalVideos(project.finalVideos).filter((video) => video.episodeId !== episodeId);
        project.finalReviewComments = normalizeFinalReviewComments(project.finalReviewComments).filter((comment) => comment.episodeId !== episodeId);
        project.drawFolderStates = normalizeFolderUploadStates(project.drawFolderStates);
        project.finalFolderStates = normalizeFolderUploadStates(project.finalFolderStates);
        delete project.drawFolderStates[episodeId];
        project.drawMemberFolders = normalizeDrawMemberFolders(project.drawMemberFolders);
        delete project.drawMemberFolders[episodeId];
        for (const key of Object.keys(project.finalFolderStates)) {
          if (key.endsWith(`:${episodeId}`) || key === episodeId) delete project.finalFolderStates[key];
        }
      } else {
        episode.deleteRequest = {
          ...request,
          status: 'rejected',
          reviewedByUserId: req.auth.user.id,
          reviewedAt: now,
          reviewNote: normalizeString(body.note, '').slice(0, 500)
        };
        touchProject(project, now);
      }
      store.notifications = normalizeNotifications(store.notifications).filter((notification) => !(notification.kind === 'episode-deletion-request' && notification.episodeId === episodeId));
      if (requesterId) {
        store.notifications.push({
          id: `notification-${crypto.randomBytes(8).toString('hex')}`,
          userId: requesterId,
          kind: decision === 'approve' ? 'episode-deletion-approved' : 'episode-deletion-rejected',
          title: `${project.title} · 第${episode.number}集删除申请${decision === 'approve' ? '已通过' : '被拒绝'}`,
          message: decision === 'approve'
            ? `管理员已同意删除第${episode.number}集「${episode.title}」。`
            : `管理员拒绝删除第${episode.number}集「${episode.title}」${body.note ? `，原因：${body.note}` : ''}。`,
          projectId: project.id,
          projectTitle: project.title,
          episodeId: episode.id,
          episodeNumber: Number(episode.number) || 0,
          episodeTitle: episode.title || '',
          actorUserId: req.auth.user.id,
          actorName: req.auth.user.displayName || req.auth.user.username || '管理员',
          createdAt: now,
          updatedAt: now,
          readAt: ''
        });
      }
      return {
        decision,
        drawFiles: drawVideos.map((video) => resolveDrawVideoPath(video)),
        finalFiles: finalVideos.map((video) => resolveFinalFilmPath(video))
      };
    });
    await Promise.all([...removed.drawFiles, ...removed.finalFiles].map((filePath) => fsp.rm(filePath, { force: true }).catch(() => {})));
    return json(res, 200, { ok: true, decision: removed.decision });
  }

  const characterCollectionMatch = /^\/api\/projects\/([^/]+)\/characters$/.exec(pathname);
  if (characterCollectionMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(characterCollectionMatch[1]);
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const character = {
        id: newId('char'),
        ...cleanCharacter(body),
        createdAt: now,
        updatedAt: now
      };
      project.characters.push(character);
      for (const [imageIndex, imageUrl] of (character.imageUrls || []).entries()) {
        project.assets.push({
          id: newId('asset'),
          name: `${character.name} · ${imageIndex === 0 ? '主参考' : `造型 ${imageIndex + 1}`}`,
          category: '人物',
          characterId: character.id,
          imageUrl,
          notes: imageIndex === 0 ? '创建人物档案时自动生成的主参考图。' : '创建人物档案时上传的多角度 / 多服装参考图。',
          episodeIds: character.episodeIds,
          tags: [imageIndex === 0 ? '角色主参考' : '角色造型参考'],
          uploadedByUserId: req.auth.user.id,
          updatedByUserId: req.auth.user.id,
          createdAt: now,
          updatedAt: now
        });
      }
      touchProject(project, now);
      return character;
    });
    return json(res, 201, { ok: true, character: result });
  }

  const characterImageMatch = /^\/api\/projects\/([^/]+)\/characters\/([^/]+)\/images$/.exec(pathname);
  if (characterImageMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(characterImageMatch[1]);
    const characterId = decodeURIComponent(characterImageMatch[2]);
    const body = await readJson(req);
    const imageUrl = normalizeString(body.imageUrl, '');
    if (!imageUrl) return apiError(res, 400, '缺少图片地址');
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const character = project.characters.find((item) => item.id === characterId);
      if (!character) throw Object.assign(new Error('人物不存在'), { status: 404 });
      const remaining = (character.imageUrls || []).filter((url) => url !== imageUrl);
      character.imageUrls = remaining;
      if (character.primaryImageUrl === imageUrl || !remaining.includes(character.primaryImageUrl)) {
        character.primaryImageUrl = remaining[0] || '';
      }
      const removedAssets = project.assets.filter((asset) => asset.characterId === characterId && asset.imageUrl === imageUrl);
      const removedAssetIds = new Set(removedAssets.map((asset) => asset.id));
      project.assets = project.assets.filter((asset) => !removedAssetIds.has(asset.id));
      if (removedAssetIds.size) {
        project.episodes.forEach((episode) => {
          episode.assetIds = (episode.assetIds || []).filter((id) => !removedAssetIds.has(id));
        });
      }
      character.updatedAt = now;
      touchProject(project, now);
      return character;
    });
    return json(res, 200, { ok: true, character: result });
  }

  const characterItemMatch = /^\/api\/projects\/([^/]+)\/characters\/([^/]+)$/.exec(pathname);
  if (characterItemMatch) {
    const projectId = decodeURIComponent(characterItemMatch[1]);
    const characterId = decodeURIComponent(characterItemMatch[2]);
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const index = project.characters.findIndex((character) => character.id === characterId);
        if (index < 0) throw Object.assign(new Error('人物不存在'), { status: 404 });
        const previous = project.characters[index];
        const next = { ...cleanCharacter(body, previous), updatedAt: now };
        project.characters[index] = next;
        for (const [imageIndex, imageUrl] of (next.imageUrls || []).entries()) {
          const existingAsset = project.assets.find((asset) => asset.characterId === next.id && asset.imageUrl === imageUrl);
          if (!existingAsset) {
            project.assets.push({
              id: newId('asset'),
              name: `${next.name} · ${imageIndex === 0 ? '主参考' : `造型 ${imageIndex + 1}`}`,
              category: '人物',
              characterId: next.id,
              imageUrl,
              notes: imageIndex === 0 ? '人物主参考图。' : '人物多角度 / 多服装参考图。',
              episodeIds: next.episodeIds,
              tags: [imageIndex === 0 ? '角色主参考' : '角色造型参考'],
              uploadedByUserId: req.auth.user.id,
              updatedByUserId: req.auth.user.id,
              createdAt: now,
              updatedAt: now
            });
          }
        }
        touchProject(project, now);
        return project.characters[index];
      });
      return json(res, 200, { ok: true, character: result });
    }
    if (req.method === 'DELETE') {
      await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const index = project.characters.findIndex((character) => character.id === characterId);
        if (index < 0) throw Object.assign(new Error('人物不存在'), { status: 404 });
        project.characters.splice(index, 1);
        project.episodes.forEach((episode) => {
          episode.characterIds = (episode.characterIds || []).filter((id) => id !== characterId);
        });
        project.assets.forEach((asset) => {
          if (asset.characterId === characterId) asset.characterId = null;
        });
        touchProject(project, now);
      });
      return json(res, 200, { ok: true });
    }
  }

  const assetCollectionMatch = /^\/api\/projects\/([^/]+)\/assets$/.exec(pathname);
  if (assetCollectionMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(assetCollectionMatch[1]);
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const asset = {
        id: newId('asset'),
        ...cleanAsset({ ...body, uploadedByUserId: req.auth.user.id, updatedByUserId: req.auth.user.id }),
        createdAt: now,
        updatedAt: now
      };
      if (!asset.imageUrl) throw Object.assign(new Error('请先上传图片'), { status: 400 });
      project.assets.push(asset);
      touchProject(project, now);
      return asset;
    });
    return json(res, 201, { ok: true, asset: result });
  }

  const assetExportMatch = /^\/api\/projects\/([^/]+)\/assets\/export\.zip$/.exec(pathname);
  if (assetExportMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(assetExportMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const assets = [...(project.assets || [])].sort((a, b) => (
      String(a.category || '').localeCompare(String(b.category || ''), 'zh-CN')
      || String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN')
    ));
    const exportable = [];
    for (const asset of assets) {
      const imageUrl = String(asset.imageUrl || '');
      if (!imageUrl.startsWith('/uploads/')) continue;
      const storedName = decodeURIComponent(path.basename(imageUrl.split('?')[0]));
      const filePath = path.join(UPLOAD_DIR, storedName);
      try {
        const stat = await fsp.stat(filePath);
        if (!stat.isFile() || stat.size <= 0) continue;
        exportable.push({ asset, filePath });
      } catch {
        // Missing image files are omitted from the package.
      }
    }
    if (!exportable.length) return apiError(res, 404, '当前项目没有可导出的图片资产');

    const workbook = buildXlsx([{
      name: '资产清单',
      widths: [42, 18],
      rows: [
        ['资产名称', '资产类型'],
        ...exportable.map(({ asset }) => [asset.name || '未命名资产', asset.category || '其他'])
      ]
    }]);
    const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'znee-assets-export-'));
    const zipPath = path.join(tempDir, 'asset-library.zip');
    try {
      const writer = new StreamingZipWriter(zipPath);
      await writer.addBuffer('资产清单.xlsx', workbook);
      const usedNames = new Set();
      for (const { asset, filePath } of exportable) {
        const category = sanitizeSegment(asset.category || '其他', '其他');
        const extension = path.extname(filePath).toLowerCase() || '.bin';
        const baseName = sanitizeSegment(asset.name || path.basename(filePath, extension), '未命名资产');
        const entryName = uniqueName(`${category}/${baseName}${extension}`, usedNames);
        await writer.addFile(entryName, filePath, new Date(asset.updatedAt || asset.createdAt || Date.now()));
      }
      await writer.finish();
      const stat = await fsp.stat(zipPath);
      const asciiName = `asset-library-${new Date().toISOString().slice(0, 10)}.zip`;
      const utf8Name = encodeURIComponent(`${project.title}-图片资产库.zip`);
      res.writeHead(200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`,
        'Content-Length': stat.size,
        'Cache-Control': 'no-store'
      });
      const stream = fs.createReadStream(zipPath);
      stream.pipe(res);
      const cleanup = () => fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      res.once('finish', cleanup);
      res.once('close', cleanup);
      return;
    } catch (error) {
      await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
  }

  const assetItemMatch = /^\/api\/projects\/([^/]+)\/assets\/([^/]+)$/.exec(pathname);
  if (assetItemMatch) {
    const projectId = decodeURIComponent(assetItemMatch[1]);
    const assetId = decodeURIComponent(assetItemMatch[2]);
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const index = project.assets.findIndex((asset) => asset.id === assetId);
        if (index < 0) throw Object.assign(new Error('资产不存在'), { status: 404 });
        project.assets[index] = { ...cleanAsset({ ...body, updatedByUserId: req.auth.user.id }, project.assets[index]), updatedAt: now };
        touchProject(project, now);
        return project.assets[index];
      });
      return json(res, 200, { ok: true, asset: result });
    }
    if (req.method === 'DELETE') {
      await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const index = project.assets.findIndex((asset) => asset.id === assetId);
        if (index < 0) throw Object.assign(new Error('资产不存在'), { status: 404 });
        project.assets.splice(index, 1);
        project.episodes.forEach((episode) => {
          episode.assetIds = (episode.assetIds || []).filter((id) => id !== assetId);
        });
        touchProject(project, now);
      });
      return json(res, 200, { ok: true });
    }
  }

  const projectTeamMatch = /^\/api\/projects\/([^/]+)\/team$/.exec(pathname);
  if (projectTeamMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(projectTeamMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const myRole = projectMemberRole(project, req.auth.user.id);
    const pending = store.invitations.filter((invitation) => invitation.projectId === projectId && invitation.status === 'pending');
    const userIds = [...new Set([
      project.ownerUserId,
      ...project.members.map((member) => member.userId),
      ...pending.flatMap((invitation) => [invitation.fromUserId, invitation.toUserId])
    ].filter(Boolean))];
    const users = await getUsersByIds(userIds);
    const usersById = new Map(users.map((user) => [user.id, user]));
    return json(res, 200, {
      ok: true,
      myRole,
      myRoleLabel: professionalRoleLabel(req.auth.user.professionalRole) || projectRoleLabel(myRole),
      canManage: project.ownerUserId === req.auth.user.id || canManageProjectTeam(myRole) || canViewAllProjects(req.auth.user),
      ownerUserId: project.ownerUserId,
      members: project.members.map((member) => ({
        ...member,
        isOwner: member.userId === project.ownerUserId,
        roleLabel: professionalRoleLabel(usersById.get(member.userId)?.professionalRole) || projectRoleLabel(member.role),
        user: usersById.get(member.userId) || null
      })),
      invitations: pending.map((invitation) => invitationView(invitation, project, usersById))
    });
  }

  const collaboratorsSearchMatch = /^\/api\/projects\/([^/]+)\/collaborators\/search$/.exec(pathname);
  if (collaboratorsSearchMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(collaboratorsSearchMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    ensureTeamManager(project, req.auth.user);
    const excludeIds = new Set([
      project.ownerUserId,
      ...project.members.map((member) => member.userId),
      ...store.invitations
        .filter((invitation) => invitation.projectId === projectId && invitation.status === 'pending')
        .map((invitation) => invitation.toUserId)
    ]);
    const users = await searchUsersByUsername(req.query.get('q'), [...excludeIds]);
    return json(res, 200, { ok: true, users });
  }

  const projectInvitationsMatch = /^\/api\/projects\/([^/]+)\/invitations$/.exec(pathname);
  if (projectInvitationsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(projectInvitationsMatch[1]);
    const body = await readJson(req);
    const target = await getUserAccessInfoById(body.userId);
    if (!target || !target.active || !target.permissions?.view || !target.permissions?.edit) {
      throw Object.assign(new Error('该用户当前不可加入协作'), { status: 400 });
    }
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      ensureTeamManager(project, req.auth.user);
      if (project.members.some((member) => member.userId === target.id)) {
        throw Object.assign(new Error('该用户已经是项目成员'), { status: 409 });
      }
      if (store.invitations.some((invitation) => invitation.projectId === projectId && invitation.toUserId === target.id && invitation.status === 'pending')) {
        throw Object.assign(new Error('已经向该用户发送过待处理邀请'), { status: 409 });
      }
      const invitation = {
        id: newId('invite'),
        projectId,
        fromUserId: req.auth.user.id,
        toUserId: target.id,
        role: normalizeProfessionalRole(target.professionalRole, 'screenwriter'),
        status: 'pending',
        createdAt: now,
        respondedAt: null
      };
      store.invitations.push(invitation);
      return invitation;
    });
    return json(res, 201, { ok: true, invitation: result });
  }

  const projectInvitationMatch = /^\/api\/projects\/([^/]+)\/invitations\/([^/]+)$/.exec(pathname);
  if (projectInvitationMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(projectInvitationMatch[1]);
    const invitationId = decodeURIComponent(projectInvitationMatch[2]);
    await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      ensureTeamManager(project, req.auth.user);
      const invitation = store.invitations.find((item) => item.id === invitationId && item.projectId === projectId);
      if (!invitation || invitation.status !== 'pending') {
        throw Object.assign(new Error('待处理邀请不存在'), { status: 404 });
      }
      invitation.status = 'cancelled';
      invitation.respondedAt = now;
    });
    return json(res, 200, { ok: true });
  }

  const projectMemberMatch = /^\/api\/projects\/([^/]+)\/members\/([^/]+)$/.exec(pathname);
  if (projectMemberMatch && (req.method === 'PATCH' || req.method === 'DELETE')) {
    const projectId = decodeURIComponent(projectMemberMatch[1]);
    const memberId = decodeURIComponent(projectMemberMatch[2]);
    const body = req.method === 'PATCH' ? await readJson(req) : {};
    const targetAccess = req.method === 'PATCH' ? await getUserAccessInfoById(memberId) : null;
    if (req.method === 'PATCH' && !targetAccess) throw Object.assign(new Error('用户不存在'), { status: 404 });
    await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      ensureTeamManager(project, req.auth.user);
      if (memberId === project.ownerUserId) {
        throw Object.assign(new Error('不能移除项目创建者'), { status: 400 });
      }
      const member = project.members.find((item) => item.userId === memberId);
      if (!member) throw Object.assign(new Error('项目成员不存在'), { status: 404 });
      if (req.method === 'DELETE') {
        project.members = project.members.filter((item) => item.userId !== memberId);
        touchProject(project, now);
        return;
      }
      member.role = normalizeProfessionalRole(targetAccess.professionalRole, 'screenwriter');
      touchProject(project, now);
    });
    return json(res, 200, { ok: true });
  }

  const projectScheduleMatch = /^\/api\/projects\/([^/]+)\/schedule$/.exec(pathname);
  if (projectScheduleMatch && (req.method === 'GET' || req.method === 'PUT')) {
    const projectId = decodeURIComponent(projectScheduleMatch[1]);
    if (req.method === 'GET') {
      await storeQueue;
      const store = await readStore();
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      return json(res, 200, { ok: true, schedule: project.schedule });
    }
    const body = await readJson(req);
    const result = await mutateStore(async (store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const schedule = normalizeSchedule(body, now);
      const memberIds = new Set(project.members.map((member) => member.userId));
      const historicalCreditEditorIds = new Set((project.schedule?.creditEntries || []).map((entry) => entry.editorUserId).filter(Boolean));
      const historicalEditingEditorIds = new Set((project.schedule?.editingEntries || []).map((entry) => entry.editorUserId).filter(Boolean));
      const memberUsers = await getUsersByIds([...memberIds]);
      const memberNames = new Map(memberUsers.map((user) => [user.id, user.displayName || user.username]));
      for (const entry of schedule.creditEntries) {
        if (entry.editorUserId && !memberIds.has(entry.editorUserId) && !historicalCreditEditorIds.has(entry.editorUserId)) {
          throw Object.assign(new Error('积分消耗记录中的编辑人不属于当前项目团队'), { status: 400 });
        }
        if (entry.editorUserId && memberNames.has(entry.editorUserId)) {
          entry.editorName = memberNames.get(entry.editorUserId);
        }
      }
      for (const entry of schedule.editingEntries) {
        if (entry.editorUserId && !memberIds.has(entry.editorUserId) && !historicalEditingEditorIds.has(entry.editorUserId)) {
          throw Object.assign(new Error('剪辑消耗记录中的编辑人不属于当前项目团队'), { status: 400 });
        }
        if (entry.editorUserId && memberNames.has(entry.editorUserId)) {
          entry.editorName = memberNames.get(entry.editorUserId);
        }
      }
      project.schedule = schedule;
      touchProject(project, now);
      return project.schedule;
    });
    return json(res, 200, { ok: true, schedule: result });
  }

  const projectScheduleExportMatch = /^\/api\/projects\/([^/]+)\/schedule\/export\.xlsx$/.exec(pathname);
  if (projectScheduleExportMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(projectScheduleExportMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    if (!canExportScheduleReport(req.auth.user, project)) {
      throw Object.assign(new Error('当前身份不能导出项目排期 Excel'), { status: 403 });
    }
    const schedule = normalizeSchedule(project.schedule || {}, project.schedule?.updatedAt || new Date().toISOString());
    const group = normalizeProjectGroup(project.group, 'production');
    const creditTitle = group === 'technology' ? '算力消耗' : group === 'operations' ? '积分消耗与资源成本' : '积分消耗';
    const platformLabel = group === 'technology' ? '模型 / 算力平台' : group === 'operations' ? '渠道 / 资源平台' : '生成平台';
    const pointsLabel = group === 'technology' ? '算力单位' : '积分消耗';
    const costLabel = group === 'technology' || group === 'operations' ? '费用' : '换算人民币';
    const workTitle = group === 'production' ? '剪辑消耗' : '人员工作时长';
    const workDurationLabel = group === 'production' ? '剪辑时长（小时）' : '工作时长（小时）';
    const weekdays = WEEKDAY_LABELS;
    const scheduleRows = [['日期', '星期', '阶段', '节点 / 交付物', '备注']];
    for (const day of schedule.days) {
      const date = new Date(`${day.date}T00:00:00Z`);
      scheduleRows.push([
        day.date,
        weekdays[date.getUTCDay()] || '',
        (day.stages?.length ? day.stages : [day.stage]).filter(Boolean).map((stage) => SCHEDULE_STAGE_LABELS[stage] || stage).join(' / ') || '未排期',
        day.detail || '',
        day.note || ''
      ]);
    }
    const creditEntries = [...(schedule.creditEntries || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.platform).localeCompare(String(b.platform), 'zh-CN'));
    const creditRows = [['日期', '编辑人', platformLabel, pointsLabel, costLabel, '工作小时', '备注']];
    for (const entry of creditEntries) {
      creditRows.push([entry.date, entry.editorName || '未指定', entry.platform || '', Number(entry.points) || 0, Number(entry.rmb) || 0, Number(entry.hours) || 0, entry.note || '']);
    }
    const platformMap = new Map();
    for (const entry of creditEntries) {
      const platform = entry.platform || '未指定平台';
      const current = platformMap.get(platform) || { platform, points: 0, rmb: 0, hours: 0, count: 0 };
      current.points += Number(entry.points) || 0;
      current.rmb += Number(entry.rmb) || 0;
      current.hours += Number(entry.hours) || 0;
      current.count += 1;
      platformMap.set(platform, current);
    }
    const platformRows = [[platformLabel, `${pointsLabel}合计`, costLabel, '工作小时', '记录数']];
    for (const item of [...platformMap.values()].sort((a, b) => b.points - a.points || a.platform.localeCompare(b.platform, 'zh-CN'))) {
      platformRows.push([item.platform, item.points, item.rmb, item.hours, item.count]);
    }
    const editingEntries = [...(schedule.editingEntries || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const editingRows = [['日期', '项目成员', workDurationLabel, '备注']];
    for (const entry of editingEntries) {
      editingRows.push([entry.date, entry.editorName || '未指定', Number(entry.hours) || 0, entry.note || '']);
    }
    const combinedRows = [
      [`项目：${project.title}`],
      [`项目进展：${normalizeProjectProgressTag(project.progressTag, '剧本编写中')}`],
      [],
      ['一、项目排期'],
      ...scheduleRows,
      [],
      [`二、${creditTitle}`],
      ...creditRows,
      [],
      [`三、${workTitle}`],
      ...editingRows
    ];
    const workbook = buildXlsx([
      { name: '总表', widths: [18, 18, 24, 40, 32, 16, 16, 36], rows: combinedRows },
      { name: '项目排期', widths: [14, 12, 24, 40, 32], rows: scheduleRows },
      { name: creditTitle, widths: [14, 18, 24, 14, 16, 14, 36], rows: creditRows },
      { name: `${pointsLabel}汇总`, widths: [24, 16, 16, 14, 12], rows: platformRows },
      { name: workTitle, widths: [14, 18, 20, 40], rows: editingRows }
    ]);
    const asciiName = `schedule-${new Date().toISOString().slice(0, 10)}.xlsx`;
    const utf8Name = encodeURIComponent(`${project.title}-项目排期与消耗.xlsx`);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`,
      'Content-Length': workbook.length,
      'Cache-Control': 'no-store'
    });
    return res.end(workbook);
  }

  const scriptImportAnalyzeMatch = /^\/api\/projects\/([^/]+)\/script-import\/analyze$/.exec(pathname);
  if (scriptImportAnalyzeMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(scriptImportAnalyzeMatch[1]);
    await storeQueue;
    const store = await readStore();
    getProjectOrThrow(store, projectId, req.auth.user);
    const body = await readJson(req);
    const extracted = await extractScriptFileText(body.filename, body.dataBase64);
    let raw = null;
    let model = '';
    let warning = '';
    let provider = 'ollama';
    const numberedEpisodes = extractNumberedEpisodeSections(extracted.text);
    const longScript = numberedEpisodes.length >= 20;
    try {
      if (longScript) {
        raw = buildHybridLongScriptAnalysis(extracted.text, extracted.filename, numberedEpisodes);
        model = 'local-hybrid';
        provider = 'hybrid';
      } else {
        const result = await analyzeScriptWithOllama(extracted.text, extracted.filename);
        raw = result.raw;
        model = result.model;
      }
    } catch (error) {
      warning = `${error.message}。已使用本地规则完成基础分段，人物和道具需要人工补充。`;
      if (longScript) raw = { episodes: numberedEpisodes };
      provider = 'fallback';
    }
    const analysis = normalizeImportedAnalysis(raw, { text: extracted.text, filename: extracted.filename });
    return json(res, 200, {
      ok: true,
      provider,
      model,
      warning,
      longScript,
      filename: extracted.filename,
      textLength: extracted.text.length,
      analysis
    });
  }

  const scriptImportApplyMatch = /^\/api\/projects\/([^/]+)\/script-import\/apply$/.exec(pathname);
  if (scriptImportApplyMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(scriptImportApplyMatch[1]);
    const body = await readJson(req);
    const analysis = normalizeImportedAnalysis(body.analysis, { filename: body.filename || '导入剧本.txt' });
    const replaceEpisodes = Boolean(body.replaceEpisodes);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const characterIdsByName = new Map();
      const sceneIdsByName = new Map();
      const assetIdsByName = new Map();
      const episodeIdsByNumber = new Map();
      if (replaceEpisodes) {
        project.episodes = [];
      } else {
        project.episodes = project.episodes.filter((episode) => {
          const script = String(episode.script || '').trim();
          const prompts = String(episode.videoPrompts || '').trim();
          const logline = String(episode.logline || '').trim();
          return script.length > 20 || prompts.length > 20 || logline.length > 10;
        });
      }

      for (const imported of analysis.characters) {
        let character = project.characters.find((item) => String(item.name).toLowerCase() === imported.name.toLowerCase());
        if (!character) {
          character = {
            id: newId('char'),
            ...cleanCharacter(imported),
            createdAt: now,
            updatedAt: now
          };
          project.characters.push(character);
        } else {
          character = {
            ...character,
            ...cleanCharacter({
              ...character,
              role: character.role || imported.role,
              age: character.age || imported.age,
              description: character.description || imported.description,
              visualNotes: character.visualNotes || imported.visualNotes,
              tags: [...new Set([...(character.tags || []), ...imported.tags])]
            }, character),
            updatedAt: now
          };
          const index = project.characters.findIndex((item) => item.id === character.id);
          project.characters[index] = character;
        }
        characterIdsByName.set(imported.name.toLowerCase(), character.id);
      }

      for (const scene of analysis.scenes) {
        let asset = project.assets.find((item) => item.category === '场景' && String(item.name).toLowerCase() === scene.name.toLowerCase());
        if (!asset) {
          asset = {
            id: newId('asset'),
            name: scene.name,
            category: '场景',
            characterId: null,
            imageUrl: '',
            notes: scene.description,
            episodeIds: [],
            tags: [...new Set(['剧本导入', ...scene.tags])],
            uploadedByUserId: req.auth.user.id,
            updatedByUserId: req.auth.user.id,
            createdAt: now,
            updatedAt: now
          };
          project.assets.push(asset);
        } else {
          asset.notes = asset.notes || scene.description;
          asset.tags = [...new Set([...(asset.tags || []), '剧本导入', ...scene.tags])];
          asset.updatedAt = now;
        }
        sceneIdsByName.set(scene.name.toLowerCase(), asset.id);
      }

      for (const prop of analysis.props) {
        let asset = project.assets.find((item) => item.category === '道具' && String(item.name).toLowerCase() === prop.name.toLowerCase());
        if (!asset) {
          asset = {
            id: newId('asset'),
            name: prop.name,
            category: '道具',
            characterId: null,
            imageUrl: '',
            notes: prop.description,
            episodeIds: [],
            tags: [...new Set(['剧本导入', ...prop.tags])],
            uploadedByUserId: req.auth.user.id,
            updatedByUserId: req.auth.user.id,
            createdAt: now,
            updatedAt: now
          };
          project.assets.push(asset);
        } else {
          asset.notes = asset.notes || prop.description;
          asset.tags = [...new Set([...(asset.tags || []), '剧本导入', ...prop.tags])];
          asset.updatedAt = now;
        }
        assetIdsByName.set(prop.name.toLowerCase(), asset.id);
      }

      for (const imported of analysis.episodes) {
        let episode = project.episodes.find((item) => Number(item.number) === Number(imported.number));
        const episodeText = String(imported.script || '');
        const characterIds = imported.characterNames.map((name) => characterIdsByName.get(name.toLowerCase())).filter(Boolean);
        if (!characterIds.length) {
          for (const [name, id] of characterIdsByName) {
            if (episodeText.includes(name) && !characterIds.includes(id)) characterIds.push(id);
          }
        }
        const sceneIds = analysis.scenes
          .filter((scene) => imported.sceneNames.some((name) => name.toLowerCase() === scene.name.toLowerCase()) || episodeText.includes(scene.name))
          .map((scene) => sceneIdsByName.get(scene.name.toLowerCase()))
          .filter(Boolean);
        const propAssetIds = imported.propNames.map((name) => assetIdsByName.get(name.toLowerCase())).filter(Boolean);
        if (!propAssetIds.length) {
          for (const [name, id] of assetIdsByName) {
            if (episodeText.includes(name) && !propAssetIds.includes(id)) propAssetIds.push(id);
          }
        }
        const assetIds = [...new Set([...sceneIds, ...propAssetIds])];
        if (!episode) {
          episode = {
            id: newId('ep'),
            ...cleanEpisode({ ...imported, createdByUserId: req.auth.user.id, updatedByUserId: req.auth.user.id }),
            characterIds,
            assetIds,
            createdAt: now,
            updatedAt: now
          };
          project.episodes.push(episode);
        } else {
          episode = {
            ...episode,
            ...cleanEpisode({
              ...episode,
              title: imported.title || episode.title,
              logline: imported.logline || episode.logline,
              script: imported.script || episode.script,
              videoPrompts: imported.videoPrompts || episode.videoPrompts,
              keyBeats: imported.keyBeats.length ? imported.keyBeats : episode.keyBeats,
              nextActions: imported.nextActions.length ? imported.nextActions : episode.nextActions,
              updatedByUserId: req.auth.user.id,
              characterIds: [...new Set([...(episode.characterIds || []), ...characterIds])],
              assetIds: [...new Set([...(episode.assetIds || []), ...assetIds])]
            }, episode),
            updatedAt: now
          };
          const index = project.episodes.findIndex((item) => item.id === episode.id);
          project.episodes[index] = episode;
        }
        episodeIdsByNumber.set(episode.number, episode.id);
      }
      project.episodes.sort((a, b) => Number(a.number) - Number(b.number));
      project.episodes.forEach((episode, index) => {
        episode.number = index + 1;
      });

      const importedProject = analysis.project;
      if (!project.title || project.title === '未命名项目') project.title = importedProject.title || project.title;
      project.logline = project.logline || importedProject.logline;
      project.synopsis = project.synopsis || importedProject.synopsis;
      project.genre = project.genre || importedProject.genre;
      project.visualStyle = project.visualStyle || importedProject.visualStyle;
      project.promptProfile = {
        ...(project.promptProfile || {}),
        ...Object.fromEntries(Object.entries(analysis.prompts).filter(([, value]) => value))
      };
      touchProject(project, now);
      return {
        episodeIds: [...episodeIdsByNumber.values()],
        episodes: analysis.episodes.length,
        characters: analysis.characters.length,
        scenes: analysis.scenes.length,
        props: analysis.props.length
      };
    });
    return json(res, 200, { ok: true, ...result });
  }

  const drawAssetsMatch = /^\/api\/projects\/([^/]+)\/draw-assets$/.exec(pathname);
  if (drawAssetsMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(drawAssetsMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const episodes = [...project.episodes].sort((a, b) => Number(a.number) - Number(b.number));
    const visibleEpisodes = episodes.filter((episode) => !project.drawFolders?.[episode.id]?.deleted);
    const users = await listUsersPublic();
    const videos = normalizeDrawVideos(project.drawVideos);
    const memberFoldersByEpisode = Object.fromEntries(visibleEpisodes.map((episode) => [episode.id, drawEpisodeMemberFolders(project, episode.id, users, videos)]));
    const storage = await getDrawStorageState(project, visibleEpisodes, memberFoldersByEpisode);
    const canDelete = canDeleteDrawFolders(req.auth.user);
    const myMemberRole = drawMemberRoleForUser(project, req.auth.user);
    const finalizedEpisodeIds = new Set(normalizeFinalVideos(project.finalVideos).map((video) => video.episodeId));
    const folderStates = normalizeFolderUploadStates(project.drawFolderStates);
    const downloadHistory = normalizeDrawDownloadHistory(project.drawDownloadHistory)[req.auth.user.id] || {};
    return json(res, 200, {
      ok: true,
      storage: {
        mode: storage.storage,
        externalAvailable: storage.externalAvailable,
        externalPath: DRAW_VIDEO_EXTERNAL_DIR,
        localFallback: true
      },
      canDelete,
      totalVideos: videos.length,
      folders: visibleEpisodes.map((episode) => {
        const episodeVideos = videos.filter((video) => video.episodeId === episode.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        const unreadVideos = episodeVideos.filter((video) => (video.unreadFor || []).includes(req.auth.user.id));
        const downloadRecord = downloadHistory[episode.id] || {};
        const downloadedVideoIds = new Set(downloadRecord.videoIds || []);
        const downloadedForUser = episodeVideos.length > 0 && episodeVideos.every((video) => downloadedVideoIds.has(video.id));
        return {
          episodeId: episode.id,
          episodeNumber: episode.number,
          episodeTitle: episode.title,
          folderName: drawEpisodeFolderName(episode),
          videoCount: episodeVideos.length,
          hasNew: unreadVideos.length > 0,
          newVideoCount: unreadVideos.length,
          uploadState: folderStates[episode.id]?.status || 'pending',
          hasFinalFilm: finalizedEpisodeIds.has(episode.id),
          downloadedForUser,
          downloadedAt: downloadRecord.downloadedAt || '',
          memberFolders: (memberFoldersByEpisode[episode.id] || []).map((definition) => {
            const folderVideos = episodeVideos.filter((video) => video.folderUserId === definition.userId);
            return {
              ...definition,
              videoCount: folderVideos.length,
              canUpload: canUploadDrawMemberFolder(req.auth.user, project, definition.userId),
              hasNew: folderVideos.some((video) => (video.unreadFor || []).includes(req.auth.user.id)),
              videos: folderVideos.map((video) => drawVideoView(project.id, video, { canDelete: canDeleteDrawVideo(req.auth.user, project, video) }))
            };
          }),
          canAddMemberFolder: Boolean(myMemberRole) && !(memberFoldersByEpisode[episode.id] || []).some((folder) => folder.userId === req.auth.user.id),
          myMemberFolderExists: (memberFoldersByEpisode[episode.id] || []).some((folder) => folder.userId === req.auth.user.id),
          myMemberRoleLabel: myMemberRole === 'director' ? '导演' : myMemberRole === 'gacha' ? '抽卡' : '',
          unassignedVideos: episodeVideos.filter((video) => !video.folderUserId).map((video) => drawVideoView(project.id, video, { canDelete: canDeleteDrawVideo(req.auth.user, project, video) })),
          videos: episodeVideos.map((video) => drawVideoView(project.id, video, { canDelete: canDeleteDrawVideo(req.auth.user, project, video) }))
        };
      })
    });
  }

  const drawMemberFolderCreateMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/folders\/([^/]+)\/member-folders$/.exec(pathname);
  if (drawMemberFolderCreateMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(drawMemberFolderCreateMatch[1]);
    const episodeId = decodeURIComponent(drawMemberFolderCreateMatch[2]);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const role = drawMemberRoleForUser(project, req.auth.user);
      if (!role) throw Object.assign(new Error('只有抽卡老师或导演可以创建个人素材文件夹'), { status: 403 });
      project.drawMemberFolders = normalizeDrawMemberFolders(project.drawMemberFolders);
      const episodeFolders = project.drawMemberFolders[episodeId] || [];
      const hasLegacyFolder = normalizeDrawVideos(project.drawVideos).some((video) => video.episodeId === episodeId && video.folderUserId === req.auth.user.id);
      if (episodeFolders.some((folder) => folder.userId === req.auth.user.id) || hasLegacyFolder) {
        throw Object.assign(new Error('你已经创建过本集的个人文件夹，不能重复添加'), { status: 409 });
      }
      const folder = {
        id: newId('draw-member'),
        userId: req.auth.user.id,
        name: req.auth.user.displayName || req.auth.user.username || '成员',
        role,
        folderName: drawMemberFolderNameFor(req.auth.user, role),
        createdAt: now
      };
      project.drawMemberFolders[episodeId] = [...episodeFolders, folder];
      touchProject(project, now);
      return { folder, episode: { id: episode.id, number: episode.number, title: episode.title } };
    });
    const baseDir = (await getAvailableExternalDrawBase()) || DRAW_VIDEO_LOCAL_BASE;
    await ensureDrawEpisodeDirectory(projectId, result.episode, baseDir, [result.folder]).catch(() => {});
    return json(res, 201, { ok: true, folder: result.folder });
  }

  const drawUploadMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/upload$/.exec(pathname);
  if (drawUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(drawUploadMatch[1]);
    const episodeId = String(req.query.get('episodeId') || '');
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const episode = project.episodes.find((item) => item.id === episodeId);
    if (!episode) return apiError(res, 404, '剧集不存在');
    const folderUserId = String(req.query.get('folderUserId') || '');
    const users = await listUsersPublic();
    const memberFolder = folderUserId
      ? drawEpisodeMemberFolders(project, episode.id, users, normalizeDrawVideos(project.drawVideos)).find((item) => item.userId === folderUserId)
      : null;
    if (folderUserId && !memberFolder) return apiError(res, 400, '成员文件夹不存在或该成员不是抽卡/导演');
    if (!folderUserId && !canDeleteDrawFolders(req.auth.user)) return apiError(res, 400, '请先进入抽卡或导演的个人文件夹再上传');
    if (folderUserId && !canUploadDrawMemberFolder(req.auth.user, project, folderUserId)) return apiError(res, 403, '只能在本人文件夹中上传视频');
    const mimeType = String(req.headers['content-type'] || '').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || `${drawEpisodeFolderName(episode)}.mp4`));
    const buffer = await readRawBody(req, MAX_DRAW_VIDEO_BYTES);
    const saved = await saveDrawVideo(project, episode, buffer, originalName, mimeType, memberFolder);
    const result = await mutateStore((storeData, now) => {
      const currentProject = getProjectOrThrow(storeData, projectId, req.auth.user);
      const currentEpisode = currentProject.episodes.find((item) => item.id === episodeId);
      if (!currentEpisode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const video = {
        id: newId('draw'),
        episodeId,
        episodeNumber: currentEpisode.number,
        originalName: path.basename(originalName).slice(0, 180) || 'video.mp4',
        storedName: saved.storedName,
        relativePath: saved.relativePath,
        storage: saved.storage,
        mimeType: saved.mimeType,
        size: saved.size,
        uploadedBy: req.auth.user.id,
        folderUserId: memberFolder?.userId || '',
        folderUserName: memberFolder?.name || '',
        folderRole: memberFolder?.role || '',
        unreadFor: drawUnreadRecipients(currentProject, req.auth.user.id),
        createdAt: now
      };
      currentProject.drawVideos = normalizeDrawVideos(currentProject.drawVideos);
      currentProject.drawVideos.push(video);
      currentProject.drawFolderStates = normalizeFolderUploadStates(currentProject.drawFolderStates);
      if (currentProject.drawFolderStates[episodeId]?.status === 'complete') {
        currentProject.drawFolderStates[episodeId] = {
          ...currentProject.drawFolderStates[episodeId],
          status: 'updated'
        };
      }
      currentProject.drawFolders = normalizeDrawFolders(currentProject.drawFolders);
      delete currentProject.drawFolders[episodeId];
      touchProject(currentProject, now);
      return { project: currentProject, video };
    });
    return json(res, 201, { ok: true, video: drawVideoView(projectId, result.video, { canDelete: canDeleteDrawVideo(req.auth.user, project, result.video) }) });
  }

  const drawFolderReadMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/folders\/([^/]+)\/read$/.exec(pathname);
  if (drawFolderReadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(drawFolderReadMatch[1]);
    const episodeId = decodeURIComponent(drawFolderReadMatch[2]);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      let cleared = 0;
      project.drawVideos = normalizeDrawVideos(project.drawVideos).map((video) => {
        if (video.episodeId !== episodeId || !(video.unreadFor || []).includes(req.auth.user.id)) return video;
        cleared += 1;
        return { ...video, unreadFor: video.unreadFor.filter((userId) => userId !== req.auth.user.id) };
      });
      project.drawFolderStates = normalizeFolderUploadStates(project.drawFolderStates);
      if (isDrawEditor(req.auth.user, project) && project.drawFolderStates[episodeId]?.status === 'updated') {
        project.drawFolderStates[episodeId] = {
          ...project.drawFolderStates[episodeId],
          status: 'complete',
          reviewedAt: now,
          reviewedBy: req.auth.user.id
        };
      }
      return { cleared, readAt: now, uploadState: project.drawFolderStates[episodeId]?.status || '' };
    });
    return json(res, 200, { ok: true, ...result });
  }

  const drawFolderCompleteMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/folders\/([^/]+)\/complete$/.exec(pathname);
  if (drawFolderCompleteMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(drawFolderCompleteMatch[1]);
    const episodeId = decodeURIComponent(drawFolderCompleteMatch[2]);
    const state = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      project.drawFolderStates = normalizeFolderUploadStates(project.drawFolderStates);
      project.drawFolderStates[episodeId] = {
        status: 'complete',
        completedAt: now,
        completedBy: req.auth.user.id,
        reviewedAt: now,
        reviewedBy: req.auth.user.id
      };
      return project.drawFolderStates[episodeId];
    });
    return json(res, 200, { ok: true, uploadState: state });
  }

  const drawFoldersBatchDownloadMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/folders\/download$/.exec(pathname);
  if (drawFoldersBatchDownloadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(drawFoldersBatchDownloadMatch[1]);
    const body = await readJson(req);
    const episodeIds = normalizeIds(body.episodeIds);
    if (!episodeIds.length) return apiError(res, 400, '请至少选择一个文件夹');
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const selectedIds = new Set(episodeIds);
    const finalizedEpisodeIds = new Set(normalizeFinalVideos(project.finalVideos).map((video) => video.episodeId));
    const episodes = project.episodes
      .filter((episode) => selectedIds.has(episode.id) && !project.drawFolders?.[episode.id]?.deleted && !finalizedEpisodeIds.has(episode.id))
      .sort((a, b) => Number(a.number) - Number(b.number));
    if (!episodes.length) return apiError(res, 404, '所选文件夹不存在');
    const videos = normalizeDrawVideos(project.drawVideos);
    const bundle = await createDrawFoldersBatchZip(project, episodes, videos);
    try {
      await mutateStore((storeData, now) => {
        const currentProject = getProjectOrThrow(storeData, projectId, req.auth.user);
        recordDrawDownloadHistory(currentProject, req.auth.user.id, episodes, videos, now);
        touchProject(currentProject, now);
      });
    } catch (error) {
      await fsp.rm(bundle.tempDir, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
    const bundleStat = await fsp.stat(bundle.zipPath);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(bundle.filename)}`,
      'Content-Length': bundleStat.size,
      'Cache-Control': 'no-store'
    });
    const stream = fs.createReadStream(bundle.zipPath);
    stream.pipe(res);
    const cleanup = () => fsp.rm(bundle.tempDir, { recursive: true, force: true }).catch(() => {});
    res.once('finish', cleanup);
    res.once('close', cleanup);
    return;
  }

  const drawFolderDownloadMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/folders\/([^/]+)\/download$/.exec(pathname);
  if (drawFolderDownloadMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(drawFolderDownloadMatch[1]);
    const episodeId = decodeURIComponent(drawFolderDownloadMatch[2]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const episode = project.episodes.find((item) => item.id === episodeId);
    if (!episode) return apiError(res, 404, '剧集不存在');
    const videos = normalizeDrawVideos(project.drawVideos).filter((video) => video.episodeId === episodeId);
    const bundle = await createDrawFolderZip(project, episode, videos);
    try {
      await mutateStore((storeData, now) => {
        const currentProject = getProjectOrThrow(storeData, projectId, req.auth.user);
        recordDrawDownloadHistory(currentProject, req.auth.user.id, [episode], videos, now);
        touchProject(currentProject, now);
      });
    } catch (error) {
      await fsp.rm(bundle.tempDir, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(bundle.filename)}`,
      'Cache-Control': 'no-store'
    });
    const stream = fs.createReadStream(bundle.zipPath);
    stream.pipe(res);
    const cleanup = () => fsp.rm(bundle.tempDir, { recursive: true, force: true }).catch(() => {});
    res.once('finish', cleanup);
    res.once('close', cleanup);
    return;
  }

  const drawFolderDeleteMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/folders\/([^/]+)$/.exec(pathname);
  if (drawFolderDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(drawFolderDeleteMatch[1]);
    const episodeId = decodeURIComponent(drawFolderDeleteMatch[2]);
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      if (!canDeleteDrawFolders(req.auth.user)) {
        throw Object.assign(new Error('剧集文件夹不能由抽卡或导演删除，仅管理组或管理员可以删除'), { status: 403 });
      }
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const videos = normalizeDrawVideos(project.drawVideos).filter((video) => video.episodeId === episodeId);
      project.drawVideos = normalizeDrawVideos(project.drawVideos).filter((video) => video.episodeId !== episodeId);
      project.drawFolderStates = normalizeFolderUploadStates(project.drawFolderStates);
      delete project.drawFolderStates[episodeId];
      project.drawFolders = { ...normalizeDrawFolders(project.drawFolders), [episodeId]: { deleted: true, deletedAt: now, deletedBy: req.auth.user.id } };
      project.drawMemberFolders = normalizeDrawMemberFolders(project.drawMemberFolders);
      delete project.drawMemberFolders[episodeId];
      touchProject(project, now);
      return { videos, folderName: drawEpisodeFolderName(episode) };
    });
    await Promise.all(removed.videos.map((video) => fsp.rm(resolveDrawVideoPath(video), { force: true }).catch(() => {})));
    await Promise.all([
      fsp.rm(path.join(DRAW_VIDEO_EXTERNAL_BASE, safeStorageSegment(projectId, 'project'), removed.folderName), { recursive: true, force: true }).catch(() => {}),
      fsp.rm(path.join(DRAW_VIDEO_LOCAL_BASE, safeStorageSegment(projectId, 'project'), removed.folderName), { recursive: true, force: true }).catch(() => {})
    ]);
    return json(res, 200, { ok: true, removedVideos: removed.videos.length });
  }

  const drawVideoDeleteMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/([^/]+)$/.exec(pathname);
  if (drawVideoDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(drawVideoDeleteMatch[1]);
    const videoId = decodeURIComponent(drawVideoDeleteMatch[2]);
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const videos = normalizeDrawVideos(project.drawVideos);
      const video = videos.find((item) => item.id === videoId);
      if (!video) throw Object.assign(new Error('视频不存在'), { status: 404 });
      if (!canDeleteDrawVideo(req.auth.user, project, video)) {
        throw Object.assign(new Error('只能删除本人抽卡/导演文件夹中的视频'), { status: 403 });
      }
      project.drawVideos = videos.filter((item) => item.id !== videoId);
      touchProject(project, now);
      return video;
    });
    await fsp.rm(resolveDrawVideoPath(removed), { force: true }).catch(() => {});
    return json(res, 200, { ok: true, removedVideoId: removed.id });
  }

  const drawVideoFileMatch = /^\/api\/projects\/([^/]+)\/draw-assets\/([^/]+)\/(file|download)$/.exec(pathname);
  if (drawVideoFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(drawVideoFileMatch[1]);
    const videoId = decodeURIComponent(drawVideoFileMatch[2]);
    const disposition = drawVideoFileMatch[3];
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const video = normalizeDrawVideos(project.drawVideos).find((item) => item.id === videoId);
    if (!video) return apiError(res, 404, '视频不存在');
    return streamDrawMedia(req, res, resolveDrawVideoPath(video), video.mimeType, video.originalName, disposition === 'download');
  }

  const finalFilmTypesMatch = /^\/api\/projects\/([^/]+)\/final-films\/types$/.exec(pathname);
  if (finalFilmTypesMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(finalFilmTypesMatch[1]);
    const body = await readJson(req);
    const label = String(body.label || '').trim().slice(0, 30);
    if (!label) return apiError(res, 400, '请输入版本名称');
    const type = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const existing = finalFilmTypeList(project);
      if (existing.some((item) => item.label === label || (item.key || item.id) === label)) {
        throw Object.assign(new Error('该版本名称已存在'), { status: 409 });
      }
      const suffix = label.endsWith('成片') ? label : `${label}成片`;
      const typeMeta = {
        id: `custom-${crypto.randomBytes(5).toString('hex')}`,
        label,
        fileNameSuffix: label.replace(/成片$/, ''),
        folderSuffix: suffix,
        masterFolderName: `${suffix.replace(/成片$/, '')}总文件夹`,
        createdAt: now
      };
      project.finalCustomTypes = [...normalizeFinalCustomTypes(project.finalCustomTypes), typeMeta];
      touchProject(project, now);
      return typeMeta;
    });
    return json(res, 201, { ok: true, type });
  }

  const finalFilmsMatch = /^\/api\/projects\/([^/]+)\/final-films$/.exec(pathname);
  if (finalFilmsMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(finalFilmsMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const videos = normalizeFinalVideos(project.finalVideos);
    const uploaderUsers = await getUsersByIds([...new Set(videos.map((video) => video.uploadedBy).filter(Boolean))]);
    const uploadersById = new Map(uploaderUsers.map((user) => [user.id, user]));
    const reviewComments = normalizeFinalReviewComments(project.finalReviewComments);
    const reviewStats = new Map();
    for (const comment of reviewComments) {
      const stats = reviewStats.get(comment.videoId) || { total: 0, open: 0 };
      stats.total += 1;
      if (comment.status === 'open') stats.open += 1;
      reviewStats.set(comment.videoId, stats);
    }
    let storage = null;
    const sections = [];
    for (const typeMeta of finalFilmTypeList(project)) {
      const type = typeMeta.key || typeMeta.id;
      const episodes = [...project.episodes]
        .filter((episode) => !finalFolderDeleted(project, type, episode.id))
        .sort((a, b) => Number(a.number) - Number(b.number));
      const typeStorage = await getFinalFilmStorageState(project, episodes, type);
      if (!storage) storage = typeStorage;
      const typeVideos = videos.filter((video) => (video.type || 'complete') === type);
      const latestByEpisode = new Map();
      for (const video of typeVideos) {
        const current = latestByEpisode.get(video.episodeId);
        if (!current || video.version > current.version) latestByEpisode.set(video.episodeId, video);
      }
      const masterVideos = episodes
        .map((episode) => latestByEpisode.get(episode.id))
        .filter(Boolean)
        .sort((a, b) => a.episodeNumber - b.episodeNumber)
        .map((video) => finalFilmView(project.id, video, reviewStats.get(video.id), uploadersById.get(video.uploadedBy)));
      const folders = episodes.map((episode) => {
        const episodeVideos = typeVideos
          .filter((video) => video.episodeId === episode.id)
          .sort((a, b) => b.version - a.version || String(b.createdAt).localeCompare(String(a.createdAt)));
        return {
          type,
          typeLabel: typeMeta.label,
          episodeId: episode.id,
          episodeNumber: episode.number,
          episodeTitle: episode.title,
          folderName: finalEpisodeFolderNameForType(episode, type, project),
          videoCount: episodeVideos.length,
          latestVersion: episodeVideos[0]?.version || 0,
          nextVersion: nextFinalVersion(episodeVideos),
          feedbackCount: episodeVideos.filter((video) => video.feedback).length,
          reviewCommentCount: episodeVideos.reduce((sum, video) => sum + (reviewStats.get(video.id)?.total || 0), 0),
          openReviewCount: episodeVideos.reduce((sum, video) => sum + (reviewStats.get(video.id)?.open || 0), 0),
          uploadState: finalFolderState(project, type, episode.id)?.status || 'pending',
          videos: episodeVideos.map((video) => finalFilmView(project.id, video, reviewStats.get(video.id), uploadersById.get(video.uploadedBy)))
        };
      });
      sections.push({
        type,
        label: typeMeta.label,
        masterFolderName: typeMeta.masterFolderName,
        videoCount: typeVideos.length,
        latestVideoCount: masterVideos.length,
        feedbackCount: typeVideos.filter((video) => video.feedback).length,
        reviewCommentCount: typeVideos.reduce((sum, video) => sum + (reviewStats.get(video.id)?.total || 0), 0),
        openReviewCount: typeVideos.reduce((sum, video) => sum + (reviewStats.get(video.id)?.open || 0), 0),
        folders,
        masterFolder: {
          type,
          label: typeMeta.masterFolderName,
          folderName: typeMeta.masterFolderName,
          videoCount: masterVideos.length,
          downloadUrl: `/api/projects/${encodeURIComponent(project.id)}/final-films/master/download?type=${encodeURIComponent(type)}`,
          videos: masterVideos
        }
      });
    }
    const completeSection = sections.find((section) => section.type === 'complete');
    const supplementAssets = normalizeFinalSupplementAssets(project.finalSupplementAssets);
    return json(res, 200, {
      ok: true,
      storage: {
        mode: storage?.storage || 'local',
        externalAvailable: Boolean(storage?.externalAvailable),
        externalPath: DRAW_VIDEO_EXTERNAL_DIR,
        localFallback: true
      },
      canDelete: canManageFinalFolders(req.auth.user, project),
      canDeleteVideos: canDeleteFinalVideos(req.auth.user),
      canDeleteSupplement: canDeleteFinalSupplements(req.auth.user, project),
      canReview: canReviewFinalFolder(req.auth.user, project),
      totalVideos: videos.length,
      feedbackCount: videos.filter((video) => video.feedback).length,
      reviewCommentCount: reviewComments.length,
      openReviewCount: reviewComments.filter((comment) => comment.status === 'open').length,
      sections,
      supplementFolder: {
        folderName: '封面格式与剪辑页面截图',
        psd: supplementAssets.filter((asset) => asset.category === 'psd').map((asset) => finalSupplementAssetView(project.id, asset)),
        image: supplementAssets.filter((asset) => asset.category === 'image').map((asset) => finalSupplementAssetView(project.id, asset)),
        totalFiles: supplementAssets.length,
        downloadUrl: `/api/projects/${encodeURIComponent(project.id)}/final-films/supplement/download`
      },
      masterFolder: completeSection?.masterFolder || null,
      folders: completeSection?.folders || []
    });
  }

  const finalFilmUploadMatch = /^\/api\/projects\/([^/]+)\/final-films\/upload$/.exec(pathname);
  if (finalFilmUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(finalFilmUploadMatch[1]);
    const episodeId = String(req.query.get('episodeId') || '');
    const requestedType = String(req.query.get('type') || 'complete');
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const type = normalizeFinalFilmType(requestedType, project);
    const episode = project.episodes.find((item) => item.id === episodeId);
    if (!episode) return apiError(res, 404, '剧集不存在');
    const mimeType = String(req.headers['content-type'] || '').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || '成片视频.mp4'));
    const upload = await receiveFinalFilmUpload(req);
    try {
      const result = await mutateStore(async (storeData, now) => {
        const currentProject = getProjectOrThrow(storeData, projectId, req.auth.user);
        const currentEpisode = currentProject.episodes.find((item) => item.id === episodeId);
        if (!currentEpisode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
        const previousVideos = normalizeFinalVideos(currentProject.finalVideos);
        const episodeVersions = previousVideos.filter((video) => video.episodeId === episodeId && (video.type || 'complete') === type);
        const version = nextFinalVersion(episodeVersions);
        const saved = await saveFinalFilm(currentProject, currentEpisode, upload.tempPath, upload.size, originalName, mimeType, version, type);
        await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
        const video = {
          id: newId('final'),
          episodeId,
          episodeNumber: currentEpisode.number,
          type,
          typeLabel: finalFilmTypeMeta(currentProject, type).label,
          version,
          originalName: path.basename(originalName).slice(0, 180) || saved.fileName,
          fileName: saved.fileName,
          relativePath: saved.relativePath,
          masterRelativePath: saved.masterRelativePath,
          storage: saved.storage,
          mimeType: saved.mimeType,
          size: saved.size,
          uploadedBy: req.auth.user.id,
          frameRate: 25,
          duration: 0,
          createdAt: now
        };
        currentProject.finalVideos = [...previousVideos, video];
        await syncFinalMasterForEpisode(currentProject, currentEpisode, currentProject.finalVideos, type);
        currentProject.finalFolderStates = normalizeFolderUploadStates(currentProject.finalFolderStates);
        currentProject.finalFolderStates[finalFolderStateKey(type, episodeId)] = episodeVersions.length
          ? {
              ...(currentProject.finalFolderStates[finalFolderStateKey(type, episodeId)] || {}),
              status: 'updated'
            }
          : {
              status: 'complete',
              completedAt: now,
              completedBy: req.auth.user.id,
              reviewedAt: now,
              reviewedBy: req.auth.user.id
            };
        currentProject.finalFolders = normalizeDrawFolders(currentProject.finalFolders);
        delete currentProject.finalFolders[episodeId];
        touchProject(currentProject, now);
        return video;
      });
      return json(res, 201, { ok: true, video: finalFilmView(projectId, result, null, req.auth.user) });
    } finally {
      await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
    }
  }

  const finalFilmFolderDownloadMatch = /^\/api\/projects\/([^/]+)\/final-films\/(?:folders\/([^/]+)|master)\/download$/.exec(pathname);
  if (finalFilmFolderDownloadMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(finalFilmFolderDownloadMatch[1]);
    const episodeId = finalFilmFolderDownloadMatch[2] ? decodeURIComponent(finalFilmFolderDownloadMatch[2]) : '';
    const requestedType = String(req.query.get('type') || 'complete');
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const type = normalizeFinalFilmType(requestedType, project);
    const videos = normalizeFinalVideos(project.finalVideos).filter((video) => (video.type || 'complete') === type);
    let folderName = finalFilmTypeMeta(project, type).masterFolderName;
    let selected = [];
    if (episodeId) {
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) return apiError(res, 404, '剧集不存在');
      folderName = finalEpisodeFolderNameForType(episode, type, project);
      selected = videos.filter((video) => video.episodeId === episodeId).sort((a, b) => b.version - a.version);
    } else {
      const latestByEpisode = new Map();
      for (const video of videos) {
        const current = latestByEpisode.get(video.episodeId);
        if (!current || video.version > current.version) latestByEpisode.set(video.episodeId, video);
      }
      selected = [...latestByEpisode.values()].sort((a, b) => a.episodeNumber - b.episodeNumber);
    }
    const bundle = await createFinalFolderZip(project, folderName, selected);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(bundle.filename)}`,
      'Cache-Control': 'no-store'
    });
    const stream = fs.createReadStream(bundle.zipPath);
    stream.pipe(res);
    const cleanup = () => fsp.rm(bundle.tempDir, { recursive: true, force: true }).catch(() => {});
    res.once('finish', cleanup);
    res.once('close', cleanup);
    return;
  }

  const finalFilmFolderDeleteMatch = /^\/api\/projects\/([^/]+)\/final-films\/folders\/([^/]+)$/.exec(pathname);
  if (finalFilmFolderDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(finalFilmFolderDeleteMatch[1]);
    const episodeId = decodeURIComponent(finalFilmFolderDeleteMatch[2]);
    const requestedType = String(req.query.get('type') || 'complete');
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const type = normalizeFinalFilmType(requestedType, project);
      if (!canManageFinalFolders(req.auth.user, project)) {
        throw Object.assign(new Error('只有管理员、导演或制片可以删除成片文件夹'), { status: 403 });
      }
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const videos = normalizeFinalVideos(project.finalVideos).filter((video) => video.episodeId === episodeId && (video.type || 'complete') === type);
      project.finalVideos = normalizeFinalVideos(project.finalVideos).filter((video) => !(video.episodeId === episodeId && (video.type || 'complete') === type));
      project.finalReviewComments = normalizeFinalReviewComments(project.finalReviewComments).filter((comment) => !(comment.episodeId === episodeId && comment.finalType === type));
      store.notifications = normalizeNotifications(store.notifications).filter((notification) => !(notification.episodeId === episodeId && notification.finalType === type));
      project.finalFolders = {
        ...normalizeDrawFolders(project.finalFolders),
        [finalFolderStateKey(type, episodeId)]: { deleted: true, deletedAt: now, deletedBy: req.auth.user.id }
      };
      project.finalVersionCounters = normalizeFinalVersionCounters(project.finalVersionCounters);
      delete project.finalVersionCounters[episodeId];
      project.finalFolderStates = normalizeFolderUploadStates(project.finalFolderStates);
      delete project.finalFolderStates[finalFolderStateKey(type, episodeId)];
      touchProject(project, now);
      return { videos, folderName: finalEpisodeFolderNameForType(episode, type, project) };
    });
    await Promise.all(removed.videos.flatMap((video) => [
      fsp.rm(resolveFinalFilmPath(video), { force: true }).catch(() => {}),
      video.masterRelativePath ? fsp.rm(resolveFinalFilmPath(video, video.masterRelativePath), { force: true }).catch(() => {}) : Promise.resolve()
    ]));
    await Promise.all([
      fsp.rm(path.join(FINAL_FILM_EXTERNAL_BASE, safeStorageSegment(projectId, 'project'), removed.folderName), { recursive: true, force: true }).catch(() => {}),
      fsp.rm(path.join(FINAL_FILM_LOCAL_BASE, safeStorageSegment(projectId, 'project'), removed.folderName), { recursive: true, force: true }).catch(() => {})
    ]);
    return json(res, 200, { ok: true, removedVideos: removed.videos.length });
  }

  const finalFilmFolderReviewMatch = /^\/api\/projects\/([^/]+)\/final-films\/folders\/([^/]+)\/review$/.exec(pathname);
  if (finalFilmFolderReviewMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(finalFilmFolderReviewMatch[1]);
    const episodeId = decodeURIComponent(finalFilmFolderReviewMatch[2]);
    const requestedType = String(req.query.get('type') || 'complete');
    const state = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const type = normalizeFinalFilmType(requestedType, project);
      const episode = project.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      project.finalFolderStates = normalizeFolderUploadStates(project.finalFolderStates);
      const stateKey = finalFolderStateKey(type, episodeId);
      const current = project.finalFolderStates[stateKey];
      if (!canReviewFinalFolder(req.auth.user, project)) {
        return { status: current?.status || 'pending', reviewed: false };
      }
      if (current?.status === 'updated') {
        project.finalFolderStates[stateKey] = {
          ...current,
          status: 'complete',
          reviewedAt: now,
          reviewedBy: req.auth.user.id
        };
        return { status: 'complete', reviewed: true };
      }
      return { status: current?.status || 'pending', reviewed: false };
    });
    return json(res, 200, { ok: true, uploadState: state });
  }

  const finalFilmVideoDeleteMatch = /^\/api\/projects\/([^/]+)\/final-films\/([^/]+)$/.exec(pathname);
  if (finalFilmVideoDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(finalFilmVideoDeleteMatch[1]);
    const videoId = decodeURIComponent(finalFilmVideoDeleteMatch[2]);
    const result = await mutateStore(async (store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      if (!canDeleteFinalVideos(req.auth.user)) {
        throw Object.assign(new Error('只有管理员或管理组可以删除成片视频'), { status: 403 });
      }
      const videos = normalizeFinalVideos(project.finalVideos);
      const target = videos.find((video) => video.id === videoId);
      if (!target) throw Object.assign(new Error('成片视频不存在'), { status: 404 });
      const episode = project.episodes.find((item) => item.id === target.episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const targetType = normalizeFinalFilmType(target.type, project);
      const episodeVideos = videos.filter((video) => video.episodeId === target.episodeId && (video.type || 'complete') === targetType);
      const remaining = episodeVideos.filter((video) => video.id !== target.id);
      await fsp.rm(resolveFinalFilmPath(target), { force: true }).catch(() => {});
      project.finalVideos = videos.filter((video) => video.id !== target.id);
      project.finalReviewComments = normalizeFinalReviewComments(project.finalReviewComments).filter((comment) => comment.videoId !== target.id);
      store.notifications = normalizeNotifications(store.notifications).filter((notification) => notification.videoId !== target.id);
      const syncedMaster = await syncFinalMasterForEpisode(project, episode, project.finalVideos, targetType);
      project.finalFolderStates = normalizeFolderUploadStates(project.finalFolderStates);
      if (!remaining.length) delete project.finalFolderStates[finalFolderStateKey(targetType, target.episodeId)];
      touchProject(project, now);
      return {
        deletedVideoId: target.id,
        promotedVideoId: syncedMaster?.id || '',
        promotedVersion: syncedMaster?.version || 0
      };
    });
    return json(res, 200, { ok: true, ...result });
  }

  const finalFilmFeedbackMatch = /^\/api\/projects\/([^/]+)\/final-films\/([^/]+)\/feedback$/.exec(pathname);
  if (finalFilmFeedbackMatch && req.method === 'PUT') {
    const projectId = decodeURIComponent(finalFilmFeedbackMatch[1]);
    const videoId = decodeURIComponent(finalFilmFeedbackMatch[2]);
    const body = await readJson(req);
    const feedback = String(body.feedback || '').trim();
    if (feedback.length > 12000) return apiError(res, 400, '修改批注不能超过 12000 个字符');
    const users = await listUsersPublic();
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const videos = normalizeFinalVideos(project.finalVideos);
      const index = videos.findIndex((item) => item.id === videoId);
      if (index < 0) throw Object.assign(new Error('成片视频不存在'), { status: 404 });
      const video = videos[index];
      const episode = project.episodes.find((item) => item.id === video.episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const previous = normalizeString(video.feedback, '');
      if (previous === feedback) {
        return { video, unchanged: true, notified: [] };
      }
      video.feedback = feedback;
      video.feedbackUpdatedAt = now;
      video.feedbackUpdatedBy = req.auth.user.id;
      if (!feedback) {
        for (const notification of store.notifications || []) {
          if (notification.userId === req.auth.user.id) continue;
          if (notification.kind === 'final-feedback' && notification.videoId === video.id && !notification.readAt) {
            notification.readAt = now;
            notification.updatedAt = now;
          }
        }
      }
      project.finalVideos = videos;
      touchProject(project, now);
      const recipients = feedback ? finalFeedbackRecipientUsers(project, users, req.auth.user.id) : [];
      const notified = feedback ? upsertFinalFeedbackNotifications(store, project, episode, video, feedback, recipients, req.auth.user, now) : [];
      return { video, unchanged: false, notified };
    });
    return json(res, 200, {
      ok: true,
      video: finalFilmView(projectId, result.video, null, result.uploader),
      unchanged: result.unchanged,
      notified: result.notified,
      notifiedCount: result.notified.length
    });
  }

  const finalFilmReviewMatch = /^\/api\/projects\/([^/]+)\/final-films\/([^/]+)\/review$/.exec(pathname);
  if (finalFilmReviewMatch && (req.method === 'GET' || req.method === 'PATCH')) {
    const projectId = decodeURIComponent(finalFilmReviewMatch[1]);
    const videoId = decodeURIComponent(finalFilmReviewMatch[2]);
    if (req.method === 'GET') {
      await storeQueue;
      const store = await readStore();
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const video = normalizeFinalVideos(project.finalVideos).find((item) => item.id === videoId);
      if (!video) return apiError(res, 404, '成片视频不存在');
      const uploader = (await getUsersByIds([video.uploadedBy].filter(Boolean)))[0] || null;
      const comments = normalizeFinalReviewComments(project.finalReviewComments).filter((comment) => comment.videoId === videoId);
      return json(res, 200, {
        ok: true,
        video: finalFilmView(projectId, video, { total: comments.length, open: comments.filter((comment) => comment.status === 'open').length }, uploader),
        comments,
        summary: {
          total: comments.length,
          open: comments.filter((comment) => comment.status === 'open').length,
          resolved: comments.filter((comment) => comment.status === 'resolved').length,
          urgent: comments.filter((comment) => comment.status === 'open' && comment.priority === 'urgent').length
        }
      });
    }
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const videos = normalizeFinalVideos(project.finalVideos);
      const video = videos.find((item) => item.id === videoId);
      if (!video) throw Object.assign(new Error('成片视频不存在'), { status: 404 });
      if (body.frameRate !== undefined) video.frameRate = Math.max(1, Math.min(120, Number(body.frameRate) || video.frameRate || 25));
      if (body.duration !== undefined) video.duration = Math.max(0, Number(body.duration) || 0);
      project.finalVideos = videos;
      touchProject(project, now);
      return { video };
    });
    const uploader = (await getUsersByIds([result.video.uploadedBy].filter(Boolean)))[0] || null;
    return json(res, 200, { ok: true, video: finalFilmView(projectId, result.video, null, uploader) });
  }

  const finalFilmReviewCommentsMatch = /^\/api\/projects\/([^/]+)\/final-films\/([^/]+)\/review\/comments$/.exec(pathname);
  if (finalFilmReviewCommentsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(finalFilmReviewCommentsMatch[1]);
    const videoId = decodeURIComponent(finalFilmReviewCommentsMatch[2]);
    const body = await readJson(req);
    const content = String(body.content || '').trim();
    if (!content) return apiError(res, 400, '请输入审片批注内容');
    if (content.length > 4000) return apiError(res, 400, '单条审片批注不能超过 4000 个字符');
    const users = await listUsersPublic();
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const videos = normalizeFinalVideos(project.finalVideos);
      const video = videos.find((item) => item.id === videoId);
      if (!video) throw Object.assign(new Error('成片视频不存在'), { status: 404 });
      const episode = project.episodes.find((item) => item.id === video.episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const frameRate = Math.max(1, Math.min(120, Number(body.frameRate) || video.frameRate || 25));
      const timecodeSeconds = Math.max(0, Math.min(24 * 60 * 60, Number(body.timecodeSeconds) || 0));
      const duration = Math.max(0, Number(body.duration) || video.duration || 0);
      video.frameRate = frameRate;
      if (duration) video.duration = duration;
      const assigneeRole = ['all', 'gacha', 'editor'].includes(body.assigneeRole) ? body.assigneeRole : 'all';
      const priority = ['normal', 'high', 'urgent'].includes(body.priority) ? body.priority : 'normal';
      const x = body.x === null || body.x === undefined ? null : Math.max(0, Math.min(1, Number(body.x) || 0));
      const y = body.y === null || body.y === undefined ? null : Math.max(0, Math.min(1, Number(body.y) || 0));
      const uploader = users.find((user) => user.id === video.uploadedBy) || null;
      const comment = {
        id: newId('final-review'),
        videoId: video.id,
        episodeId: episode.id,
        finalType: video.type || 'complete',
        timecodeSeconds: Math.round(timecodeSeconds * 1000) / 1000,
        frame: Math.floor(timecodeSeconds * frameRate),
        frameRate,
        x,
        y,
        content,
        priority,
        assigneeRole,
        notifyUserId: video.uploadedBy || '',
        notifyUserName: uploader?.displayName || uploader?.username || '未记录',
        status: 'open',
        authorUserId: req.auth.user.id,
        authorName: req.auth.user.displayName || req.auth.user.username || '成员',
        createdAt: now,
        updatedAt: now,
        resolvedAt: '',
        resolvedBy: '',
        replies: []
      };
      project.finalVideos = videos;
      project.finalReviewComments = normalizeFinalReviewComments([...(project.finalReviewComments || []), comment]);
      touchProject(project, now);
      const recipients = finalReviewUploaderRecipients(project, users, video, req.auth.user.id);
      const notified = upsertFinalReviewNotifications(store, project, episode, video, comment, recipients, req.auth.user, now);
      return {
        comment: project.finalReviewComments.find((item) => item.id === comment.id) || comment,
        video,
        uploader,
        notified
      };
    });
    return json(res, 201, {
      ok: true,
      comment: result.comment,
      video: finalFilmView(projectId, result.video),
      notified: result.notified,
      notifiedCount: result.notified.length
    });
  }

  const finalFilmReviewCommentMatch = /^\/api\/projects\/([^/]+)\/final-films\/([^/]+)\/review\/comments\/([^/]+)$/.exec(pathname);
  if (finalFilmReviewCommentMatch && (req.method === 'PATCH' || req.method === 'DELETE')) {
    const projectId = decodeURIComponent(finalFilmReviewCommentMatch[1]);
    const videoId = decodeURIComponent(finalFilmReviewCommentMatch[2]);
    const commentId = decodeURIComponent(finalFilmReviewCommentMatch[3]);
    if (req.method === 'DELETE') {
      await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const comments = normalizeFinalReviewComments(project.finalReviewComments);
        const comment = comments.find((item) => item.id === commentId && item.videoId === videoId);
        if (!comment) throw Object.assign(new Error('审片批注不存在'), { status: 404 });
        const canDelete = comment.authorUserId === req.auth.user.id || canManageFinalFolders(req.auth.user, project) || canDeleteFinalVideos(req.auth.user);
        if (!canDelete) throw Object.assign(new Error('只有批注作者、导演、制片或管理员可以删除批注'), { status: 403 });
        project.finalReviewComments = comments.filter((item) => item.id !== comment.id);
        store.notifications = normalizeNotifications(store.notifications).filter((item) => item.commentId !== comment.id);
        touchProject(project, now);
      });
      return json(res, 200, { ok: true });
    }
    const body = await readJson(req);
    const users = await listUsersPublic();
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const comments = normalizeFinalReviewComments(project.finalReviewComments);
      const comment = comments.find((item) => item.id === commentId && item.videoId === videoId);
      if (!comment) throw Object.assign(new Error('审片批注不存在'), { status: 404 });
      const previous = { content: comment.content, priority: comment.priority, assigneeRole: comment.assigneeRole };
      if (body.content !== undefined) {
        const content = String(body.content || '').trim();
        if (!content) throw Object.assign(new Error('批注内容不能为空'), { status: 400 });
        comment.content = content.slice(0, 4000);
      }
      if (body.priority !== undefined && ['normal', 'high', 'urgent'].includes(body.priority)) {
        comment.priority = body.priority;
      }
      if (body.assigneeRole !== undefined && ['all', 'gacha', 'editor'].includes(body.assigneeRole)) {
        comment.assigneeRole = body.assigneeRole;
      }
      if (body.status !== undefined) {
        const status = body.status === 'resolved' ? 'resolved' : 'open';
        comment.status = status;
        comment.resolvedAt = status === 'resolved' ? now : '';
        comment.resolvedBy = status === 'resolved' ? req.auth.user.id : '';
        if (status === 'resolved') {
          for (const notification of store.notifications || []) {
            if (notification.commentId === comment.id && !notification.readAt) {
              notification.readAt = now;
              notification.updatedAt = now;
            }
          }
        }
      }
      comment.updatedAt = now;
      const contentChanged = previous.content !== comment.content;
      const priorityChanged = previous.priority !== comment.priority;
      const assigneeChanged = previous.assigneeRole !== comment.assigneeRole;
      project.finalReviewComments = normalizeFinalReviewComments(comments);
      let notified = [];
      if ((contentChanged || priorityChanged || assigneeChanged) && comment.status === 'open') {
        for (const notification of store.notifications || []) {
          if (notification.commentId === comment.id && !notification.readAt) {
            notification.readAt = now;
            notification.updatedAt = now;
          }
        }
        const video = normalizeFinalVideos(project.finalVideos).find((item) => item.id === comment.videoId);
        const episode = project.episodes.find((item) => item.id === comment.episodeId);
        if (video && episode) {
          const uploader = users.find((user) => user.id === video.uploadedBy) || null;
          comment.notifyUserId = video.uploadedBy || '';
          comment.notifyUserName = uploader?.displayName || uploader?.username || comment.notifyUserName || '未记录';
          const recipients = finalReviewUploaderRecipients(project, users, video, req.auth.user.id);
          notified = upsertFinalReviewNotifications(store, project, episode, video, comment, recipients, req.auth.user, now);
        }
      } else {
        for (const notification of store.notifications || []) {
          if (notification.commentId !== comment.id || notification.readAt) continue;
          notification.feedback = comment.content;
          notification.message = `剪辑：${comment.notifyUserName || '上传者'} 的成片有新修改意见：${comment.content.replace(/\s+/g, ' ').slice(0, 220)}，请尽快处理。`;
          notification.updatedAt = now;
        }
      }
      touchProject(project, now);
      return { comment, notified };
    });
    return json(res, 200, { ok: true, comment: result.comment, notified: result.notified, notifiedCount: result.notified.length });
  }

  const finalFilmReviewReplyMatch = /^\/api\/projects\/([^/]+)\/final-films\/([^/]+)\/review\/comments\/([^/]+)\/replies$/.exec(pathname);
  if (finalFilmReviewReplyMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(finalFilmReviewReplyMatch[1]);
    const videoId = decodeURIComponent(finalFilmReviewReplyMatch[2]);
    const commentId = decodeURIComponent(finalFilmReviewReplyMatch[3]);
    const body = await readJson(req);
    const content = String(body.content || '').trim();
    if (!content) return apiError(res, 400, '请输入回复内容');
    if (content.length > 4000) return apiError(res, 400, '回复不能超过 4000 个字符');
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const comments = normalizeFinalReviewComments(project.finalReviewComments);
      const comment = comments.find((item) => item.id === commentId && item.videoId === videoId);
      if (!comment) throw Object.assign(new Error('审片批注不存在'), { status: 404 });
      const video = normalizeFinalVideos(project.finalVideos).find((item) => item.id === videoId);
      const episode = project.episodes.find((item) => item.id === comment.episodeId);
      if (!video || !episode) throw Object.assign(new Error('成片或剧集不存在'), { status: 404 });
      const reply = {
        id: newId('final-review-reply'),
        authorUserId: req.auth.user.id,
        authorName: req.auth.user.displayName || req.auth.user.username || '成员',
        content,
        createdAt: now
      };
      comment.replies = [...(comment.replies || []), reply];
      comment.updatedAt = now;
      project.finalReviewComments = normalizeFinalReviewComments(comments);
      touchProject(project, now);
      if (comment.authorUserId && comment.authorUserId !== req.auth.user.id) {
        store.notifications = normalizeNotifications(store.notifications);
        store.notifications.push({
          id: `notification-${crypto.randomBytes(8).toString('hex')}`,
          userId: comment.authorUserId,
          kind: 'final-review-reply',
          title: `${project.title} · 第${episode.number}集审片批注有新回复`,
          message: `${req.auth.user.displayName || req.auth.user.username || '成员'} 回复了 ${finalReviewFrameTimecode(comment.timecodeSeconds, comment.frameRate)} 的批注：${content.slice(0, 220)}`,
          feedback: content,
          projectId: project.id,
          projectTitle: project.title,
          episodeId: episode.id,
          episodeNumber: Number(episode.number) || 0,
          episodeTitle: episode.title || '',
          finalType: video.type || 'complete',
          typeLabel: finalFilmTypeMeta(project, video.type || 'complete').label,
          videoId: video.id,
          commentId: comment.id,
          timecodeSeconds: comment.timecodeSeconds,
          frame: comment.frame,
          frameRate: comment.frameRate,
          assigneeRole: comment.assigneeRole,
          priority: comment.priority,
          version: Math.max(1, Number(video.version) || 1),
          actorUserId: req.auth.user.id,
          actorName: req.auth.user.displayName || req.auth.user.username || '',
          createdAt: now,
          updatedAt: now,
          readAt: ''
        });
      }
      return { comment: project.finalReviewComments.find((item) => item.id === comment.id) || comment, reply };
    });
    return json(res, 201, { ok: true, ...result });
  }

  const finalFilmFileMatch = /^\/api\/projects\/([^/]+)\/final-films\/(?!supplement(?:\/|$))([^/]+)\/(file|download)$/.exec(pathname);
  if (finalFilmFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(finalFilmFileMatch[1]);
    const videoId = decodeURIComponent(finalFilmFileMatch[2]);
    const disposition = finalFilmFileMatch[3];
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const video = normalizeFinalVideos(project.finalVideos).find((item) => item.id === videoId);
    if (!video) return apiError(res, 404, '成片视频不存在');
    return streamDrawMedia(req, res, resolveFinalFilmPath(video), video.mimeType, video.fileName, disposition === 'download');
  }

  const finalSupplementUploadMatch = /^\/api\/projects\/([^/]+)\/final-films\/supplement\/upload$/.exec(pathname);
  if (finalSupplementUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(finalSupplementUploadMatch[1]);
    const category = String(req.query.get('category') || 'image') === 'psd' ? 'psd' : 'image';
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const mimeType = String(req.headers['content-type'] || 'application/octet-stream').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || (category === 'psd' ? '素材.psd' : '图片.png')));
    const upload = await receiveFinalFilmUpload(req);
    try {
      const asset = await mutateStore(async (storeData, now) => {
        const currentProject = getProjectOrThrow(storeData, projectId, req.auth.user);
        const saved = await saveFinalSupplementFile(currentProject, category, upload.tempPath, upload.size, originalName, mimeType);
        const item = {
          id: newId('final-supplement'),
          category,
          originalName: path.basename(originalName).slice(0, 220),
          fileName: saved.fileName,
          relativePath: saved.relativePath,
          storage: saved.storage,
          mimeType: saved.mimeType,
          size: saved.size,
          uploadedBy: req.auth.user.id,
          createdAt: now
        };
        currentProject.finalSupplementAssets = [...normalizeFinalSupplementAssets(currentProject.finalSupplementAssets), item];
        touchProject(currentProject, now);
        return item;
      });
      return json(res, 201, { ok: true, asset: finalSupplementAssetView(projectId, asset) });
    } finally {
      await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
    }
  }

  const finalSupplementDeleteMatch = /^\/api\/projects\/([^/]+)\/final-films\/supplement\/([^/]+)$/.exec(pathname);
  if (finalSupplementDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(finalSupplementDeleteMatch[1]);
    const assetId = decodeURIComponent(finalSupplementDeleteMatch[2]);
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      if (!canDeleteFinalSupplements(req.auth.user, project)) {
        throw Object.assign(new Error('只有导演、制片或管理员可以删除图片、PSD 或 PSB 文件'), { status: 403 });
      }
      const assets = normalizeFinalSupplementAssets(project.finalSupplementAssets);
      const index = assets.findIndex((asset) => asset.id === assetId);
      if (index < 0) throw Object.assign(new Error('文件不存在'), { status: 404 });
      const [asset] = assets.splice(index, 1);
      project.finalSupplementAssets = assets;
      touchProject(project, now);
      return asset;
    });
    await fsp.rm(resolveFinalSupplementPath(removed), { force: true }).catch(() => {});
    return json(res, 200, { ok: true, removed });
  }

  const finalSupplementDownloadMatch = /^\/api\/projects\/([^/]+)\/final-films\/supplement\/download$/.exec(pathname);
  if (finalSupplementDownloadMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(finalSupplementDownloadMatch[1]);
    const category = ['psd', 'image'].includes(String(req.query.get('category') || '')) ? String(req.query.get('category')) : 'all';
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const bundle = await createFinalSupplementZip(project, normalizeFinalSupplementAssets(project.finalSupplementAssets), category);
    const stat = await fsp.stat(bundle.zipPath);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(bundle.filename)}`,
      'Content-Length': stat.size,
      'Cache-Control': 'no-store'
    });
    const stream = fs.createReadStream(bundle.zipPath);
    stream.pipe(res);
    const cleanup = () => fsp.rm(bundle.tempDir, { recursive: true, force: true }).catch(() => {});
    res.once('finish', cleanup);
    res.once('close', cleanup);
    return;
  }

  const finalSupplementFileMatch = /^\/api\/projects\/([^/]+)\/final-films\/supplement\/([^/]+)\/(file|download)$/.exec(pathname);
  if (finalSupplementFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(finalSupplementFileMatch[1]);
    const assetId = decodeURIComponent(finalSupplementFileMatch[2]);
    const disposition = finalSupplementFileMatch[3];
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const asset = normalizeFinalSupplementAssets(project.finalSupplementAssets).find((item) => item.id === assetId);
    if (!asset) return apiError(res, 404, '封面或剪辑页面素材不存在');
    return streamDrawMedia(req, res, resolveFinalSupplementPath(asset), asset.mimeType, asset.originalName, disposition === 'download');
  }

  const projectPromptsMatch = /^\/api\/projects\/([^/]+)\/prompts$/.exec(pathname);
  if (projectPromptsMatch && (req.method === 'GET' || req.method === 'PUT')) {
    const projectId = decodeURIComponent(projectPromptsMatch[1]);
    if (req.method === 'GET') {
      await storeQueue;
      const store = await readStore();
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      return json(res, 200, { ok: true, promptProfile: project.promptProfile });
    }
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      project.promptProfile = {
        ...cleanPromptProfile(body, project.promptProfile),
        updatedAt: now
      };
      touchProject(project, now);
      return project.promptProfile;
    });
    return json(res, 200, { ok: true, promptProfile: result });
  }

  const projectProgressMatch = /^\/api\/projects\/([^/]+)\/progress$/.exec(pathname);
  if (projectProgressMatch && req.method === 'PATCH') {
    const projectId = decodeURIComponent(projectProgressMatch[1]);
    const body = await readJson(req);
    if (!PROJECT_PROGRESS_TAG_SET.has(body.progressTag)) {
      throw Object.assign(new Error('请选择有效的项目进展标签'), { status: 400 });
    }
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      if (!canEditProjectProgress(req.auth.user, project)) {
        throw Object.assign(new Error('只有项目创建者、导演、制片和管理员可以编辑项目进展'), { status: 403 });
      }
      project.progressTag = body.progressTag;
      touchProject(project, now);
      return project;
    });
    return json(res, 200, { ok: true, project: projectSummary(result, req.auth.user) });
  }

  const projectPhoneProfileMatch = /^\/api\/projects\/([^/]+)\/phone-profile$/.exec(pathname);
  if (projectPhoneProfileMatch && req.method === 'PUT') {
    const projectId = decodeURIComponent(projectPhoneProfileMatch[1]);
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      project.phoneProfile = cleanPhoneProfile(body.phoneProfile ?? body, project.phoneProfile || {});
      touchProject(project, now);
      return project.phoneProfile;
    });
    return json(res, 200, { ok: true, phoneProfile: result });
  }

  const liveAiImageUploadMatch = /^\/api\/projects\/([^/]+)\/live-ai\/images\/upload$/.exec(pathname);
  if (liveAiImageUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiImageUploadMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    liveAiStateOrThrow(project);
    const mimeType = String(req.headers['content-type'] || 'image/png').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || '图片.png'));
    const originalExt = path.extname(originalName).toLowerCase();
    const ext = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(originalExt) ? originalExt : '.png';
    const upload = await receiveFinalFilmUpload(req, 200 * 1024 * 1024, '图片文件');
    try {
      const { root } = await ensureLiveAiProjectFolders(project);
      const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeStorageSegment(path.basename(originalName, originalExt), '图片')}${ext}`;
      const target = path.join(root, '图片资产', fileName);
      await fsp.copyFile(upload.tempPath, target);
      return json(res, 201, {
        ok: true,
        url: `/api/projects/${encodeURIComponent(project.id)}/live-ai/images/${encodeURIComponent(fileName)}/file`,
        fileName,
        size: upload.size
      });
    } finally {
      await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
    }
  }

  const liveAiImageFileMatch = /^\/api\/projects\/([^/]+)\/live-ai\/images\/([^/]+)\/file$/.exec(pathname);
  if (liveAiImageFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiImageFileMatch[1]);
    const fileName = decodeURIComponent(liveAiImageFileMatch[2]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    liveAiStateOrThrow(project);
    const { root } = await ensureLiveAiProjectFolders(project);
    const filePath = path.join(root, '图片资产', path.basename(fileName));
    const imageMime = ({ '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' })[path.extname(fileName).toLowerCase()] || 'application/octet-stream';
    return streamDrawMedia(req, res, filePath, imageMime, fileName, false);
  }

  const liveAiFeedbackMatch = /^\/api\/projects\/([^/]+)\/live-ai\/feedback$/.exec(pathname);
  if (liveAiFeedbackMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiFeedbackMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const state = liveAiStateOrThrow(project);
    return json(res, 200, { ok: true, feedback: state.feedback });
  }

  const liveAiFeedbackCellMatch = /^\/api\/projects\/([^/]+)\/live-ai\/feedback\/tables\/([^/]+)\/cells$/.exec(pathname);
  if (liveAiFeedbackCellMatch && req.method === 'PUT') {
    const projectId = decodeURIComponent(liveAiFeedbackCellMatch[1]);
    const tableId = decodeURIComponent(liveAiFeedbackCellMatch[2]);
    const body = await readJson(req);
    const value = normalizeString(body.value, '').slice(0, 12000);
    await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      const table = state.feedback.tables.find((item) => item.id === tableId);
      if (!table) throw Object.assign(new Error('反馈表不存在'), { status: 404 });
      const row = table.rows.find((item) => item.id === body.rowId);
      if (!row) throw Object.assign(new Error('表格行不存在'), { status: 404 });
      const column = table.columns.find((item) => item.id === body.columnId);
      if (!column) throw Object.assign(new Error('表格列不存在'), { status: 404 });
      row.cells[column.id] = column.kind === 'timecode' ? normalizeFeedbackTimecode(value) : value;
      table.updatedAt = now;
      state.feedback.updatedAt = now;
      touchProject(project, now);
    });
    return json(res, 200, { ok: true });
  }

  const liveAiFeedbackRowsMatch = /^\/api\/projects\/([^/]+)\/live-ai\/feedback\/tables\/([^/]+)\/rows$/.exec(pathname);
  if (liveAiFeedbackRowsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiFeedbackRowsMatch[1]);
    const tableId = decodeURIComponent(liveAiFeedbackRowsMatch[2]);
    const body = await readJson(req);
    const count = Math.max(1, Math.min(100, Math.floor(Number(body.count) || 1)));
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      const table = state.feedback.tables.find((item) => item.id === tableId);
      if (!table) throw Object.assign(new Error('反馈表不存在'), { status: 404 });
      const newRows = Array.from({ length: count }, () => ({
        id: `feedback-row-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
        cells: Object.fromEntries(table.columns.map((col) => [col.id, '']))
      }));
      const anchorIndex = body.anchorRowId ? table.rows.findIndex((row) => row.id === body.anchorRowId) : -1;
      if (body.position === 'above' && anchorIndex >= 0) table.rows.splice(anchorIndex, 0, ...newRows);
      else if (body.position === 'below' && anchorIndex >= 0) table.rows.splice(anchorIndex + 1, 0, ...newRows);
      else table.rows.push(...newRows);
      renumberFeedbackRows(table);
      table.updatedAt = now;
      state.feedback.updatedAt = now;
      touchProject(project, now);
      return table;
    });
    return json(res, 201, { ok: true, table: result });
  }

  const liveAiFeedbackColumnsMatch = /^\/api\/projects\/([^/]+)\/live-ai\/feedback\/tables\/([^/]+)\/columns$/.exec(pathname);
  if (liveAiFeedbackColumnsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiFeedbackColumnsMatch[1]);
    const tableId = decodeURIComponent(liveAiFeedbackColumnsMatch[2]);
    const body = await readJson(req);
    const label = normalizeString(body.label, '').trim().slice(0, 80);
    if (!label) return apiError(res, 400, '请输入列名称');
    const kind = body.kind === 'timecode' ? 'timecode' : 'text';
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      const table = state.feedback.tables.find((item) => item.id === tableId);
      if (!table) throw Object.assign(new Error('反馈表不存在'), { status: 404 });
      const column = {
        id: `col-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
        label,
        kind,
        width: kind === 'timecode' ? 150 : 180,
        color: 'blue'
      };
      table.columns.push(column);
      table.rows.forEach((row) => { row.cells[column.id] = ''; });
      table.updatedAt = now;
      state.feedback.updatedAt = now;
      touchProject(project, now);
      return table;
    });
    return json(res, 201, { ok: true, table: result });
  }

  const liveAiFeedbackExportMatch = /^\/api\/projects\/([^/]+)\/live-ai\/feedback\/export\.xlsx$/.exec(pathname);
  if (liveAiFeedbackExportMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiFeedbackExportMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const state = liveAiStateOrThrow(project);
    const sheets = state.feedback.tables.map((table) => ({
      name: table.name,
      widths: table.columns.map((col) => Math.max(8, Math.round((col.kind === 'timecode' ? 200 : col.width) / 9))),
      styles: {
        bodyFontSize: 16,
        headerFontSize: 18,
        rowHeight: 34,
        headerStyles: table.columns.map((col) => ({
          fill: col.color === 'red' ? 'FF0000' : col.color === 'yellow' ? 'FFFF00' : '4472C4',
          text: col.color === 'yellow' ? '000000' : 'FFFFFF'
        }))
      },
      rows: [
        table.columns.map((col) => col.label),
        ...table.rows.map((row) => table.columns.map((col) => row.cells[col.id] || ''))
      ]
    }));
    const workbook = buildXlsx(sheets);
    const asciiName = `ai-feedback-${new Date().toISOString().slice(0, 10)}.xlsx`;
    const utf8Name = encodeURIComponent(`${project.title}-修改意见反馈表.xlsx`);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`,
      'Content-Length': workbook.length,
      'Cache-Control': 'no-store'
    });
    return res.end(workbook);
  }

  const liveAiMatch = /^\/api\/projects\/([^/]+)\/live-ai$/.exec(pathname);
  if (liveAiMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiMatch[1]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    liveAiStateOrThrow(project);
    return json(res, 200, liveAiLibraryView(project, req.auth.user));
  }

  const liveAiEpisodeCollectionMatch = /^\/api\/projects\/([^/]+)\/live-ai\/episodes$/.exec(pathname);
  if (liveAiEpisodeCollectionMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiEpisodeCollectionMatch[1]);
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      const number = Math.max(1, Math.floor(Number(body.number) || 1));
      if (state.episodes.some((episode) => episode.number === number)) {
        throw Object.assign(new Error('该集数已经存在，可直接在该集继续添加片段'), { status: 409 });
      }
      const episode = {
        id: newId('live-ep'),
        number,
        title: normalizeString(body.title, `第${number}集`).slice(0, 120) || `第${number}集`,
        notes: normalizeString(body.notes, ''),
        segments: [],
        createdAt: now,
        updatedAt: now
      };
      state.episodes.push(episode);
      state.episodes.sort((a, b) => a.number - b.number);
      state.updatedAt = now;
      touchProject(project, now);
      return episode;
    });
    return json(res, 201, { ok: true, episode: result });
  }

  const liveAiEpisodeItemMatch = /^\/api\/projects\/([^/]+)\/live-ai\/episodes\/([^/]+)$/.exec(pathname);
  if (liveAiEpisodeItemMatch && (req.method === 'PUT' || req.method === 'DELETE')) {
    const projectId = decodeURIComponent(liveAiEpisodeItemMatch[1]);
    const episodeId = decodeURIComponent(liveAiEpisodeItemMatch[2]);
    const body = req.method === 'PUT' ? await readJson(req) : {};
    await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      const index = state.episodes.findIndex((episode) => episode.id === episodeId);
      if (index < 0) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      if (req.method === 'DELETE') {
        state.episodes.splice(index, 1);
        state.outputs = state.outputs.filter((output) => output.episodeId !== episodeId);
        state.updatedAt = now;
        touchProject(project, now);
        return;
      }
      const number = Math.max(1, Math.floor(Number(body.number ?? state.episodes[index].number) || 1));
      if (state.episodes.some((episode) => episode.id !== episodeId && episode.number === number)) {
        throw Object.assign(new Error('该集数已经存在'), { status: 409 });
      }
      state.episodes[index] = {
        ...state.episodes[index],
        number,
        title: normalizeString(body.title, state.episodes[index].title).slice(0, 120),
        notes: normalizeString(body.notes, state.episodes[index].notes),
        updatedAt: now
      };
      state.episodes.sort((a, b) => a.number - b.number);
      state.updatedAt = now;
      touchProject(project, now);
    });
    return json(res, 200, { ok: true });
  }

  const liveAiSegmentCollectionMatch = /^\/api\/projects\/([^/]+)\/live-ai\/episodes\/([^/]+)\/segments$/.exec(pathname);
  if (liveAiSegmentCollectionMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiSegmentCollectionMatch[1]);
    const episodeId = decodeURIComponent(liveAiSegmentCollectionMatch[2]);
    const body = await readJson(req);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      const episode = state.episodes.find((item) => item.id === episodeId);
      if (!episode) throw Object.assign(new Error('剧集不存在'), { status: 404 });
      const number = Math.max(1, Math.floor(Number(body.number) || Math.max(0, ...episode.segments.map((segment) => segment.number)) + 1));
      if (episode.segments.some((segment) => segment.number === number)) {
        throw Object.assign(new Error('该片段编号已经存在'), { status: 409 });
      }
      const segment = {
        id: newId('live-seg'),
        number,
        title: normalizeString(body.title, `第${number}片段`).slice(0, 120) || `第${number}片段`,
        instructions: normalizeString(body.instructions, ''),
        sourceVideo: null,
        revisions: [],
        confirmedRevisionId: '',
        noMoreChanges: false,
        storyboard: null,
        createdAt: now,
        updatedAt: now
      };
      episode.segments.push(segment);
      episode.segments.sort((a, b) => a.number - b.number);
      episode.updatedAt = now;
      state.updatedAt = now;
      touchProject(project, now);
      return segment;
    });
    return json(res, 201, { ok: true, segment: result });
  }

  const liveAiSegmentItemMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)$/.exec(pathname);
  if (liveAiSegmentItemMatch && (req.method === 'PUT' || req.method === 'DELETE')) {
    const projectId = decodeURIComponent(liveAiSegmentItemMatch[1]);
    const segmentId = decodeURIComponent(liveAiSegmentItemMatch[2]);
    const body = req.method === 'PUT' ? await readJson(req) : {};
    const removedPaths = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      for (const episode of state.episodes) {
        const index = episode.segments.findIndex((segment) => segment.id === segmentId);
        if (index < 0) continue;
        if (req.method === 'DELETE') {
          if (!canDeleteLiveAiSegment(req.auth.user, project)) {
            throw Object.assign(new Error('只有导演、制片或管理员可以删除剧集片段'), { status: 403 });
          }
          const [removed] = episode.segments.splice(index, 1);
          const outputFiles = state.outputs
            .filter((output) => output.segmentId === segmentId)
            .flatMap((output) => [
              output.relativePath,
              ...(output.previousVersions || []).map((previous) => previous.relativePath)
            ])
            .filter(Boolean);
          episode.segments
            .sort((a, b) => a.number - b.number)
            .forEach((item, itemIndex) => {
              const nextNumber = itemIndex + 1;
              if (item.number !== nextNumber) {
                item.number = nextNumber;
                item.updatedAt = now;
              }
            });
          const segmentNumbers = new Map(episode.segments.map((item) => [item.id, item.number]));
          state.outputs = state.outputs
            .filter((output) => output.segmentId !== segmentId)
            .map((output) => {
              const nextNumber = segmentNumbers.get(output.segmentId);
              if (!nextNumber || output.segmentNumber === nextNumber) return output;
              return { ...output, segmentNumber: nextNumber };
            });
          const mediaFiles = [
            removed.sourceVideo,
            ...(removed.storyboards || []),
            ...(removed.revisions || [])
          ].filter(Boolean).map((media) => media.relativePath);
          episode.updatedAt = now;
          state.updatedAt = now;
          touchProject(project, now);
          return [
            ...mediaFiles.map((relativePath) => path.join(LIVE_AI_EXTERNAL_BASE, relativePath)),
            ...outputFiles.map((relativePath) => path.join(FINAL_FILM_EXTERNAL_BASE, relativePath))
          ];
        } else {
          const previous = episode.segments[index];
          const instructions = normalizeString(body.instructions, previous.instructions);
          const title = normalizeString(body.title, previous.title).trim().slice(0, 120);
          if (!title) throw Object.assign(new Error('片段标题不能为空'), { status: 400 });
          const next = {
            ...previous,
            title,
            instructions,
            noMoreChanges: instructions !== previous.instructions ? false : previous.noMoreChanges,
            updatedAt: now
          };
          episode.segments[index] = next;
        }
        episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return [];
      }
      throw Object.assign(new Error('片段不存在'), { status: 404 });
    });
    await Promise.all(removedPaths.map((filePath) => fsp.rm(filePath, { force: true }).catch(() => {})));
    return json(res, 200, { ok: true, removedFiles: removedPaths.length });
  }

  const liveAiSourceAnnotationsMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/source-annotations$/.exec(pathname);
  if (liveAiSourceAnnotationsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiSourceAnnotationsMatch[1]);
    const segmentId = decodeURIComponent(liveAiSourceAnnotationsMatch[2]);
    const body = await readJson(req);
    const content = String(body.content || '').trim();
    if (!content) return apiError(res, 400, '请输入实拍片段批注内容');
    if (content.length > 4000) return apiError(res, 400, '单条批注不能超过 4000 个字符');
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const target = findLiveAiSegment(project, segmentId);
      if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
      if (!target.segment.sourceVideo) throw Object.assign(new Error('请先上传实拍视频'), { status: 400 });
      const frameRate = Math.max(1, Math.min(120, Number(body.frameRate) || 25));
      const timecodeSeconds = Math.max(0, Math.min(24 * 60 * 60, Number(body.timecodeSeconds) || 0));
      const item = {
        id: newId('live-note'),
        timecodeSeconds: Math.round(timecodeSeconds * 1000) / 1000,
        frame: Math.floor(timecodeSeconds * frameRate),
        frameRate,
        x: body.x === null || body.x === undefined ? null : Math.max(0, Math.min(1, Number(body.x) || 0)),
        y: body.y === null || body.y === undefined ? null : Math.max(0, Math.min(1, Number(body.y) || 0)),
        content: content.slice(0, 4000),
        authorUserId: req.auth.user.id,
        authorName: req.auth.user.displayName || req.auth.user.username || '成员',
        createdAt: now
      };
      target.segment.sourceAnnotations = normalizeLiveAiSourceAnnotations([...(target.segment.sourceAnnotations || []), item]);
      target.segment.updatedAt = now;
      target.episode.updatedAt = now;
      target.state.updatedAt = now;
      touchProject(project, now);
      return item;
    });
    return json(res, 201, { ok: true, annotation: result });
  }

  const liveAiSourceAnnotationMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/source-annotations\/([^/]+)$/.exec(pathname);
  if (liveAiSourceAnnotationMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(liveAiSourceAnnotationMatch[1]);
    const segmentId = decodeURIComponent(liveAiSourceAnnotationMatch[2]);
    const annotationId = decodeURIComponent(liveAiSourceAnnotationMatch[3]);
    await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const target = findLiveAiSegment(project, segmentId);
      if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
      const annotations = normalizeLiveAiSourceAnnotations(target.segment.sourceAnnotations);
      const annotation = annotations.find((item) => item.id === annotationId);
      if (!annotation) throw Object.assign(new Error('批注不存在'), { status: 404 });
      if (annotation.authorUserId !== req.auth.user.id && !canDeleteLiveAiSegments(req.auth.user, project)) {
        throw Object.assign(new Error('没有删除该批注的权限'), { status: 403 });
      }
      target.segment.sourceAnnotations = annotations.filter((item) => item.id !== annotationId);
      target.segment.updatedAt = now;
      target.episode.updatedAt = now;
      target.state.updatedAt = now;
      touchProject(project, now);
    });
    return json(res, 200, { ok: true });
  }

  const liveAiSourceUploadMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/source\/upload$/.exec(pathname);
  if (liveAiSourceUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiSourceUploadMatch[1]);
    const segmentId = decodeURIComponent(liveAiSourceUploadMatch[2]);
    const mimeType = String(req.headers['content-type'] || 'video/mp4').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || '实拍素材.mp4'));
    const upload = await receiveFinalFilmUpload(req, MAX_FINAL_VIDEO_BYTES, '实拍视频');
    try {
      const result = await mutateStore(async (store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const state = liveAiStateOrThrow(project);
        let target = null;
        for (const episode of state.episodes) {
          const segment = episode.segments.find((item) => item.id === segmentId);
          if (segment) { target = { episode, segment }; break; }
        }
        if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
        const ext = drawVideoExtension(originalName, mimeType);
        const fileName = `${safeStorageSegment(project.title, '项目')}-第${target.episode.number}集-第${target.segment.number}片段-实拍素材${ext}`;
        const saved = await saveLiveAiUploadedFile(project, upload, ['实拍素材', liveAiEpisodeFolderName(target.episode.number), liveAiSegmentFolderName(target.segment.number)], fileName);
        const media = {
          id: newId('live-media'), originalName: path.basename(originalName).slice(0, 220), fileName,
          relativePath: saved.relativePath, mimeType: drawVideoMimeType(mimeType, originalName),
          size: saved.size, uploadedBy: req.auth.user.id, uploadedByName: req.auth.user.displayName || req.auth.user.username || '成员', createdAt: now
        };
        target.segment.sourceVideo = media;
        target.segment.updatedAt = now;
        target.episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return liveAiLibraryView(project, req.auth.user);
      });
      return json(res, 201, result);
    } finally {
      await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
    }
  }

  const liveAiSourceDeleteMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/source$/.exec(pathname);
  if (liveAiSourceDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(liveAiSourceDeleteMatch[1]);
    const segmentId = decodeURIComponent(liveAiSourceDeleteMatch[2]);
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      for (const episode of state.episodes) {
        const segment = episode.segments.find((item) => item.id === segmentId);
        if (!segment) continue;
        const media = segment.sourceVideo;
        if (!media) throw Object.assign(new Error('实拍视频不存在'), { status: 404 });
        segment.sourceVideo = null;
        segment.updatedAt = now;
        episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return media;
      }
      throw Object.assign(new Error('片段不存在'), { status: 404 });
    });
    await fsp.rm(liveAiMediaPath(removed), { force: true }).catch(() => {});
    return json(res, 200, { ok: true });
  }

  const liveAiRevisionUploadMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/upload$/.exec(pathname);
  if (liveAiRevisionUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiRevisionUploadMatch[1]);
    const segmentId = decodeURIComponent(liveAiRevisionUploadMatch[2]);
    const mimeType = String(req.headers['content-type'] || 'video/mp4').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || 'AI片段.mp4'));
    const upload = await receiveFinalFilmUpload(req, MAX_FINAL_VIDEO_BYTES, 'AI片段视频');
    const users = await listUsersPublic();
    try {
      const result = await mutateStore(async (store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const state = liveAiStateOrThrow(project);
        let target = null;
        for (const episode of state.episodes) {
          const segment = episode.segments.find((item) => item.id === segmentId);
          if (segment) { target = { episode, segment }; break; }
        }
        if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
        const revisionsBeforeUpload = target.segment.revisions.map((revision) => ({ ...revision, annotations: [...(revision.annotations || [])] }));
        const version = Math.max(0, ...target.segment.revisions.map((revision) => revision.version)) + 1;
        const ext = drawVideoExtension(originalName, mimeType);
        const fileName = `${safeStorageSegment(project.title, '项目')}-第${target.episode.number}集-第${target.segment.number}片段-${version}${ext}`;
        const saved = await saveLiveAiUploadedFile(project, upload, ['AI制作片段', liveAiEpisodeFolderName(target.episode.number), liveAiSegmentFolderName(target.segment.number)], fileName);
        const revision = {
          id: newId('live-rev'),
          version,
          originalName: path.basename(originalName).slice(0, 220),
          fileName,
          relativePath: saved.relativePath,
          mimeType: drawVideoMimeType(mimeType, originalName),
          size: saved.size,
          feedback: '',
          instructions: '',
          annotations: [],
          uploadedBy: req.auth.user.id,
          uploadedByName: req.auth.user.displayName || req.auth.user.username || '成员',
          confirmedAt: '',
          createdAt: now
        };
        target.segment.revisions.push(revision);
        target.segment.noMoreChanges = false;
        target.segment.updatedAt = now;
        target.episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        const notifiedAnnotators = notifyLiveAiRevisionAnnotators(store, project, target.episode, target.segment, revision, revisionsBeforeUpload, users, req.auth.user, now);
        return { view: liveAiLibraryView(project, req.auth.user), notifiedAnnotators };
      });
      return json(res, 201, { ...result.view, notifiedAnnotators: result.notifiedAnnotators });
    } finally {
      await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
    }
  }

  const liveAiStoryboardDeleteMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/storyboards\/([^/]+)$/.exec(pathname);
  if (liveAiStoryboardDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(liveAiStoryboardDeleteMatch[1]);
    const segmentId = decodeURIComponent(liveAiStoryboardDeleteMatch[2]);
    const imageId = decodeURIComponent(liveAiStoryboardDeleteMatch[3]);
    const removed = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      for (const episode of state.episodes) {
        const segment = episode.segments.find((item) => item.id === segmentId);
        if (!segment) continue;
        const index = (segment.storyboards || []).findIndex((image) => image.id === imageId);
        if (index < 0) throw Object.assign(new Error('故事板图片不存在'), { status: 404 });
        const [image] = segment.storyboards.splice(index, 1);
        segment.storyboard = segment.storyboards[segment.storyboards.length - 1] || null;
        segment.updatedAt = now;
        episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return image;
      }
      throw Object.assign(new Error('片段不存在'), { status: 404 });
    });
    await fsp.rm(liveAiMediaPath(removed), { force: true }).catch(() => {});
    return json(res, 200, { ok: true });
  }

  const liveAiStoryboardUploadMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/storyboard\/upload$/.exec(pathname);
  if (liveAiStoryboardUploadMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiStoryboardUploadMatch[1]);
    const segmentId = decodeURIComponent(liveAiStoryboardUploadMatch[2]);
    const mimeType = String(req.headers['content-type'] || 'image/png').split(';')[0].toLowerCase();
    const originalName = decodeURIComponent(String(req.headers['x-filename'] || '故事板.png'));
    const upload = await receiveFinalFilmUpload(req, 100 * 1024 * 1024, '故事板图片');
    try {
      const result = await mutateStore(async (store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const state = liveAiStateOrThrow(project);
        let target = null;
        for (const episode of state.episodes) {
          const segment = episode.segments.find((item) => item.id === segmentId);
          if (segment) { target = { episode, segment }; break; }
        }
        if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
        const ext = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(path.extname(originalName).toLowerCase()) ? path.extname(originalName).toLowerCase() : '.png';
        const fileName = `${safeStorageSegment(project.title, '项目')}-第${target.episode.number}集-第${target.segment.number}片段-故事板-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
        const saved = await saveLiveAiUploadedFile(project, upload, ['故事板', liveAiEpisodeFolderName(target.episode.number), liveAiSegmentFolderName(target.segment.number)], fileName);
        const storyboard = {
          id: newId('live-board'), originalName: path.basename(originalName).slice(0, 220), fileName,
          relativePath: saved.relativePath, mimeType, size: saved.size, createdAt: now
        };
        target.segment.storyboards = [...(target.segment.storyboards || []), storyboard];
        target.segment.storyboard = storyboard;
        target.segment.updatedAt = now;
        target.episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return liveAiLibraryView(project, req.auth.user);
      });
      return json(res, 201, result);
    } finally {
      await fsp.rm(upload.tempPath, { force: true }).catch(() => {});
    }
  }

  const liveAiRevisionAnnotationsMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)\/annotations$/.exec(pathname);
  if (liveAiRevisionAnnotationsMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiRevisionAnnotationsMatch[1]);
    const segmentId = decodeURIComponent(liveAiRevisionAnnotationsMatch[2]);
    const revisionId = decodeURIComponent(liveAiRevisionAnnotationsMatch[3]);
    const body = await readJson(req);
    const content = String(body.content || '').trim();
    if (!content) return apiError(res, 400, '请输入AI片段批注内容');
    if (content.length > 4000) return apiError(res, 400, '单条批注不能超过 4000 个字符');
    const users = await listUsersPublic();
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const target = findLiveAiSegment(project, segmentId);
      if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
      const revision = target.segment.revisions.find((item) => item.id === revisionId);
      if (!revision) throw Object.assign(new Error('AI修改片段不存在'), { status: 404 });
      if (revision.confirmedAt) throw Object.assign(new Error('该片段已确认无修改，请先取消确认后再添加批注'), { status: 409 });
      const frameRate = Math.max(1, Math.min(120, Number(body.frameRate) || 25));
      const timecodeSeconds = Math.max(0, Math.min(24 * 60 * 60, Number(body.timecodeSeconds) || 0));
      const item = {
        id: newId('live-rev-note'),
        timecodeSeconds: Math.round(timecodeSeconds * 1000) / 1000,
        frame: Math.floor(timecodeSeconds * frameRate),
        frameRate,
        x: body.x === null || body.x === undefined ? null : Math.max(0, Math.min(1, Number(body.x) || 0)),
        y: body.y === null || body.y === undefined ? null : Math.max(0, Math.min(1, Number(body.y) || 0)),
        content: content.slice(0, 4000),
        authorUserId: req.auth.user.id,
        authorName: req.auth.user.displayName || req.auth.user.username || '成员',
        createdAt: now
      };
      revision.annotations = normalizeLiveAiSourceAnnotations([...(revision.annotations || []), item]);
      revision.updatedAt = now;
      target.segment.updatedAt = now;
      target.episode.updatedAt = now;
      target.state.updatedAt = now;
      touchProject(project, now);
      const uploader = liveAiActiveUser(project, users, revision.uploadedBy, req.auth.user.id);
      const notified = upsertLiveAiRevisionAnnotationNotification(store, project, target.episode, target.segment, revision, item, uploader, req.auth.user, now);
      return { annotation: item, notified: notified ? [notified] : [] };
    });
    return json(res, 201, { ok: true, annotation: result.annotation, notified: result.notified, notifiedCount: result.notified.length });
  }

  const liveAiRevisionAnnotationMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)\/annotations\/([^/]+)$/.exec(pathname);
  if (liveAiRevisionAnnotationMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(liveAiRevisionAnnotationMatch[1]);
    const segmentId = decodeURIComponent(liveAiRevisionAnnotationMatch[2]);
    const revisionId = decodeURIComponent(liveAiRevisionAnnotationMatch[3]);
    const annotationId = decodeURIComponent(liveAiRevisionAnnotationMatch[4]);
    await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const target = findLiveAiSegment(project, segmentId);
      if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
      const revision = target.segment.revisions.find((item) => item.id === revisionId);
      if (!revision) throw Object.assign(new Error('AI修改片段不存在'), { status: 404 });
      const annotations = normalizeLiveAiSourceAnnotations(revision.annotations);
      const annotation = annotations.find((item) => item.id === annotationId);
      if (!annotation) throw Object.assign(new Error('批注不存在'), { status: 404 });
      if (revision.confirmedAt) throw Object.assign(new Error('该片段已确认无修改，请先取消确认后再删除批注'), { status: 409 });
      if (annotation.authorUserId !== req.auth.user.id && !canDeleteLiveAiSegments(req.auth.user, project)) {
        throw Object.assign(new Error('没有删除该批注的权限'), { status: 403 });
      }
      revision.annotations = annotations.filter((item) => item.id !== annotationId);
      revision.updatedAt = now;
      target.segment.updatedAt = now;
      target.episode.updatedAt = now;
      target.state.updatedAt = now;
      touchProject(project, now);
    });
    return json(res, 200, { ok: true });
  }

  const liveAiRevisionFeedbackMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)\/feedback$/.exec(pathname);
  if (liveAiRevisionFeedbackMatch && req.method === 'PUT') {
    const projectId = decodeURIComponent(liveAiRevisionFeedbackMatch[1]);
    const segmentId = decodeURIComponent(liveAiRevisionFeedbackMatch[2]);
    const revisionId = decodeURIComponent(liveAiRevisionFeedbackMatch[3]);
    const body = await readJson(req);
    const feedback = normalizeString(body.feedback, '').slice(0, 12000);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      for (const episode of state.episodes) {
        const segment = episode.segments.find((item) => item.id === segmentId);
        if (!segment) continue;
        const revision = segment.revisions.find((item) => item.id === revisionId);
        if (!revision) throw Object.assign(new Error('AI修改片段不存在'), { status: 404 });
        if (revision.confirmedAt) throw Object.assign(new Error('该片段已确认无修改，请先取消确认后再编辑修改意见'), { status: 409 });
        revision.feedback = feedback;
        segment.updatedAt = now;
        episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return liveAiLibraryView(project, req.auth.user);
      }
      throw Object.assign(new Error('片段不存在'), { status: 404 });
    });
    return json(res, 200, result);
  }

  const liveAiUnconfirmMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)\/unconfirm$/.exec(pathname);
  if (liveAiUnconfirmMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiUnconfirmMatch[1]);
    const segmentId = decodeURIComponent(liveAiUnconfirmMatch[2]);
    const revisionId = decodeURIComponent(liveAiUnconfirmMatch[3]);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      for (const episode of state.episodes) {
        const segment = episode.segments.find((item) => item.id === segmentId);
        if (!segment) continue;
        const revision = segment.revisions.find((item) => item.id === revisionId);
        if (!revision) throw Object.assign(new Error('修改片段不存在'), { status: 404 });
        if (!revision.confirmedAt) throw Object.assign(new Error('当前修改片段尚未确认无修改'), { status: 400 });
        revision.confirmedAt = '';
        const removedFinalFiles = [];
        if (segment.confirmedRevisionId === revisionId) {
          segment.confirmedRevisionId = '';
          segment.noMoreChanges = false;
          const output = state.outputs.find((item) => item.segmentId === segmentId);
          if (output) {
            removedFinalFiles.push(liveAiOutputPath(output));
            state.outputs = state.outputs.filter((item) => item.segmentId !== segmentId);
          }
        }
        segment.updatedAt = now;
        episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return { removedFinalFiles, library: liveAiLibraryView(project, req.auth.user) };
      }
      throw Object.assign(new Error('片段不存在'), { status: 404 });
    });
    await Promise.all(result.removedFinalFiles.map((filePath) => fsp.rm(filePath, { force: true }).catch(() => {})));
    return json(res, 200, result.library);
  }

  const liveAiRevisionDeleteMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)$/.exec(pathname);
  if (liveAiRevisionDeleteMatch && req.method === 'DELETE') {
    const projectId = decodeURIComponent(liveAiRevisionDeleteMatch[1]);
    const segmentId = decodeURIComponent(liveAiRevisionDeleteMatch[2]);
    const revisionId = decodeURIComponent(liveAiRevisionDeleteMatch[3]);
    const result = await mutateStore((store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      for (const episode of state.episodes) {
        const segment = episode.segments.find((item) => item.id === segmentId);
        if (!segment) continue;
        const index = segment.revisions.findIndex((revision) => revision.id === revisionId);
        if (index < 0) throw Object.assign(new Error('修改片段不存在'), { status: 404 });
        const revision = segment.revisions[index];
        if (revision.confirmedAt && !canDeleteConfirmedLiveAiRevision(req.auth.user, project)) {
          throw Object.assign(new Error('该片段已确认无修改，只有导演、制片或管理员可以删除'), { status: 403 });
        }
        segment.revisions.splice(index, 1);
        const removedFinalFiles = [];
        const output = state.outputs.find((item) => item.segmentId === segmentId);
        if (output) {
          const isCurrentOutput = output.revisionId === revisionId || (!output.revisionId && output.revisionVersion === revision.version);
          if (isCurrentOutput) {
            removedFinalFiles.push(liveAiOutputPath(output));
            state.outputs = state.outputs.filter((item) => item.segmentId !== segmentId);
            if (segment.confirmedRevisionId === revisionId) segment.confirmedRevisionId = '';
            segment.noMoreChanges = false;
          } else {
            const remainingVersions = [];
            for (const oldVersion of output.previousVersions || []) {
              const matchesRevision = oldVersion.revisionId === revisionId
                || (!oldVersion.revisionId && oldVersion.revisionVersion === revision.version && oldVersion.fileName === revision.fileName);
              if (matchesRevision) removedFinalFiles.push(path.join(FINAL_FILM_EXTERNAL_BASE, oldVersion.relativePath));
              else remainingVersions.push(oldVersion);
            }
            output.previousVersions = remainingVersions;
          }
        }
        segment.updatedAt = now;
        episode.updatedAt = now;
        state.updatedAt = now;
        touchProject(project, now);
        return { revision, removedFinalFiles };
      }
      throw Object.assign(new Error('片段不存在'), { status: 404 });
    });
    await fsp.rm(liveAiMediaPath(result.revision), { force: true }).catch(() => {});
    await Promise.all(result.removedFinalFiles.map((filePath) => fsp.rm(filePath, { force: true }).catch(() => {})));
    return json(res, 200, { ok: true });
  }

  const liveAiConfirmMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)\/confirm$/.exec(pathname);
  if (liveAiConfirmMatch && req.method === 'POST') {
    const projectId = decodeURIComponent(liveAiConfirmMatch[1]);
    const segmentId = decodeURIComponent(liveAiConfirmMatch[2]);
    const revisionId = decodeURIComponent(liveAiConfirmMatch[3]);
    const result = await mutateStore(async (store, now) => {
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      const state = liveAiStateOrThrow(project);
      let target = null;
      for (const episode of state.episodes) {
        const segment = episode.segments.find((item) => item.id === segmentId);
        if (segment) { target = { episode, segment }; break; }
      }
      if (!target) throw Object.assign(new Error('片段不存在'), { status: 404 });
      const revision = target.segment.revisions.find((item) => item.id === revisionId);
      if (!revision) throw Object.assign(new Error('修改片段不存在'), { status: 404 });
      const sourcePath = liveAiMediaPath(revision);
      await fsp.access(sourcePath);
      const finalEpisodeFolder = liveAiEpisodeFolderName(target.episode.number);
      const finalDir = path.join(FINAL_FILM_EXTERNAL_BASE, safeStorageSegment(project.id, 'project'), 'AI制作成品', finalEpisodeFolder);
      const oldDir = path.join(FINAL_FILM_EXTERNAL_BASE, safeStorageSegment(project.id, 'project'), '旧版本AI制作完成', finalEpisodeFolder);
      await fsp.mkdir(finalDir, { recursive: true });
      const existing = state.outputs.find((output) => output.segmentId === segmentId);
      const previousVersions = existing ? [...(existing.previousVersions || [])] : [];
      if (existing) {
        const oldPath = liveAiOutputPath(existing);
        try {
          await fsp.access(oldPath);
          await fsp.mkdir(oldDir, { recursive: true });
          let oldFileName = existing.fileName;
          let oldTarget = path.join(oldDir, oldFileName);
          if (await fsp.access(oldTarget).then(() => true).catch(() => false)) {
            const parsed = path.parse(oldFileName);
            oldFileName = `${parsed.name}-${Date.now()}${parsed.ext}`;
            oldTarget = path.join(oldDir, oldFileName);
          }
          try { await fsp.rename(oldPath, oldTarget); }
          catch { await fsp.copyFile(oldPath, oldTarget); await fsp.rm(oldPath, { force: true }); }
          previousVersions.push({
            fileName: oldFileName,
            relativePath: path.posix.join(safeStorageSegment(project.id, 'project'), '旧版本AI制作完成', finalEpisodeFolder, oldFileName),
            revisionId: existing.revisionId,
            revisionVersion: existing.revisionVersion,
            confirmedAt: existing.confirmedAt
          });
        } catch {}
      }
      const fileName = revision.fileName;
      const targetPath = path.join(finalDir, fileName);
      await fsp.copyFile(sourcePath, targetPath);
      const output = {
        id: existing?.id || newId('live-ai-output'),
        episodeId: target.episode.id,
        episodeNumber: target.episode.number,
        segmentId: target.segment.id,
        segmentNumber: target.segment.number,
        revisionId: revision.id,
        revisionVersion: revision.version,
        fileName,
        relativePath: path.posix.join(safeStorageSegment(project.id, 'project'), 'AI制作成品', finalEpisodeFolder, fileName),
        mimeType: revision.mimeType,
        size: revision.size,
        instructions: revision.feedback || '',
        confirmedAt: now,
        previousVersions
      };
      state.outputs = state.outputs.filter((item) => item.segmentId !== segmentId);
      state.outputs.push(output);
      target.segment.confirmedRevisionId = revision.id;
      target.segment.noMoreChanges = true;
      revision.confirmedAt = now;
      target.segment.updatedAt = now;
      target.episode.updatedAt = now;
      state.updatedAt = now;
      touchProject(project, now);
      return liveAiLibraryView(project, req.auth.user);
    });
    return json(res, 200, result);
  }

  const liveAiSourceFileMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/source\/(file|download)$/.exec(pathname);
  if (liveAiSourceFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiSourceFileMatch[1]);
    const segmentId = decodeURIComponent(liveAiSourceFileMatch[2]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const found = findLiveAiSegment(project, segmentId);
    if (!found?.segment.sourceVideo) return apiError(res, 404, '实拍视频不存在');
    const media = found.segment.sourceVideo;
    return streamDrawMedia(req, res, liveAiMediaPath(media), media.mimeType, media.originalName, liveAiSourceFileMatch[3] === 'download');
  }

  const liveAiRevisionFileMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/revisions\/([^/]+)\/(file|download)$/.exec(pathname);
  if (liveAiRevisionFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiRevisionFileMatch[1]);
    const segmentId = decodeURIComponent(liveAiRevisionFileMatch[2]);
    const revisionId = decodeURIComponent(liveAiRevisionFileMatch[3]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const found = findLiveAiSegment(project, segmentId);
    const revision = found?.segment.revisions.find((item) => item.id === revisionId);
    if (!revision) return apiError(res, 404, 'AI片段不存在');
    return streamDrawMedia(req, res, liveAiMediaPath(revision), revision.mimeType, revision.originalName, liveAiRevisionFileMatch[4] === 'download');
  }

  const liveAiStoryboardImageFileMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/storyboards\/([^/]+)\/(file|download)$/.exec(pathname);
  if (liveAiStoryboardImageFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiStoryboardImageFileMatch[1]);
    const segmentId = decodeURIComponent(liveAiStoryboardImageFileMatch[2]);
    const imageId = decodeURIComponent(liveAiStoryboardImageFileMatch[3]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const found = findLiveAiSegment(project, segmentId);
    const image = found?.segment.storyboards?.find((item) => item.id === imageId);
    if (!image) return apiError(res, 404, '故事板图片不存在');
    return streamDrawMedia(req, res, liveAiMediaPath(image), image.mimeType, image.originalName, liveAiStoryboardImageFileMatch[4] === 'download');
  }

  const liveAiStoryboardFileMatch = /^\/api\/projects\/([^/]+)\/live-ai\/segments\/([^/]+)\/storyboard\/(file|download)$/.exec(pathname);
  if (liveAiStoryboardFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiStoryboardFileMatch[1]);
    const segmentId = decodeURIComponent(liveAiStoryboardFileMatch[2]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const found = findLiveAiSegment(project, segmentId);
    if (!found?.segment.storyboard) return apiError(res, 404, '故事板图片不存在');
    const media = found.segment.storyboard;
    return streamDrawMedia(req, res, liveAiMediaPath(media), media.mimeType, media.originalName, liveAiStoryboardFileMatch[3] === 'download');
  }

  const liveAiOutputFileMatch = /^\/api\/projects\/([^/]+)\/live-ai\/outputs\/([^/]+)\/(file|download)$/.exec(pathname);
  if (liveAiOutputFileMatch && req.method === 'GET') {
    const projectId = decodeURIComponent(liveAiOutputFileMatch[1]);
    const outputId = decodeURIComponent(liveAiOutputFileMatch[2]);
    await storeQueue;
    const store = await readStore();
    const project = getProjectOrThrow(store, projectId, req.auth.user);
    const state = liveAiStateOrThrow(project);
    const output = state.outputs.find((item) => item.id === outputId);
    if (!output) return apiError(res, 404, 'AI制作成品不存在');
    return streamDrawMedia(req, res, liveAiOutputPath(output), output.mimeType, output.fileName, liveAiOutputFileMatch[3] === 'download');
  }

  const projectItemMatch = /^\/api\/projects\/([^/]+)$/.exec(pathname);
  if (projectItemMatch) {
    const projectId = decodeURIComponent(projectItemMatch[1]);
    if (req.method === 'GET') {
      await storeQueue;
      const store = await readStore();
      const project = getProjectOrThrow(store, projectId, req.auth.user);
      return json(res, 200, { ok: true, project });
    }
    if (req.method === 'PUT') {
      const body = await readJson(req);
      const result = await mutateStore((store, now) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        const cleaned = cleanProject(body, project);
        if (body.progressTag !== undefined && cleaned.progressTag !== project.progressTag && !canEditProjectProgress(req.auth.user, project)) {
          throw Object.assign(new Error('只有导演、制片和管理员可以编辑项目进展'), { status: 403 });
        }
        project.title = cleaned.title;
        project.englishTitle = cleaned.englishTitle;
        project.subtitle = cleaned.subtitle;
        project.status = cleaned.status;
        project.progressTag = cleaned.progressTag;
        project.genre = cleaned.genre;
        project.format = cleaned.format;
        project.targetDuration = cleaned.targetDuration;
        project.logline = cleaned.logline;
        project.synopsis = cleaned.synopsis;
        project.theme = cleaned.theme;
        project.visualStyle = cleaned.visualStyle;
        project.rules = cleaned.rules;
        project.worldNotes = cleaned.worldNotes;
        project.sectionNotes = cleaned.sectionNotes;
        project.coverImageUrl = cleaned.coverImageUrl;
        touchProject(project, now);
        return project;
      });
      return json(res, 200, { ok: true, project: result });
    }
    if (req.method === 'DELETE') {
      await mutateStore((store) => {
        const project = getProjectOrThrow(store, projectId, req.auth.user);
        if (project.ownerUserId !== req.auth.user.id) {
          throw Object.assign(new Error('只有项目创建者可以删除项目'), { status: 403 });
        }
        const index = store.projects.indexOf(project);
        if (index < 0) throw Object.assign(new Error('项目不存在'), { status: 404 });
        store.projects.splice(index, 1);
        store.invitations = store.invitations.filter((invitation) => invitation.projectId !== projectId);
      });
      return json(res, 200, { ok: true });
    }
  }

  return apiError(res, 404, '接口不存在');
}

async function requestHandler(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    req.query = url.searchParams;

    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/health' || pathname.startsWith('/api/auth/')) {
        return await handleAuthOrHealthApi(req, res, pathname);
      }
      const session = await getSessionUser(req);
      if (!session) return apiError(res, 401, '请先登录');
      if (!session.user.permissions.view) return apiError(res, 403, '没有查看权限');
      const isAdminApi = pathname.startsWith('/api/admin/');
      const isWrite = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
      const isLiveAiFeedbackWrite = isWrite && pathname.includes('/live-ai/feedback/');
      const isNotificationRead = isWrite && pathname === '/api/notifications/read';
      if (isAdminApi && !session.user.permissions.manageUsers) {
        return apiError(res, 403, '没有用户管理权限');
      }
      if (isWrite && !isAdminApi && !session.user.permissions.edit && !isLiveAiFeedbackWrite && !isNotificationRead) {
        return apiError(res, 403, '没有编辑权限');
      }
      req.auth = session;
      return await handleApi(req, res, pathname);
    }

    const publicFiles = new Set(['/login.html', '/login.css', '/login.js', '/fonts.css', '/favicon.ico']);
    const isLoginRoute = pathname === '/login' || pathname === '/login.html';
    const isPublicFile = publicFiles.has(pathname) || pathname.startsWith('/fonts/');

    if (pathname === '/favicon.ico') {
      res.writeHead(204);
      return res.end();
    }

    if (isLoginRoute || isPublicFile) {
      const session = await getSessionUser(req);
      if (session && session.user.permissions.view && isLoginRoute) return redirect(res, '/');
      if (isLoginRoute) {
        const loginFile = path.join(PUBLIC_DIR, 'login.html');
        if (await serveFile(res, loginFile)) return;
      }
      if (isPublicFile) {
        const filePath = safeJoin(PUBLIC_DIR, pathname.slice(1));
        if (filePath && (await serveFile(res, filePath))) return;
      }
      return apiError(res, 404, '登录资源不存在');
    }

    const session = await getSessionUser(req);
    if (!session) {
      if (pathname === '/' || pathname === '/index.html' || String(req.headers.accept || '').includes('text/html')) {
        return redirect(res, '/login');
      }
      return apiError(res, 401, '请先登录');
    }
    if (!session.user.permissions.view) {
      return redirect(res, '/login?denied=1');
    }

    if (pathname.startsWith('/uploads/')) {
      const relative = pathname.slice('/uploads/'.length);
      const filePath = safeJoin(UPLOAD_DIR, relative);
      if (filePath && (await serveFile(res, filePath))) return;
      return apiError(res, 404, '图片不存在');
    }

    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const filePath = safeJoin(PUBLIC_DIR, relative);
    if (filePath && (await serveFile(res, filePath))) return;

    if (!path.extname(pathname)) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      if (await serveFile(res, fallback)) return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 · 页面不存在');
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      apiError(res, error.status || 500, error.message || '服务器内部错误');
    } else {
      res.end();
    }
  }
}

function safeStorageSegment(value, fallback = '未命名') {
  return String(value || fallback).replace(/[\\/:*?"<>|\n\r\t]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 90) || fallback;
}

function liveAiProjectFolderName(project) {
  return `${safeStorageSegment(project?.title, '项目')}-${safeStorageSegment(project?.id, 'project')}`;
}

function liveAiEpisodeFolderName(number) {
  return `第${String(Math.max(1, Number(number) || 1)).padStart(2, '0')}集`;
}

function liveAiSegmentFolderName(number) {
  return `第${String(Math.max(1, Number(number) || 1)).padStart(2, '0')}片段`;
}

async function ensureLiveAiProjectFolders(project) {
  try {
    const stat = await fsp.stat(DRAW_VIDEO_EXTERNAL_DIR);
    if (!stat.isDirectory()) throw new Error('not-directory');
  } catch {
    throw Object.assign(new Error('西漫云创外置机械硬盘未连接，无法使用实拍+AI项目'), { status: 503 });
  }
  const projectFolder = liveAiProjectFolderName(project);
  const root = path.join(LIVE_AI_EXTERNAL_BASE, projectFolder);
  await Promise.all([
    fsp.mkdir(path.join(root, '实拍素材'), { recursive: true }),
    fsp.mkdir(path.join(root, 'AI制作片段'), { recursive: true }),
    fsp.mkdir(path.join(root, '故事板'), { recursive: true }),
    fsp.mkdir(path.join(root, '图片资产'), { recursive: true }),
    fsp.mkdir(path.join(FINAL_FILM_EXTERNAL_BASE, safeStorageSegment(project.id, 'project'), 'AI制作成品'), { recursive: true }),
    fsp.mkdir(path.join(FINAL_FILM_EXTERNAL_BASE, safeStorageSegment(project.id, 'project'), '旧版本AI制作完成'), { recursive: true })
  ]);
  return { root, projectFolder };
}

async function saveLiveAiUploadedFile(project, upload, targetParts, fileName) {
  const { root, projectFolder } = await ensureLiveAiProjectFolders(project);
  const targetDirectory = path.join(root, ...targetParts);
  await fsp.mkdir(targetDirectory, { recursive: true });
  const targetPath = path.join(targetDirectory, fileName);
  await fsp.copyFile(upload.tempPath, targetPath);
  return {
    relativePath: path.posix.join(projectFolder, ...targetParts.map((part) => part), fileName),
    size: upload.size
  };
}

function liveAiMediaUrls(projectId, segmentId, kind, revisionId = '') {
  const base = `/api/projects/${encodeURIComponent(projectId)}/live-ai/segments/${encodeURIComponent(segmentId)}`;
  if (kind === 'source') return { url: `${base}/source/file`, downloadUrl: `${base}/source/download` };
  if (kind === 'storyboard') return { url: `${base}/storyboard/file`, downloadUrl: `${base}/storyboard/download` };
  if (kind === 'revision') {
    const revisionBase = `${base}/revisions/${encodeURIComponent(revisionId)}`;
    return { url: `${revisionBase}/file`, downloadUrl: `${revisionBase}/download` };
  }
  return { url: '', downloadUrl: '' };
}

function liveAiStoryboardUrls(projectId, segmentId, imageId) {
  const base = `/api/projects/${encodeURIComponent(projectId)}/live-ai/segments/${encodeURIComponent(segmentId)}/storyboards/${encodeURIComponent(imageId)}`;
  return { url: `${base}/file`, downloadUrl: `${base}/download` };
}

function liveAiStateOrThrow(project) {
  if (normalizeWorkflowType(project?.workflowType) !== 'live-ai') {
    throw Object.assign(new Error('当前项目不是实拍+AI项目'), { status: 400 });
  }
  project.liveAi = normalizeLiveAiState(project.liveAi, project);
  return project.liveAi;
}

function findLiveAiSegment(project, segmentId) {
  const state = liveAiStateOrThrow(project);
  for (const episode of state.episodes) {
    const segment = episode.segments.find((item) => item.id === segmentId);
    if (segment) return { state, episode, segment };
  }
  return null;
}

function liveAiMediaPath(media) {
  return path.join(LIVE_AI_EXTERNAL_BASE, media.relativePath);
}

function liveAiOutputPath(output) {
  return path.join(FINAL_FILM_EXTERNAL_BASE, output.relativePath);
}

function liveAiActiveUser(project, users, userId, excludeId = '') {
  if (!userId || userId === excludeId) return null;
  const user = (users || []).find((item) => item.id === userId && item.active !== false && item.permissions?.view !== false);
  return user && canAccessProject(project, user) ? user : null;
}

function upsertLiveAiRevisionAnnotationNotification(store, project, episode, segment, revision, annotation, uploader, actor, now) {
  if (!uploader) return null;
  store.notifications = normalizeNotifications(store.notifications);
  const excerpt = String(annotation.content || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  const payload = {
    id: `notification-${crypto.randomBytes(8).toString('hex')}`,
    userId: uploader.id,
    kind: 'live-ai-revision-annotation',
    title: `${project.title} · 第${episode.number}集 · 第${segment.number}片段 v${revision.version} 有新批注`,
    message: `${actor.displayName || actor.username || '成员'} 对剪辑：${uploader.displayName || uploader.username || '上传者'} 上传的 v${revision.version} 添加了修改批注：${excerpt}，请尽快处理。`,
    feedback: String(annotation.content || '').slice(0, 12000),
    projectId: project.id,
    projectTitle: project.title,
    episodeId: episode.id,
    episodeNumber: Number(episode.number) || 0,
    episodeTitle: episode.title || '',
    finalType: 'live-ai',
    typeLabel: 'AI修改片段',
    version: Math.max(1, Number(revision.version) || 1),
    liveSegmentId: segment.id,
    liveRevisionId: revision.id,
    liveAnnotationId: annotation.id,
    actorUserId: actor.id || '',
    actorName: actor.displayName || actor.username || '',
    createdAt: now,
    updatedAt: now,
    readAt: ''
  };
  const existing = store.notifications.find((item) => item.userId === uploader.id
    && item.kind === 'live-ai-revision-annotation'
    && item.liveAnnotationId === annotation.id
    && !item.readAt);
  if (existing) Object.assign(existing, payload, { id: existing.id, createdAt: existing.createdAt, updatedAt: now });
  else store.notifications.push(payload);
  return { id: uploader.id, displayName: uploader.displayName || uploader.username, professionalRole: uploader.professionalRole, professionalRoleLabel: uploader.professionalRoleLabel };
}

function notifyLiveAiRevisionAnnotators(store, project, episode, segment, newRevision, revisionsBeforeUpload, users, actor, now) {
  const authorIds = [...new Set(revisionsBeforeUpload.flatMap((revision) => (revision.annotations || []).map((annotation) => annotation.authorUserId)).filter(Boolean))]
    .filter((userId) => userId !== actor.id);
  const recipients = authorIds.map((userId) => liveAiActiveUser(project, users, userId, actor.id)).filter(Boolean);
  store.notifications = normalizeNotifications(store.notifications);
  for (const recipient of recipients) {
    store.notifications.push({
      id: `notification-${crypto.randomBytes(8).toString('hex')}`,
      userId: recipient.id,
      kind: 'live-ai-revision-uploaded',
      title: `${project.title} · 第${episode.number}集 · 第${segment.number}片段已有新修改`,
      message: `剪辑：${actor.displayName || actor.username || '上传者'} 已上传新的修改片段 v${newRevision.version}，你之前添加的批注已有新修改，请查看。`,
      feedback: '',
      projectId: project.id,
      projectTitle: project.title,
      episodeId: episode.id,
      episodeNumber: Number(episode.number) || 0,
      episodeTitle: episode.title || '',
      finalType: 'live-ai',
      typeLabel: 'AI修改片段',
      version: Math.max(1, Number(newRevision.version) || 1),
      liveSegmentId: segment.id,
      liveRevisionId: newRevision.id,
      liveAnnotationId: '',
      actorUserId: actor.id || '',
      actorName: actor.displayName || actor.username || '',
      createdAt: now,
      updatedAt: now,
      readAt: ''
    });
  }
  return recipients.map((user) => ({ id: user.id, displayName: user.displayName || user.username, professionalRole: user.professionalRole, professionalRoleLabel: user.professionalRoleLabel }));
}

function liveAiLibraryView(project, user = null) {
  const state = normalizeLiveAiState(project.liveAi, project);
  const canDeleteConfirmed = canDeleteConfirmedLiveAiRevision(user, project);
  return {
    ok: true,
    workflowType: 'live-ai',
    projectId: project.id,
    projectTitle: project.title,
    storage: {
      externalPath: DRAW_VIDEO_EXTERNAL_DIR,
      projectFolder: liveAiProjectFolderName(project)
    },
    episodes: state.episodes.map((episode) => ({
      ...episode,
      segments: episode.segments.map((segment) => {
        const sourceUrls = segment.sourceVideo ? liveAiMediaUrls(project.id, segment.id, 'source') : {};
        const storyboards = segment.storyboards.map((image) => ({ ...image, ...liveAiStoryboardUrls(project.id, segment.id, image.id) }));
        return {
          ...segment,
          sourceVideo: segment.sourceVideo ? { ...segment.sourceVideo, ...sourceUrls } : null,
          storyboard: storyboards.length ? storyboards[storyboards.length - 1] : null,
          storyboards,
          revisions: segment.revisions.map((revision) => ({
            ...revision,
            ...liveAiMediaUrls(project.id, segment.id, 'revision', revision.id),
            canDelete: !revision.confirmedAt || canDeleteConfirmed,
            canUnconfirm: canUnconfirmLiveAiRevision(user, revision)
          })),
          latestRevision: segment.revisions.length
            ? (() => {
                const latest = segment.revisions[segment.revisions.length - 1];
                return {
                  ...latest,
                  ...liveAiMediaUrls(project.id, segment.id, 'revision', latest.id),
                  canDelete: !latest.confirmedAt || canDeleteConfirmed,
                  canUnconfirm: canUnconfirmLiveAiRevision(user, latest)
                };
              })()
            : null,
          requiredAi: Boolean(segment.sourceVideo || segment.instructions || segment.revisions.length)
        };
      })
    })),
    outputs: state.outputs.map((output) => ({
      ...output,
      url: `/api/projects/${encodeURIComponent(project.id)}/live-ai/outputs/${encodeURIComponent(output.id)}/file`,
      downloadUrl: `/api/projects/${encodeURIComponent(project.id)}/live-ai/outputs/${encodeURIComponent(output.id)}/download`
    })),
    totalEpisodes: state.episodes.length,
    totalSegments: state.episodes.reduce((sum, episode) => sum + episode.segments.length, 0),
    totalRevisions: state.episodes.reduce((sum, episode) => sum + episode.segments.reduce((inner, segment) => inner + segment.revisions.length, 0), 0)
  };
}

function drawEpisodeFolderName(episode) {
  return `第${String(Math.max(1, Number(episode?.number) || 1)).padStart(2, '0')}集-${safeStorageSegment(episode?.title, '未命名剧集')}`;
}

function chineseEpisodeNumber(value) {
  const number = Math.max(1, Math.floor(Number(value) || 1));
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const units = ['', '十', '百', '千'];
  if (number < 10) return digits[number];
  if (number < 20) return `十${number % 10 ? digits[number % 10] : ''}`;
  const parts = [];
  let remaining = number;
  let zeroPending = false;
  for (let position = 3; position >= 0; position -= 1) {
    const base = 10 ** position;
    const digit = Math.floor(remaining / base);
    remaining %= base;
    if (!digit) {
      if (parts.length && remaining) zeroPending = true;
      continue;
    }
    if (zeroPending) {
      parts.push('零');
      zeroPending = false;
    }
    parts.push(`${digits[digit]}${units[position]}`);
  }
  return parts.join('');
}

function finalFilmDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${Number(value.month)}-${Number(value.day)}`;
}

function finalEpisodeFolderName(episode) {
  return finalEpisodeFolderNameForType(episode, 'complete');
}

function normalizeFinalFilmType(value, project = null) {
  if (FINAL_FILM_TYPES[value]) return value;
  if (project && normalizeFinalCustomTypes(project.finalCustomTypes).some((item) => item.id === value)) return value;
  return 'complete';
}

function finalFilmTypeMeta(project, value) {
  if (FINAL_FILM_TYPES[value]) return FINAL_FILM_TYPES[value];
  return normalizeFinalCustomTypes(project?.finalCustomTypes).find((item) => item.id === value) || FINAL_FILM_TYPES.complete;
}

function finalFilmTypeList(project) {
  return [...FINAL_FILM_TYPE_KEYS.map((key) => FINAL_FILM_TYPES[key]), ...normalizeFinalCustomTypes(project?.finalCustomTypes)];
}

function finalEpisodeFolderNameForType(episode, type = 'complete', project = null) {
  const meta = finalFilmTypeMeta(project, type);
  return `第${chineseEpisodeNumber(episode?.number)}集${meta.folderSuffix}`;
}

function finalFilmBaseName(project, episode, version, date = new Date(), type = 'complete') {
  const projectName = safeStorageSegment(project?.title, '未命名项目').replace(/\s+/g, '');
  const meta = finalFilmTypeMeta(project, type);
  return `${finalFilmDate(date)}第${chineseEpisodeNumber(episode?.number)}集${projectName}（${meta.fileNameSuffix}）v${Math.max(1, Number(version) || 1)}`;
}

function finalFolderStateKey(type, episodeId) {
  return `${type || 'complete'}:${episodeId}`;
}

function finalFolderState(project, type, episodeId) {
  const states = normalizeFolderUploadStates(project.finalFolderStates);
  return states[finalFolderStateKey(type, episodeId)] || (type === 'complete' ? states[episodeId] : null) || null;
}

function finalFolderDeleted(project, type, episodeId) {
  const folders = normalizeDrawFolders(project.finalFolders);
  return Boolean(folders[finalFolderStateKey(type, episodeId)]?.deleted || (type === 'complete' && folders[episodeId]?.deleted));
}

function nextFinalVersion(videos = []) {
  const used = new Set(videos.map((video) => Math.max(1, Number(video.version) || 1)));
  let version = 1;
  while (used.has(version)) version += 1;
  return version;
}

function canManageFinalFolders(user, project) {
  return canManageDrawFolders(user, project);
}

function canDeleteFinalVideos(user) {
  return isGlobalAdmin(user) || normalizeProfessionalRole(user?.professionalRole, 'screenwriter') === 'management';
}

function canDeleteConfirmedLiveAiRevision(user, project) {
  if (isGlobalAdmin(user)) return true;
  const professionalRole = normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
  if (['producer', 'director'].includes(professionalRole)) return true;
  return ['producer', 'director'].includes(projectMemberRole(project, user.id));
}

function canUnconfirmLiveAiRevision(user, revision) {
  return Boolean(user && revision?.confirmedAt && user.permissions?.edit !== false);
}

function canDeleteLiveAiSegment(user, project) {
  return canDeleteConfirmedLiveAiRevision(user, project);
}

function canDeleteFinalSupplements(user, project) {
  if (isGlobalAdmin(user)) return true;
  const professionalRole = normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
  return ['producer', 'director'].includes(professionalRole)
    || ['producer', 'director'].includes(projectMemberRole(project, user.id));
}

function canReviewFinalFolder(user, project) {
  const professionalRole = normalizeProfessionalRole(user?.professionalRole, 'screenwriter');
  const memberRole = projectMemberRole(project, user.id);
  return professionalRole === 'producer' || professionalRole === 'director' || memberRole === 'producer' || memberRole === 'director';
}

function finalFeedbackRecipientUsers(project, users, actorUserId = '') {
  return (users || []).filter((user) => {
    if (!user || user.id === actorUserId || user.active === false || user.permissions?.view === false) return false;
    if (!['gacha', 'editor'].includes(normalizeProfessionalRole(user.professionalRole, 'screenwriter'))) return false;
    return canAccessProject(project, user);
  });
}

function finalReviewFrameTimecode(seconds, frameRate = 25) {
  const fps = Math.max(1, Number(frameRate) || 25);
  const totalFrames = Math.max(0, Math.round((Number(seconds) || 0) * fps));
  const frames = totalFrames % Math.round(fps);
  const totalSeconds = Math.floor(totalFrames / fps);
  const secs = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mins = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return [hours, mins, secs, frames].map((value) => String(value).padStart(2, '0')).join(':');
}

function finalReviewRoleLabel(role) {
  if (role === 'gacha') return '抽卡';
  if (role === 'editor') return '剪辑';
  return '抽卡+剪辑';
}

function finalReviewUploaderRecipients(project, users, video, actorUserId = '') {
  if (!video?.uploadedBy || video.uploadedBy === actorUserId) return [];
  const uploader = (users || []).find((user) => user.id === video.uploadedBy && user.active !== false && user.permissions?.view !== false);
  return uploader && canAccessProject(project, uploader) ? [uploader] : [];
}

function finalReviewRecipientUsers(project, users, actorUserId = '', assigneeRole = 'all') {
  const wanted = assigneeRole === 'gacha' ? ['gacha'] : assigneeRole === 'editor' ? ['editor'] : ['gacha', 'editor'];
  return (users || []).filter((user) => {
    if (!user || user.id === actorUserId || user.active === false || user.permissions?.view === false) return false;
    if (!wanted.includes(normalizeProfessionalRole(user.professionalRole, 'screenwriter'))) return false;
    return canAccessProject(project, user);
  });
}

function upsertFinalReviewNotifications(store, project, episode, video, comment, recipients, actor, now) {
  const typeMeta = finalFilmTypeMeta(project, video.type || 'complete');
  const excerpt = String(comment.content || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  const timecode = finalReviewFrameTimecode(comment.timecodeSeconds, comment.frameRate);
  store.notifications = normalizeNotifications(store.notifications);
  for (const recipient of recipients) {
    const payload = {
      id: `notification-${crypto.randomBytes(8).toString('hex')}`,
      userId: recipient.id,
      kind: 'final-review',
      title: `${project.title} · 第${episode.number}集 · ${timecode} 有审片批注`,
      message: `剪辑：${comment.notifyUserName || recipient.displayName || recipient.username || '上传者'} · ${typeMeta.label} v${video.version} 有新修改意见：${excerpt}，请尽快处理。`,
      feedback: String(comment.content || '').slice(0, 12000),
      projectId: project.id,
      projectTitle: project.title,
      episodeId: episode.id,
      episodeNumber: Number(episode.number) || 0,
      episodeTitle: episode.title || '',
      finalType: video.type || 'complete',
      typeLabel: typeMeta.label,
      videoId: video.id,
      commentId: comment.id,
      timecodeSeconds: comment.timecodeSeconds,
      frame: comment.frame,
      frameRate: comment.frameRate,
      assigneeRole: comment.assigneeRole,
      priority: comment.priority,
      version: Math.max(1, Number(video.version) || 1),
      actorUserId: actor?.id || '',
      actorName: actor?.displayName || actor?.username || '',
      createdAt: now,
      updatedAt: now,
      readAt: ''
    };
    const existing = store.notifications.find((item) => item.userId === recipient.id
      && item.kind === 'final-review'
      && item.commentId === comment.id
      && !item.readAt);
    if (existing) Object.assign(existing, payload, { id: existing.id, createdAt: existing.createdAt, updatedAt: now });
    else store.notifications.push(payload);
  }
  store.notifications = store.notifications
    .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))
    .slice(0, 2000);
  return recipients.map((user) => ({ id: user.id, displayName: user.displayName || user.username, professionalRole: user.professionalRole, professionalRoleLabel: user.professionalRoleLabel }));
}

function upsertFinalFeedbackNotifications(store, project, episode, video, feedback, recipients, actor, now) {
  const typeMeta = finalFilmTypeMeta(project, video.type || 'complete');
  const excerpt = String(feedback || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  store.notifications = normalizeNotifications(store.notifications);
  for (const recipient of recipients) {
    const payload = {
      id: `notification-${crypto.randomBytes(8).toString('hex')}`,
      userId: recipient.id,
      kind: 'final-feedback',
      title: `${project.title} · 第${episode.number}集有修改`,
      message: `${typeMeta.label} v${video.version} 有新修改批注，请尽快处理。${excerpt ? `修改内容：${excerpt}` : ''}`,
      feedback: String(feedback || '').slice(0, 12000),
      projectId: project.id,
      projectTitle: project.title,
      episodeId: episode.id,
      episodeNumber: Number(episode.number) || 0,
      episodeTitle: episode.title || '',
      finalType: video.type || 'complete',
      typeLabel: typeMeta.label,
      videoId: video.id,
      version: Math.max(1, Number(video.version) || 1),
      actorUserId: actor?.id || '',
      actorName: actor?.displayName || actor?.username || '',
      createdAt: now,
      updatedAt: now,
      readAt: ''
    };
    const existing = store.notifications.find((item) => item.userId === recipient.id
      && item.kind === 'final-feedback'
      && item.videoId === video.id
      && !item.readAt);
    if (existing) Object.assign(existing, payload, { id: existing.id, createdAt: existing.createdAt, updatedAt: now });
    else store.notifications.push(payload);
  }
  store.notifications = store.notifications
    .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))
    .slice(0, 2000);
  return recipients.map((user) => ({ id: user.id, displayName: user.displayName || user.username, professionalRole: user.professionalRole, professionalRoleLabel: user.professionalRoleLabel }));
}

async function getAvailableExternalDrawBase() {
  try {
    const stat = await fsp.stat(DRAW_VIDEO_EXTERNAL_DIR);
    if (!stat.isDirectory()) return null;
    await fsp.mkdir(DRAW_VIDEO_EXTERNAL_BASE, { recursive: true });
    await fsp.access(DRAW_VIDEO_EXTERNAL_BASE, fs.constants.W_OK);
    return DRAW_VIDEO_EXTERNAL_BASE;
  } catch {
    return null;
  }
}

async function ensureDrawEpisodeDirectory(projectId, episode, baseDir, memberFolders = []) {
  const folderName = drawEpisodeFolderName(episode);
  const directory = path.join(baseDir, safeStorageSegment(projectId, 'project'), folderName);
  await fsp.mkdir(directory, { recursive: true });
  await Promise.all(memberFolders.map((member) => fsp.mkdir(path.join(directory, member.folderName), { recursive: true }).catch(() => null)));
  return { directory, folderName };
}

async function getDrawStorageState(project, episodes = [], memberFoldersByEpisode = {}) {
  const externalBase = await getAvailableExternalDrawBase();
  const baseDir = externalBase || DRAW_VIDEO_LOCAL_BASE;
  const storage = externalBase ? 'external' : 'local';
  await fsp.mkdir(DRAW_VIDEO_LOCAL_BASE, { recursive: true });
  await Promise.all(episodes.map((episode) => ensureDrawEpisodeDirectory(project.id, episode, baseDir, memberFoldersByEpisode[episode.id] || []).catch(() => null)));
  return { baseDir, storage, externalAvailable: Boolean(externalBase) };
}

function drawVideoMimeType(mimeType, originalName) {
  const normalized = String(mimeType || '').split(';')[0].toLowerCase();
  const extMap = { 'video/mp4': 'video/mp4', 'video/webm': 'video/webm', 'video/quicktime': 'video/quicktime', 'video/x-m4v': 'video/x-m4v' };
  if (extMap[normalized]) return normalized;
  const ext = path.extname(String(originalName || '')).toLowerCase();
  return ({ '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.m4v': 'video/x-m4v' })[ext] || 'video/mp4';
}

function drawVideoExtension(originalName, mimeType) {
  const mime = drawVideoMimeType(mimeType, originalName);
  return ({ 'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov', 'video/x-m4v': '.m4v' })[mime] || '.mp4';
}

async function saveDrawVideo(project, episode, buffer, originalName, mimeType, memberFolder = null) {
  if (!buffer.length) throw Object.assign(new Error('视频内容为空'), { status: 400 });
  if (buffer.length > MAX_DRAW_VIDEO_BYTES) throw Object.assign(new Error('单个抽卡视频不能超过 500 MB'), { status: 413 });
  const ext = drawVideoExtension(originalName, mimeType);
  const storedName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const externalBase = await getAvailableExternalDrawBase();
  const attempts = [
    externalBase ? { baseDir: externalBase, storage: 'external' } : null,
    { baseDir: DRAW_VIDEO_LOCAL_BASE, storage: 'local' }
  ].filter(Boolean);
  let lastError = null;
  for (const attempt of attempts) {
    try {
      const { directory, folderName } = await ensureDrawEpisodeDirectory(project.id, episode, attempt.baseDir, memberFolder ? [memberFolder] : []);
      const targetDirectory = memberFolder ? path.join(directory, memberFolder.folderName) : directory;
      await fsp.writeFile(path.join(targetDirectory, storedName), buffer);
      return {
        storage: attempt.storage,
        relativePath: path.posix.join(safeStorageSegment(project.id, 'project'), folderName, ...(memberFolder ? [memberFolder.folderName] : []), storedName),
        storedName,
        mimeType: drawVideoMimeType(mimeType, originalName),
        size: buffer.length
      };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('视频保存失败');
}

async function getAvailableFinalFilmBase() {
  try {
    const stat = await fsp.stat(DRAW_VIDEO_EXTERNAL_DIR);
    if (!stat.isDirectory()) return null;
    await fsp.mkdir(FINAL_FILM_EXTERNAL_BASE, { recursive: true });
    await fsp.access(FINAL_FILM_EXTERNAL_BASE, fs.constants.W_OK);
    return FINAL_FILM_EXTERNAL_BASE;
  } catch {
    return null;
  }
}

async function ensureFinalFilmDirectories(projectId, episode, baseDir, typeMeta, { includeMaster = true } = {}) {
  const projectDirectory = path.join(baseDir, safeStorageSegment(projectId, 'project'));
  const episodeFolderName = `第${chineseEpisodeNumber(episode?.number)}集${typeMeta.folderSuffix}`;
  const episodeDirectory = path.join(projectDirectory, episodeFolderName);
  const masterDirectory = path.join(projectDirectory, typeMeta.masterFolderName);
  await fsp.mkdir(episodeDirectory, { recursive: true });
  if (includeMaster) await fsp.mkdir(masterDirectory, { recursive: true });
  return { projectDirectory, episodeFolderName, episodeDirectory, masterDirectory };
}

async function getFinalFilmStorageState(project, episodes = [], type = 'complete') {
  const typeMeta = finalFilmTypeMeta(project, type);
  const externalBase = await getAvailableFinalFilmBase();
  const baseDir = externalBase || FINAL_FILM_LOCAL_BASE;
  const storage = externalBase ? 'external' : 'local';
  await fsp.mkdir(FINAL_FILM_LOCAL_BASE, { recursive: true });
  await Promise.all(episodes.map((episode) => ensureFinalFilmDirectories(project.id, episode, baseDir, typeMeta).catch(() => null)));
  return { baseDir, storage, externalAvailable: Boolean(externalBase) };
}

async function saveFinalFilm(project, episode, sourcePath, size, originalName, mimeType, version, type = 'complete') {
  if (!size) throw Object.assign(new Error('视频内容为空'), { status: 400 });
  if (size > MAX_FINAL_VIDEO_BYTES) throw Object.assign(new Error('单个成片视频不能超过 10 GB'), { status: 413 });
  const ext = drawVideoExtension(originalName, mimeType);
  const normalizedType = normalizeFinalFilmType(type, project);
  const typeMeta = finalFilmTypeMeta(project, normalizedType);
  const fileName = `${finalFilmBaseName(project, episode, version, new Date(), normalizedType)}${ext}`;
  const externalBase = await getAvailableFinalFilmBase();
  const attempts = [
    externalBase ? { baseDir: externalBase, storage: 'external' } : null,
    { baseDir: FINAL_FILM_LOCAL_BASE, storage: 'local' }
  ].filter(Boolean);
  let lastError = null;
  for (const attempt of attempts) {
    let episodePath = '';
    try {
      const directories = await ensureFinalFilmDirectories(project.id, episode, attempt.baseDir, typeMeta);
      episodePath = path.join(directories.episodeDirectory, fileName);
      await fsp.copyFile(sourcePath, episodePath);
      return {
        storage: attempt.storage,
        fileName,
        relativePath: path.posix.join(safeStorageSegment(project.id, 'project'), directories.episodeFolderName, fileName),
        masterRelativePath: path.posix.join(safeStorageSegment(project.id, 'project'), typeMeta.masterFolderName, fileName),
        mimeType: drawVideoMimeType(mimeType, originalName),
        size
      };
    } catch (error) {
      lastError = error;
      if (episodePath) await fsp.rm(episodePath, { force: true }).catch(() => {});
    }
  }
  throw lastError || new Error('成片视频保存失败');
}

async function syncFinalMasterForEpisode(project, episode, videos = [], type = 'complete') {
  const normalizedType = normalizeFinalFilmType(type, project);
  const typeMeta = finalFilmTypeMeta(project, normalizedType);
  const episodeVideos = videos.filter((video) => video.episodeId === episode.id && (video.type || 'complete') === normalizedType);
  await Promise.all(episodeVideos.map((video) => {
    if (!video.masterRelativePath) return Promise.resolve();
    return fsp.rm(resolveFinalFilmPath(video, video.masterRelativePath), { force: true }).catch(() => {});
  }));
  const latest = [...episodeVideos].sort((a, b) => b.version - a.version)[0];
  if (!latest) return null;
  const base = latest.storage === 'external' ? FINAL_FILM_EXTERNAL_BASE : FINAL_FILM_LOCAL_BASE;
  const directories = await ensureFinalFilmDirectories(project.id, episode, base, typeMeta);
  const source = resolveFinalFilmPath(latest);
  const master = path.join(directories.masterDirectory, latest.fileName);
  await fsp.copyFile(source, master);
  latest.masterRelativePath = path.posix.join(safeStorageSegment(project.id, 'project'), typeMeta.masterFolderName, latest.fileName);
  return latest;
}

function finalSupplementCategoryMeta(category) {
  return category === 'psd'
    ? { key: 'psd', label: 'PSD / PSB 文件', folderName: 'PSD' }
    : { key: 'image', label: '图片文件', folderName: '图片' };
}

async function saveFinalSupplementFile(project, category, sourcePath, size, originalName, mimeType) {
  const meta = finalSupplementCategoryMeta(category);
  const ext = path.extname(originalName).toLowerCase();
  if (meta.key === 'psd' && !['.psd', '.psb'].includes(ext)) throw Object.assign(new Error('PSD 文件夹仅支持 .psd 或 .psb 文件'), { status: 400 });
  if (meta.key === 'image' && !['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) throw Object.assign(new Error('图片文件夹仅支持 PNG、JPG、WebP 或 GIF'), { status: 400 });
  const originalExt = path.extname(originalName);
  const safeName = safeStorageSegment(path.basename(originalName, originalExt), meta.key === 'psd' ? 'PSD' : '图片');
  const fileName = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}-${safeName}${ext}`;
  const externalBase = await getAvailableFinalFilmBase();
  const attempts = [
    externalBase ? { baseDir: externalBase, storage: 'external' } : null,
    { baseDir: FINAL_FILM_LOCAL_BASE, storage: 'local' }
  ].filter(Boolean);
  let lastError = null;
  for (const attempt of attempts) {
    try {
      const directory = path.join(attempt.baseDir, safeStorageSegment(project.id, 'project'), '封面格式与剪辑页面截图', meta.folderName);
      await fsp.mkdir(directory, { recursive: true });
      const target = path.join(directory, fileName);
      await fsp.copyFile(sourcePath, target);
      return {
        storage: attempt.storage,
        fileName,
        relativePath: path.posix.join(safeStorageSegment(project.id, 'project'), '封面格式与剪辑页面截图', meta.folderName, fileName),
        mimeType: mimeType || (meta.key === 'psd' ? 'application/octet-stream' : 'image/*'),
        size
      };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('素材文件保存失败');
}

function resolveFinalSupplementPath(asset) {
  const base = asset.storage === 'external' ? FINAL_FILM_EXTERNAL_BASE : FINAL_FILM_LOCAL_BASE;
  return path.join(base, asset.relativePath);
}

function finalSupplementAssetView(projectId, asset) {
  const encodedProject = encodeURIComponent(projectId);
  const encodedAsset = encodeURIComponent(asset.id);
  return {
    ...asset,
    categoryLabel: finalSupplementCategoryMeta(asset.category).label,
    url: `/api/projects/${encodedProject}/final-films/supplement/${encodedAsset}/file`,
    downloadUrl: `/api/projects/${encodedProject}/final-films/supplement/${encodedAsset}/download`,
    storageLabel: asset.storage === 'external' ? '西漫云创外置机械硬盘' : '本机回退存储'
  };
}

function resolveFinalFilmPath(video, relativePath = video.relativePath) {
  const base = video.storage === 'external' ? FINAL_FILM_EXTERNAL_BASE : FINAL_FILM_LOCAL_BASE;
  return path.join(base, relativePath);
}

function finalFilmView(projectId, video, reviewStats = null, uploader = null) {
  const encodedProject = encodeURIComponent(projectId);
  const encodedVideo = encodeURIComponent(video.id);
  const uploaderName = uploader?.displayName || uploader?.username || video.uploadedByName || '未记录';
  return {
    ...video,
    typeLabel: video.typeLabel || FINAL_FILM_TYPES[video.type]?.label || video.type || '完整版成片',
    versionLabel: `v${video.version}`,
    uploaderName,
    uploaderRoleLabel: uploader?.professionalRoleLabel || video.uploaderRoleLabel || '剪辑',
    reviewCommentCount: Math.max(0, Number(reviewStats?.total) || 0),
    openReviewCount: Math.max(0, Number(reviewStats?.open) || 0),
    url: `/api/projects/${encodedProject}/final-films/${encodedVideo}/file`,
    downloadUrl: `/api/projects/${encodedProject}/final-films/${encodedVideo}/download`,
    storageLabel: video.storage === 'external' ? '西漫云创外置机械硬盘' : '本机回退存储'
  };
}

function resolveDrawVideoPath(video) {
  const base = video.storage === 'external' ? DRAW_VIDEO_EXTERNAL_BASE : DRAW_VIDEO_LOCAL_BASE;
  return path.join(base, video.relativePath);
}

function drawVideoView(projectId, video, options = {}) {
  const encodedProject = encodeURIComponent(projectId);
  const encodedVideo = encodeURIComponent(video.id);
  const { unreadFor, ...publicVideo } = video;
  return {
    ...publicVideo,
    canDelete: options.canDelete === true,
    url: `/api/projects/${encodedProject}/draw-assets/${encodedVideo}/file`,
    downloadUrl: `/api/projects/${encodedProject}/draw-assets/${encodedVideo}/download`,
    storageLabel: video.storage === 'external' ? '西漫云创外置机械硬盘' : '本机回退存储'
  };
}

async function streamDrawMedia(req, res, filePath, mimeType, filename, attachment = false) {
  let stat;
  try {
    stat = await fsp.stat(filePath);
  } catch {
    return apiError(res, 404, '视频文件不存在或外置硬盘未连接');
  }
  if (!stat.isFile()) return apiError(res, 404, '视频文件不存在');
  const baseHeaders = {
    'Content-Type': mimeType || 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=60',
    ...(attachment ? { 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename || path.basename(filePath))}` } : {})
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
  if (range) {
    let start = range[1] ? Number(range[1]) : 0;
    let end = range[2] ? Number(range[2]) : stat.size - 1;
    if (!range[1] && range[2]) {
      const suffix = Number(range[2]);
      start = Math.max(0, stat.size - suffix);
      end = stat.size - 1;
    }
    end = Math.min(end, stat.size - 1);
    if (start > end || start >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Content-Length': end - start + 1
    });
    return fs.createReadStream(filePath, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...baseHeaders, 'Content-Length': stat.size });
  return fs.createReadStream(filePath).pipe(res);
}

async function createDrawFolderZip(project, episode, videos) {
  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'znee-draw-zip-'));
  const staged = [];
  for (const [index, video] of videos.entries()) {
    const source = resolveDrawVideoPath(video);
    try {
      const stat = await fsp.stat(source);
      if (!stat.isFile()) continue;
      const ext = path.extname(video.originalName || video.storedName || '') || path.extname(video.storedName || '.mp4');
      const stagedName = `${String(index + 1).padStart(3, '0')}-${safeStorageSegment(path.basename(video.originalName || `video${ext}`, ext), 'video')}${ext}`;
      const target = path.join(tempDir, stagedName);
      await fsp.copyFile(source, target);
      staged.push(target);
    } catch {}
  }
  if (!staged.length) {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    throw Object.assign(new Error('文件夹中没有可下载的视频，或外置硬盘未连接'), { status: 404 });
  }
  const zipPath = path.join(tempDir, 'draw-videos.zip');
  await execFileAsync('/usr/bin/zip', ['-q', '-j', zipPath, ...staged], { maxBuffer: 5 * 1024 * 1024 });
  return {
    zipPath,
    tempDir,
    filename: `${project.title}-${drawEpisodeFolderName(episode)}.zip`
  };
}

async function createDrawFoldersBatchZip(project, episodes, videos) {
  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'znee-draw-batch-'));
  const folderNames = [];
  for (const episode of episodes) {
    const episodeVideos = videos.filter((video) => video.episodeId === episode.id);
    if (!episodeVideos.length) continue;
    const folderName = drawEpisodeFolderName(episode);
    const folderPath = path.join(tempDir, folderName);
    await fsp.mkdir(folderPath, { recursive: true });
    let copied = 0;
    for (const video of episodeVideos) {
      const source = resolveDrawVideoPath(video);
      try {
        const stat = await fsp.stat(source);
        if (!stat.isFile()) continue;
        const target = path.join(folderPath, path.basename(video.storedName || video.relativePath));
        await fsp.copyFile(source, target);
        copied += 1;
      } catch {}
    }
    if (copied) folderNames.push(folderName);
    else await fsp.rm(folderPath, { recursive: true, force: true }).catch(() => {});
  }
  if (!folderNames.length) {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    throw Object.assign(new Error('所选文件夹中没有可下载的视频，或外置硬盘未连接'), { status: 404 });
  }
  const zipPath = path.join(tempDir, 'draw-folders.zip');
  await execFileAsync('/usr/bin/zip', ['-q', '-r', zipPath, ...folderNames], { cwd: tempDir, maxBuffer: 5 * 1024 * 1024 });
  return {
    zipPath,
    tempDir,
    filename: `${safeStorageSegment(project.title, '项目')}-抽卡素材批量下载.zip`
  };
}

async function createFinalFolderZip(project, folderName, videos) {
  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'znee-final-zip-'));
  const staged = [];
  for (const video of videos) {
    const source = resolveFinalFilmPath(video);
    try {
      const stat = await fsp.stat(source);
      if (!stat.isFile()) continue;
      const target = path.join(tempDir, path.basename(video.fileName || video.relativePath));
      await fsp.copyFile(source, target);
      staged.push(target);
    } catch {}
  }
  if (!staged.length) {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    throw Object.assign(new Error('文件夹中没有可下载的成片，或外置硬盘未连接'), { status: 404 });
  }
  const zipPath = path.join(tempDir, 'final-films.zip');
  await execFileAsync('/usr/bin/zip', ['-q', '-j', zipPath, ...staged], { maxBuffer: 5 * 1024 * 1024 });
  return {
    zipPath,
    tempDir,
    filename: `${safeStorageSegment(project.title, '项目')}-${safeStorageSegment(folderName, '成片')}.zip`
  };
}

async function createFinalSupplementZip(project, assets, category = 'all') {
  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'znee-final-supplement-'));
  const folders = [];
  for (const key of ['psd', 'image']) {
    if (category !== 'all' && category !== key) continue;
    const selected = assets.filter((asset) => asset.category === key);
    if (!selected.length) continue;
    const folderName = finalSupplementCategoryMeta(key).folderName;
    const folderPath = path.join(tempDir, folderName);
    await fsp.mkdir(folderPath, { recursive: true });
    for (const asset of selected) {
      try {
        await fsp.copyFile(resolveFinalSupplementPath(asset), path.join(folderPath, asset.fileName));
      } catch {}
    }
    folders.push(folderName);
  }
  if (!folders.length) {
    await fsp.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    throw Object.assign(new Error('没有可下载的封面或剪辑页面素材'), { status: 404 });
  }
  const zipPath = path.join(tempDir, 'final-supplement.zip');
  await execFileAsync('/usr/bin/zip', ['-q', '-r', zipPath, ...folders], { cwd: tempDir, maxBuffer: 5 * 1024 * 1024 });
  return {
    zipPath,
    tempDir,
    filename: `${safeStorageSegment(project.title, '项目')}-封面格式与剪辑页面截图.zip`
  };
}

async function saveVideo(buffer, originalName, mimeType) {
  if (!buffer.length) throw Object.assign(new Error('视频内容为空'), { status: 400 });
  if (buffer.length > MAX_VIDEO_BYTES) throw Object.assign(new Error('单个视频不能超过 200 MB'), { status: 413 });
  const extMap = {
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'video/quicktime': '.mov',
    'video/x-m4v': '.m4v'
  };
  const fallbackExt = path.extname(String(originalName || '')).toLowerCase();
  const allowedExt = new Set(['.mp4', '.webm', '.mov', '.m4v']);
  const ext = extMap[mimeType] || (allowedExt.has(fallbackExt) ? fallbackExt : '');
  if (!ext) throw Object.assign(new Error('仅支持 MP4、WebM、MOV 或 M4V 视频'), { status: 400 });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  await fsp.mkdir(UPLOAD_DIR, { recursive: true });
  await fsp.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

function resolveMediaBinary(name) {
  const candidates = name === 'ffmpeg' ? [
    process.env.FFMPEG_BIN,
    '/Applications/VideoFusion-macOS.app/Contents/Resources/ffmpeg',
    '/opt/homebrew/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
    '/usr/bin/ffmpeg'
  ] : [
    process.env.FFPROBE_BIN,
    '/Applications/VideoFusion-macOS.app/Contents/Resources/ffprobe',
    '/opt/homebrew/bin/ffprobe',
    '/usr/local/bin/ffprobe',
    '/usr/bin/ffprobe'
  ];
  return candidates.filter(Boolean).find((candidate) => {
    try { return fs.existsSync(candidate) && fs.statSync(candidate).isFile(); } catch { return false; }
  }) || '';
}

async function probeVideoFrameCount(ffprobePath, filePath) {
  const { stdout } = await execFileAsync(ffprobePath, [
    '-v', 'error', '-select_streams', 'v:0', '-count_frames',
    '-show_entries', 'stream=nb_read_frames', '-of', 'default=nw=1:nk=1', filePath
  ], { timeout: 10 * 60 * 1000, maxBuffer: 2 * 1024 * 1024 });
  return Math.max(0, Number(String(stdout).trim()) || 0);
}

async function repairChatExportVideo({ videoPath, audioPath, duration, jobId }) {
  const ffmpeg = resolveMediaBinary('ffmpeg');
  const ffprobe = resolveMediaBinary('ffprobe');
  if (!ffmpeg || !ffprobe) {
    throw Object.assign(new Error('服务器未找到 FFmpeg，无法校正视频时间轴'), { status: 500 });
  }
  const safeDuration = Math.max(1, Number(duration) || 1);
  const frameCount = await probeVideoFrameCount(ffprobe, videoPath);
  if (!frameCount) throw Object.assign(new Error('导出视频中没有可用画面帧'), { status: 422 });
  const sourceFps = Math.max(1, frameCount / safeDuration);
  const outputName = `fixed-chat-export-${jobId}.mp4`;
  const outputPath = path.join(UPLOAD_DIR, outputName);
  const filter = `setpts=N/(${sourceFps.toFixed(8)}*TB),fps=30,format=yuv420p`;
  const common = [
    '-y', '-i', videoPath, '-i', audioPath,
    '-vf', filter,
    '-map', '0:v:0', '-map', '1:a:0',
    '-r', '30', '-fps_mode', 'cfr', '-t', safeDuration.toFixed(6),
    '-c:a', 'aac', '-b:a', '128k',
    '-movflags', '+faststart', outputPath
  ];
  const encoders = [
    ['-c:v', 'h264_videotoolbox', '-allow_sw', '1', '-b:v', '4500000'],
    ['-c:v', 'libx264', '-preset', 'medium', '-crf', '20'],
    ['-c:v', 'mpeg4', '-q:v', '3']
  ];
  let lastError = null;
  for (const encoderArgs of encoders) {
    try {
      await execFileAsync(ffmpeg, [...common.slice(0, -1), ...encoderArgs, outputPath], {
        timeout: 60 * 60 * 1000,
        maxBuffer: 12 * 1024 * 1024
      });
      return { outputPath, outputName, frameCount, sourceFps };
    } catch (error) {
      lastError = error;
      try { await fsp.unlink(outputPath); } catch {}
    }
  }
  throw Object.assign(new Error(`视频时间轴校正失败：${lastError?.stderr || lastError?.message || '未知错误'}`), { status: 500 });
}

function cleanExportJobFiles(jobId) {
  const job = exportJobs.get(jobId);
  if (!job) return;
  exportJobs.delete(jobId);
  for (const file of [job.videoPath, job.audioPath]) {
    if (file) fsp.unlink(file).catch(() => undefined);
  }
}

async function handleAuthOrHealthApi(req, res, pathname) {
  if (pathname === '/api/health') {
    return json(res, 200, { ok: true, service: 'infinite-canvas-studio', version: 10, time: new Date().toISOString() });
  }
  return handleAuthApi(req, res, pathname);
}

let analyticsSchedulerTimer = null;

function scheduleNextAnalyticsRefresh(server) {
  if (analyticsSchedulerTimer) clearTimeout(analyticsSchedulerTimer);
  if (server.destroyed || !server.listening) return;
  const now = new Date();
  const nextRunAt = nextAnalyticsRunAt(now);
  analyticsSchedulerTimer = setTimeout(async () => {
    try {
      await refreshAnalyticsCache({ source: 'scheduled', includeLlm: true });
      console.log(`[analytics] 自动汇总完成：${new Date().toISOString()}`);
    } catch (error) {
      console.error('[analytics] 自动汇总失败', error);
    } finally {
      analyticsSchedulerTimer = null;
      scheduleNextAnalyticsRefresh(server);
    }
  }, Math.max(1000, nextRunAt.getTime() - now.getTime()));
  analyticsSchedulerTimer.unref?.();
  console.log(`[analytics] 下次自动汇总：${nextRunAt.toISOString()} (${ANALYTICS_TIMEZONE})`);
}

function startAnalyticsScheduler(server) {
  if (process.env.ZNEE_DISABLE_ANALYTICS_SCHEDULER === '1') return;
  scheduleNextAnalyticsRefresh(server);
  server.once('close', () => {
    if (analyticsSchedulerTimer) clearTimeout(analyticsSchedulerTimer);
    analyticsSchedulerTimer = null;
  });
}

async function startServer(options = {}) {
  await ensureUsers();
  await ensureStore();
  await ensureProjectOwnership();
  await syncProjectMemberIdentities();
  await fsp.rm(FINAL_FILM_UPLOAD_TEMP_DIR, { recursive: true, force: true }).catch(() => {});
  const listenPort = Number(options.port ?? PORT);
  const listenHost = options.host || BIND_HOST;
  const server = http.createServer((req, res) => {
    requestHandler(req, res).catch((error) => {
      console.error(error);
      if (!res.headersSent) apiError(res, 500, '服务器内部错误');
    });
  });
  server.requestTimeout = 2 * 60 * 60 * 1000;
  server.headersTimeout = 60 * 1000;
  server.timeout = 0;
  await new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(listenPort, listenHost);
  });
  startAnalyticsScheduler(server);
  return server;
}

async function main() {
  const server = await startServer();
  const address = server.address();
  const actualPort = typeof address === 'object' && address ? address.port : PORT;
  console.log(`\n  影视专业制作管理 · 本地制作台`);
  console.log(`  本机：http://127.0.0.1:${actualPort}`);
  if (!['127.0.0.1', 'localhost', '::1'].includes(BIND_HOST)) {
    for (const lanAddress of lanAddresses()) {
      console.log(`  局域网：http://${lanAddress}:${actualPort}`);
    }
  }
  console.log(`  数据目录：${DATA_DIR}\n`);

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceExit = setTimeout(() => {
      server.closeAllConnections?.();
      process.exit(0);
    }, 5000);
    server.close(() => {
      clearTimeout(forceExit);
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

if (require.main === module) {
  main().catch((error) => {
    console.error('启动失败：', error);
    process.exit(1);
  });
}

module.exports = { startServer, refreshAnalyticsCache, nextAnalyticsRunAt };
