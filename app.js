/* Los Papus · Trolls
   Todo es una broma local: IPs inventadas, "subida" falsa,
   y la cámara (si se concede) solo se ve en este aparato, no se envía a ningún lado. */

const $ = (id) => document.getElementById(id);

const HACK_LOGS = [
  '[+] Iniciando exploit remoto...',
  '[+] Bypass firewall exitoso',
  '[*] Escaneando puertos abiertos...',
  '[+] Puerto 22 abierto — SSH ACTIVO',
  '[+] Puerto 3389 — RDP DETECTADO',
  '[!] Contraseñas encontradas: 47',
  '[+] Acceso root obtenido',
  '[*] Descargando archivos personales...',
  '[+] Historial del navegador capturado',
  '[!] Cámara activada remotamente',
  '[+] Micrófono comprometido',
  '[*] Contactos exportados: 312',
  '[+] Fotos personales: 1,847 archivos',
  '[!] Tarjeta de crédito encontrada',
  '[+] SISTEMA COMPLETAMENTE COMPROMETIDO',
];

const FAKE_IPS = ['187.65.123.44', '200.91.45.12', '190.34.78.201', '181.129.55.8'];

const BSOD_EXTRAS = [
  'Error en módulo: hal.dll',
  'Volcado de memoria completo.',
  'Por favor contacte soporte técnico.',
  'Código: 0x0000007E SYSTEM_THREAD_EXCEPTION_NOT_HANDLED',
];

const SCREENS = ['hack', 'bsod', 'cam', 'reveal'];

let comboMode = false;
let camStream = null;
let timers = [];
let intervals = [];
let audioCtx = null;

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}
function every(fn, ms) {
  const id = setInterval(fn, ms);
  intervals.push(id);
  return id;
}
function clearAll() {
  timers.forEach(clearTimeout);
  intervals.forEach(clearInterval);
  timers = [];
  intervals = [];
}

function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq = 440, dur = 0.15, vol = 0.3, type = 'square') {
  try {
    const a = getAudio();
    const o = a.createOscillator();
    const g = a.createGain();
    o.connect(g);
    g.connect(a.destination);
    o.frequency.value = freq;
    o.type = type;
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.start();
    o.stop(a.currentTime + dur);
  } catch (e) { /* autoplay o contexto no disponible */ }
}

function alarmLoop(times = 20) {
  let i = 0;
  const id = every(() => {
    beep(880 + Math.random() * 200, 0.1, 0.4, 'sawtooth');
    if (++i >= times) {
      clearInterval(id);
      intervals = intervals.filter((x) => x !== id);
    }
  }, 120);
  return id;
}

function showOnly(id) {
  $('menu').hidden = id !== 'menu';
  SCREENS.forEach((s) => {
    const el = $(s);
    const on = s === id;
    el.hidden = !on;
    el.classList.toggle('is-on', on);
  });
}

function resetUI() {
  $('hack-bar').style.width = '0%';
  $('hack-pct').textContent = '0%';
  $('hack-log').innerHTML = '';
  $('bsod-pfill').style.width = '0%';
  $('bsod-n').textContent = '0';
  const cd = $('cam-countdown');
  cd.textContent = '10';
  cd.style.fontSize = '';
  $('cam-upload').textContent = '↑ Subiendo... 0 MB';
  $('cam-timer').textContent = '00:00';
  $('cam-no-video').classList.remove('is-hidden');
}

function goMenu() {
  clearAll();
  stopCam();
  comboMode = false;
  resetUI();
  showOnly('menu');
}

function stopCam() {
  if (camStream) {
    camStream.getTracks().forEach((t) => t.stop());
    camStream = null;
  }
  const v = $('cam-video');
  v.srcObject = null;
}

function startMode(name) {
  if (name === 'hack') startHack();
  else if (name === 'bsod') startBSOD();
  else if (name === 'cam') startCam();
  else if (name === 'combo') startCombo();
}

function startHack() {
  showOnly('hack');
  alarmLoop(30);
  $('hack-ip-val').textContent = FAKE_IPS[(Math.random() * FAKE_IPS.length) | 0];

  let pct = 0;
  let logI = 0;
  const log = $('hack-log');
  const bar = $('hack-bar');
  const pctEl = $('hack-pct');

  function step() {
    pct = Math.min(100, pct + Math.random() * 3 + 1);
    bar.style.width = pct + '%';
    pctEl.textContent = Math.round(pct) + '%';
    if (logI < HACK_LOGS.length && Math.random() > 0.4) {
      const d = document.createElement('div');
      d.textContent = HACK_LOGS[logI++];
      log.appendChild(d);
      if (log.children.length > 7) log.removeChild(log.children[0]);
      beep(200 + Math.random() * 100, 0.05, 0.1, 'square');
    }
    if (pct < 100) later(step, 80 + Math.random() * 120);
    else {
      beep(100, 1, 0.5, 'sawtooth');
      if (comboMode) later(startBSOD, 1500);
    }
  }
  later(step, 300);
}

