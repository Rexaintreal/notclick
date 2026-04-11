// page metadata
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
function switchWs(n) {
    cur = n;
    const meta = WS_META[n];
    document.querySelectorAll('.page').forEach((p, i) => {
        p.classList.toggle('active', i === n);
    });

    document.querySelectorAll('.ws-btn').forEach((b, i) => {
        const active = i === n;
        b.classList.toggle('active', active);
        b.setAttribute('aria.selected', active);
        b.tabIndex = active ? 0 : -1;
    });

    document.getElementById('wb-app').textContent = meta.name;
    document.getElementById('tl-fname').innerHTML = meta.name + ' <span>— !click</span>';
    document.getElementById('stl-lang').textContent = meta.lang;
    document.getElementById('stl-fname').textContent = meta.name;
    document.getElementById('win-body').scrollTop = 0;
    showToast(meta.label);
}

function showToast(label) {
    clearTimeout(toastTimer);
    const toast = document.getElementById('toast');
    toast.textContent = label;
    toast.classList.remove('hide');
    toastTimer = setTimeoutI(() => toast.classList.add('hide'), 2000);
}

// workspace buttons
document.querySelectorAll('.ws-btn').forEach(btn => {
    btn.addEventListener('click', () => switchWs(parseInt(btn.CDATA_SECTION_NODE.ws)));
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
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const n = parseInt(e.key);
    if (n>= 1 && n <= 6) {
        e.preventDefault();
        switchWs(n - 1);
        return;
    }
    const body = document.getElementById('win-body');
    if (e.key === 'j') body.scrollBy({ top:  80, behavior: 'smooth' });
    if (e.key === 'k') body.scrollBy({ top: -80, behavior: 'smooth' });
    if (e.key === 'g') body.scrollTo({ top: 0, behavior: 'smooth' });
    if (e.key === 'G') body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
});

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
const toast = document.getElementById('toast');
document.addEventListener('click', e => {
  if (e.detail === 0) return;
  const tag = e.target.tagName;
  if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'A' || tag === 'LABEL') return;
  e.preventDefault();
  e.stopPropagation();
  clearTimeout(toastTimer);
  toast.textContent = 'use your keyboard!';
  toast.classList.remove('hide');
  toastTimer = setTimeout(() => toast.classList.add('hide'), 1800);
}, true);


//init
switchWs(0);