(() => {
'use strict';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const CHALK = '#eef4fb', RED = '#ff5b4a', DIM = '#9db8d8';
const FONT = '"Gill Sans","Gill Sans MT","Trebuchet MS",Calibri,sans-serif';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', resize); resize();

let best = 0;
try { best = +localStorage.getItem('redline-best') || 0; } catch (e) {}
$('best').textContent = best;

const keys = {}, mouse = { x: 0, y: 0, down: false };
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
  if (S.state === 'upgrade' && '123'.includes(e.key) && S.opts[+e.key - 1]) pick(S.opts[+e.key - 1]);
  if (S.state === 'over' && e.code === 'KeyR') start();
});
addEventListener('keyup', e => keys[e.code] = false);
cv.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
cv.addEventListener('mousedown', e => { mouse.down = true; mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('mouseup', () => mouse.down = false);
addEventListener('blur', () => { mouse.down = false; for (const k in keys) keys[k] = false; });

const TYPES = {
  chaser: { n: 3, r: 14, hp: 1, sp: 95, pts: 10 },
  dart:   { n: 4, r: 11, hp: 1, sp: 185, pts: 15 },
  brute:  { n: 6, r: 26, hp: 7, sp: 55, pts: 50 }
};
const UPGRADES = [
  { n: 'Faster pen', d: '+25% fire rate', f: p => p.rate *= 1.25 },
  { n: 'Heavier lead', d: '+1 damage per shot', f: p => p.dmg++ },
  { n: 'Double stroke', d: '+1 projectile per shot', f: p => p.multi++, ok: p => p.multi < 5 },
  { n: 'Piercing tip', d: 'Shots pass through 1 more enemy', f: p => p.pierce++ },
  { n: 'Light frame', d: '+15% move speed', f: p => p.spd *= 1.15 },
  { n: 'Wider margin', d: '+2 max health and heal 2', f: p => { p.max += 2; p.hp = Math.min(p.max, p.hp + 2); } },
  { n: 'Quick step', d: 'Dash recharges 30% faster', f: p => p.dashCd *= 0.7, ok: p => p.dashCd > 0.5 }
];

let S = { state: 'menu', p: {}, e: [], b: [], pt: [], q: [] };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const show = id => { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); };

function start() {
  S = {
    state: 'play', e: [], b: [], pt: [], q: [], wave: 0, score: 0, chain: 0, chainT: 0, shake: 0, sT: 0, opts: [],
    p: { x: W / 2, y: H / 2, vx: 0, vy: 0, hp: 5, max: 5, spd: 240, rate: 4, dmg: 1, multi: 1, pierce: 0,
         dashCd: 2, dashT: 0, dashing: 0, inv: 0, fire: 0 }
  };
  show(null); nextWave();
}

function nextWave() {
  S.wave++;
  const n = 5 + S.wave * 3;
  S.q = [];
  for (let i = 0; i < n; i++) {
    const r = Math.random();
    S.q.push(S.wave > 2 && r > 0.88 ? 'brute' : S.wave > 1 && r < 0.3 ? 'dart' : 'chaser');
  }
  S.sT = 1; S.state = 'play';
}

function spawn(k) {
  const t = TYPES[k], side = Math.random() * 4 | 0, m = 40;
  const x = side % 2 ? (side === 1 ? W + m : -m) : Math.random() * W;
  const y = side % 2 ? Math.random() * H : (side === 0 ? -m : H + m);
  const hp = t.hp + (k === 'brute' ? Math.floor(S.wave / 3) : 0);
  S.e.push({ k, x, y, r: t.r, hp, max: hp, sp: t.sp * (1 + S.wave * 0.02), a: Math.random() * 6, f: 0, vx: 0, vy: 0 });
}

function burst(x, y, n, c, sp = 220) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = sp * (0.3 + Math.random());
    S.pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.4 + Math.random() * 0.3, a, c });
  }
}

