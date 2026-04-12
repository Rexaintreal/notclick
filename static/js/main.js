const WS_META = [
  { name: 'home.md',     lang: 'markdown', label: 'Home'     },
  { name: 'gallery.md',  lang: 'markdown', label: 'Gallery'  },
  { name: 'examples.md', lang: 'markdown', label: 'Examples' },
  { name: 'prizes.md',   lang: 'markdown', label: 'Prizes'   },
  { name: 'rules.md',    lang: 'markdown', label: 'Rules'    },
  { name: 'faq.md',      lang: 'markdown', label: 'FAQ'      },
  { name: 'submit.sh',   lang: 'bash',     label: 'Submit'   },
];

let cur        = 0;
let toastTimer = null;


//WORKSPACE SWITCHING
function switchWs(n, silent) {
  if (n === cur && !silent) return;
  cur = n;
  const meta = WS_META[n];

  document.querySelectorAll('.page').forEach((p, i) => {
    p.classList.toggle('active', i === n);
  });

  document.querySelectorAll('.ws-btn').forEach((b, i) => {
    const active = i === n;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active);
    b.tabIndex = active ? 0 : -1;
  });

  document.getElementById('wb-app').textContent        = meta.name;
  document.getElementById('tl-fname').textContent       = meta.name;
  document.getElementById('wst-lang').textContent      = meta.lang;
  document.getElementById('win-body').scrollTop        = 0;
  updatePos();

  if (!silent) showToast(meta.label);
}

function showToast(label) {
  clearTimeout(toastTimer);
  const toast = document.getElementById('toast');
  document.getElementById('toast-ws').textContent = label;
  toast.classList.remove('hide');
  toastTimer = setTimeout(() => toast.classList.add('hide'), 2200);
}

function updatePos() {
  const b    = document.getElementById('win-body');
  const frac = b.scrollTop / (b.scrollHeight - b.clientHeight || 1);
  const ln   = Math.max(1, Math.round(frac * 60));
  document.getElementById('wst-pos').textContent = 'ln ' + ln;
}


//CHECKLIST
document.querySelectorAll('.chk-btn').forEach(btn => {
  // toggle on click
  btn.addEventListener('click', () => {
    btn.classList.toggle('done');
  });

  // toggle on Enter or Space (belt-and-suspenders for keyboard)
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btn.classList.toggle('done');
    }
  });
});


//FAQ ACCORDION
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const open = item.classList.contains('open');

    // close all
    document.querySelectorAll('.faq-item.open').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });

    // open this one if it was closed
    if (!open) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});


//KEYBINDS MODAL
const keybinds    = document.getElementById('keybinds');
const helpBtn     = document.getElementById('wb-help-btn');

function openKeybinds() {
  keybinds.classList.add('open');
  helpBtn.classList.add('active');
  // trap focus inside modal on Esc
  keybinds.focus();
}

function closeKeybinds() {
  keybinds.classList.remove('open');
  helpBtn.classList.remove('active');
}

function toggleKeybinds() {
  keybinds.classList.contains('open') ? closeKeybinds() : openKeybinds();
}

helpBtn.addEventListener('click', toggleKeybinds);

keybinds.addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'h' || e.key === 'H') {
    e.preventDefault();
    closeKeybinds();
  }
});

keybinds.addEventListener('click', e => {
  if (e.target === keybinds) closeKeybinds();
});



const rofi      = document.getElementById('rofi');
const rofiInput = document.getElementById('rofi-input');
let rofiSel     = 0;

function openRofi() {
  rofi.classList.add('open');
  rofiInput.value = '';
  rofiInput.focus();
  setRofiSel(cur);
  filterRofi('');
}

function closeRofi() {
  rofi.classList.remove('open');
}

function setRofiSel(i) {
  rofiSel = i;
  document.querySelectorAll('.rofi-item').forEach((el, idx) => {
    const s = idx === i;
    el.classList.toggle('sel', s);
    el.setAttribute('aria-selected', s);
  });
}

function filterRofi(q) {
  const items = document.querySelectorAll('.rofi-item');
  let first = -1;
  items.forEach((el, i) => {
    const name = WS_META[parseInt(el.dataset.ws)].label.toLowerCase();
    const show = name.includes(q.toLowerCase());
    el.style.display = show ? '' : 'none';
    if (show && first === -1) first = i;
  });
  if (first !== -1) setRofiSel(first);
}

rofiInput.addEventListener('input', () => filterRofi(rofiInput.value));

