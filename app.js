/* ==========================================================================
   星愿圣诞树 · app.js
   A Christmas Wish Tree — interactive tree, wishes, snow and greeting card.
   --------------------------------------------------------------------------
   ★ 快速自定义（只改这一段）
   · 标题与祝福语：CONFIG.title / CONFIG.subtitle / CONFIG.defaultWish
   · 树顶星样式：CONFIG.starStyle = 'radiant' | 'astrolabe' | 'aurora'
   · 配色主题：下面的 THEMES，可增删；THEME_ORDER 控制色环顺序
   · 默认主题：CONFIG.defaultTheme
   · 音效：默认关闭，点右上角声音按钮开启；全部由 Web Audio 合成
   --------------------------------------------------------------------------
   依赖：仅 vendor/three.min.js（MIT, r128）。无外部字体、图片、音频。
   ========================================================================== */
'use strict';

const CONFIG = {
  title: '星愿圣诞树',
  subtitle: '把心愿挂上枝头，\n让每一盏灯替你说给冬天听。',
  defaultWish: '愿所有奔赴，都有回声。',
  signature: '守夜人',
  starStyle: 'radiant',              // radiant | astrolabe | aurora
  autoRotate: true,
  ornamentCount: 24,
  maxWishLength: 120,
  maxNameLength: 16,
  maxWishes: 50,
  defaultTheme: 'emerald',
  storage: {
    wishes: 'xmas.wish.tree.wishes.v1',
    lights: 'xmas.wish.tree.lights.v1',
    theme: 'xmas.wish.tree.theme.v1',
    sound: 'xmas.wish.tree.sound.v1'
  }
};

/* 六套夜色。每套都只改色彩，不引入任何外部素材。 */
const THEMES = {
  emerald: {
    name: '深林晨光',
    en: 'EMERALD NOËL',
    sky: ['#040712', '#0a1824', '#03050a'],
    aurora: ['#ffdf7d', '#2ce09b', '#f46d85'],
    foliage: ['#074733', '#159e6c', '#72ebba', '#ffe082', '#f2647d', '#fff7eb'],
    ribbons: ['#ffe082', '#6ee7b7', '#f4937a'],
    jewels: ['#e63958', '#ffdf7d', '#18b87a', '#f59b82', '#5294ff', '#fff7eb'],
    starCore: '#fff6c4',
    starEmissive: '#ffcf54',
    starRing: '#ffdf7d',
    groundGlow: '#ffd98a',
    uiAccent: '#ffd98a',
    uiSecondary: '#74e6bd',
    uiRose: '#ff8fa3'
  },
  aurora: {
    name: '极光幻境',
    en: 'AURORA DREAM',
    sky: ['#040511', '#0c1230', '#03040c'],
    aurora: ['#9b8cff', '#5cf0ff', '#ff8fd8'],
    foliage: ['#0b3145', '#167d93', '#73f2e1', '#c9c4ff', '#ff9ed2', '#f5ffff'],
    ribbons: ['#9b8cff', '#5cf0ff', '#ff8fd8'],
    jewels: ['#a78bfa', '#5cf0ff', '#f472b6', '#fef08a', '#60a5fa', '#f5ffff'],
    starCore: '#eafcff',
    starEmissive: '#7dd3fc',
    starRing: '#b9e8ff',
    groundGlow: '#9b8cff',
    uiAccent: '#c7d2fe',
    uiSecondary: '#7df0dd',
    uiRose: '#ff9ed2'
  },
  rouge: {
    name: '绯红金箔',
    en: 'ROUGE & GOLD',
    sky: ['#0b0507', '#210a10', '#050204'],
    aurora: ['#f5c56a', '#c8324f', '#ff8a6b'],
    foliage: ['#123326', '#2c6e52', '#8fd7b6', '#ffd27a', '#d94a5e', '#fff3e2'],
    ribbons: ['#ffd27a', '#d94a5e', '#f2b8a0'],
    jewels: ['#d94a5e', '#ffd27a', '#f7e7c6', '#e88b7a', '#9e2a3a', '#fff3e2'],
    starCore: '#fff2cf',
    starEmissive: '#ffc857',
    starRing: '#ffd27a',
    groundGlow: '#ffb37a',
    uiAccent: '#ffd27a',
    uiSecondary: '#f4b8a0',
    uiRose: '#ff8a8a'
  },
  sakura: {
    name: '樱雪玫瑰',
    en: 'SAKURA FROST',
    sky: ['#0c0710', '#241224', '#050308'],
    aurora: ['#ffc7d7', '#b490ff', '#ff8f9e'],
    foliage: ['#12352f', '#3c7d6e', '#a8e6d4', '#ffd7e1', '#ff9db0', '#fff7f5'],
    ribbons: ['#ffc7d7', '#c4b5fd', '#ff9db0'],
    jewels: ['#ff9db0', '#ffd7e1', '#c4b5fd', '#fde68a', '#f9a8d4', '#fff5f7'],
    starCore: '#fff5f8',
    starEmissive: '#ffb7cf',
    starRing: '#ffd7e1',
    groundGlow: '#ffb7cf',
    uiAccent: '#ffd0dc',
    uiSecondary: '#c4b5fd',
    uiRose: '#ff9db0'
  },
  glacier: {
    name: '冰川静夜',
    en: 'GLACIER NIGHT',
    sky: ['#030913', '#0a1d2e', '#02050b'],
    aurora: ['#7dd3fc', '#a7f3d0', '#dbeafe'],
    foliage: ['#0a3b4a', '#197a82', '#8ee8e0', '#dbeafe', '#bae6fd', '#f8ffff'],
    ribbons: ['#7dd3fc', '#a7f3d0', '#dbeafe'],
    jewels: ['#7dd3fc', '#a7f3d0', '#dbeafe', '#f0abfc', '#fef3c7', '#ffffff'],
    starCore: '#f8ffff',
    starEmissive: '#bae6fd',
    starRing: '#dbeafe',
    groundGlow: '#a7f3d0',
    uiAccent: '#c9e8ff',
    uiSecondary: '#a7f3d0',
    uiRose: '#dbeafe'
  },
  sunset: {
    name: '京都暮金',
    en: 'KYOTO SUNSET',
    sky: ['#0d0710', '#2a0f18', '#050306'],
    aurora: ['#ffb86b', '#ff6b6b', '#f9d976'],
    foliage: ['#12342c', '#2c7a5b', '#9be3b8', '#ffd27a', '#ff8a6b', '#fff4df'],
    ribbons: ['#ffb86b', '#ff8a6b', '#ffd27a'],
    jewels: ['#ff8a6b', '#ffd27a', '#f9a8d4', '#a7f3d0', '#c4b5fd', '#fff4df'],
    starCore: '#fff6e0',
    starEmissive: '#ffb86b',
    starRing: '#ffd27a',
    groundGlow: '#ffb86b',
    uiAccent: '#ffd0a1',
    uiSecondary: '#9be3b8',
    uiRose: '#ff9d8a'
  }
};

const THEME_ORDER = ['emerald', 'aurora', 'rouge', 'sakura', 'glacier', 'sunset'];

const KIND_LABELS = {
  bauble: '彩球',
  star: '星星',
  snowflake: '雪花',
  candy: '拐杖糖',
  gingerbread: '姜饼人'
};

const KINDS = ['bauble', 'star', 'snowflake', 'bauble', 'candy', 'gingerbread'];

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

/* --------------------------------------------------------------------------
   1. 小工具
   -------------------------------------------------------------------------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function damp(current, target, lambda, dt) { return lerp(current, target, 1 - Math.exp(-lambda * dt)); }
function wait(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function rgba(hex, alpha) {
  const safe = String(hex || '#ffffff').replace('#', '');
  const full = safe.length === 3 ? safe.split('').map(c => c + c).join('') : safe;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(255,255,255,${alpha})`;
  return `rgba(${(num >> 16) & 255},${(num >> 8) & 255},${num & 255},${alpha})`;
}

function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function random() {
    t += 0x6D2B79F5;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function writeJSON(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (error) { return false; }
}

function readString(key) {
  try { return window.localStorage.getItem(key) || ''; } catch (error) { return ''; }
}

function writeString(key, value) {
  try { window.localStorage.setItem(key, value); } catch (error) { /* storage 可能被禁用 */ }
}

