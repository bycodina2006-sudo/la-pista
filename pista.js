'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const node = (parent, name, attrs = {}) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let lang = 'ca', active = 0;

/* One object per reason to train: the whole page reads from the active one.
   c colour, img object (k: its size), w/s type weight and width. Texts: run (painted on the lanes), n name, t text, l list, b note, m WhatsApp */
const GOALS = [
  { id: 'esquena', c: '#c4161c', img: 'roller', w: 800, s: 120,
    ca: { run: 'ESQUENA FORTA', n: "Em fa mal l’esquena", t: "Treballem perquè l’esquena tingui més suport i menys por de moure’s.", l: ['Força i control del core', 'Mobilitat de maluc i columna', 'Aprendre a ajupir-te i a carregar pes'], b: 'Si tens un informe o una prova, porta-la el primer dia.', m: "Em fa mal l’esquena." },
    es: { run: 'ESPALDA FUERTE', n: 'Me duele la espalda', t: 'Trabajamos para que la espalda tenga más apoyo y menos miedo a moverse.', l: ['Fuerza y control del core', 'Movilidad de cadera y columna', 'Aprender a agacharte y a cargar peso'], b: 'Si tienes un informe o una prueba, tráela el primer día.', m: 'Me duele la espalda.' } },
  { id: 'lesio', c: '#1f4fd8', img: 'band', k: .8, w: 900, s: 62,
    ca: { run: 'TORNA A POC A POC', n: "Torno d’una lesió", t: 'Adaptem cada exercici al que pots fer avui, i pugem a poc a poc.', l: ['Moviments que no irritin la zona', 'Recuperar força de manera progressiva', 'Tornar al que feies abans'], b: "Explica'ns què t'ha dit el metge o el fisio.", m: "Torno d’una lesió." },
    es: { run: 'VUELVE POCO A POCO', n: 'Vuelvo de una lesión', t: 'Adaptamos cada ejercicio a lo que puedes hacer hoy, y subimos poco a poco.', l: ['Movimientos que no irriten la zona', 'Recuperar fuerza de forma progresiva', 'Volver a lo que hacías antes'], b: 'Cuéntanos qué te ha dicho el médico o el fisio.', m: 'Vuelvo de una lesión.' } },
  { id: 'forca', c: '#1c1314', img: 'kettlebell', w: 900, s: 100,
    ca: { run: 'MÉS FORÇA', n: 'Vull guanyar força', t: 'Tècnica primer, pes després.', l: ['Els moviments bàsics, ben fets', 'Càrregues que pugen amb criteri', 'Seguiment del que aixeques'], b: 'No cal que sàpigues fer servir cap màquina.', m: 'Vull guanyar força.' },
    es: { run: 'MÁS FUERZA', n: 'Quiero ganar fuerza', t: 'Técnica primero, peso después.', l: ['Los movimientos básicos, bien hechos', 'Cargas que suben con criterio', 'Seguimiento de lo que levantas'], b: 'No hace falta que sepas usar ninguna máquina.', m: 'Quiero ganar fuerza.' } },
  { id: 'zero', c: '#0b7a4b', img: 'dumbbell', w: 480, s: 125,
    ca: { run: 'COMENÇA AVUI', n: 'Fa temps que no em moc', t: 'Comencem pel que el teu cos pot fer ara, sense comparar-te amb ningú.', l: ['Sessions curtes i assumibles', 'Agafar el costum abans que el ritme', 'Força per al dia a dia: escales, bosses, criatures'], b: 'Vine amb roba còmoda. Res més.', m: 'Fa temps que no em moc.' },
    es: { run: 'EMPIEZA HOY', n: 'Hace tiempo que no me muevo', t: 'Empezamos por lo que tu cuerpo puede hacer ahora, sin compararte con nadie.', l: ['Sesiones cortas y asumibles', 'Coger el hábito antes que el ritmo', 'Fuerza para el día a día: escaleras, bolsas, niños'], b: 'Ven con ropa cómoda. Nada más.', m: 'Hace tiempo que no me muevo.' } },
  { id: 'meno', c: '#8a2a6b', img: 'plate', w: 700, s: 80,
    ca: { run: 'CUIDA ELS OSSOS', n: 'Passo la menopausa', t: 'La força ajuda a cuidar músculs i ossos en aquesta etapa.', l: ['Entrenament de força adaptat', "Cura de l’esquena i la postura", 'Intensitat segons com et trobes aquell dia'], b: 'Si prens medicació o tens osteoporosi, digues-nos-ho abans.', m: 'Estic passant la menopausa i vull entrenar.' },
    es: { run: 'CUIDA TUS HUESOS', n: 'Estoy en la menopausia', t: 'La fuerza ayuda a cuidar músculos y huesos en esta etapa.', l: ['Entrenamiento de fuerza adaptado', 'Cuidado de la espalda y la postura', 'Intensidad según cómo te encuentres ese día'], b: 'Si tomas medicación o tienes osteoporosis, dínoslo antes.', m: 'Estoy en la menopausia y quiero entrenar.' } }
];
const N = GOALS.length;