function update(dt) {
  const p = S.p;
  let dx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let dy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  const m = Math.hypot(dx, dy); if (m) { dx /= m; dy /= m; }
  const aim = Math.atan2(mouse.y - p.y, mouse.x - p.x);
  p.dashT -= dt; p.inv -= dt; p.fire -= dt; S.chainT -= dt;
  if (S.chainT <= 0) S.chain = 0;

  if ((keys.Space || keys.ShiftLeft) && p.dashT <= 0) {
    const a = m ? Math.atan2(dy, dx) : aim;
    p.dashT = p.dashCd; p.dashing = 0.14; p.inv = Math.max(p.inv, 0.3);
    p.vx = Math.cos(a) * 950; p.vy = Math.sin(a) * 950;
    burst(p.x, p.y, 10, CHALK, 120);
  }
  if (p.dashing > 0) p.dashing -= dt;
  else {
    const k = Math.min(1, dt * 12);
    p.vx += (dx * p.spd - p.vx) * k; p.vy += (dy * p.spd - p.vy) * k;
  }
  p.x = clamp(p.x + p.vx * dt, 16, W - 16); p.y = clamp(p.y + p.vy * dt, 16, H - 16);

  if (mouse.down && p.fire <= 0) {
    p.fire = 1 / p.rate;
    for (let i = 0; i < p.multi; i++) {
      const a = aim + (i - (p.multi - 1) / 2) * 0.13;
      S.b.push({ x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680, l: 0.9, pr: p.pierce, h: new Set() });
    }
  }

  S.sT -= dt;
  if (S.q.length && S.sT <= 0) { spawn(S.q.pop()); S.sT = Math.max(0.12, 0.45 - S.wave * 0.02); }

  for (const e of S.e) {
    const a = Math.atan2(p.y - e.y, p.x - e.x);
    e.vx += (Math.cos(a) * e.sp - e.vx) * Math.min(1, dt * 4);
    e.vy += (Math.sin(a) * e.sp - e.vy) * Math.min(1, dt * 4);
    e.a += dt * (e.k === 'dart' ? 6 : 1.2); e.f -= dt;
  }
  for (let i = 0; i < S.e.length; i++) for (let j = i + 1; j < S.e.length; j++) {
    const a = S.e[i], b = S.e[j], ox = b.x - a.x, oy = b.y - a.y, d = Math.hypot(ox, oy), min = a.r + b.r;
    if (d > 0 && d < min) { const k = (min - d) / d * 0.5; a.x -= ox * k; a.y -= oy * k; b.x += ox * k; b.y += oy * k; }
  }
  for (const e of S.e) { e.x += e.vx * dt; e.y += e.vy * dt; }

  for (const b of S.b) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt;
    if (b.x < -20 || b.y < -20 || b.x > W + 20 || b.y > H + 20) b.l = 0;
    for (const e of S.e) {
      if (b.l <= 0) break;
      if (b.h.has(e) || Math.hypot(e.x - b.x, e.y - b.y) > e.r + 4) continue;
      b.h.add(e); e.hp -= p.dmg; e.f = 0.08; e.vx += b.vx * 0.15; e.vy += b.vy * 0.15;
      burst(b.x, b.y, 3, RED, 120);
      if (b.pr-- <= 0) b.l = 0;
    }
  }
  S.b = S.b.filter(b => b.l > 0);

  for (const e of S.e) if (e.hp <= 0) {
    S.chain++; S.chainT = 2.5;
    S.score += TYPES[e.k].pts * mult();
    burst(e.x, e.y, 10 + e.r / 3, RED); S.shake = Math.max(S.shake, e.k === 'brute' ? 9 : 2);
  }
  S.e = S.e.filter(e => e.hp > 0);

  for (const e of S.e) if (p.inv <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 11) {
    p.hp--; p.inv = 1.1; S.shake = 12; S.chain = 0;
    burst(p.x, p.y, 16, CHALK);
    const a = Math.atan2(p.y - e.y, p.x - e.x); p.vx = Math.cos(a) * 500; p.vy = Math.sin(a) * 500; p.dashing = 0.1;
    if (p.hp <= 0) return gameOver();
  }

  for (const q of S.pt) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.94; q.vy *= 0.94; q.l -= dt; }
  S.pt = S.pt.filter(q => q.l > 0);
  S.shake *= 0.88;

  if (!S.q.length && !S.e.length) offerUpgrades();
}

const mult = () => Math.min(1 + Math.floor(S.chain / 5), 8);