function formatShortDate(ts) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return '今天';
  return `${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

function formatFullDate(date = new Date()) {
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

function isEditableTarget(target) {
  if (!target || !target.closest) return false;
  return !!target.closest('input, textarea, select, [contenteditable="true"]');
}

function vibrate(pattern) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (error) { /* 部分浏览器不支持 */ }
}

function delayFrame() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

/* --------------------------------------------------------------------------
   2. 状态
   -------------------------------------------------------------------------- */
const initialThemeKey = (() => {
  const saved = readString(CONFIG.storage.theme);
  return THEMES[saved] ? saved : CONFIG.defaultTheme;
})();

const state = {
  themeKey: initialThemeKey,
  wishes: [],
  lit: new Set(),
  starLit: false,
  sound: readString(CONFIG.storage.sound) === '1',
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  quality: null,
  scene: null,
  fallback: null,
  snow: null,
  audio: null,
  activeModal: null,
  lastFocus: null,
  sequence: false,
  starTimer: null,
  toastTimer: null,
  incoming: null,
  booted: false,
  selftest: new URLSearchParams(window.location.search).has('selftest')
};

let dom = {};

/* --------------------------------------------------------------------------
   3. DOM
   -------------------------------------------------------------------------- */
function cacheDom() {
  const ids = [
    'stage', 'treeCanvasHost', 'fallbackStage', 'snowCanvas',
    'pageTitle', 'cardBtn', 'paletteBtn', 'soundBtn', 'helpBtn',
    'themeDock', 'paletteList', 'latestWishSpot', 'latestWishLabel',
    'latestWishText', 'latestWishMeta', 'progressFill', 'progressText',
    'mobileStatus', 'mobileStatusText', 'sceneHint', 'sceneHintText',
    'lightBtn', 'lightBtnLabel', 'wishBtn', 'wallBtn', 'wishBadge',
    'wishModal', 'wishForm', 'wishName', 'wishCounter', 'wishText', 'wishError',
    'wallModal', 'wishList', 'wishEmpty', 'wallCount', 'clearWishes', 'wallAddBtn',
    'cardModal', 'cardCanvas', 'cardLoading', 'downloadCard', 'shareCard', 'copyLink',
    'helpModal', 'resetLights', 'incomingModal', 'incomingText', 'incomingFrom',
    'acceptWish', 'toast'
  ];
  dom = {};
  ids.forEach(id => { dom[id] = document.getElementById(id); });
  dom.lede = $('.lede');
  dom.modals = $$('.modal');
  dom.soundOn = dom.soundBtn ? dom.soundBtn.querySelector('.sound-on') : null;
  dom.soundOff = dom.soundBtn ? dom.soundBtn.querySelector('.sound-off') : null;
  dom.lightBtnShort = dom.lightBtn ? dom.lightBtn.querySelector('.btn-label--short') : null;
  dom.progressTrack = dom.progressFill ? dom.progressFill.parentElement : null;
  if (dom.progressTrack) {
    dom.progressTrack.setAttribute('role', 'progressbar');
    dom.progressTrack.setAttribute('aria-valuemin', '0');
    dom.progressTrack.setAttribute('aria-valuemax', String(CONFIG.ornamentCount));
    dom.progressTrack.setAttribute('aria-valuenow', '0');
    dom.progressTrack.setAttribute('aria-label', '彩灯点亮进度');
  }
}

function applyConfigText() {
  document.title = `${CONFIG.title} · A Christmas Wish Tree`;
  if (dom.pageTitle) dom.pageTitle.textContent = CONFIG.title;
  if (dom.lede) {
    dom.lede.innerHTML = CONFIG.subtitle
      .split('\n')
      .map(line => escapeHtml(line))
      .join('<br>');
  }
}

/* --------------------------------------------------------------------------
   4. 主题
   -------------------------------------------------------------------------- */
function applyTheme(key, options = {}) {
  const resolved = THEMES[key] ? key : CONFIG.defaultTheme;
  const theme = THEMES[resolved];
  const { silent = false, persist = true } = options;
  state.themeKey = resolved;

  const root = document.documentElement.style;
  root.setProperty('--sky-0', theme.sky[0]);
  root.setProperty('--sky-1', theme.sky[1]);
  root.setProperty('--sky-2', theme.sky[2]);
  root.setProperty('--aurora-a', theme.aurora[0]);
  root.setProperty('--aurora-b', theme.aurora[1]);
  root.setProperty('--aurora-c', theme.aurora[2]);
  root.setProperty('--accent', theme.uiAccent);
  root.setProperty('--accent-2', theme.uiSecondary);
  root.setProperty('--accent-3', theme.uiRose);
  root.setProperty('--accent-06', rgba(theme.uiAccent, 0.06));
  root.setProperty('--accent-08', rgba(theme.uiAccent, 0.08));
  root.setProperty('--accent-18', rgba(theme.uiAccent, 0.18));
  root.setProperty('--accent-30', rgba(theme.uiAccent, 0.30));
  root.setProperty('--accent-35', rgba(theme.uiAccent, 0.35));
  root.setProperty('--accent-55', rgba(theme.uiAccent, 0.55));
  root.setProperty('--accent-60', rgba(theme.uiAccent, 0.60));
  document.documentElement.dataset.theme = resolved;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme.sky[0]);

  if (state.scene) state.scene.setTheme(theme);
  if (state.fallback) state.fallback.setTheme(theme);
  if (state.snow) state.snow.setTheme(theme);
  updatePaletteUI();
  if (state.activeModal === dom.cardModal) drawCard();

  if (persist) writeString(CONFIG.storage.theme, resolved);
  if (!silent) showToast(`${theme.name} · 换了一种夜色`);
}

function buildPalette() {
  if (!dom.paletteList) return;
  dom.paletteList.innerHTML = THEME_ORDER.map(key => {
    const theme = THEMES[key];
    const swatch = `conic-gradient(from 210deg, ${theme.aurora[0]}, ${theme.aurora[1]}, ${theme.aurora[2]}, ${theme.jewels[0]}, ${theme.aurora[0]})`;
    return `<button class="palette-btn" type="button" data-theme="${key}" ` +
      `style="--swatch:${swatch}" title="${escapeHtml(theme.name)}" ` +
      `aria-label="配色 ${escapeHtml(theme.name)}" aria-pressed="false"></button>`;
  }).join('');

  dom.paletteList.addEventListener('click', event => {
    const button = event.target.closest('.palette-btn');
    if (!button) return;
    applyTheme(button.dataset.theme);
    closePalette();
  });
}

function updatePaletteUI() {
  if (!dom.paletteList) return;
  $$('.palette-btn', dom.paletteList).forEach(button => {
    const active = button.dataset.theme === state.themeKey;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const theme = THEMES[state.themeKey];
  if (dom.paletteBtn) dom.paletteBtn.setAttribute('aria-label', `切换配色主题，当前${theme.name}`);
}

function togglePalette(force) {
  if (!dom.themeDock || !dom.paletteBtn) return;
  const willOpen = typeof force === 'boolean' ? force : !dom.themeDock.classList.contains('is-open');
  dom.themeDock.classList.toggle('is-open', willOpen);
  dom.paletteBtn.setAttribute('aria-expanded', String(willOpen));
}

function closePalette() {
  togglePalette(false);
}

/* --------------------------------------------------------------------------
   5. 提示、音效 UI
   -------------------------------------------------------------------------- */
function showToast(message, duration = 2600) {
  if (!dom.toast) return;
  clearTimeout(state.toastTimer);
  dom.toast.textContent = message;
  dom.toast.classList.add('is-visible');
  state.toastTimer = setTimeout(() => {
    dom.toast.classList.remove('is-visible');
  }, duration);
}

function updateSoundUI() {
  if (!dom.soundBtn) return;
  if (dom.soundOn) dom.soundOn.hidden = !state.sound;
  if (dom.soundOff) dom.soundOff.hidden = state.sound;
  dom.soundBtn.setAttribute('aria-pressed', String(state.sound));
  dom.soundBtn.setAttribute('aria-label', state.sound ? '关闭声音' : '开启声音');
  dom.soundBtn.setAttribute('data-tip', state.sound ? '声音已开' : '声音');
}

function armAudioForFirstGesture() {
  if (!state.sound) return;
  const start = () => {
    if (!state.sound || !state.audio) return;
    const ok = state.audio.enable();
    if (!ok) {
      state.sound = false;
      writeString(CONFIG.storage.sound, '0');
      updateSoundUI();
    }
  };
  window.addEventListener('pointerdown', start, { once: true, capture: true });
  window.addEventListener('keydown', start, { once: true, capture: true });
}

/* --------------------------------------------------------------------------
   6. 心愿
   -------------------------------------------------------------------------- */
function loadSavedState() {
  const rawWishes = readJSON(CONFIG.storage.wishes, []);
  const wishes = Array.isArray(rawWishes) ? rawWishes : [];
  state.wishes = wishes
    .filter(item => item && typeof item.text === 'string' && item.text.trim())
    .slice(0, CONFIG.maxWishes)
    .map(item => ({
      id: typeof item.id === 'string' && item.id ? item.id : uid(),
      name: typeof item.name === 'string' ? item.name.slice(0, CONFIG.maxNameLength) : '',
      text: item.text.trim().slice(0, CONFIG.maxWishLength),
      ts: Number.isFinite(Number(item.ts)) ? Number(item.ts) : Date.now()
    }));

  const rawLights = readJSON(CONFIG.storage.lights, null);
  state.lit = new Set();
  state.starLit = false;
  if (rawLights && typeof rawLights === 'object') {
    const savedLights = Array.isArray(rawLights.lit) ? rawLights.lit : [];
    savedLights.forEach(index => {
      const num = Number(index);
      if (Number.isInteger(num) && num >= 0 && num < CONFIG.ornamentCount) state.lit.add(num);
    });
    state.starLit = !!rawLights.star;
  }
  if (state.lit.size >= CONFIG.ornamentCount) state.starLit = true;
}

function saveWishes() {
  writeJSON(CONFIG.storage.wishes, state.wishes);
}

function saveLights() {
  writeJSON(CONFIG.storage.lights, {
    v: 1,
    lit: Array.from(state.lit).sort((a, b) => a - b),
    star: state.starLit
  });
}

function latestWish() {
  return state.wishes[0] || null;
}

function addWish(text, name, options = {}) {
  const clean = String(text || '').trim().slice(0, CONFIG.maxWishLength);
  if (!clean) return null;
  const wish = {
    id: uid(),
    name: String(name || '').trim().slice(0, CONFIG.maxNameLength),
    text: clean,
    ts: Date.now()
  };
  state.wishes.unshift(wish);
  state.wishes = state.wishes.slice(0, CONFIG.maxWishes);
  saveWishes();
  renderWishes();
  updateLatestWishUI();
  if (!options.silent) showToast('心愿已经挂上枝头了。');
  return wish;
}

function renderWishes() {
  if (!dom.wishList) return;
  dom.wishList.innerHTML = '';
  const hasWishes = state.wishes.length > 0;
  dom.wishList.hidden = !hasWishes;
  if (dom.wishEmpty) dom.wishEmpty.hidden = hasWishes;
  if (dom.clearWishes) dom.clearWishes.hidden = !hasWishes;
  if (dom.wallCount) dom.wallCount.textContent = `${state.wishes.length} 条心愿`;

  if (hasWishes) {
    const fragment = document.createDocumentFragment();
    state.wishes.forEach(wish => {
      const item = document.createElement('article');
      item.className = 'wish-item';

      const text = document.createElement('p');
      text.className = 'wish-item__text';
      text.textContent = wish.text;

      const meta = document.createElement('div');
      meta.className = 'wish-item__meta';
      const name = document.createElement('span');
      name.textContent = wish.name || '匿名';
      const dot = document.createElement('i');
      dot.setAttribute('aria-hidden', 'true');
      const time = document.createElement('time');
      time.dateTime = new Date(wish.ts).toISOString();
      time.textContent = formatShortDate(wish.ts);
      meta.append(name, dot, time);

      const del = document.createElement('button');
      del.className = 'wish-item__delete';
      del.type = 'button';
      del.dataset.id = wish.id;
      del.setAttribute('aria-label', `取下心愿：${wish.text.slice(0, 18)}`);
      del.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>';

      item.append(text, meta, del);
      fragment.appendChild(item);
    });
    dom.wishList.appendChild(fragment);
  }

  updateWishBadge();
}

function updateWishBadge() {
  if (!dom.wishBadge) return;
  const count = state.wishes.length;
  dom.wishBadge.hidden = count === 0;
  dom.wishBadge.textContent = count > 9 ? '9+' : String(count);
  if (dom.wallBtn) {
    dom.wallBtn.setAttribute('aria-label', count > 0 ? `打开心愿墙，共 ${count} 条心愿` : '打开心愿墙');
  }
}

function updateLatestWishUI() {
  const wish = latestWish();
  const text = wish ? wish.text : CONFIG.defaultWish;
  if (dom.latestWishText) dom.latestWishText.textContent = text;
  if (dom.latestWishLabel) dom.latestWishLabel.textContent = wish ? '最新心愿' : '今夜的心愿';
  if (dom.latestWishMeta) {
    dom.latestWishMeta.textContent = wish
      ? `${wish.name || '匿名'} · ${formatShortDate(wish.ts)}`
      : '点此写下你的第一句';
  }
  if (dom.latestWishSpot) {
    dom.latestWishSpot.setAttribute('aria-label',
      wish ? `最新心愿：${wish.text}。打开心愿墙` : '还没有心愿，写下一个心愿');
  }
  updateMobileStatus();
}

function updateMobileStatus() {
  if (!dom.mobileStatusText) return;
  const wish = latestWish();
  const star = state.starLit ? ' · 树顶星已亮' : '';
  dom.mobileStatusText.textContent =
    `已点亮 ${state.lit.size} / ${CONFIG.ornamentCount} 盏${star} · ${wish ? wish.text : '把心愿挂上枝头'}`;
}

function updateProgressUI() {
  const total = CONFIG.ornamentCount;
  const lit = state.lit.size;
  const allLit = lit >= total;
  if (dom.progressFill) dom.progressFill.style.width = `${Math.min(100, (lit / total) * 100)}%`;
  if (dom.progressText) {
    dom.progressText.textContent = `已点亮 ${lit} / ${total} 盏彩灯${state.starLit ? ' · 树顶星已亮' : ''}`;
  }
  if (dom.progressTrack) {
    dom.progressTrack.setAttribute('aria-valuenow', String(lit));
    dom.progressTrack.setAttribute('aria-valuemax', String(total));
  }

  let longLabel = '点亮整棵树';
  let shortLabel = '点亮全树';
  if (allLit && state.starLit) {
    longLabel = '再看一次星光';
    shortLabel = '星光再现';
  } else if (allLit) {
    longLabel = '点亮树顶星';
    shortLabel = '点亮树星';
  } else if (state.sequence) {
    longLabel = '正在点亮…';
    shortLabel = '点亮中';
  }
  if (dom.lightBtnLabel) dom.lightBtnLabel.textContent = longLabel;
  if (dom.lightBtnShort) dom.lightBtnShort.textContent = shortLabel;
  if (dom.lightBtn) {
    dom.lightBtn.setAttribute('aria-label', state.sequence ? '正在点亮整棵树' : longLabel);
    dom.lightBtn.classList.toggle('is-busy', state.sequence);
    dom.lightBtn.setAttribute('aria-busy', String(state.sequence));
  }
  updateMobileStatus();
}

function openWishModal() {
  if (!dom.wishModal) return;
  dom.wishError.hidden = true;
  updateWishCounter();
  openModal(dom.wishModal);
  setTimeout(() => {
    if (state.activeModal === dom.wishModal) dom.wishText.focus({ preventScroll: true });
  }, 100);
}

function openWallModal() {
  if (!dom.wallModal) return;
  renderWishes();
  openModal(dom.wallModal);
}

function updateWishCounter() {
  if (!dom.wishCounter || !dom.wishText) return;
  dom.wishCounter.textContent = `${dom.wishText.value.length} / ${CONFIG.maxWishLength}`;
}

function clearWishForm() {
  if (!dom.wishForm) return;
  dom.wishForm.reset();
  dom.wishError.hidden = true;
  updateWishCounter();
}

function submitWish(event) {
  event.preventDefault();
  if (!dom.wishText) return;
  const text = dom.wishText.value.trim();
  if (!text) {
    dom.wishError.hidden = false;
    dom.wishText.focus();
    return;
  }
  const wish = addWish(text, dom.wishName.value);
  if (!wish) return;
  clearWishForm();
  closeModal(dom.wishModal);
  state.audio?.sparkle();
  const point = getWishBurstPoint();
  if (point) state.snow?.burst(point.x, point.y, {
    color: THEMES[state.themeKey].uiAccent,
    count: 20,
    spread: 70
  });
}

function getWishBurstPoint() {
  if (window.innerWidth > 720 && dom.latestWishSpot) {
    const rect = dom.latestWishSpot.getBoundingClientRect();
    return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
  }
  return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.36 };
}

/* --------------------------------------------------------------------------
   7. 点亮圣诞树
   -------------------------------------------------------------------------- */
function toggleOrnament(index, options = {}) {
  const total = CONFIG.ornamentCount;
  if (!Number.isInteger(index) || index < 0 || index >= total) return;
  const willLight = !state.lit.has(index);
  if (willLight) state.lit.add(index);
  else state.lit.delete(index);

  if (state.scene) state.scene.setOrnament(index, willLight, { instant: !!options.instant });
  if (state.fallback) state.fallback.setOrnament(index, willLight);
  if (!options.noSave) saveLights();
  updateProgressUI();

  if (willLight) {
    if (!options.silent) {
      state.audio?.chime(index);
      vibrate(8);
    }
    const theme = THEMES[state.themeKey];
    const point = options.point ||
      (state.scene ? state.scene.screenForOrnament(index) : null) ||
      { x: window.innerWidth * 0.5, y: window.innerHeight * 0.55 };
    if (point && state.snow) {
      state.snow.burst(point.x, point.y, {
        color: theme.jewels[index % theme.jewels.length],
        count: options.quiet ? 4 : 13,
        spread: options.quiet ? 28 : 58
      });
    }
    if (state.lit.size >= total && !state.starLit) {
      clearTimeout(state.starTimer);
      state.starTimer = setTimeout(() => lightStar({ auto: true }), 420);
    }
  } else {
    if (!options.silent) state.audio?.unlight();
  }
}

async function lightAll() {
  if (state.sequence) return;
  const total = CONFIG.ornamentCount;
  if (state.lit.size >= total) {
    if (!state.starLit) {
      lightStar();
    } else {
      replayStar();
    }
    return;
  }

  state.sequence = true;
  updateProgressUI();
  const indices = [];
  for (let i = 0; i < total; i += 1) {
    if (!state.lit.has(i)) indices.push(i);
  }

  for (let step = 0; step < indices.length; step += 1) {
    const index = indices[step];
    if (!state.lit.has(index)) {
      toggleOrnament(index, {
        silent: true,
        noSave: true,
        quiet: step % 3 !== 0
      });
    }
    if (step % 5 === 0) state.audio?.chime(index);
    await wait(85);
  }

  await wait(180);
  saveLights();
  state.sequence = false;
  updateProgressUI();
  state.audio?.sparkle();

  if (state.lit.size >= total && !state.starLit) {
    await wait(160);
    lightStar({ auto: true });
  }
}

function lightStar(options = {}) {
  if (!state.starLit) {
    state.starLit = true;
    if (state.scene) state.scene.setStarLit(true, { instant: !!options.instant });
    if (state.fallback) state.fallback.setStarLit(true);
    saveLights();
    updateProgressUI();
    updateLatestWishUI();

    if (!options.silent) {
      const point = state.scene?.screenForStar() || { x: window.innerWidth * 0.5, y: window.innerHeight * 0.2 };
      state.snow?.confetti(point.x, point.y, THEMES[state.themeKey].jewels, 72);
      state.audio?.star();
      vibrate([10, 35, 16]);
      const left = CONFIG.ornamentCount - state.lit.size;
      showToast(left > 0
        ? `树顶星亮了。还差 ${left} 盏彩灯，就能满树生辉。`
        : '树顶星亮了。愿你的心愿，被看见。', 3200);
    }
  } else {
    replayStar();
  }
}

function replayStar() {
  if (state.scene) state.scene.pulseStar();
  if (state.fallback) state.fallback.pulseStar();
  const point = state.scene?.screenForStar() || { x: window.innerWidth * 0.5, y: window.innerHeight * 0.2 };
  state.snow?.confetti(point.x, point.y, THEMES[state.themeKey].jewels, 64);
  state.audio?.star();
  showToast('星光又落了一次。');
}

function resetLights() {
  if (state.sequence) return;
  state.lit.clear();
  state.starLit = false;
  clearTimeout(state.starTimer);
  for (let i = 0; i < CONFIG.ornamentCount; i += 1) {
    if (state.scene) state.scene.setOrnament(i, false, { instant: true });
    if (state.fallback) state.fallback.setOrnament(i, false);
  }
  if (state.scene) state.scene.setStarLit(false, { instant: true });
  if (state.fallback) state.fallback.setStarLit(false);
  saveLights();
  updateProgressUI();
  updateLatestWishUI();
  showToast('灯光已重置，夜色重新安静下来。');
}

/* --------------------------------------------------------------------------
   8. 弹窗
   -------------------------------------------------------------------------- */
function openModal(element) {
  if (!element) return;
  if (state.activeModal && state.activeModal !== element) {
    closeModal(state.activeModal, { restore: false, immediate: true });
  } else if (!state.activeModal) {
    state.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  clearTimeout(element.__closeTimer);
  element.hidden = false;
  element.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  state.activeModal = element;
  requestAnimationFrame(() => {
    if (state.activeModal === element) element.classList.add('is-open');
  });
}

function closeModal(element = state.activeModal, options = {}) {
  if (!element) return;
  const { restore = true, immediate = false } = options;
  element.classList.remove('is-open');
  element.setAttribute('aria-hidden', 'true');
  clearTimeout(element.__closeTimer);
  const hide = () => {
    if (!element.classList.contains('is-open')) element.hidden = true;
  };
  if (immediate) hide();
  else element.__closeTimer = setTimeout(hide, 320);

  if (state.activeModal === element) state.activeModal = null;
  if (!document.querySelector('.modal.is-open')) document.body.classList.remove('modal-open');

  if (restore && state.lastFocus && state.lastFocus.isConnected && !state.lastFocus.closest('[hidden]')) {
    try { state.lastFocus.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
  }
  if (!state.activeModal) state.lastFocus = null;
}

function getFocusable(container) {
  return $$('button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
    .filter(element => element.getClientRects().length > 0 && !element.closest('[hidden]'));
}

function trapFocus(event) {
  if (!state.activeModal || event.key !== 'Tab') return;
  const focusable = getFocusable(state.activeModal);
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function setupModals() {
  dom.modals.forEach(modal => {
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) closeModal(modal);
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.activeModal) {
      event.preventDefault();
      closeModal();
      return;
    }
    trapFocus(event);
  });
}

/* --------------------------------------------------------------------------
   9. UI 事件
   -------------------------------------------------------------------------- */
function setupUI() {
  buildPalette();
  updateSoundUI();

  if (dom.cardBtn) dom.cardBtn.addEventListener('click', openCard);
  if (dom.helpBtn) dom.helpBtn.addEventListener('click', () => openModal(dom.helpModal));
  if (dom.paletteBtn) {
    dom.paletteBtn.addEventListener('click', event => {
      event.stopPropagation();
      togglePalette();
    });
  }
  if (dom.soundBtn) dom.soundBtn.addEventListener('click', toggleSound);

  if (dom.wishBtn) dom.wishBtn.addEventListener('click', openWishModal);
  if (dom.wallBtn) dom.wallBtn.addEventListener('click', openWallModal);
  if (dom.lightBtn) dom.lightBtn.addEventListener('click', lightAll);
  if (dom.latestWishSpot) {
    dom.latestWishSpot.addEventListener('click', () => {
      if (state.wishes.length > 0) openWallModal();
      else openWishModal();
    });
  }
  if (dom.wallAddBtn) dom.wallAddBtn.addEventListener('click', () => {
    openWishModal();
  });
  if (dom.wishForm) dom.wishForm.addEventListener('submit', submitWish);
  if (dom.wishText) {
    dom.wishText.addEventListener('input', updateWishCounter);
  }
  $$('.chip[data-fill]').forEach(chip => {
    chip.addEventListener('click', () => {
      if (!dom.wishText) return;
      const existing = dom.wishText.value.trim();
      const fill = chip.dataset.fill || '';
      if (existing) {
        const separator = /[，。！？]$/.test(existing) ? '' : '，';
        dom.wishText.value = `${existing}${separator}${fill}`.slice(0, CONFIG.maxWishLength);
      } else {
        dom.wishText.value = fill;
      }
      dom.wishError.hidden = true;
      updateWishCounter();
      dom.wishText.focus();
    });
  });

  if (dom.wishList) {
    dom.wishList.addEventListener('click', event => {
      const button = event.target.closest('.wish-item__delete');
      if (!button) return;
      const id = button.dataset.id;
      const index = state.wishes.findIndex(wish => wish.id === id);
      if (index === -1) return;
      state.wishes.splice(index, 1);
      saveWishes();
      renderWishes();
      updateLatestWishUI();
      showToast('这条心愿已被轻轻取下。');
    });
  }

  setupClearWishes();
  setupSoundPreference();
  setupPaletteDismiss();
  setupKeyboard();
  setupShareActions();
  setupMotionPreference();
  setupResizeHandling();
}

function setupClearWishes() {
  if (!dom.clearWishes) return;
  let armed = false;
  let timer = null;
  const reset = () => {
    armed = false;
    dom.clearWishes.textContent = '清空';
    clearTimeout(timer);
  };
  dom.clearWishes.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      dom.clearWishes.textContent = '再点一次清空';
      timer = setTimeout(reset, 3200);
      return;
    }
    state.wishes = [];
    saveWishes();
    renderWishes();
    updateLatestWishUI();
    reset();
    showToast('心愿墙已清空。');
  });
}

function setupSoundPreference() {
  if (!state.sound) return;
  armAudioForFirstGesture();
}

function toggleSound() {
  if (!state.audio) state.audio = createAudioEngine();
  state.sound = !state.sound;
  if (state.sound) {
    const ok = state.audio.enable();
    if (!ok) {
      state.sound = false;
      showToast('当前浏览器没有可用的声音环境，页面其余部分仍可正常使用。');
    } else {
      state.audio.sparkle();
      showToast('声音已开启 · 轻音乐与点亮铃声');
    }
  } else {
    state.audio.disable();
    showToast('声音已关闭。');
  }
  writeString(CONFIG.storage.sound, state.sound ? '1' : '0');
  updateSoundUI();
}

function setupPaletteDismiss() {
  document.addEventListener('pointerdown', event => {
    if (!dom.themeDock || !dom.themeDock.classList.contains('is-open')) return;
    if (event.target.closest('#themeDock') || event.target.closest('#paletteBtn')) return;
    closePalette();
  }, true);
}

function setupKeyboard() {
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || state.activeModal) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (isEditableTarget(event.target)) return;
    if (event.target.closest('button, a, input, textarea, [role="button"]')) return;

    if (event.key === 'Escape') {
      closePalette();
      return;
    }

    const handled = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_', '0', 'Enter'];
    if (!handled.includes(event.key)) return;

    if (event.key === 'Enter') {
      event.preventDefault();
      keyboardLightNext();
      return;
    }
    if (event.key === '0') {
      event.preventDefault();
      state.scene?.resetView();
      return;
    }

    event.preventDefault();
    if (event.key === 'ArrowLeft') state.scene?.orbit(0.22);
    if (event.key === 'ArrowRight') state.scene?.orbit(-0.22);
    if (event.key === 'ArrowUp') state.scene?.tilt(-0.03);
    if (event.key === 'ArrowDown') state.scene?.tilt(0.03);
    if (event.key === '+' || event.key === '=') state.scene?.zoomBy(0.92);
    if (event.key === '-' || event.key === '_') state.scene?.zoomBy(1.08);
  });
}

function keyboardLightNext() {
  for (let i = 0; i < CONFIG.ornamentCount; i += 1) {
    if (!state.lit.has(i)) {
      toggleOrnament(i);
      return;
    }
  }
  if (!state.starLit) lightStar();
  else replayStar();
}

function setupResizeHandling() {
  let timer = null;
  const onResize = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (state.scene) state.scene.resize();
      if (state.snow) state.snow.resize();
      if (window.innerWidth > 720) closePalette();
    }, 130);
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onResize, { passive: true });
  }
}

function setupMotionPreference() {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    state.reducedMotion = media.matches;
    if (state.scene) state.scene.setReducedMotion(media.matches);
    if (state.snow) state.snow.setReducedMotion(media.matches);
  };
  if (media.addEventListener) media.addEventListener('change', update);
  else if (media.addListener) media.addListener(update);
}

/* --------------------------------------------------------------------------
   10. 分享入口绑定（具体实现在文件后半段）
   -------------------------------------------------------------------------- */
function setupShareActions() {
  if (dom.downloadCard) dom.downloadCard.addEventListener('click', downloadCard);
  if (dom.shareCard) dom.shareCard.addEventListener('click', shareCard);
  if (dom.copyLink) dom.copyLink.addEventListener('click', copyShareLink);
  if (dom.acceptWish) dom.acceptWish.addEventListener('click', acceptIncomingWish);
  if (dom.resetLights) dom.resetLights.addEventListener('click', () => {
    closeModal(dom.helpModal);
    resetLights();
  });
}

/* --------------------------------------------------------------------------
   11. 祝福贺卡（Canvas 2D，900 × 1200）
   -------------------------------------------------------------------------- */
const CARD_W = 900;
const CARD_H = 1200;
let cardBlobCache = null;
let cardExporting = false;

function openCard() {
  if (!dom.cardModal) return;
  cardBlobCache = null;
  openModal(dom.cardModal);
  if (dom.cardLoading) dom.cardLoading.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    try {
      drawCard();
    } catch (error) {
      showToast('贺卡绘制失败，请重新打开一次。');
    }
    if (dom.cardLoading) dom.cardLoading.hidden = true;
  }));
}

function cardRoundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function cardSpacedText(ctx, text, cx, y, spacing) {
  const chars = Array.from(text);
  let width = 0;
  chars.forEach((char, index) => {
    width += ctx.measureText(char).width + (index < chars.length - 1 ? spacing : 0);
  });
  let x = cx - width / 2;
  chars.forEach(char => {
    ctx.fillText(char, x, y);
    x += ctx.measureText(char).width + spacing;
  });
}

function cardWrapText(ctx, text, maxWidth, maxLines) {
  const chars = Array.from(String(text));
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i += 1) {
    const char = chars[i];
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      if (/[，。！？、；：”’】》]/.test(char) && line.length > 2) {
        lines.push(line + char);
        line = '';
      } else {
        lines.push(line);
        line = char;
      }
    } else {
      line = test;
    }
    if (lines.length >= maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines) {
    const consumed = lines.join('').length;
    if (consumed < chars.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

function cardStarPath(ctx, cx, cy, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawCardOrnament(ctx, x, y, spec, theme, size, lit, alpha) {
  const color = getOrnamentColor(spec, theme);
  const haloColor = theme.jewels[spec.colorIndex % theme.jewels.length];
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.strokeStyle = rgba(theme.starRing, 0.28);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - size * 2.2);
  ctx.lineTo(x, y - size * 0.8);
  ctx.stroke();

  const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 2.8);
  glow.addColorStop(0, rgba(haloColor, lit ? 0.5 : 0.14));
  glow.addColorStop(0.4, rgba(haloColor, lit ? 0.16 : 0.05));
  glow.addColorStop(1, rgba(haloColor, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, size * 2.8, 0, Math.PI * 2);
  ctx.fill();

  if (spec.kind === 'bauble') {
    const gradient = ctx.createRadialGradient(
      x - size * 0.22, y - size * 0.3, size * 0.08,
      x, y, size * 0.8
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.18, color);
    gradient.addColorStop(1, rgba(color, 0.55));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4c078';
    ctx.fillRect(x - size * 0.13, y - size * 0.78, size * 0.26, size * 0.16);
    ctx.strokeStyle = '#e4c078';
    ctx.beginPath();
    ctx.arc(x, y - size * 0.9, size * 0.1, Math.PI, 0);
    ctx.stroke();
  } else if (spec.kind === 'star') {
    ctx.fillStyle = color;
    cardStarPath(ctx, x, y, size * 0.8, size * 0.32);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.arc(x - size * 0.15, y - size * 0.15, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.kind === 'snowflake') {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = lit ? '#ffffff' : color;
    ctx.lineWidth = Math.max(1, size * 0.09);
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 6; arm += 1) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * arm);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size * 0.72);
      ctx.moveTo(0, -size * 0.42);
      ctx.lineTo(-size * 0.2, -size * 0.56);
      ctx.moveTo(0, -size * 0.42);
      ctx.lineTo(size * 0.2, -size * 0.56);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  } else if (spec.kind === 'candy') {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2.5, size * 0.3);
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.8);
    ctx.bezierCurveTo(x, y + size * 0.1, x, y - size * 0.55, x + size * 0.28, y - size * 0.62);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = Math.max(0.8, size * 0.08);
    ctx.setLineDash([size * 0.18, size * 0.2]);
    ctx.stroke();
    ctx.restore();
  } else if (spec.kind === 'gingerbread') {
    ctx.save();
    ctx.translate(x, y - size * 0.15);
    ctx.fillStyle = lit ? '#d9975b' : '#b97a45';
    ctx.beginPath();
    ctx.arc(0, -size * 0.56, size * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-size * 0.26, -size * 0.22, size * 0.52, size * 0.55, size * 0.16) :
      ctx.rect(-size * 0.26, -size * 0.22, size * 0.52, size * 0.55);
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = Math.max(2, size * 0.18);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-size * 0.2, -size * 0.05); ctx.lineTo(-size * 0.44, size * 0.15);
    ctx.moveTo(size * 0.2, -size * 0.05); ctx.lineTo(size * 0.44, size * 0.15);
    ctx.moveTo(-size * 0.14, size * 0.3); ctx.lineTo(-size * 0.22, size * 0.68);
    ctx.moveTo(size * 0.14, size * 0.3); ctx.lineTo(size * 0.22, size * 0.68);
    ctx.stroke();
    ctx.fillStyle = '#fff6e7';
    ctx.beginPath(); ctx.arc(-size * 0.09, -size * 0.6, size * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(size * 0.09, -size * 0.6, size * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7e5cf';
    ctx.beginPath(); ctx.arc(0, size * 0.02, size * 0.04, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, size * 0.16, size * 0.04, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawCardStar(ctx, cx, cy, theme) {
  const lit = state.starLit;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 150);
  glow.addColorStop(0, rgba(theme.starCore, lit ? 0.9 : 0.55));
  glow.addColorStop(0.2, rgba(theme.starEmissive, lit ? 0.5 : 0.28));
  glow.addColorStop(0.62, rgba(theme.starEmissive, 0.1));
  glow.addColorStop(1, rgba(theme.starEmissive, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 150, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.22);
  ctx.strokeStyle = rgba(theme.starRing, 0.4);
  ctx.lineWidth = 1.2;
  [64, 88].forEach((rx, index) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, rx * 0.28, index === 0 ? 0.1 : -0.25, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = rgba(theme.starRing, 0.45);
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI / 4) * i + 0.15;
    const inner = i % 2 === 0 ? 48 : 38;
    const outer = i % 2 === 0 ? 100 : 72;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.shadowColor = rgba(theme.starEmissive, 0.9);
  ctx.shadowBlur = lit ? 50 : 24;
  const gradient = ctx.createLinearGradient(cx - 34, cy - 40, cx + 34, cy + 40);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.45, theme.starCore);
  gradient.addColorStop(1, theme.starEmissive);
  ctx.fillStyle = gradient;
  cardStarPath(ctx, cx, cy, 36, 12);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 9, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const sparkleRng = mulberry32(7 + theme.name.length * 13);
  for (let i = 0; i < 12; i += 1) {
    const angle = sparkleRng() * Math.PI * 2;
    const radius = 52 + sparkleRng() * 90;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    const size = 0.7 + sparkleRng() * 1.5;
    ctx.fillStyle = rgba(theme.starRing, 0.35 + sparkleRng() * 0.5);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCardGift(ctx, x, y, width, height, bodyColor, ribbonColor, theme) {
  ctx.save();
  ctx.translate(x, y);
  const box = ctx.createLinearGradient(0, -height, 0, height);
  box.addColorStop(0, rgba(bodyColor, 0.95));
  box.addColorStop(1, rgba(bodyColor, 0.45));
  ctx.fillStyle = box;
  ctx.fillRect(-width / 2, -height, width, height);
  ctx.fillStyle = rgba(ribbonColor, 0.85);
  ctx.fillRect(-width * 0.075, -height, width * 0.15, height);
  ctx.fillRect(-width / 2, -height * 0.58, width, height * 0.13);
  ctx.strokeStyle = rgba(ribbonColor, 0.9);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-width * 0.17, -height - 5, width * 0.16, height * 0.11, -0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(width * 0.17, -height - 5, width * 0.16, height * 0.11, 0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCardSnowman(ctx, x, y, theme) {
  ctx.save();
  ctx.translate(x, y);
  const body = ctx.createRadialGradient(-8, -20, 2, 0, 0, 42);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#cfe0f1');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -34, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -58, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a2029';
  ctx.beginPath(); ctx.arc(-5, -62, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -62, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4a261';
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(13, -55);
  ctx.lineTo(0, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba(theme.jewels[0], 0.9);
  ctx.fillRect(-13, -45, 26, 5);
  ctx.fillStyle = '#17202a';
  ctx.fillRect(-12, -78, 24, 16);
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  ctx.fillRect(-8, -76, 16, 2);
  ctx.restore();
}

function drawCard() {
  if (!dom.cardCanvas) return;
  const canvas = dom.cardCanvas;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const theme = THEMES[state.themeKey];
  const wish = latestWish();
  const quote = wish ? wish.text : CONFIG.defaultWish;
  const author = wish ? (wish.name || '匿名') : CONFIG.signature;
  const dateText = formatFullDate(wish ? new Date(wish.ts) : new Date());
  const rng = mulberry32(20261225 + state.themeKey.length * 97);
  const W = CARD_W;
  const H = CARD_H;

  cardBlobCache = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, theme.sky[0]);
  sky.addColorStop(0.52, theme.sky[1]);
  sky.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const auroraSpots = [
    { x: 190, y: 260, r: 430, color: theme.aurora[0], alpha: 0.24 },
    { x: 740, y: 340, r: 480, color: theme.aurora[1], alpha: 0.2 },
    { x: 430, y: 720, r: 540, color: theme.aurora[2], alpha: 0.14 }
  ];
  auroraSpots.forEach(spot => {
    const gradient = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.r);
    gradient.addColorStop(0, rgba(spot.color, spot.alpha));
    gradient.addColorStop(0.45, rgba(spot.color, spot.alpha * 0.35));
    gradient.addColorStop(1, rgba(spot.color, 0));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  for (let i = 0; i < 230; i += 1) {
    const x = rng() * W;
    const y = rng() * H;
    const size = rng() < 0.9 ? 0.6 + rng() * 1.2 : 1.6 + rng() * 1.4;
    const alpha = 0.15 + rng() * 0.6;
    ctx.fillStyle = rgba(i % 5 === 0 ? theme.starRing : '#ffffff', alpha);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  const vignette = ctx.createRadialGradient(450, 520, 160, 450, 620, 780);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.72, 'rgba(0,0,0,.18)');
  vignette.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  const cx = 450;
  const treeTop = 304;
  const treeBase = 898;
  const treeHeight = treeBase - treeTop;
  const baseRadius = 232;

  const treeAura = ctx.createRadialGradient(cx, 610, 20, cx, 610, 360);
  treeAura.addColorStop(0, rgba(theme.groundGlow, 0.16));
  treeAura.addColorStop(0.54, rgba(theme.aurora[1], 0.07));
  treeAura.addColorStop(1, rgba(theme.aurora[1], 0));
  ctx.fillStyle = treeAura;
  ctx.beginPath();
  ctx.arc(cx, 610, 360, 0, Math.PI * 2);
  ctx.fill();

  const floor = ctx.createRadialGradient(cx, treeBase + 14, 10, cx, treeBase + 14, 320);
  floor.addColorStop(0, rgba(theme.groundGlow, 0.34));
  floor.addColorStop(0.5, rgba(theme.groundGlow, 0.1));
  floor.addColorStop(1, rgba(theme.groundGlow, 0));
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.ellipse(cx, treeBase + 16, 320, 80, 0, 0, Math.PI * 2);
  ctx.fill();

  const cone = ctx.createLinearGradient(0, treeTop, 0, treeBase);
  cone.addColorStop(0, 'rgba(16,74,56,.18)');
  cone.addColorStop(0.45, 'rgba(8,54,41,.72)');
  cone.addColorStop(1, 'rgba(5,28,23,.35)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(cx, treeTop - 6);
  ctx.bezierCurveTo(cx + 52, treeTop + 160, cx + 194, treeBase - 210, cx + baseRadius, treeBase);
  ctx.quadraticCurveTo(cx, treeBase + 34, cx - baseRadius, treeBase);
  ctx.bezierCurveTo(cx - 194, treeBase - 210, cx - 52, treeTop + 160, cx, treeTop - 6);
  ctx.closePath();
  ctx.fill();

  const paintPoint = (x, y, radius, color, alpha) => {
    ctx.fillStyle = rgba(color, alpha);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let i = 0; i < 1750; i += 1) {
    const h = 1 - Math.pow(rng(), 0.66);
    const y = treeBase - h * treeHeight;
    const radius = baseRadius * Math.pow(1 - h, 0.9);
    const angle = rng() * Math.PI * 2;
    const edge = Math.sqrt(rng());
    const x = cx + Math.cos(angle) * radius * edge;
    const z = Math.sin(angle) * edge;
    const colorIndex = Math.floor(rng() * 6);
    const color = theme.foliage[colorIndex];
    const role = colorIndex >= 3;
    const pointSize = role ? 1.2 + rng() * 2.1 : 0.8 + rng() * 1.35;
    const alpha = (z > 0 ? 0.92 : 0.52) * (role ? 0.9 : 0.62 + rng() * 0.3);
    paintPoint(x, y, pointSize, color, alpha);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i += 1) {
    const h = Math.pow(rng(), 0.8) * 0.86;
    const y = treeBase - h * treeHeight;
    const radius = baseRadius * Math.pow(1 - h, 0.9);
    const angle = rng() * Math.PI * 2;
    const x = cx + Math.cos(angle) * radius * (0.55 + rng() * 0.45);
    paintPoint(x, y, 0.7 + rng() * 1.6, theme.ribbons[i % 3], 0.35 + rng() * 0.4);
  }
  ctx.restore();

  const sampleSpiral = (phase, steps) => {
    const points = [];
    for (let i = 0; i <= steps; i += 1) {
      const h = i / steps;
      const radius = baseRadius * Math.pow(1 - h, 0.9) * 1.02;
      const theta = h * Math.PI * 2 * 5.4 + phase;
      points.push({
        x: cx + Math.cos(theta) * radius,
        y: treeBase - h * treeHeight,
        z: Math.sin(theta)
      });
    }
    return points;
  };

  for (let strand = 0; strand < 3; strand += 1) {
    const points = sampleSpiral(Math.PI * 2 * strand / 3 + 0.3, 180);
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = rgba(theme.ribbons[strand % 3], 0.42);
    ctx.lineWidth = 1.35;
    ctx.stroke();
    points.forEach((point, index) => {
      if (index % 16 !== 0) return;
      paintPoint(point.x, point.y, 1.4, theme.ribbons[strand % 3], point.z > 0 ? 0.7 : 0.35);
    });
  }

  const specs = getOrnamentSpecs();
  const cardOrnaments = specs.map(spec => {
    const radius = (spec.r / 3.25) * baseRadius;
    return {
      spec,
      x: cx + Math.cos(spec.theta) * radius,
      y: treeBase - spec.h * treeHeight,
      z: Math.sin(spec.theta),
      size: 23 + (1 - spec.h) * 11
    };
  }).sort((a, b) => a.z - b.z);

  cardOrnaments.forEach(item => {
    const decorative = state.lit.size === 0 && item.spec.index % 4 === 0;
    drawCardOrnament(
      ctx, item.x, item.y, item.spec, theme, item.size,
      state.lit.has(item.spec.index) || decorative, item.z > -0.1 ? 1 : 0.68
    );
  });

  drawCardSnowman(ctx, 190, 856, theme);
  drawCardGift(ctx, 300, 892, 82, 54, theme.jewels[0], theme.ribbons[0], theme);
  drawCardGift(ctx, 612, 896, 72, 48, theme.jewels[4], theme.ribbons[0], theme);
  drawCardGift(ctx, 536, 900, 54, 38, theme.jewels[2], theme.ribbons[1], theme);
  drawCardGift(ctx, 360, 902, 46, 32, theme.jewels[1], theme.ribbons[2], theme);

  drawCardStar(ctx, cx, 252, theme);

  ctx.fillStyle = rgba(theme.aurora[0], 0.55);
  ctx.font = '600 12px "Segoe UI", "PingFang SC", sans-serif';
  cardSpacedText(ctx, 'A CHRISTMAS WISH TREE', cx, 72, 5);

  const titleGradient = ctx.createLinearGradient(0, 105, 0, 170);
  titleGradient.addColorStop(0, '#fffdf5');
  titleGradient.addColorStop(0.62, theme.uiAccent);
  titleGradient.addColorStop(1, rgba(theme.uiAccent, 0.72));
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '300 58px "Songti SC", "STSong", "SimSun", serif';
  ctx.fillStyle = titleGradient;
  ctx.shadowColor = rgba(theme.starEmissive, 0.35);
  ctx.shadowBlur = 30;
  ctx.fillText(CONFIG.title, cx, 158);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(230,235,241,.62)';
  ctx.font = '300 15px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(CONFIG.subtitle.replace(/\n/g, ' '), cx, 192);
  ctx.restore();

  const bottomFade = ctx.createLinearGradient(0, 936, 0, H);
  bottomFade.addColorStop(0, 'rgba(3,5,10,0)');
  bottomFade.addColorStop(0.26, 'rgba(3,5,10,.82)');
  bottomFade.addColorStop(1, 'rgba(3,5,10,.98)');
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, 936, W, H - 936);

  ctx.strokeStyle = rgba(theme.starRing, 0.32);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(250, 982);
  ctx.lineTo(430, 982);
  ctx.moveTo(470, 982);
  ctx.lineTo(650, 982);
  ctx.stroke();
  ctx.save();
  ctx.translate(450, 982);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = theme.uiAccent;
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = rgba(theme.uiAccent, 0.82);
  ctx.font = '600 11px "Segoe UI", "PingFang SC", sans-serif';
  cardSpacedText(ctx, 'A WISH TO YOU', cx, 1010, 4);

  ctx.font = '400 25px "Songti SC", "STSong", "SimSun", serif';
  const quoteLines = cardWrapText(ctx, quote, 700, 4);
  const lineHeight = 36;
  const blockCenter = 1074;
  const firstBaseline = blockCenter - ((quoteLines.length - 1) * lineHeight) / 2 + 8;
  ctx.fillStyle = '#f8f1e4';
  ctx.shadowColor = 'rgba(0,0,0,.35)';
  ctx.shadowBlur = 12;
  quoteLines.forEach((line, index) => {
    ctx.fillText(line, cx, firstBaseline + index * lineHeight);
  });
  ctx.shadowBlur = 0;

  ctx.fillStyle = 'rgba(226,231,238,.62)';
  ctx.font = '400 14px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`—— ${author} · ${dateText}`, cx, 1162);

  ctx.fillStyle = rgba(theme.uiAccent, 0.4);
  ctx.font = '600 9px "Segoe UI", "PingFang SC", sans-serif';
  cardSpacedText(ctx, `MERRY CHRISTMAS · ${new Date().getFullYear()}`, cx, 1182, 3);

  ctx.strokeStyle = rgba(theme.starRing, 0.22);
  ctx.lineWidth = 1;
  cardRoundRect(ctx, 24, 24, W - 48, H - 48, 22);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  cardRoundRect(ctx, 32, 32, W - 64, H - 64, 17);
  ctx.stroke();

  ctx.strokeStyle = rgba(theme.starRing, 0.5);
  ctx.lineWidth = 1.4;
  [[46, 90], [46, 90], [W - 46, 90], [W - 46, 90]].forEach((_, index) => {
    const isLeft = index < 2;
    const x = isLeft ? 46 : W - 46;
    const y = isTop(index) ? 46 : 154;
    ctx.beginPath();
    ctx.moveTo(x + (isLeft ? 0 : -16), y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + (isTop(index) ? 16 : -16));
    ctx.stroke();
  });
}

function isTop(index) { return index === 0 || index === 2; }

function getCardBlob() {
  return new Promise(resolve => {
    if (cardBlobCache) { resolve(cardBlobCache); return; }
    if (!dom.cardCanvas) { resolve(null); return; }
    try {
      dom.cardCanvas.toBlob(blob => {
        cardBlobCache = blob;
        resolve(blob);
      }, 'image/png');
    } catch (error) {
      resolve(null);
    }
  });
}

async function downloadCard() {
  if (cardExporting) return;
  cardExporting = true;
  const label = dom.downloadCard ? dom.downloadCard.innerHTML : '';
  if (dom.downloadCard) {
    dom.downloadCard.disabled = true;
    dom.downloadCard.textContent = '正在生成…';
  }
  try {
    if (!dom.cardCanvas) throw new Error('no canvas');
    drawCard();
    const blob = await getCardBlob();
    if (!blob) throw new Error('no blob');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `xmas-wish-tree-${formatFullDate().replace(/\./g, '')}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast('贺卡已保存。愿它被送到你想念的人手里。', 3200);
  } catch (error) {
    showToast('图片保存失败，请换一个浏览器再试。');
  } finally {
    cardExporting = false;
    if (dom.downloadCard) {
      dom.downloadCard.disabled = false;
      dom.downloadCard.innerHTML = label;
    }
  }
}