rofiInput.addEventListener('keydown', e => {
  const visible = [...document.querySelectorAll('.rofi-item')].filter(el => el.style.display !== 'none');
  const idx     = visible.indexOf(document.querySelector('.rofi-item.sel'));

  if (e.key === 'ArrowDown') { e.preventDefault(); if (idx < visible.length - 1) setRofiSel(parseInt(visible[idx + 1].dataset.ws)); }
  if (e.key === 'ArrowUp')   { e.preventDefault(); if (idx > 0) setRofiSel(parseInt(visible[idx - 1].dataset.ws)); }
  if (e.key === 'Enter')     { switchWs(rofiSel); closeRofi(); }
  if (e.key === 'Escape')    { closeRofi(); }
});

document.querySelectorAll('.rofi-item').forEach(el => {
  el.addEventListener('click',      () => { switchWs(parseInt(el.dataset.ws)); closeRofi(); });
  el.addEventListener('mouseenter', () => setRofiSel(parseInt(el.dataset.ws)));
});

rofi.addEventListener('click', e => { if (e.target === rofi) closeRofi(); });


//WORKSPACE BUTTONS
document.querySelectorAll('.ws-btn').forEach(btn => {
  btn.addEventListener('click', () => switchWs(parseInt(btn.dataset.ws)));
  btn.addEventListener('keydown', e => {
    const n = parseInt(btn.dataset.ws);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchWs(n); }
    if (e.key === 'ArrowRight' && n < 6) document.querySelector(`.ws-btn[data-ws="${n + 1}"]`).focus();
    if (e.key === 'ArrowLeft'  && n > 0) document.querySelector(`.ws-btn[data-ws="${n - 1}"]`).focus();
  });
});


//MISC BUTTON WIRING

// home -> submit button
document.getElementById('home-submit-btn').addEventListener('click', () => switchWs(6));

// examples page → submit link
document.getElementById('examples-submit-link').addEventListener('click', e => {
  e.preventDefault();
  switchWs(6);
});


// VOLUME
let volLevel    = 80;
const volPct    = document.getElementById('wb-vol-pct');
const volWidget = document.getElementById('wb-vol-widget');

function setVol(v) {
  volLevel = Math.max(0, Math.min(100, v));
  volPct.textContent  = volLevel;
  volPct.style.color  = volLevel === 0 ? 'var(--overlay0)' : volLevel > 70 ? 'var(--blue)' : 'var(--subtext0)';
  volWidget.style.color = 'var(--blue)';
  setTimeout(() => volWidget.style.color = '', 400);
}

setVol(volLevel);


//GLOBAL KEYBOARD
document.addEventListener('keydown', e => {
  const tag     = e.target.tagName;
  const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

  // pass-through when rofi is open
  if (rofi.classList.contains('open')) {
    if (e.key === 'Escape' && !inInput) closeRofi();
    return;
  }

  // pass-through when keybinds modal is open
  if (keybinds.classList.contains('open')) {
    if (e.key === 'Escape' || e.key === 'h' || e.key === 'H') closeKeybinds();
    return;
  }

  if (inInput) return;

  // volume
  if (e.shiftKey && e.key === 'ArrowUp')   { e.preventDefault(); setVol(volLevel + 5); return; }
  if (e.shiftKey && e.key === 'ArrowDown') { e.preventDefault(); setVol(volLevel - 5); return; }

  // launcher
  if (e.key === '?') { e.preventDefault(); openRofi(); return; }

  // keybinds cheatsheet
  if (e.key === 'h' || e.key === 'H') { e.preventDefault(); openKeybinds(); return; }

  // fullscreen toggle
  if (e.key === 'f' || e.key === 'F') { e.preventDefault(); isFullscreen() ? exitFullscreen() : enterFullscreen(); return; }

  // wallpaper cycle
  if (e.key === 'w' || e.key === 'W') {
    e.preventDefault();
    document.getElementById('wb-bg-btn').click();
    return;
  }

  // workspace shortcuts 1–7
  const n = parseInt(e.key);
  if (n >= 1 && n <= 7) {
    e.preventDefault();
    switchWs(n - 1);
    document.querySelector(`.ws-btn[data-ws="${n - 1}"]`).focus();
    return;
  }

  // scroll
  const body = document.getElementById('win-body');
  if (e.key === 'j' || e.key === 'PageDown') body.scrollBy({ top:  80, behavior: 'smooth' });
  if (e.key === 'k' || e.key === 'PageUp')   body.scrollBy({ top: -80, behavior: 'smooth' });
  if (e.key === 'g') body.scrollTo({ top: 0,              behavior: 'smooth' });
  if (e.key === 'G') body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
});


//FOCUS MODE INDICATOR
document.addEventListener('focusin', e => {
  const inWin = e.target.closest('#win');
  const isWs  = e.target.closest('.wb-workspaces');
  if ((inWin && e.target !== document.getElementById('win-body')) || isWs) {
    const m       = document.getElementById('wst-mode');
    m.textContent = 'INSERT';
    m.className   = 'wst-mode insert';
  }
});

