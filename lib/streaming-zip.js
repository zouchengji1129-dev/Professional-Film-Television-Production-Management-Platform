'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { once } = require('node:events');

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
    }
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32Update(crc, buffer) {
  let value = crc;
  for (const byte of buffer) value = CRC_TABLE[(value ^ byte) & 0xff] ^ (value >>> 8);
  return value >>> 0;
}

function crc32Buffer(buffer) {
  return (crc32Update(0xffffffff, buffer) ^ 0xffffffff) >>> 0;
}

async function crc32File(filePath) {
  let crc = 0xffffffff;
  for await (const chunk of fs.createReadStream(filePath)) {
    crc = crc32Update(crc, chunk);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { dosTime, dosDate };
}

function sanitizeSegment(value, fallback = '未分类') {
  const cleaned = String(value || '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+$/, '');
  return cleaned || fallback;
}

function uniqueName(name, usedNames) {
  const parsed = path.posix.parse(name);
  let candidate = name;
  let index = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    candidate = path.posix.join(parsed.dir, `${parsed.name} (${index})${parsed.ext}`);
    index += 1;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

class StreamingZipWriter {
  constructor(filePath) {
    this.filePath = filePath;
    this.stream = fs.createWriteStream(filePath);
    this.offset = 0;
    this.entries = [];
  }

  async write(buffer) {
    if (!this.stream.write(buffer)) await once(this.stream, 'drain');
    this.offset += buffer.length;
  }

  makeEntry(name, size, crc, date) {
    const nameBuffer = Buffer.from(name, 'utf8');
    const { dosTime, dosDate } = dosDateTime(date);
    return { name, nameBuffer, size, crc, dosTime, dosDate, offset: this.offset };
  }

  async addBuffer(name, buffer, date = new Date()) {
    const entry = this.makeEntry(name, buffer.length, crc32Buffer(buffer), date);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(entry.dosTime, 10);
    local.writeUInt16LE(entry.dosDate, 12);
    local.writeUInt32LE(entry.crc, 14);
    local.writeUInt32LE(entry.size, 18);
    local.writeUInt32LE(entry.size, 22);
    local.writeUInt16LE(entry.nameBuffer.length, 26);
    local.writeUInt16LE(0, 28);
    await this.write(local);
    await this.write(entry.nameBuffer);
    await this.write(buffer);
    this.entries.push(entry);
  }

  async addFile(name, filePath, date = new Date()) {
    const stat = await fsp.stat(filePath);
    const crc = await crc32File(filePath);
    const entry = this.makeEntry(name, stat.size, crc, date);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(entry.dosTime, 10);
    local.writeUInt16LE(entry.dosDate, 12);
    local.writeUInt32LE(entry.crc, 14);
    local.writeUInt32LE(entry.size, 18);
    local.writeUInt32LE(entry.size, 22);
    local.writeUInt16LE(entry.nameBuffer.length, 26);
    local.writeUInt16LE(0, 28);
    await this.write(local);
    await this.write(entry.nameBuffer);
    for await (const chunk of fs.createReadStream(filePath)) {
      await this.write(chunk);
    }
    this.entries.push(entry);
  }

  async finish() {
    const centralStart = this.offset;
    for (const entry of this.entries) {
      const central = Buffer.alloc(46);
      central.writeUInt32LE(0x02014b50, 0);
      central.writeUInt16LE(20, 4);
      central.writeUInt16LE(20, 6);
      central.writeUInt16LE(0x0800, 8);
      central.writeUInt16LE(0, 10);
      central.writeUInt16LE(entry.dosTime, 12);
      central.writeUInt16LE(entry.dosDate, 14);
      central.writeUInt32LE(entry.crc, 16);
      central.writeUInt32LE(entry.size, 20);
      central.writeUInt32LE(entry.size, 24);
      central.writeUInt16LE(entry.nameBuffer.length, 28);
      central.writeUInt16LE(0, 30);
      central.writeUInt16LE(0, 32);
      central.writeUInt16LE(0, 34);
      central.writeUInt16LE(0, 36);
      central.writeUInt32LE(0, 38);
      central.writeUInt32LE(entry.offset, 42);
      await this.write(central);
      await this.write(entry.nameBuffer);
    }
    const centralSize = this.offset - centralStart;
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(0, 4);
    end.writeUInt16LE(0, 6);
    end.writeUInt16LE(this.entries.length, 8);
    end.writeUInt16LE(this.entries.length, 10);
    end.writeUInt32LE(centralSize, 12);
    end.writeUInt32LE(centralStart, 16);
    end.writeUInt16LE(0, 20);
    await this.write(end);
    this.stream.end();
    await once(this.stream, 'finish');
    return this.filePath;
  }
}

module.exports = {
  StreamingZipWriter,
  sanitizeSegment,
  uniqueName
};
