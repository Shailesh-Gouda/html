(() => {
'use strict';
const $ = s => document.querySelector(s);
const board = $('#board'), msg = $('#msg');
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // N E S W = bits 1, 2, 4, 8
const R = n => Math.random() * n | 0;
const rot = (m, k) => { k = ((k % 4) + 4) % 4; while (k--) m = ((m << 1) | (m >> 3)) & 15; return m; };
const sizeFor = l => Math.min(3 + Math.floor((l - 1) / 2), 8);

let level = 1;
try { level = +localStorage.getItem('hd-level') || 1; } catch (e) {}
let P;

function tree(n) {
  const base = new Array(n * n).fill(0), seen = new Array(n * n).fill(0), act = [R(n * n)];
  seen[act[0]] = 1;
  while (act.length) {
    const a = R(act.length), c = act[a], x = c % n, y = c / n | 0, o = [];
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d], ny = y + DY[d];
      if (nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]) o.push(d);
    }
    if (!o.length) { act.splice(a, 1); continue; }
    const d = o[R(o.length)], nc = (y + DY[d]) * n + x + DX[d];
    base[c] |= 1 << d; base[nc] |= 1 << ((d + 2) % 4); seen[nc] = 1; act.push(nc);
  }
  return base;
}

function litSet(base, k, n, src) {
  const L = new Set([src]), q = [src];
  while (q.length) {
    const c = q.pop(), m = rot(base[c], k[c]), x = c % n, y = c / n | 0;
    for (let d = 0; d < 4; d++) {
      if (!(m & (1 << d))) continue;
      const nx = x + DX[d], ny = y + DY[d];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      const nc = ny * n + nx;
      if (!L.has(nc) && (rot(base[nc], k[nc]) & (1 << ((d + 2) % 4)))) { L.add(nc); q.push(nc); }
    }
  }
  return L;
}

function generate() {
  const n = sizeFor(level), base = tree(n), src = (n >> 1) * n + (n >> 1);
  let k;
  do { k = base.map(() => R(4)); } while (litSet(base, k, n, src).size === n * n);
  let par = 0;
  base.forEach((b, i) => { for (let t = 0; t < 4; t++) if (rot(rot(b, k[i]), t) === b) { par += t; break; } });
  P = { n, base, src, k, k0: k.slice(), par, moves: 0, won: false };
}

function build() {
  const n = P.n;
  board.style.setProperty('--n', n);
  board.classList.remove('won'); board.innerHTML = '';
  P.base.forEach((m, i) => {
    const b = document.createElement('button'), leaf = [1, 2, 4, 8].includes(m);
    b.className = 'tile';
    b.style.setProperty('--d', ((i % n) + (i / n | 0)) * 45 + 'ms');
    b.setAttribute('aria-label', `Row ${(i / n | 0) + 1}, column ${i % n + 1}. Rotate pipe`);
    b.innerHTML = `<span class="p">${['n', 'e', 's', 'w'].map((c, d) => m & (1 << d) ? `<i class="arm ${c}"></i>` : '').join('')}<i class="hub${leaf ? ' leaf' : ''}${i === P.src ? ' src' : ''}"></i></span>`;
    b.onclick = () => turn(i);
    board.appendChild(b);
  });
  $('#lvl').textContent = level; $('#par').textContent = P.par;
  msg.innerHTML = '<p>Tap a tile to rotate it. Connect every pipe to the red tap.</p>';
  paint();
}

function paint() {
  const L = litSet(P.base, P.k, P.n, P.src);
  [...board.children].forEach((b, i) => { b.style.setProperty('--r', P.k[i]); b.classList.toggle('lit', L.has(i)); });
  $('#mv').textContent = P.moves;
  return L.size === P.n * P.n;
}

function turn(i) {
  if (P.won) return;
  P.k[i]++; P.moves++;
  if (paint()) win();
}

function win() {
  P.won = true; board.classList.add('won');
  const v = P.moves <= P.par ? 'Perfect. Show-off.' : P.moves <= P.par * 1.4 ? 'Nice and tidy.' : 'Wet, but it works.';
  msg.innerHTML = `<p class="done">Watered in ${P.moves} moves. ${v}</p><button class="btn" id="next">Next level</button>`;
  $('#next').onclick = () => { level++; try { localStorage.setItem('hd-level', level); } catch (e) {} fresh(); };
}

function fresh() { generate(); build(); }

$('#reset').onclick = () => { P.k = P.k0.slice(); P.moves = 0; P.won = false; build(); };
$('#new').onclick = fresh;
fresh();
})();
