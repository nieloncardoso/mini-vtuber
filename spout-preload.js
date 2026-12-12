// Roda dentro da janela invisível do Spout: recebe os pixels do avatar e pinta no canvas.
// Os quadros chegam pelo canal direto (MessagePort) quando ele existe; o IPC antigo fica de reserva.
const { ipcRenderer } = require('electron');
let cv = null, cx = null, port = null;

function paint(data, w, h) {
  if (!cx || !(w > 0) || !(h > 0)) return;
  const u8 = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  cx.putImageData(new ImageData(new Uint8ClampedArray(u8.buffer, u8.byteOffset, w * h * 4), w, h), 0, 0);
}

window.addEventListener('DOMContentLoaded', () => {
  cv = document.getElementById('c');
  cx = cv.getContext('2d');
  ipcRenderer.send('spout:out-ready');
});

ipcRenderer.on('spout:out-port', e => {
  const p = e.ports && e.ports[0];
  if (!p) return;
  port = p;
  p.onmessage = ev => {
    const m = ev.data || {};
    paint(m.data, m.w, m.h);
    try { p.postMessage({ ack: true }); } catch (err) {}
  };
  try { p.start(); } catch (err) {}
});

// reserva: caminho por IPC, usado só enquanto o canal direto não está pronto
ipcRenderer.on('spout:out-frame', (_e, data, w, h) => {
  paint(data, w, h);
  ipcRenderer.send('spout:out-ack');
});