async function shareCard() {
  if (cardExporting) return;
  if (!state.coarsePointer) {
    downloadCard();
    return;
  }
  cardExporting = true;
  try {
    drawCard();
    const blob = await getCardBlob();
    if (blob && navigator.canShare && navigator.share) {
      const file = new File([blob], `xmas-wish-tree-${formatFullDate().replace(/\./g, '')}.png`, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${CONFIG.title} · 圣诞祝福`,
          text: latestWish() ? latestWish().text : CONFIG.defaultWish,
          files: [file]
        });
        showToast('已调起系统分享，可发给微信好友。');
        return;
      }
    }
    downloadCard();
    showToast('图片已保存，打开微信即可发送给朋友。', 3200);
  } catch (error) {
    if (error && error.name === 'AbortError') return;
    downloadCard();
  } finally {
    cardExporting = false;
  }
}

function buildShareUrl() {
  const wish = latestWish();
  const text = wish ? wish.text : CONFIG.defaultWish;
  const from = wish ? wish.name : '';
  try {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('wish', text);
    if (from) url.searchParams.set('from', from);
    return url.toString();
  } catch (error) {
    return window.location.href;
  }
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) { /* 继续尝试兼容方案 */ }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch (error) {
    return false;
  }
}

async function copyShareLink() {
  const link = buildShareUrl();
  const ok = await copyText(link);
  if (ok) {
    showToast(link.startsWith('file:')
      ? '祝福链接已复制。把它发布到静态网站后，朋友就能直接打开。'
      : '祝福链接已复制，可以粘贴到微信了。', 3800);
  } else {
    window.prompt('复制下面的祝福链接：', link);
  }
}

function setupIncomingWish() {
  if (state.selftest) return;
  const params = new URLSearchParams(window.location.search);
  const text = params.get('wish');
  if (!text) return;
  state.incoming = {
    text: text.slice(0, CONFIG.maxWishLength),
    from: (params.get('from') || '').slice(0, CONFIG.maxNameLength)
  };
  if (dom.incomingText) dom.incomingText.textContent = state.incoming.text;
  if (dom.incomingFrom) {
    dom.incomingFrom.textContent = state.incoming.from
      ? `—— 来自 ${state.incoming.from}`
      : '—— 来自一位远方的朋友';
  }
  setTimeout(() => {
    if (!state.activeModal) openModal(dom.incomingModal);
  }, 900);
}

function acceptIncomingWish() {
  if (!state.incoming) {
    closeModal(dom.incomingModal);
    return;
  }
  addWish(state.incoming.text, state.incoming.from || '远方的朋友', { silent: true });
  closeModal(dom.incomingModal);
  showToast('这份远道而来的心愿，已经挂上枝头。', 3400);
  state.audio?.sparkle();
  state.incoming = null;
  try {
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  } catch (error) { /* file:// 下可能被限制 */ }
}

/* --------------------------------------------------------------------------
   12. 声音：Web Audio 合成，无外部音频文件
   -------------------------------------------------------------------------- */
function createAudioEngine() {
  let ctx = null;
  let master = null;
  let delay = null;
  let enabled = false;
  let loopTimer = null;

  const NOTES = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5, E6: 1318.51, G6: 1567.98
  };

  const MELODY = [
    ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1],
    ['E5', 1], ['E5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]
  ];

  function ensure() {
    if (ctx) return ctx;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      ctx = new AudioCtor();
      master = ctx.createGain();
      master.gain.value = 0.44;
      master.connect(ctx.destination);
      delay = ctx.createDelay(1.2);
      delay.delayTime.value = 0.29;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.24;
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(master);
      return ctx;
    } catch (error) {
      ctx = null;
      return null;
    }
  }

  function tone(freq, when, duration, gain, type, slideTo) {
    if (!ctx || !enabled) return;
    try {
      const osc = ctx.createOscillator();
      const envelope = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(30, freq), when);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), when + duration);
      envelope.gain.setValueAtTime(0.0001, when);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), when + 0.018);
      envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(envelope);
      envelope.connect(master);
      if (delay) {
        const send = ctx.createGain();
        send.gain.value = 0.15;
        envelope.connect(send);
        send.connect(delay);
      }
      osc.start(when);
      osc.stop(when + duration + 0.06);
      osc.onended = () => {
        try { osc.disconnect(); envelope.disconnect(); } catch (error) { /* ignore */ }
      };
    } catch (error) { /* 忽略单次音频错误 */ }
  }

  function schedulePhrase() {
    if (!ctx || !enabled || document.hidden) return;
    const start = ctx.currentTime + 0.12;
    const beat = 0.36;
    let cursor = 0;
    MELODY.forEach(entry => {
      const freq = NOTES[entry[0]];
      const length = entry[1];
      if (freq) {
        tone(freq, start + cursor * beat, Math.max(0.55, length * beat * 1.15), 0.017, 'triangle');
        if (cursor % 8 < 0.01) tone(freq / 2, start + cursor * beat, 1.8, 0.012, 'sine');
      }
      cursor += length;
    });
    const chords = [
      [NOTES.C4, NOTES.E4, NOTES.G4],
      [NOTES.F4, NOTES.A4, NOTES.C5],
      [NOTES.G4, NOTES.B4, NOTES.D5],
      [NOTES.C4, NOTES.E4, NOTES.G4]
    ];
    chords.forEach((chord, index) => {
      const at = start + index * 8 * beat;
      chord.forEach(freq => tone(freq, at, 2.4, 0.006, 'sine'));
    });
  }

  function startLoop() {
    if (loopTimer) return;
    schedulePhrase();
    loopTimer = window.setInterval(schedulePhrase, 14400);
  }

  function stopLoop() {
    if (loopTimer) window.clearInterval(loopTimer);
    loopTimer = null;
  }

  function enable() {
    const audio = ensure();
    if (!audio) return false;
    enabled = true;
    try {
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      if (master) master.gain.setTargetAtTime(0.44, audio.currentTime, 0.08);
    } catch (error) { /* ignore */ }
    startLoop();
    return true;
  }

  function disable() {
    enabled = false;
    stopLoop();
    if (ctx && master) {
      try { master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08); } catch (error) { /* ignore */ }
    }
  }

  return {
    enable,
    disable,
    chime(index) {
      if (!enabled) return;
      const audio = ensure();
      if (!audio) return;
      const note = PENTATONIC[(index || 0) % PENTATONIC.length];
      const now = audio.currentTime + 0.02;
      tone(note, now, 1.5, 0.035, 'triangle');
      tone(note * 2, now + 0.01, 1.0, 0.008, 'sine');
    },
    unlight() {
      if (!enabled) return;
      const audio = ensure();
      if (!audio) return;
      const now = audio.currentTime + 0.02;
      tone(392, now, 0.32, 0.014, 'sine', 329.63);
    },
    sparkle() {
      if (!enabled) return;
      const audio = ensure();
      if (!audio) return;
      const now = audio.currentTime + 0.02;
      [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, index) => {
        tone(freq, now + index * 0.055, 0.85, 0.012, 'sine');
      });
    },
    star() {
      if (!enabled) return;
      const audio = ensure();
      if (!audio) return;
      const now = audio.currentTime + 0.02;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
        tone(freq, now + index * 0.075, 2.3, 0.022, 'triangle');
      });
    }
  };
}

/* --------------------------------------------------------------------------
   13. 雪花层：跟随指针 / 触摸，含火花与彩纸
   -------------------------------------------------------------------------- */
function createSnowEngine(canvas, options = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const baseCount = Math.max(20, options.count || 60);
  const themeColors = options.colors || ['#ffdf7d', '#74e6bd', '#ff8fa3'];
  const reducedStart = !!options.reducedMotion;
  let reduced = reducedStart;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let particles = [];
  let pointer = { x: 0, y: 0, active: false };
  let pointerTimer = 0;
  let lastTrail = 0;
  let palette = themeColors.slice();
  const rng = Math.random;

  function makeFlake(extra, x, y) {
    return {
      x: typeof x === 'number' ? x : rng() * width,
      y: typeof y === 'number' ? y : rng() * height,
      r: 0.65 + rng() * (width < 720 ? 1.65 : 2.1),
      vy: 12 + rng() * 32,
      vx: -5 + rng() * 10,
      sway: 5 + rng() * 16,
      phase: rng() * Math.PI * 2,
      alpha: 0.18 + rng() * 0.56,
      extra: !!extra,
      ttl: extra ? 2.2 + rng() * 2.5 : Infinity
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = reduced ? Math.round(baseCount * 0.65) : baseCount;
    flakes = flakes.filter(flake => flake.extra);
    while (flakes.length < target) flakes.push(makeFlake(false));
    if (flakes.length > target) flakes = flakes.slice(0, target);
  }

  function setTheme(theme) {
    palette = theme.jewels.slice();
  }

  function setReducedMotion(value) {
    reduced = !!value;
    resize();
  }

  function burst(x, y, config = {}) {
    const color = config.color || palette[0] || '#ffdf7d';
    const spread = config.spread || 60;
    const count = reduced ? 3 : Math.max(3, config.count || 10);
    for (let i = 0; i < count; i += 1) {
      const angle = rng() * Math.PI * 2;
      const speed = 18 + rng() * spread;
      const life = 0.45 + rng() * 0.6;
      particles.push({
        type: 'spark',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life,
        maxLife: life,
        size: 1.2 + rng() * 2.1,
        color
      });
    }
    if (particles.length > 420) particles = particles.slice(particles.length - 420);
  }

  function confetti(x, y, colors, count) {
    const safeColors = colors && colors.length ? colors : palette;
    const total = reduced ? 10 : count || 50;
    for (let i = 0; i < total; i += 1) {
      const life = 1.7 + rng() * 2.1;
      particles.push({
        type: 'confetti',
        x: x + (rng() - 0.5) * 20,
        y: y + (rng() - 0.5) * 12,
        vx: (rng() - 0.5) * 280,
        vy: -70 - rng() * 160,
        gravity: 250 + rng() * 90,
        w: 3 + rng() * 4,
        h: 5 + rng() * 6,
        rot: rng() * Math.PI,
        vr: (rng() - 0.5) * 12,
        life,
        maxLife: life,
        color: safeColors[Math.floor(rng() * safeColors.length)]
      });
    }
    if (particles.length > 500) particles = particles.slice(particles.length - 500);
  }

  function spawnTrail(x, y) {
    if (reduced) return;
    const now = performance.now();
    if (now - lastTrail < 34) return;
    lastTrail = now;
    const extraCount = flakes.filter(flake => flake.extra).length;
    if (extraCount > 60) return;
    const amount = width < 720 ? 1 : 2;
    for (let i = 0; i < amount; i += 1) {
      flakes.push(makeFlake(true, x + (rng() - 0.5) * 26, y + (rng() - 0.5) * 18));
    }
  }

  function pointerMove(event) {
    const point = event.touches && event.touches[0] ? event.touches[0] : event;
    if (typeof point.clientX !== 'number') return;
    pointer.x = point.clientX;
    pointer.y = point.clientY;
    pointer.active = true;
    spawnTrail(pointer.x, pointer.y);
    clearTimeout(pointerTimer);
    pointerTimer = setTimeout(() => { pointer.active = false; }, 1500);
  }

  function pointerLeave() {
    pointer.active = false;
  }

  window.addEventListener('pointermove', pointerMove, { passive: true });
  window.addEventListener('pointerdown', pointerMove, { passive: true });
  window.addEventListener('pointerleave', pointerLeave, { passive: true });
  window.addEventListener('blur', pointerLeave);

  resize();

  function tick(dt, time) {
    const delta = Math.min(dt, 0.05);
    const speed = reduced ? 0.32 : 1;
    ctx.clearRect(0, 0, width, height);

    for (let i = flakes.length - 1; i >= 0; i -= 1) {
      const flake = flakes[i];
      if (pointer.active && !reduced) {
        const dx = pointer.x - flake.x;
        const dy = pointer.y - flake.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 150 && dist > 1) {
          flake.vx += (dx / dist) * 14 * delta;
          flake.vy += (dy / dist) * 7 * delta;
        }
      }
      flake.x += (flake.vx + Math.sin(time * 0.65 + flake.phase) * flake.sway) * delta * speed;
      flake.y += flake.vy * delta * speed;
      flake.vx *= 0.995;
      flake.vx = clamp(flake.vx, -18, 18);
      flake.vy = clamp(flake.vy, 8, 50);
      if (flake.extra) flake.ttl -= delta;

      if (flake.y > height + 18 || flake.x < -40 || flake.x > width + 40) {
        if (flake.extra || flake.ttl <= 0) {
          flakes.splice(i, 1);
          continue;
        }
        flake.y = -12;
        flake.x = rng() * width;
      }
      if (!flake.extra && flakes.length < baseCount && !reduced) {
        flakes.push(makeFlake(false));
      }

      const alpha = flake.extra ? flake.alpha * clamp(flake.ttl, 0, 1) : flake.alpha;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.8})`;
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
      if (flake.r > 1.8) {
        ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.45})`;
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(flake.x - flake.r * 1.8, flake.y);
        ctx.lineTo(flake.x + flake.r * 1.8, flake.y);
        ctx.moveTo(flake.x, flake.y - flake.r * 1.8);
        ctx.lineTo(flake.x, flake.y + flake.r * 1.8);
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= delta;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.type === 'spark') {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 35 * delta;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.fillStyle = rgba(p.color, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba('#ffffff', alpha * 0.55);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(p.x - p.size * 2.4, p.y);
        ctx.lineTo(p.x + p.size * 2.4, p.y);
        ctx.stroke();
      }
    }
    ctx.restore();

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      if (p.type !== 'confetti') continue;
      p.life -= delta;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * delta;
      p.vx *= 0.992;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.rot += p.vr * delta;
      const alpha = clamp(p.life / p.maxLife, 0, 1) * 0.9;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = rgba(p.color, alpha);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }

  return { resize, setTheme, setReducedMotion, burst, confetti, tick };
}

/* --------------------------------------------------------------------------
   14. 圣诞树：三维场景
   -------------------------------------------------------------------------- */
function getOrnamentColor(spec, theme) {
  if (spec.kind === 'snowflake') return '#e8f7ff';
  if (spec.kind === 'candy') return '#d7495a';
  if (spec.kind === 'gingerbread') return '#8f5428';
  return theme.jewels[spec.colorIndex % theme.jewels.length];
}

function getOrnamentSpecs(count = CONFIG.ornamentCount) {
  const total = Math.max(4, Number(count) || 24);
  const specs = [];
  for (let i = 0; i < total; i += 1) {
    const h = total === 1 ? 0.5 : 0.135 + (i / (total - 1)) * 0.68;
    const theta = h * Math.PI * 2 * 5.3 + (i % 3) * 0.9 + 0.35;
    const r = 3.25 * Math.pow(1 - h, 0.9) * 0.94 + 0.1;
    const kind = KINDS[i % KINDS.length];
    const scale = 0.84 + (1 - h) * 0.2 + (i % 2 === 0 ? 0.03 : 0);
    specs.push({
      index: i,
      i,
      h,
      theta,
      r,
      kind,
      colorIndex: (i * 5 + 1) % 6,
      scale,
      phase: i * 1.73
    });
  }
  return specs;
}

function computeQuality() {
  const nav = navigator;
  const cores = Number(nav.hardwareConcurrency) || 4;
  const memory = Number(nav.deviceMemory) || 4;
  const connection = nav.connection || nav.mozConnection || null;
  const saveData = !!(connection && connection.saveData);
  const mobile = window.matchMedia('(max-width: 720px)').matches;
  const low = cores <= 4 || memory <= 4 || saveData;
  const tier = low ? 'low' : mobile ? 'medium' : 'high';
  return {
    tier,
    treeCount: tier === 'low' ? 5200 : tier === 'medium' ? 8800 : 13000,
    dprMax: tier === 'low' ? 1.25 : tier === 'medium' ? 1.75 : 2,
    antialias: tier !== 'low',
    snow: tier === 'low' ? 34 : tier === 'medium' ? 56 : 82,
    mobile
  };
}

function supportsWebGL() {
  if (!window.THREE) return false;
  try {
    const test = document.createElement('canvas');
    const gl = test.getContext('webgl') || test.getContext('experimental-webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch (error) {
    return false;
  }
}

function createChristmasScene(initialTheme, quality, callbacks = {}) {
  if (!window.THREE) throw new Error('three.js missing');
  const host = dom.treeCanvasHost;
  if (!host) throw new Error('tree host missing');

  const canvas = document.createElement('canvas');
  canvas.className = 'webgl-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !!quality.antialias,
    alpha: true,
    powerPreference: 'high-performance'
  });
  let width = Math.max(1, window.innerWidth);
  let height = Math.max(1, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.dprMax));
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  // 颜色均为 sRGB 手写值；使用线性输出可避免二次 gamma 把彩球洗成粉白色
  renderer.outputEncoding = THREE.LinearEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(initialTheme.sky[2], 0.024);
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 110);
  const world = new THREE.Group();
  scene.add(world);

  const stateRef = { reducedMotion: state.reducedMotion };
  const view = {
    yaw: 0.22,
    targetYaw: 0.22,
    pitch: 0.035,
    targetPitch: 0.035,
    zoom: 1,
    base: 17,
    dist: 17,
    targetDist: 17,
    targetY: 4.9,
    ready: false
  };
  let activeTheme = initialTheme;
  let hoveredIndex = -1;
  let autoRotate = !!CONFIG.autoRotate && !stateRef.reducedMotion;
  let running = true;
  let adapted = false;

  /* ---- 画布纹理（全部程序生成） ---- */
  function makeGlowTexture(size = 128) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.16, 'rgba(255,255,255,.88)');
    gradient.addColorStop(0.42, 'rgba(255,255,255,.32)');
    gradient.addColorStop(0.72, 'rgba(255,255,255,.08)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  // 中空的柔光环：点亮时套在挂饰外圈，避免把挂饰本体洗白。
  function makeHaloTexture(size = 128) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,.04)');
    gradient.addColorStop(0.3, 'rgba(255,255,255,.16)');
    gradient.addColorStop(0.55, 'rgba(255,255,255,.78)');
    gradient.addColorStop(0.78, 'rgba(255,255,255,.22)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function makeFlareTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.clearRect(0, 0, size, size);
    g.globalCompositeOperation = 'lighter';
    const glow = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    glow.addColorStop(0, 'rgba(255,255,255,.95)');
    glow.addColorStop(0.12, 'rgba(255,255,255,.55)');
    glow.addColorStop(0.35, 'rgba(255,255,255,.12)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, size, size);
    const ray = (x1, y1, x2, y2, alpha, lineWidth) => {
      const line = g.createLinearGradient(x1, y1, x2, y2);
      line.addColorStop(0, 'rgba(255,255,255,0)');
      line.addColorStop(0.45, `rgba(255,255,255,${alpha * 0.4})`);
      line.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      line.addColorStop(0.55, `rgba(255,255,255,${alpha * 0.4})`);
      line.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = line;
      g.lineWidth = lineWidth;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    };
    ray(0, size / 2, size, size / 2, 0.85, 2);
    ray(size / 2, 0, size / 2, size, 0.52, 1.2);
    ray(0, 0, size, size, 0.18, 0.8);
    ray(size, 0, 0, size, 0.18, 0.8);
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function makeStripeTexture() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#f7efe1';
    g.fillRect(0, 0, size, size);
    g.strokeStyle = '#cf3f50';
    g.lineWidth = 14;
    for (let x = -size; x < size * 2; x += 34) {
      g.beginPath();
      g.moveTo(x, size);
      g.lineTo(x + size, 0);
      g.stroke();
    }
    const texture = new THREE.CanvasTexture(c);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 2.5);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function makeSnowflakeTexture() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.clearRect(0, 0, size, size);
    g.translate(size / 2, size / 2);
    g.strokeStyle = '#ffffff';
    g.lineCap = 'round';
    for (let arm = 0; arm < 6; arm += 1) {
      g.save();
      g.rotate((Math.PI / 3) * arm);
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -50);
      g.stroke();
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(0, -28);
      g.lineTo(-15, -41);
      g.moveTo(0, -28);
      g.lineTo(15, -41);
      g.moveTo(0, -42);
      g.lineTo(-9, -51);
      g.moveTo(0, -42);
      g.lineTo(9, -51);
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fill();
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function makeGroundTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,.95)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,.55)');
    gradient.addColorStop(0.72, 'rgba(255,255,255,.16)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  const glowTexture = makeGlowTexture();
  const haloTexture = makeHaloTexture();
  const flareTexture = makeFlareTexture();
  const stripeTexture = makeStripeTexture();
  const flakeTexture = makeSnowflakeTexture();
  const groundTexture = makeGroundTexture();

  /* ---- 灯光 ---- */
  const hemi = new THREE.HemisphereLight(0xbfd4ee, 0x05080f, 0.62);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfff3d7, 0.94);
  keyLight.position.set(3, 9, 8);
  scene.add(keyLight);
  const rimA = new THREE.PointLight(initialTheme.uiSecondary, 0.74, 18, 2);
  rimA.position.set(-5.2, 3.2, 4.8);
  scene.add(rimA);
  const rimB = new THREE.PointLight(initialTheme.uiRose, 0.57, 18, 2);
  rimB.position.set(5.2, 2.6, 4.2);
  scene.add(rimB);
  const fillLight = new THREE.PointLight(0xffefd2, 0.3, 24, 2);
  fillLight.position.set(-1.5, 5.2, 7.5);
  scene.add(fillLight);
  const starLight = new THREE.PointLight(initialTheme.starEmissive, 0.28, 17, 2);
  starLight.position.set(0, 10.1, 0);
  scene.add(starLight);

  /* ---- 背景星尘 ---- */
  const bgRng = mulberry32(20251225);
  const bgCount = quality.tier === 'low' ? 450 : 850;
  const bgPositions = new Float32Array(bgCount * 3);
  const bgColors = new Float32Array(bgCount * 3);
  const bgColor = new THREE.Color();
  for (let i = 0; i < bgCount; i += 1) {
    const radius = 18 + bgRng() * 34;
    const theta = bgRng() * Math.PI * 2;
    const y = -4 + bgRng() * 25;
    bgPositions[i * 3] = Math.cos(theta) * radius;
    bgPositions[i * 3 + 1] = y;
    bgPositions[i * 3 + 2] = Math.sin(theta) * radius;
    const warm = bgRng();
    bgColor.set(warm > 0.86 ? '#ffdf9e' : warm > 0.72 ? '#bde7ff' : '#ffffff');
    bgColor.multiplyScalar(0.55 + bgRng() * 0.7);
    bgColors[i * 3] = bgColor.r;
    bgColors[i * 3 + 1] = bgColor.g;
    bgColors[i * 3 + 2] = bgColor.b;
  }
  const bgGeometry = new THREE.BufferGeometry();
  bgGeometry.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  bgGeometry.setAttribute('color', new THREE.BufferAttribute(bgColors, 3));
  const bgMaterial = new THREE.PointsMaterial({
    size: 0.14,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    fog: false
  });
  const bgStars = new THREE.Points(bgGeometry, bgMaterial);
  bgStars.frustumCulled = false;
  scene.add(bgStars);

  const brightPositions = new Float32Array(60 * 3);
  const brightColors = new Float32Array(60 * 3);
  for (let i = 0; i < 60; i += 1) {
    const radius = 16 + bgRng() * 25;
    const theta = bgRng() * Math.PI * 2;
    brightPositions[i * 3] = Math.cos(theta) * radius;
    brightPositions[i * 3 + 1] = 1 + bgRng() * 16;
    brightPositions[i * 3 + 2] = Math.sin(theta) * radius;
    bgColor.set(bgRng() > 0.5 ? '#ffdf9e' : '#d8f3ff');
    bgColors[i * 3] = bgColor.r;
    bgColors[i * 3 + 1] = bgColor.g;
    brightColors[i * 3] = bgColor.r;
    brightColors[i * 3 + 1] = bgColor.g;
    brightColors[i * 3 + 2] = bgColor.b;
  }
  const brightGeometry = new THREE.BufferGeometry();
  brightGeometry.setAttribute('position', new THREE.BufferAttribute(brightPositions, 3));
  brightGeometry.setAttribute('color', new THREE.BufferAttribute(brightColors, 3));
  const brightMaterial = new THREE.PointsMaterial({
    size: 0.34,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    fog: false
  });
  const brightStars = new THREE.Points(brightGeometry, brightMaterial);
  brightStars.frustumCulled = false;
  scene.add(brightStars);

  /* ---- 地面、雪地、光圈 ---- */
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x070b12, roughness: 0.7, metalness: 0.28 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.035;
  world.add(ground);

  const snowGroundMaterial = new THREE.MeshBasicMaterial({
    map: groundTexture,
    color: 0xcfdfef,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });
  const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), snowGroundMaterial);
  snowGround.rotation.x = -Math.PI / 2;
  snowGround.position.y = 0.005;
  world.add(snowGround);

  const groundGlowMaterial = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: initialTheme.groundGlow,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const groundGlow = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), groundGlowMaterial);
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.014;
  world.add(groundGlow);

  const groundRingMaterials = [];
  [2.55, 2.95, 3.38].forEach((radius, index) => {
    const material = new THREE.MeshBasicMaterial({
      color: index === 1 ? initialTheme.uiSecondary : initialTheme.starRing,
      transparent: true,
      opacity: index === 1 ? 0.18 : 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    groundRingMaterials.push(material);
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius, radius + 0.012, 72), material);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02 + index * 0.004;
    world.add(ring);
  });

  const snowLumpMaterial = new THREE.MeshStandardMaterial({ color: 0xd9e7f3, roughness: 0.82, metalness: 0.02 });
  const lumpRng = mulberry32(4411);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.4;
    const radius = 2.25 + lumpRng() * 1.4;
    const lump = new THREE.Mesh(new THREE.SphereGeometry(0.22 + lumpRng() * 0.32, 12, 8), snowLumpMaterial);
    lump.scale.set(1, 0.34 + lumpRng() * 0.18, 0.8 + lumpRng() * 0.35);
    lump.position.set(Math.cos(angle) * radius, 0.02, Math.sin(angle) * radius);
    world.add(lump);
  }

  /* ---- 树干 ---- */
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.13, 6.5, 8, 1),
    new THREE.MeshStandardMaterial({ color: 0x140b07, roughness: 0.95, metalness: 0.02 })
  );
  trunk.position.y = 3.25;
  world.add(trunk);

  /* ---- 树冠粒子点云 ---- */
  const treeCount = quality.treeCount;
  const treeRng = mulberry32(122501);
  const treePositions = new Float32Array(treeCount * 3);
  const treeColors = new Float32Array(treeCount * 3);
  const treeSizes = new Float32Array(treeCount);
  const treePhases = new Float32Array(treeCount);
  const treeAlphas = new Float32Array(treeCount);
  const treeRoles = new Uint8Array(treeCount);
  const treeFactors = new Float32Array(treeCount);
  for (let i = 0; i < treeCount; i += 1) {
    const h = 1 - Math.pow(treeRng(), 0.78);
    const theta = treeRng() * Math.PI * 2;
    const radius = 3.25 * Math.pow(1 - h, 0.92);
    const fill = 0.6 + 0.4 * Math.sqrt(treeRng());
    const jitter = (treeRng() - 0.5) * 0.11;
    treePositions[i * 3] = Math.cos(theta) * radius * fill;
    treePositions[i * 3 + 1] = h * 9.4 + jitter;
    treePositions[i * 3 + 2] = Math.sin(theta) * radius * fill;
    treePhases[i] = treeRng() * Math.PI * 2;
    treeAlphas[i] = 0.34 + treeRng() * 0.4;
    const roll = treeRng();
    let role = 0;
    if (roll > 0.58) role = 1;
    if (roll > 0.81) role = 2;
    if (roll > 0.945) role = 3;
    if (roll > 0.978) role = 4;
    if (roll > 0.994) role = 5;
    treeRoles[i] = role;
    treeFactors[i] = 0.78 + treeRng() * 0.44;
    treeSizes[i] = (role >= 3 ? 0.68 : 0.46) + treeRng() * 0.5;
    if (role >= 3) treeSizes[i] *= 1.18;
  }
  const treeGeometry = new THREE.BufferGeometry();
  treeGeometry.setAttribute('position', new THREE.BufferAttribute(treePositions, 3));
  treeGeometry.setAttribute('aColor', new THREE.BufferAttribute(treeColors, 3));
  treeGeometry.setAttribute('aSize', new THREE.BufferAttribute(treeSizes, 1));
  treeGeometry.setAttribute('aPhase', new THREE.BufferAttribute(treePhases, 1));
  treeGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(treeAlphas, 1));
  const treeMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      attribute float aAlpha;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec3 transformed = position;
        transformed.x += sin(uTime * 0.35 + aPhase) * 0.006;
        transformed.z += cos(uTime * 0.3 + aPhase) * 0.006;
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        gl_PointSize = aSize * uPixelRatio * (70.0 / max(2.0, -mvPosition.z));
        gl_PointSize = clamp(gl_PointSize, 1.0, 22.0);
        gl_Position = projectionMatrix * mvPosition;
        float twinkle = 0.76 + 0.24 * sin(uTime * 1.3 + aPhase * 3.1);
        vAlpha = aAlpha * twinkle;
        vColor = aColor;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float soft = 1.0 - smoothstep(0.04, 0.5, dist);
        gl_FragColor = vec4(vColor, soft * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  const treePoints = new THREE.Points(treeGeometry, treeMaterial);
  treePoints.frustumCulled = false;
  world.add(treePoints);

  function paintTree(theme) {
    const color = new THREE.Color();
    const accent = new THREE.Color();
    const array = treeGeometry.attributes.aColor.array;
    for (let i = 0; i < treeCount; i += 1) {
      const role = treeRoles[i] % theme.foliage.length;
      color.set(theme.foliage[role]);
      if (role === 0) {
        accent.set(theme.foliage[1]);
        color.lerp(accent, 0.3);
      } else if (role === 1) {
        accent.set(theme.foliage[2]);
        color.lerp(accent, 0.14);
      }
      color.multiplyScalar(treeFactors[i] * 1.12 + 0.05);
      array[i * 3] = Math.min(1, color.r);
      array[i * 3 + 1] = Math.min(1, color.g);
      array[i * 3 + 2] = Math.min(1, color.b);
    }
    treeGeometry.attributes.aColor.needsUpdate = true;
  }

  /* ---- 彩带 ---- */
  const garlandMaterials = [];
  const garlandCurves = [];
  for (let strand = 0; strand < 3; strand += 1) {
    const points = [];
    const phase = (Math.PI * 2 * strand) / 3 + 0.28;
    for (let i = 0; i <= 200; i += 1) {
      const h = 0.02 + (i / 200) * 0.94;
      const radius = 3.25 * Math.pow(1 - h, 0.9) * 1.025 + 0.015;
      const theta = h * Math.PI * 2 * 5.4 + phase;
      points.push(new THREE.Vector3(Math.cos(theta) * radius, h * 9.4, Math.sin(theta) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    garlandCurves.push(curve);
    const material = new THREE.MeshBasicMaterial({
      color: initialTheme.ribbons[strand % 3],
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    garlandMaterials.push(material);
    const geometry = new THREE.TubeGeometry(curve, 220, 0.011, 4, false);
    world.add(new THREE.Mesh(geometry, material));
  }

  /* ---- 彩灯串 ---- */
  const fairyPositions = [];
  const fairyRoles = [];
  for (let strand = 0; strand < 3; strand += 1) {
    for (let i = 0; i < 108; i += 1) {
      const h = 0.035 + (i / 107) * 0.92;
      const radius = 3.25 * Math.pow(1 - h, 0.9) * 1.018 + 0.03;
      const theta = h * Math.PI * 2 * 5.4 + (Math.PI * 2 * strand) / 3 + 0.28;
      fairyPositions.push(
        Math.cos(theta) * radius,
        h * 9.4 + 0.01,
        Math.sin(theta) * radius
      );
      fairyRoles.push((i + strand * 4) % 9);
    }
  }
  const fairyGeometry = new THREE.BufferGeometry();
  const fairyColorArray = new Float32Array((fairyPositions.length / 3) * 3);
  fairyGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(fairyPositions), 3));
  fairyGeometry.setAttribute('color', new THREE.BufferAttribute(fairyColorArray, 3));
  const fairyMaterial = new THREE.PointsMaterial({
    size: 0.14,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    fog: false
  });
  const fairyLights = new THREE.Points(fairyGeometry, fairyMaterial);
  fairyLights.frustumCulled = false;
  world.add(fairyLights);

  function paintFairies(theme) {
    const array = fairyGeometry.attributes.color.array;
    for (let i = 0; i < fairyRoles.length; i += 1) {
      const role = fairyRoles[i];
      const hex = role < 3 ? theme.ribbons[role] : theme.jewels[(role - 3) % theme.jewels.length];
      const color = new THREE.Color(hex);
      array[i * 3] = color.r;
      array[i * 3 + 1] = color.g;
      array[i * 3 + 2] = color.b;
    }
    fairyGeometry.attributes.color.needsUpdate = true;
  }

  /* ---- 树冠上的细碎亮片 ---- */
  const glitterCount = quality.tier === 'low' ? 280 : 620;
  const glitterRng = mulberry32(8821);
  const glitterPositions = new Float32Array(glitterCount * 3);
  const glitterColors = new Float32Array(glitterCount * 3);
  const glitterRoles = new Uint8Array(glitterCount);
  for (let i = 0; i < glitterCount; i += 1) {
    const h = Math.pow(glitterRng(), 0.8) * 0.94;
    const theta = glitterRng() * Math.PI * 2;
    const radius = 3.25 * Math.pow(1 - h, 0.9) * (0.9 + glitterRng() * 0.12);
    glitterPositions[i * 3] = Math.cos(theta) * radius;
    glitterPositions[i * 3 + 1] = h * 9.4;
    glitterPositions[i * 3 + 2] = Math.sin(theta) * radius;
    glitterRoles[i] = Math.floor(glitterRng() * 6);
  }
  const glitterGeometry = new THREE.BufferGeometry();
  glitterGeometry.setAttribute('position', new THREE.BufferAttribute(glitterPositions, 3));
  glitterGeometry.setAttribute('color', new THREE.BufferAttribute(glitterColors, 3));
  const glitterMaterial = new THREE.PointsMaterial({
    size: 0.085,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    fog: false
  });
  const glitterPoints = new THREE.Points(glitterGeometry, glitterMaterial);
  glitterPoints.frustumCulled = false;
  world.add(glitterPoints);

  function paintGlitter(theme) {
    const array = glitterGeometry.attributes.color.array;
    for (let i = 0; i < glitterCount; i += 1) {
      const hex = i % 5 === 0 ? theme.starCore : theme.jewels[glitterRoles[i] % theme.jewels.length];
      const color = new THREE.Color(hex);
      array[i * 3] = color.r;
      array[i * 3 + 1] = color.g;
      array[i * 3 + 2] = color.b;
    }
    glitterGeometry.attributes.color.needsUpdate = true;
  }

  /* ---- 挂饰 ---- */
  const specs = getOrnamentSpecs(CONFIG.ornamentCount);
  const ornamentGroup = new THREE.Group();
  world.add(ornamentGroup);

  const capMaterial = new THREE.MeshStandardMaterial({ color: 0xe7c27a, metalness: 0.85, roughness: 0.2 });
  const baubleGeometry = new THREE.SphereGeometry(0.17, 18, 14);
  const starGeometry = (() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? 0.29 : 0.105;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      curveSegments: 2
    });
    geometry.center();
    return geometry;
  })();
  const gingerbreadGeometry = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.18, 0.4);
    shape.bezierCurveTo(-0.34, 0.4, -0.42, 0.3, -0.4, 0.16);
    shape.lineTo(-0.5, 0.02);
    shape.lineTo(-0.34, -0.08);
    shape.lineTo(-0.22, 0.02);
    shape.lineTo(-0.2, -0.3);
    shape.lineTo(-0.33, -0.52);
    shape.lineTo(-0.14, -0.52);
    shape.lineTo(0, -0.34);
    shape.lineTo(0.14, -0.52);
    shape.lineTo(0.33, -0.52);
    shape.lineTo(0.2, -0.3);
    shape.lineTo(0.22, 0.02);
    shape.lineTo(0.34, -0.08);
    shape.lineTo(0.5, 0.02);
    shape.lineTo(0.4, 0.16);
    shape.bezierCurveTo(0.42, 0.3, 0.34, 0.4, 0.18, 0.4);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      curveSegments: 3
    });
    geometry.center();
    return geometry;
  })();
  const candyGeometry = (() => {
    const points = [
      new THREE.Vector3(0, -0.34, 0),
      new THREE.Vector3(0, -0.06, 0),
      new THREE.Vector3(0, 0.15, 0),
      new THREE.Vector3(0.035, 0.28, 0),
      new THREE.Vector3(0.13, 0.33, 0),
      new THREE.Vector3(0.22, 0.27, 0),
      new THREE.Vector3(0.24, 0.18, 0)
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, 36, 0.052, 8, false);
  })();
  const capGeometry = new THREE.CylinderGeometry(0.03, 0.038, 0.045, 8);
  const loopGeometry = new THREE.TorusGeometry(0.024, 0.006, 5, 12);

  const ART_SCALE = { bauble: 1.9, star: 1.48, snowflake: 1.36, candy: 1.5, gingerbread: 0.6 };
  const ornaments = specs.map((spec, index) => {
    const branch = new THREE.Vector3(
      Math.cos(spec.theta) * spec.r,
      spec.h * 9.4,
      Math.sin(spec.theta) * spec.r
    );
    const group = new THREE.Group();
    group.position.copy(branch);
    group.rotation.y = Math.atan2(branch.x, branch.z);
    ornamentGroup.add(group);

    const body = new THREE.Group();
    body.position.y = -0.48;
    const baseScale = spec.scale * (ART_SCALE[spec.kind] || 1);
    body.scale.setScalar(baseScale);
    group.add(body);

    let primary = null;
    const materials = [];
    if (spec.kind === 'bauble') {
      primary = new THREE.MeshStandardMaterial({
        color: initialTheme.jewels[spec.colorIndex % initialTheme.jewels.length],
        metalness: 0.24,
        roughness: 0.3,
        emissive: new THREE.Color(initialTheme.jewels[spec.colorIndex % initialTheme.jewels.length]),
        emissiveIntensity: 0
      });
      materials.push(primary);
      body.add(new THREE.Mesh(baubleGeometry, primary));
      const cap = new THREE.Mesh(capGeometry, capMaterial);
      cap.position.y = 0.185;
      body.add(cap);
      const loop = new THREE.Mesh(loopGeometry, capMaterial);
      loop.position.y = 0.22;
      loop.rotation.x = Math.PI / 2;
      body.add(loop);
    } else if (spec.kind === 'star') {
      const color = initialTheme.jewels[spec.colorIndex % initialTheme.jewels.length];
      primary = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.38,
        roughness: 0.28,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0
      });
      materials.push(primary);
      const mesh = new THREE.Mesh(starGeometry, primary);
      body.add(mesh);
    } else if (spec.kind === 'snowflake') {
      const color = '#e8f7ff';
      primary = new THREE.SpriteMaterial({
        map: flakeTexture,
        color,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      });
      materials.push(primary);
      const sprite = new THREE.Sprite(primary);
      sprite.scale.set(0.64, 0.64, 1);
      body.add(sprite);
    } else if (spec.kind === 'candy') {
      primary = new THREE.MeshStandardMaterial({
        map: stripeTexture,
        color: 0xffffff,
        roughness: 0.32,
        metalness: 0.12,
        emissive: new THREE.Color('#d7495a'),
        emissiveIntensity: 0
      });
      materials.push(primary);
      body.add(new THREE.Mesh(candyGeometry, primary));
    } else if (spec.kind === 'gingerbread') {
      primary = new THREE.MeshStandardMaterial({
        color: 0x8f5428,
        roughness: 0.66,
        metalness: 0.02,
        emissive: new THREE.Color('#6b3c19'),
        emissiveIntensity: 0
      });
      materials.push(primary);
      const cookie = new THREE.Group();
      cookie.add(new THREE.Mesh(gingerbreadGeometry, primary));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), primary);
      head.position.y = 0.63;
      cookie.add(head);
      const icing = new THREE.MeshStandardMaterial({ color: 0xf6e3cb, roughness: 0.5 });
      const eyeGeometry = new THREE.SphereGeometry(0.032, 8, 8);
      const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x332015 });
      [-0.07, 0.07].forEach(x => {
        const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        eye.position.set(x, 0.67, 0.17);
        cookie.add(eye);
        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), icing);
        cheek.position.set(x * 2.1, 0.52, 0.17);
        cookie.add(cheek);
      });
      [0.16, 0.02, -0.12].forEach(y => {
        const button = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), icing);
        button.position.set(0, y, 0.11);
        cookie.add(button);
      });
      body.add(cookie);
    }

    const haloMaterial = new THREE.SpriteMaterial({
      map: haloTexture,
      color: getOrnamentColor(spec, initialTheme),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    });
    const halo = new THREE.Sprite(haloMaterial);
    halo.position.set(0, -0.48, 0.12);
    halo.renderOrder = 4;
    const haloBase = (spec.kind === 'gingerbread' ? 1.0 : 1.22) * spec.scale;
    halo.scale.set(haloBase, haloBase, 1);
    group.add(halo);

    return {
      index,
      spec,
      group,
      body,
      primary,
      materials,
      halo,
      haloBase,
      colorHex: getOrnamentColor(spec, initialTheme),
      lit: false,
      glow: 0.035,
      baseScale,
      visualScale: baseScale,
      phase: index * 1.73,
      pickRadius: 0.4
    };
  });

  ornaments.forEach(ornament => {
    if (ornament.primary && ornament.primary.isMeshStandardMaterial) {
      ornament.primary.emissiveIntensity = 0.12;
    }
    ornament.halo.material.opacity = 0.035;
  });

  const stringPositions = [];
  ornaments.forEach(ornament => {
    const branch = ornament.group.position;
    stringPositions.push(branch.x, branch.y, branch.z, branch.x, branch.y - 0.23, branch.z);
  });
  const stringGeometry = new THREE.BufferGeometry();
  stringGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(stringPositions), 3));
  const stringMaterial = new THREE.LineBasicMaterial({
    color: 0xe7c27a,
    transparent: true,
    opacity: 0.26
  });
  world.add(new THREE.LineSegments(stringGeometry, stringMaterial));

  /* ---- 礼物 ---- */
  const gifts = [];
  const giftGroup = new THREE.Group();
  world.add(giftGroup);

  function addGift(x, z, size, bodyIndex, ribbonIndex, rotationY) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: initialTheme.jewels[bodyIndex % initialTheme.jewels.length],
      roughness: 0.34,
      metalness: 0.35
    });
    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: initialTheme.ribbons[ribbonIndex % initialTheme.ribbons.length],
      roughness: 0.28,
      metalness: 0.58
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.82, size * 0.92), bodyMaterial);
    box.position.y = size * 0.41;
    group.add(box);
    const ribbonVertical = new THREE.Mesh(new THREE.BoxGeometry(size * 1.015, size * 0.84, size * 0.13), ribbonMaterial);
    ribbonVertical.position.y = size * 0.41;
    group.add(ribbonVertical);
    const ribbonHorizontal = new THREE.Mesh(new THREE.BoxGeometry(size * 0.13, size * 0.84, size * 0.935), ribbonMaterial);
    ribbonHorizontal.position.y = size * 0.41;
    group.add(ribbonHorizontal);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.09, 10, 8), ribbonMaterial);
    knot.position.y = size * 0.9;
    group.add(knot);
    const bowGeometry = new THREE.TorusGeometry(size * 0.14, size * 0.027, 6, 18, Math.PI * 1.55);
    const bowA = new THREE.Mesh(bowGeometry, ribbonMaterial);
    bowA.position.set(-size * 0.12, size * 0.9, 0);
    bowA.rotation.z = 0.45;
    group.add(bowA);
    const bowB = new THREE.Mesh(bowGeometry, ribbonMaterial);
    bowB.position.set(size * 0.12, size * 0.9, 0);
    bowB.rotation.z = -0.45;
    bowB.scale.x = -1;
    group.add(bowB);
    giftGroup.add(group);
    gifts.push({ bodyMaterial, ribbonMaterial, bodyIndex, ribbonIndex });
  }

  addGift(-2.15, 1.3, 0.68, 0, 0, -0.32);
  addGift(2.08, 1.02, 0.54, 4, 0, 0.38);
  addGift(1.25, 2.12, 0.4, 2, 1, 0.18);
  addGift(-1.08, 2.24, 0.34, 1, 2, -0.55);
  addGift(2.72, 1.72, 0.3, 3, 1, -0.2);

  /* ---- 雪人 ---- */
  const snowman = new THREE.Group();
  snowman.position.set(-2.85, 0, 0.82);
  snowman.rotation.y = 0.18;
  const snowMaterial = new THREE.MeshStandardMaterial({ color: 0xe9f2fa, roughness: 0.78, metalness: 0.02 });
  const snowmanScarf = new THREE.MeshStandardMaterial({ color: initialTheme.jewels[0], roughness: 0.55, metalness: 0.1 });
  const coalMaterial = new THREE.MeshBasicMaterial({ color: 0x17202a });
  const noseMaterial = new THREE.MeshStandardMaterial({ color: 0xf09a52, roughness: 0.55 });
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), snowMaterial);
  bottom.position.y = 0.35;
  snowman.add(bottom);
  const middle = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 12), snowMaterial);
  middle.position.y = 0.88;
  snowman.add(middle);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), snowMaterial);
  head.position.y = 1.32;
  snowman.add(head);
  const eyeGeometry = new THREE.SphereGeometry(0.027, 8, 8);
  [-0.07, 0.07].forEach(x => {
    const eye = new THREE.Mesh(eyeGeometry, coalMaterial);
    eye.position.set(x, 1.37, 0.19);
    snowman.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 8), noseMaterial);
  nose.position.set(0, 1.32, 0.28);
  nose.rotation.x = Math.PI / 2;
  snowman.add(nose);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 6, 20), snowmanScarf);
  scarf.position.y = 1.14;
  scarf.rotation.x = Math.PI / 2;
  snowman.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.035), snowmanScarf);
  scarfTail.position.set(0.16, 1.02, 0.02);
  scarfTail.rotation.z = 0.14;
  snowman.add(scarfTail);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.035, 20), coalMaterial);
  hatBrim.position.y = 1.48;
  snowman.add(hatBrim);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 16), coalMaterial);
  hat.position.y = 1.6;
  snowman.add(hat);
  const armGeometry = new THREE.CylinderGeometry(0.012, 0.02, 0.48, 5);
  const armMaterial = new THREE.MeshStandardMaterial({ color: 0x5b412b, roughness: 0.9 });
  [-1, 1].forEach(direction => {
    const arm = new THREE.Mesh(armGeometry, armMaterial);
    arm.position.set(direction * 0.45, 0.96, 0);
    arm.rotation.z = direction * 1.05;
    snowman.add(arm);
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.18, 4), armMaterial);
    twig.position.set(direction * 0.63, 1.16, 0);
    twig.rotation.z = direction * 0.5;
    snowman.add(twig);
  });
  const buttonGeometry = new THREE.SphereGeometry(0.024, 7, 7);
  [0.92, 0.78, 0.64].forEach(y => {
    const button = new THREE.Mesh(buttonGeometry, coalMaterial);
    button.position.set(0, y, 0.255);
    snowman.add(button);
  });
  world.add(snowman);

  /* ---- 树顶星 ---- */
  const starGroup = new THREE.Group();
  const starBaseY = 9.72;
  starGroup.position.set(0, starBaseY, 0);
  world.add(starGroup);

  const starCoreMaterial = new THREE.MeshStandardMaterial({
    color: initialTheme.starCore,
    emissive: new THREE.Color(initialTheme.starEmissive),
    emissiveIntensity: 0.26,
    metalness: 0.48,
    roughness: 0.2,
    flatShading: true
  });
  const starCrystalMaterial = new THREE.MeshStandardMaterial({
    color: initialTheme.starCore,
    emissive: new THREE.Color(initialTheme.starEmissive),
    emissiveIntensity: 0.34,
    metalness: 0.2,
    roughness: 0.08,
    transparent: true,
    opacity: 0.56,
    flatShading: true,
    side: THREE.DoubleSide
  });
  const starShapeGeometry = (() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? 0.55 : 0.2;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      curveSegments: 2
    });
    geometry.center();
    return geometry;
  })();
  const starMesh = new THREE.Mesh(starShapeGeometry, starCoreMaterial);
  starGroup.add(starMesh);

  const crystalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.29, 0), starCrystalMaterial);
  crystalMesh.scale.set(0.62, 2.15, 0.62);
  crystalMesh.position.z = 0.06;
  starGroup.add(crystalMesh);

  const ringMaterials = [];
  const starRings = [];
  const ringSpecs = CONFIG.starStyle === 'astrolabe'
    ? [{ r: 0.9, x: Math.PI / 2, z: 0 }, { r: 1.08, x: Math.PI / 2 - 0.34, z: 0.4 }, { r: 1.24, x: Math.PI / 2 + 0.22, z: -0.2 }]
    : CONFIG.starStyle === 'aurora'
      ? [{ r: 0.82, x: Math.PI / 2 + 0.28, z: 0.2 }, { r: 1.02, x: Math.PI / 2 - 0.3, z: -0.3 }]
      : [{ r: 0.78, x: Math.PI / 2 + 0.16, z: 0.06 }, { r: 0.98, x: Math.PI / 2 - 0.22, z: -0.18 }];
  ringSpecs.forEach((ringSpec, index) => {
    const material = new THREE.MeshBasicMaterial({
      color: initialTheme.starRing,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    ringMaterials.push(material);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringSpec.r, 0.008, 4, 72), material);
    ring.rotation.x = ringSpec.x;
    ring.rotation.z = ringSpec.z;
    ring.userData.index = index;
    starRings.push(ring);
    starGroup.add(ring);
  });

  if (CONFIG.starStyle === 'astrolabe') {
    starMesh.scale.setScalar(0.74);
    crystalMesh.scale.set(0.9, 2.2, 0.9);
  } else if (CONFIG.starStyle === 'aurora') {
    starMesh.scale.setScalar(0.92);
    crystalMesh.scale.set(0.48, 1.6, 0.48);
  }

  const flareMaterials = [];
  const flareSprites = [];
  [
    { scale: [3.8, 3.8], opacity: 0.34, rotation: 0 },
    { scale: [2.3, 3.1], opacity: 0.26, rotation: 0.3 }
  ].forEach((config, index) => {
    const material = new THREE.SpriteMaterial({
      map: flareTexture,
      color: initialTheme.starCore,
      transparent: true,
      opacity: config.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      rotation: config.rotation
    });
    flareMaterials.push(material);
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(config.scale[0], config.scale[1], 1);
    starGroup.add(sprite);
    flareSprites.push(sprite);
  });

  const starGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: initialTheme.starCore,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false
  });
  const starGlow = new THREE.Sprite(starGlowMaterial);
  starGlow.scale.set(2.25, 2.25, 1);
  starGroup.add(starGlow);

  const star = {
    group: starGroup,
    mesh: starMesh,
    crystal: crystalMesh,
    coreMaterial: starCoreMaterial,
    crystalMaterial: starCrystalMaterial,
    rings: starRings,
    ringMaterials,
    flareMaterials,
    flares: flareSprites,
    glow: starGlow,
    baseY: starBaseY,
    lit: false,
    pulse: 0
  };

  /* ---- 主题应用 ---- */
  function setTheme(theme) {
    activeTheme = theme;
    scene.fog.color.set(theme.sky[2]);
    paintTree(theme);
    paintFairies(theme);
    paintGlitter(theme);
    garlandMaterials.forEach((material, index) => {
      material.color.set(theme.ribbons[index % theme.ribbons.length]);
    });

    ornaments.forEach(ornament => {
      const colorHex = getOrnamentColor(ornament.spec, theme);
      ornament.colorHex = colorHex;
      if (ornament.primary) {
        ornament.primary.color.set(colorHex);
        if (ornament.primary.isMeshStandardMaterial) {
          const emissiveHex = ornament.spec.kind === 'gingerbread'
            ? '#6b3c19'
            : ornament.spec.kind === 'candy' ? '#d7495a' : colorHex;
          ornament.primary.emissive.set(emissiveHex);
        }
        if (ornament.primary.isSpriteMaterial && ornament.lit) {
          ornament.primary.color.set('#ffffff');
        }
      }
      ornament.halo.material.color.set(colorHex);
    });

    star.coreMaterial.color.set(theme.starCore);
    star.coreMaterial.emissive.set(theme.starEmissive);
    star.crystalMaterial.color.set(theme.starCore);
    star.crystalMaterial.emissive.set(theme.starEmissive);
    ringMaterials.forEach(material => material.color.set(theme.starRing));
    flareMaterials.forEach(material => material.color.set(theme.starCore));
    starGlowMaterial.color.set(theme.starCore);
    starLight.color.set(theme.starEmissive);
    rimA.color.set(theme.uiSecondary);
    rimB.color.set(theme.uiRose);
    keyLight.color.set(theme.starRing);

    gifts.forEach(gift => {
      gift.bodyMaterial.color.set(theme.jewels[gift.bodyIndex % theme.jewels.length]);
      gift.ribbonMaterial.color.set(theme.ribbons[gift.ribbonIndex % theme.ribbons.length]);
    });
    snowmanScarf.color.set(theme.jewels[0]);
    groundRingMaterials.forEach((material, index) => {
      material.color.set(index === 1 ? theme.uiSecondary : theme.starRing);
    });
    groundGlowMaterial.color.set(theme.groundGlow);
    snowGroundMaterial.color.set(theme.jewels[5]);
  }

  setTheme(initialTheme);

  /* ---- 相机与取景 ---- */
  function fitCamera(initial) {
    const aspect = width / height;
    const portrait = aspect < 0.82;
    const fov = 38;
    const tan = Math.tan((fov * Math.PI) / 360);
    const fitHeight = 10.55;
    const fitWidth = 7.2;
    const distanceByHeight = fitHeight / (2 * tan) / (portrait ? 0.6 : 0.9);
    const distanceByWidth = fitWidth / (2 * tan * aspect) / (portrait ? 1.0 : 1.14);
    view.base = Math.max(distanceByHeight, distanceByWidth);
    view.targetY = portrait ? 5.18 : 4.9;
    view.targetDist = view.base * view.zoom;
    if (initial || !view.ready) {
      view.dist = view.targetDist;
      view.ready = true;
    }
  }

  fitCamera(true);

  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, quality.dprMax);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    treeMaterial.uniforms.uPixelRatio.value = dpr;
    fitCamera(false);
  }

  /* ---- 指针交互 ---- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const projected = new THREE.Vector3();
  const hitPoint = new THREE.Vector3();
  const pointers = new Map();
  let dragState = null;
  let pinchState = null;

  function stageNdc(clientX, clientY) {
    ndc.x = (clientX / Math.max(1, width)) * 2 - 1;
    ndc.y = -(clientY / Math.max(1, height)) * 2 + 1;
    return ndc;
  }

  function pickAt(clientX, clientY) {
    raycaster.setFromCamera(stageNdc(clientX, clientY), camera);
    let best = null;
    ornaments.forEach(ornament => {
      ornament.body.getWorldPosition(hitPoint);
      const distanceSq = raycaster.ray.distanceSqToPoint(hitPoint);
      if (distanceSq > ornament.pickRadius * ornament.pickRadius) return;
      const cameraDistance = camera.position.distanceTo(hitPoint);
      if (!best || cameraDistance < best.cameraDistance) {
        best = { type: 'ornament', index: ornament.index, cameraDistance };
      }
    });
    star.group.getWorldPosition(hitPoint);
    const starDistanceSq = raycaster.ray.distanceSqToPoint(hitPoint);
    if (starDistanceSq < 0.78 * 0.78) {
      const cameraDistance = camera.position.distanceTo(hitPoint);
      if (!best || cameraDistance < best.cameraDistance) {
        best = { type: 'star', cameraDistance };
      }
    }
    return best;
  }

  function projectPoint(point) {
    projected.copy(point).project(camera);
    if (projected.z < -1 || projected.z > 1) return null;
    return {
      x: (projected.x * 0.5 + 0.5) * width,
      y: (-projected.y * 0.5 + 0.5) * height
    };
  }

  function screenForOrnament(index) {
    const ornament = ornaments[index];
    if (!ornament) return null;
    world.updateMatrixWorld(true);
    ornament.body.getWorldPosition(hitPoint);
    return projectPoint(hitPoint);
  }

  function screenForStar() {
    world.updateMatrixWorld(true);
    star.group.getWorldPosition(hitPoint);
    return projectPoint(hitPoint);
  }

  function applyHover(hit) {
    const next = hit && hit.type === 'ornament' ? hit.index : -1;
    if (next !== hoveredIndex) {
      hoveredIndex = next;
      if (hit) dom.stage.classList.add('is-hovering-ornament');
      else dom.stage.classList.remove('is-hovering-ornament');
      if (callbacks.onHover) callbacks.onHover(hit);
    }
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    try { dom.stage.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      dragState = {
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        startTime: performance.now(),
        moved: false
      };
      pinchState = null;
    } else if (pointers.size === 2) {
      const points = Array.from(pointers.values());
      pinchState = {
        startGap: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1,
        startZoom: view.zoom
      };
      if (dragState) dragState.moved = true;
    }
  }

  function onPointerMove(event) {
    if (pointers.has(event.pointerId)) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (pointers.size === 2 && pinchState) {
      const points = Array.from(pointers.values());
      const gap = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1;
      view.zoom = clamp(pinchState.startZoom * (pinchState.startGap / gap), 0.84, 1.3);
      view.targetDist = view.base * view.zoom;
      if (dragState) dragState.moved = true;
      return;
    }
    if (pointers.size === 1 && dragState) {
      const dx = event.clientX - dragState.lastX;
      const dy = event.clientY - dragState.lastY;
      if (Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) > 4) {
        dragState.moved = true;
        dom.stage.classList.add('is-dragging');
      }
      view.targetYaw -= dx * 0.006;
      view.targetPitch = clamp(view.targetPitch + dy * 0.0022, -0.02, 0.16);
      dragState.lastX = event.clientX;
      dragState.lastY = event.clientY;
      return;
    }
    if (event.pointerType === 'mouse') {
      const hit = pickAt(event.clientX, event.clientY);
      applyHover(hit);
    }
  }

  function onPointerUp(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    try { dom.stage.releasePointerCapture(event.pointerId); } catch (error) { /* ignore */ }

    if (pointers.size === 0) {
      const wasTap = dragState && !dragState.moved && performance.now() - dragState.startTime < 700;
      dom.stage.classList.remove('is-dragging');
      dragState = null;
      pinchState = null;
      if (wasTap) {
        const hit = pickAt(event.clientX, event.clientY);
        if (hit && hit.type === 'ornament') {
          if (callbacks.onOrnament) callbacks.onOrnament(hit.index, { x: event.clientX, y: event.clientY });
        } else if (hit && hit.type === 'star') {
          if (callbacks.onStar) callbacks.onStar();
        } else if (event.pointerType === 'mouse') {
          applyHover(null);
        }
      }
    } else if (pointers.size === 1) {
      const remaining = Array.from(pointers.values())[0];
      dragState = {
        startX: remaining.x,
        startY: remaining.y,
        lastX: remaining.x,
        lastY: remaining.y,
        startTime: performance.now(),
        moved: true
      };
      pinchState = null;
    }
  }

  function onPointerCancel(event) {
    pointers.delete(event.pointerId);
    if (pointers.size === 0) {
      dragState = null;
      pinchState = null;
      dom.stage.classList.remove('is-dragging');
    }
  }

  function onWheel(event) {
    event.preventDefault();
    const factor = Math.exp(event.deltaY * 0.0011);
    view.zoom = clamp(view.zoom * factor, 0.84, 1.3);
    view.targetDist = view.base * view.zoom;
  }

  function onDoubleClick() {
    view.targetYaw = 0.22;
    view.targetPitch = 0.035;
    view.zoom = 1;
    view.targetDist = view.base;
  }

  function onPointerLeave() {
    if (!pointers.size) applyHover(null);
  }

  function onContextLost(event) {
    event.preventDefault();
    running = false;
    if (callbacks.onContextLost) callbacks.onContextLost();
  }

  dom.stage.addEventListener('pointerdown', onPointerDown, { passive: false });
  dom.stage.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerCancel, { passive: true });
  dom.stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
  dom.stage.addEventListener('wheel', onWheel, { passive: false });
  dom.stage.addEventListener('dblclick', onDoubleClick);
  canvas.addEventListener('webglcontextlost', onContextLost, false);

  /* ---- 每帧更新 ---- */
  function setOrnament(index, lit, options = {}) {
    const ornament = ornaments[index];
    if (!ornament) return;
    ornament.lit = !!lit;
    ornament.glow = lit ? 0.34 : 0.035;
    if (ornament.primary && ornament.primary.isMeshStandardMaterial) {
      ornament.primary.emissiveIntensity = lit ? 0.2 : 0.08;
    }
    if (ornament.primary && ornament.primary.isSpriteMaterial) {
      ornament.primary.opacity = lit ? 1 : 0.88;
      if (lit) ornament.primary.color.set('#ffffff');
      else ornament.primary.color.set(ornament.colorHex);
    }
    if (options.instant) {
      ornament.halo.material.opacity = ornament.glow;
      ornament.visualScale = ornament.baseScale * (lit ? 1.06 : 1);
      ornament.body.scale.setScalar(ornament.visualScale);
    }
  }

  function setStarLit(lit, options = {}) {
    star.lit = !!lit;
    if (lit) star.pulse = Math.max(star.pulse, options.instant ? 1.2 : 0.7);
    if (options.instant) {
      if (dom.stage) dom.stage.classList.toggle('is-star-lit', !!lit);
    }
  }

  function pulseStar() {
    star.pulse = 1.25;
  }

  function setReducedMotion(value) {
    stateRef.reducedMotion = !!value;
    autoRotate = !!CONFIG.autoRotate && !value;
    if (value) {
      view.yaw = view.targetYaw;
      view.pitch = view.targetPitch;
      view.dist = view.targetDist;
    }
  }

  function adapt() {
    if (adapted) return;
    adapted = true;
    const nextDpr = Math.max(1, renderer.getPixelRatio() - 0.25);
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(width, height, false);
    treeMaterial.uniforms.uPixelRatio.value = nextDpr;
  }

  function render(dt, time) {
    if (!running || width < 1 || height < 1) return;
    const delta = Math.min(dt, 0.05);
    if (!dragState && !pointers.size && autoRotate) view.targetYaw += delta * 0.035;
    view.yaw = damp(view.yaw, view.targetYaw, 6.2, delta);
    view.pitch = damp(view.pitch, view.targetPitch, 6.2, delta);
    view.dist = damp(view.dist, view.targetDist, 5.2, delta);
    const horizontal = Math.cos(view.pitch) * view.dist;
    camera.position.set(
      Math.sin(view.yaw) * horizontal,
      view.targetY + Math.sin(view.pitch) * view.dist,
      Math.cos(view.yaw) * horizontal
    );
    camera.lookAt(0, view.targetY, 0);

    treeMaterial.uniforms.uTime.value = time;
    fairyMaterial.opacity = 0.78 + Math.sin(time * 1.35) * 0.1;
    glitterMaterial.opacity = 0.5 + Math.sin(time * 1.7 + 0.6) * 0.16;

    ornaments.forEach(ornament => {
      const swing = stateRef.reducedMotion ? 0.3 : 1;
      ornament.group.rotation.z = Math.sin(time * 0.72 + ornament.phase) * 0.045 * swing;
      ornament.group.rotation.x = Math.cos(time * 0.58 + ornament.phase) * 0.026 * swing;
      const hovered = ornament.index === hoveredIndex;
      const targetScale = ornament.baseScale * (ornament.lit ? 1.06 : 1) * (hovered ? 1.075 : 1);
      ornament.visualScale = damp(ornament.visualScale, targetScale, 9, delta);
      ornament.body.scale.setScalar(ornament.visualScale);
      const targetGlow = ornament.lit ? 0.34 + Math.sin(time * 2.2 + ornament.phase) * 0.03 : 0.032 + Math.sin(time * 1.1 + ornament.phase) * 0.008;
      ornament.glow = damp(ornament.glow, targetGlow, 7, delta);
      ornament.halo.material.opacity = ornament.glow;
      const haloPulse = 1 + (ornament.lit ? Math.sin(time * 2.4 + ornament.phase) * 0.05 : 0);
      ornament.halo.scale.setScalar(ornament.haloBase * haloPulse);
    });

    star.pulse = Math.max(0, star.pulse - delta * 1.2);
    const pulse = star.pulse;
    star.group.position.y = star.baseY + Math.sin(time * 0.9) * 0.018 + pulse * 0.06;
    star.mesh.rotation.y = time * 0.28;
    star.crystal.rotation.y = -time * 0.16;
    star.rings.forEach((ring, index) => {
      ring.rotation.z = (index % 2 === 0 ? 1 : -1) * time * (0.08 + index * 0.025);
      ring.material.opacity = (star.lit ? 0.42 : 0.26) + Math.sin(time * 1.2 + index) * 0.04 + pulse * 0.12;
    });
    star.flares.forEach((flare, index) => {
      flare.material.rotation += delta * (index === 0 ? 0.025 : -0.018);
      flare.material.opacity = (star.lit ? 0.7 : 0.42) + Math.sin(time * 1.8 + index) * 0.05 + pulse * 0.12;
    });
    star.glow.material.opacity = (star.lit ? 0.58 : 0.3) + Math.sin(time * 1.4) * 0.035 + pulse * 0.16;
    star.coreMaterial.emissiveIntensity = (star.lit ? 1.05 : 0.26) + pulse * 0.8;
    star.crystalMaterial.emissiveIntensity = 0.34 + (star.lit ? 0.38 : 0) + pulse * 0.32;
    starLight.intensity = (star.lit ? 0.9 : 0.24) + pulse * 1.1 + (star.lit ? Math.sin(time * 2.1) * 0.05 : 0);
    groundGlowMaterial.opacity = 0.36 + Math.sin(time * 1.2) * 0.04;

    try {
      renderer.render(scene, camera);
    } catch (error) {
      running = false;
      if (callbacks.onContextLost) callbacks.onContextLost();
    }
  }

  function orbit(delta) {
    view.targetYaw += delta;
  }

  function tilt(delta) {
    view.targetPitch = clamp(view.targetPitch + delta, -0.02, 0.16);
  }

  function zoomBy(factor) {
    view.zoom = clamp(view.zoom * factor, 0.84, 1.3);
    view.targetDist = view.base * view.zoom;
  }

  function resetView() {
    view.targetYaw = 0.22;
    view.targetPitch = 0.035;
    view.zoom = 1;
    view.targetDist = view.base;
  }

  function destroy() {
    running = false;
    dom.stage.removeEventListener('pointerdown', onPointerDown);
    dom.stage.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    dom.stage.removeEventListener('pointerleave', onPointerLeave);
    dom.stage.removeEventListener('wheel', onWheel);
    dom.stage.removeEventListener('dblclick', onDoubleClick);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    scene.traverse(object => {
      if (object.geometry) object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
      materials.forEach(material => {
        ['map', 'alphaMap'].forEach(key => { if (material[key]) material[key].dispose(); });
        material.dispose();
      });
    });
    try { renderer.dispose(); } catch (error) { /* ignore */ }
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    dom.stage.classList.remove('is-hovering-ornament', 'is-dragging');
  }

  return {
    setTheme,
    setOrnament,
    setStarLit,
    setReducedMotion,
    resize,
    render,
    screenForOrnament,
    screenForStar,
    pulseStar,
    orbit,
    tilt,
    zoomBy,
    resetView,
    adapt,
    destroy
  };
}

/* --------------------------------------------------------------------------
   15. 备用树：纯 SVG（WebGL 不可用时）
   -------------------------------------------------------------------------- */
function createFallbackTree(container, callbacks = {}) {
  if (!container) throw new Error('fallback container missing');

  const specs = getOrnamentSpecs();
  const lit = new Set();
  let starOn = false;
  let theme = THEMES[state.themeKey] || THEMES[CONFIG.defaultTheme];
  let reduced = state.reducedMotion;
  let lastActivation = 0;

  function escapeAttribute(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function starPoints(outer, inner) {
    const points = [];
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      points.push(`${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`);
    }
    return `M${points.join(' L')} Z`;
  }

  function ornamentLabel(spec, isLit) {
    return `${KIND_LABELS[spec.kind] || '挂饰'} ${spec.index + 1}，${isLit ? '已点亮，点击关闭' : '点击点亮'}`;
  }

  function ornamentShape(kind, color) {
    if (kind === 'star') {
      return `<path d="${starPoints(19, 8.2)}" fill="${color}" stroke="${theme.starRing}" stroke-width="1.2" stroke-linejoin="round" transform="rotate(-8)"/>
        <circle cx="0" cy="0" r="3" fill="${theme.starCore}" opacity=".86"/>`;
    }
    if (kind === 'snowflake') {
      let arms = '';
      for (let i = 0; i < 6; i += 1) {
        arms += `<g transform="rotate(${i * 60})">
          <line x1="0" y1="-4" x2="0" y2="-19" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
          <line x1="0" y1="-11" x2="-5" y2="-16" stroke="${color}" stroke-width="1.4" stroke-linecap="round"/>
          <line x1="0" y1="-11" x2="5" y2="-16" stroke="${color}" stroke-width="1.4" stroke-linecap="round"/>
        </g>`;
      }
      return `<g>${arms}<circle cx="0" cy="0" r="3" fill="${theme.starCore}"/></g>`;
    }
    if (kind === 'candy') {
      return `<path d="M-8 16 C-17 2 -8 -13 3 -11 C13 -9 14 2 7 6" fill="none" stroke="#fff6ea" stroke-width="9" stroke-linecap="round"/>
        <path d="M-8 16 C-17 2 -8 -13 3 -11 C13 -9 14 2 7 6" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="5 9" opacity=".9"/>
        <path d="M-8 16 C-17 2 -8 -13 3 -11 C13 -9 14 2 7 6" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity=".35"/>`;
    }
    if (kind === 'gingerbread') {
      return `<circle cx="0" cy="-10" r="8.5" fill="${color}" stroke="#f2c99b" stroke-width="1"/>
        <path d="M-9 -2 H9 V8 H-9 Z" fill="${color}"/>
        <path d="M-9 0 L-17 7 M9 0 L17 7 M-7 8 L-12 18 M7 8 L12 18" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="-3" cy="-12" r="1.2" fill="#41281a"/>
        <circle cx="3" cy="-12" r="1.2" fill="#41281a"/>
        <path d="M-3 -7 Q0 -5 3 -7" fill="none" stroke="#fff6ea" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-5 0 H5 V8 H-5 Z" fill="#fff6ea" opacity=".22"/>
        <circle cx="0" cy="2" r="1.4" fill="#fff6ea"/>
        <circle cx="0" cy="6" r="1.4" fill="#fff6ea"/>`;
    }
    return `<circle cx="0" cy="0" r="17" fill="${color}" stroke="rgba(255,255,255,.34)" stroke-width="1"/>
      <ellipse cx="-5" cy="-6" rx="4.6" ry="6.3" fill="#ffffff" opacity=".34" transform="rotate(-28 -5 -6)"/>
      <rect x="-4" y="-23" width="8" height="6" rx="1.6" fill="${theme.starRing}"/>
      <path d="M0 -23 C0 -29 7 -29 8 -23" fill="none" stroke="${theme.starRing}" stroke-width="1.2"/>`;
  }

  function ornamentMarkup(spec, index) {
    const isLit = lit.has(index);
    const color = getOrnamentColor(spec, theme);
    const x = 360 + Math.cos(spec.theta) * spec.r * 62;
    const y = 900 - spec.h * 585;
    const depth = (Math.sin(spec.theta) + 1) / 2;
    const scale = spec.scale * (0.88 + depth * 0.16);
    const label = escapeAttribute(ornamentLabel(spec, isLit));
    const delay = (-(index % 8) * 0.65).toFixed(2);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(2)})">
      <g class="fallback-ornament${isLit ? ' is-lit' : ''}" data-ornament="${index}" data-kind="${spec.kind}"
        role="button" tabindex="0" aria-label="${label}" aria-pressed="${isLit}"
        style="--ornament-color:${color};animation-delay:${delay}s">
        <rect x="-24" y="-4" width="48" height="54" fill="transparent"/>
        <line x1="0" y1="0" x2="0" y2="8" stroke="${theme.ribbons[0]}" stroke-width="1.1" opacity=".4"/>
        <circle class="focus-ring" cx="0" cy="22" r="27"/>
        <circle class="halo" cx="0" cy="22" r="25" fill="${color}" opacity=".16"/>
        <g class="body-group" transform="translate(0 22)">${ornamentShape(spec.kind, color)}</g>
      </g>
    </g>`;
  }

  function giftMarkup(x, y, scale, bodyColor, ribbonColor, rotate = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})" aria-hidden="true">
      <ellipse cx="0" cy="6" rx="28" ry="7" fill="#02040a" opacity=".33"/>
      <rect x="-22" y="-26" width="44" height="33" rx="3" fill="${bodyColor}"/>
      <rect x="-26" y="-35" width="52" height="10" rx="2.5" fill="${bodyColor}" stroke="rgba(255,255,255,.18)"/>
      <rect x="-5" y="-35" width="10" height="42" fill="${ribbonColor}" opacity=".94"/>
      <rect x="-26" y="-35" width="52" height="10" rx="2.5" fill="none" stroke="#ffffff" stroke-opacity=".12"/>
      <path d="M0 -35 C-20 -55 -33 -28 0 -31 C33 -28 20 -55 0 -35 Z" fill="${ribbonColor}" opacity=".9"/>
      <circle cx="0" cy="-35" r="4" fill="${ribbonColor}" stroke="#fff8ec" stroke-width="1" opacity=".9"/>
    </g>`;
  }

  function buildSvg() {
    const rng = mulberry32(1907);
    let treePointsMarkup = '';
    for (let i = 0; i < 560; i += 1) {
      const h = 1 - Math.pow(rng(), 0.62);
      const maxRadius = 3.25 * Math.pow(1 - h, 0.92);
      const radius = maxRadius * Math.sqrt(rng());
      const theta = rng() * Math.PI * 2;
      const x = 360 + Math.cos(theta) * radius * 62;
      const y = 900 - h * 585;
      const size = 0.55 + rng() * 1.75;
      const role = i % 8;
      const color = role === 0
        ? theme.jewels[1]
        : role === 1
          ? theme.ribbons[0]
          : theme.foliage[2 + (i % 4)];
      treePointsMarkup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(2)}" fill="${color}" opacity="${(0.28 + rng() * 0.65).toFixed(2)}"/>`;
    }

    let garlandsMarkup = '';
    [0, 2.09, 4.18].forEach((phase, index) => {
      let path = '';
      for (let step = 0; step <= 120; step += 1) {
        const h = 0.035 + (step / 120) * 0.92;
        const radius = 3.29 * Math.pow(1 - h, 0.9);
        const theta = h * Math.PI * 2 * 5.3 + phase;
        const x = 360 + Math.cos(theta) * radius * 62;
        const y = 900 - h * 585;
        path += `${step === 0 ? 'M' : ' L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      garlandsMarkup += `<path d="${path}" fill="none" stroke="${theme.ribbons[index]}" stroke-width="1.05" opacity=".42"/>`;
    });

    let fairyMarkup = '';
    const fairyRng = mulberry32(8821);
    for (let i = 0; i < 86; i += 1) {
      const h = 0.05 + fairyRng() * 0.88;
      const maxRadius = 3.25 * Math.pow(1 - h, 0.9);
      const radius = maxRadius * (0.78 + fairyRng() * 0.2);
      const theta = fairyRng() * Math.PI * 2;
      const x = 360 + Math.cos(theta) * radius * 62;
      const y = 900 - h * 585;
      const color = theme.jewels[i % theme.jewels.length];
      const size = 1 + fairyRng() * 1.6;
      fairyMarkup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(size * 2.5).toFixed(1)}" fill="${color}" opacity=".08"/>`;
      fairyMarkup += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size.toFixed(1)}" fill="${color}" opacity=".82"/>`;
    }

    const ornamentsMarkup = specs
      .slice()
      .sort((a, b) => Math.sin(a.theta) - Math.sin(b.theta))
      .map(spec => ornamentMarkup(spec, spec.index))
      .join('');

    const starLabel = escapeAttribute(starOn ? '树顶星已点亮，点击再次闪耀' : '树顶星，点击点亮');
    const starColor = escapeAttribute(theme.starCore);

    return `<svg viewBox="0 0 720 1000" role="group" aria-label="可交互的圣诞树；Tab 选择挂饰，回车点亮" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ft-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${theme.foliage[1]}" stop-opacity=".18"/>
          <stop offset=".62" stop-color="${theme.foliage[0]}" stop-opacity=".52"/>
          <stop offset="1" stop-color="${theme.foliage[0]}" stop-opacity=".82"/>
        </linearGradient>
        <radialGradient id="ft-halo">
          <stop offset="0" stop-color="${theme.starCore}" stop-opacity=".72"/>
          <stop offset=".5" stop-color="${theme.starRing}" stop-opacity=".22"/>
          <stop offset="1" stop-color="${theme.starRing}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ft-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fffdf0"/>
          <stop offset=".55" stop-color="${theme.starCore}"/>
          <stop offset="1" stop-color="${theme.starEmissive}"/>
        </linearGradient>
        <radialGradient id="ft-ground">
          <stop offset="0" stop-color="${theme.groundGlow}" stop-opacity=".32"/>
          <stop offset="1" stop-color="${theme.groundGlow}" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <ellipse cx="360" cy="900" rx="265" ry="48" fill="url(#ft-ground)"/>
      <ellipse cx="360" cy="901" rx="204" ry="25" fill="${theme.jewels[5]}" opacity=".05"/>

      <g aria-hidden="true">
        <path d="M360 318 C330 430 306 560 262 760 C222 842 196 888 172 906 C290 936 430 936 548 906 C524 888 498 842 458 760 C414 560 390 430 360 318 Z" fill="url(#ft-cone)"/>
        <path d="M360 318 C350 500 340 700 334 906 M360 318 C370 500 380 700 386 906" fill="none" stroke="${theme.foliage[2]}" stroke-width="1" opacity=".18"/>
        ${treePointsMarkup}
        ${garlandsMarkup}
        ${fairyMarkup}
        <path d="M140 895 Q360 928 580 895 L570 930 Q360 960 150 930 Z" fill="${theme.jewels[5]}" opacity=".08"/>
        ${giftMarkup(252, 884, 1.05, theme.jewels[0], theme.ribbons[0], -5)}
        ${giftMarkup(470, 892, 0.92, theme.jewels[4], theme.ribbons[1], 6)}
        <g transform="translate(126 796)" aria-hidden="true">
          <ellipse cx="0" cy="91" rx="37" ry="9" fill="#02040a" opacity=".32"/>
          <circle cx="0" cy="61" r="27" fill="#e9f1f6" stroke="#ffffff" stroke-opacity=".4"/>
          <circle cx="0" cy="27" r="20" fill="#eef5f8" stroke="#ffffff" stroke-opacity=".35"/>
          <circle cx="0" cy="3" r="14.5" fill="#f4f8fa" stroke="#ffffff" stroke-opacity=".35"/>
          <path d="M-18 0 Q0 9 18 0 L16 8 Q0 16 -16 8 Z" fill="${theme.jewels[0]}"/>
          <path d="M12 9 L21 34 L16 35 L8 14 Z" fill="${theme.jewels[0]}" opacity=".9"/>
          <path d="M-3 17 L12 18 L2 22 Z" fill="#dd8d54"/>
          <circle cx="-5" cy="-1" r="1.8" fill="#1a2430"/>
          <circle cx="5" cy="-1" r="1.8" fill="#1a2430"/>
          <path d="M-14 -8 Q0 -18 14 -8 L13 -4 L-13 -4 Z" fill="#1a2430"/>
          <path d="M-10 -8 L-8 -21 L10 -21 L12 -8 Z" fill="#263240"/>
          <path d="M-12 34 Q0 41 12 34" fill="none" stroke="${theme.ribbons[2]}" stroke-width="2" opacity=".8"/>
          <circle cx="0" cy="42" r="1.6" fill="#263240"/><circle cx="0" cy="51" r="1.6" fill="#263240"/>
        </g>
      </g>

      ${ornamentsMarkup}

      <g transform="translate(360 263)">
        <g class="fallback-star${starOn ? ' is-lit' : ''}" data-star role="button" tabindex="0"
          aria-label="${starLabel}" aria-pressed="${starOn}" style="--star-color:${starColor}">
          <circle class="star-halo" cx="0" cy="0" r="54" fill="url(#ft-halo)" opacity="${starOn ? '1' : '.48'}"/>
          <g class="star-core">
            <ellipse cx="0" cy="0" rx="44" ry="12" fill="none" stroke="${theme.starRing}" stroke-width=".8" opacity=".5" transform="rotate(-16)"/>
            <ellipse cx="0" cy="0" rx="37" ry="9" fill="none" stroke="${theme.starRing}" stroke-width=".7" opacity=".32" transform="rotate(24)"/>
            <path d="${starPoints(35, 15)}" fill="url(#ft-star)" stroke="${theme.starCore}" stroke-width="1" stroke-linejoin="round"/>
            <path d="${starPoints(15, 6)}" fill="#fffdf2" opacity=".74"/>
            <path d="M0 -58 L4 -12 L0 12 L-4 -12 Z" fill="${theme.starCore}" opacity=".3"/>
            <path d="M-58 0 L-12 4 L12 0 L-12 -4 Z" fill="${theme.starCore}" opacity=".22"/>
          </g>
          <circle class="star-focus" cx="0" cy="0" r="50"/>
        </g>
      </g>
    </svg>`;
  }

  function render() {
    container.innerHTML = buildSvg();
  }

  function updateOrnamentDom(index) {
    const node = container.querySelector(`[data-ornament="${index}"]`);
    if (!node) return;
    const isLit = lit.has(index);
    const spec = specs[index];
    node.classList.toggle('is-lit', isLit);
    node.setAttribute('aria-pressed', String(isLit));
    if (spec) node.setAttribute('aria-label', ornamentLabel(spec, isLit));
  }

  function setOrnament(index, isLit) {
    if (isLit) lit.add(index);
    else lit.delete(index);
    updateOrnamentDom(index);
  }

  function setStarLit(isLit) {
    starOn = !!isLit;
    const node = container.querySelector('[data-star]');
    if (!node) return;
    node.classList.toggle('is-lit', starOn);
    node.setAttribute('aria-pressed', String(starOn));
    node.setAttribute('aria-label', starOn ? '树顶星已点亮，点击再次闪耀' : '树顶星，点击点亮');
    const halo = node.querySelector('.star-halo');
    if (halo) halo.setAttribute('opacity', starOn ? '1' : '.48');
  }

  function pulseStar() {
    const core = container.querySelector('.fallback-star .star-core');
    if (!core || reduced || typeof core.animate !== 'function') return;
    try {
      core.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
        { duration: 760, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    } catch (error) { /* 旧浏览器的 Web Animations 支持不完整 */ }
  }

  function activate(node, event) {
    const now = performance.now();
    if (now - lastActivation < 100) return;
    lastActivation = now;
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    if (node.closest('[data-star]')) {
      if (callbacks.onStar) callbacks.onStar();
      return;
    }
    const ornament = node.closest('[data-ornament]');
    if (!ornament) return;
    const index = Number(ornament.dataset.ornament);
    const rect = ornament.getBoundingClientRect();
    if (callbacks.onOrnament) {
      callbacks.onOrnament(index, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    }
  }

  function onClick(event) {
    const target = event.target.closest('[data-ornament], [data-star]');
    if (!target) return;
    activate(target, event);
  }

  function onKeyDown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.repeat) return;
    const target = event.target.closest('[data-ornament], [data-star]');
    if (!target) return;
    activate(target, event);
  }

  container.addEventListener('click', onClick);
  container.addEventListener('keydown', onKeyDown);

  render();

  return {
    setTheme(nextTheme) {
      theme = nextTheme;
      render();
    },
    setOrnament,
    setStarLit,
    pulseStar,
    setReducedMotion(value) {
      reduced = !!value;
    },
    resize() {
      /* SVG 由 CSS 自适应，无需额外计算 */
    },
    destroy() {
      container.removeEventListener('click', onClick);
      container.removeEventListener('keydown', onKeyDown);
      container.innerHTML = '';
    }
  };
}

