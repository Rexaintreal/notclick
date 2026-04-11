const WS_META = [
  { name: 'home.md',    lang: 'markdown', label: 'Home' },
  { name: 'gallery.md', lang: 'markdown', label: 'Gallery' },
  { name: 'prizes.md',  lang: 'markdown', label: 'Prizes' },
  { name: 'rules.md',   lang: 'markdown', label: 'Rules' },
  { name: 'faq.md',     lang: 'markdown', label: 'FAQ' },
  { name: 'submit.sh',  lang: 'bash',     label: 'Submit' },
];

let cur = 0;
let toastTimer;

// workspace switching
function switchWs(n, silent) {
  if (n === cur && !silent) return;
  cur = n;
  const meta = WS_META[n];
  document.querySelectorAll('.page').forEach((p, i) =>
    p.classList.toggle('active', i === n)
  );

  document.querySelectorAll('.ws-btn').forEach((b, i) => {
    const active = i === n;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active);
    b.tabIndex = active ? 0 : -1;
  });

  document.getElementById('wb-app').textContent = meta.name;
  document.getElementById('tl-fname').innerHTML = meta.name + ' <span>— !click</span>';
  document.getElementById('wst-lang').textContent = meta.lang;
  document.getElementById('stl-fname').textContent = meta.name;
  document.getElementById('win-body').scrollTop = 0;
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
  const b = document.getElementById('win-body');
  const frac = b.scrollTop / (b.scrollHeight - b.clientHeight || 1);
  const ln = Math.max(1, Math.round(frac * 60));
  document.getElementById('wst-pos').textContent = 'ln ' + ln;
}

//rofi launcher
const rofi      = document.getElementById('rofi');
const rofiInput = document.getElementById('rofi-input');
let rofiSel = 0;

function openRofi() {
  rofi.classList.add('open');
  rofiInput.value = '';
  rofiInput.focus();
  setRofiSel(cur);
  filterRofi('');
}

function closeRofi() { rofi.classList.remove('open'); }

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
  const visible = [...document.querySelectorAll('.rofi-item')]
    .filter(el => el.style.display !== 'none');
  const idx = visible.indexOf(document.querySelector('.rofi-item.sel'));
  if (e.key === 'ArrowDown') { e.preventDefault(); if (idx < visible.length - 1) setRofiSel(parseInt(visible[idx+1].dataset.ws)); }
  if (e.key === 'ArrowUp')   { e.preventDefault(); if (idx > 0) setRofiSel(parseInt(visible[idx-1].dataset.ws)); }
  if (e.key === 'Enter')  { switchWs(rofiSel); closeRofi(); }
  if (e.key === 'Escape') closeRofi();
});

document.querySelectorAll('.rofi-item').forEach(el => {
  el.addEventListener('click', () => { switchWs(parseInt(el.dataset.ws)); closeRofi(); });
  el.addEventListener('mouseenter', () => setRofiSel(parseInt(el.dataset.ws)));
});

rofi.addEventListener('click', e => { if (e.target === rofi) closeRofi(); });

// workspace buttons
document.querySelectorAll('.ws-btn').forEach(btn => {
  btn.addEventListener('click', () => switchWs(parseInt(btn.dataset.ws)));
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchWs(parseInt(btn.dataset.ws)); }
    if (e.key === 'ArrowRight') { const n = parseInt(btn.dataset.ws); if (n < 5) document.querySelector(`.ws-btn[data-ws="${n+1}"]`).focus(); }
    if (e.key === 'ArrowLeft')  { const n = parseInt(btn.dataset.ws); if (n > 0) document.querySelector(`.ws-btn[data-ws="${n-1}"]`).focus(); }
  });
});

// faq accordion
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const open = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!open) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});

//global keyboard shortcut
document.addEventListener('keydown', e => {
  const tag = e.target.tagName;
  const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

  if (rofi.classList.contains('open')) {
    if (e.key === 'Escape' && !inInput) closeRofi();
    return;
  }
  if (inInput) return;

  if (e.key === '?') { e.preventDefault(); openRofi(); return; }

  const n = parseInt(e.key);
  if (n >= 1 && n <= 6) {
    e.preventDefault();
    switchWs(n - 1);
    document.querySelector(`.ws-btn[data-ws="${n-1}"]`).focus();
    return;
  }

  const body = document.getElementById('win-body');
  if (e.key === 'j') body.scrollBy({ top:  80, behavior: 'smooth' });
  if (e.key === 'k') body.scrollBy({ top: -80, behavior: 'smooth' });
  if (e.key === 'g') body.scrollTo({ top: 0, behavior: 'smooth' });
  if (e.key === 'G') body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
});

// ── focus mode indicator ──────────────────────────────────
document.addEventListener('focusin', e => {
  const inWin = e.target.closest('#win');
  const isWs  = e.target.closest('.wb-workspaces');
  if ((inWin && e.target !== document.getElementById('win-body')) || isWs) {
    const m = document.getElementById('wst-mode');
    m.textContent = 'INSERT';
    m.classList.add('insert');
  }
});

document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (!document.activeElement || document.activeElement === document.body) {
      const m = document.getElementById('wst-mode');
      m.textContent = 'NORMAL';
      m.classList.remove('insert');
    }
  }, 50);
});

document.getElementById('win-body').addEventListener('scroll', updatePos);

// clock
function tick() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('wb-clock').textContent = h + ':' + m;
}
tick();
setInterval(tick, 10000);

//battery
if ('getBattery' in navigator) {
  navigator.getBattery().then(b => {
    function updateBat() {
      const pct = Math.round(b.level * 100);
      const el = document.getElementById('wb-bat-pct');
      el.textContent = pct;
      el.style.color = pct < 20 ? 'var(--red)' : pct < 40 ? 'var(--yellow)' : 'var(--green)';
    }
    updateBat();
    b.addEventListener('levelchange', updateBat);
    b.addEventListener('chargingchange', updateBat);
  });
}

// no mouse intercept
document.addEventListener('click', e => {
  if (e.detail === 0) return;
  const tag = e.target.tagName;
  if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'A' || tag === 'LABEL') return;
  e.preventDefault();
  e.stopPropagation();
  clearTimeout(toastTimer);
  const toast = document.getElementById('toast');
  document.getElementById('toast-ws').textContent = 'use your keyboard!';
  toast.classList.remove('hide');
  toastTimer = setTimeout(() => toast.classList.add('hide'), 1800);
}, true);


//init
switchWs(0, true);