/* ---------- Hero ---------- */
const hero = $('#hero'), ground = $('.ground'), track = $('.words'), objs = $$('.obj'), ghosts = $$('.echo'), LANES = 5;
const claim = $('.claim'), goalBox = $('.goal');
let W = 0, H = 0, mid = 0, S = 0, gap = 0, cx = 0, laneH = 0, words = [];
let touched = false, inView = true;
let pos = calm ? 0 : -2, vel = 0, target = 0, drag = null, clock = 0, last = 0, raf = 0, trail = [];
let mx = 0, my = 0, px = 0, py = 0; // where the mouse is (-1 to 1) and the eased value the picture uses

const wide = () => W > 820;
// centre line of the track: low on the left, high on the right
const curve = x => mid - H * ((wide() ? .24 : .05) * Math.sin(clamp(x / W - .5, -.62, .62) * Math.PI * .86));
function lane(off) { // the centre line pushed off along its normal
  let d = '';
  for (let x = -W * .12; x <= W * 1.12; x += Math.max(8, W / 90)) {
    const s = (curve(x + 1) - curve(x - 1)) / 2, k = Math.hypot(1, s);
    d += `${d ? 'L' : 'M'}${(x - s / k * off).toFixed(1)} ${(curve(x) + off / k).toFixed(1)}`;
  }
  return d;
}
function layHero() {
  W = hero.clientWidth; H = hero.clientHeight;
  // room for the longest goal text, so nothing ever sits on top of it
  goalBox.style.minHeight = ''; let tall = 0; const now = active;
  for (const g of GOALS) { $('#g-name').textContent = g[lang].n; $('#g-text').textContent = g[lang].t; tall = Math.max(tall, goalBox.offsetHeight); }
  $('#g-name').textContent = GOALS[now][lang].n; $('#g-text').textContent = GOALS[now][lang].t;
  const low = goalBox.offsetTop + goalBox.offsetHeight - tall, top = claim.offsetTop + claim.offsetHeight;
  if (wide()) {
    laneH = Math.min(H * .088, W * .058); S = Math.min(H * .68, W * .42); gap = W * .33; cx = W * .52;
    const fit = () => { mid = H * .575; mid -= Math.max(0, curve(goalBox.offsetLeft) + laneH * LANES / 2 + 18 - low); return [...claim.children].every(e => curve(claim.offsetLeft + e.offsetLeft + e.offsetWidth) - laneH * LANES / 2 > claim.offsetTop + e.offsetTop + e.offsetHeight); };
    while (!fit() && laneH > 26) laneH -= 1;
  } else {
    const room = low - top; laneH = clamp(room * .13, 22, 64); S = Math.min(W * .8, room * .98); gap = Math.max(S * .88, W * .5); cx = W / 2; mid = top + room * .48;
  }
  hero.style.setProperty('--s', S + 'px');
  for (const s of [ground, track]) { s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.replaceChildren(); }
  const grain = node(ground, 'pattern', { id: 'grain', width: 220, height: 220, patternUnits: 'userSpaceOnUse' });
  node(grain, 'image', { width: 220, height: 220, href: getComputedStyle(root).getPropertyValue('--grain').trim().slice(5, -2).replace(/\\(.)/g, '$1') });
  node(ground, 'path', { class: 'tar', d: lane(0), 'stroke-width': laneH * LANES });
  node(ground, 'path', { d: lane(0), fill: 'none', stroke: 'url(#grain)', 'stroke-width': laneH * LANES });
  for (let i = 0; i <= LANES; i++) node(ground, 'path', { class: 'line', d: lane((i - LANES / 2) * laneH) });
  words = Array.from({ length: LANES }, (_, i) => {
    node(track, 'path', { id: 'l' + i, d: lane((i - LANES / 2 + .5) * laneH + laneH * .29), fill: 'none' });
    const t = node(track, 'text', { 'font-size': laneH * .82 }), p = node(t, 'textPath', { href: '#l' + i });
    return { t, p, period: 1, dir: i % 2 ? 1 : -1 };
  });
  paintWords(); draw();
}
function paintWords() {
  const g = GOALS[active], unit = g[lang].run + ' ';
  for (const w of words) {
    w.t.style.fontVariationSettings = `"wght" ${g.w}, "wdth" ${g.s}`;
    w.p.textContent = unit.repeat(10); w.period = w.p.getComputedTextLength() / 10 || 1;
    w.p.textContent = unit.repeat(Math.ceil(W * 1.45 / w.period) + 1);
  }
  moveWords();
}
function moveWords() {
  for (const w of words) { const o = (clock * W * .035 * w.dir) % w.period; w.p.setAttribute('startOffset', (o > 0 ? o - w.period : o).toFixed(1)); }
}
const wrap = d => ((d + N / 2) % N + N) % N - N / 2; // after the last one, the first comes back
function place(el, d, size = 1) {
  const x = cx + d * gap, k = size * (1 - Math.min(1, Math.abs(d)) * .48), y = curve(clamp(x, 0, W));
  // the closer to the front, the more it follows the mouse
  el.style.transform = `translate3d(${(x - S / 2 + px * 34 * k).toFixed(1)}px,${(y - S / 2 + py * 22 * k).toFixed(1)}px,0) perspective(900px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 13).toFixed(2)}deg) rotate(${(d * 16 + clamp(vel * -5, -14, 14)).toFixed(2)}deg) scale(${k.toFixed(3)})`;
}
function draw() {
  objs.forEach((o, i) => { const d = wrap(i - pos); o.style.zIndex = 10 - Math.round(Math.abs(d) * 3); o.style.opacity = clamp((N / 2 - Math.abs(d)) * 4, 0, 1); place(o, d, GOALS[i].k); });
  const fast = clamp((Math.abs(vel) - 1.2) / 3, 0, 1);
  ghosts.forEach((g, i) => { const past = trail[Math.max(0, trail.length - 1 - (i + 1) * 3)] ?? pos; g.style.opacity = fast * (i ? .15 : .3); if (fast) place(g, wrap(active - past), GOALS[active].k); });
}
function setActive(i, commit) {
  i = ((i % N) + N) % N; const changed = i !== active; active = i; const g = GOALS[i], T = g[lang];
  root.style.setProperty('--c', g.c);
  $('#g-name').textContent = T.n; $('#g-text').textContent = T.t; $('#pick').src = ghosts[0].src = ghosts[1].src = `img/${g.img}.webp?v=6`;
  if (commit) form.elements.goal.value = g.id;
  if (changed && touched) navigator.vibrate?.(8);
  if (words.length) paintWords();
  message();
}
function go(to) { target = to; if (calm) { pos = to; vel = 0; setActive(to, true); draw(); } else wake(); }
function frame(t) {
  raf = 0; const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; clock += dt;
  if (!drag) { // critically damped spring, starts from wherever the hand left it
    const w = 9; vel += (w * w * (target - pos) - 2 * w * vel) * dt; pos += vel * dt;
    if (Math.abs(target - pos) < .0005 && Math.abs(vel) < .002) { pos = target; vel = 0; }
  }
  px += (mx - px) * (1 - Math.exp(-dt * 7)); py += (my - py) * (1 - Math.exp(-dt * 7));
  trail.push(pos); if (trail.length > 12) trail.shift();
  const near = ((Math.round(pos) % N) + N) % N; if (near !== active) setActive(near, Boolean(drag) || touched);
  moveWords(); draw(); wake();
}
function wake() { if (!raf && inView && !calm && !document.hidden) { raf = requestAnimationFrame(frame); } }

