'use strict';

const { spawn, execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4319';
const PASSWORD = process.env.ADMIN_PASSWORD || '123456789';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9254;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (value, message) => { if (!value) throw new Error(message); };

async function waitJson(url, attempts = 50) {
  for (let index = 0; index < attempts; index += 1) {
    try { const response = await fetch(url); if (response.ok) return response.json(); } catch {}
    await delay(150);
  }
  throw new Error('Chrome 调试端口未就绪');
}

async function main() {
  const loginResponse = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'ZNee', password: PASSWORD })
  });
  const login = await loginResponse.json();
  assert(loginResponse.ok, login.error || '管理员登录失败');
  const cookie = (loginResponse.headers.get('set-cookie') || '').split(';')[0];
  const request = async (pathname, options = {}) => {
    const response = await fetch(`${BASE}${pathname}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${pathname}: ${payload.error || response.status}`);
    return payload;
  };

  const project = (await request('/api/projects', {
    method: 'POST', body: JSON.stringify({ title: `大厨小婿反馈测试${Date.now()}`, workflowType: 'live-ai', group: 'production' })
  })).project;
  let projectDeleted = false;
  try {
    const feedback = (await request(`/api/projects/${project.id}/live-ai/feedback`)).feedback;
    assert(feedback.tables.length === 2, '大厨小婿反馈表未导入两张工作表');
    assert(feedback.tables[0].name === 'AI已做 成都云漫' && feedback.tables[0].rows.length === 248, 'AI已做工作表导入错误');
    assert(feedback.tables[1].name === '未制作（含川哥）' && feedback.tables[1].rows.length === 91, '未制作工作表导入错误');
    assert(feedback.tables[0].columns.length === 12 && feedback.tables[0].columns.some((col) => col.kind === 'timecode'), '反馈表列结构错误');

    const blankProject = (await request('/api/projects', {
      method: 'POST', body: JSON.stringify({ title: `普通实拍AI反馈${Date.now()}`, workflowType: 'live-ai', group: 'production' })
    })).project;
    try {
      const blankFeedback = (await request(`/api/projects/${blankProject.id}/live-ai/feedback`)).feedback;
      assert(blankFeedback.tables.length === 1 && blankFeedback.tables[0].rows.every((row) => Object.values(row.cells).every((value) => value === '' || /^\d+$/.test(value))), '新建实拍+AI项目反馈表不是空白');
    } finally {
      await request(`/api/projects/${blankProject.id}`, { method: 'DELETE' }).catch(() => {});
    }

    const table = feedback.tables[0];
    const firstRow = table.rows[0];
    const feedbackColumn = table.columns.find((col) => col.label.includes('AI制作修改意见'));
    await request(`/api/projects/${project.id}/live-ai/feedback/tables/${encodeURIComponent(table.id)}/cells`, {
      method: 'PUT', body: JSON.stringify({ rowId: firstRow.id, columnId: feedbackColumn.id, value: '接口编辑测试' })
    });
    const withRows = await request(`/api/projects/${project.id}/live-ai/feedback/tables/${encodeURIComponent(table.id)}/rows`, {
      method: 'POST', body: JSON.stringify({ anchorRowId: firstRow.id, position: 'above', count: 2 })
    });
    assert(withRows.table.rows.length === 250 && withRows.table.rows[0].cells[table.columns[0].id] === '1', '反馈表插入多行失败');
    const withColumn = await request(`/api/projects/${project.id}/live-ai/feedback/tables/${encodeURIComponent(table.id)}/columns`, {
      method: 'POST', body: JSON.stringify({ label: '审核状态', kind: 'text' })
    });
    assert(withColumn.table.columns.some((col) => col.label === '审核状态'), '反馈表增加列失败');

    const exportResponse = await fetch(`${BASE}/api/projects/${project.id}/live-ai/feedback/export.xlsx`, { headers: { Cookie: cookie } });
    assert(exportResponse.ok && String(exportResponse.headers.get('content-type')).includes('spreadsheetml.sheet'), '反馈表 Excel 导出失败');
    const exportBuffer = Buffer.from(await exportResponse.arrayBuffer());
    const exportPath = '/tmp/znee-live-ai-feedback.xlsx';
    await fs.writeFile(exportPath, exportBuffer);
    const zipList = await execFileAsync('unzip', ['-l', exportPath]);
    assert(zipList.stdout.includes('xl/worksheets/sheet1.xml') && zipList.stdout.includes('xl/worksheets/sheet2.xml'), '反馈 Excel 工作表数量错误');

    const profile = path.join(os.tmpdir(), `znee-feedback-ui-${process.pid}`);
    const chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-allow-origins=*', `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`, '--window-size=1600,1050', 'about:blank'
    ], { stdio: 'ignore' });
    let ui;
    try {
      const targets = await waitJson(`http://127.0.0.1:${PORT}/json`);
      const target = targets.find((item) => item.type === 'page');
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
      let sequence = 0;
      const pending = new Map();
      ws.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        if (!message.id || !pending.has(message.id)) return;
        const handlers = pending.get(message.id); pending.delete(message.id);
        if (message.error) handlers.reject(new Error(message.error.message)); else handlers.resolve(message.result);
      });
      const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
      const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
      await send('Network.enable'); await send('Page.enable'); await send('Runtime.enable');
      const [cookieName, cookieValue] = cookie.split('=');
      await send('Network.setCookie', { name: cookieName, value: cookieValue, domain: '127.0.0.1', path: '/', httpOnly: true, sameSite: 'Strict' });
      await send('Page.navigate', { url: `${BASE}/?feedback-test=1#project/${project.id}/feedback-table` });
      await delay(2800);
      const initialUi = await evaluate(`({
        heading: document.querySelector('.view-root h1')?.textContent || '',
        tabs: [...document.querySelectorAll('.feedback-table-tabs button')].map((node) => node.textContent.trim()),
        rows: document.querySelectorAll('[data-feedback-row]').length,
        timecodeSelects: document.querySelectorAll('.feedback-timecode-cell select').length,
        fontSizes: [...document.querySelectorAll('.feedback-sheet td')].slice(0, 20).map((node) => getComputedStyle(node).fontSize),
        exportButton: Boolean(document.querySelector('[data-action="export-live-ai-feedback"]')),
        addColumn: Boolean(document.querySelector('[data-action="add-feedback-column"]'))
      })`);
      assert(initialUi.heading === '修改意见反馈表', '反馈页标题错误');
      assert(initialUi.tabs.length === 2 && initialUi.tabs[0].includes('AI已做 成都云漫') && initialUi.tabs[1].includes('未制作'), '反馈页工作表标签错误');
      assert(initialUi.rows === 250 && initialUi.timecodeSelects === 750, `反馈表行数或时间码选择器错误：${JSON.stringify(initialUi)}`);
      assert(initialUi.exportButton && initialUi.addColumn, '反馈表工具栏按钮缺失');

      await evaluate(`document.querySelector('[data-action="select-feedback-row"]')?.click()`);
      await delay(150);
      const selected = await evaluate(`({ selectedRows: document.querySelectorAll('[data-feedback-row].is-selected').length, insertEnabled: !document.querySelector('[data-action="insert-feedback-row-above"]')?.disabled })`);
      assert(selected.selectedRows === 1 && selected.insertEnabled, '反馈表行选择失败');
      await evaluate(`(() => { const input = document.querySelector('[data-feedback-row-count]'); input.value = '3'; document.querySelector('[data-action="insert-feedback-row-above"]')?.click(); return true; })()`);
      await delay(700);
      const afterInsert = await evaluate(`document.querySelectorAll('[data-feedback-row]').length`);
      assert(afterInsert === 253, `界面插入多行失败：${afterInsert}`);

      await evaluate(`(() => { const cell = document.querySelector('[data-feedback-cell]'); cell.textContent = '页面直接编辑测试'; cell.dispatchEvent(new FocusEvent('blur', { bubbles: true })); return true; })()`);
      await delay(500);
      const afterEditFeedback = (await request(`/api/projects/${project.id}/live-ai/feedback`)).feedback;
      assert(Object.values(afterEditFeedback.tables[0].rows[0].cells).includes('页面直接编辑测试') || Object.values(afterEditFeedback.tables[0].rows[1].cells).includes('页面直接编辑测试'), '反馈单元格编辑未保存');

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile('/tmp/znee-live-ai-feedback.png', Buffer.from(shot.data, 'base64'));
      ui = { initialUi, selected, afterInsert, screenshot: '/tmp/znee-live-ai-feedback.png' };
      ws.close();
    } finally {
      chrome.kill('SIGTERM');
      await delay(300);
      await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
    }

    console.log(JSON.stringify({ ok: true, tables: feedback.tables.map((item) => ({ name: item.name, rows: item.rows.length, columns: item.columns.length })), exportPath, ui }, null, 2));
    await request(`/api/projects/${project.id}`, { method: 'DELETE' });
    projectDeleted = true;
  } finally {
    if (!projectDeleted) await request(`/api/projects/${project.id}`, { method: 'DELETE' }).catch(() => {});
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
