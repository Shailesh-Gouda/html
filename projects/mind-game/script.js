(() => {
'use strict';
const $ = s => document.querySelector(s);
const scr = $('#screen'), meta = $('#meta'), tm = $('#timer i');
const R = a => a[Math.random() * a.length | 0];
const shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
let best = 0;
try { best = +localStorage.getItem('uq-best') || 0; } catch (e) {}

const Q = [
  { q: 'How many months have 28 days?', o: ['1', '2', '12', 'Only February'], a: '12', why: 'All of them. Yes, even July.' },
  { q: 'A farmer has 17 sheep. All but 9 run away. How many are left?', o: ['8', '9', '17', '0'], a: '9', why: '"All but 9" means 9 stayed. Reading is half the battle.' },
  { q: 'Which weighs more: a kilo of feathers or a kilo of bricks?', o: ['Bricks', 'Feathers', 'Same weight', 'Feathers, they are fluffy'], a: 'Same weight', why: 'A kilo is a kilo. Bricks just hurt more.' },
  { q: 'Which word is spelled wrong in every dictionary?', o: ['Wrong', 'Dictionary', 'Spelled', 'None of them'], a: 'Wrong', why: 'Look at it. W-R-O-N-G. The dictionary agrees.' },
  { q: 'How many animals did Moses take on the ark?', o: ['2 of each', '0', '12', '40'], a: '0', why: 'That was Noah. Moses had a sea to deal with.' },
  { q: 'You are in a race and pass the person in 2nd place. What place are you in?', o: ['1st', '2nd', '3rd', 'Lost'], a: '2nd', why: 'You took their spot. You did not pass the leader. Sorry.' },
  { q: 'Which number does not belong: 2, 4, 6, 7?', o: ['2', '4', '6', '7'], a: '7', why: 'Everyone else is even. Seven is just different. Relatable.' },
  { q: 'What comes next: 1, 1, 2, 3, 5, ...?', o: ['6', '7', '8', '10'], a: '8', why: 'Add the last two numbers: 3 + 5 = 8.' },
  { q: '5 machines make 5 widgets in 5 minutes. How long for 100 machines to make 100 widgets?', o: ['100 minutes', '20 minutes', '5 minutes', '1 minute'], a: '5 minutes', why: 'One machine, one widget, 5 minutes. More machines, same story.' },
  { q: 'A rooster lays an egg on a barn roof. Which way does it roll?', o: ['Left', 'Right', 'Down', 'It does not'], a: 'It does not', why: 'Roosters do not lay eggs. Please sit down.' },
  { q: 'A bat and a ball cost 1.10 together. The bat costs 1.00 more than the ball. How much is the ball?', o: ['10 cents', '5 cents', '1 cent', '15 cents'], a: '5 cents', why: 'Ball 5, bat 1.05. Everybody says 10. Everybody is wrong.' },
  { q: 'How many times can you subtract 10 from 100?', o: ['10', 'Once', '9', 'Forever'], a: 'Once', why: 'After that you are subtracting from 90.' },
  { q: 'What can you hold in your left hand but never in your right?', o: ['A hot pan', 'Your right elbow', 'A secret', 'Time'], a: 'Your right elbow', why: 'Try it. We will wait.' },
  { q: 'What has hands but cannot clap?', o: ['A clock', 'A seal', 'A ghost', 'Your uncle'], a: 'A clock', why: 'Clocks have hands. Seals can clap. Learn something.' },
  { t: 'tap', q: 'Tap the circle exactly 7 times. Not 6. Not 8.', why: 'Seven. Exactly. Frankly, creepy.' },
  { t: 'wait', q: 'Do NOT touch the screen for 4 seconds. Easy, right?', why: 'You did nothing. Greatest achievement of the day.' }
];
const WRONG = ['Wrong. Confidently, though.', 'Bold. Incorrect, but bold.', 'The quiz felt that.', 'Your brain buffered.', 'Strike. Your teacher sighs.', 'So close. Not really.'];
const RIGHT = ['Correct. Do not let it go to your head.', 'Fine. You get a tiny tick.', 'Suspicious. Did you google?', 'Brain works. Noted.', 'Correct, and we are all shocked.'];
const GRADES = [
  ['F-', 'The quiz has never seen anything like it.'],
  ['D', 'Technically, you showed up.'],
  ['C', 'Average. Like a sandwich.'],
  ['B-', 'Solid. Your brain is mostly plugged in.'],
  ['A', 'Annoyingly good. The teacher is suspicious.'],
  ['A+', 'Perfect. Please stop. Everyone is nervous.']
];

let st = null, to = 0, locked = false;

function timer(s, fn) {
  clearTimeout(to);
  tm.style.transition = 'none'; tm.style.transform = 'scaleX(1)'; tm.offsetWidth;
  tm.style.transition = `transform ${s}s linear`; tm.style.transform = 'scaleX(0)';
  to = setTimeout(fn, s * 1000);
}
function stopTimer() { clearTimeout(to); tm.style.transition = 'none'; tm.style.transform = 'scaleX(0)'; }

function updateMeta() {
  meta.hidden = false;
  meta.innerHTML = `<span>Question ${st.i + 1} of ${st.qs.length}</span>` +
    `<span>${[0, 1, 2].map(k => `<b class="${k < st.strikes ? 'on' : ''}">✗</b>`).join('')}</span>` +
    `<span>Score ${st.score}</span>`;
}

function intro() {
  stopTimer(); meta.hidden = true;
  scr.innerHTML = `<h1 class="title">Pop Quiz (Unfair)</h1>
    <p>Ten questions. Three strikes. The quiz is not on your side.</p>
    <p class="note">Read carefully. Then read again.</p>
    <button class="btn" id="go">Start</button>
    <p class="small">Best: ${best} of 10</p>`;
  $('#go').onclick = run;
}

function run() { st = { qs: shuf(Q).slice(0, 10), i: 0, score: 0, strikes: 0 }; ask(); }

function ask() {
  const q = st.qs[st.i]; locked = false; updateMeta();
  if (q.t === 'tap') return tap(q);
  if (q.t === 'wait') return wait(q);
  scr.innerHTML = `<h2 class="q">${q.q}</h2><div class="opts">${shuf(q.o).map(x => `<button class="opt">${x}</button>`).join('')}</div>`;
  scr.querySelectorAll('.opt').forEach(b => b.onclick = () => judge(b.textContent === q.a, q.why));
  timer(14, () => judge(false, q.why, true));
}

function tap(q) {
  let n = 0;
  scr.innerHTML = `<h2 class="q">${q.q}</h2><button class="tapper" id="tp">0</button>`;
  $('#tp').onclick = e => {
    n++; e.currentTarget.textContent = n;
    if (n > 7) judge(false, `That was ${n}. The number was seven.`);
  };
  timer(6, () => judge(n === 7, n === 7 ? q.why : `You tapped ${n}. Counting is hard, allegedly.`));
}

function wait(q) {
  scr.innerHTML = `<h2 class="q">${q.q}</h2><button class="opt" style="margin-top:auto">Tap me (please)</button>`;
  scr.onpointerdown = () => judge(false, 'You touched it. It said not to.');
  timer(4, () => judge(true, q.why));
}

function judge(ok, why, late) {
  if (locked) return;
  locked = true; stopTimer(); scr.onpointerdown = null;
  ok ? st.score++ : st.strikes++;
  updateMeta();
  const last = st.strikes >= 3 || st.i + 1 >= st.qs.length;
  scr.innerHTML = `<div class="stamp ${ok ? 'ok' : ''}">${ok ? 'OK, FINE' : late ? 'TOO SLOW' : 'WRONG'}</div>
    <p class="roast">${late ? 'Time ran out. The quiz waited. Rudely.' : R(ok ? RIGHT : WRONG)}</p>
    <p class="note">${why}</p>
    <button class="btn" id="nx">${last ? 'See report card' : 'Next question'}</button>`;
  $('#nx').onclick = () => { if (last) end(); else { st.i++; ask(); } };
}

function end() {
  stopTimer(); meta.hidden = true;
  const s = st.score, g = GRADES[s >= 10 ? 5 : Math.floor(s / 2)];
  if (s > best) { best = s; try { localStorage.setItem('uq-best', best); } catch (e) {} }
  scr.innerHTML = `<h2 class="q">Report card</h2>
    <div class="grade">${g[0]}</div>
    <p class="roast">${g[1]}</p>
    <p>${s} of 10 correct.${st.strikes >= 3 ? ` Expelled after ${st.i + 1} questions.` : ''}</p>
    <p class="small">Best: ${best} of 10</p>
    <button class="btn" id="again">Restart</button>`;
  $('#again').onclick = run;
}

intro();
})();