document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (!document.activeElement || document.activeElement === document.body) {
      const m       = document.getElementById('wst-mode');
      m.textContent = 'NORMAL';
      m.className   = 'wst-mode';
    }
  }, 50);
});

document.getElementById('win-body').addEventListener('scroll', updatePos);


//BATTERY
(async () => {
  const widget = document.getElementById('wb-bat-widget');

  // Brave/Firefox/Safari block or spoof getBattery hide widget if unavailable
  if (!('getBattery' in navigator)) {
    widget.style.display = 'none';
    return;
  }

  try {
    const b = await navigator.getBattery();

    function updateBat() {
      const pct = Math.round(b.level * 100);
      if (b.level === 1 && b.charging === true && pct === 100) {
        setTimeout(() => {
          if (b.level === 1 && b.charging === true) {
            widget.style.display = 'none';
          }
        }, 2000);
        return;
      }

      const el = document.getElementById('wb-bat-pct');
      el.textContent = pct;
      el.style.color = pct < 20 ? 'var(--red)' : pct < 40 ? 'var(--yellow)' : 'var(--green)';
    }

    updateBat();
    b.addEventListener('levelchange',    updateBat);
    b.addEventListener('chargingchange', updateBat);

  } catch {
    widget.style.display = 'none';
  }
})();


//CLOCK
function tick() {
  const now = new Date();
  const h   = String(now.getHours()).padStart(2, '0');
  const m   = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('wb-clock').textContent = h + ':' + m;
}
tick();
setInterval(tick, 10000);


//WALLPAPER CYCLING 
const WALLPAPERS = [
  'static/assets/wallpaper/hole.png',
  'static/assets/wallpaper/knight.png',
  'static/assets/wallpaper/milky.png',
];

const bgA    = document.getElementById('bg-a');
const bgB    = document.getElementById('bg-b');
let bgIndex  = 0;
let bgFront  = bgA;
let bgBack   = bgB; 

function applyWallpaper(idx) {
  const url = `url('${WALLPAPERS[idx]}')`;
  bgBack.style.backgroundImage = url;
  bgFront.classList.remove('active');
  bgBack.classList.add('active');
  [bgFront, bgBack] = [bgBack, bgFront];
}

// start with first wallpaper instantly
applyWallpaper(0);

// manual cycle via waybar button
document.getElementById('wb-bg-btn').addEventListener('click', () => {
  bgIndex = (bgIndex + 1) % WALLPAPERS.length;
  applyWallpaper(bgIndex);
});


const nmToast = document.getElementById('nomouse-toast');
let nmTimer   = null;

function showNmToast() {
  nmToast.classList.add('show');
  clearTimeout(nmTimer);
  nmTimer = setTimeout(() => nmToast.classList.remove('show'), 1800);
}

document.addEventListener('click', e => {
  if (e.detail === 0) return;
  e.preventDefault();
  e.stopPropagation();
  showNmToast();
}, true);

document.addEventListener('contextmenu', e => {
  e.preventDefault();
  e.stopPropagation();
  showNmToast();
}, true);

document.addEventListener('auxclick', e => {
  e.preventDefault();
  e.stopPropagation();
  showNmToast();
}, true);

document.addEventListener('mousedown', e => {
  e.preventDefault();
  e.stopPropagation();
}, true);

document.addEventListener('mouseup',  e => { e.preventDefault(); e.stopPropagation(); }, true);
document.addEventListener('dblclick', e => { e.preventDefault(); e.stopPropagation(); showNmToast(); }, true);


//FULLSCREEN
function enterFullscreen() {
  const el = document.documentElement;
  if (el.requestFullscreen)             el.requestFullscreen();
  else if (el.webkitRequestFullscreen)  el.webkitRequestFullscreen(); // Safari
  else if (el.mozRequestFullScreen)     el.mozRequestFullScreen();    // old FF
}

function exitFullscreen() {
  if (document.exitFullscreen)            document.exitFullscreen();
  else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  else if (document.mozCancelFullScreen)  document.mozCancelFullScreen();
}

function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
}

const fsHint = document.getElementById('fs-hint');

function updateFsHint() {
  if (isFullscreen()) {
    fsHint.classList.remove('show');
  }
}

document.addEventListener('fullscreenchange',       updateFsHint);
document.addEventListener('webkitfullscreenchange', updateFsHint);
document.addEventListener('mozfullscreenchange',    updateFsHint);

let fsRequested = false;
function requestFsOnce() {
  if (fsRequested) return;
  fsRequested = true;
  if (!isFullscreen()) enterFullscreen();
  document.removeEventListener('keydown', requestFsOnce, true);
}
document.addEventListener('keydown', requestFsOnce, true);
fsHint.classList.add('show');

//init
switchWs(0, true);