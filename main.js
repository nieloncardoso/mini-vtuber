const { app, BrowserWindow, ipcMain, globalShortcut, protocol, session, Menu, shell, nativeTheme, Tray, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const spout = require('./spout');

nativeTheme.themeSource = 'dark';   // barra de título escura no Windows, combinando com o app

const APP_DIR = path.join(__dirname, 'app');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm', '.data': 'application/octet-stream', '.binarypb': 'application/octet-stream',
  '.task': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.json': 'application/json'
};

const IS_WIN = process.platform === 'win32';
const IS_LINUX = process.platform === 'linux';
const IS_WAYLAND = IS_LINUX && (process.env.XDG_SESSION_TYPE === 'wayland' || !!process.env.WAYLAND_DISPLAY);

// No Wayland os atalhos globais só funcionam pelo portal do desktop (GNOME/KDE).
// Sem isso, o XGrabKey do X11 é bloqueado e o app não recebe as teclas com o jogo em foco.
if (IS_WAYLAND) app.commandLine.appendSwitch('enable-features', 'GlobalShortcutsPortal');

// protocolo próprio: a página roda em contexto seguro (câmera liberada) e o MediaPipe carrega .wasm/.data sem problemas
protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true }
}]);

// janela coberta pelo jogo continua desenhando e rastreando (senão a OBS captura quadro congelado)
// IntensiveWakeUpThrottling e EcoQoS: o Windows/Chromium reduzem timers e CPU de janelas escondidas, o que travaria o Spout minimizado
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion,IntensiveWakeUpThrottling,UseEcoQoSForBackgroundProcess');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
// o microfone abre sem precisar de clique (ex.: ligado automaticamente ao iniciar o app)
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

if (!app.requestSingleInstanceLock()) app.exit(0);   // já tem outro aberto: sai na hora, sem criar janela

let main = null, conv = null, rigEd = null, tray = null, quitting = false;

const DEFAULT_SHORTCUTS = {
  expr1: 'Control+Shift+F1', expr2: 'Control+Shift+F2', expr3: 'Control+Shift+F3',
  expr4: 'Control+Shift+F4', expr5: 'Control+Shift+F5', expr6: 'Control+Shift+F6',
  expr7: 'Control+Shift+F7', release: 'Control+Shift+F8', panel: 'Control+Shift+F9',
  calibrate: 'Control+Shift+F10'
};

const stateFile = path.join(app.getPath('userData'), 'config.json');
const state = {
  shortcuts: { ...DEFAULT_SHORTCUTS },
  window: { alwaysOnTop: false, startWithWindows: false, closeToTray: false }
};

function loadState() {
  try {
    const saved = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (saved && typeof saved === 'object') {
      if (saved.shortcuts && typeof saved.shortcuts === 'object') state.shortcuts = { ...DEFAULT_SHORTCUTS, ...saved.shortcuts };
      if (saved.window && typeof saved.window === 'object') state.window = { ...state.window, ...saved.window };
    }
  } catch (e) {}
  if (!IS_WIN) { state.window.startWithWindows = false; state.window.closeToTray = false; }
}

function saveState() {
  try {
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
  } catch (e) { console.warn('[config] não consegui salvar:', e.message); }
}

function createWindow(file, opts = {}) {
  const { throttled = false, ...windowOpts } = opts;
  const w = new BrowserWindow({
    width: 1280, height: 800, minWidth: 760, minHeight: 520,
    backgroundColor: '#10111c', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: throttled
    },
    ...windowOpts
  });
  if (!throttled) w.webContents.setBackgroundThrottling(false);   // minimizada ou coberta, a página continua rodando
  w.once('ready-to-show', () => w.show());
  w.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) e.preventDefault(); });
  w.loadURL('app://local/' + file);
  return w;
}

function openConverter() {
  if (conv && !conv.isDestroyed()) { if (conv.isMinimized()) conv.restore(); conv.show(); conv.focus(); return; }
  conv = createWindow('conversor.html', { width: 1240, height: 840, title: 'Conversor de estados', throttled: true });
  conv.on('closed', () => { conv = null; });
}

