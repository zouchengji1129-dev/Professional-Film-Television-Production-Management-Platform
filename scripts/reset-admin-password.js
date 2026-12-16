'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = process.env.ZNEE_DATA_DIR ? path.resolve(process.env.ZNEE_DATA_DIR) : path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ADMIN_USERNAME = process.env.ZNEE_ADMIN_USERNAME || 'ZNee';

let password = String(process.env.ZNEE_NEW_ADMIN_PASSWORD || process.argv[2] || '');
let generated = false;
if (!password) {
  password = crypto.randomBytes(18).toString('base64url');
  generated = true;
}
if (password.length < 12 || password.length > 128) {
  console.error('管理员密码长度需为 12–128 位。');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
const user = (data.users || []).find((item) => String(item.username).toLowerCase() === ADMIN_USERNAME.toLowerCase());
if (!user) {
  console.error(`未找到管理员账号：${ADMIN_USERNAME}`);
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 64).toString('hex');
user.salt = salt;
user.passwordHash = hash;
user.updatedAt = new Date().toISOString();

const temp = `${USERS_FILE}.${process.pid}.tmp`;
fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
fs.renameSync(temp, USERS_FILE);

console.log(JSON.stringify({
  ok: true,
  username: user.username,
  generated,
  password
}, null, 2));