function offerUpgrades() {
  S.state = 'upgrade'; S.p.hp = Math.min(S.p.max, S.p.hp + 1);
  const pool = UPGRADES.filter(u => !u.ok || u.ok(S.p)).sort(() => Math.random() - 0.5);
  S.opts = pool.slice(0, 3);
  $('upT').textContent = `Wave ${S.wave} cleared. Pick one change.`;
  const box = $('opts'); box.innerHTML = '';
  S.opts.forEach((u, i) => {
    const b = document.createElement('button'); b.className = 'opt';
    b.innerHTML = `<i>${i + 1}</i><span><b>${u.n}</b><small>${u.d}</small></span>`;
    b.onclick = () => pick(u); box.appendChild(b);
  });
  show('up');
}
function pick(u) { u.f(S.p); show(null); mouse.down = false; nextWave(); }

function gameOver() {
  S.state = 'over';
  const isBest = S.score > best;
  if (isBest) { best = S.score; try { localStorage.setItem('redline-best', best); } catch (e) {} }
  $('best').textContent = best;
  $('stats').innerHTML = `Score ${S.score}${isBest ? ' (new best)' : ''}<br>Reached wave ${S.wave}<br>Best ${best}`;
  show('over');
}

function poly(x, y, r, n, rot) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) { const a = rot + i * 6.283 / n; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  if (!S.p || S.state === 'menu') return;
  const p = S.p;
  ctx.save();
  if (!calm && S.shake > 0.5) ctx.translate((Math.random() - .5) * S.shake, (Math.random() - .5) * S.shake);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  for (const q of S.pt) {
    ctx.strokeStyle = q.c; ctx.globalAlpha = clamp(q.l * 2, 0, 1); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + Math.cos(q.a) * 7, q.y + Math.sin(q.a) * 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const e of S.e) {
    const t = TYPES[e.k];
    ctx.lineWidth = 3; ctx.strokeStyle = e.f > 0 ? CHALK : RED;
    poly(e.x, e.y, e.r, t.n, e.a); ctx.stroke();
    if (e.max > 1) { ctx.lineWidth = 2; poly(e.x, e.y, e.r * 0.8 * e.hp / e.max, t.n, e.a); ctx.stroke(); }
  }

  ctx.strokeStyle = CHALK; ctx.lineWidth = 3;
  for (const b of S.b) {
    const m = Math.hypot(b.vx, b.vy);
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx / m * 14, b.y - b.vy / m * 14); ctx.stroke();
  }

  if (S.state !== 'over') {
    const blink = p.inv > 0 && Math.floor(S.p.inv * 20) % 2;
    ctx.globalAlpha = blink ? 0.3 : 1;
    ctx.lineWidth = 3; ctx.strokeStyle = CHALK;
    ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 6.283); ctx.stroke();
    const a = Math.atan2(mouse.y - p.y, mouse.x - p.x);
    ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * 11, p.y + Math.sin(a) * 11); ctx.lineTo(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 24); ctx.stroke();
    ctx.globalAlpha = 1;
    const ready = 1 - clamp(p.dashT / p.dashCd, 0, 1);
    ctx.lineWidth = 2; ctx.strokeStyle = ready >= 1 ? CHALK : DIM;
    ctx.beginPath(); ctx.arc(p.x, p.y, 19, -1.57, -1.57 + 6.283 * ready); ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = CHALK; ctx.font = `600 18px ${FONT}`; ctx.textBaseline = 'top';
  ctx.textAlign = 'left'; ctx.fillText(`Wave ${S.wave}`, 24, 22);
  for (let i = 0; i < p.max; i++) {
    ctx.beginPath(); ctx.arc(32 + i * 20, 62, 7, 0, 6.283);
    ctx.strokeStyle = i < p.hp ? RED : DIM; ctx.lineWidth = 2; ctx.stroke();
    if (i < p.hp) { ctx.fillStyle = RED; ctx.fill(); }
  }
  ctx.fillStyle = CHALK; ctx.textAlign = 'center';
  ctx.font = `300 44px ${FONT}`; ctx.fillText(S.score, W / 2, 16);
  if (mult() > 1) { ctx.font = `600 16px ${FONT}`; ctx.fillStyle = RED; ctx.fillText(`x${mult()} chain`, W / 2, 68); }
  ctx.textAlign = 'right'; ctx.fillStyle = DIM; ctx.font = `16px ${FONT}`; ctx.fillText(`Best ${best}`, W - 24, 24);
}

let last = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min((t - last) / 1000 || 0, 0.033); last = t;
  if (S.state === 'play') update(dt);
  draw();
}
requestAnimationFrame(loop);

$('start').onclick = start;
$('again').onclick = start;
})();
