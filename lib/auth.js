'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = process.env.ZNEE_DATA_DIR ? path.resolve(process.env.ZNEE_DATA_DIR) : path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SESSION_COOKIE = 'znee_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOGIN_FAILURES = 8;
const ADMIN_USERNAME = 'ZNee';
const ADMIN_EMAIL = 'admin@znee.local';
const PROFESSIONAL_ROLE_LABELS = {
  producer: '制片',
  technology: '技术组',
  operations: '运营组',
  management: '管理组',
  director: '导演',
  editor: '剪辑',
  gacha: '抽卡',
  art: '美术',
  shoot: '拍摄',
  screenwriter: '编剧'
};
const PROFESSIONAL_ROLE_KEYS = Object.keys(PROFESSIONAL_ROLE_LABELS);
const PROFESSIONAL_ROLE_SET = new Set(PROFESSIONAL_ROLE_KEYS);
const PUBLIC_REGISTRATION_ROLE_KEYS = PROFESSIONAL_ROLE_KEYS.filter((key) => key !== 'management');

function normalizeProfessionalRole(value, fallback = 'screenwriter') {
  return PROFESSIONAL_ROLE_SET.has(value) ? value : fallback;
}

function professionalRoleLabel(value) {
  return PROFESSIONAL_ROLE_LABELS[value] || '未设置';
}

function isBuiltInAdminUser(user) {
  return Boolean(user && user.role === 'admin' && String(user.username || '').toLowerCase() === ADMIN_USERNAME.toLowerCase());
}

const sessions = new Map();
const captchas = new Map();
const loginFailures = new Map();
let authQueue = Promise.resolve();

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function initialAdminPassword() {
  const configured = String(process.env.ADMIN_PASSWORD || '');
  if (configured) {
    if (configured.length < 12 || configured.length > 128) {
      throw new Error('ADMIN_PASSWORD 长度需为 12–128 位。');
    }
    return { password: configured, generated: false };
  }
  return { password: crypto.randomBytes(18).toString('base64url'), generated: true };
}

async function writeInitialAdminToken(password) {
  const tokenFile = path.join(DATA_DIR, 'initial-admin-password.json');
  const tempFile = `${tokenFile}.${process.pid}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify({
    username: ADMIN_USERNAME,
    password,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  }, null, 2)}
`, { encoding: 'utf8', mode: 0o600 });
  await fs.rename(tempFile, tokenFile);
  await fs.chmod(tokenFile, 0o600);
  return tokenFile;
}

