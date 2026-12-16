'use strict';

const tabs = document.querySelectorAll('[data-auth-tab]');
const loginPanel = document.getElementById('login-panel');
const registerPanel = document.getElementById('register-panel');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');
const captchaQuestion = document.getElementById('captcha-question');
const captchaRefresh = document.getElementById('captcha-refresh');
let captchaId = '';

function detectDeviceMode() {
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const touchPoints = navigator.maxTouchPoints || 0;
  const width = window.innerWidth || document.documentElement.clientWidth || 1280;
  const mobile = navigator.userAgentData?.mobile === true || /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile/i.test(ua);
  const tablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (platform === 'MacIntel' && touchPoints > 1);
  if (mobile || width <= 560) return 'mobile';
  if (tablet || width <= 980) return 'tablet';
  return 'desktop';
}

document.documentElement.dataset.device = detectDeviceMode();
document.body.dataset.device = document.documentElement.dataset.device;

if (new URLSearchParams(location.search).get('denied') === '1') {
  showError(loginError, '当前账号没有查看权限，请联系管理员调整权限；也可以使用其他账号登录。');
}

function setPanel(name) {
  const register = name === 'register';
  loginPanel.hidden = register;
  registerPanel.hidden = !register;
  tabs.forEach((tab) => {
    const active = tab.dataset.authTab === name;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  if (register && !captchaId) loadCaptcha();
}

tabs.forEach((tab) => tab.addEventListener('click', () => setPanel(tab.dataset.authTab)));

document.querySelectorAll('[data-toggle-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.parentElement.querySelector('input');
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    button.textContent = visible ? '显示' : '隐藏';
  });
});

function showError(element, message) {
  element.textContent = message;
  element.hidden = !message;
}

function setBusy(button, busy, text = '处理中…') {
  if (busy) {
    button.dataset.original = button.innerHTML;
    button.disabled = true;
    button.textContent = text;
  } else {
    button.disabled = false;
    if (button.dataset.original) button.innerHTML = button.dataset.original;
  }
}

async function loadCaptcha() {
  captchaQuestion.textContent = '加载中…';
  captchaRefresh.disabled = true;
  try {
    const response = await fetch('/api/auth/captcha', { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '验证题加载失败');
    captchaId = data.id;
    captchaQuestion.textContent = data.question;
    const input = registerForm.querySelector('[name="captchaAnswer"]');
    input.value = '';
  } catch (error) {
    captchaQuestion.textContent = '加载失败';
    showError(registerError, error.message);
  } finally {
    captchaRefresh.disabled = false;
  }
}

captchaRefresh.addEventListener('click', loadCaptcha);

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(loginError, '');
  const submit = loginForm.querySelector('[type="submit"]');
  const data = new FormData(loginForm);
  setBusy(submit, true, '登录中…');
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: data.get('identifier'),
        password: data.get('password')
      })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || '登录失败');
    location.href = '/';
  } catch (error) {
    showError(loginError, error.message);
    setBusy(submit, false);
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(registerError, '');
  const submit = registerForm.querySelector('[type="submit"]');
  const data = new FormData(registerForm);
  if (data.get('password') !== data.get('confirmPassword')) {
    showError(registerError, '两次输入的密码不一致');
    return;
  }
  setBusy(submit, true, '创建中…');
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: data.get('username'),
        email: data.get('email'),
        professionalRole: data.get('professionalRole'),
        password: data.get('password'),
        captchaId,
        captchaAnswer: data.get('captchaAnswer')
      })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || '注册失败');
    location.href = '/';
  } catch (error) {
    showError(registerError, error.message);
    setBusy(submit, false);
    captchaId = '';
    loadCaptcha();
  }
});
