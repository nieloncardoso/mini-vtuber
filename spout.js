// Saída Spout2 (só Windows).
// No Windows o módulo NÃO aceita pixels (sendRgbaBuffer não existe lá): ele só envia a textura da GPU de uma janela offscreen.
// Fluxo: a página principal desenha o avatar -> manda os pixels para cá -> uma janela invisível (spout-out.html) pinta no canvas
// -> o evento "paint" entrega a textura da GPU -> sendTextureFromPaintEvent publica no Spout.
const { BrowserWindow, ipcMain, MessageChannelMain } = require('electron');
const path = require('path');

let core = null, loadError = '';
try { core = require('@napolab/texture-bridge-core'); }
catch (e) { loadError = (e && e.message) || String(e); }

let win = null, sender = null, mainSender = null, name = 'Mini VTuber', size = 0, ready = false, busy = false, busyAt = 0;
let failed = false, okReported = false, noTexture = 0, notify = null, pending = null;

function report(st) { try { if (notify) notify(st); } catch (e) {} }

function fail(msg) {
  failed = true;
  console.error('[spout] falhou:', msg);
  report({ state: 'error', error: msg });
  teardown();
}

function teardown() {
  ready = busy = false; pending = null; okReported = false; noTexture = 0;
  // avisa a janela principal para voltar ao caminho por IPC (o canal direto morre junto com a janela)
  if (mainSender && !mainSender.isDestroyed()) { try { mainSender.send('spout:port-off'); } catch (e) {} }
  if (sender) { try { sender.stop(); } catch (e) {} }
  sender = null;
  if (win && !win.isDestroyed()) { try { win.destroy(); } catch (e) {} }
  win = null; size = 0;
}

function onPaint(...args) {
  const first = args[0];
  const texture = first && first.texture !== undefined ? first.texture : args[3];   // Electron 42+: um objeto só; antes: (event, dirty, image, texture)
  if (!texture) { if (++noTexture === 30) fail('o Electron não entregou textura da GPU (useSharedTexture indisponível neste computador?)'); return; }
  try {
    if (!sender || failed) return;
    core.sendTextureFromPaintEvent(sender, texture.textureInfo);
    if (!okReported) { okReported = true; report({ state: 'ok', name, w: size, h: size, method: 'textura da GPU' }); }
  } catch (e) {
    fail('envio da textura falhou: ' + ((e && e.message) || String(e)));
  } finally {
    try { texture.release(); } catch (e) {}   // sempre liberar, senão vaza memória da GPU
  }
}

function createOut(n) {
  teardown();
  sender = new core.TextureSender(name, n, n);
  size = n;
  win = new BrowserWindow({
    width: n, height: n, useContentSize: true, show: false, frame: false, transparent: true, backgroundColor: '#00000000',
    resizable: false, skipTaskbar: true, focusable: false,
    webPreferences: {
      preload: path.join(__dirname, 'spout-preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false,
      offscreen: { useSharedTexture: true, deviceScaleFactor: 1 }   // framebuffer exatamente n x n, sem escala do Windows
    }
  });
  win.webContents.on('paint', onPaint);
  win.webContents.on('render-process-gone', (_e, d) => fail('janela de saída do Spout fechou (' + (d && d.reason) + ')'));
  win.webContents.on('did-fail-load', (_e, code, desc) => fail('não carreguei a janela de saída do Spout (' + desc + ')'));
  win.webContents.setFrameRate(30);
  win.loadURL('app://local/spout-out.html');
}

// canal direto entre a janela principal e a janela do Spout: os pixels vão de uma para a outra sem
// passar pelo processo principal e sem uma cópia intermediária (o ArrayBuffer é transferido, não copiado)
function wirePorts() {
  if (!mainSender || mainSender.isDestroyed() || !win || win.isDestroyed()) return;
  try {
    const ch = new MessageChannelMain();
    win.webContents.postMessage('spout:out-port', null, [ch.port2]);
    mainSender.postMessage('spout:port', null, [ch.port1]);
  } catch (e) { /* se o canal direto falhar, o caminho por IPC continua funcionando */ }
}

ipcMain.on('spout:out-ready', e => {
  if (!win || e.sender !== win.webContents) return;
  ready = true;
  wirePorts();
  if (pending) { const p = pending; pending = null; push(p.data, p.w, p.h); }
});
ipcMain.on('spout:out-ack', e => { if (win && e.sender === win.webContents) busy = false; });

function enable(n, cb, from) {
  if (process.platform !== 'win32') return { ok: false, error: 'o Spout só existe no Windows. No Linux, capture a janela do avatar no OBS com chroma key.' };
  if (!core) return { ok: false, error: 'módulo nativo não carregou (' + loadError.split('\n')[0] + '). Rode npm install de novo.' };
  if (typeof core.TextureSender !== 'function' || typeof core.sendTextureFromPaintEvent !== 'function')
    return { ok: false, error: 'o módulo carregou, mas a API é diferente da esperada (exporta: ' + Object.keys(core).join(', ') + ')' };
  name = n || name; notify = cb || null; failed = false; mainSender = from || null;
  teardown();
  return { ok: true };
}

function disable() { teardown(); failed = false; notify = null; mainSender = null; }

function toBuffer(d) {
  if (Buffer.isBuffer(d)) return d;
  if (ArrayBuffer.isView(d)) return Buffer.from(d.buffer, d.byteOffset, d.byteLength);
  return Buffer.from(d);
}

function push(data, w, h) {
  if (busy && Date.now() - busyAt < 500) return;      // a janela ainda desenha o quadro anterior: descarta este
  busy = true; busyAt = Date.now();
  win.webContents.send('spout:out-frame', toBuffer(data), w, h);
}

function send(data, w, h) {
  if (!core || failed || !(w > 0) || !(h > 0)) return;
  try {
    if (!win || size !== w) createOut(w);
    if (!ready) { pending = { data: toBuffer(data), w, h }; return; }
    push(data, w, h);
  } catch (e) {
    fail((e && e.message) || String(e));
  }
}

module.exports = { enable, disable, send };