function openRigEditor() {
  if (rigEd && !rigEd.isDestroyed()) { if (rigEd.isMinimized()) rigEd.restore(); rigEd.show(); rigEd.focus(); return; }
  rigEd = createWindow('rosto.html', { width: 1240, height: 860, title: 'Montar rosto articulado', throttled: true });
  rigEd.on('closed', () => { rigEd = null; });
}

function sendShortcut(n) { if (main && !main.isDestroyed()) main.webContents.send('shortcut', n); }

function showMain() {
  if (!main || main.isDestroyed()) return;
  if (main.isMinimized()) main.restore();
  main.show();
  main.focus();
}

function getWinState() {
  return {
    alwaysOnTop: !!state.window.alwaysOnTop,
    startWithWindows: !!state.window.startWithWindows,
    closeToTray: !!state.window.closeToTray,
    supported: {
      alwaysOnTop: true,
      startWithWindows: IS_WIN && app.isPackaged,
      closeToTray: IS_WIN && !!tray
    },
    tray: !!tray,
    platform: process.platform,
    version: app.getVersion(),
    wayland: IS_WAYLAND
  };
}

function applyLoginItem() {
  if (!IS_WIN || !app.isPackaged) return;
  try {
    const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    app.setLoginItemSettings({ openAtLogin: !!state.window.startWithWindows, path: exe });
  } catch (e) { console.warn('[iniciar com o Windows]', e.message); }
}

function refreshTray() {
  if (!tray) return;
  const w = state.window;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Mostrar painel', click: showMain },
    { label: 'Ocultar painel', click: () => { if (main && !main.isDestroyed()) main.hide(); } },
    { type: 'separator' },
    { label: 'Sempre no topo', type: 'checkbox', checked: !!w.alwaysOnTop, click: i => setWinState({ alwaysOnTop: i.checked }) },
    { label: 'Iniciar com o Windows', type: 'checkbox', checked: !!w.startWithWindows, enabled: IS_WIN && app.isPackaged, click: i => setWinState({ startWithWindows: i.checked }) },
    { label: 'Fechar para a bandeja', type: 'checkbox', checked: !!w.closeToTray, enabled: IS_WIN, click: i => setWinState({ closeToTray: i.checked }) },
    { type: 'separator' },
    { label: 'Abrir o GitHub', click: () => shell.openExternal('https://github.com/nieloncardoso/mini-vtuber') },
    { label: 'Sair', click: () => { quitting = true; app.quit(); } }
  ]));
}

function createTray() {
  if (!IS_WIN) return;   // no Linux o app é fechado pelo X da janela; bandeja fica só no Windows
  try {
    let img = nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png'));
    if (img.isEmpty()) return;
    img = img.resize({ width: 16, height: 16 });
    tray = new Tray(img);
    tray.setToolTip('Mini VTuber');
    tray.on('click', showMain);
    refreshTray();
  } catch (e) {
    tray = null;
    console.warn('[bandeja] não consegui criar:', e.message);
  }
}

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Arquivo', submenu: [
      { label: 'Conversor de estados…', accelerator: 'CmdOrCtrl+Shift+C', click: openConverter },
      { label: 'Montar rosto articulado…', click: openRigEditor },
      { type: 'separator' }, { role: 'quit', label: 'Sair' }
    ]},
    { label: 'Exibir', submenu: [
      { label: 'Mostrar ou esconder painel', click: () => sendShortcut('panel') },
      { label: 'Mostrar o app', click: showMain },
      { type: 'separator' },
      { role: 'togglefullscreen', label: 'Tela cheia' },
      { role: 'reload', label: 'Recarregar' },
      { role: 'toggleDevTools', label: 'Ferramentas do desenvolvedor' }
    ]},
    { label: 'Janela', submenu: [
      { label: 'Sempre no topo', type: 'checkbox', checked: !!state.window.alwaysOnTop, click: i => setWinState({ alwaysOnTop: i.checked }) },
      { label: 'Iniciar com o Windows', type: 'checkbox', checked: !!state.window.startWithWindows, enabled: IS_WIN && app.isPackaged, click: i => setWinState({ startWithWindows: i.checked }) },
      { label: 'Fechar para a bandeja', type: 'checkbox', checked: !!state.window.closeToTray, enabled: IS_WIN, click: i => setWinState({ closeToTray: i.checked }) }
    ]},
    { label: 'Ajuda', submenu: [
      { label: 'Abrir o GitHub', click: () => shell.openExternal('https://github.com/nieloncardoso/mini-vtuber') }
    ]}
  ]));
}

