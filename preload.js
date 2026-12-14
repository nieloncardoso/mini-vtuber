// Ponte segura entre a página (renderer) e o processo principal.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  platform: process.platform,
  onShortcut: cb => ipcRenderer.on('shortcut', (_e, n) => cb(n)),
  openConverter: () => ipcRenderer.send('open-converter'),
  openRigEditor: () => ipcRenderer.send('open-rig-editor'),
  sendImages: files => ipcRenderer.send('images-from-converter', files),
  onImages: cb => ipcRenderer.on('images', (_e, files) => cb(files)),
  getWin: () => ipcRenderer.invoke('win:get'),
  setWin: patch => ipcRenderer.invoke('win:set', patch),
  onWinChanged: cb => ipcRenderer.on('win:changed', (_e, s) => cb(s)),
  getShortcuts: () => ipcRenderer.invoke('shortcuts:get'),
  setShortcuts: map => ipcRenderer.invoke('shortcuts:set', map),
  checkUpdate: force => ipcRenderer.invoke('update:check', force),
  appInfo: () => ipcRenderer.invoke('app:info')
});

// Canal direto com a janela do Spout: quando existe, o quadro vai de uma janela para a outra
// sem passar pelo processo principal e sem cópia extra (o ArrayBuffer é transferido).
// Sem canal, cai no caminho antigo por IPC.
let spoutPort = null, spoutBusy = false, spoutBusyAt = 0;
ipcRenderer.on('spout:port', e => {
  const p = e.ports && e.ports[0];
  if (!p) return;
  spoutPort = p;
  p.onmessage = ev => { if (ev.data && ev.data.ack) spoutBusy = false; };
  try { p.start(); } catch (err) {}
});
ipcRenderer.on('spout:port-off', () => { spoutPort = null; spoutBusy = false; });

contextBridge.exposeInMainWorld('spout', {
  enable: name => ipcRenderer.invoke('spout:enable', name),
  disable: () => ipcRenderer.send('spout:disable'),
  send: (buffer, w, h) => {
    if (spoutPort) {
      if (spoutBusy && Date.now() - spoutBusyAt < 500) return;   // a janela ainda pinta o quadro anterior
      spoutBusy = true; spoutBusyAt = Date.now();
      try { spoutPort.postMessage({ data: buffer, w, h }, [buffer]); return; }
      catch (err) { spoutPort = null; spoutBusy = false; }        // canal caiu: o próximo quadro usa o IPC
    }
    ipcRenderer.send('spout:frame', buffer, w, h);
  },
  onStatus: cb => ipcRenderer.on('spout:status', (_e, st) => cb(st))
});