hero.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('a, button')) return;
  drag = { id: e.pointerId, x: e.clientX, from: pos, hist: [[e.timeStamp, e.clientX]], on: false };
});
hero.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!drag.on) { if (Math.abs(dx) < 8) return; drag.on = touched = true; drag.x = e.clientX; hero.setPointerCapture(e.pointerId); hero.classList.add('drag'); return; }
  pos = drag.from - dx / gap; drag.hist.push([e.timeStamp, e.clientX]); if (drag.hist.length > 5) drag.hist.shift();
  const [a, b] = [drag.hist[0], drag.hist.at(-1)]; vel = -(b[1] - a[1]) / gap / Math.max(.016, (b[0] - a[0]) / 1000);
  if (calm) draw();
});
const drop = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const on = drag.on; drag = null; hero.classList.remove('drag');
  if (on) go(Math.round(pos + clamp(vel * .18, -1.4, 1.4))); else vel = 0;
};
hero.addEventListener('pointerup', drop); hero.addEventListener('pointercancel', drop);
if (matchMedia('(hover: hover)').matches) {
  hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); mx = (e.clientX - b.left) / W * 2 - 1; my = (e.clientY - b.top) / H * 2 - 1; });
  hero.addEventListener('pointerleave', () => { mx = my = 0; });
}
const step = d => { touched = true; go(Math.round(target) + d); };
$('#prev').addEventListener('click', () => step(-1)); $('#next').addEventListener('click', () => step(1));
hero.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
$('#g-go').addEventListener('click', () => setActive(active, true));

