'use strict';

const crypto = require('node:crypto');

const MAX_WEEKS = 16;
const DEFAULT_WEEKS = 4;

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatDateOnly(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function parseDateOnly(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date, days) {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function nextMonday(now = new Date()) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = date.getUTCDay();
  const offset = day === 1 ? 0 : (8 - day) % 7;
  return addDays(date, offset);
}

function emptyDay(date) {
  return { date, stage: '', stages: [], detail: '', note: '' };
}

function normalizeStages(source) {
  if (Array.isArray(source?.stages)) {
    return [...new Set(source.stages.filter((stage) => typeof stage === 'string' && stage.trim()).map((stage) => stage.trim()))];
  }
  return typeof source?.stage === 'string' && source.stage.trim() ? [source.stage.trim()] : [];
}

function createEmptySchedule(startDate = formatDateOnly(nextMonday()), weekCount = DEFAULT_WEEKS, now = new Date().toISOString()) {
  const parsed = parseDateOnly(startDate) || nextMonday();
  const weeks = Math.min(MAX_WEEKS, Math.max(1, Number(weekCount) || DEFAULT_WEEKS));
  const days = Array.from({ length: weeks * 7 }, (_, index) => emptyDay(formatDateOnly(addDays(parsed, index))));
  return {
    startDate: formatDateOnly(parsed),
    weekCount: weeks,
    days,
    creditEntries: [],
    editingEntries: [],
    updatedAt: now
  };
}

function normalizeCreditEntries(input = [], fallbackDate) {
  return (Array.isArray(input) ? input : []).map((entry) => {
    const parsedDate = parseDateOnly(entry?.date);
    return {
      id: typeof entry?.id === 'string' && entry.id ? entry.id : `credit-${crypto.randomBytes(6).toString('hex')}`,
      date: parsedDate ? formatDateOnly(parsedDate) : fallbackDate,
      editorUserId: String(entry?.editorUserId || '').trim().slice(0, 100),
      editorName: String(entry?.editorName || '').trim().slice(0, 80),
      platform: String(entry?.platform || '').trim().slice(0, 80),
      points: Math.max(0, Number(entry?.points) || 0),
      rmb: Math.max(0, Number(entry?.rmb) || 0),
      hours: Math.max(0, Number(entry?.hours) || 0),
      note: String(entry?.note || '').trim().slice(0, 300)
    };
  }).filter((entry) => entry.platform || entry.points || entry.rmb || entry.note);
}

function normalizeEditingEntries(input = [], fallbackDate) {
  return (Array.isArray(input) ? input : []).map((entry) => {
    const parsedDate = parseDateOnly(entry?.date);
    return {
      id: typeof entry?.id === 'string' && entry.id ? entry.id : `editing-${crypto.randomBytes(6).toString('hex')}`,
      date: parsedDate ? formatDateOnly(parsedDate) : fallbackDate,
      editorUserId: String(entry?.editorUserId || '').trim().slice(0, 100),
      editorName: String(entry?.editorName || '').trim().slice(0, 80),
      hours: Math.max(0, Number(entry?.hours) || 0),
      note: String(entry?.note || '').trim().slice(0, 300)
    };
  }).filter((entry) => entry.editorUserId || entry.hours || entry.note);
}

function normalizeSchedule(input, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') return createEmptySchedule(undefined, DEFAULT_WEEKS, now);
  const startDate = parseDateOnly(input.startDate) || nextMonday();
  const weekCount = Math.min(MAX_WEEKS, Math.max(1, Number(input.weekCount) || DEFAULT_WEEKS));
  const existing = Array.isArray(input.days) ? input.days : [];
  const byDate = new Map(existing.filter((day) => day?.date).map((day) => [day.date, day]));
  const days = Array.from({ length: weekCount * 7 }, (_, index) => {
    const date = formatDateOnly(addDays(startDate, index));
    const source = byDate.get(date) || existing[index] || {};
    const stages = normalizeStages(source);
    return {
      date,
      stage: stages[0] || '',
      stages,
      detail: typeof source.detail === 'string' ? source.detail : '',
      note: typeof source.note === 'string' ? source.note : ''
    };
  });
  return {
    startDate: formatDateOnly(startDate),
    weekCount,
    days,
    creditEntries: normalizeCreditEntries(input.creditEntries, formatDateOnly(startDate)),
    editingEntries: normalizeEditingEntries(input.editingEntries, formatDateOnly(startDate)),
    updatedAt: now
  };
}

function createInfiniteCanvasSchedule(now = new Date().toISOString()) {
  const base = createEmptySchedule('2026-11-30', 4, now);
  const plan = [
    ['kickoff', '立项 Job Confirmed', '确认项目启动'],
    ['script', '创意脚本确认 Creation Confirmed', '完成第一集创意稿'],
    ['board', '分镜脚本制作 Director Shooting Board', '横屏 16:9 分镜'],
    ['board', '分镜脚本制作 Director Shooting Board', '关键镜头拆解'],
    ['production', '角色 / 场景资产 Asset Lock', '人物与场景定稿'],
    ['board', '分镜脚本确认 Board Confirmed', '导演确认'],
    ['buffer', '预留 Buffer', ''],

    ['gacha', '画面抽卡与一致性测试 Gacha Test', '人物 / 场景 / 画布测试'],
    ['ppm', 'PPM', '制作会议'],
    ['ppm', 'PPM 修改 PPM Modify', ''],
    ['production', '美术 / 道具 / 服装 Art & Props', ''],
    ['production', '定位 Location Recce', '旧照相馆'],
    ['shoot', '拍摄日 Shooting Day', '主场景拍摄'],
    ['buffer', '值守 / 备份 Offline', '素材备份'],

    ['post', '初剪 First Cut', ''],
    ['vfx', '特效 / 合成 VFX', '画布与阿零'],
    ['vfx', 'CG / 动画 CG Animation', '二维逐帧与像素溶解'],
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
  base.days = base.days.map((day, index) => {
    const item = plan[index];
    return item ? { ...day, stage: item[0], stages: [item[0]], detail: item[1], note: item[2] } : day;
  });
  return base;
}

module.exports = {
  MAX_WEEKS,
  DEFAULT_WEEKS,
  createEmptySchedule,
  createInfiniteCanvasSchedule,
  normalizeSchedule,
  normalizeEditingEntries,
  normalizeStages
};
