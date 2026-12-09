/* NetOps Hub PWA — single-file app logic */
const API = 'https://netops-pwa-api.gate-of-all-nations-2580.workers.dev';
const COLLECTIONS = ['servers', 'phone', 'ips', 'vcenters', 'rahkaran', 'cheats',
  'tickets', 'ticket_comments', 'ticket_activity', 'users', 'audit_log'];

const $app = document.getElementById('app');
const $toast = document.getElementById('toast');

const state = {
  user: null,
  lang: localStorage.getItem('netops.lang') || 'en',
  palette: localStorage.getItem('netops.palette') || 'cyan',
  glass: parseFloat(localStorage.getItem('netops.glass') || '0.29'),
  screen: 'dashboard',
  q: {},
  tab: {},
  category: null,
  article: null,
  ticket: null,
  data: {},
  refs: [],
  favorites: new Set(JSON.parse(localStorage.getItem('netops.favorites') || '[]')),
  notes: JSON.parse(localStorage.getItem('netops.notes') || '[]'),
  release: null,
  online: navigator.onLine,
  userModal: false,
  userTab: 0,
  diagnostics: [],
  problemId: null,
  token: sessionStorage.getItem('netops.token') || '',
  editTarget: null,
  course: null,
  lesson: null,
  it: null,
  itroute: 'home',
  itcat: null,
  itarticle: null,
  itcommand: null,
  itscript: null,
  ittool: null,
  itq: '',
  itCode: [],
  creatorTab: 'overview',
  creatorAccessUser: null,
  creatorAccess: null,
  ardakan: null,
  ardakanSection: null,
  ardReveal: false,
  ardCopy: []
};

/* ---------------------------------------------------------------- sound
   Curated Soundstripe catalogue. NO copyrighted audio is bundled: see
   web/SOUND-CATALOG.md for URLs, licence note and local filename slots.
   If licensed files are later placed at those paths, register them in
   sounds/manifest.json (or set autoDetect:true) and they are preferred;
   otherwise a short, subtle Web Audio oscillator cue is generated. */
const SOUND_CATALOG = [
  { id: 'CLICK', name: 'SCI FI DEVICE UI Click Menu Mouse 01', url: 'https://www.soundstripe.com/library/sound-effects/114759', type: 'click', file: 'sounds/ui-click.wav' },
  { id: 'SELECT', name: 'Click Positive Short Single 01', url: 'https://www.soundstripe.com/library/sound-effects/66861', type: 'select', file: 'sounds/ui-select.wav' },
  { id: 'OPEN', name: 'SCI FI DEVICE Quick Menu Swipe Pitch Down Synthetic Whoosh 01', url: 'https://www.soundstripe.com/library/sound-effects/115090', type: 'navigate / open', file: 'sounds/ui-open.wav' },
  { id: 'SUCCESS', name: 'Ring Bell Notification Success 01', url: 'https://www.soundstripe.com/library/sound-effects/62120', type: 'success / save', file: 'sounds/ui-success.wav' },
  { id: 'NOTIFICATION', name: 'Celesta Notification High 01', url: 'https://www.soundstripe.com/library/sound-effects/72558', type: 'notification', file: 'sounds/ui-notification.wav' },
  { id: 'ERROR', name: 'Digital Error Low 01', url: 'https://www.soundstripe.com/library/sound-effects/23182', type: 'error', file: 'sounds/ui-error.wav' },
  { id: 'DENY', name: 'User Interface Deny 11', url: 'https://www.soundstripe.com/library/sound-effects/92962', type: 'deny / access blocked', file: 'sounds/ui-deny.wav' },
  { id: 'ALERT', name: 'UI ALARM Airy Bell Positive 02', url: 'https://www.soundstripe.com/library/sound-effects/120152', type: 'alert', file: 'sounds/ui-alert.wav' },
  { id: 'DELETE', name: 'Modern Error Percussive Neutral 01', url: 'https://www.soundstripe.com/library/sound-effects/71661', type: 'delete', file: 'sounds/ui-delete.wav' },
  { id: 'LOGIN', name: 'Retro Computer Successful', url: 'https://www.soundstripe.com/library/sound-effects/33056', type: 'login', file: 'sounds/ui-login.wav' }
];
const SOUND_FILES = Object.fromEntries(SOUND_CATALOG.map(s => [s.id, s.file]));
const SOUND_ALIASES = {
  click: 'CLICK', select: 'SELECT', open: 'OPEN', navigate: 'OPEN',
  success: 'SUCCESS', save: 'SUCCESS', error: 'ERROR', deny: 'DENY',
  notification: 'NOTIFICATION', notify: 'NOTIFICATION', alert: 'ALERT',
  delete: 'DELETE', login: 'LOGIN'
};
const SOUND_PATTERNS = {
  CLICK: { wave: 'square', gain: 0.04, notes: [[1400, 0, 0.035]] },
  SELECT: { wave: 'sine', gain: 0.045, notes: [[880, 0, 0.05], [1320, 0.05, 0.06]] },
  OPEN: { wave: 'sine', gain: 0.045, sweep: [[900, 420, 0, 0.13]] },
  SUCCESS: { wave: 'sine', gain: 0.05, notes: [[660, 0, 0.1], [990, 0.09, 0.16]] },
  ERROR: { wave: 'sawtooth', gain: 0.03, notes: [[180, 0, 0.16], [150, 0.08, 0.14]] },
  DENY: { wave: 'square', gain: 0.03, sweep: [[300, 140, 0, 0.17]] },
  NOTIFICATION: { wave: 'sine', gain: 0.045, notes: [[1046, 0, 0.12], [1568, 0.07, 0.18]] },
  ALERT: { wave: 'triangle', gain: 0.04, notes: [[740, 0, 0.08], [740, 0.12, 0.08], [740, 0.24, 0.12]] },
  DELETE: { wave: 'triangle', gain: 0.035, sweep: [[420, 120, 0, 0.15]] },
  LOGIN: { wave: 'sine', gain: 0.045, notes: [[523, 0, 0.1], [784, 0.1, 0.1], [1046, 0.2, 0.16]] }
};
let audioCtx = null;
let soundManifestPromise = null;
function soundEnabled() { return localStorage.getItem('netops.sound') !== '0'; }
function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  } catch (e) { /* audio blocked until first gesture */ }
}
document.addEventListener('pointerdown', unlockAudio, { once: true });
document.addEventListener('keydown', unlockAudio, { once: true });
function soundManifest() {
  if (!soundManifestPromise) {
    soundManifestPromise = fetch('./sounds/manifest.json')
      .then(r => r.ok ? r.json() : {})
      .catch(() => ({}));
  }
  return soundManifestPromise;
}
async function localSoundFile(id) {
  try {
    const manifest = await soundManifest();
    const files = manifest.files || {};
    if (files[id]) return './' + String(files[id]).replace(/^\.?\//, '');
    if (manifest.autoDetect && SOUND_FILES[id]) {
      const path = './' + SOUND_FILES[id];
      const res = await fetch(path, { method: 'HEAD' });
      if (res.ok) return path;
    }
  } catch (e) { /* no local files — use oscillator */ }
  return null;
}
function oscillatorSound(id) {
  try {
    unlockAudio();
    if (!audioCtx) return;
    const p = SOUND_PATTERNS[id] || SOUND_PATTERNS.CLICK;
    const now = audioCtx.currentTime + 0.005;
    const tone = (freq, offset, duration, endFreq) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = p.wave || 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + offset + duration);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(p.gain || 0.04, now + offset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now + offset); osc.stop(now + offset + duration + 0.02);
    };
    (p.notes || []).forEach(n => tone(n[0], n[1], n[2]));
    (p.sweep || []).forEach(s => tone(s[0], s[2], s[3], s[1]));
  } catch (e) { /* audio blocked until first gesture */ }
}
async function playSound(kind = 'click') {
  if (!soundEnabled()) return;
  const id = SOUND_ALIASES[kind] || (SOUND_CATALOG.some(s => s.id === kind) ? kind : 'CLICK');
  const file = await localSoundFile(id);
  if (file) {
    try { const audio = new Audio(file); audio.volume = 0.5; await audio.play(); return; }
    catch (e) { /* licensed file unavailable — fall through to oscillator */ }
  }
  oscillatorSound(id);
}
function beep(kind = 'click') { return playSound(kind); }

const PALETTES = [
  ['cyan', 'سایبر', 'Cyan'], ['purple', 'بنفش', 'Purple'],
  ['green', 'سبز', 'Green'], ['gold', 'طلایی', 'Gold'], ['blue', 'آبی', 'Blue']
];

const CATEGORIES = [
  ['', 'همه', 'All'], ['network-plus', 'مبانی شبکه', 'Network+'],
  ['cisco-ccna', 'CCNA', 'CCNA'], ['cisco-ccnp', 'CCNP', 'CCNP'],
  ['mcse-windows', 'ویندوز', 'Windows'], ['mikrotik', 'میکروتیک', 'MikroTik'],
  ['fortigate', 'فورتینت', 'FortiGate'], ['hardware-support', 'سختافزار', 'Hardware'],
  ['printer-peripherals', 'پرینتر', 'Printers'], ['cmd-commands', 'دستورات CMD', 'CMD'],
  ['cpl-commands', 'دستورات CPL', 'CPL'], ['keywords', 'واژهنامه', 'Keywords'],
  ['quick-reference', 'چیتشیتها', 'Quick Sheets']
];

const NAV = [
  ['dashboard', '⌂', 'داشبورد', 'Home'],
  ['servers', '▣', 'سرورها', 'Servers'],
  ['academy', '◈', 'آکادمی', 'Academy'],
  ['helpdesk', '◉', 'هلپدسک', 'Helpdesk'],
  ['settings', '⚙', 'تنظیمات', 'Settings']
];
const CREATOR_NAV = ['creator', '🛡', 'کنسول سازنده', 'Creator Console'];

/* Android AppScreen names — kept identical so per-user access is portable. */
const APP_SCREENS = [
  ['DASHBOARD', 'داشبورد', 'Dashboard'], ['COMPANY', 'اطلاعات شرکت', 'Company'],
  ['ACADEMY', 'آکادمی شبکه', 'Academy'], ['NETWORK_PLUS', 'دوره Network+', 'Network+'],
  ['IT_ACADEMY', 'آکادمی IT', 'IT Academy'], ['TOOLS', 'ابزارهای مهندسی', 'Tools'],
  ['PHONEBOOK', 'دفتر تلفن', 'Phonebook'], ['FAVORITES', 'علاقهمندیها', 'Favorites'],
  ['SEARCH', 'جستجو', 'Search'], ['SERVERS', 'سرورها', 'Servers'],
  ['RAHKARAN', 'راهکاران', 'Rahkaran'], ['HELPDESK', 'هلپدسک', 'Helpdesk'],
  ['USERS', 'کاربران', 'Users'], ['AUDIT', 'لاگها', 'Audit'],
  ['THEME', 'تنظیمات / پوسته', 'Settings / Theme'],
  ['ARDAKAN', 'مجتمع فولاد اردکان', 'Ardakan Steel Complex'],
  ['CREATOR', 'کنسول سازنده', 'Creator']
];
/* Creator-only screens — never assignable to any other role. */
const CREATOR_ONLY_SCREENS = ['CREATOR', 'ARDAKAN'];
const WEB_SCREEN_APP = {
  dashboard: 'DASHBOARD', servers: 'SERVERS', inventory: 'COMPANY',
  phonebook: 'PHONEBOOK', academy: 'ACADEMY', itacademy: 'IT_ACADEMY',
  helpdesk: 'HELPDESK', favorites: 'FAVORITES', search: 'SEARCH',
  tools: 'TOOLS', users: 'USERS', course: 'NETWORK_PLUS',
  settings: 'THEME', creator: 'CREATOR', audit: 'AUDIT', ardakan: 'ARDAKAN'
};
const USER_ROLES = ['CREATOR', 'ADMIN', 'EDITOR', 'VIEWER'];

function isCreator() { return state.user?.role === 'CREATOR'; }
function navItems() { return isCreator() ? [...NAV, CREATOR_NAV] : NAV; }
/* null = inherit role, '' = explicitly no screens, otherwise CSV of AppScreen names. */
function accessState(user) {
  const raw = user?.allowedScreens;
  if (raw === null || raw === undefined) return { mode: 'inherit', list: [] };
  if (Array.isArray(raw)) {
    const list = raw.map(x => String(x).trim()).filter(Boolean);
    return list.length ? { mode: 'custom', list } : { mode: 'none', list: [] };
  }
  const value = String(raw);
  if (!value.trim()) return { mode: 'none', list: [] };
  return { mode: 'custom', list: value.split(',').map(x => x.trim()).filter(Boolean) };
}
function screenAllowed(screen) {
  if (!state.user) return false;
  if (isCreator()) return true; /* Creator can never be restricted */
  if (CREATOR_ONLY_SCREENS.includes(WEB_SCREEN_APP[screen])) return false;
  if (screen === 'dashboard' || screen === 'settings') return true; /* no lockout */
  const appScreen = WEB_SCREEN_APP[screen];
  if (!appScreen) return true;
  const access = accessState(state.user);
  return access.mode === 'inherit' || access.list.includes(appScreen);
}