/* ---------- Four lanes: the answers write the message ---------- */
const form = $('#plan'), SAY = {
  level: { 0: ['No he entrenat mai.', 'No he entrenado nunca.'], 1: ['Entrenava, però ho vaig deixar fa temps.', 'Entrenaba, pero lo dejé hace tiempo.'], 2: ['Ja entreno.', 'Ya entreno.'] },
  days: { 1: ['un dia per setmana', 'un día por semana'], 2: ['dos dies per setmana', 'dos días por semana'], 3: ['tres dies o més per setmana', 'tres días o más por semana'], x: ['els dies que em recomaneu', 'los días que me recomendéis'] },
  when: { m: ['al matí', 'por la mañana'], d: ['al migdia', 'al mediodía'], t: ['a la tarda', 'por la tarde'] }
};
function message() {
  const d = Object.fromEntries(new FormData(form)), i = lang === 'ca' ? 0 : 1, say = (a, b) => i ? b : a, n = Object.keys(d).length;
  const goal = GOALS.find(g => g.id === d.goal)?.[lang], when = [SAY.days[d.days]?.[i], SAY.when[d.when]?.[i]].filter(Boolean).join(', ');
  const text = [say('Hola! Vinc de la web.', '¡Hola! Vengo de la web.'), goal?.m, SAY.level[d.level]?.[i], when && `${say('Em va bé', 'Me va bien')} ${when}.`, say('Podem parlar?', '¿Podemos hablar?')].filter(Boolean).join(' ');
  $('#msg').textContent = text;
  $('#wa').href = 'https://wa.me/34605032640?text=' + encodeURIComponent(text);
  $('#count').textContent = n === 4 ? say('Arribada. El teu missatge és a punt.', 'Llegada. Tu mensaje está listo.')
    : n ? say(`${n} de 4 carrils. Ja el pots enviar, o acabar-lo.`, `${n} de 4 calles. Ya lo puedes enviar, o acabarlo.`)
    : say('El teu missatge, de moment:', 'Tu mensaje, de momento:');
  const box = $('#detail'); box.hidden = !goal;
  if (goal) {
    box.querySelector('ul').replaceChildren(...goal.l.map(x => Object.assign(document.createElement('li'), { textContent: x })));
    box.querySelector('p').textContent = goal.b;
  }
}
form.addEventListener('change', e => {
  if (e.target.name === 'goal') { // same state as the hero: bring its object to the front
    const i = GOALS.findIndex(g => g.id === e.target.value); target = pos = Math.round(pos) + wrap(i - Math.round(pos)); vel = 0; touched = true; setActive(i); draw();
  } else { navigator.vibrate?.(8); message(); }
});
form.addEventListener('submit', e => e.preventDefault());

