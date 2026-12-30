(() => {
'use strict';
const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CARDS = window.CARDS, N = CARDS.length, id2 = i => String(i + 1).padStart(2, '0');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = matchMedia('(max-width:760px)');

/* ---------- النجوم: نفس مواضعها في ملف التصميم، تتكرر كل 788 ---------- */
const STARS = [ // x, y, الحجم, الشفافية, تلمع؟
  [376,210,80,1,1],[466,343,46,1,1],[146,274,46,.95,1],[224,130,40,.9,1],[50,64,38,1,1],[620,592,42,.95,1],
  [996,60,32,.45],[892,420,32,.35],[280,220,32,.35],[688,362,34,.32],[236,136,32,.2],[190,652,36,.4],[1060,258,36,.35],
  [236,836,32,.55],[516,832,32,.3],[708,960,32,.45],[964,570,32,.5],[278,580,38,.4],[762,560,36,.35],[822,674,20,.35]
];
let skyKey = '';
function drawStars() {
  const w = document.body.clientWidth, h = document.body.scrollHeight, k = small.matches ? .72 : 1;
  const key = w + '/' + Math.round(h / 300); if (key === skyKey) return; skyKey = key;
  const TW = 1080 * k, TH = 788 * k, box = document.createDocumentFragment();
  // ما نحط نجوم خلف النصوص والأدوات
  const busy = [...document.querySelectorAll('.hero p, .pill, .name, .tools, .logo, footer img')].map(e => { const r = e.getBoundingClientRect(); return [r.left - 14, r.top + scrollY - 14, r.right + 14, r.bottom + scrollY + 14]; });
  const cols = Math.ceil((w / TW - 1) / 2), x0 = (w - TW) / 2;
  for (let c = -Math.max(0, cols); c <= Math.max(0, cols); c++) for (let r = 0; r * TH < h; r++) STARS.forEach(([x, y, s, o, tw], n) => {
    const px = x0 + (c * 1080 + x) * k, py = (r * 788 + y) * k;
    if (px < -20 || px > w + 20 || py > h - 20 || busy.some(b => px > b[0] && px < b[2] && py > b[1] && py < b[3])) return;
    const i = el('i', tw ? 'tw big' : 'tw');
    i.style.cssText = `left:${px - s * k / 2}px;top:${py - s * k / 2}px;width:${s * k}px;height:${s * k}px;--o:${o};--t:${2.6 + (n * 1.7 + r) % 2.6}s;--d:-${(n * 2.3 + r * 1.1 + c + 9) % 6}s`;
    box.append(i);
  });
  $('stars').replaceChildren(box);
}
const skyWatch = new ResizeObserver(drawStars); skyWatch.observe(document.body);

/* ---------- عارض البطاقات ---------- */
const flow = $('flow');
const cards = CARDS.map(() => {
  const d = el('div', 'c', '<div class="shade"></div><div class="pic"><img alt="" decoding="async"><div class="dim"></div></div>');
  flow.append(d);
  return { d, img: d.querySelector('img'), dim: d.querySelector('.dim'), shade: d.querySelector('.shade') };
});
// خمس بطاقات ظاهرة. القيم حسب البعد عن الوسط: 0، 1، 2، 3 (الجوال أقرب لبعض عشان تبان الخمس)
const KXL = [0, .8, 1.405, 1.6], KXS = [0, .5, .79, .9], KS = [1, .8, .64, .52], KO = [1, 1, .62, 0], KD = [0, .12, .25, .4];
const kx = () => small.matches ? KXS : KXL;
const mix = (a, t) => { const i = Math.min(2, Math.floor(t)); return a[i] + (a[i + 1] - a[i]) * Math.min(1, t - i); };
const wrap = d => ((d + N / 2) % N + N) % N - N / 2;
let pos = 0, target = 0, raf = 0, last = 0, current = -1;

function layout() {
  const W = cards[0].d.offsetWidth, KX = kx();
  cards.forEach((c, i) => {
    const d = wrap(i - pos), a = Math.abs(d);
    if (a >= 3) { c.d.style.visibility = 'hidden'; return; }
    if (!c.img.src) c.img.src = `cards/${id2(i)}.webp`;
    c.d.style.visibility = 'visible';
    // التالي على اليسار، حسب اتجاه القراءة العربي
    c.d.style.transform = `translate3d(${-Math.sign(d) * mix(KX, a) * W}px,0,0) scale(${mix(KS, a)})`;
    c.d.style.opacity = mix(KO, a);
    c.d.style.zIndex = 100 - Math.round(a * 10);
    c.dim.style.opacity = mix(KD, a);
    c.shade.style.opacity = Math.max(0, 1 - a * .45);
  });
}
function tick(t) {
  const dt = Math.min(50, t - last); last = t;
  pos += (target - pos) * (1 - Math.exp(-dt / 170));
  if (Math.abs(target - pos) < .0008) { pos = target; raf = 0; layout(); return; }
  layout(); raf = requestAnimationFrame(tick);
}
function run() { if (calm) { pos = target; layout(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function go(n) {
  target = n; run();
  const i = ((Math.round(n) % N) + N) % N;
  if (i !== current) { current = i; $('live').textContent = CARDS[i].title; selectCard(i); }
}
$('next').onclick = () => go(Math.round(target) + 1);
$('prev').onclick = () => go(Math.round(target) - 1);
flow.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') go(Math.round(target) + 1);
  else if (e.key === 'ArrowRight') go(Math.round(target) - 1);
  else if (e.key === 'Enter') toEditor(); else return;
  e.preventDefault();
});
let wheelLock = 0;
flow.addEventListener('wheel', e => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  if (e.timeStamp < wheelLock || Math.abs(e.deltaX) < 8) return;
  wheelLock = e.timeStamp + 260; go(Math.round(target) + (e.deltaX < 0 ? 1 : -1));
}, { passive: false });

let g = null;
flow.addEventListener('pointerdown', e => {
  if (e.button) return;
  g = { x: e.clientX, pos: target, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
});
addEventListener('pointermove', e => {
  if (!g) return;
  const dx = e.clientX - g.x;
  if (!g.moved && Math.abs(dx) < 7) return;
  if (!g.moved) { g.moved = true; flow.classList.add('drag'); }
  const dt = e.timeStamp - g.lt; if (dt > 0) g.v = .6 * g.v + .4 * (e.clientX - g.lx) / dt;
  g.lx = e.clientX; g.lt = e.timeStamp;
  target = g.pos + dx / (cards[0].d.offsetWidth * kx()[1]); run();
});
addEventListener('pointerup', e => {
  if (!g) return; const s = g; g = null; flow.classList.remove('drag');
  if (s.moved) { const v = e.timeStamp - s.lt > 80 ? 0 : s.v; go(Math.round(target + clamp(v * .9, -2.4, 2.4))); return; }
  // نقرة: البطاقة الجانبية تصير بالوسط، والوسطى تنزل للتحرير
  const mid = flow.getBoundingClientRect(), W = cards[0].d.offsetWidth * mid.width / flow.offsetWidth, off = e.clientX - (mid.left + mid.width / 2), a = Math.abs(off) / W, K = kx();
  if (a <= .5) toEditor(); else if (a < K[2] + .34) go(Math.round(target) - Math.sign(off) * (a <= K[1] + KS[1] / 2 ? 1 : 2));
});
addEventListener('pointercancel', () => { if (g) { g = null; flow.classList.remove('drag'); go(Math.round(target)); } });
function toEditor() { $('editor').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
addEventListener('resize', layout);

/* ---------- النص على البطاقة (كل المقاسات على عرض 1080) ---------- */
const CW = 1080, CH = 1920, EDGE = 96;
const S = { text: '', size: 68, color: '', ownColor: false, bold: false, italic: false, align: 'center', x: 540, y: 0, style: '', shape: '' };
const cv = $('cv'), ctx = cv.getContext('2d');
const meter = document.createElement('canvas').getContext('2d');

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => `rgba(${rgb(h)},${a})`;
const against = h => { const [r, g, b] = rgb(h); return r * .299 + g * .587 + b * .114 > 150 ? '#1a1740' : '#ffffff'; };

function font(size) { return `${S.bold ? 700 : 400} ${size}px HSans, "Noto Sans Arabic", sans-serif`; }
function measure(text) {
  const framed = S.shape || S.style === 'bg';
  const room = CW - 2 * (framed ? 56 : 44);
  let size = S.size, w;
  for (;;) {
    meter.font = font(size); meter.direction = 'rtl'; w = meter.measureText(text).width + (S.italic ? size * .18 : 0);
    if (w + (framed ? size * 1.5 : 0) <= room || size <= 20) break;
    size = Math.max(20, size * .96);
  }
  const bw = framed ? w + size * 1.5 : w, bh = framed ? size * 2.05 : size * 1.4;
  let x = S.x;
  if (S.align === 'center') x = CW / 2; else if (S.align === 'right') x = CW - EDGE - bw / 2; else if (S.align === 'left') x = EDGE + bw / 2;
  x = bw / 2 + 30 > CW - bw / 2 - 30 ? CW / 2 : clamp(x, bw / 2 + 30, CW - bw / 2 - 30);
  const y = clamp(S.y, bh / 2 + 30, CH - bh / 2 - 30);
  return { size, bw, bh, x, y };
}
function framePath(c, x, y, w, h, ticket) {
  c.beginPath();
  if (!ticket) { c.roundRect(x, y, w, h, h * .28); return; }
  const r = h * .2;
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w, y, r, Math.PI, Math.PI / 2, true);
  c.lineTo(x + w, y + h - r); c.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true);
  c.lineTo(x + r, y + h); c.arc(x, y + h, r, 0, -Math.PI / 2, true);
  c.lineTo(x, y + r); c.arc(x, y, r, Math.PI / 2, 0, true); c.closePath();
}
function paint(c, k, text, ghost) {
  const m = measure(text), { size, bw, bh, x, y } = m, col = S.color;
  c.save(); c.scale(k, k); if (ghost) c.globalAlpha = .6;
  let ink = col;
  if (S.shape || S.style === 'bg') {
    framePath(c, x - bw / 2, y - bh / 2, bw, bh, S.shape === 'ticket');
    if (S.shape === 'solid') { c.fillStyle = col; c.fill(); ink = against(col); }
    else {
      if (S.style === 'bg') { c.fillStyle = rgba(col, .26); c.fill(); }
      if (S.shape) {
        const lw = Math.max(2.5, size * .05); c.lineWidth = lw; c.strokeStyle = col;
        if (S.shape === 'dashed') c.setLineDash([size * .24, size * .15]);
        if (S.shape === 'dotted') { c.lineCap = 'round'; c.lineWidth = lw * 1.4; c.setLineDash([.01, lw * 3]); }
        c.stroke(); c.setLineDash([]);
      }
    }
  }
  c.font = font(size); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.translate(x, y + size * .24); if (S.italic) c.transform(1, 0, -.2, 1, -size * .05, 0);
  c.fillStyle = ink;
  if (S.style === 'outline') { c.strokeStyle = ink; c.lineWidth = size * .15; c.strokeText(text, 0, 0); c.fillStyle = against(ink); c.fillText(text, 0, 0); }
  else if (S.style === 'glow') { c.shadowColor = ink; for (const b of [.55, .28]) { c.shadowBlur = size * b * k; c.fillText(text, 0, 0); } c.shadowBlur = 0; c.fillText(text, 0, 0); }
  else {
    if (S.style === 'shadow') { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = size * .2 * k; c.shadowOffsetY = size * .1 * k; }
    c.fillText(text, 0, 0);
  }
  c.restore(); return m;
}
const clean = () => S.text.trim().replace(/\s+/g, ' ');
let box = null, guide = false, queued = false;
function draw() { if (!queued) { queued = true; requestAnimationFrame(drawNow); } }
function drawNow() {
  queued = false;
  const w = cv.clientWidth, k = w / CW * Math.min(3, devicePixelRatio || 1); if (!w) return;
  cv.width = Math.round(CW * k); cv.height = Math.round(CH * k);
  const t = clean(); box = paint(ctx, k, t || 'اسمك هنا', !t);
  if (guide) { ctx.fillStyle = 'rgba(221,185,94,.9)'; ctx.fillRect(cv.width / 2 - 1, 0, 2, cv.height); }
}
const cardWatch = new ResizeObserver(draw); cardWatch.observe($('card'));

function place() { const c = CARDS[current]; S.align = c.align || 'center'; S.y = c.y * CH; if (!S.ownColor) S.color = c.color; }
function selectCard(i) {
  $('cardImg').src = `cards/${id2(i)}.webp`; $('cardImg').alt = `بطاقة ${CARDS[i].title}`;
  const f = $('card'); f.classList.remove('lit'); void f.offsetWidth; f.classList.add('lit'); // ومضة عند الاختيار
  place(); sync(); draw(); if (S.text) preload();
}

/* سحب الاسم */
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
const hit = ([x, y]) => box && Math.abs(x - box.x) < box.bw / 2 + 50 && Math.abs(y - box.y) < box.bh / 2 + 50;
let grab = null;
cv.addEventListener('touchstart', e => { if (hit(pt(e.touches[0]))) e.preventDefault(); }, { passive: false });
cv.addEventListener('pointerdown', e => {
  const p = pt(e); if (!hit(p)) return;
  grab = [p[0] - box.x, p[1] - box.y]; cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  const p = pt(e); if (!grab) { cv.classList.toggle('over', !!hit(p)); return; }
  let x = p[0] - grab[0]; guide = Math.abs(x - CW / 2) < 16; if (guide) x = CW / 2;
  S.align = guide ? 'center' : ''; S.x = x; S.y = clamp(p[1] - grab[1], 60, CH - 60); sync(); draw();
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { grab = null; guide = false; draw(); });

/* ---------- الأدوات ---------- */
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const frame = d => `<svg viewBox="0 0 84 42" aria-hidden="true">${d}</svg><em>نص</em>`;
const R = x => `<rect x="3" y="4" width="78" height="34" rx="9" ${x}/>`;
const TOOLS = [
  ['size', 'حجم الخط', [
    ['down', 'تصغير', ico('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500L21 21M7.500 10.500h6')],
    ['up', 'تكبير', ico('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500L21 21M7.500 10.500h6M10.500 7.500v6')]]],
  ['weight', 'وزن الخط', [
    ['regular', 'عادي', '<em style="font-weight:400">نص</em>'],
    ['italic', 'مائل', '<em style="font-weight:400;transform:skewX(-14deg)">نص</em>'],
    ['bold', 'عريض', '<em style="font-size:22px">نص</em>']]],
  ['color', 'تلوين النص', []],
  ['align', 'محاذاة النص', [
    ['right', 'يمين', ico('M4 6h16M10 10.500h10M4 15h16M10 19.500h10')],
    ['center', 'وسط', ico('M4 6h16M7 10.500h10M4 15h16M7 19.500h10')],
    ['left', 'يسار', ico('M4 6h16M4 10.500h10M4 15h16M4 19.500h10')]]],
  ['move', 'اتجاهات النص', [
    ['down', 'أسفل', ico('M12 4v16M6 14l6 6 6-6')],
    ['up', 'أعلى', ico('M12 20V4M6 10l6-6 6 6')],
    ['right', 'يمين', ico('M4 12h16M14 6l6 6-6 6')],
    ['left', 'يسار', ico('M20 12H4M10 6l-6 6 6 6')]]],
  ['style', 'أنماط النص', [
    ['glow', 'متوهج', '<em>نص</em>', 's-glow'], ['shadow', 'ظل', '<em>نص</em>', 's-shadow'],
    ['outline', 'محدد', '<em>نص</em>', 's-outline'], ['bg', 'خلفية ملونة', '<em>نص</em>', 's-bg']]],
  ['shape', 'أشكال النص', [
    ['ticket', 'إطار مزخرف', frame('<path d="M11 4H73A8 8 0 0 0 81 12V30A8 8 0 0 0 73 38H11A8 8 0 0 0 3 30V12A8 8 0 0 0 11 4Z"/>'), 'f'],
    ['dotted', 'إطار منقط', frame(R('stroke-dasharray=".01 4.200" stroke-width="2.200"')), 'f'],
    ['dashed', 'إطار متقطع', frame(R('stroke-dasharray="6 5"')), 'f'],
    ['solid', 'إطار معبأ', frame(R('fill="#fff"')), 'f f-solid'],
    ['line', 'إطار', frame(R('')), 'f']]]
];
const COLORS = [['#ffffff', 'أبيض'], ['#000000', 'أسود'], ['#9c9b9b', 'رمادي'], ['#e3d0b8', 'بيج'], ['#f3bd27', 'أصفر'], ['#228b45', 'أخضر'], ['#7a4a26', 'بني'], ['#72323b', 'عنابي'], ['#7f6397', 'بنفسجي'], ['#3a68b2', 'أزرق'], ['#00494a', 'أخضر غامق']];
const btns = {};
const act = {
  size: v => { S.size = clamp(S.size + (v === 'up' ? 6 : -6), 32, 200); },
  weight: v => { if (v === 'regular') S.bold = S.italic = false; else S[v] = !S[v]; },
  align: v => { S.align = v; },
  move: v => {
    const m = measure(clean() || 'اسمك هنا'); S.x = m.x; S.y = m.y;
    if (v === 'left' || v === 'right') { S.align = ''; S.x += v === 'right' ? 12 : -12; } else S.y += v === 'down' ? 12 : -12;
  },
  style: v => { S.style = S.style === v ? '' : v; },
  shape: v => { S.shape = S.shape === v ? '' : v; }
};
const isOn = (g, v) => g === 'weight' ? (v === 'regular' ? !S.bold && !S.italic : S[v]) : g === 'color' ? S.color === v : S[g] === v;
function sync() { for (const k in btns) { const [g, v] = k.split(':'); btns[k].setAttribute('aria-pressed', isOn(g, v)); } $('pickIn').value = S.color; }
function apply(g, v) { act[g](v); sync(); draw(); }
function openTab(g) {
  document.querySelectorAll('fieldset').forEach(f => f.classList.toggle('on', f.dataset.g === g));
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
}
for (const [g, title, items] of TOOLS) {
  const f = el('fieldset', '', `<legend>${title}</legend>`); f.dataset.g = g; $('groups').append(f);
  const tab = el('button', '', title); tab.dataset.g = g; tab.onclick = () => openTab(g); $('tabs').append(tab);
  for (const [v, name, inner, cls] of items) {
    const b = el('button', 't ' + (cls || ''), `<span>${inner}</span>${g === 'shape' ? '' : name}`); b.type = 'button';
    if (g === 'shape') b.setAttribute('aria-label', name);
    f.append(b);
    if (g === 'size' || g === 'move') { // الضغط المطوّل يكرر
      let t = 0; const stop = () => { clearTimeout(t); t = 0; };
      b.addEventListener('pointerdown', e => { if (e.button) return; stop(); const rep = () => { apply(g, v); t = setTimeout(rep, 55); }; apply(g, v); t = setTimeout(rep, 380); });
      for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop);
      b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('click', e => { if (e.detail === 0) apply(g, v); });
    } else { btns[g + ':' + v] = b; b.onclick = () => apply(g, v); }
  }
  if (g === 'color') {
    const p = el('label', 'pick', 'A<i></i><input type="color" id="pickIn" aria-label="لون من اختيارك">'); f.append(p);
    p.querySelector('input').addEventListener('input', e => { S.color = e.target.value; S.ownColor = true; sync(); draw(); });
    for (const [c, name] of COLORS) {
      const b = el('button', 'sw'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', name); b.title = name;
      b.onclick = () => { S.color = c; S.ownColor = true; sync(); draw(); }; btns['color:' + c] = b; f.append(b);
    }
  }
}
openTab('size');
$('reset').onclick = () => { Object.assign(S, { size: 68, ownColor: false, bold: false, italic: false, style: '', shape: '' }); place(); sync(); draw(); };
$('name').addEventListener('input', e => { S.text = e.target.value; draw(); preload(); });
$('name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

/* ---------- التحميل بالدقة الكاملة 2160×3840 ---------- */
const full = {};
function loadFull(i) {
  const n = id2(i);
  if (!full[n]) {
    for (const o in full) delete full[o]; // نحتفظ ببطاقة وحدة فقط بالذاكرة
    full[n] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = `cards/full/${n}.js`;
      s.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = window.CARD_FULL[n]; delete window.CARD_FULL[n]; s.remove(); };
      s.onerror = no; document.head.append(s);
    });
    full[n].catch(() => delete full[n]);
  }
  return full[n];
}
let pre = 0; function preload() { clearTimeout(pre); pre = setTimeout(() => loadFull(current).catch(() => {}), 500); }

const saver = window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : null;
const hold = $('hold');
let holdURL = '';
function showHold(blob) { URL.revokeObjectURL(holdURL); holdURL = $('holdImg').src = URL.createObjectURL(blob); hold.showModal(); }
$('holdX').onclick = () => hold.close();
hold.addEventListener('click', e => { if (e.target === hold && e.clientY < hold.getBoundingClientRect().top) hold.close(); });

$('save').onclick = async () => {
  const b = $('save'), msg = $('msg'); if (b.getAttribute('aria-busy') === 'true') return;
  b.setAttribute('aria-busy', 'true'); msg.textContent = 'نجهّز الصورة…';
  try {
    await window.FONTS_READY;
    const im = await loadFull(current), c = document.createElement('canvas'); c.width = 2160; c.height = 3840;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, 2160, 3840);
    const t = clean(); if (t) paint(x, 2, t);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .93)); c.width = 0;
    const file = new File([blob], `هلت عزايمه${t ? ' - ' + t.replace(/[\\/:*?"<>|]/g, '') : ''}.jpg`, { type: 'image/jpeg' });
    if (window.claude && window.claude.use) { // نسخة الرابط على claude.ai: الحفظ يمر من عندهم
      const dl = await Promise.race([saver, new Promise(r => setTimeout(r, 4000, null))]);
      if (dl) {
        try { await dl.save({ filename: file.name, data: blob }); msg.textContent = 'تم حفظ الصورة'; return; }
        catch (e) { if (e.code === 'declined') { msg.textContent = ''; return; } }
      }
      showHold(blob); msg.textContent = ''; return;
    }
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && navigator.canShare && navigator.canShare({ files: [file] })) { // الآيفون: قائمة المشاركة فيها «حفظ الصورة»
      try { await navigator.share({ files: [file] }); msg.textContent = ''; return; }
      catch (e) { if (e.name === 'AbortError') { msg.textContent = ''; return; } }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    msg.textContent = 'تم تحميل الصورة';
  } catch (e) { msg.textContent = 'ما قدرنا نجهّز الصورة. تأكد من الاتصال وجرّب مرة ثانية.'; }
  finally { b.removeAttribute('aria-busy'); }
};

