const { app, BrowserWindow, ipcMain, globalShortcut, protocol, session, Menu, shell, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const spout = require('./spout');

nativeTheme.themeSource = 'dark';   // barra de título escura no Windows, combinando com o app

const APP_DIR = path.join(__dirname, 'app');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm', '.data': 'application/octet-stream', '.binarypb': 'application/octet-stream',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json'
};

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

let main = null, conv = null;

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

function sendShortcut(n) { if (main && !main.isDestroyed()) main.webContents.send('shortcut', n); }

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Arquivo', submenu: [
      { label: 'Conversor de estados…', accelerator: 'CmdOrCtrl+Shift+C', click: openConverter },
      { type: 'separator' }, { role: 'quit', label: 'Sair' }
    ]},
    { label: 'Exibir', submenu: [
      { label: 'Mostrar ou esconder painel', click: () => sendShortcut('panel') },
      { role: 'togglefullscreen', label: 'Tela cheia' },
      { role: 'reload', label: 'Recarregar' },
      { role: 'toggleDevTools', label: 'Ferramentas do desenvolvedor' }
    ]}
  ]));
}

app.whenReady().then(() => {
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
  main = createWindow('index.html', { title: 'Mini VTuber' });
  main.on('closed', () => { main = null; if (conv && !conv.isDestroyed()) conv.close(); app.quit(); });

  // atalhos que funcionam mesmo com o jogo em primeiro plano
  // Ctrl+Alt não serve: no Windows o AltGr conta como Ctrl+Alt e o app tomaria ², ³, £, ¢ do teclado ABNT2
  const keys = { 'Control+Shift+F8': 'release', 'Control+Shift+F9': 'panel' };
  for (let i = 1; i <= 7; i++) keys['Control+Shift+F' + i] = 'expr' + i;
  for (const [acc, n] of Object.entries(keys)) {
    if (!globalShortcut.register(acc, () => sendShortcut(n))) console.warn('[atalho] não consegui registrar', acc);
  }
});

app.on('second-instance', () => { if (main) { if (main.isMinimized()) main.restore(); main.focus(); } });
app.on('will-quit', () => { globalShortcut.unregisterAll(); spout.disable(); });
app.on('window-all-closed', () => app.quit());

ipcMain.on('open-converter', openConverter);
ipcMain.on('images-from-converter', (_e, files) => {
  if (!main || main.isDestroyed() || !Array.isArray(files)) return;
  main.webContents.send('images', files);
  main.show(); main.focus();
});
ipcMain.handle('spout:enable', (e, n) => spout.enable(n, st => { if (!e.sender.isDestroyed()) e.sender.send('spout:status', st); }, e.sender));
ipcMain.on('spout:disable', () => spout.disable());
ipcMain.on('spout:frame', (_e, data, w, h) => spout.send(data, w, h));