/* --------------------------------------------------------------------------
   16. 启动、主循环与自检
   -------------------------------------------------------------------------- */
function setSceneHint(text) {
  if (!dom.sceneHintText) return;
  dom.sceneHintText.textContent = text;
}

function initFallbackMode() {
  if (state.fallback) return;
  if (state.scene) {
    try { state.scene.destroy(); } catch (error) { /* ignore */ }
    state.scene = null;
  }
  if (dom.treeCanvasHost) dom.treeCanvasHost.innerHTML = '';
  document.body.classList.add('is-fallback');
  setSceneHint('点击挂饰点亮 · 支持键盘');
  if (!dom.fallbackStage) return;

  try {
    state.fallback = createFallbackTree(dom.fallbackStage, {
      onOrnament(index, point) {
        toggleOrnament(index, { point });
      },
      onStar() {
        lightStar();
      }
    });
    state.lit.forEach(index => state.fallback.setOrnament(index, true));
    if (state.starLit) state.fallback.setStarLit(true);
  } catch (error) {
    dom.fallbackStage.textContent = '当前浏览器无法绘制圣诞树，请更新浏览器后再试。';
  }
}

function initTree() {
  const params = new URLSearchParams(window.location.search);
  const forcedFallback = params.get('fallback') === '1';

  if (forcedFallback || !supportsWebGL()) {
    initFallbackMode();
    return;
  }

  try {
    state.scene = createChristmasScene(
      THEMES[state.themeKey],
      state.quality,
      {
        onOrnament(index, point) {
          toggleOrnament(index, { point });
        },
        onStar() {
          lightStar();
        },
        onContextLost() {
          initFallbackMode();
        }
      }
    );
    state.lit.forEach(index => state.scene.setOrnament(index, true, { instant: true }));
    if (state.starLit) state.scene.setStarLit(true, { instant: true });
  } catch (error) {
    initFallbackMode();
  }
}