/* ---------- كتابة العنوان بحركة اليد ---------- */
const title = $('title');
let writing = 0;
async function loadPen(name) {
  const p = window.PEN[name];
  if (!p.time) {
    const im = new Image(); im.src = p.map; await im.decode();
    const c = document.createElement('canvas'); c.width = p.w; c.height = p.h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, p.w, p.h).data; p.time = new Uint8Array(p.w * p.h);
    for (let i = 0; i < p.time.length; i++) p.time[i] = d[i * 4];
  }
  return p;
}
function writeWord(p, img, run) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1);
  const dur = p.dur * (window.SITE.write || 4.5) / 4.5, place = getComputedStyle(img); // المدة والمكان من لوحة التحكم
  const L = img.offsetLeft, T = img.offsetTop, w = img.offsetWidth, h = img.offsetHeight;
  c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.cssText = `left:${L}px;top:${T}px;width:${w}px;height:${h}px;translate:${place.translate};scale:${place.scale};display:${place.display}`;
  title.append(c);
  const mask = document.createElement('canvas'); mask.width = p.w; mask.height = p.h;
  const mx = mask.getContext('2d'), data = mx.createImageData(p.w, p.h), px = new Uint32Array(data.data.buffer);
  const lut = new Uint32Array(256);
  let t = 0, prev = 0;
  return new Promise(done => {
    const frame = now => {
      if (run !== writing) { c.remove(); return done(); }
      t += prev ? Math.min(40, now - prev) / 1000 : 0; prev = now;
      const q = Math.min(1, t / dur), head = q * 260;
      for (let i = 0; i < 256; i++) lut[i] = (clamp((head - i) / 5, 0, 1) * 255 << 24 | 0xffffff) >>> 0; // حافة الحبر ناعمة
      for (let i = 0; i < px.length; i++) px[i] = lut[p.time[i]];
      mx.putImageData(data, 0, 0);
      x.globalCompositeOperation = 'copy'; x.drawImage(img, 0, 0, c.width, c.height);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0, c.width, c.height);
      if (q < 1) requestAnimationFrame(frame); else done(c);
    };
    requestAnimationFrame(frame);
  });
}
async function writeTitle() {
  const run = ++writing, words = [['hallat', title.querySelector('.hallat')], ['azayimah', title.querySelector('.azayimah.ink')]];
  title.querySelectorAll('canvas').forEach(e => e.remove());
  if (calm || !window.PEN) { title.classList.add('done'); return; }
  title.classList.remove('done');
  try {
    const pens = await Promise.all(words.map(async ([n, img]) => { await img.decode(); return loadPen(n); }));
    await new Promise(r => setTimeout(r, 300));
    await Promise.all(words.map(([, img], i) => writeWord(pens[i], img, run))); // الكلمتين مع بعض
  } catch (e) { /* لو صار شي، يظهر العنوان كامل */ }
  if (run !== writing) return;
  title.classList.add('done'); title.querySelectorAll('canvas').forEach(e => e.remove());
}
title.onclick = writeTitle; // الضغط على العنوان يعيد الكتابة
let titleW = title.offsetWidth;
addEventListener('resize', () => { // تغيّر المقاس أثناء الكتابة: يظهر العنوان كامل
  if (title.offsetWidth === titleW) return; titleW = title.offsetWidth;
  if (!title.classList.contains('done')) { writing++; title.classList.add('done'); title.querySelectorAll('canvas').forEach(e => e.remove()); }
});
writeTitle();

/* ---------- مربع المنصات ---------- */
const sheet = $('sheet');
$('social').onclick = () => sheet.showModal();
$('sheetX').onclick = () => sheet.close();
sheet.addEventListener('click', e => { // الضغط خارج المربع، أو اختيار منصة، يقفله
  const r = sheet.getBoundingClientRect();
  if (e.target.closest('a') || (e.target === sheet && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) sheet.close();
});

go(0); layout(); drawStars();
const hot = window.claude && window.claude.hot; // يرجّع الاسم والبطاقة لو تحدّثت الصفحة وهي مفتوحة
if (hot && hot.snapshot) hot.snapshot(() => ({ name: S.text, card: current }));
if (hot && hot.ready) hot.ready(d => { if (!d) return; if (d.card) go(d.card); if (d.name) { $('name').value = S.text = d.name; draw(); } });
if (window.FONTS_READY) window.FONTS_READY.then(draw);
})();