/* ---------- Opening hours, always in Girona time ---------- */
const DAYS = { ca: ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'], es: ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'] };
function hours(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), h = +p.hour + p.minute / 60, say = (a, b) => lang === 'ca' ? a : b;
  const open = day < 5 && h >= 7 && h < 21;
  const next = day < 5 && h < 7 ? say('avui a les 7:00', 'hoy a las 7:00') : day < 4 || day === 6 ? say('demà a les 7:00', 'mañana a las 7:00') : say('dilluns a les 7:00', 'el lunes a las 7:00');
  $('#state').textContent = open ? say('Ara és obert, fins a les 21:00.', 'Ahora está abierto, hasta las 21:00.') : say(`Ara és tancat. Obre ${next}.`, `Ahora está cerrado. Abre ${next}.`);
  $('#week').replaceChildren(...DAYS[lang].map((d, i) => {
    const r = document.createElement('div'), b = document.createElement('i');
    r.className = (i < 5 ? 'open' : '') + (i === day ? ' now' : ''); b.style.setProperty('--h', h / 24 * 100 + '%'); r.append(d, b); return r;
  }));
}

/* ---------- One lap: drag the runner, tap the track or press the button ---------- */
const lap = $('.lap'), oval = $('.oval svg'), runner = $('#runner'), runBtn = $('#run'), done = $('#done'), stages = $$('#stages li'), metres = $('#metres');
let path, mark, dots = [], len = 0, u = 0, uv = 0, goalU = 0, stage = -1, grab = null, lapRaf = 0, lapLast = 0; // u: share of the lap, 0 to 1
function stadium(w0, h0, i) {
  const w = w0 - 2 * i, h = h0 - 2 * i, r = Math.min(w, h) / 2;
  return w > h
    ? `M${i + w - r} ${i + h}A${r} ${r} 0 0 0 ${i + w - r} ${i}L${i + r} ${i}A${r} ${r} 0 0 0 ${i + r} ${i + h}Z`
    : `M${i + w} ${i + h - r}L${i + w} ${i + r}A${r} ${r} 0 0 0 ${i} ${i + r}L${i} ${i + h - r}A${r} ${r} 0 0 0 ${i + w} ${i + h - r}Z`;
}
function layLap() {
  const { width: w, height: h } = oval.getBoundingClientRect(); if (!w) return;
  const lw = clamp(Math.min(w, h) * (w < 600 ? .038 : .047), 9, 32), line = (d, width) => node(oval, 'path', { class: 'line', d, 'stroke-width': width });
  oval.replaceChildren(); oval.setAttribute('viewBox', `0 0 ${w} ${h}`);
  node(oval, 'path', { class: 'tar', d: stadium(w, h, 2 * lw), 'stroke-width': 4 * lw });
  for (let i = 0; i <= 4; i++) line(stadium(w, h, i * lw), 2);
  path = node(oval, 'path', { d: stadium(w, h, 2.5 * lw), fill: 'none' }); len = path.getTotalLength();
  for (let q = 0; q < 4; q++) { // start line across the track, shorter ticks every 100 m
    const a = path.getPointAtLength(len * q / 4), b = path.getPointAtLength(len * q / 4 + 1); let nx = a.y - b.y, ny = b.x - a.x;
    if (nx * (w / 2 - a.x) + ny * (h / 2 - a.y) < 0) { nx = -nx; ny = -ny; }
    const out = q ? .5 : 2.5, inn = q ? .5 : 1.5;
    line(`M${a.x - nx * lw * out} ${a.y - ny * lw * out}L${a.x + nx * lw * inn} ${a.y + ny * lw * inn}`, q ? 4 : 6);
  }
  mark = line(stadium(w, h, 2.5 * lw), lw * .34); mark.setAttribute('stroke-dasharray', len); mark.setAttribute('stroke-linecap', 'round');
  dots = Array.from({ length: 120 }, (_, i) => path.getPointAtLength(len * i / 120));
  runner.style.setProperty('--r', Math.max(36, lw * 1.5) + 'px');
  runLap();
}
function runLap() {
  if (!len) return;
  const p = path.getPointAtLength(len * u), s = Math.round(u * 4);
  mark.setAttribute('stroke-dashoffset', len * (1 - u)); mark.style.opacity = u > .002 ? 1 : 0;
  runner.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
  metres.textContent = Math.round(u * 400);
  if (s !== stage) { stage = s; stages.forEach((li, i) => li.classList.toggle('on', i === s)); sayLap(); }
}
function sayLap() {
  runner.setAttribute('aria-valuenow', stage * 100); runner.setAttribute('aria-valuetext', `${stage * 100} m. ${stages[stage].textContent.trim()}`);
  const had = document.activeElement === runBtn; runBtn.hidden = stage === 4; done.hidden = stage !== 4;
  if (had && stage === 4) done.focus({ preventScroll: true }); // the keyboard stays on the button that replaces it
}
function runTo(s) {
  goalU = clamp(s, 0, 4) / 4;
  if (calm) { u = goalU; uv = 0; runLap(); } else lapRaf ||= requestAnimationFrame(t => { lapLast = t; lapFrame(t); });
}
function lapFrame(t) {
  lapRaf = 0; if (grab) return; // a finger on the runner wins at once
  const dt = Math.min(.034, (t - lapLast) / 1000); lapLast = t;
  const w = 6; uv += (w * w * (goalU - u) - 2 * w * uv) * dt; u = clamp(u + uv * dt, 0, 1);
  if (Math.abs(goalU - u) < .0004 && Math.abs(uv) < .004) { u = goalU; uv = 0; } else lapRaf = requestAnimationFrame(lapFrame);
  runLap();
}
const onTrack = e => { // nearest point of the lap to the pointer, 0 to 1
  const b = oval.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = 0, d = Infinity;
  dots.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; best = i; } }); return best / dots.length;
};
runner.addEventListener('pointerdown', e => { if (e.button) return; grab = { id: e.pointerId, t: e.timeStamp }; uv = 0; runner.setPointerCapture(e.pointerId); });
runner.addEventListener('pointermove', e => {
  if (!grab || e.pointerId !== grab.id) return;
  let d = onTrack(e) - u; d -= Math.round(d); if ((u === 0 || u === 1) && Math.abs(d) > .25) return; // start and finish share a line: no jumping across
  const was = u; u = clamp(u + d, 0, 1); uv = clamp((u - was) / Math.max(.008, (e.timeStamp - grab.t) / 1000), -1.5, 1.5); grab.t = e.timeStamp; runLap();
});
const letGo = e => { if (grab && e.pointerId === grab.id) { grab = null; runTo(Math.round((u + uv * .12) * 4)); } };
runner.addEventListener('pointerup', letGo); runner.addEventListener('pointercancel', letGo);
runner.addEventListener('keydown', e => {
  const to = { ArrowRight: stage + 1, ArrowUp: stage + 1, ArrowLeft: stage - 1, ArrowDown: stage - 1, Home: 0, End: 4 }[e.key];
  if (to !== undefined) { e.preventDefault(); runTo(to); }
});
oval.addEventListener('click', e => { if (!e.target.closest('.tar')) return; const s = Math.round(onTrack(e) * 4); runTo(s % 4 ? s : u > .5 ? 4 : 0); });
runBtn.addEventListener('click', () => runTo(Math.round(goalU * 4) + 1));

