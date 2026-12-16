'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SKILL_FILES = [
  '01-剧本拆解.md',
  '02-短剧钩子设计.md',
  '03-人物小传与弧光.md',
  '04-分镜与镜头清单.md',
  '05-竖屏节奏诊断.md',
  '06-对白与潜台词.md',
  '07-视觉风格与提示词转译.md',
  '08-声音设计与剪辑.md',
  '09-AI视频一致性检查.md',
  '10-发布物料与标题测试.md',
  '11-单集质检清单.md',
  '12-制片排期与交付.md'
];

function parseFrontMatter(content) {
  const match = /^---\s*\n([\s\S]*?)\n---\s*\n?/.exec(content);
  if (!match) return { meta: {}, body: content };
  const meta = {};
  for (const line of match[1].split('\n')) {
    const index = line.indexOf(':');
    if (index < 0) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (key) meta[key] = value;
  }
  return { meta, body: content.slice(match[0].length) };
}

function splitTags(value) {
  if (!value) return [];
  return [...new Set(String(value).split(/[,，]/).map((item) => item.trim()).filter(Boolean))];
}

function createDefaultSkillLibrary(now = new Date().toISOString()) {
  const skillDirectory = path.join(__dirname, '..', 'skills');
  return SKILL_FILES.map((fileName, index) => {
    const content = fs.readFileSync(path.join(skillDirectory, fileName), 'utf8');
    const { meta } = parseFrontMatter(content);
    return {
      id: meta.id || `skill-${String(index + 1).padStart(2, '0')}`,
      title: meta.title || fileName.replace(/^\d+-/, '').replace(/\.md$/i, ''),
      category: meta.category || '影视技巧',
      summary: meta.summary || '',
      tags: splitTags(meta.tags),
      content,
      source: meta.source || '原创影视工作流模板 · 参考公开编剧与短视频制作方法',
      version: meta.version || '1.0',
      fileName,
      sortOrder: index,
      createdAt: now,
      updatedAt: now
    };
  });
}

function skillFileName(title, fallback = 'skill-template.md') {
  const safe = String(title || '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');
  return safe ? `${safe}.md` : fallback;
}

module.exports = {
  SKILL_FILES,
  createDefaultSkillLibrary,
  parseFrontMatter,
  skillFileName
};