function verifyPassword(password, salt, expectedHash) {
  try {
    const actual = crypto.scryptSync(String(password), salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.displayName || user.username,
    role: user.role,
    professionalRole: normalizeProfessionalRole(user.professionalRole, user.role === 'admin' ? 'producer' : 'screenwriter'),
    professionalRoleLabel: professionalRoleLabel(normalizeProfessionalRole(user.professionalRole, user.role === 'admin' ? 'producer' : 'screenwriter')),
    permissions: { ...user.permissions },
    active: user.active !== false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt || null
  };
}

async function readUsers() {
  try {
    const raw = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
    return raw && Array.isArray(raw.users) ? raw : { version: 1, users: [] };
  } catch {
    return { version: 1, users: [] };
  }
}

async function writeUsers(data) {
  const tmp = `${USERS_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await fs.rename(tmp, USERS_FILE);
}

async function ensureUsers() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const data = await readUsers();
  let changed = false;
  for (const user of data.users) {
    if (!PROFESSIONAL_ROLE_SET.has(user.professionalRole)) {
      user.professionalRole = user.role === 'admin' ? 'producer' : 'screenwriter';
      user.updatedAt = user.updatedAt || new Date().toISOString();
      changed = true;
    }
    if (!user.permissions || typeof user.permissions !== 'object') {
      user.permissions = { view: true, edit: true, manageUsers: false, createUsers: false, deleteUsers: false };
      changed = true;
    }
    const builtInAdmin = user.username.toLowerCase() === ADMIN_USERNAME.toLowerCase();
    if (builtInAdmin) {
      if (user.permissions.manageUsers !== true || user.permissions.createUsers !== true || user.permissions.deleteUsers !== true || user.permissions.view !== true || user.permissions.edit !== true) {
        changed = true;
      }
      user.permissions.manageUsers = true;
      user.permissions.createUsers = true;
      user.permissions.deleteUsers = true;
      user.permissions.view = true;
      user.permissions.edit = true;
    } else {
      if (typeof user.permissions.createUsers !== 'boolean') {
        user.permissions.createUsers = false;
        changed = true;
      }
      if (typeof user.permissions.deleteUsers !== 'boolean') {
        user.permissions.deleteUsers = false;
        changed = true;
      }
    }
  }
  if (!data.users.some((user) => user.username.toLowerCase() === ADMIN_USERNAME.toLowerCase())) {
    const now = new Date().toISOString();
    const initial = initialAdminPassword();
    const password = hashPassword(initial.password);
    data.users.unshift({
      id: `user-${crypto.randomBytes(6).toString('hex')}`,
      username: ADMIN_USERNAME,
      displayName: 'ZNee 管理员',
      email: ADMIN_EMAIL,
      salt: password.salt,
      passwordHash: password.hash,
      role: 'admin',
      professionalRole: 'producer',
      permissions: { view: true, edit: true, manageUsers: true, createUsers: true, deleteUsers: true },
      active: true,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null
    });
    await writeUsers(data);
    if (initial.generated) {
      const tokenFile = await writeInitialAdminToken(initial.password);
      console.log(`[ZNee Studio] 已生成一次性管理员初始密码：${tokenFile}`);
    } else {
      console.log('[ZNee Studio] 已使用 ADMIN_PASSWORD 创建内置管理员 ZNee。');
    }
  } else if (changed) {
    await writeUsers(data);
  }
}

function mutateUsers(mutator) {
  const operation = authQueue.then(async () => {
    const data = await readUsers();
    const result = await mutator(data);
    await writeUsers(data);
    return result;
  });
  authQueue = operation.catch(() => undefined);
  return operation;
}

function normalizePermissions(input = {}, current = {}) {
  return {
    view: input.view === undefined ? Boolean(current.view) : Boolean(input.view),
    edit: input.edit === undefined ? Boolean(current.edit) : Boolean(input.edit),
    manageUsers: input.manageUsers === undefined ? Boolean(current.manageUsers) : Boolean(input.manageUsers),
    createUsers: input.createUsers === undefined ? Boolean(current.createUsers) : Boolean(input.createUsers),
    deleteUsers: input.deleteUsers === undefined ? Boolean(current.deleteUsers) : Boolean(input.deleteUsers)
  };
}

function validateRegistration({ username, email, password, professionalRole }, { allowManagement = false } = {}) {
  const cleanUsername = String(username || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!/^[A-Za-z0-9_\-\u4e00-\u9fa5]{2,30}$/.test(cleanUsername)) {
    throw Object.assign(new Error('用户名需为 2–30 个中英文、数字、下划线或短横线'), { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw Object.assign(new Error('请输入有效邮箱地址'), { status: 400 });
  }
  if (String(password || '').length < 8 || String(password || '').length > 128) {
    throw Object.assign(new Error('密码长度需为 8–128 位'), { status: 400 });
  }
  if (!PROFESSIONAL_ROLE_SET.has(professionalRole)) {
    throw Object.assign(new Error('请选择有效的职业身份'), { status: 400 });
  }
  if (!allowManagement && professionalRole === 'management') {
    throw Object.assign(new Error('管理组身份不开放注册，只能由 ZNee 管理员在用户管理中分配'), { status: 403 });
  }
  return { cleanUsername, cleanEmail, cleanPassword: String(password), cleanProfessionalRole: professionalRole };
}

function createCaptcha() {
  const a = crypto.randomInt(2, 10);
  const b = crypto.randomInt(1, 10);
  const useAddition = crypto.randomInt(0, 2) === 1;
  const left = useAddition ? a : Math.max(a, b);
  const right = useAddition ? b : Math.min(a, b);
  const answer = useAddition ? left + right : left - right;
  const id = crypto.randomBytes(16).toString('hex');
  captchas.set(id, { answer: String(answer), expiresAt: Date.now() + CAPTCHA_TTL_MS });
  for (const [key, value] of captchas) {
    if (value.expiresAt <= Date.now()) captchas.delete(key);
  }
  return {
    id,
    question: `${left} ${useAddition ? '+' : '−'} ${right} = ?`,
    expiresIn: CAPTCHA_TTL_MS / 1000
  };
}

function verifyCaptcha(id, answer) {
  const challenge = captchas.get(String(id || ''));
  captchas.delete(String(id || ''));
  if (!challenge || challenge.expiresAt <= Date.now()) return false;
  return challenge.answer === String(answer || '').trim();
}

function listUsersPublic() {
  return readUsers().then((data) => data.users.map(publicUser));
}

async function getAdminUserId() {
  const data = await readUsers();
  return data.users.find((user) => user.username.toLowerCase() === ADMIN_USERNAME.toLowerCase())?.id || null;
}

function userSummary(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName || user.username,
    professionalRole: normalizeProfessionalRole(user.professionalRole, user.role === 'admin' ? 'producer' : 'screenwriter'),
    professionalRoleLabel: professionalRoleLabel(normalizeProfessionalRole(user.professionalRole, user.role === 'admin' ? 'producer' : 'screenwriter')),
    active: user.active !== false
  };
}

async function searchUsersByUsername(query, excludeIds = []) {
  const text = String(query || '').trim().toLowerCase();
  if (!text) return [];
  const data = await readUsers();
  const excluded = new Set(excludeIds);
  return data.users
    .filter((user) => user.active !== false && user.permissions?.view !== false && !excluded.has(user.id))
    .filter((user) => String(user.username).toLowerCase().includes(text) || String(user.displayName || '').toLowerCase().includes(text))
    .slice(0, 10)
    .map(userSummary);
}

async function getUsersByIds(ids) {
  const wanted = new Set(ids);
  const data = await readUsers();
  return data.users.filter((user) => wanted.has(user.id)).map(userSummary);
}

async function getUserAccessInfoById(id) {
  const data = await readUsers();
  const user = data.users.find((item) => item.id === id);
  if (!user) return null;
  return {
    ...userSummary(user),
    permissions: { ...user.permissions }
  };
}

async function registerUser(input) {
  if (!verifyCaptcha(input.captchaId, input.captchaAnswer)) {
    throw Object.assign(new Error('人类验证未通过，请重新验证'), { status: 400 });
  }
  const { cleanUsername, cleanEmail, cleanPassword, cleanProfessionalRole } = validateRegistration(input);
  const password = hashPassword(cleanPassword);
  return mutateUsers((data) => {
    if (data.users.some((user) => user.username.toLowerCase() === cleanUsername.toLowerCase())) {
      throw Object.assign(new Error('该用户名已被注册'), { status: 409 });
    }
    if (data.users.some((user) => String(user.email).toLowerCase() === cleanEmail)) {
      throw Object.assign(new Error('该邮箱已被注册'), { status: 409 });
    }
    const now = new Date().toISOString();
    const user = {
      id: `user-${crypto.randomBytes(6).toString('hex')}`,
      username: cleanUsername,
      displayName: cleanUsername,
      email: cleanEmail,
      salt: password.salt,
      passwordHash: password.hash,
      role: 'member',
      professionalRole: cleanProfessionalRole,
      permissions: { view: true, edit: true, manageUsers: false, createUsers: false, deleteUsers: false },
      active: true,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now
    };
    data.users.push(user);
    return user;
  });
}

function failureKey(req, identifier) {
  return `${req.socket?.remoteAddress || 'unknown'}:${String(identifier || '').toLowerCase()}`;
}

function checkLoginRate(req, identifier) {
  const key = failureKey(req, identifier);
  const record = loginFailures.get(key);
  if (!record) return;
  if (Date.now() > record.resetAt) {
    loginFailures.delete(key);
    return;
  }
  if (record.count >= MAX_LOGIN_FAILURES) {
    throw Object.assign(new Error('登录失败次数过多，请 10 分钟后再试'), { status: 429 });
  }
}

function recordLoginFailure(req, identifier) {
  const key = failureKey(req, identifier);
  const current = loginFailures.get(key);
  if (!current || Date.now() > current.resetAt) {
    loginFailures.set(key, { count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS });
  } else {
    current.count += 1;
  }
}

function clearLoginFailures(req, identifier) {
  loginFailures.delete(failureKey(req, identifier));
}

async function loginUser(req, identifier, password) {
  const id = String(identifier || '').trim();
  checkLoginRate(req, id);
  const data = await readUsers();
  let user = data.users.find((item) => item.username.toLowerCase() === id.toLowerCase());
  if (!user) user = data.users.find((item) => String(item.email).toLowerCase() === id.toLowerCase());
  if (!user || !user.active || !verifyPassword(password, user.salt, user.passwordHash)) {
    recordLoginFailure(req, id);
    throw Object.assign(new Error('账号或密码错误'), { status: 401 });
  }
  clearLoginFailures(req, id);
  user.lastLoginAt = new Date().toISOString();
  user.updatedAt = user.lastLoginAt;
  await writeUsers(data);
  return user;
}

async function changeOwnPassword(userId, currentPassword, newPassword) {
  const current = String(currentPassword || '');
  const next = String(newPassword || '');
  if (next.length < 8 || next.length > 128) {
    throw Object.assign(new Error('新密码长度需为 8–128 位'), { status: 400 });
  }
  if (current === next) {
    throw Object.assign(new Error('新密码不能与旧密码相同'), { status: 400 });
  }
  return mutateUsers((data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user || user.active === false) {
      throw Object.assign(new Error('用户不存在或已停用'), { status: 404 });
    }
    if (!verifyPassword(current, user.salt, user.passwordHash)) {
      throw Object.assign(new Error('旧密码不正确'), { status: 400 });
    }
    const password = hashPassword(next);
    user.salt = password.salt;
    user.passwordHash = password.hash;
    user.updatedAt = new Date().toISOString();
    return user;
  });
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  sessions.set(token, { userId, createdAt: now, expiresAt: now + SESSION_TTL_MS });
  for (const [key, value] of sessions) {
    if (value.expiresAt <= now) sessions.delete(key);
  }
  return token;
}

function destroySession(token) {
  if (token) sessions.delete(token);
}

function parseCookies(req) {
  const cookies = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return cookies;
}

async function getSessionUser(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  const data = await readUsers();
  const user = data.users.find((item) => item.id === session.userId);
  if (!user || !user.active) return null;
  return { token, user };
}

function sessionCookie(token) {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
}

function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

async function updateUserById(actorId, targetId, input) {
  return mutateUsers((data) => {
    const target = data.users.find((user) => user.id === targetId);
    const actor = data.users.find((user) => user.id === actorId);
    if (!target) throw Object.assign(new Error('用户不存在'), { status: 404 });
    if (!actor?.permissions?.manageUsers) throw Object.assign(new Error('没有用户管理权限'), { status: 403 });
    if (target.username.toLowerCase() === ADMIN_USERNAME.toLowerCase()) {
      if (input.active === false || (input.permissions && (input.permissions.manageUsers === false || input.permissions.createUsers === false || input.permissions.deleteUsers === false || input.permissions.view === false))) {
        throw Object.assign(new Error('不能停用或移除 ZNee 管理员的用户管理、添加用户或删除用户权限'), { status: 400 });
      }
    }
    if (target.id === actor.id && (input.active === false || (input.permissions && (input.permissions.manageUsers === false || input.permissions.createUsers === false || input.permissions.deleteUsers === false || input.permissions.view === false)))) {
      throw Object.assign(new Error('不能停用自己或移除自己的用户管理权限'), { status: 400 });
    }
    if ((input.permissions?.createUsers !== undefined || input.permissions?.deleteUsers !== undefined) && actor.role !== 'admin') {
      throw Object.assign(new Error('只有内置管理员可以授权添加或删除用户'), { status: 403 });
    }
    const nextPermissions = normalizePermissions(input.permissions, target.permissions);
    if (nextPermissions.edit || nextPermissions.manageUsers) nextPermissions.view = true;
    if (nextPermissions.createUsers || nextPermissions.deleteUsers) nextPermissions.manageUsers = true;
    if (target.permissions.manageUsers && !nextPermissions.manageUsers) {
      const managers = data.users.filter((user) => user.id !== target.id && user.active && user.permissions.manageUsers);
      if (!managers.length) throw Object.assign(new Error('至少需要保留一名用户管理员'), { status: 400 });
    }
    if (input.professionalRole !== undefined) {
      if (!PROFESSIONAL_ROLE_SET.has(input.professionalRole)) {
        throw Object.assign(new Error('请选择有效的职业身份'), { status: 400 });
      }
      if (input.professionalRole !== target.professionalRole && !isBuiltInAdminUser(actor)) {
        throw Object.assign(new Error('只有 ZNee 管理员可以在用户管理中分配职业身份'), { status: 403 });
      }
      target.professionalRole = input.professionalRole;
    }
    target.permissions = nextPermissions;
    if (input.active !== undefined) target.active = Boolean(input.active);
    target.updatedAt = new Date().toISOString();
    return target;
  });
}

async function createUserByAdmin(actorId, input) {
  const { cleanUsername, cleanEmail, cleanPassword, cleanProfessionalRole } = validateRegistration(input, { allowManagement: true });
  const password = hashPassword(cleanPassword);
  return mutateUsers((data) => {
    const actor = data.users.find((user) => user.id === actorId);
    if (!isBuiltInAdminUser(actor) || !actor.permissions.createUsers) {
      throw Object.assign(new Error('只有 ZNee 管理员可以添加用户并分配职业身份'), { status: 403 });
    }
    if (data.users.some((user) => user.username.toLowerCase() === cleanUsername.toLowerCase())) {
      throw Object.assign(new Error('该用户名已存在'), { status: 409 });
    }
    if (data.users.some((user) => String(user.email).toLowerCase() === cleanEmail)) {
      throw Object.assign(new Error('该邮箱已存在'), { status: 409 });
    }
    const now = new Date().toISOString();
    const user = {
      id: `user-${crypto.randomBytes(6).toString('hex')}`,
      username: cleanUsername,
      displayName: cleanUsername,
      email: cleanEmail,
      salt: password.salt,
      passwordHash: password.hash,
      role: 'member',
      professionalRole: cleanProfessionalRole,
      permissions: { view: true, edit: true, manageUsers: false, createUsers: false, deleteUsers: false },
      active: true,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null
    };
    data.users.push(user);
    return user;
  });
}

async function deleteUserById(actorId, targetId) {
  return mutateUsers((data) => {
    const actor = data.users.find((user) => user.id === actorId);
    const target = data.users.find((user) => user.id === targetId);
    if (!actor?.permissions?.manageUsers || !actor.permissions.deleteUsers) {
      throw Object.assign(new Error('没有删除用户权限'), { status: 403 });
    }
    if (!target) throw Object.assign(new Error('用户不存在'), { status: 404 });
    if (target.id === actor.id) throw Object.assign(new Error('不能删除自己的账号'), { status: 400 });
    if (target.username.toLowerCase() === ADMIN_USERNAME.toLowerCase()) {
      throw Object.assign(new Error('不能删除内置管理员 ZNee'), { status: 400 });
    }
    if (target.permissions?.manageUsers) {
      const managers = data.users.filter((user) => user.id !== target.id && user.active && user.permissions.manageUsers);
      if (!managers.length) throw Object.assign(new Error('至少需要保留一名用户管理员'), { status: 400 });
    }
    data.users = data.users.filter((user) => user.id !== target.id);
    for (const [token, session] of sessions) {
      if (session.userId === target.id) sessions.delete(token);
    }
    return target;
  });
}

module.exports = {
  SESSION_COOKIE,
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
  PROFESSIONAL_ROLE_KEYS,
  PROFESSIONAL_ROLE_LABELS,
  PUBLIC_REGISTRATION_ROLE_KEYS,
  normalizeProfessionalRole,
  professionalRoleLabel
};