function setWinState(patch) {
  if (!patch || typeof patch !== 'object') return getWinState();
  if ('alwaysOnTop' in patch) state.window.alwaysOnTop = !!patch.alwaysOnTop;
  if ('startWithWindows' in patch) state.window.startWithWindows = !!patch.startWithWindows;
  if ('closeToTray' in patch) state.window.closeToTray = !!patch.closeToTray;
  if (!IS_WIN) { state.window.startWithWindows = false; state.window.closeToTray = false; }
  saveState();
  if (main && !main.isDestroyed()) main.setAlwaysOnTop(!!state.window.alwaysOnTop);
  applyLoginItem();
  buildMenu();
  refreshTray();
  if (main && !main.isDestroyed()) main.webContents.send('win:changed', getWinState());
  return getWinState();
}

function registerShortcuts(map) {
  const next = {};
  for (const [action, acc] of Object.entries(map || {})) if (typeof acc === 'string' && acc.trim()) next[action] = acc.trim();
  const prev = { ...state.shortcuts };
  globalShortcut.unregisterAll();
  const errors = [], seen = new Map(), okMap = {};
  for (const [action, acc] of Object.entries(next)) {
    const key = acc.toLowerCase();
    if (seen.has(key)) { errors.push({ action, acc, reason: 'duplicado com ' + seen.get(key) }); continue; }
    seen.set(key, action);
    let ok = false;
    try { ok = globalShortcut.register(acc, () => sendShortcut(action)); } catch (e) { ok = false; }
    if (ok) okMap[action] = acc;
    else errors.push({ action, acc, reason: 'em uso ou inválido' });
  }
  if (errors.length) {
    globalShortcut.unregisterAll();
    for (const [action, acc] of Object.entries(prev)) {
      try { globalShortcut.register(acc, () => sendShortcut(action)); } catch (e) {}
    }
    return { ok: false, errors, shortcuts: { ...prev } };
  }
  state.shortcuts = next;
  saveState();
  return { ok: true, errors: [], shortcuts: { ...next } };
}

function cmpVer(a, b) {
  const pa = String(a || '0').replace(/^v/i, '').split(/[.\-+]/).map(x => parseInt(x, 10) || 0);
  const pb = String(b || '0').replace(/^v/i, '').split(/[.\-+]/).map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] || 0, y = pb[i] || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  return 0;
}

let updCache = null, updAt = 0;
function checkUpdate(force) {
  return new Promise(resolve => {
    const now = Date.now();
    if (!force && updCache && now - updAt < 30 * 60 * 1000) return resolve(updCache);
    const req = https.get({
      hostname: 'api.github.com',
      path: '/repos/nieloncardoso/mini-vtuber/releases/latest',
      headers: { 'User-Agent': 'mini-vtuber', 'Accept': 'application/vnd.github+json' }
    }, res => {
      let data = '';
      res.setEncoding('utf8');
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          if (res.statusCode === 404) {
            const r = { ok: true, current: app.getVersion(), latest: null, newer: false };
            updCache = r; updAt = now; return resolve(r);
          }
          if (res.statusCode !== 200) throw new Error('HTTP ' + res.statusCode);
          const j = JSON.parse(data);
          const latest = String(j.tag_name || '').replace(/^v/i, '');
          const r = {
            ok: true, current: app.getVersion(), latest,
            newer: !!latest && cmpVer(latest, app.getVersion()) > 0,
            url: j.html_url || '', name: j.name || '', notes: String(j.body || '').slice(0, 2000), at: j.published_at || ''
          };
          updCache = r; updAt = now; resolve(r);
        } catch (e) { resolve({ ok: false, error: e.message, current: app.getVersion() }); }
      });
    });
    req.on('error', e => resolve({ ok: false, error: e.message, current: app.getVersion() }));
    req.setTimeout(12000, () => req.destroy(new Error('tempo esgotado')));
  });
}