function t(fa, en) { return state.lang === 'fa' ? fa : en; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const FA = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
function refTitle(x) { return (state.lang !== 'fa' && x.titleEn) ? x.titleEn : x.title; }
function refSubtitle(x) { return (state.lang !== 'fa' && x.subtitleEn) ? x.subtitleEn : (x.subtitle || ''); }
function refDescription(x) { return (state.lang !== 'fa' && x.descriptionEn) ? x.descriptionEn : (x.description || ''); }
function num(n) {
  const s = String(n == null ? 0 : n);
  return state.lang === 'fa' ? s.replace(/\d/g, d => FA[+d]) : s;
}
function ago(ms) {
  if (!ms) return '—';
  const d = Math.floor((Date.now() - ms) / 86400000);
  if (d > 0) return t(`${num(d)} روز پیش`, `${d}d ago`);
  const h = Math.floor((Date.now() - ms) / 3600000);
  return h > 0 ? t(`${num(h)} ساعت پیش`, `${h}h ago`) : t('همین حالا', 'just now');
}
function toast(msg, soundKind) {
  $toast.textContent = msg;
  $toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $toast.classList.remove('show'), 3200);
  if (soundKind) playSound(soundKind);
}
function applyTheme() {
  document.documentElement.dataset.palette = state.palette;
  document.documentElement.style.setProperty('--glass-alpha', String(state.glass));
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
}
function loadCached() {
  try {
    const raw = localStorage.getItem('netops.data');
    if (raw) {
      const cached = JSON.parse(raw);
      state.data = cached.data || {};
      state.refs = cached.refs || [];
    }
  } catch (e) { /* ignore */ }
  try { state.release = JSON.parse(localStorage.getItem('netops.release') || 'null'); } catch (e) {}
}
async function saveCache() {
  try {
    localStorage.setItem('netops.data', JSON.stringify({ ts: Date.now(), data: state.data, refs: state.refs }));
  } catch (e) { toast(t('حافظهی محلی پر است', 'Local storage full')); }
}
async function api(path, options) {
  const opts = options || {};
  if (state.token) {
    opts.headers = { ...(opts.headers || {}), Authorization: 'Bearer ' + state.token };
  }
  const res = await fetch(API + path, opts);
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`);
  return res.json();
}
const EDIT_FIELDS = {
  phone: ['name', 'phone', 'extension', 'mobile', 'position', 'notes', 'address'],
  ips: ['site', 'ip', 'computerName', 'location', 'unit', 'userName', 'operator', 'domain', 'os', 'type', 'cpu', 'ram', 'dhcp', 'wifi', 'padvish', 'bit', 'inHost'],
  vcenters: ['name', 'ip', 'vcenter', 'server', 'service', 'rdpPort', 'status', 'date', 'cpu', 'storage'],
  rahkaran: ['companyName', 'ip', 'rdpPort', 'webPort', 'webUrl', 'webUrlAlt', 'notes'],
  servers: ['name', 'ip', 'site', 'service', 'rdpPort', 'status', 'esxiHost', 'vcenter', 'notes']
};

async function writeCollection(name, op, item, id) {
  try {
    const res = await api('/write', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection: name, op, item, id })
    });
    toast(res.ok ? t('ذخیره شد و با تیم همگام شد', 'Saved and synced with the team') : (res.error || 'Error'));
    playSound(res.ok ? 'save' : 'error');
    if (res.ok) { state.editTarget = null; render(); loadData(); }
  } catch (ex) { toast(ex.message); playSound('error'); }
}

/* Best-effort audit write (no toast / no blocking on the console actions). */
function logAudit(action, target = '', detail = '') {
  if (!state.user) return;
  api('/write', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      collection: 'audit_log', op: 'create',
      item: { action, actorId: state.user.username || '', target: String(target || ''),
        detail: String(detail || ''), createdAt: Date.now() }
    })
  }).catch(() => {});
}

function canEditRole() { return ['CREATOR', 'ADMIN', 'EDITOR'].includes(state.user?.role); }
function canAdminRole() { return ['CREATOR', 'ADMIN'].includes(state.user?.role); }

async function loadData() {
  toast(t('دریافت دادهها…', 'Loading data…'));
  try {
    const entries = await Promise.all(COLLECTIONS.map(async name => {
      try { return [name, (await api('/collection/' + name)).items || []]; }
      catch (e) { return [name, state.data[name] || []]; }
    }));
    state.data = Object.fromEntries(entries);
    // Keep the signed-in user's live flags (role, isActive, allowedScreens) in sync.
    const me = (state.data.users || []).find(u => u.username === state.user?.username);
    if (me) {
      state.user = { ...state.user, ...me };
      sessionStorage.setItem('netops.user', JSON.stringify(state.user));
    }
    try { state.refs = await (await fetch('./reference_library.json?v=145')).json(); } catch (e) {}
    try { state.diagnostics = await (await fetch('./diagnostics.json?v=145')).json(); } catch (e) {}
    try { state.course = await (await fetch('./netplus/lessons.json?v=145')).json(); } catch (e) {}
    try {
      const extra = await (await fetch('./cheats_extra_en.json?v=145')).json();
      const norm = s => String(s || '')
        .replace(/[\u200c\u200d\u200e\u200f]/g, '')
        .replace(/\u00a0/g, ' ')
        .replace(/ي/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      const extraByKey = Object.fromEntries(Object.entries(extra).map(([k, v]) => [norm(k), v]));
      const applyExtra = x => {
        if (!x) return x;
        const e = extraByKey[norm(x.title)] || extra[x.title];
        return e ? { ...x, ...e } : x;
      };
      state.refs = state.refs.map(applyExtra);
      if (state.data.cheats) state.data.cheats = state.data.cheats.map(applyExtra);
    } catch (e) {}
    try { state.release = await api('/release'); localStorage.setItem('netops.release', JSON.stringify(state.release)); } catch (e) {}
    await saveCache();
    render();
  } catch (e) { toast(e.message); }
}

/* ---------------------------------------------------------------- domain */
function priorityFor(impact, urgency) {
  if (impact === 'high') return urgency === 'high' ? 'P1' : urgency === 'medium' ? 'P2' : 'P3';
  if (impact === 'medium') return urgency === 'high' ? 'P2' : urgency === 'medium' ? 'P3' : 'P4';
  return urgency === 'high' ? 'P3' : 'P4';
}
function slaOf(ticket) {
  const now = Date.now();
  if (['resolved', 'closed'].includes(ticket.status)) return { label: t(' Met', 'Met'), cls: 'ok' };
  const due = ticket.slaDueAt || 0;
  if (!due) return { label: '—', cls: 'dim' };
  const left = due - now;
  if (left <= 0) return { label: t('نقض SLA', 'Breached'), cls: 'bad' };
  const span = Math.max(1, due - (ticket.createdAt || now));
  const hours = Math.floor(left / 3600000);
  const mins = Math.floor((left % 3600000) / 60000);
  const text = hours ? `${num(hours)}h ${num(mins)}m` : `${num(mins)}m`;
  return { label: left / span < 0.2 ? '⚠ ' + text : text, cls: left / span < 0.2 ? 'warn' : 'ok' };
}
function matches(item, q) {
  if (!q) return true;
  const s = q.trim().toLowerCase();
  return Object.values(item).some(v => typeof v === 'string' && v.toLowerCase().includes(s));
}
/* Natural IPv4 order: 192.168.1.2 < 192.168.1.10 < 192.168.1.254. */
function ipKey(value) {
  if (value == null) return null;
  const normalized = String(value)
    .replace(/[\u06f0-\u06f9]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[\u0660-\u0669]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const m = normalized.match(/(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})/);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  if (o.some(n => n > 255)) return null;
  return o[0] * 16777216 + o[1] * 65536 + o[2] * 256 + o[3];
}
function byIp(field) {
  return (a, b) => {
    const ka = ipKey(a[field]);
    const kb = ipKey(b[field]);
    if (ka != null && kb != null && ka !== kb) return ka - kb;
    if (ka != null && kb == null) return -1;
    if (ka == null && kb != null) return 1;
    return String(a[field] || '').localeCompare(String(b[field] || ''), undefined, { sensitivity: 'base' });
  };
}
function catLabel(slug) {
  const c = CATEGORIES.find(x => x[0] === slug);
  return c ? t(c[1], c[2]) : slug;
}

/* ------------------------------------------------------------ IT Academy */
const IT_ASSET_V = 145;

function itPick(obj, fa) {
  if (!obj) return '';
  return fa ? (obj.fa || obj.en || '') : (obj.en || obj.fa || '');
}
function itList(obj, fa) {
  if (!obj) return [];
  const list = fa ? (obj.fa && obj.fa.length ? obj.fa : obj.en) : (obj.en && obj.en.length ? obj.en : obj.fa);
  return Array.isArray(list) ? list : [];
}
function itNorm(value) {
  return String(value == null ? '' : value)
    .replace(/[\u200c\u200d\u200e\u200f\u0640]/g, '')
    .replace(/[\u00a0\s]+/g, ' ')
    .replace(/\u064a/g, '\u06cc')
    .replace(/\u0643/g, '\u06a9')
    .replace(/[\u06f0-\u06f9]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[\u0660-\u0669]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .trim()
    .toLowerCase();
}
function itMatch(haystack, needle) {
  const q = itNorm(needle);
  return !q || itNorm(haystack).includes(q);
}
function itArticleBlob(a) {
  return [
    a.id, itPick(a.title, true), itPick(a.title, false),
    itPick(a.summary, true), itPick(a.summary, false),
    ...itList(a.search_keywords, true), ...itList(a.search_keywords, false)
  ].join(' ');
}
function itCommandBlob(c) {
  return [c.id, c.syntax, itPick(c.purpose, true), itPick(c.purpose, false), ...(c.tags || [])].join(' ');
}
function itScriptBlob(s) {
  return [s.id, itPick(s.name, true), itPick(s.name, false), itPick(s.purpose, true), itPick(s.purpose, false)].join(' ');
}
function itToolBlob(x) {
  return [x.id, itPick(x.name, true), itPick(x.name, false), itPick(x.purpose, true), itPick(x.purpose, false)].join(' ');
}

async function loadItAcademy() {
  if (state.it) return;
  const get = async p => (await fetch('./academy/' + p + '?v=' + IT_ASSET_V)).json();
  try {
    const categories = (await get('categories.json')).slice().sort((a, b) => a.order - b.order);
    const [commands, scripts, tools] = await Promise.all([
      get('commands.json'), get('scripts.json'), get('msc_tools.json')
    ]);
    const articles = [];
    for (const category of categories) {
      const items = await get('articles/' + category.id + '.json');
      articles.push(...items);
    }
    state.it = {
      categories, commands, scripts, tools, articles,
      catById: Object.fromEntries(categories.map(c => [c.id, c])),
      artById: Object.fromEntries(articles.map(a => [a.id, a])),
      cmdById: Object.fromEntries(commands.map(c => [c.id, c])),
      scrById: Object.fromEntries(scripts.map(s => [s.id, s])),
      toolById: Object.fromEntries(tools.map(x => [x.id, x]))
    };
  } catch (e) {
    toast(t('بارگذاری آکادمی IT ناموفق بود', 'IT Academy failed to load'));
  }
}

/* ------------------------------------------------------ Ardakan archive
   Creator-only operational archive of مجتمع فولاد اردکان, generated at build
   time by source/tools/build_ardakan_data.py. Read-only, never synced. */
const ARDAKAN_ASSET_V = 150;
async function loadArdakan() {
  if (state.ardakan) return;
  try {
    const data = await (await fetch('./ardakan-data.json?v=' + ARDAKAN_ASSET_V)).json();
    if (!data || !Array.isArray(data.sections) || !data.sections.length) throw new Error('empty');
    state.ardakan = data;
    logAudit('ardakan_viewed', 'company', (data.totalRows || 0) + ' records');
  } catch (e) {
    toast(t('خواندن داده‌های مجتمع فولاد اردکان ناموفق بود', 'Could not load the Ardakan Steel Complex data'));
  }
}

function itBadge(text, cls) {
  return `<span class="tag ${cls || ''}">${esc(text)}</span>`;
}
function itCode(code, label) {
  const index = state.itCode.push(code) - 1;
  return `<div style="margin:8px 0">
    <div class="row"><span class="dim mono" style="flex:1">${esc(label || '')}</span>
      <button class="chip" data-act="itcopy" data-id="${index}">⧉ ${t('کپی', 'Copy')}</button></div>
    <div class="cmd" dir="ltr" style="text-align:left">${esc(code)}</div>
  </div>`;
}
function itRiskLabel(risk, fa) {
  return risk === 'read' ? (fa ? 'فقط خواندنی' : 'read-only')
    : risk === 'low' ? (fa ? 'خطر کم' : 'low risk')
    : risk === 'medium' ? (fa ? 'خطر متوسط' : 'medium risk')
    : (fa ? 'خطر بالا' : 'high risk');
}
function itRiskClass(risk) {
  return risk === 'read' ? 'ok' : risk === 'low' ? 'ok' : risk === 'medium' ? 'p2' : 'p1';
}
function itStatusLabel(status, fa) {
  return status === 'draft' ? (fa ? 'پیش‌نویس' : 'draft')
    : status === 'approved' ? (fa ? 'تأییدشده' : 'approved')
    : status === 'published' ? (fa ? 'منتشرشده' : 'published')
    : (fa ? 'در حال بازبینی' : 'in review');
}
function itDifficultyLabel(d, fa) {
  return d === 'beginner' ? (fa ? 'مقدماتی' : 'beginner')
    : d === 'advanced' ? (fa ? 'پیشرفته' : 'advanced')
    : (fa ? 'متوسط' : 'intermediate');
}
function itBullets(title, items, numbered) {
  if (!items || !items.length) return '';
  return `<div class="glass card">
    <h3 class="primary">${esc(title)}</h3>
    ${items.map((item, i) => `<div class="row" style="align-items:flex-start;margin-top:6px">
      <span class="primary mono" style="width:22px;text-align:center">${numbered ? (i + 1) + '.' : '•'}</span>
      <span style="flex:1;font-size:12px;line-height:1.75">${esc(item)}</span>
    </div>`).join('')}
  </div>`;
}
function itInfo(title, body, cls) {
  if (!body) return '';
  return `<div class="glass card"><h3 class="${cls || 'primary'}">${esc(title)}</h3>
    <div style="font-size:12px;line-height:1.75">${esc(body)}</div></div>`;
}
function itArticleRow(a) {
  const fa = state.lang === 'fa';
  const cat = state.it.catById[a.category_id];
  return `<div class="list-item" data-act="itarticle" data-id="${esc(a.id)}">
    <div class="avatar">◈</div>
    <div class="col" style="flex:1">
      <span class="item-title">${esc(itPick(a.title, fa))}</span>
      <span class="item-sub">${esc(a.id)} • ${esc(cat ? itPick(cat.title, fa) : a.category_id)}</span>
    </div>
    <span class="tag">${esc(num(a.reading_minutes))} ${t('دقیقه', 'min')}</span>
  </div>`;
}
function itCommandCard(c, compact) {
  const fa = state.lang === 'fa';
  return `<div class="glass card">
    <div class="row wrap" style="margin-bottom:6px">
      ${itBadge(c.shell.toUpperCase())}
      ${itBadge(itRiskLabel(c.risk, fa), itRiskClass(c.risk))}
      ${c.read_only ? itBadge(fa ? 'خواندنی' : 'read-only', 'ok') : ''}
      <span class="spacer"></span>
      <button class="chip" data-act="itcommand" data-id="${esc(c.id)}">${t('جزئیات', 'Details')}</button>
    </div>
    ${itCode(c.syntax, c.shell.toUpperCase())}
    <div style="font-size:12px;line-height:1.7">${esc(itPick(c.purpose, fa))}</div>
    ${compact ? '' : `<div class="muted" style="margin-top:6px">${t('انتظار', 'Expected')}: ${esc(itPick(c.expected, fa))}</div>`}
  </div>`;
}
function itScriptRow(s) {
  const fa = state.lang === 'fa';
  return `<div class="list-item" data-act="itscript" data-id="${esc(s.id)}">
    <div class="avatar">▤</div>
    <div class="col" style="flex:1">
      <span class="item-title">${esc(itPick(s.name, fa))}</span>
      <span class="item-sub">${esc(s.id)} • ${esc(itRiskLabel(s.risk, fa))}</span>
    </div>
    <span class="tag p2">${esc(itStatusLabel(s.test_status, fa))}</span>
  </div>`;
}
function itToolRow(x) {
  const fa = state.lang === 'fa';
  return `<div class="list-item" data-act="ittool" data-id="${esc(x.id)}">
    <div class="avatar">⚙</div>
    <div class="col" style="flex:1">
      <span class="item-title">${esc(itPick(x.name, fa))}</span>
      <span class="item-sub">${esc(itPick(x.purpose, fa))}</span>
    </div>
    <span class="tag mono">${esc(x.id)}</span>
  </div>`;
}

function itHomeView() {
  const fa = state.lang === 'fa';
  const d = state.it;
  const q = state.itq || '';
  const articleHits = q ? d.articles.filter(a => itMatch(itArticleBlob(a), q)).slice(0, 40) : [];
  const commandHits = q ? d.commands.filter(c => itMatch(itCommandBlob(c), q)).slice(0, 12) : [];
  const scriptHits = q ? d.scripts.filter(s => itMatch(itScriptBlob(s), q)).slice(0, 8) : [];
  const toolHits = q ? d.tools.filter(x => itMatch(itToolBlob(x), q)).slice(0, 8) : [];
  const total = articleHits.length + commandHits.length + scriptHits.length + toolHits.length;

  const library = `<div class="row wrap" style="gap:8px;margin-bottom:14px">
    <button class="glass chip" data-act="itlib" data-id="commands" style="flex:1;padding:12px">›_ ${t('کتابخانه فرمان', 'Command library')} (${num(d.commands.length)})</button>
    <button class="glass chip" data-act="itlib" data-id="scripts" style="flex:1;padding:12px">▤ ${t('اسکریپت‌ها', 'PowerShell')} (${num(d.scripts.length)})</button>
    <button class="glass chip" data-act="itlib" data-id="tools" style="flex:1;padding:12px">⚙ ${t('ابزار MSC', 'MSC tools')} (${num(d.tools.length)})</button>
  </div>`;

  const body = q ? `
    <div class="muted">${num(total)} ${t('نتیجه', 'results')}</div>
    ${total === 0 ? empty(t('چیزی پیدا نشد. نام سرویس، پورت یا کد خطا را امتحان کنید.', 'Nothing matched. Try a service name, a port or an error code.')) : ''}
    ${articleHits.length ? `<h3 class="primary">${t('مقاله‌ها', 'Articles')} (${num(articleHits.length)})</h3>` + articleHits.map(itArticleRow).join('') : ''}
    ${commandHits.length ? `<h3 class="primary">${t('فرمان‌ها', 'Commands')} (${num(commandHits.length)})</h3>` + commandHits.map(c => itCommandCard(c, true)).join('') : ''}
    ${scriptHits.length ? `<h3 class="primary">${t('اسکریپت‌ها', 'Scripts')} (${num(scriptHits.length)})</h3>` + scriptHits.map(itScriptRow).join('') : ''}
    ${toolHits.length ? `<h3 class="primary">${t('ابزارها', 'Tools')} (${num(toolHits.length)})</h3>` + toolHits.map(itToolRow).join('') : ''}
  ` : `
    ${library}
    <h3>${t('دسته‌بندی‌ها', 'Categories')} (${num(d.categories.length)})</h3>
    ${d.categories.map(c => `
      <div class="list-item" data-act="itcat" data-id="${esc(c.id)}">
        <div class="avatar">◈</div>
        <div class="col" style="flex:1">
          <span class="item-title">${esc(itPick(c.title, fa))}</span>
          <span class="item-sub">${esc(itPick(c.description, fa))}</span>
        </div>
        <span class="tag">${esc(num(c.article_count))}</span>
      </div>`).join('')}
  `;

  return `<div class="glass card">
      <div class="row">
        <div class="course-badge">🎓</div>
        <div style="flex:1"><strong>${t('آکادمی IT', 'IT Academy')}</strong>
          <div class="muted">${t('عیب‌یابی عملی شبکه، ویندوز، سرور و امنیت', 'Practical troubleshooting for networks, Windows, servers and security')}</div></div>
      </div>
      <div class="kpis" style="margin-top:12px;grid-template-columns:repeat(3,1fr)">
        <div class="kpi"><strong class="primary">${num(d.articles.length)}</strong><span>${t('مقاله', 'articles')}</span></div>
        <div class="kpi"><strong class="primary">${num(d.categories.length)}</strong><span>${t('دسته', 'categories')}</span></div>
        <div class="kpi"><strong class="primary">${num(d.commands.length)}</strong><span>${t('فرمان', 'commands')}</span></div>
      </div>
    </div>
    <input class="field" data-input="itq" value="${esc(q)}" placeholder="${esc(t('جستجو در مقاله‌ها، فرمان‌ها و ابزارها…', 'Search articles, commands and tools…'))}">
    ${body}`;
}

function itCategoryView() {
  const fa = state.lang === 'fa';
  const d = state.it;
  const category = d.catById[state.itcat];
  const articles = d.articles.filter(a => a.category_id === state.itcat);
  const q = state.itq || '';
  const visible = q ? articles.filter(a => itMatch(itArticleBlob(a), q)) : articles;
  return `<div class="row" style="margin-bottom:10px">
      <button class="chip" data-act="itback">‹ ${t('همه دسته‌ها', 'All categories')}</button>
      <span class="spacer"></span>${itBadge(num(articles.length) + ' ' + t('مقاله', 'articles'))}
    </div>
    <div class="glass card">
      <h2>◈ ${esc(category ? itPick(category.title, fa) : state.itcat)}</h2>
      <div class="muted">${esc(category ? itPick(category.description, fa) : '')}</div>
    </div>
    <input class="field" data-input="itq" value="${esc(q)}" placeholder="${esc(t('جستجو در این دسته…', 'Search this category…'))}">
    <div class="muted" style="margin:6px 0">${num(visible.length)} ${t('مقاله', 'articles')}</div>
    ${visible.length ? visible.map(itArticleRow).join('') : empty(t('مقاله‌ای با این عبارت پیدا نشد.', 'No article matched this query.'))}`;
}

function itArticleView() {
  const fa = state.lang === 'fa';
  const d = state.it;
  const a = d.artById[state.itarticle];
  if (!a) return empty(t('مقاله پیدا نشد.', 'Article not found.'));
  const category = d.catById[a.category_id];
  const related = d.articles.filter(x => x.category_id === a.category_id && x.id !== a.id).slice(0, 4);
  const keywords = itList(a.search_keywords, fa);
  return `<div class="row" style="margin-bottom:10px">
      <button class="chip" data-act="itback">‹ ${esc(category ? itPick(category.title, fa) : t('بازگشت', 'Back'))}</button>
    </div>
    <div class="glass card">
      <div class="row wrap" style="margin-bottom:6px">
        ${itBadge(a.id)} ${itBadge(itDifficultyLabel(a.difficulty, fa))} ${itBadge(itStatusLabel(a.status, fa), 'p2')}
        <span class="spacer"></span><span class="dim">${num(a.reading_minutes)} ${t('دقیقه', 'min')}</span>
      </div>
      <h2>${esc(itPick(a.title, fa))}</h2>
      <div class="primary" style="font-size:12px;line-height:1.8">${esc(itPick(a.summary, fa))}</div>
    </div>
    ${itBullets(t('نشانه‌ها', 'Symptoms'), itList(a.symptoms, fa))}
    ${itBullets(t('علت‌های محتمل', 'Possible causes'), itList(a.possible_causes, fa))}
    ${itBullets(t('پیش‌نیازها', 'Prerequisites'), itList(a.prerequisites, fa))}
    ${itBullets(t('مراحل تشخیص', 'Diagnostic steps'), itList(a.diagnostic_steps, fa), true)}
    ${(a.commands || []).length ? `<h3>${t('فرمان‌ها', 'Commands')} (${num(a.commands.length)})</h3>` + a.commands.map(c => itCommandCard(c, false)).join('') : ''}
    ${(a.powershell_scripts || []).length ? `<h3>${t('اسکریپت‌های PowerShell', 'PowerShell scripts')}</h3>` + a.powershell_scripts.map(id => d.scrById[id] ? itScriptRow(d.scrById[id]) : '').join('') : ''}
    ${(a.msc_tools || []).length ? `<h3>${t('ابزارهای ویندوز', 'Windows tools')}</h3>` + a.msc_tools.map(id => d.toolById[id] ? itToolRow(d.toolById[id]) : '').join('') : ''}
    ${itBullets(t('مراحل رفع', 'Resolution steps'), itList(a.resolution_steps, fa), true)}
    ${itBullets(t('تأیید نهایی', 'Verification'), itList(a.verification, fa), true)}
    ${itBullets(t('بازگردانی (Rollback)', 'Rollback'), itList(a.rollback, fa))}
    ${itBullets(t('هشدارها', 'Precautions'), itList(a.precautions, fa))}
    ${itInfo(t('ارجاع به سطح بعد', 'Escalation'), itPick(a.escalation, fa), 'warn')}
    ${(a.images || []).map(img => `<div class="glass card">
        <div class="muted" style="margin-bottom:6px">${esc(itPick(img.caption, fa))}</div>
        <img class="it-figure" loading="lazy" src="./academy/${esc(img.file)}" alt="${esc(itPick(img.caption, fa))}">
        <div class="dim" style="margin-top:6px">${t('نمودار مفهومی و شماتیک — نه تصویر واقعی تجهیزات.', 'Conceptual schematic — not a photograph of the actual equipment.')}</div>
      </div>`).join('')}
    ${(a.references || []).length ? `<div class="glass card"><h3 class="primary">${t('منابع', 'References')}</h3>
        ${a.references.map(r => `<div class="row" style="margin-top:6px"><span style="flex:1;font-size:11px">${esc(r.title)}</span>
          <button class="chip" data-act="openlink" data-id="${esc(r.url)}">↗</button></div>`).join('')}</div>` : ''}
    ${keywords.length ? `<div class="glass card"><h3 class="primary">${t('کلیدواژه‌ها', 'Keywords')}</h3>
        <div class="row wrap" style="margin-top:6px">${keywords.map(k => itBadge(k)).join(' ')}</div></div>` : ''}
    <div class="glass card"><div class="row" style="align-items:flex-start">
      <span class="warn">⚠</span>
      <div class="muted" style="flex:1">${fa
        ? `وضعیت محتوا: ${esc(itStatusLabel(a.status, true))}. فرمان‌ها از نظر فنی بازبینی شده‌اند اما روی هاست واقعی اجرا نشده‌اند؛ قبل از استفاده، خروجی را روی دستگاه آزمایشی تأیید کنید.`
        : `Content status: ${esc(itStatusLabel(a.status, false))}. Commands are technically reviewed but were not executed on a live host; validate output on a test device before use.`}</div>
    </div></div>
    ${related.length ? `<h3>${t('مقاله‌های مرتبط', 'Related articles')}</h3>` + related.map(itArticleRow).join('') : ''}`;
}

function itCommandsView() {
  const fa = state.lang === 'fa';
  const d = state.it;
  const q = state.itq || '';
  const shell = state.tab.itShell || 'all';
  const readOnly = state.tab.itRead || false;
  const visible = d.commands.filter(c =>
    (shell === 'all' || c.shell === shell) && (!readOnly || c.read_only) && itMatch(itCommandBlob(c), q));
  return `<div class="row" style="margin-bottom:10px">
      <button class="chip" data-act="itback">‹ ${t('آکادمی IT', 'IT Academy')}</button>
    </div>
    <div class="glass card"><h2>›_ ${t('کتابخانه فرمان', 'Command library')}</h2>
      <div class="muted">${t('فرمان‌های CMD و PowerShell با هدف، خروجی مورد انتظار و سطح خطر.', 'CMD and PowerShell commands with purpose, expected output and risk level.')}</div></div>
    <input class="field" data-input="itq" value="${esc(q)}" placeholder="${esc(t('جستجوی فرمان یا سرویس…', 'Search a command or service…'))}">
    <div class="chips">
      <button class="chip ${shell === 'all' ? 'active' : ''}" data-act="ittab" data-key="itShell" data-id="all">${t('همه', 'All')}</button>
      <button class="chip ${shell === 'cmd' ? 'active' : ''}" data-act="ittab" data-key="itShell" data-id="cmd">CMD</button>
      <button class="chip ${shell === 'powershell' ? 'active' : ''}" data-act="ittab" data-key="itShell" data-id="powershell">PowerShell</button>
      <button class="chip ${readOnly ? 'active' : ''}" data-act="ittoggle" data-key="itRead">${t('فقط خواندنی', 'Read-only')}</button>
    </div>
    <div class="muted" style="margin:4px 0">${num(visible.length)} ${t('فرمان', 'commands')}</div>
    ${visible.length ? visible.map(c => itCommandCard(c, true)).join('') : empty(t('فرمانی پیدا نشد.', 'No command matched.'))}`;
}

function itCommandView() {
  const fa = state.lang === 'fa';
  const c = state.it.cmdById[state.itcommand];
  if (!c) return empty(t('فرمان پیدا نشد.', 'Command not found.'));
  return `<div class="row" style="margin-bottom:10px"><button class="chip" data-act="itback">‹ ${t('کتابخانه فرمان', 'Command library')}</button></div>
    <div class="glass card">
      <div class="row wrap" style="margin-bottom:6px">
        ${itBadge(c.shell.toUpperCase())} ${itBadge(itRiskLabel(c.risk, fa), itRiskClass(c.risk))} ${itBadge(c.privilege === 'admin' ? 'Administrator' : t('کاربر عادی', 'standard user'))}
        <span class="spacer"></span>${itBadge(c.where || '')}
      </div>
      ${itCode(c.syntax, c.shell.toUpperCase())}
      <div style="font-size:13px;line-height:1.8">${esc(itPick(c.purpose, fa))}</div>
    </div>
    ${itInfo(t('خروجی مورد انتظار', 'Expected output'), itPick(c.expected, fa), 'ok')}
    ${itInfo(t('خطاهای رایج', 'Common errors'), itPick(c.error, fa), 'warn')}
    ${itInfo(t('گام بعدی', 'Next step'), itPick(c.next, fa), 'primary')}
    ${itInfo(t('سازگاری', 'Compatibility'), c.windows, 'dim')}
    <div class="glass card"><h3 class="primary">${t('برچسب‌ها', 'Tags')}</h3>
      <div class="row wrap" style="margin-top:6px">${(c.tags || []).map(x => itBadge(x)).join(' ')}</div></div>
    <div class="glass card"><div class="row" style="align-items:flex-start"><span class="warn">⚠</span>
      <div class="muted" style="flex:1">${t('فرمان‌های تغییردهنده فقط با دسترسی Administrator و پس از ثبت وضعیت قبلی اجرا شوند. این برنامه هیچ فرمانی را اجرا نمی‌کند.', 'State-changing commands require Administrator rights and a recorded baseline. This app never executes a command.')}</div></div></div>`;
}

function itScriptsView() {
  const fa = state.lang === 'fa';
  const q = state.itq || '';
  const visible = q ? state.it.scripts.filter(s => itMatch(itScriptBlob(s), q)) : state.it.scripts;
  return `<div class="row" style="margin-bottom:10px"><button class="chip" data-act="itback">‹ ${t('آکادمی IT', 'IT Academy')}</button></div>
    <div class="glass card"><h2>▤ ${t('اسکریپت‌های PowerShell', 'PowerShell scripts')}</h2>
      <div class="muted">${t('کد کامل، پیش‌نیاز، سطح خطر و بازگردانی. برنامه هرگز اسکریپت را اجرا نمی‌کند.', 'Full code, requirements, risk and rollback. The app never runs a script.')}</div></div>
    <input class="field" data-input="itq" value="${esc(q)}" placeholder="${esc(t('جستجوی اسکریپت…', 'Search a script…'))}">
    ${visible.map(itScriptRow).join('')}`;
}

function itScriptView() {
  const fa = state.lang === 'fa';
  const s = state.it.scrById[state.itscript];
  if (!s) return empty(t('اسکریپت پیدا نشد.', 'Script not found.'));
  const requirements = [s.versions, (s.modules || []).length ? 'Modules: ' + s.modules.join(', ') : '', itPick(s.permissions, fa)].filter(Boolean);
  return `<div class="row" style="margin-bottom:10px"><button class="chip" data-act="itback">‹ ${t('اسکریپت‌ها', 'Scripts')}</button></div>
    <div class="glass card">
      <div class="row wrap" style="margin-bottom:6px">
        ${itBadge(s.id)} ${itBadge(itRiskLabel(s.risk, fa), itRiskClass(s.risk))}
        <span class="spacer"></span>${itBadge(itStatusLabel(s.test_status, fa), 'p2')}
      </div>
      <h2>${esc(itPick(s.name, fa))}</h2>
      <div class="primary" style="font-size:12px;line-height:1.8">${esc(itPick(s.purpose, fa))}</div>
    </div>
    ${itBullets(t('پیش‌نیازها', 'Requirements'), requirements)}
    ${(s.parameters || []).length ? `<div class="glass card"><h3 class="primary">${t('پارامترها', 'Parameters')}</h3>
      ${s.parameters.map(p => `<div style="font-size:12px;line-height:1.8;margin-top:4px"><span class="mono">-${esc(p.name)}</span>: ${esc(fa ? p.fa : p.en)}</div>`).join('')}</div>` : ''}
    <div class="glass card">
      <div class="row"><h3 class="primary" style="flex:1">PowerShell</h3>
        <button class="chip" data-act="itcopycode" data-id="${esc(s.id)}">⧉ ${t('کپی', 'Copy')}</button>
        <button class="chip" data-act="itdownload" data-id="${esc(s.id)}">⭳ ${t('دانلود', 'Download')}</button>
      </div>
      <div class="cmd" dir="ltr" style="text-align:left">${esc(s.code)}</div>
    </div>
    ${itInfo(t('خروجی مورد انتظار', 'Expected output'), itPick(s.expected, fa), 'ok')}
    ${itInfo(t('مدیریت خطا', 'Error handling'), itPick(s.error_handling, fa), 'warn')}
    ${itInfo(t('بازگردانی', 'Rollback'), itPick(s.rollback, fa), 'primary')}
    <div class="glass card"><div class="row" style="align-items:flex-start"><span class="warn">⚠</span>
      <div class="muted" style="flex:1">${t('این اسکریپت فقط برای بازبینی نمایش داده می‌شود و برنامه آن را اجرا نمی‌کند. قبل از استفاده، کد را در محیط آزمایشی بررسی کنید.', 'This script is shown for review only; the app never runs it. Review the code in a test environment before use.')}</div></div></div>`;
}

function itToolsView() {
  const fa = state.lang === 'fa';
  const q = state.itq || '';
  const visible = q ? state.it.tools.filter(x => itMatch(itToolBlob(x), q)) : state.it.tools;
  return `<div class="row" style="margin-bottom:10px"><button class="chip" data-act="itback">‹ ${t('آکادمی IT', 'IT Academy')}</button></div>
    <div class="glass card"><h2>⚙ ${t('ابزارهای MSC و CPL', 'MSC and CPL tools')}</h2>
      <div class="muted">${t('کنسول‌های داخلی ویندوز با کاربرد، تنظیمات کلیدی و مقاله‌های مرتبط.', 'Built-in Windows consoles with purpose, key settings and related articles.')}</div></div>
    <input class="field" data-input="itq" value="${esc(q)}" placeholder="${esc(t('جستجوی ابزار…', 'Search a tool…'))}">
    ${visible.map(itToolRow).join('')}`;
}

function itToolView() {
  const fa = state.lang === 'fa';
  const x = state.it.toolById[state.ittool];
  if (!x) return empty(t('ابزار پیدا نشد.', 'Tool not found.'));
  const related = (x.related || []).map(id => state.it.artById[id]).filter(Boolean);
  return `<div class="row" style="margin-bottom:10px"><button class="chip" data-act="itback">‹ ${t('ابزارها', 'Tools')}</button></div>
    <div class="glass card">
      <div class="row wrap" style="margin-bottom:6px">${itBadge(x.id)} ${itBadge(x.privilege === 'admin' ? 'Administrator' : t('کاربر عادی', 'standard user'))}</div>
      <h2>${esc(itPick(x.name, fa))}</h2>
      <div class="primary" style="font-size:12px;line-height:1.8">${esc(itPick(x.purpose, fa))}</div>
    </div>
    ${itInfo(t('نحوه باز کردن', 'How to open'), itPick(x.open, fa), 'primary')}
    ${itBullets(t('تنظیمات کلیدی', 'Key settings'), (x.settings || []).map(s => itPick(s, fa)))}
    ${itBullets(t('موارد استفاده', 'Use cases'), (x.use_cases || []).map(s => itPick(s, fa)))}
    ${itInfo(t('نسخه‌ها', 'Editions'), x.editions, 'dim')}
    ${related.length ? `<h3>${t('مقاله‌های مرتبط', 'Related articles')}</h3>` + related.map(itArticleRow).join('') : ''}`;
}

function itAcademyView() {
  state.itCode = [];
  if (!state.it) {
    return `<div class="glass card"><h2>🎓 ${t('آکادمی IT', 'IT Academy')}</h2>
      <div class="muted">${t('در حال بارگذاری محتوای آکادمی…', 'Loading Academy content…')}</div></div>`;
  }
  const route = state.itroute;
  if (route === 'category') return itCategoryView();
  if (route === 'article') return itArticleView();
  if (route === 'commands') return itCommandsView();
  if (route === 'command') return itCommandView();
  if (route === 'scripts') return itScriptsView();
  if (route === 'script') return itScriptView();
  if (route === 'tools') return itToolsView();
  if (route === 'tool') return itToolView();
  return itHomeView();
}


/* ---------------------------------------------------------------- login */
function loginView() {
  $app.innerHTML = `
    <div class="login-wrap">
      <form class="login-box glass card" id="loginForm">
        <div class="row" style="margin-bottom:18px">
          <div class="avatar" style="width:46px;height:46px;font-size:22px">◈</div>
          <div><h1>NetOps Hub</h1><div class="muted">${t('شبکه • آکادمی • هلپدسک', 'Network • Academy • Helpdesk')}</div></div>
        </div>
        <span class="badge">${t('همگام با فضای ابری', 'Cloud connected')}</span>
        <div style="height:18px"></div>
        <input class="field" name="username" placeholder="${t('نام کاربری', 'Username')}" autocomplete="username" required>
        <input class="field" name="password" type="password" placeholder="${t('رمز عبور', 'Password')}" autocomplete="current-password" required>
        <div id="loginErr" class="bad"></div>
        <button class="btn solid" style="width:100%;margin-top:8px" type="submit">${t('ورود', 'Sign in')}</button>
        <div class="footer">${t('سازنده: کوروش محسنی (Kourosh Mohseni)', 'Created by Kourosh Mohseni')}</div>
      </form>
    </div>`;
}

/* ---------------------------------------------------------------- shells */
function appView() {
  const screen = state.screen;
  const head = screen === 'dashboard' ? '' : apkHeader(screen);
  const content = (screen === 'course' && state.lesson != null ? lessonView : ({
    dashboard: dashboardView, servers: serversView, inventory: inventoryView,
    phonebook: phoneView, academy: academyView, itacademy: itAcademyView, helpdesk: helpdeskView,
    favorites: favoritesView, search: searchView, settings: settingsView, tools: toolsView, users: usersView,
    course: courseView, creator: () => creatorOnly(creatorConsoleView),
    ardakan: ardakanView
  }[screen] || dashboardView))();
  $app.innerHTML = `<div class="app">${head}${content}${footer()}</div>${state.article ? articleModal() : ''}${state.ticket ? ticketModal() : ''}${usersModal()}${problemModal()}${editModal()}${creatorUserModal()}`;
}

function apkHeader(screen) {
  const subtitles = {
    servers: t('زیرساخت و سرورها', 'Infrastructure & servers'),
    inventory: t('اطلاعات شرکت', 'Company information'),
    phonebook: t('دفتر تلفن', 'Phone directory'),
    academy: t(' Network+ • CCNA • CCNP', 'Network+ • CCNA • CCNP'),
    itacademy: t('۱۲ دسته • ۱۹۵ مقاله • فرمان • اسکریپت • ابزار', '12 categories • 195 articles • commands • scripts • tools'),
    helpdesk: t('عیبیابی • تیکت • دانشنامه', 'Diagnostics • tickets • knowledge'),
    favorites: t('یادداشت و دسترسی سریع', 'Saved notes and quick access'),
    search: t('سرورها • سایتها • مقالات • مخاطبین', 'Servers • sites • guides • contacts'),
    settings: t('شخصیسازی • صدا • امنیت', 'Customization • sound • security'),
    tools: t('ماشینحسابهایnetwork', 'Network calculators'),
    course: t('۳۱ درس • ۵۹ شکل از خود جزوه', '31 lessons • 59 figures from the course'),
    creator: t('کاربران • دسترسی • نقشها • رویدادها', 'Users • access • roles • events'),
    ardakan: t('فقط سازنده • سرور • سوییچ • دوربین • رک • خطوط', 'Creator only • servers • switches • cameras • racks • lines')
  };
  return `<div class="apk-header">
    <button class="home-btn" data-act="go" data-id="dashboard" title="${t('داشبورد', 'Home')}">⌂</button>
    <div class="titles"><h1>${screenTitle(screen)}</h1><div class="subtitle">${subtitles[screen] || ''}</div></div>
    ${screen === 'settings' ? '' : `<button class="act" data-act="go" data-id="settings" title="${t('تنظیمات', 'Settings')}">⚙</button>`}
  </div>`;
}
function footer() {
  return `<div class="footer">${t('سازنده: کوروش محسنی (Kourosh Mohseni)', 'Created by Kourosh Mohseni')}</div>`;
}
function screenTitle(s) {
  return ({
    servers: t('سرورها و زیرساخت', 'Servers'), inventory: t('اطلاعات شرکت', 'Company'),
    phonebook: t('دفتر تلفن', 'Phone Directory'), academy: t('آکادمی شبکه', 'Academy'),
    helpdesk: t('هلپدسک', 'Helpdesk'), favorites: t('علاقهمندیها', 'Favorites'),
    search: t('جستجو', 'Search'), settings: t('تنظیمات', 'Settings'),
    tools: t('ابزارهای مهندسی', 'Engineering tools'),
    users: t('مدیریت کاربران', 'Users'),
    course: t('دوره Network+', 'Network+ Course'),
    creator: t('کنسول سازنده', 'Creator Console'),
    ardakan: t('مجتمع فولاد اردکان', 'Ardakan Steel Complex')
  })[s] || t('داشبورد', 'Dashboard');
}
function navBar() {
  return `<nav class="bottom-nav">${navItems().map(([id, ic, fa, en]) => `
    <button class="nav-btn ${state.screen === id ? 'active' : ''}" data-act="go" data-id="${id}">
      <span class="ic">${ic}</span><span>${t(fa, en)}</span>
    </button>`).join('')}</nav>`;
}
function searchInput(key, placeholder) {
  return `<input class="field" data-input="${key}" value="${esc(state.q[key] || '')}" placeholder="${esc(placeholder)}">`;
}
function empty(msg) { return `<div class="empty">${esc(msg)}</div>`; }

/* ---------------------------------------------------------------- screens */
function dashboardView() {
  const d = state.data;
  const servers = d.servers || [], sites = [...new Set(servers.map(x => x.site).filter(Boolean))];
  const companies = d.rahkaran || [], cheats = (d.cheats || []).concat(state.refs);
  const tickets = d.tickets || [];
  const open = tickets.filter(x => !['resolved', 'closed'].includes(x.status)).length;

  const features = [
    ['inventory', '▦', t('اطلاعات شرکت', 'Company Information'),
      t('زیرساخت، سرورها، سایت‌ها، vCenter و Rahkaran ERP', 'Infrastructure, Servers, Sites, vCenter and Rahkaran ERP'),
      [`Servers (${servers.length})`, `${t('سایت‌ها', 'Sites')} (${sites.length})`, 'vCenter', `Rahkaran ERP (${companies.length})`]],
    ['academy', '◈', t('آکادمی شبکه', 'Network Academy'),
      t('نقشههای امنیتی، اینفوگرافیکها، Network+، CCNA، CCNP و راهنماها', 'Cyber maps, infographics, Network+, CCNA, CCNP and guides'),
      [t('نقشههای سایبری', 'Visual Cyber Maps'), 'URL Anatomy', 'Hashing/Encoding']],
    ['itacademy', '🎓', t('آکادمی IT', 'IT Academy'),
      t('۱۹۵ مقاله عیب‌یابی، کتابخانه فرمان، اسکریپت PowerShell و ابزارهای MSC', '195 troubleshooting articles, command library, PowerShell scripts and MSC tools'),
      [t('شبکه و LAN', 'Network & LAN'), t('ویندوز و سرور', 'Windows & Server'), t('فرمان و اسکریپت', 'Commands & Scripts')]],
    ['helpdesk', '◉', t('هلپدسک عیبیابی', 'Troubleshooting Helpdesk'),
      t('عیبیابی تعاملی NOC، فلوچارت، تریاژ حادثه و رفع سریع', 'Interactive NOC diagnostics, triage and quick resolution'),
      ['NOC Incident Triage', 'LAN Packet Loss', `Tickets (${open})`]],
    ['tools', '⌘', t('ابزارهای مهندسی', 'Engineering Tools'),
      t('ماشینحساب سابنت، VLSM، پهنای باند و MAC', 'Subnet, VLSM, bandwidth and MAC calculators'),
      ['Subnet Calculator', 'Bandwidth', 'MAC address']],
    ['phonebook', '☎', t('دفتر تلفن', 'Phone Directory'),
      t('.internal و موبایل شعب و شرکتها', 'Internal and mobile contacts of branches'),
      [t('نام و نام خانوادگی', 'Full Name'), t('شماره موبایل', 'Mobile'), t('شماره داخلی', 'Extension')]]
  ];

  return `
    <div class="hero">
      <div class="hero-top">
        <div class="hero-icon">◈</div>
        <div style="flex:1"><h1>NetOps Hub</h1><div class="tagline">${t('سامانه جامع مدیریت زیرساخت، سرورها و دانشنامه مهندسی', 'Network Operations & Academy Platform')}</div></div>
        <button class="apk-header-act" data-act="go" data-id="settings" style="font-size:20px;background:none;border:none;color:var(--muted)">⚙</button>
      </div>
      <span class="badge">${t('NOC TELEMETRY ONLINE', 'NOC TELEMETRY ONLINE')}</span>
    </div>

    <div class="quick-chips chips">
      ${isCreator() ? `<button class="chip active" data-act="go" data-id="creator">🛡 ${t('کنسول سازنده', 'Creator Console')}</button>` : ''}
      <button class="chip" data-act="go" data-id="users">${t('کاربران', 'Users')}</button>
      <button class="chip" data-act="go" data-id="phonebook">${t('دفتر تلفن', 'Phonebook')}</button>
      <button class="chip" data-act="go" data-id="favorites">${t('علاقهمندیها', 'Favorites')}</button>
      <button class="chip" data-act="go" data-id="search">${t('جستجو', 'Search')}</button>
    </div>

    <div class="kpis">
      <div class="glass kpi" data-act="go" data-id="servers"><strong class="primary">${num(servers.length)}</strong><span>${t('سرور', 'Servers')}</span></div>
      <div class="glass kpi" data-act="go" data-id="inventory"><strong class="primary">${num(sites.length)}</strong><span>${t('سایت', 'Sites')}</span></div>
      <div class="glass kpi" data-act="go" data-id="inventory"><strong class="primary">${num(companies.length)}</strong><span>${t('سامانه', 'Systems')}</span></div>
      <div class="glass kpi" data-act="go" data-id="academy"><strong class="primary">${num(cheats.length)}</strong><span>${t('مطلب', 'Guides')}</span></div>
    </div>

    ${features.map(([id, icon, title, desc, chips], i) => `
      <div class="glass feature-card" style="--i:${i}" data-act="go" data-id="${id}">
        <div class="feature-head">
          <div class="feature-icon">${icon}</div>
          <div style="flex:1"><div class="feature-title">${title}</div><div class="feature-desc">${desc}</div></div>
        </div>
        <div class="feature-chips">${chips.map(c => `<button class="tag chip-action" data-act="go" data-id="${id}">${esc(c)}</button>`).join('')}</div>
      </div>`).join('')}
    ${isCreator() ? `
      <div class="glass feature-card creator-entry" style="--i:${features.length}" data-act="go" data-id="ardakan">
        <div class="feature-head"><div class="feature-icon">🏭</div>
          <div style="flex:1"><div class="feature-title">${t('مجتمع فولاد اردکان', 'Ardakan Steel Complex')}</div>
            <div class="feature-desc">${t('آرشیو عملیاتی کارخانه از فایل‌های اکسل: سرور، سوییچ، رادیو، دوربین، داخلی، پرینتر، کلاینت، حضور و غیاب، خطوط، NVR، رک، باسکول، ایمیل و UPS', 'Factory operations archive from the spreadsheets: servers, switches, radios, cameras, extensions, printers, clients, attendance, lines, NVRs, racks, weighbridges, mailboxes and UPS')}</div></div></div>
        <div class="feature-chips"><button class="tag chip-action" data-act="go" data-id="ardakan">${t('سرورها', 'Servers')}</button>
          <button class="tag chip-action" data-act="go" data-id="ardakan">${t('دوربین‌ها', 'Cameras')}</button>
          <button class="tag chip-action" data-act="go" data-id="ardakan">${t('رک‌ها', 'Racks')}</button></div>
      </div>
      <div class="glass feature-card creator-entry" style="--i:${features.length + 1}" data-act="go" data-id="creator">
        <div class="feature-head"><div class="feature-icon">🛡</div>
          <div style="flex:1"><div class="feature-title">${t('کنسول سازنده', 'Creator Console')}</div>
            <div class="feature-desc">${t('مدیریت کامل کاربران، سطوح دسترسی، نقشها و مشاهده رویدادها', 'Full control of users, per-user access, roles and event logs')}</div></div></div>
        <div class="feature-chips"><button class="tag chip-action" data-act="go" data-id="creator">${t('نمای کلی', 'Overview')}</button>
          <button class="tag chip-action" data-act="go" data-id="creator">${t('دسترسیها', 'Access')}</button>
          <button class="tag chip-action" data-act="go" data-id="creator">${t('رویدادها', 'Events')}</button></div>
      </div>` : ''}`;
}

function serversView() {
  const q = state.q.servers || '';
  const items = (state.data.servers || []).filter(x => matches(x, q));
  return `${searchInput('servers', t('جستجو: نام، IP، سایت، سرویس…', 'Search name, IP, site, service…'))}
    <div class="row"><div class="muted" style="flex:1">${num(items.length)} ${t('سرور', 'servers')}</div>
      ${canEditRole() ? `<button class="btn" data-act="openedit" data-key="servers">+ ${t('جدید', 'New server')}</button>` : ''}</div>
    ${items.length ? items.slice(0, 300).map((x, i) => `
      <div class="list-item" style="--i:${i}" data-act="copy" data-id="${esc(x.ip)}">
        <div class="avatar">▣</div><div class="col" style="flex:1">
          <span class="item-title">${esc(x.name)}</span>
          <span class="item-sub mono">${esc(x.ip)} • ${esc(x.service || '')}</span>
        </div><span class="tag">${esc(x.site || '')}</span>
        ${canEditRole() ? `<button class="chip" data-act="openedit" data-key="servers" data-id="${esc(x.id)}">${t('ویرایش', 'Edit')}</button>` : ''}
        ${canAdminRole() ? `<button class="chip" data-act="delitem" data-key="servers" data-id="${esc(x.id)}">${t('حذف', 'Delete')}</button>` : ''}
      </div>`).join('') : empty(t('سروری یافت نشد', 'No servers found'))}`;
}

/* ------------------------------------------------- vCenter hierarchy (Excel)
   The spreadsheet writes Vcenter (company) and Server (ESXi) only on the first
   row of each block. Fill them down, then group company -> ESXi -> machines. */
let expandedVcenterCompany = null;

function normaliseEsxiIp(raw) {
  const v = String(raw || '').trim().replace(/^\.+|\.+$/g, '');
  if (!v) return '';
  const p = v.split('.').filter(x => x !== '');
  if (p.length === 4) return p.join('.');
  if (p.length === 3) return '192.' + p.join('.');
  if (p.length === 2) return '192.168.' + p.join('.');
  return v;
}

function vcenterTree(rows, query) {
  const needle = String(query || '').trim().toLowerCase();
  let company = '', server = '';
  const companies = new Map();
  for (const x of (rows || [])) {
    if (String(x.vcenter || '').trim()) { company = String(x.vcenter).trim(); server = ''; }
    if (String(x.server || '').trim()) server = String(x.server).trim();
    const c = company || '';
    const h = server || '';
    if (!companies.has(c)) companies.set(c, new Map());
    if (!companies.get(c).has(h)) companies.get(c).set(h, []);
    companies.get(c).get(h).push({ ...x, vcenter: c, server: h });
  }
  return [...companies.entries()].map(([c, hosts]) => {
    const companyHit = !needle || c.toLowerCase().includes(needle);
    const servers = [...hosts.entries()].map(([h, machines]) => {
      const ip = normaliseEsxiIp(h);
      const hostHit = !needle || h.toLowerCase().includes(needle) || ip.includes(needle);
      const visible = (companyHit || hostHit) ? machines : machines.filter(vm =>
        [vm.name, vm.ip, vm.service, vm.rdpPort, vm.status, vm.date]
          .some(v => String(v || '').toLowerCase().includes(needle)));
      return { server: h, ip, machines: visible.sort(byIp('ip')) };
    }).filter(g => g.machines.length);
    return {
      company: c,
      servers,
      count: servers.reduce((n, g) => n + g.machines.length, 0)
    };
  }).filter(g => g.servers.length);
}

function vcenterHierarchyView(rows, query) {
  const groups = vcenterTree(rows, query);
  const total = groups.reduce((n, g) => n + g.count, 0);
  const hosts = groups.reduce((n, g) => n + g.servers.length, 0);
  if (!groups.length) return empty(t('رکوردی یافت نشد', 'No records found'));
  return groups.map((g, i) => `
    <div class="glass card vcenter-company" style="--i:${i}">
      <div class="list-item vcenter-company-head" data-act="vcenterCompany" data-id="${esc(g.company)}">
        <div class="avatar">▣</div>
        <div class="col" style="flex:1">
          <span class="item-title">${esc(g.company || t('بدون شرکت', 'Unassigned'))}</span>
          <span class="item-sub">${g.servers.length} ESXi • ${g.count} ${t('ماشین مجازی', 'VMs')}</span>
        </div>
        ${canAdminRole() ? `<button class="chip" data-act="vcenterAdd" data-company="${esc(g.company)}" data-server="" title="${t('افزودن ماشین مجازی', 'Add VM')}">+</button>` : ''}
        <span class="tag">${expandedVcenterCompany === g.company ? '▾' : '▸'}</span>
      </div>
      ${expandedVcenterCompany === g.company ? g.servers.map(h => `
        <div class="vcenter-esxi">
          <div class="row">
            <span class="primary mono vcenter-esxi-ip">${esc(h.ip || t('بدون ESXi', 'No ESXi host'))}</span>
            <span class="spacer"></span>
            <span class="muted">${h.machines.length} VM</span>
            ${canAdminRole() ? `<button class="chip" data-act="vcenterAdd" data-company="${esc(g.company || '')}" data-server="${esc(h.server)}" title="${t('افزودن ماشین مجازی', 'Add VM')}">+</button>` : ''}
          </div>
          ${h.server && h.server !== h.ip ? `<div class="dim" style="font-size:10px">Excel: ${esc(h.server)}</div>` : ''}
          ${h.machines.map(vm => `
            <div class="vcenter-vm" data-act="copy" data-id="${esc(vm.ip || '')}">
              <span class="mono primary">${esc(vm.ip || '—')}</span>
              <span>${esc(vm.name || '')}</span>
              <span class="dim">${esc([vm.service, vm.rdpPort, vm.status].filter(x => x && x !== '-').join(' • '))}</span>
              ${canAdminRole() ? `<button class="chip" data-act="openedit" data-key="vcenters" data-id="${esc(vm.id)}">${t('ویرایش', 'Edit')}</button>
              <button class="chip" data-act="delitem" data-key="vcenters" data-id="${esc(vm.id)}">${t('حذف', 'Delete')}</button>` : ''}
            </div>`).join('')}
        </div>`).join('') : ''}
    </div>`).join('') +
    `<div class="row"><div class="muted" style="flex:1">${groups.length} ${t('شرکت', 'companies')} • ${hosts} ESXi • ${total} ${t('ماشین مجازی', 'VMs')}</div></div>`;
}

function inventoryView() {
  const tab = state.tab.inventory || 0;
  const tabs = [[0, t('IP', 'IP')], [1, 'vCenter'], [2, 'Rahkaran']];
  const key = ['ips', 'vcenters', 'rahkaran'][tab];
  const q = state.q.inventory || '';
  const allRows = state.data[key] || [];
  const items = allRows.filter(x => matches(x, q)).slice().sort(byIp('ip'));
  return `
    ${isCreator() ? `<div class="glass card feature-card creator-entry" data-act="go" data-id="ardakan">
      <div class="feature-head"><div class="feature-icon">🏭</div>
        <div style="flex:1"><div class="feature-title">${t('مجتمع فولاد اردکان', 'Ardakan Steel Complex')}</div>
          <div class="feature-desc">${t('آرشیو عملیاتی کارخانه: سرورها، سوییچ‌ها، دوربین‌ها، رک‌ها، داخلی‌ها و خطوط — فقط سازنده', 'Factory operations archive: servers, switches, cameras, racks, extensions and lines — Creator only')}</div></div></div>
      <div class="feature-chips"><span class="tag">${t('فقط سازنده', 'Creator only')}</span>
        <span class="tag">${state.ardakan ? num(state.ardakan.totalRows) : '…'} ${t('رکورد', 'records')}</span></div>
    </div>` : ''}
    <div class="chips">${tabs.map(([i, label]) => `<button class="chip ${tab === i ? 'active' : ''}" data-act="tab" data-key="inventory" data-id="${i}">${label}</button>`).join('')}</div>
    ${searchInput('inventory', t('جستجو در موجودی…', 'Search inventory…'))}
    ${tab === 1 ? vcenterHierarchyView(allRows, q) : `
    <div class="row"><div class="muted" style="flex:1">${num(items.length)} ${t('رکورد', 'records')}</div>
      ${canAdminRole() ? `<button class="btn" data-act="openedit" data-key="${key}">+ ${t('افزودن', 'Add')}</button>` : ''}</div>
    ${items.length ? items.slice(0, 300).map((x, i) => `
      <div class="list-item" style="--i:${i}" data-act="copy" data-id="${esc(x.ip || '')}">
        <div class="avatar">▦</div><div class="col" style="flex:1">
          <span class="item-title mono">${esc(x.ip || x.name || x.companyName || '')}</span>
          <span class="item-sub">${esc(x.site || x.vcenter || x.companyName || '')} • ${esc(x.computerName || x.service || x.rdpPort || '')}</span>
        </div><span class="tag">${esc(x.type || x.status || '')}</span>
        ${canAdminRole() ? `<button class="chip" data-act="openedit" data-key="${key}" data-id="${esc(x.id)}">${t('ویرایش', 'Edit')}</button>
        <button class="chip" data-act="delitem" data-key="${key}" data-id="${esc(x.id)}">${t('حذف', 'Delete')}</button>` : ''}
      </div>`).join('') : empty(t('رکوردی یافت نشد', 'No records found'))}`}`;
}
/* ------------------------------------------------------------ Ardakan view
   Mirrors the Android ArdakanScreen: overview, sections, global search,
   credential masking. Data comes from ./ardakan-data.json (build artefact). */
function ardNorm(s) {
  return String(s == null ? '' : s)
    .replace(/[\u200c\u200d\u200e\u200f]/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\u06f0-\u06f9]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[\u0660-\u0669]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/\s+/g, ' ').trim().toLowerCase();
}
function ardRows(section) {
  return (section.groups || []).reduce((n, g) => n + (g.rows || []).length, 0);
}
function ardMask(value) {
  return '•'.repeat(Math.min(12, Math.max(4, String(value || '').length)));
}
function ardMatches(row, q) {
  const nq = ardNorm(q);
  if (!nq) return true;
  const blob = ardNorm((row || []).join(' '));
  return nq.split(' ').every(tok => !tok || blob.includes(tok));
}
function ardCopyIdx(value) {
  return state.ardCopy.push(String(value == null ? '' : value)) - 1;
}
function ardValue(col, value) {
  const hidden = col.sensitive && !state.ardReveal;
  return `<span class="ard-v ${col.mono ? 'mono' : ''} ${hidden ? 'warn' : ''}" style="flex:1;word-break:break-word;cursor:pointer"
      data-act="ardcopy" data-id="${ardCopyIdx(value)}" title="${esc(t('کپی', 'Copy'))}">${esc(hidden ? ardMask(value) : value)}</span>`;
}
function ardRecord(section, row) {
  const pairs = [];
  (section.columns || []).forEach((col, i) => {
    const value = row[i] == null ? '' : String(row[i]);
    if (value.trim()) pairs.push([col, value]);
  });
  if (!pairs.length) return '';
  const head = pairs[0], rest = pairs.slice(1);
  const headHidden = head[0].sensitive && !state.ardReveal;
  return `<div class="glass ard-record">
    <div class="row" style="align-items:flex-start">
      <span class="ard-v ${head[0].mono ? 'mono' : ''} ${headHidden ? 'warn' : ''}"
        style="flex:1;font-weight:600;font-size:13px;word-break:break-word">${esc(headHidden ? ardMask(head[1]) : head[1])}</span>
      <button class="chip ard-copy" data-act="ardcopy" data-id="${ardCopyIdx(head[1])}" title="${esc(t('کپی', 'Copy'))}">⧉</button>
    </div>
    ${rest.map(([col, value]) => `<div class="row" style="align-items:flex-start;margin-top:4px">
      <span class="ard-k">${esc(t(col.fa, col.en))}</span>${ardValue(col, value)}
    </div>`).join('')}
  </div>`;
}
function ardOverview(data) {
  const meta = data.meta || {};
  return `<div class="glass card">
    <div class="row" style="align-items:center">
      <div class="ard-logo">ASCO</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:16px">${esc(t(meta.site || '', meta.siteEn || meta.site || ''))}</div>
        <div class="mono dim" style="font-size:11px">${esc(meta.domain || '')}</div>
      </div>
      <div style="text-align:end">
        <div class="ok" style="font-size:22px;font-weight:700">${num(data.totalRows || 0)}</div>
        <div class="dim" style="font-size:10px">${t('رکورد', 'records')}</div>
      </div>
    </div>
    <div class="row" style="margin-top:10px;align-items:flex-start">
      <span class="warn" style="font-size:11px;line-height:1.7">🔒 ${t('این آرشیو فقط برای سازنده قابل مشاهده است و در ابر همگام نمی‌شود.', 'This archive is visible to the Creator only and is never synced.')}</span>
    </div>
  </div>
  <div class="ard-grid">${(data.sections || []).map(s => `<div class="glass ard-tile" data-act="ardsection" data-id="${esc(s.id)}">
    <div class="primary" style="font-size:19px;font-weight:700">${num(ardRows(s))}</div>
    <div class="dim" style="font-size:11px;line-height:1.5">${esc(t(s.fa, s.en))}</div>
  </div>`).join('')}</div>
  <div class="glass card"><h3 class="primary">${t('شناسنامه شبکه', 'Network identity')}</h3>
    ${(data.profile || []).map(f => `<div class="row" style="margin-top:6px;align-items:flex-start">
      <span class="ard-k">${esc(t(f.fa, f.en))}</span>
      <span class="mono" style="flex:1;font-size:12px;word-break:break-word">${esc(f.value)}</span>
    </div>`).join('')}</div>`;
}
function ardSectionView(section) {
  const note = t(section.noteFa, section.noteEn);
  const groups = (section.groups || []).map(g => {
    const head = (section.groups || []).length > 1
      ? `<div class="ard-group"><span class="primary">•</span> ${esc(t(g.fa, g.en))}
          <span class="dim">(${num((g.rows || []).length)})</span></div>`
      : '';
    return head + (g.rows || []).map(r => ardRecord(section, r)).join('');
  }).join('');
  return `<div class="row" style="align-items:center;margin-bottom:6px">
      <span style="flex:1;font-weight:700;font-size:14px">${esc(t(section.fa, section.en))}</span>
      <span class="dim" style="font-size:11px">${num(ardRows(section))} ${t('رکورد', 'rows')}</span>
    </div>
    ${note ? `<div class="glass ard-note">${esc(note)}</div>` : ''}
    ${groups || empty(t('رکوردی یافت نشد', 'No records'))}`;
}
function ardSearchView(data, q) {
  const hits = [];
  const limit = 300;
  outer:
  for (const section of data.sections || []) {
    for (const group of section.groups || []) {
      for (const row of group.rows || []) {
        if (ardMatches(row, q)) {
          hits.push([section, row]);
          if (hits.length >= limit) break outer;
        }
      }
    }
  }
  if (!hits.length) return empty(t(`نتیجه‌ای برای «${q}» پیدا نشد`, `No results for “${q}”`));
  return `<div class="dim" style="font-size:11px;margin-bottom:8px">${num(hits.length)} ${t('نتیجه در همه بخش‌ها', 'results across all sections')}</div>`
    + hits.map(([section, row]) => `<div class="ard-hit-label primary">${esc(t(section.fa, section.en))}</div>${ardRecord(section, row)}`).join('');
}
function ardakanView() {
  if (!isCreator()) return creatorDenied();
  state.ardCopy = [];
  const data = state.ardakan;
  if (!data) {
    loadArdakan().then(render);
    return `<div class="glass card panel">
      <h2>🏭 ${t('در حال خواندن آرشیو مجتمع…', 'Loading the complex archive…')}</h2>
      <div class="muted">${t('داده‌ها از فایل‌های اکسل کارخانه استخراج شده‌اند.', 'The data was extracted from the factory spreadsheets.')}</div>
    </div>`;
  }
  const q = state.q.ardakan || '';
  const section = (data.sections || []).find(s => s.id === state.ardakanSection) || null;
  return `<div class="row" style="gap:8px;align-items:center">
      <div style="flex:1;min-width:0"><input class="field" data-input="ardakan" value="${esc(q)}"
        placeholder="${esc(t('جستجوی IP، نام دستگاه، محل، داخلی…', 'Search IP, device, location, extension…'))}"></div>
      <button class="chip ${state.ardReveal ? 'active' : ''}" data-act="ardreveal">${state.ardReveal ? '👁' : '🔒'} ${t('رمزها', 'Secrets')}</button>
    </div>
    <div class="chips" style="margin-top:8px">
      <button class="chip ${!q && !section ? 'active' : ''}" data-act="ardhome">${t('نمای کلی', 'Overview')}</button>
      ${(data.sections || []).map(s => `<button class="chip ${!q && section && section.id === s.id ? 'active' : ''}"
        data-act="ardsection" data-id="${esc(s.id)}">${esc(t(s.fa, s.en))} • ${num(ardRows(s))}</button>`).join('')}
    </div>
    ${q ? ardSearchView(data, q) : section ? ardSectionView(section) : ardOverview(data)}`;
}
function phoneView() {
  const q = state.q.phone || '';
  const items = (state.data.phone || []).filter(x => matches(x, q));
  return `${searchInput('phone', t('جستجو: نام، شماره، پست…', 'Search name, number, position…'))}
    <div class="row"><div class="muted" style="flex:1">${num(items.length)} ${t('مخاطب', 'contacts')}</div>
      <button class="btn" data-act="openedit" data-key="phone">+ ${t('جدید', 'New contact')}</button></div>
    ${items.length ? items.map((x, i) => `
      <div class="list-item" style="--i:${i}" data-act="call" data-id="${esc(x.mobile || x.phone || '')}">
        <div class="avatar">☎</div><div class="col" style="flex:1">
          <span class="item-title">${esc(x.name)}</span>
          <span class="item-sub">${esc(x.position || '')} ${x.extension ? '• ' + esc(x.extension) : ''}</span>
        </div><span class="tag mono">${esc(x.mobile || x.phone || '')}</span>
        <button class="chip" data-act="openedit" data-key="phone" data-id="${esc(x.id)}">${t('ویرایش', 'Edit')}</button>
        <button class="chip" data-act="delitem" data-key="phone" data-id="${esc(x.id)}">${t('حذف', 'Delete')}</button>
      </div>`).join('') : empty(t('مخاطبی یافت نشد', 'No contacts found'))}`;
}
function academyView() {
  const q = state.q.academy || '';
  const onlyFav = state.tab.academyFav || false;
  const items = state.refs.filter(x =>
    (!state.category || x.category === state.category) &&
    (!onlyFav || state.favorites.has(x.title)) && matches({ ...x, title: x.title + ' ' + (x.titleEn || ''), subtitle: (x.subtitle || '') + ' ' + (x.subtitleEn || '') }, q));
  return `
    <div class="glass card course-card" data-act="go" data-id="itacademy">
      <div class="course-badge">🎓</div>
      <div><strong>${t('آکادمی IT', 'IT Academy')}</strong>
        <div class="muted">${t('۱۲ دسته • ۱۹۵ مقاله عیب‌یابی • کتابخانه فرمان • اسکریپت PowerShell • ابزار MSC',
                            '12 categories • 195 troubleshooting articles • command library • PowerShell scripts • MSC tools')}</div></div>
    </div>
    <div class="glass card course-card" data-act="go" data-id="course">
      <div class="course-badge">📘</div>
      <div><strong>${t('دوره Network+', 'Network+ Course')}</strong>
        <div class="muted">${t('۳۱ درس کامل • ۵۹ شکل از جزوه • تاریخچه، OSI، کابل‌ها، IPv4، Subnetting، DNS',
                            '31 full lessons • 59 figures • history, OSI, cables, IPv4, subnetting, DNS')}</div></div>
    </div>
    <div class="glass card">
      <h2>◈ ${t('آکادمی شبکه', 'Network Academy')}</h2>
      <div class="muted">${num(state.refs.length)} ${t('مطلب مرجع', 'reference guides')} • ${num(CATEGORIES.length - 1)} ${t('رشته', 'disciplines')}</div>
    </div>
    <div class="chips">
      <button class="chip ${!state.category && !onlyFav ? 'active' : ''}" data-act="cat" data-id="">${t('همه', 'All')}</button>
      <button class="chip ${onlyFav ? 'active' : ''}" data-act="favtab">★ ${t('علاقهمندیها', 'Favorites')}</button>
      ${CATEGORIES.slice(1).map(([slug, fa, en]) => `
        <button class="chip ${state.category === slug ? 'active' : ''}" data-act="cat" data-id="${slug}">${t(fa, en)}</button>`).join('')}
    </div>
    ${searchInput('academy', t('جستجو در دستورات و کیووردها…', 'Search commands and keywords…'))}
    <div class="muted">${num(items.length)} ${t('نتیجه', 'results')}</div>
    ${items.length ? items.map((x, i) => `
      <div class="list-item" style="--i:${i}" data-act="article" data-id="${esc(x.title)}">
        <div class="avatar">${x.category === 'cmd-commands' ? '›_' : x.category === 'cpl-commands' ? '▤' : x.category === 'keywords' ? '#' : '◈'}</div>
        <div class="col" style="flex:1">
          <span class="item-title">${esc(refTitle(x))}</span><span class="item-sub">${esc(refSubtitle(x))}</span>
        </div>
        <button class="star ${state.favorites.has(x.title) ? 'on' : ''}" data-act="fav" data-id="${esc(x.title)}">★</button>
      </div>`).join('') : empty(t('مطلبی یافت نشد', 'No guides found'))}`;
}
function helpdeskView() {
  const tab = state.tab.helpdesk || 0;
  const tabs = [
    [0, t('دانشنامه', 'Knowledge')], [1, t('تیکتها', 'Tickets')],
    [2, t('گزارش', 'Reports')], [3, t('عیبیابی شبکه', 'Diagnostics')]
  ];
  let body = '';
  if (tab === 0) {
    const q = state.q.kb || '';
    const items = (state.data.cheats || []).filter(x => matches(x, q));
    body = `${searchInput('kb', t('جستجو در دانشنامه…', 'Search knowledge base…'))}
      <div class="muted">${num(items.length)} ${t('مطلب', 'guides')}</div>
      ${items.length ? items.map((x, i) => `
        <div class="list-item" style="--i:${i}" data-act="article" data-id="${esc(x.title)}">
          <div class="avatar">◈</div><div class="col" style="flex:1">
            <span class="item-title">${esc(refTitle(x))}</span><span class="item-sub">${esc(refSubtitle(x))}</span>
          </div><span class="tag">${esc(catLabel(x.category))}</span>
        </div>`).join('') : empty(t('مطلبی یافت نشد', 'No guides found'))}`;
  } else if (tab === 1) {
    const tickets = (state.data.tickets || []).slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    body = `<div class="muted">${num(tickets.length)} ${t('تیکت', 'tickets')}</div>
      ${tickets.length ? tickets.map((x, i) => {
        const sla = slaOf(x);
        return `<div class="list-item" style="--i:${i}" data-act="ticket" data-id="${esc(x.id)}">
          <div class="avatar">◉</div><div class="col" style="flex:1">
            <span class="item-title">${esc(refTitle(x))}</span>
            <span class="item-sub">${esc(x.displayNo || ('T-' + x.ticketNo))} • ${esc(x.site || '')} • ${esc(x.assigneeId || '')}</span>
          </div><span class="tag ${(x.priority || 'p3').toLowerCase()}">${esc(x.priority || 'P3')}</span>
          <span class="${sla.cls}" style="font-size:11px">${sla.label}</span>
        </div>`;
      }).join('') : empty(t('تیکتی یافت نشد', 'No tickets found'))}`;
  } else if (tab === 3) {
    body = diagnosticsView();
  } else {
    const tickets = state.data.tickets || [];
    const resolved = tickets.filter(x => x.resolvedAt);
    const mttr = resolved.length ? Math.round(resolved.reduce((a, x) => a + (x.resolvedAt - x.createdAt), 0) / resolved.length / 60000) : 0;
    const breached = tickets.filter(x => slaOf(x).cls === 'bad').length;
    const byCat = Object.entries(tickets.reduce((m, x) => (m[x.category || 'general'] = (m[x.category || 'general'] || 0) + 1, m), {}))
      .sort((a, b) => b[1] - a[1]).slice(0, 8);
    body = `<div class="kpis">
        <div class="glass kpi"><strong class="primary">${num(tickets.length)}</strong><span>${t('همه تیکتها', 'Total')}</span></div>
        <div class="glass kpi"><strong class="ok">${num(resolved.length)}</strong><span>${t('حلشده', 'Resolved')}</span></div>
        <div class="glass kpi"><strong class="bad">${num(breached)}</strong><span>${t('نقض SLA', 'Breached')}</span></div>
      </div>
      <div class="glass card"><h2>${t('MTTR (دقیقه)', 'MTTR (min)')}</h2><div class="primary" style="font-size:24px;font-weight:800">${num(mttr)}</div></div>
      <div class="glass card"><h2>${t('پرتکرارترینها', 'Top categories')}</h2>
        ${byCat.map(([k, v], i) => `<div class="row" style="margin:6px 0"><span style="width:90px;font-size:11px">${esc(catLabel(k))}</span>
          <div class="progress" style="flex:1"><i style="width:${Math.round(v * 100 / (byCat[0]?.[1] || 1))}%"></i></div>
          <span class="muted">${num(v)}</span></div>`).join('')}
      </div>`;
  }
  return `<div class="chips">${tabs.map(([i, label]) => `<button class="chip ${tab === i ? 'active' : ''}" data-act="tab" data-key="helpdesk" data-id="${i}">${label}</button>`).join('')}</div>${body}`;
}
function favoritesView() {
  const favs = state.refs.filter(x => state.favorites.has(x.title));
  return `<div class="glass card"><h2>★ ${t('مقالات برگزیده', 'Favorite guides')}</h2></div>
    ${favs.length ? favs.map((x, i) => `<div class="list-item" style="--i:${i}" data-act="article" data-id="${esc(x.title)}">
      <div class="avatar">★</div><div class="col" style="flex:1"><span class="item-title">${esc(refTitle(x))}</span>
      <span class="item-sub">${esc(refSubtitle(x))}</span></div>
      <button class="star on" data-act="fav" data-id="${esc(x.title)}">★</button></div>`).join('') : empty(t('از آکادمی یک مطلب را ستارهدار کنید', 'Star a guide in Academy'))}
    <div class="hr"></div>
    <div class="glass card"><h2>${t('یادداشتهای من', 'My notes')}</h2>
      <input class="field" data-input="note" value="${esc(state.q.note || '')}" placeholder="${t('یادداشت تازه…', 'New note…')}">
      <button class="btn" data-act="addnote">+ ${t('ذخیره', 'Save')}</button>
      <div class="hr"></div>
      ${state.notes.length ? state.notes.map((n, i) => `<div class="row" style="margin:6px 0">
        <span style="flex:1;font-size:12px">${esc(n.text)}</span>
        <button class="star" data-act="delnote" data-id="${esc(n.id)}">✕</button></div>`).join('') : empty(t('یادداشتی ندارید', 'No notes yet'))}
    </div>`;
}
const DIAG_CATS = {
  LAYER1: ['لایه ۱ و کابل', 'Layer 1 & Cabling'],
  IP_DHCP: ['IP و DHCP', 'IP & DHCP'],
  DNS: ['DNS و نامگذاری', 'DNS'],
  ROUTING: ['مسیریابی و دروازه', 'Routing'],
  SWITCHING: ['سوئیچینگ و VLAN', 'Switching'],
  WIRELESS: ['وایرلس', 'Wireless'],
  FIREWALL: ['فایروال و امنیت', 'Firewall'],
  PERFORMANCE: ['عملکرد و QoS', 'Performance'],
  SERVER: ['سرورها و سرویسها', 'Servers'],
  VIRTUAL: ['مجازیسازی و vCenter', 'Virtualization'],
  VOICE: ['صدا و VoIP', 'Voice'],
  PRINTER: ['پرینترها', 'Printers'],
  SECURITY: ['حوادث امنیتی', 'Security'],
  MONITOR: ['مانیتورینگ و لاگ', 'Monitoring']
};
function diagCatName(code) {
  const c = DIAG_CATS[code];
  return c ? t(c[0], c[1]) : code;
}

function diagnosticsView() {
  const problems = state.diagnostics || [];
  const cat = state.q.diagCat || '';
  const q = state.q.diagQ || '';
  const visible = problems.filter(p =>
    (!cat || p.category === cat) &&
    (!q || JSON.stringify(p).toLowerCase().includes(q.toLowerCase()))
  );
  return `<div class="chips">
      <button class="chip ${!cat ? 'active' : ''}" data-act="diagcat" data-id="">${t('همه', 'All')}</button>
      ${Object.keys(DIAG_CATS).map(code => `<button class="chip ${cat === code ? 'active' : ''}" data-act="diagcat" data-id="${code}">${diagCatName(code)}</button>`).join('')}
    </div>
    ${searchInput('diagQ', t('جستجو در سناریوها…', 'Search scenarios…'))}
    <div class="muted">${num(visible.length)} ${t('سناریو', 'scenarios')}</div>
    ${visible.map((p, i) => `<div class="list-item" style="--i:${i}" data-act="problem" data-id="${esc(p.id)}">
      <div class="avatar">${p.severity === 'CRITICAL' || p.severity === 'HIGH' ? '⚠' : '◉'}</div>
      <div class="col" style="flex:1">
        <span class="item-title">${esc(p.id)} — ${esc(t(p.title.fa, p.title.en))}</span>
        <span class="item-sub">${esc(diagCatName(p.category))} • ${p.steps.length} ${t('مرحله', 'steps')}</span>
      </div>
      <span class="tag ${p.severity === 'HIGH' ? 'p2' : 'p3'}">${esc(p.severity)}</span>
    </div>`).join('') || empty(t('سناریویی یافت نشد', 'No scenarios found'))}`;
}

function problemModal() {
  const p = (state.diagnostics || []).find(x => x.id === state.problemId);
  if (!p) return '';
  const list = (items) => items.map(x => `<li style="margin:4px 0">${esc(t(x.fa, x.en))}</li>`).join('');
  return `<div class="modal-back" data-act="closeproblem">
    <div class="modal" data-stop="1">
      <div class="modal-head"><button class="icon-btn" data-act="closeproblem">✕</button>
        <span class="tag">${esc(diagCatName(p.category))}</span><span class="spacer"></span><span class="tag p2">${esc(p.severity)}</span></div>
      <h2>${esc(p.id)} — ${esc(t(p.title.fa, p.title.en))}</h2>
      <div class="hr"></div><h3>${t('علائم', 'Symptoms')}</h3><ul>${list(p.symptoms)}</ul>
      <div class="hr"></div><h3>${t('علل احتمالی', 'Likely causes')}</h3><ul>${list(p.causes)}</ul>
      <div class="hr"></div><h3>${t('مراحل عیبیابی', 'Resolution steps')}</h3><ol>${list(p.steps)}</ol>
      ${p.commands.length ? `<div class="hr"></div><h3>${t('دستورات', 'Commands')}</h3><div class="cmd">${esc(p.commands.join('\n'))}</div>` : ''}
    </div></div>`;
}

function usersView() {
  if (state.user?.role !== 'CREATOR' && state.user?.role !== 'ADMIN') {
    return empty(t('فقط Creator و Admin میتوانند کاربران را مدیریت کنند.', 'Only Creator and Admin can manage users.'));
  }
  const users = (state.data.users || []).filter(u => u.username !== 'kourosh');
  return `<div class="glass card">
      <h2>👤 ${t('مدیریت کاربران', 'User management')}</h2>
      <div class="muted">${t('تغییر پسورد و حذف کاربر توسط Creator', 'Password change and deletion by Creator')}</div>
      <div class="hr"></div>
      <div class="muted">${t('رمز Creator برای عملیات روی سایر کاربران لازم است.', 'Creator password is required for actions on other users.')}</div>
      <input class="field" data-input="actorPass" type="password" value="${esc(state.q.actorPass || '')}" placeholder="${t('رمز Creator', 'Creator password')}">
      ${isCreator() ? `<button class="btn solid" data-act="go" data-id="creator">🛡 ${t('کنسول سازنده', 'Open Creator Console')}</button>` : ''}
      <button class="btn" data-act="openusers">${t('مدیریت و لاگها', 'Manage & audit')}</button>
    </div>
    ${users.map((u, i) => `<div class="list-item" style="--i:${i}">
      <div class="avatar">👤</div><div class="col" style="flex:1">
        <span class="item-title">${esc(u.fullName || u.username)}</span>
        <span class="item-sub">@${esc(u.username)} • ${esc(u.role)}</span></div>
      ${state.user?.role === 'CREATOR' ? `<button class="chip" data-act="userpass" data-id="${esc(u.username)}">${t('پسورد', 'Password')}</button>
      <button class="chip" data-act="userdelete" data-id="${esc(u.username)}">${t('حذف', 'Delete')}</button>` : ''}
    </div>`).join('')}`;
}

function toolsView() {
  const ip = state.q.calcIp || '192.168.1.10';
  const mask = state.q.calcMask || '24';
  let result = '';
  const parts = ip.split('.').map(Number);
  const bits = parseInt(mask, 10);
  if (parts.length === 4 && parts.every(n => n >= 0 && n < 256) && bits >= 0 && bits <= 32) {
    const ipNum = ((parts[0]<<24) >>> 0) + (parts[1]<<16) + (parts[2]<<8) + parts[3];
    const maskNum = bits === 0 ? 0 : (0xFFFFFFFF << (32 - bits)) >>> 0;
    const net = (ipNum & maskNum) >>> 0;
    const hosts = bits >= 31 ? (bits === 31 ? 1 : 1) : Math.pow(2, 32 - bits) - 2;
    const oct = n => [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.');
    result = `<div class="cmd">Network : ${oct(net)}
Mask    : ${oct(maskNum)} (/${bits})
Hosts   : ${num(hosts)}
Range   : ${oct(net + 1)} – ${oct((net | (~maskNum >>> 0)) - 1)}</div>`;
  }
  return `<div class="glass card">
      <h2>⌘ ${t('ماشینحساب سابنت', 'Subnet calculator')}</h2>
      <input class="field" data-input="calcIp" value="${esc(ip)}" placeholder="IP">
      <input class="field" data-input="calcMask" value="${esc(mask)}" placeholder="CIDR /24">
      ${result || `<div class="muted">${t('IP و ماسک معتبر وارد کنید.', 'Enter a valid IP and mask.')}</div>`}
    </div>
    <div class="glass card">
      <h2>${t('پهنای باند', 'Bandwidth')}</h2>
      <div class="muted">${t('۱۰۰Mbps ≈ ۱۲.۵MB/s • ۱Gbps ≈ ۱۲۵MB/s', '100Mbps ≈ 12.5MB/s • 1Gbps ≈ 125MB/s')}</div>
    </div>`;
}

function courseLessons() {
  return (state.course && state.course.lessons) || [];
}
function lessonTitle(l) { return state.lang === 'fa' ? l.fa : l.en; }
function lessonSum(l) { return state.lang === 'fa' ? l.sum_fa : l.sum_en; }

function courseView() {
  const all = courseLessons();
  if (!all.length) return empty(t('محتوای دوره در دسترس نیست.', 'Course content is unavailable.'));
  const q = (state.q.course || '').trim();
  const list = all.filter(l => !q || [l.fa, l.en, l.sum_fa, l.sum_en,
    (l.body_fa || []).join(' '), (l.body_en || []).join(' '),
    (l.keys_fa || []).join(' '), (l.keys_en || []).join(' ')].join(' ').toLowerCase().includes(q.toLowerCase()));
  return `
    <div class="glass card">
      <h2>📘 ${t('دوره Network+', 'Network+ Course')}</h2>
      <div class="muted">${num(all.length)} ${t('درس', 'lessons')} • ${t('منبع: جزوه Network+ تابستان ۲۰۲۳', 'Source: Network+ / Summer 2023 notes')}</div>
    </div>
    ${searchInput('course', t('جستجو در درس‌ها و کلیدواژه‌ها…', 'Search lessons and keywords…'))}
    <div class="muted">${num(list.length)} ${t('نتیجه', 'results')}</div>
    ${list.length ? list.map(l => {
      const i = all.indexOf(l);
      return `<div class="list-item lesson-row" style="--i:${i}" data-act="lesson" data-id="${i}">
        <div class="avatar">${num(i + 1)}</div>
        <div class="col" style="flex:1">
          <span class="item-title">${esc(lessonTitle(l))}</span>
          <span class="item-sub">${esc(lessonSum(l))}</span>
        </div>
        ${(l.figures || []).length ? `<span class="fig-count">▣ ${num((l.figures || []).length)}</span>` : ''}
      </div>`;
    }).join('') : empty(t('درسی با این جستجو پیدا نشد.', 'No lesson matches this search.'))}`;
}

function lessonView() {
  const all = courseLessons();
  const i = state.lesson;
  const l = all[i];
  if (!l) { state.lesson = null; return courseView(); }
  const fa = state.lang === 'fa';
  const body = fa ? (l.body_fa || []) : (l.body_en || []);
  const keys = fa ? (l.keys_fa || []) : (l.keys_en || []);
  return `
    <div class="glass card">
      <div class="row" style="align-items:center;gap:8px">
        <button class="chip" data-act="lessonback">‹ ${t('بازگشت', 'Back')}</button>
        <div class="muted">${t('درس', 'Lesson')} ${num(i + 1)} / ${num(all.length)}</div>
      </div>
      <h2 style="margin-top:8px">${esc(lessonTitle(l))}</h2>
      <div class="primary">${esc(lessonSum(l))}</div>
    </div>
    ${body.map(p => `<div class="glass card lesson-para">${esc(p)}</div>`).join('')}
    ${keys.length ? `<div class="glass card">
      <h2>${t('کلیدواژه‌های درس', 'Key points')}</h2>
      ${keys.map(k => `<div class="key-line">• ${esc(k)}</div>`).join('')}
    </div>` : ''}
    ${(l.figures || []).length ? `<h2>${t('شکل‌های درس', 'Figures')}</h2>
      ${(l.figures || []).map(f => `<a class="figure-wrap" href="./netplus/${esc(f)}" target="_blank" rel="noopener">
        <img class="figure" loading="lazy" src="./netplus/${esc(f)}" alt="${esc(f)}"></a>`).join('')}` : ''}
    <div class="row" style="margin-top:12px">
      <button class="btn" data-act="lesson" data-id="${i - 1}" ${i <= 0 ? 'disabled' : ''}>‹ ${t('قبلی', 'Prev')}</button>
      <button class="btn" data-act="lesson" data-id="${i + 1}" ${i >= all.length - 1 ? 'disabled' : ''}>${t('بعدی', 'Next')} ›</button>
    </div>`;
}

function searchView() {
  const q = state.q.global || '';
  const groups = [];
  if (q.trim()) {
    const add = (label, icon, items, titleOf, subOf, act) => {
      const found = items.filter(x => matches(x, q)).slice(0, 10);
      if (found.length) groups.push([label, icon, found, titleOf, subOf, act]);
    };
    add(t('سرورها', 'Servers'), '▣', state.data.servers || [], x => x.name, x => `${x.ip} • ${x.site}`, 'copy');
    add(t('دفتر تلفن', 'Phonebook'), '☎', state.data.phone || [], x => x.name, x => x.mobile || x.phone, 'call');
    add(t('آکادمی', 'Academy'), '◈', state.refs, refTitle, refSubtitle, 'article');
    add(t('دانشنامه', 'Knowledge'), '◈', state.data.cheats || [], refTitle, refSubtitle, 'article');
    add(t('موجودی IP', 'IP inventory'), '▦', state.data.ips || [], x => x.ip, x => `${x.site} • ${x.computerName}`, 'copy');
    add(t('Rahkaran'), '▤', state.data.rahkaran || [], x => x.companyName, x => x.ip, 'copy');
    add(t('تیکتها', 'Tickets'), '◉', state.data.tickets || [], x => x.title, x => x.displayNo || ('T-' + x.ticketNo), 'ticket');
  }
  return `${searchInput('global', t('جستجو در همهی دادهها…', 'Search across all data…'))}
    ${q.trim() ? `<div class="muted">${num(groups.reduce((a, g) => a + g[2].length, 0))} ${t('نتیجه', 'results')}</div>` : empty(t('عبارتی وارد کنید', 'Type something to search'))}
    ${groups.map(([label, icon, items, titleOf, subOf, act], gi) => `
      <h2 style="margin-top:12px">${icon} ${label}</h2>
      ${items.map((x, i) => `<div class="list-item" style="--i:${i + gi}" data-act="${act}" data-id="${esc(titleOf(x))}">
        <div class="avatar">${icon}</div><div class="col" style="flex:1">
          <span class="item-title">${esc(titleOf(x))}</span><span class="item-sub">${esc(subOf(x) || '')}</span></div></div>`).join('')}`).join('')}`;
}
function settingsView() {
  return `
    <div class="glass card">
      <h2>${t('ظاهر', 'Appearance')}</h2>
      <div class="chips">${PALETTES.map(([id, fa, en]) => `<button class="chip ${state.palette === id ? 'active' : ''}" data-act="palette" data-id="${id}">${t(fa, en)}</button>`).join('')}</div>
      <div class="row"><span class="muted">${t('زبان', 'Language')}</span>
        <button class="chip ${state.lang === 'fa' ? 'active' : ''}" data-act="lang" data-id="fa">فارسی</button>
        <button class="chip ${state.lang === 'en' ? 'active' : ''}" data-act="lang" data-id="en">English</button></div>
      <div class="row"><span class="muted">${t('جلوههای صوتی', 'Sound effects')}</span>
        <button class="chip ${localStorage.getItem('netops.sound') !== '0' ? 'active' : ''}" data-act="sound">${t('روشن', 'On')}</button>
        <button class="chip ${localStorage.getItem('netops.sound') === '0' ? 'active' : ''}" data-act="soundoff">${t('خاموش', 'Off')}</button></div>
      <div class="dim" style="margin-top:-4px">${num(SOUND_CATALOG.length)} ${t('جلوهی منتخب Soundstripe (بدون فایل دارایی) — در غیاب فایل، صدا توسط Web Audio ساخته میشود.', 'curated Soundstripe entries (no bundled audio) — Web Audio cues are used until licensed files are installed.')}</div>
      <div class="hr"></div>
      <div class="row"><span class="muted">${t('شفافیت شیشه', 'Glass opacity')} ${Math.round(state.glass * 100)}%</span></div>
      <input type="range" min="10" max="95" value="${Math.round(state.glass * 100)}" data-input="glass" style="width:100%">
    </div>
    <div class="glass card">
      <h2>${t('نسخه و دادهها', 'Version & data')}</h2>
      <button class="btn ghost" data-act="selfpass">🔑 ${t('تغییر پسورد من', 'Change my password')}</button>
      <div class="hr"></div>
      ${isCreator() ? `<button class="btn solid" data-act="go" data-id="creator">🛡 ${t('کنسول سازنده', 'Creator Console')}</button><div class="hr"></div>` : ''}
      ${state.user?.role === 'ADMIN' ? `<button class="btn" data-act="openusers">👤 ${t('مدیریت کاربران', 'Users')}</button><div class="hr"></div>` : ''}
      <div class="muted">${t('نسخهی ابری', 'Cloud release')}: ${esc(state.release?.versionName || '—')} • ${esc(state.release?.notes || '')}</div>
      <div class="muted">${t('آخرین دریافت', 'Last sync')}: ${ago(JSON.parse(localStorage.getItem('netops.data') || '{}').ts)}</div>
      <div class="row wrap" style="margin-top:10px">
        <button class="btn" data-act="refresh">↻ ${t('دریافت مجدد', 'Refresh')}</button>
        <button class="btn ghost" data-act="cache">${t('پاک کردن کش', 'Clear cache')}</button>
        <button class="btn danger" data-act="logout">${t('خروج', 'Sign out')}</button>
      </div>
    </div>
    <div class="glass card"><h2>${t('آپدیت', 'Updates')}</h2>
      <div class="muted">${t('این نسخه وب است و بهصورت خودکار آپدیت میشود؛ نیاز به نصب APK نیست.', 'This is a web app and updates automatically — no APK install needed.')}</div>
    </div>`;
}

function editModal() {
  const target = state.editTarget;
  if (!target) return '';
  const fields = EDIT_FIELDS[target.collection] || [];
  return `<div class="modal-back" data-act="closeedit">
    <div class="modal" data-stop="1">
      <div class="modal-head"><button class="icon-btn" data-act="closeedit">✕</button>
        <h2>${target.id ? t('ویرایش', 'Edit') : t('افزودن', 'Add')} — ${esc(target.collection)}</h2></div>
      ${fields.map((f, i) => `<input class="field" data-input="edit_${f}" value="${esc(target.item[f] || '')}" placeholder="${esc(f)}">`).join('')}
      <button class="btn solid" data-act="saveedit">${t('ذخیره', 'Save')}</button>
    </div></div>`;
}

/* ---------------------------------------------------------------- modals */
function articleModal() {
  const x = state.article;
  if (!x) return '';
  return `<div class="modal-back" data-act="closemodal">
    <div class="modal" data-stop="1">
      <div class="modal-head">
        <button class="icon-btn" data-act="closemodal">✕</button>
        <span class="tag">${esc(catLabel(x.category))}</span>
        <span class="spacer"></span>
        <button class="star ${state.favorites.has(x.title) ? 'on' : ''}" data-act="fav" data-id="${esc(x.title)}">★</button>
      </div>
      <h2>${esc(refTitle(x))}</h2>
      ${refSubtitle(x) ? `<div class="muted">${esc(refSubtitle(x))}</div>` : ''}
      <div class="hr"></div>
      ${x.command ? `<div class="row"><span class="muted">${t('دستور / مرجع', 'Command / reference')}</span><span class="spacer"></span>
        <button class="chip" data-act="copy" data-id="${esc(x.command)}">⧉ ${t('کپی', 'Copy')}</button></div>
        <div class="cmd" style="margin-top:6px">${esc(x.command)}</div>
        ${/^https?:/.test(x.command) ? `<button class="btn solid" data-act="openlink" data-id="${esc(x.command)}">${t('باز کردن ویدیو / درس', 'Open video / lesson')}</button>` : ''}` : ''}
      ${refDescription(x) ? `<div class="hr"></div><div>${esc(refDescription(x))}</div>` : ''}
      ${x.tags ? `<div class="hr"></div><div class="dim"># ${esc(x.tags)}</div>` : ''}
    </div></div>`;
}
function ticketModal() {
  const x = state.ticket;
  if (!x) return '';
  const comments = (state.data.ticket_comments || []).filter(c => c.ticketId === x.id);
  const activity = (state.data.ticket_activity || []).filter(a => a.ticketId === x.id);
  const sla = slaOf(x);
  return `<div class="modal-back" data-act="closeticket">
    <div class="modal" data-stop="1">
      <div class="modal-head"><button class="icon-btn" data-act="closeticket">✕</button>
        <span class="tag ${(x.priority || 'p3').toLowerCase()}">${esc(x.priority || 'P3')}</span>
        <span class="spacer"></span><span class="${sla.cls}">${sla.label}</span></div>
      <h2>${esc(x.title)}</h2>
      <div class="muted">${esc(x.displayNo || ('T-' + x.ticketNo))} • ${esc(x.status || '')} • ${esc(x.site || '')} • ${esc(x.assigneeId || '')}</div>
      <div class="hr"></div><div>${esc(refDescription(x))}</div>
      <div class="hr"></div><h3>${t('پاسخها', 'Comments')} (${num(comments.length)})</h3>
      ${comments.map(c => `<div class="glass card" style="--i:0"><div class="row"><span class="primary">${esc(c.authorId)}</span>
        ${c.isInternal ? `<span class="tag warn">${t('داخلی', 'Internal')}</span>` : ''}<span class="spacer"></span><span class="dim">${ago(c.createdAt)}</span></div>
        <div style="margin-top:6px">${esc(c.body)}</div></div>`).join('') || empty(t('پاسخی نیست', 'No comments'))}
      <div class="hr"></div><h3>${t('تاریخچه', 'Activity')}</h3>
      ${activity.slice(-12).map(a => `<div class="row" style="font-size:11px;padding:3px 0"><span class="primary">${esc(a.action)}</span>
        <span class="muted">${esc(a.fromValue || '')} ${a.toValue ? '→ ' + esc(a.toValue) : ''}</span><span class="spacer"></span><span class="dim">${ago(a.createdAt)}</span></div>`).join('') || empty(t('رویدادی نیست', 'No activity'))}
    </div></div>`;
}

/* ---------------------------------------------------------------- users */
function usersModal() {
  if (!state.userModal || state.user?.role !== 'CREATOR') return '';
  const users = (state.data.users || []).filter(u => u.username !== 'kourosh');
  const logs = (state.data.audit_log || []).slice(0, 200);
  return `<div class="modal-back" data-act="closeusers">
    <div class="modal" data-stop="1">
      <div class="modal-head"><button class="icon-btn" data-act="closeusers">✕</button>
        <h2>${t('مدیریت کاربران و لاگها', 'Users & audit log')}</h2></div>
      <div class="chips">
        <button class="chip ${state.userTab === 0 ? 'active' : ''}" data-act="usertab" data-id="0">${t('کاربران', 'Users')}</button>
        <button class="chip ${state.userTab === 1 ? 'active' : ''}" data-act="usertab" data-id="1">${t('لاگ تغییرات', 'Audit log')}</button>
      </div>
      ${state.userTab === 0 ? `
        <div class="glass card"><div class="muted">${t('برای تغییر رمز یا حذف کاربر، ابتدا رمز Creator را وارد کنید.', 'Enter the Creator password before changing or deleting a user.')}</div>
          <input class="field" data-input="actorPass" type="password" value="${esc(state.q.actorPass || '')}" placeholder="${t('رمز Creator', 'Creator password')}">
        </div>
        ${users.map((u, i) => `<div class="list-item" style="--i:${i}">
          <div class="avatar">👤</div><div class="col" style="flex:1">
            <span class="item-title">${esc(u.fullName || u.username)}</span>
            <span class="item-sub">@${esc(u.username)} • ${esc(u.role)}</span></div>
          <button class="chip" data-act="userpass" data-id="${esc(u.username)}">${t('پسورد', 'Password')}</button>
          <button class="chip" data-act="userdelete" data-id="${esc(u.username)}">${t('حذف', 'Delete')}</button>
        </div>`).join('') || empty(t('کاربر دیگری نیست', 'No other users'))}` : `
        <div class="muted">${t('آخرین ۲۰۰ تغییر — کی، چه کاری و چه زمانی', 'Last 200 changes — who did what and when')}</div>
        ${logs.map((l, i) => `<div class="list-item" style="--i:${i}">
          <div class="avatar">✓</div><div class="col" style="flex:1">
            <span class="item-title">${esc(l.action)}</span>
            <span class="item-sub">${esc(l.actorId)} • ${esc(l.target || '')} ${l.detail ? '• ' + esc(l.detail) : ''}</span></div>
          <span class="dim">${ago(l.createdAt)}</span></div>`).join('') || empty(t('لاگی وجود ندارد', 'No audit entries'))}`}
    </div></div>`;
}

/* ------------------------------------------------------- creator console */
const CREATOR_TABS = [
  ['overview', '⌁', 'نمای کلی', 'Overview'],
  ['users', '👤', 'کاربران', 'Users'],
  ['access', '🔐', 'دسترسیها', 'Access'],
  ['roles', '▦', 'نقشها', 'Roles'],
  ['events', '◷', 'رویدادها', 'Event Viewer']
];
function creatorDenied() {
  return `<div class="glass card panel">
    <h2>🔒 ${t('دسترسی محدود', 'Restricted')}</h2>
    <div class="muted">${t('کنسول سازنده فقط برای نقش CREATOR قابل دسترسی است.', 'The Creator Console is available to the CREATOR role only.')}</div>
    <div style="margin-top:12px"><button class="btn" data-act="go" data-id="dashboard">${t('بازگشت به داشبورد', 'Back to dashboard')}</button></div>
  </div>`;
}
function creatorOnly(view) { return isCreator() ? view() : creatorDenied(); }
function userDisplayName(u) {
  return u?.display_name || u?.fullName || u?.name || u?.username || '—';
}
function isActiveUser(u) {
  if (u?.isActive !== undefined) return !!u.isActive;
  if (u?.is_active !== undefined) return !!u.is_active;
  if (u?.active !== undefined) return !!u.active;
  return true;
}
function isCreatorUser(u) { return u?.role === 'CREATOR' || u?.username === 'kourosh'; }
function allUsers() {
  return (state.data.users || []).slice()
    .sort((a, b) => String(a.username || '').localeCompare(String(b.username || '')));
}
function accessLabel(u) {
  const a = accessState(u);
  if (a.mode === 'inherit') return t('ارثبری از نقش', 'Inherit role');
  if (a.mode === 'none') return t('دسترسی صریح: هیچ', 'Custom: none');
  return a.list.join(', ');
}
function auditEvents() {
  return (state.data.audit_log || []).map(e => {
    const raw = e.createdAt;
    const ts = typeof raw === 'number' ? raw : Date.parse(raw || '');
    return { ...e, ts: isNaN(ts) ? 0 : ts };
  }).filter(e => e.ts).sort((a, b) => b.ts - a.ts);
}
function creatorConsoleView() {
  if (!isCreator()) return creatorDenied();
  const tab = CREATOR_TABS.some(x => x[0] === state.creatorTab) ? state.creatorTab : 'overview';
  const panels = {
    overview: creatorOverview, users: creatorUsersPanel, access: creatorAccessPanel,
    roles: creatorRolesPanel, events: creatorEventsPanel
  };
  return `<div class="glass card creator-tabs">
      <div class="chips">${CREATOR_TABS.map(([id, ic, fa, en]) => `
        <button class="chip ${tab === id ? 'active' : ''}" data-act="creatortab" data-id="${id}">${ic} ${t(fa, en)}</button>`).join('')}</div>
    </div>
    ${(panels[tab] || creatorOverview)()}`;
}
function creatorOverview() {
  const users = allUsers(), events = auditEvents();
  const active = users.filter(isActiveUser).length;
  const overridden = users.filter(u => accessState(u).mode !== 'inherit').length;
  const roleCounts = Object.fromEntries(USER_ROLES.map(r => [r, users.filter(u => u.role === r).length]));
  const maxRole = Math.max(1, ...Object.values(roleCounts));
  return `<div class="glass card">
      <h2>⌁ ${t('نمای کلی کنسول', 'Console overview')}</h2>
      <div class="muted">${t('مدیریت متمرکز کاربران و سطح دسترسی و رویدادها', 'Central control of users, access levels and audit events')}</div>
      <div class="kpis creator-kpis" style="margin-top:12px">
        <div class="glass kpi" data-act="creatortab" data-id="users"><strong class="primary">${num(users.length)}</strong><span>${t('کاربر', 'Users')}</span></div>
        <div class="glass kpi" data-act="creatortab" data-id="users"><strong class="ok">${num(active)}</strong><span>${t('فعال', 'Active')}</span></div>
        <div class="glass kpi" data-act="creatortab" data-id="access"><strong class="warn">${num(overridden)}</strong><span>${t('دسترسی سفارشی', 'Access overrides')}</span></div>
        <div class="glass kpi" data-act="creatortab" data-id="events"><strong class="primary">${num(events.length)}</strong><span>${t('رویداد', 'Events')}</span></div>
      </div>
      <div class="row wrap" style="margin-top:8px">
        <button class="btn solid" data-act="creatorNew">+ ${t('کاربر جدید', 'New user')}</button>
        <button class="btn" data-act="creatortab" data-id="access">🔐 ${t('ویرایش دسترسیها', 'Edit access')}</button>
        <button class="btn" data-act="creatortab" data-id="events">◷ ${t('مشاهده رویدادها', 'View events')}</button>
      </div>
    </div>
    <div class="glass card">
      <h2>${t('توزیع نقشها', 'Role distribution')}</h2>
      ${USER_ROLES.map(r => `<div class="bar-row"><span class="bar-label">${esc(r)}</span>
        <div class="bar-track"><i class="bar-fill" style="width:${Math.round(roleCounts[r] / maxRole * 100)}%"></i></div>
        <b>${num(roleCounts[r])}</b></div>`).join('')}
    </div>
    <div class="glass card">
      <h2>${t('آخرین رویدادها', 'Recent events')}</h2>
      ${events.slice(0, 8).map(e => `<div class="event-row">
        <span class="primary mono">${esc(e.action)}</span>
        <span class="muted">${esc(e.actorId || '')} → ${esc(e.target || '')}</span>
        <span class="spacer"></span><span class="dim">${ago(e.ts)}</span></div>`).join('') || empty(t('رویدادی ثبت نشده است', 'No events recorded'))}
    </div>`;
}
function creatorUsersPanel() {
  const q = (state.q.creatorUsers || '').trim().toLowerCase();
  const users = allUsers().filter(u => !q || [u.username, userDisplayName(u), u.email, u.role]
    .join(' ').toLowerCase().includes(q));
  return `<div class="glass card">
      <h2>👤 ${t('مدیریت کاربران', 'User management')}</h2>
      <div class="muted">${t('برای تغییر رمز یا حذف کاربر، رمز Creator را وارد کنید (در صورت نیازWorker).', 'Enter the Creator password below when the Worker requires it for password changes or deletion.')}</div>
      <input class="field" data-input="creatorActorPass" type="password" value="${esc(state.q.creatorActorPass || '')}" placeholder="${t('رمز Creator (اختیاری)', 'Creator password (optional)')}">
      <div class="row wrap"><button class="btn solid" data-act="creatorNew">+ ${t('کاربر جدید', 'New user')}</button>
        <button class="btn ghost" data-act="refresh">↻ ${t('بروزرسانی', 'Refresh')}</button></div>
      ${searchInput('creatorUsers', t('جستجو: نام کاربری، نام، نقش…', 'Search username, name, role…'))}
    </div>
    ${users.map((u, i) => {
      const creator = isCreatorUser(u), active = isActiveUser(u);
      return `<div class="glass card creator-user" style="--i:${i}">
        <div class="row wrap"><div class="avatar">👤</div>
          <div class="col" style="flex:1"><span class="item-title">${esc(userDisplayName(u))}</span>
            <span class="item-sub">@${esc(u.username)} • ${esc(u.email || '')}</span></div>
          <span class="tag p3">${esc(u.role)}</span>
          <span class="tag ${active ? '' : 'p1'}">${active ? t('فعال', 'Active') : t('معلق', 'Suspended')}</span>
        </div>
        <div class="dim" style="margin:8px 0">${t('دسترسی', 'Access')}: ${esc(accessLabel(u))}</div>
        <div class="feature-chips">
          ${creator ? `<span class="tag">🔒 ${t('Creator — قابل محدود کردن نیست', 'Creator — cannot be restricted')}</span>` :
        USER_ROLES.map(r => `<button class="chip ${u.role === r ? 'active' : ''}" data-act="creatorRole" data-id="${esc(u.username)}" data-role="${r}">${r}</button>`).join('')}
        </div>
        <div class="feature-chips">
          <button class="chip" data-act="creatorEdit" data-id="${esc(u.username)}">✎ ${t('ویرایش', 'Edit')}</button>
          ${creator ? '' : `
            <button class="chip" data-act="creatorPass" data-id="${esc(u.username)}">🔑 ${t('تغییر رمز', 'Reset password')}</button>
            <button class="chip" data-act="creatorToggleActive" data-id="${esc(u.username)}">${active ? t('معلق کردن', 'Suspend') : t('فعال کردن', 'Activate')}</button>
            <button class="chip" data-act="creatorAccessOpen" data-id="${esc(u.username)}">🔐 ${t('دسترسی', 'Access')}</button>
            <button class="chip bad" data-act="creatorDelete" data-id="${esc(u.username)}">✕ ${t('حذف', 'Delete')}</button>`}
        </div>
      </div>`;
    }).join('') || empty(t('کاربری یافت نشد', 'No users found'))}`;
}
function creatorAccessPanel() {
  const users = allUsers();
  if (!state.creatorAccessUser || !users.some(u => u.username === state.creatorAccessUser)) {
    state.creatorAccessUser = users.find(u => !isCreatorUser(u))?.username || users[0]?.username || null;
    const u = users.find(x => x.username === state.creatorAccessUser);
    state.creatorAccess = u ? { ...accessState(u), selected: new Set(accessState(u).list) } : null;
  }
  const user = users.find(u => u.username === state.creatorAccessUser);
  if (!user) return empty(t('کاربری برای ویرایش دسترسی وجود ندارد', 'No user available for access editing'));
  if (isCreatorUser(user)) {
    return `<div class="glass card"><h2>🔐 ${t('دسترسی کاربر', 'User access')}</h2>
      ${creatorAccessUserList(users)}
      <div class="hr"></div><div class="muted">🔒 ${t('نقش CREATOR همیشه به تمام صفحهها دسترسی دارد و نمیتوان آن را محدود کرد.', 'The CREATOR role always has access to every screen and cannot be restricted.')}</div></div>`;
  }
  const draft = state.creatorAccess || { ...accessState(user), selected: new Set(accessState(user).list) };
  state.creatorAccess = draft;
  draft.selected = draft.selected instanceof Set ? draft.selected : new Set(draft.list || []);
  return `${creatorAccessUserList(users)}
    <div class="glass card">
      <h2>🔐 ${esc(userDisplayName(user))} <span class="dim">@${esc(user.username)}</span></h2>
      <div class="muted">${t('حالت ارثبری یعنی پیروی از نقش؛ حالت سفارشی خالی یعنی بدون هیچ صفحهای.', 'Inherit follows the role; custom-empty means no screens; explicit allows only the selected screens.')}</div>
      <div class="chips" style="margin-top:8px">
        <button class="chip ${draft.mode === 'inherit' ? 'active' : ''}" data-act="accessMode" data-id="inherit">${t('ارثبری از نقش (null)', 'Inherit role (null)')}</button>
        <button class="chip ${draft.mode === 'none' ? 'active' : ''}" data-act="accessMode" data-id="none">${t('سفارشی خالی ()', 'Custom empty ("")')}</button>
        <button class="chip ${draft.mode === 'custom' ? 'active' : ''}" data-act="accessMode" data-id="custom">${t('انتخاب صریح', 'Explicit selection')}</button>
      </div>
      <div class="hr"></div>
      <h3>${t('صفحههای اپ (نامهای AppScreen اندروید)', 'App screens (Android AppScreen names)')}</h3>
      <div class="perm-grid">${APP_SCREENS.filter(([id]) => !CREATOR_ONLY_SCREENS.includes(id)).map(([id, fa, en]) => {
        const on = draft.selected.has(id);
        return `<button class="perm-item ${on ? 'on' : ''}" data-act="accessToggle" data-id="${id}">
          <span>${on ? '☑' : '☐'}</span><span class="mono">${id}</span><span class="dim">${t(fa, en)}</span></button>`;
      }).join('')}</div>
      <div class="row wrap" style="margin-top:12px">
        <button class="btn solid" data-act="accessSave">✓ ${t('ذخیره دسترسی', 'Save access')}</button>
        <span class="dim mono">${esc(draft.mode === 'inherit' ? 'null' : draft.mode === 'none' ? '""' : [...draft.selected].join(','))}</span>
      </div>
    </div>`;
}
function creatorAccessUserList(users) {
  return `<div class="glass card"><h2>${t('انتخاب کاربر', 'Select user')}</h2>
    <div class="chips">${users.map(u => `<button class="chip ${state.creatorAccessUser === u.username ? 'active' : ''}" data-act="creatorAccessOpen" data-id="${esc(u.username)}">${isCreatorUser(u) ? '🔒 ' : ''}${esc(u.username)}</button>`).join('')}</div></div>`;
}
function creatorRolesPanel() {
  const rows = [
    [t('مشاهده دادهها', 'View data'), [true, true, true, true]],
    [t('ویرایش دفتر تلفن', 'Edit phonebook'), [true, true, true, true]],
    [t('ویرایش سرورها', 'Edit servers'), [true, true, true, false]],
    [t('اطلاعات شرکت / IP / vCenter', 'Company / IP / vCenter'), [true, true, false, false]],
    [t('تیکت: ساخت و کامنت', 'Tickets: create / comment'), [true, true, true, false]],
    [t('حذف تیکت', 'Delete tickets'), [true, true, false, false]],
    [t('مدیریت کاربران', 'Manage users'), [true, true, false, false]],
    [t('تغییر نقش و دسترسیها', 'Change roles & access'), [true, false, false, false]],
    [t('تغییر رمز بقیه', 'Reset other passwords'), [true, false, false, false]],
    [t('حذف کاربر', 'Delete users'), [true, false, false, false]],
    [t('کنسول سازنده و رویدادها', 'Creator console & events'), [true, false, false, false]],
    [t('تغییر رمز خود', 'Change own password'), [true, true, true, true]]
  ];
  const mark = ok => `<span class="${ok ? 'ok' : 'dim'}">${ok ? '✓' : '—'}</span>`;
  return `<div class="glass card">
    <h2>▦ ${t('ماتریس نقشها', 'Role matrix')}</h2>
    <div class="muted">${t('قواعد اعمالشده در این وب اپ (همگام با اندروید)', 'Permissions enforced in this web app (in sync with Android)')}</div>
    <div class="table-wrap"><table class="role-table">
      <thead><tr><th>${t('قابلیت', 'Capability')}</th>${USER_ROLES.map(r => `<th>${r}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, flags]) => `<tr><td>${label}</td>${flags.map(f => `<td>${mark(f)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <div class="hr"></div>
    <div class="dim">${t('دسترسی صفحات تک تک توسط allowedScreens مشخص میشود؛ highlight نقشها فقط پیشفرض است.', 'Individual screens are further controlled by allowedScreens; role defaults apply only when it is null.')}</div>
  </div>`;
}
function creatorEventsPanel() {
  const actor = (state.q.eventActor || '').trim().toLowerCase();
  const action = (state.q.eventAction || '').trim().toLowerCase();
  const range = state.q.eventRange || '7d';
  const hours = { '24h': 24, '7d': 168, '30d': 720, all: Infinity }[range] ?? 168;
  const cutoff = Date.now() - (isFinite(hours) ? hours * 3600000 : 0);
  const events = auditEvents().filter(e =>
    (!actor || String(e.actorId || '').toLowerCase().includes(actor)) &&
    (!action || String(e.action || '').toLowerCase().includes(action)) &&
    (!isFinite(hours) || e.ts >= cutoff));
  const counts = new Map();
  events.forEach(e => { const a = String(e.action || '(none)'); counts.set(a, (counts.get(a) || 0) + 1); });
  const byAction = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxAction = Math.max(1, ...byAction.map(x => x[1]));
  const days = range === '24h' ? 1 : range === '7d' ? 7 : range === '30d' ? 30 : 14;
  const buckets = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const start = today.getTime() - i * 86400000;
    buckets.push({
      label: new Date(start).toLocaleDateString(state.lang === 'fa' ? 'fa-IR' : 'en-US', { month: 'numeric', day: 'numeric' }),
      count: events.filter(e => e.ts >= start && e.ts < start + 86400000).length
    });
  }
  const maxDay = Math.max(1, ...buckets.map(b => b.count));
  return `<div class="glass card">
      <h2>◷ ${t('مشاهده رویدادها', 'Event Viewer')}</h2>
      <div class="muted">${num(events.length)} ${t('رویداد در بازه انتخابی', 'events in the selected range')}</div>
      <div class="event-filters">
        <input class="field" data-input="eventActor" value="${esc(state.q.eventActor || '')}" placeholder="${t('جستجو کاربر (actor)', 'Filter by actor')}">
        <input class="field" data-input="eventAction" value="${esc(state.q.eventAction || '')}" placeholder="${t('جستجو عمل (action)', 'Filter by action')}">
        <select class="field" data-input="eventRange">
          ${[['24h', t('۲۴ ساعت', '24 hours')], ['7d', t('۷ روز', '7 days')], ['30d', t('۳۰ روز', '30 days')], ['all', t('همه', 'All time')]]
    .map(([v, label]) => `<option value="${v}" ${range === v ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="glass card">
      <h3>${t('تعداد رویداد بر اساس عمل', 'Event counts by action')}</h3>
      ${byAction.length ? byAction.map(([name, count]) => `<div class="bar-row">
        <span class="bar-label">${esc(name)}</span>
        <div class="bar-track"><i class="bar-fill" style="width:${Math.round(count / maxAction * 100)}%"></i></div>
        <b>${num(count)}</b></div>`).join('') : empty(t('رویدادی برای نمودار وجود ندارد', 'No events to chart'))}
    </div>
    <div class="glass card">
      <h3>${t('تعداد رویداد بر اساس روز', 'Event counts by day')}</h3>
      <div class="day-chart">${buckets.map(b => `<div class="day-col">
        <div class="day-track"><i class="day-bar" style="height:${Math.round(b.count / maxDay * 100)}%" title="${num(b.count)}"></i></div>
        <span>${esc(b.label)}</span><b>${num(b.count)}</b></div>`).join('')}</div>
    </div>
    <div class="glass card">
      <h3>${t('جدول رویدادها', 'Event table')}</h3>
      <div class="table-wrap"><table class="event-table">
        <thead><tr><th>${t('زمان', 'Time')}</th><th>${t('کاربر', 'Actor')}</th><th>${t('عمل', 'Action')}</th><th>${t('هدف', 'Target')}</th><th>${t('جزئیات', 'Detail')}</th></tr></thead>
        <tbody>${events.slice(0, 200).map(e => `<tr>
          <td class="dim">${esc(new Date(e.ts).toLocaleString(state.lang === 'fa' ? 'fa-IR' : 'en-US'))}</td>
          <td class="mono">${esc(e.actorId || '')}</td><td class="primary mono">${esc(e.action || '')}</td>
          <td>${esc(e.target || '')}</td><td class="muted">${esc(e.detail || '')}</td></tr>`).join('')}</tbody>
      </table></div>
      ${events.length > 200 ? `<div class="dim" style="margin-top:8px">${t('۲۰۰ رویداد اخیر نمایش داده شد', 'Showing the latest 200 events')}</div>` : ''}
    </div>`;
}
function creatorUserModal() {
  if (!isCreator() || !state.creatorUserModal) return '';
  const m = state.creatorUserModal;
  const u = m.user || {};
  const editing = !!m.username;
  const name = state.q.cu_username !== undefined ? state.q.cu_username : (u.username || '');
  const full = state.q.cu_fullName !== undefined ? state.q.cu_fullName : userDisplayName(u);
  const email = state.q.cu_email !== undefined ? state.q.cu_email : (u.email || '');
  const phone = state.q.cu_phone !== undefined ? state.q.cu_phone : (u.phone || '');
  const role = state.q.cu_role || u.role || 'VIEWER';
  const active = state.q.cu_active !== undefined ? !!state.q.cu_active : isActiveUser(u);
  return `<div class="modal-back" data-act="closeCreatorUser"><div class="modal" data-stop="1">
    <div class="modal-head"><button class="icon-btn" data-act="closeCreatorUser">✕</button>
      <h2>${editing ? t('ویرایش کاربر', 'Edit user') : t('کاربر جدید', 'New user')}</h2></div>
    <input class="field" data-input="cu_username" value="${esc(name)}" placeholder="${t('نام کاربری', 'Username')}" ${editing ? 'readonly' : ''}>
    <input class="field" data-input="cu_fullName" value="${esc(full || '')}" placeholder="${t('نام و نام خانوادگی', 'Full name')}">
    <input class="field" data-input="cu_email" value="${esc(email)}" placeholder="Email">
    <input class="field" data-input="cu_phone" value="${esc(phone)}" placeholder="${t('تلفن', 'Phone')}">
    <select class="field" data-input="cu_role">${USER_ROLES.map(r => `<option value="${r}" ${role === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
    <input class="field" data-input="cu_password" type="password" value="${esc(state.q.cu_password || '')}" placeholder="${t('رمز جدید (حداقل ۶ کاراکتر)', 'New password (min 6 chars, optional on edit)')}">
    <label class="row" style="margin-bottom:12px"><input type="checkbox" data-change="cu_active" ${active ? 'checked' : ''}>
      <span class="muted">${t('کاربر فعال باشد', 'User is active')}</span></label>
    <div class="row wrap"><button class="btn solid" data-act="creatorUserSave">✓ ${t('ذخیره', 'Save')}</button>
      <button class="btn ghost" data-act="closeCreatorUser">${t('لغو', 'Cancel')}</button></div>
  </div></div>`;
}
async function creatorPassword(username, next, silent = false) {
  if (!next || String(next).length < 6) {
    if (!silent) { toast(t('رمز جدید باید حداقل ۶ کاراکتر باشد', 'At least 6 characters')); playSound('deny'); }
    return false;
  }
  const body = { actor: state.user?.username, username, newPassword: next };
  if (state.q.creatorActorPass) body.actorPassword = state.q.creatorActorPass;
  try {
    const res = await api('/password', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    if (!silent) {
      toast(res.ok ? t('رمز تغییر کرد', 'Password changed') : (res.error || 'Error'));
      playSound(res.ok ? 'success' : 'deny');
    }
    return !!res.ok;
  } catch (ex) {
    if (!silent) { toast(ex.message); playSound('error'); }
    return false;
  }
}
async function saveCreatorUser() {
  if (!isCreator() || !state.creatorUserModal) return;
  const m = state.creatorUserModal;
  const editing = !!m.username;
  const username = String(state.q.cu_username || m.username || '').trim();
  if (!username) { toast(t('نام کاربری لازم است', 'Username is required')); playSound('deny'); return; }
  const next = String(state.q.cu_password || '');
  if (!editing && next.length < 6) { toast(t('رمز حداقل ۶ کاراکتر', 'Password must be at least 6 characters')); playSound('deny'); return; }
  const existing = allUsers().find(u => u.username === username);
  const fullName = String(state.q.cu_fullName || userDisplayName(existing)).trim();
  const active = state.q.cu_active !== undefined ? !!state.q.cu_active : isActiveUser(existing);
  const role = isCreatorUser(existing) ? 'CREATOR' : (state.q.cu_role || 'VIEWER');
  const item = {
    ...(existing || {}),
    id: existing?.id || username, username, fullName, display_name: fullName,
    email: String(state.q.cu_email || existing?.email || ''),
    phone: String(state.q.cu_phone || existing?.phone || ''),
    role, isActive: active, is_active: active,
    allowedScreens: existing ? (existing.allowedScreens ?? null) : null,
    createdAt: existing?.createdAt || Date.now(), updatedAt: Date.now()
  };
  state.creatorUserModal = null;
  await writeCollection('users', editing ? 'upsert' : 'create', item, editing ? item.id : undefined);
  if (next && !(next === '******')) {
    const ok = await creatorPassword(username, next, true);
    if (!ok) {
      toast(t('کاربر ذخیره شد ولی رمز تنظیم نشد — رمز Creator را وارد کنید', 'User saved but password was not set — enter the Creator password'));
      playSound('deny');
    }
  }
  logAudit(editing ? 'user_update' : 'user_create', username, role);
}
function creatorSetRole(username, role) {
  if (!isCreator()) return;
  const u = allUsers().find(x => x.username === username);
  if (!u || isCreatorUser(u)) { playSound('deny'); return; }
  if (u.role === role) return;
  if (role === 'CREATOR' && !confirm(t('این کاربر را CREATOR کنید؟', 'Grant CREATOR role to this user?'))) return;
  const active = isActiveUser(u);
  const item = { ...u, role, isActive: active, is_active: active, updatedAt: Date.now() };
  writeCollection('users', 'upsert', item, u.id || username);
  logAudit('role_change', username, role);
}
function creatorToggleActive(username) {
  if (!isCreator()) return;
  const u = allUsers().find(x => x.username === username);
  if (!u || isCreatorUser(u)) { playSound('deny'); return; }
  const active = !isActiveUser(u);
  const item = { ...u, isActive: active, is_active: active, updatedAt: Date.now() };
  writeCollection('users', 'upsert', item, u.id || username);
  logAudit(active ? 'user_activate' : 'user_suspend', username, active ? 'active' : 'suspended');
}
async function creatorDeleteUser(username) {
  if (!isCreator()) return;
  const u = allUsers().find(x => x.username === username);
  if (!u || isCreatorUser(u)) { playSound('deny'); return; }
  if (!confirm(t('آیا «' + username + '» حذف شود؟', 'Delete ' + username + '?'))) return;
  const body = { actor: state.user?.username, username };
  if (state.q.creatorActorPass) body.actorPassword = state.q.creatorActorPass;
  try {
    const res = await api('/user/delete', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    toast(res.ok ? t('کاربر حذف شد', 'User deleted') : (res.error || 'Error'));
    playSound(res.ok ? 'delete' : 'deny');
    if (res.ok) logAudit('user_delete', username, 'creator console');
    loadData();
  } catch (ex) { toast(ex.message); playSound('error'); }
}
function creatorSaveAccess() {
  if (!isCreator()) return;
  const u = allUsers().find(x => x.username === state.creatorAccessUser);
  const draft = state.creatorAccess;
  if (!u || !draft || isCreatorUser(u)) { playSound('deny'); return; }
  const value = draft.mode === 'inherit' ? null
    : draft.mode === 'none' ? ''
    : [...(draft.selected || [])].filter(x => !CREATOR_ONLY_SCREENS.includes(x)).join(',');
  const item = { ...u, allowedScreens: value, updatedAt: Date.now() };
  writeCollection('users', 'upsert', item, u.id || u.username);
  logAudit('access_change', u.username, value === null ? 'inherit' : (value || 'none'));
}

/* ---------------------------------------------------------------- events */
function render(preserveScroll = false) {
  applyTheme();
  if (!state.user) { loginView(); return; }
  if (state.screen === 'creator' && !isCreator()) state.screen = 'dashboard';
  if (state.screen === 'ardakan' && !isCreator()) state.screen = 'dashboard';
  appView();
  if (!preserveScroll) window.scrollTo({ top: 0, behavior: 'instant' });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast(t('کپی شد', 'Copied'));
  } catch (e) {
    toast(t('کپی ناموفق بود', 'Copy failed'));
  }
}

document.addEventListener('submit', async e => {
  if (e.target.id !== 'loginForm') return;
  e.preventDefault();
  const fd = new FormData(e.target);
  const err = document.getElementById('loginErr');
  err.textContent = t('در حال ورود…', 'Signing in…');
  try {
    const res = await api('/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') })
    });
    if (!res.ok) { err.textContent = res.error || t('ورود ناموفق', 'Login failed'); playSound('error'); return; }
    playSound('login');
    state.user = res.user;
    state.token = res.token || '';
    sessionStorage.setItem('netops.user', JSON.stringify(res.user));
    sessionStorage.setItem('netops.token', state.token);
    loadCached();
    render();
    loadData();
  } catch (ex) { err.textContent = ex.message; playSound('error'); }
});

document.addEventListener('input', e => {
  const key = e.target.dataset.input;
  if (!key) return;
  if (key === 'glass') {
    state.glass = +e.target.value / 100;
    localStorage.setItem('netops.glass', String(state.glass));
    applyTheme();
    return;
  }
  if (key === 'itq') {
    state.itq = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const next = document.querySelector('[data-input="itq"]');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    return;
  }
  state.q[key] = e.target.value;
  // فیلدهای دیالوگ ویرایش نباید کل رابط را بازسازی کنند؛ بازسازی باعث از دست رفتن فوکوس میشود
  if (key.startsWith('edit_') || key === 'note') return;
  const isSelect = e.target.tagName === 'SELECT';
  const pos = isSelect ? null : e.target.selectionStart;
  render();
  const next = document.querySelector(`[data-input="${key}"]`);
  if (next) {
    next.focus();
    if (!isSelect && pos != null && typeof next.setSelectionRange === 'function') next.setSelectionRange(pos, pos);
  }
});

document.addEventListener('change', e => {
  const key = e.target.dataset.change;
  if (key) state.q[key] = e.target.checked;
});

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;
  const soundByAct = {
    go: 'open', refresh: 'notification', saveedit: 'save', delitem: 'delete',
    logout: 'error', delnote: 'delete', openusers: 'open', closeusers: 'click',
    creatortab: 'select', creatorNew: 'open', creatorEdit: 'open',
    creatorPass: 'select', creatorToggleActive: 'select', creatorDelete: 'delete',
    creatorAccessOpen: 'open', accessMode: 'select', accessToggle: 'select',
    accessSave: 'save', creatorRole: 'select', creatorUserSave: 'save',
    closeCreatorUser: 'click', sound: 'success', cache: 'delete',
    fav: 'select', article: 'open', ticket: 'open', lesson: 'open'
  };
  playSound(soundByAct[act] || 'click');

  if (act === 'closemodal' && e.target.closest('[data-stop]')) return;
  if (act === 'closeticket' && e.target.closest('[data-stop]')) return;

  switch (act) {
    case 'diagcat':
      state.q.diagCat = id; render(); break;
    case 'problem':
      state.problemId = id; render(); break;
    case 'closeproblem':
      if (e.target.closest('[data-stop]')) return;
      state.problemId = null; render(); break;
    case 'saveedit': {
      if (!state.editTarget) return;
      const item = { ...state.editTarget.item };
      (EDIT_FIELDS[state.editTarget.collection] || []).forEach(f => { item[f] = state.q['edit_' + f] || ''; });
      writeCollection(state.editTarget.collection, item.id ? 'upsert' : 'create', item, item.id);
      break;
    }
    case 'closeedit':
      if (e.target.closest('[data-stop]')) return;
      state.editTarget = null; render(); break;
    case 'openedit': {
      const collection = el.dataset.key;
      const item = collection === 'phone' ? (state.data.phone || []).find(x => x.id === id)
        : collection === 'servers' ? (state.data.servers || []).find(x => x.id === id)
        : (state.data[collection] || []).find(x => x.id === id);
      state.editTarget = { collection, id: id || null, item: { ...(item || {}) } };
      (EDIT_FIELDS[collection] || []).forEach(f => { state.q['edit_' + f] = (item || {})[f] || ''; });
      render(); break;
    }
    case 'delitem':
      if (!confirm(t('آیا حذف شود؟', 'Delete this item?'))) return;
      writeCollection(el.dataset.key, 'delete', {}, id);
      break;
    case 'go':
      if (!screenAllowed(id) || (!isCreator() && CREATOR_ONLY_SCREENS.includes(WEB_SCREEN_APP[id]))) {
        playSound('deny');
        toast(t('دسترسی به این قسمت برای شما فعال نیست', 'This section is not enabled for your account'));
        return;
      }
      state.screen = id;
      state.article = null; state.ticket = null;
      if (id !== 'course') state.lesson = null;
      if (id === 'itacademy') {
        state.itroute = 'home'; state.itcat = null; state.itarticle = null;
        state.itcommand = null; state.itscript = null; state.ittool = null; state.itq = '';
        await loadItAcademy();
      }
      if (id === 'ardakan') {
        state.ardakanSection = null; state.q.ardakan = '';
        await loadArdakan();
      }
      render(); break;
    case 'ardhome':
      state.ardakanSection = null; state.q.ardakan = '';
      playSound('click'); render(); break;
    case 'ardsection':
      if (!isCreator()) { playSound('deny'); return; }
      state.ardakanSection = id; state.q.ardakan = '';
      playSound('click'); render(); break;
    case 'ardreveal':
      state.ardReveal = !state.ardReveal;
      playSound('select'); render(); break;
    case 'ardcopy':
      if (id === undefined) return;
      copyText(state.ardCopy[+id] || '');
      playSound('select'); break;
    case 'itlib':
      state.itq = ''; state.itroute = id; render(); break;
    case 'itcat':
      state.itcat = id; state.itq = ''; state.itroute = 'category'; render(); break;
    case 'itarticle':
      state.itarticle = id; state.itroute = 'article'; render(); break;
    case 'itcommand':
      state.itcommand = id; state.itroute = 'command'; render(); break;
    case 'itscript':
      state.itscript = id; state.itroute = 'script'; render(); break;
    case 'ittool':
      state.ittool = id; state.itroute = 'tool'; render(); break;
    case 'itback':
      if (state.itroute === 'article') state.itroute = 'category';
      else if (['category', 'commands', 'scripts', 'tools'].includes(state.itroute)) { state.itroute = 'home'; state.itq = ''; }
      else if (state.itroute === 'command') state.itroute = 'commands';
      else if (state.itroute === 'script') state.itroute = 'scripts';
      else if (state.itroute === 'tool') state.itroute = 'tools';
      else state.itroute = 'home';
      render(); break;
    case 'ittab':
      state.tab[el.dataset.key] = id; render(); break;
    case 'ittoggle':
      state.tab[el.dataset.key] = !state.tab[el.dataset.key]; render(); break;
    case 'itcopy':
      copyText(state.itCode[+id] || ''); break;
    case 'itcopycode': {
      const s = state.it.scrById[id];
      if (s) copyText(s.code);
      break;
    }
    case 'itdownload': {
      const s = state.it.scrById[id];
      if (!s) break;
      const blob = new Blob([s.code], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = id + '.ps1';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast(t('اسکریپت دانلود شد', 'Script downloaded'));
      break;
    }
    case 'lesson':
      state.screen = 'course';
      state.lesson = Math.max(0, Math.min(+id, courseLessons().length - 1));
      render(); break;
    case 'lessonback':
      state.lesson = null; render(); break;
    case 'tab':
      state.tab[el.dataset.key] = +id; render(); break;
    case 'vcenterCompany':
      expandedVcenterCompany = expandedVcenterCompany === id ? null : id;
      render(); break;
    case 'vcenterAdd': {
      state.editTarget = { collection: 'vcenters', id: null, item: {} };
      (EDIT_FIELDS.vcenters || []).forEach(f => { state.q['edit_' + f] = ''; });
      state.q.edit_vcenter = el.dataset.company || '';
      state.q.edit_server = el.dataset.server || '';
      render(); break;
    }
    case 'cat':
      state.category = id; render(); break;
    case 'favtab':
      state.tab.academyFav = !state.tab.academyFav; render(); break;
    case 'fav':
      e.stopPropagation();
      if (state.favorites.has(id)) state.favorites.delete(id); else state.favorites.add(id);
      localStorage.setItem('netops.favorites', JSON.stringify([...state.favorites]));
      render(); break;
    case 'article': {
      const item = state.refs.find(x => x.title === id) || (state.data.cheats || []).find(x => x.title === id);
      if (item) { state.article = item; render(); }
      break;
    }
    case 'closemodal':
      state.article = null; render(); break;
    case 'ticket': {
      const item = (state.data.tickets || []).find(x =>
        x.id === id || x.title === id || (x.displayNo || '') === id || ('T-' + x.ticketNo) === id);
      if (item) { state.ticket = item; render(); }
      break;
    }
    case 'closeticket':
      state.ticket = null; render(); break;
    case 'openlink':
      try { window.open(id, '_blank', 'noopener'); } catch (e) {}
      break;
    case 'copy':
      copyText(id); break;
    case 'call':
      if (id) location.href = 'tel:' + id.replace(/[^\d+]/g, '');
      break;
    case 'palette':
      state.palette = id; localStorage.setItem('netops.palette', id); render(); break;
    case 'lang':
      state.lang = id; localStorage.setItem('netops.lang', id); render(); break;
    case 'refresh':
      await loadData(); toast(t('دادهها بروزرسانی شد', 'Data refreshed')); break;
    case 'cache':
      localStorage.removeItem('netops.data');
      toast(t('کش پاک شد', 'Cache cleared')); break;
    case 'logout':
      state.user = null; sessionStorage.removeItem('netops.user'); render(); break;
    case 'openusers':
      state.userModal = true; state.userTab = 0; render(); break;
    case 'closeusers':
      if (e.target.closest('[data-stop]')) return;
      state.userModal = false; render(); break;
    case 'usertab':
      state.userTab = +id; render(); break;
    case 'sound':
      localStorage.setItem('netops.sound', '1'); beep('success'); render(); break;
    case 'soundoff':
      localStorage.setItem('netops.sound', '0'); render(); break;
    case 'selfpass': {
      const oldPassword = prompt(t('رمز فعلی خود را وارد کنید', 'Enter your current password'));
      if (!oldPassword) return;
      const next = prompt(t('رمز جدید (حداقل ۶ کاراکتر)', 'New password (at least 6 chars)'));
      if (!next || next.length < 6) { toast(t('رمز جدید کوتاه است', 'Password too short')); return; }
      try {
        const res = await api('/password/self', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: state.user.username, oldPassword, newPassword: next })
        });
        toast(res.ok ? t('رمز تغییر کرد', 'Password changed') : (res.error || 'Error'));
        beep(res.ok ? 'success' : 'error');
      } catch (ex) { toast(ex.message); }
      break;
    }
    case 'userpass': {
      const next = prompt(t('رمز جدید برای ' + id, 'New password for ' + id));
      if (!next || next.length < 6) { toast(t('رمز جدید باید حداقل ۶ کاراکتر باشد', 'At least 6 characters')); return; }
      try {
        const res = await api('/password', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actor: state.user.username, actorPassword: state.q.actorPass || '', username: id, newPassword: next })
        });
        toast(res.ok ? t('رمز تغییر کرد', 'Password changed') : (res.error || 'Error'));
        beep(res.ok ? 'success' : 'error');
        loadData();
      } catch (ex) { toast(ex.message); }
      break;
    }
    case 'userdelete': {
      if (!confirm(t('آیا «' + id + '» حذف شود؟', 'Delete ' + id + '?'))) return;
      try {
        const res = await api('/user/delete', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actor: state.user.username, actorPassword: state.q.actorPass || '', username: id })
        });
        toast(res.ok ? t('کاربر حذف شد', 'User deleted') : (res.error || 'Error'));
        beep(res.ok ? 'success' : 'error');
        loadData();
      } catch (ex) { toast(ex.message); }
      break;
    }
    case 'creatortab':
      if (!isCreator()) { playSound('deny'); return; }
      state.creatorTab = id; render(); break;
    case 'creatorNew':
      if (!isCreator()) { playSound('deny'); return; }
      state.creatorUserModal = { username: null, user: {} };
      state.q.cu_username = ''; state.q.cu_fullName = ''; state.q.cu_email = '';
      state.q.cu_phone = ''; state.q.cu_role = 'VIEWER'; state.q.cu_password = ''; state.q.cu_active = true;
      render(); break;
    case 'creatorEdit': {
      if (!isCreator()) { playSound('deny'); return; }
      const u = allUsers().find(x => x.username === id);
      if (!u) return;
      state.creatorUserModal = { username: u.username, user: u };
      state.q.cu_username = u.username; state.q.cu_fullName = userDisplayName(u);
      state.q.cu_email = u.email || ''; state.q.cu_phone = u.phone || '';
      state.q.cu_role = u.role; state.q.cu_password = ''; state.q.cu_active = isActiveUser(u);
      render(); break;
    }
    case 'closeCreatorUser':
      if (e.target.closest('[data-stop]')) return;
      state.creatorUserModal = null; render(); break;
    case 'creatorUserSave':
      if (!isCreator()) { playSound('deny'); return; }
      e.stopPropagation(); await saveCreatorUser(); break;
    case 'creatorRole':
      if (!isCreator()) { playSound('deny'); return; }
      creatorSetRole(id, el.dataset.role); break;
    case 'creatorPass': {
      if (!isCreator()) { playSound('deny'); return; }
      const next = prompt(t('رمز جدید برای ' + id, 'New password for ' + id));
      if (next) await creatorPassword(id, next);
      break;
    }
    case 'creatorToggleActive':
      if (!isCreator()) { playSound('deny'); return; }
      creatorToggleActive(id); break;
    case 'creatorDelete':
      if (!isCreator()) { playSound('deny'); return; }
      await creatorDeleteUser(id); break;
    case 'creatorAccessOpen': {
      if (!isCreator()) { playSound('deny'); return; }
      const u = allUsers().find(x => x.username === id);
      if (!u) return;
      const a = accessState(u);
      state.creatorAccessUser = id;
      state.creatorAccess = { mode: a.mode, list: a.list, selected: new Set(a.list) };
      state.creatorTab = 'access'; render(); break;
    }
    case 'accessMode':
      if (!isCreator()) { playSound('deny'); return; }
      if (state.creatorAccess) { state.creatorAccess.mode = id; render(); }
      break;
    case 'accessToggle': {
      if (!isCreator()) { playSound('deny'); return; }
      const draft = state.creatorAccess;
      if (!draft) return;
      draft.selected = draft.selected instanceof Set ? draft.selected : new Set(draft.list || []);
      if (draft.selected.has(id)) draft.selected.delete(id); else draft.selected.add(id);
      draft.mode = 'custom';
      render(); break;
    }
    case 'accessSave':
      if (!isCreator()) { playSound('deny'); return; }
      creatorSaveAccess(); break;
    case 'addnote':
      if ((state.q.note || '').trim()) {
        state.notes.unshift({ id: Date.now().toString(), text: state.q.note.trim(), createdAt: Date.now() });
        state.q.note = '';
        localStorage.setItem('netops.notes', JSON.stringify(state.notes));
        render();
      }
      break;
    case 'delnote':
      state.notes = state.notes.filter(n => n.id !== id);
      localStorage.setItem('netops.notes', JSON.stringify(state.notes));
      render(); break;
  }
});

window.addEventListener('online', () => { state.online = true; loadData(); });
window.addEventListener('offline', () => { state.online = false; toast(t('آفلاین — از کش استفاده میشود', 'Offline — using cache'), 'alert'); });

/* ---------------------------------------------------------------- start */
async function boot() {
  applyTheme();
  const cachedUser = sessionStorage.getItem('netops.user');
  if (cachedUser) {
    try { state.user = JSON.parse(cachedUser); } catch (e) {}
  }
  loadCached();
  render();
  if (state.user) await loadData();
}
boot();