/* ---------- Language ---------- */
$$('[data-es]').forEach(e => e.dataset.ca = e.textContent);
function setLang(l) {
  lang = root.lang = l;
  $$('[data-es]').forEach(e => e.textContent = e.dataset[l]);
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('#prev').ariaLabel = 'Anterior'; $('#next').ariaLabel = l === 'ca' ? 'Següent' : 'Siguiente';
  $('#prog').href = 'programa.html' + (l === 'es' ? '?es' : ''); // the programme page opens in the same language
  runner.ariaLabel = l === 'ca' ? 'Volta a la pista' : 'Vuelta a la pista';
  setActive(active); hours(); if (W) layHero(); if (stage >= 0) sayLap();
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

/* ---------- Start ---------- */
setLang(location.search === '?es' ? 'es' : 'ca');
setInterval(() => hours(), 60000);
new ResizeObserver(layHero).observe(hero);
document.fonts.load('800 40px Archivo').then(layHero); // measure the words with the real font
document.addEventListener('visibilitychange', wake);
root.classList.add('run'); new ResizeObserver(layLap).observe(oval);
const once = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); once.unobserve(e.target); } }), { threshold: .4 });
[lap, $('.where')].forEach(e => once.observe(e));
// the hero sleeps when it is off screen; the bottom bar hides where its links already are
const seen = new Map(), io = new IntersectionObserver(es => {
  es.forEach(e => seen.set(e.target, e.isIntersecting)); inView = seen.get(hero); wake();
  $('#dock').classList.toggle('on', ![...seen.values()].some(Boolean));
});
[hero, $('.plan'), $('footer')].forEach(e => io.observe(e));