function startMainLoop() {
  if (state.loopStarted) return;
  state.loopStarted = true;
  let last = performance.now();
  let frames = 0;
  let sampleStart = last;
  let fpsChecked = false;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (state.scene) {
      try {
        state.scene.render(dt, now / 1000);
      } catch (error) {
        initFallbackMode();
      }
    }
    if (state.snow) state.snow.tick(dt, now / 1000);

    if (!fpsChecked && now - sampleStart > 3600) {
      fpsChecked = true;
      const fps = (frames * 1000) / (now - sampleStart);
      if (fps < 38 && state.scene && state.quality && state.quality.tier !== 'low') {
        try { state.scene.adapt(); } catch (error) { /* ignore */ }
      }
    }
    frames += 1;
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function init() {
  if (state.booted) return;
  cacheDom();
  if (!dom.treeCanvasHost) return;

  applyConfigText();
  state.quality = computeQuality();
  loadSavedState();

  state.audio = createAudioEngine();
  state.snow = createSnowEngine(dom.snowCanvas, {
    count: state.quality.snow,
    reducedMotion: state.reducedMotion,
    colors: THEMES[state.themeKey].jewels
  });

  applyTheme(state.themeKey, { silent: true, persist: false });
  setupUI();
  updatePaletteUI();
  setupModals();
  renderWishes();
  updateLatestWishUI();
  updateProgressUI();
  updateSoundUI();

  initTree();
  state.booted = true;
  startMainLoop();
  setupIncomingWish();

  if (state.selftest) setTimeout(runSelfTest, 2100);
}

async function runSelfTest() {
  await wait(600);
  const checks = {};
  const errors = window.__XMAS_ERRORS__ || [];

  checks.webgl = !!state.scene;
  checks.fallback = !!state.fallback;
  checks.quality = state.quality ? state.quality.tier : 'unknown';
  checks.ornaments = CONFIG.ornamentCount;

  const before = state.lit.has(0);
  toggleOrnament(0, { silent: true, noSave: true });
  await wait(80);
  checks.toggle = state.lit.has(0) !== before;
  toggleOrnament(0, { silent: true, noSave: true });

  openWishModal();
  await wait(120);
  checks.wishModal = document.body.classList.contains('modal-open');
  closeModal(dom.wishModal);
  await wait(380);

  openCard();
  await wait(420);
  checks.card = !!(dom.cardCanvas && dom.cardCanvas.width === CARD_W && dom.cardCanvas.height === CARD_H);
  checks.cardPixels = dom.cardCanvas ? (() => {
    try { return dom.cardCanvas.toDataURL('image/png').length; } catch (error) { return 0; }
  })() : 0;
  closeModal(dom.cardModal);
  await wait(380);

  const probeKey = 'xmas.wish.tree.selftest';
  checks.storage = (() => {
    try {
      localStorage.setItem(probeKey, 'ok');
      const value = localStorage.getItem(probeKey) === 'ok';
      localStorage.removeItem(probeKey);
      return value;
    } catch (error) { return false; }
  })();

  checks.overflowX = Math.max(
    document.documentElement.scrollWidth,
    document.body.scrollWidth
  ) - window.innerWidth;
  checks.errors = errors.slice(0, 8);
  checks.pass = checks.toggle && checks.wishModal && checks.card && checks.cardPixels > 1000 &&
    checks.storage && checks.overflowX <= 1 && checks.errors.length === 0;

  const panel = document.createElement('pre');
  panel.id = 'selftestPanel';
  panel.textContent = `SELFTEST ${checks.pass ? 'PASS' : 'FAIL'}\n${JSON.stringify(checks, null, 2)}`;
  document.body.appendChild(panel);
  console.log('SELFTEST_REPORT ' + JSON.stringify(checks));
}

/* 供控制台调试与自动化检查使用，不参与正常交互 */
window.__XMAS__ = {
  state,
  CONFIG,
  THEMES,
  getOrnamentSpecs,
  toggleOrnament,
  lightStar,
  lightAll,
  resetLights,
  openCard,
  drawCard,
  closeModal,
  openModal,
  copyShareLink,
  buildShareUrl,
  getQuality: () => state.quality,
  getScene: () => state.scene
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}