function startBSOD() {
  showOnly('bsod');
  beep(150, 2, 0.6, 'square');
  $('bsod-extra').textContent = BSOD_EXTRAS[(Math.random() * BSOD_EXTRAS.length) | 0];

  let n = 0;
  const fill = $('bsod-pfill');
  const num = $('bsod-n');
  function tick() {
    n = Math.min(100, n + Math.random() * 2 + 0.5);
    fill.style.width = n + '%';
    num.textContent = Math.round(n);
    if (n < 100) later(tick, 80 + Math.random() * 100);
    else if (comboMode) later(startCam, 2000);
  }
  later(tick, 500);
}

function startCam() {
  showOnly('cam');
  alarmLoop(40);
  updateClock();
  every(updateClock, 1000);

  // Solo vista local. No se captura ni se envía nada a un servidor.
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((stream) => {
        camStream = stream;
        const v = $('cam-video');
        v.srcObject = stream;
        $('cam-no-video').classList.add('is-hidden');
      })
      .catch(() => {
        $('cam-no-video').classList.remove('is-hidden');
      });
  }

  let count = 10;
  let rec = 0;
  const cd = $('cam-countdown');
  const upEl = $('cam-upload');
  const recEl = $('cam-timer');
  let mb = 0;
  
  function tick() {
    count--;
    rec++;
    cd.textContent = count > 0 ? count : '📤';
    if (count <= 0) cd.style.fontSize = 'clamp(30px,8vw,60px)';
    recEl.textContent = '00:' + String(rec).padStart(2, '0');
    beep(count > 3 ? 440 : 880, 0.15, 0.4, 'square');
    mb += Math.random() * 8 + 2;
    upEl.textContent = `↑ Subiendo... ${mb.toFixed(1)} MB`;
    if (count > 0) later(tick, 1000);
    else {
      beep(200, 1.5, 0.5, 'sawtooth');
      if (comboMode) {
        later(() => {
          comboMode = false;
          stopCam();
          showReveal();
        }, 1500);
      }
    }
  }
  later(tick, 1000);
}

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  $('cam-clock').textContent = `${hh}:${mm}:${ss}`;
}

function startCombo() {
  comboMode = true;
  startHack();
}

function showReveal() {
  clearAll();
  stopCam();
  showOnly('reveal');
  beep(520, 0.2, 0.25, 'triangle');
  later(() => beep(780, 0.35, 0.25, 'triangle'), 180);
}

/* Fullscreen */
const btnFs = $('btn-fs');
const fsHint = $('fs-hint');

function isFs() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

function updateFsLabel() {
  const on = isFs();
  btnFs.textContent = on ? 'Salir de pantalla completa' : 'Poner en pantalla completa';
  fsHint.textContent = on ? '⚡ Pantalla completa activa' : '⚡ Recuerda tener F11 puesto';
}

async function toggleFullscreen() {
  try {
    if (isFs()) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  } catch (e) { /* el navegador lo bloqueó */ }
  later(updateFsLabel, 200);
}

btnFs.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', updateFsLabel);
document.addEventListener('webkitfullscreenchange', updateFsLabel);

document.addEventListener('contextmenu', (e) => {
  if (isFs()) {
    e.preventDefault();
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }
});

/* Eventos */
document.querySelectorAll('[data-start]').forEach((btn) => {
  btn.addEventListener('click', () => startMode(btn.dataset.start));
});
document.querySelectorAll('[data-exit]').forEach((btn) => {
  btn.addEventListener('click', goMenu);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const onMenu = !$('menu').hidden;
  if (!onMenu) {
    goMenu();
    return;
  }
  if (isFs()) {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }
});

document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('is-hidden', document.hidden);
});

/* Para capturas y prueba: window.startHack, goMenu, showReveal, etc. */
window.startHack = startHack;
window.startBSOD = startBSOD;
window.startCam = startCam;
window.startCombo = startCombo;
window.goMenu = goMenu;
window.showReveal = showReveal;