app.whenReady().then(() => {
  loadState();

  protocol.handle('app', async req => {
    try {
      let p = decodeURIComponent(new URL(req.url).pathname);
      if (p === '/' || p === '') p = '/index.html';
      const file = path.normalize(path.join(APP_DIR, p));
      if (!file.startsWith(APP_DIR + path.sep)) return new Response('Acesso negado', { status: 403 });
      const data = await fs.promises.readFile(file);   // lê de dentro do .asar também
      return new Response(data, { headers: { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' } });
    } catch (e) {
      return new Response('Não encontrado', { status: 404 });
    }
  });

  // só a câmera é liberada, e só para as páginas do próprio app
  const okOrigin = u => typeof u === 'string' && u.startsWith('app://');
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, details) => cb(perm === 'media' && okOrigin(details && details.requestingUrl)));
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => perm === 'media' && okOrigin(origin));

  buildMenu();
  createTray();
  main = createWindow('index.html', { title: 'Mini VTuber' });
  main.setAlwaysOnTop(!!state.window.alwaysOnTop);
  main.on('close', e => {
    if (!quitting && state.window.closeToTray && IS_WIN && tray) { e.preventDefault(); main.hide(); }
  });
  main.on('closed', () => {
    main = null;
    if (conv && !conv.isDestroyed()) conv.close();
    if (quitting || !state.window.closeToTray || !tray) app.quit();
  });

  applyLoginItem();
  const sc = registerShortcuts(state.shortcuts);
  if (!sc.ok) console.warn('[atalhos] alguns não puderam ser registrados:', sc.errors);
});

app.on('second-instance', showMain);
app.on('activate', showMain);
app.on('before-quit', () => { quitting = true; });
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  spout.disable();
  if (tray) { try { tray.destroy(); } catch (e) {} tray = null; }
});
app.on('window-all-closed', () => {
  if (!state.window.closeToTray || !tray || !IS_WIN) app.quit();
});

ipcMain.handle('win:get', () => getWinState());
ipcMain.handle('win:set', (_e, patch) => setWinState(patch));
ipcMain.handle('shortcuts:get', () => ({ shortcuts: { ...state.shortcuts }, defaults: { ...DEFAULT_SHORTCUTS } }));
ipcMain.handle('shortcuts:set', (_e, map) => registerShortcuts(map));
ipcMain.handle('update:check', (_e, force) => checkUpdate(!!force));
ipcMain.handle('app:info', () => ({
  version: app.getVersion(), platform: process.platform, packaged: app.isPackaged,
  wayland: IS_WAYLAND, userData: app.getPath('userData')
}));

ipcMain.on('open-converter', openConverter);
ipcMain.on('open-rig-editor', openRigEditor);
ipcMain.on('images-from-converter', (_e, files) => {
  if (!main || main.isDestroyed() || !Array.isArray(files)) return;
  main.webContents.send('images', files);
  main.show(); main.focus();
});
ipcMain.handle('spout:enable', (e, n) => spout.enable(n, st => { if (!e.sender.isDestroyed()) e.sender.send('spout:status', st); }, e.sender));
ipcMain.on('spout:disable', () => spout.disable());
ipcMain.on('spout:frame', (_e, data, w, h) => spout.send(data, w, h));
