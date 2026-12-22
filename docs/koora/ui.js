/* بيانات الأندية والقوائم والتحكم والصوت */
{
const { Match, FORMS, DT, L, W, clamp } = FB, $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
/* a اللون الأساسي، b الثاني، p النقشة، s الشورت، k الجوارب. التقييمات تقديرية: هجوم، وسط، دفاع */
const K = (a, b, p = 'solid', s = b, k = a) => ({ a, b, p, s, k });
const TEAMS = [
  ['الهلال', 'الرياض', 85, 85, 83, K('#1552c0', '#ffffff', 'solid', '#1552c0'), K('#ffffff', '#1552c0')],
  ['النصر', 'الرياض', 86, 83, 81, K('#fbd20b', '#14337f', 'solid', '#14337f', '#fbd20b'), K('#14337f', '#fbd20b')],
  ['الاتحاد', 'جدة', 83, 82, 79, K('#f7c600', '#111111', 'stripes', '#111111', '#111111'), K('#ffffff', '#111111')],
  ['الأهلي', 'جدة', 84, 83, 82, K('#0b7a43', '#ffffff', 'solid', '#ffffff'), K('#ffffff', '#0b7a43')],
  ['القادسية', 'الخبر', 82, 80, 79, K('#c8102e', '#f5c518', 'solid', '#c8102e'), K('#ffffff', '#c8102e')],
  ['التعاون', 'بريدة', 77, 76, 75, K('#fcd116', '#1c4ea1', 'solid', '#1c4ea1'), K('#1c4ea1', '#fcd116')],
  ['الاتفاق', 'الدمام', 76, 76, 75, K('#c4161c', '#0b7a3e', 'solid', '#0b7a3e'), K('#ffffff', '#0b7a3e')],
  ['نيوم', 'تبوك', 78, 77, 76, K('#1d5fe0', '#7cc8f5', 'solid', '#1d5fe0'), K('#f2efe6', '#1d5fe0')],
  ['الشباب', 'الرياض', 76, 75, 74, K('#ffffff', '#1a1a1a', 'solid', '#1a1a1a', '#ffffff'), K('#1a1a1a', '#f58220')],
  ['الفتح', 'المبرز', 74, 74, 72, K('#0b4ea2', '#ffffff', 'solid', '#0b4ea2'), K('#ffffff', '#0a8f4d')],
  ['الخليج', 'سيهات', 75, 74, 72, K('#f8cf13', '#0d7a3c', 'solid', '#0d7a3c'), K('#0d7a3c', '#f8cf13')],
  ['الفيحاء', 'المجمعة', 73, 73, 72, K('#f47b20', '#1f3f94', 'solid', '#1f3f94'), K('#1f3f94', '#f47b20')],
  ['الحزم', 'الرس', 72, 72, 71, K('#f6d21c', '#1b4aa0', 'half', '#1b4aa0'), K('#ffffff', '#1b4aa0')],
  ['الخلود', 'الرس', 73, 72, 70, K('#0f6b45', '#d3ab4e', 'solid', '#0f6b45'), K('#ffffff', '#d3ab4e')],
  ['الرياض', 'الرياض', 72, 72, 70, K('#c9152b', '#111111', 'stripes', '#111111', '#111111'), K('#ffffff', '#c9152b')],
  ['أبها', 'أبها', 71, 71, 70, K('#2467c9', '#ffffff', 'band', '#ffffff'), K('#d3232f', '#ffffff')],
  ['الفيصلي', 'حرمة', 71, 71, 71, K('#7b1534', '#ffffff', 'solid', '#7b1534'), K('#ffffff', '#7b1534')],
  ['الدرعية', 'الدرعية', 76, 75, 73, K('#5d2f26', '#e6d5b8', 'solid', '#5d2f26'), K('#e6d5b8', '#2e6b45')]
].map(([name, city, atk, mid, def, h, a]) => ({ name, city, atk, mid, def, kits: [h, a, K('#20242c', h.a === '#1a1a1a' ? '#ffffff' : h.a, 'sash', '#20242c', '#20242c')] }));
const POS = { GK: 'حارس', RB: 'ظهير أيمن', LB: 'ظهير أيسر', CB: 'قلب دفاع', DM: 'محور', CM: 'وسط', AM: 'صانع لعب', RM: 'وسط أيمن', LM: 'وسط أيسر', RW: 'جناح أيمن', LW: 'جناح أيسر', ST: 'مهاجم' };
const PAT = { solid: 'سادة', stripes: 'خطوط طولية', hoops: 'خطوط عرضية', half: 'نصفين', band: 'حزام', sash: 'وشاح' };

/* داخل منصة تنافس: اللعبة في إطار، ترسل الخروج والنتيجة للصفحة الأم */
const HOST = /[?&]tn=1/.test(location.search) && self !== top, tell = d => { if (HOST) parent.postMessage(d, location.origin); };

/* ---------- الحالة ---------- */
let S = { team: [0, 1], kit: [0, 0], ed: {}, form: '4-3-3', names: {}, half: 150, level: 1, night: 1, cam: 'auto' };
try { Object.assign(S, JSON.parse(localStorage.getItem('match-v1') || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem('match-v1', JSON.stringify(S)); } catch (e) { } };
const kitOf = (s, i = S.kit[s]) => S.ed[S.team[s] + '-' + i] || TEAMS[S.team[s]].kits[i];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const ink = h => lum(h) > .55 ? '#12151b' : '#ffffff', clash = () => dist(kitOf(0).a, kitOf(1).a) < 105;
function fixClash() { if (!clash()) return; for (const i of [0, 1, 2]) { S.kit[1] = i; if (!clash()) return; } }

/* لاعبون برقم ومركز، والاسم يكتبه اللاعب بنفسه */
function squad(ti) {
  const t = TEAMS[ti]; let x = ti * 97 + 13; const r = n => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648 * n, v = (b, s = 6) => Math.round(clamp(b + r(s) - s / 2, 35, 95));
  const D = [['GK', 1], ['RB', 2], ['CB', 4], ['CB', 5], ['LB', 3], ['DM', 6], ['CM', 8], ['CM', 14], ['RW', 7], ['ST', 9], ['LW', 11], ['GK', 22], ['CB', 15], ['LB', 13], ['CM', 16], ['AM', 10], ['RW', 17], ['ST', 19]];
  return D.map(([pos, n], i) => { const s = i > 10 ? -3 : 0, A = t.atk + s, M = t.mid + s, F = t.def + s; let o;
    if (pos === 'GK') o = { pac: 55, sho: 30, pas: v(M - 12), def: 45, gk: v(F + 2) };
    else if ('RBLBCB'.includes(pos)) o = { pac: v(pos === 'CB' ? F - 5 : F + 4), sho: v(F - 24), pas: v(M - 5), def: v(pos === 'CB' ? F + 4 : F - 1), gk: 20 };
    else if (pos === 'ST' || pos[1] === 'W') o = { pac: v(A + 4), sho: v(pos === 'ST' ? A + 4 : A - 2), pas: v(A - 3), def: v(42, 10), gk: 20 };
    else o = { pac: v(M - 3), sho: v(M - 6), pas: v(M + 4), def: v(pos === 'DM' ? M + 1 : M - 12), gk: 20 };
    const q = pos === 'GK' ? o.gk : 'RBLBCB'.includes(pos) ? o.def * .55 + o.pac * .25 + o.pas * .2 : pos === 'ST' || pos[1] === 'W' ? o.sho * .45 + o.pac * .35 + o.pas * .2 : o.pas * .5 + o.def * .2 + o.sho * .15 + o.pac * .15 + 3;
    return Object.assign(o, { id: ti + '-' + n, n, pos, ov: Math.round(q) }); });
}
const nm = a => S.names[a.id] || POS[a.pos], nmg = a => S.names[a.id] || 'رقم ' + a.n;
/* يوزّع أفضل لاعب لكل مركز في الخطة */
const NEAR = { RB: ['RB', 'CB', 'LB'], LB: ['LB', 'CB', 'RB'], CB: ['CB', 'LB', 'RB', 'DM'], DM: ['DM', 'CM', 'AM', 'CB'], CM: ['CM', 'AM', 'DM'], AM: ['AM', 'CM', 'LW'], RM: ['RW', 'CM', 'AM', 'RB'], LM: ['LW', 'CM', 'AM', 'LB'], RW: ['RW', 'LW', 'ST', 'AM'], LW: ['LW', 'RW', 'ST', 'AM'], ST: ['ST', 'LW', 'RW'], GK: ['GK'] };
function arrange(list, f) { const left = list.slice(), xi = FORMS[f].map(s => { let b = 0, bs = -1e9; left.forEach((a, i) => { const k = NEAR[s[0]].indexOf(a.pos), q = (k < 0 ? -60 : -k * 7) + a.ov * .5 - (a.pos === 'GK' && s[0] !== 'GK' ? 200 : 0); if (q > bs) { bs = q; b = i; } }); return left.splice(b, 1)[0]; }); return xi.concat(left); }
let my = arrange(squad(S.team[0]), S.form), myT = S.team[0];

/* ---------- القميص ---------- */
let uid = 0;
function shirt(k, n) {
  const id = 'c' + uid++, B = 'M30 8 L42 4 Q50 12 58 4 L70 8 L96 26 L86 44 L74 38 L74 96 Q50 101 26 96 L26 38 L14 44 L4 26Z'; let g = '';
  if (k.p === 'stripes') g = [30, 46, 62].map(x => `<rect x="${x}" width="8" height="100" fill="${k.b}"/>`).join('');
  if (k.p === 'hoops') g = [22, 46, 70].map(y => `<rect y="${y}" width="100" height="12" fill="${k.b}"/>`).join(''); if (k.p === 'half') g = `<rect x="50" width="50" height="100" fill="${k.b}"/>`;
  if (k.p === 'band') g = `<rect y="36" width="100" height="22" fill="${k.b}"/>`; if (k.p === 'sash') g = `<path d="M22 8H42L80 100H58Z" fill="${k.b}"/>`; if (k.p === 'solid') g = `<path d="M4 26 14 44 19 41.500 9 22.500ZM96 26 86 44 81 41.500 91 22.500Z" fill="${k.b}"/>`;
  const f = k.p === 'solid' ? (Math.abs(lum(k.a) - lum(k.b)) > .25 ? k.b : ink(k.a)) : ink(k.a);
  return `<svg class="sh" viewBox="0 0 100 102" aria-hidden="true"><clipPath id="${id}"><path d="${B}"/></clipPath><g clip-path="url(#${id})"><rect width="100" height="102" fill="${k.a}"/>${g}<path d="M74 38V100H60Q70 70 74 38ZM96 26 86 44 74 38Z" fill="#000" opacity=".16"/><path d="M26 38Q30 60 27 97L34 98Q36 60 26 38Z" fill="#fff" opacity=".16"/></g><path d="M42 4Q50 12 58 4L55 3Q50 8 45 3Z" fill="${k.b}"/><path d="${B}" fill="none" stroke="#0004"/>${n != null ? `<text x="50" y="66" text-anchor="middle" font-family="Changa,Arial" font-weight="800" font-size="32" fill="${f}" stroke="${k.a}" stroke-width="${k.p === 'solid' ? 0 : 5}" paint-order="stroke">${n}</text>` : ''}</svg>`;
}
const vars = k => `--a:${k.a};--b:${k.b};--t:${ink(k.a)}`;

/* ---------- الشاشات ---------- */
let step = 1, edS = -1, live = false, sel = null, subs = 5;
const show = i => { step = i; $('s1').hidden = i > 2; $('s3').hidden = i !== 3; $('s4').hidden = i !== 4; draw(); save(); };
function draw() {
  if (step < 3) {
    $('ttl').textContent = step === 1 ? 'اختر الفريقين' : 'اختر الطقم'; $('back1').hidden = step === 1 && !HOST; $('back1').textContent = step === 1 ? 'خروج' : 'رجوع'; $('next1').textContent = step === 1 ? 'التالي: الطقم' : 'التالي: التشكيلة';
    $('duo').innerHTML = [0, 1].map(s => { const t = TEAMS[S.team[s]], k = kitOf(s);
      const body = step === 1 ? `<div class="rate"><span><b>${t.atk}</b>هجوم</span><span><b>${t.mid}</b>وسط</span><span><b>${t.def}</b>دفاع</span></div><div class="nav"><button class="ar" data-d="-1" data-s="${s}" aria-label="السابق">›</button><button data-all="${s}">كل الأندية</button><button class="ar" data-d="1" data-s="${s}" aria-label="التالي">‹</button></div>`
        : `<div class="kits">${[0, 1, 2].map(i => `<button data-k="${i}" data-s="${s}" aria-pressed="${S.kit[s] === i}">${shirt(kitOf(s, i))}${['أساسي', 'احتياطي', 'ثالث'][i]}</button>`).join('')}</div>${edS === s ? `<div class="ed">${[['a', 'القميص'], ['b', 'الثاني'], ['s', 'الشورت'], ['k', 'الجوارب']].map(([f, l]) => `<label>${l}<input type="color" id="c${f}${s}" data-f="${f}" data-s="${s}" value="${k[f]}"></label>`).join('')}<select id="cp${s}" data-f="p" data-s="${s}" aria-label="النقشة">${Object.entries(PAT).map(([v, l]) => `<option value="${v}"${k.p === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>` : `<div class="nav" style="margin-top:6px"><button data-ed="${s}">عدّل الألوان</button></div>`}${s && clash() ? '<p class="note">ألوان الفريقين متقاربة، الأفضل تغيّر طقم واحد.</p>' : ''}`;
      return `<div class="half ${s ? 'op' : ''}" style="${vars(k)}">${shirt(k, step === 1 ? null : 9)}<div class="inf"><span class="role">${s ? 'الخصم' : 'فريقك'}، ${t.city}</span><h2>${t.name}</h2>${body}</div></div>`; }).join('');
  } else if (step === 3) drawXI(); else {
    $('vs').innerHTML = [0, 1].map(s => `<div class="half ${s ? 'op' : ''}" style="${vars(kitOf(s))}">${shirt(kitOf(s))}<h3>${TEAMS[S.team[s]].name}</h3></div>`).join('');
    document.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(S[g.dataset.o]) === b.dataset.v)));
  }
}
const plr = (a, i, st = '', x = '') => `<button class="pl ${sel === i ? 'on' : ''} ${x}" data-i="${i}" style="${st}">${shirt(a.pos === 'GK' && (i === 0 || i > 10) ? GKK[0] : kitOf(0), a.n)}<i>${a.ov}</i><span>${esc(nm(a))}</span></button>`;
function drawXI() {
  $('ttl3').textContent = live ? `التبديلات الباقية: ${subs}` : 'رتّب تشكيلتك'; $('back3').hidden = live; $('next3').textContent = live ? 'كمّل المباراة' : 'التالي: المباراة';
  $('forms').innerHTML = Object.keys(FORMS).map(f => `<button data-form="${f}" aria-pressed="${f === S.form}">${f}</button>`).join('');
  $('pit').innerHTML = FORMS[S.form].map((s, i) => plr(my[i], i, `left:${50 + s[2] * 41}%;top:${i ? 76 - s[1] * 63 : 92}%`, live && M.P[i].out ? 'red' : '')).join('');
  $('bench').innerHTML = my.slice(11).map((a, j) => plr(a, j + 11, '', a.gone ? 'red' : '')).join('');
  const a = my[sel ?? -1]; $('inf').innerHTML = a ? `<input id="pname" maxlength="16" placeholder="اكتب اسم اللاعب" aria-label="اسم اللاعب" value="${esc(S.names[a.id] || '')}"><div class="stt">${(a.pos === 'GK' ? [['gk', 'حراسة'], ['pas', 'تمرير']] : [['pac', 'سرعة'], ['sho', 'تسديد'], ['pas', 'تمرير'], ['def', 'دفاع']]).map(([f, l]) => `<div>${l} ${a[f]}<u><s style="width:${a[f]}%"></s></u></div>`).join('')}</div>` : '<span style="grid-column:1/-1">المس لاعب وبعده لاعب ثاني عشان تبدّل بينهم. وتقدر تكتب اسم كل لاعب.</span>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = +d.s;
  if (d.d) { let t = S.team[s]; do t = (t + +d.d + TEAMS.length) % TEAMS.length; while (t === S.team[1 - s]); setTeam(s, t); }
  else if (d.all) { $('all').innerHTML = TEAMS.map((t, i) => i === S.team[1 - d.all] ? '' : `<button data-pick="${i}" data-s="${d.all}">${shirt(t.kits[0])}${t.name}</button>`).join(''); $('dlg').hidden = false; }
  else if (d.pick) { $('dlg').hidden = true; setTeam(s, +d.pick); }
  else if (d.k) { S.kit[s] = +d.k; draw(); } else if (d.ed) { edS = +d.ed; draw(); }
  else if (d.form) { S.form = d.form; if (!live) my = arrange(my, S.form); else if (!M.P.slice(0, 11).some(p => p.out)) my = arrange(my.slice(0, 11), S.form).concat(my.slice(11)); sel = null; draw(); }
  else if (b.classList.contains('pl')) tapPl(+d.i);
  else if (b.closest('.seg')) { const o = b.closest('.seg').dataset.o; S[o] = o === 'cam' ? d.v : +d.v; draw(); save(); }
  else if (d.act) ACT[d.act]();
});
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').hidden = true; });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'pname') { const a = my[sel]; if (t.value.trim()) S.names[a.id] = t.value.trim(); else delete S.names[a.id]; const q = document.querySelector(`.pl[data-i="${sel}"] span`); if (q) q.textContent = nm(a); save(); } });
document.addEventListener('change', e => { const t = e.target, d = t.dataset; if (d.f) { const s = +d.s; S.ed[S.team[s] + '-' + S.kit[s]] = Object.assign({}, kitOf(s), { [d.f]: t.value }); draw(); save(); } });
function setTeam(s, t) { S.team[s] = t; if (s === 0) S.kit[0] = 0; S.kit[1] = 0; fixClash(); if (s === 0) { my = arrange(squad(t), S.form); myT = t; sel = null; } draw(); save(); }
function tapPl(i) {
  if (sel === null || sel === i) { sel = sel === i ? null : i; return draw(); } const a = Math.min(sel, i), b = Math.max(sel, i), p = my[a], q = my[b];
  if (a > 10 || (a === 0) !== (q.pos === 'GK') || (live && (q.gone || M.P[a].out || (b < 11 && M.P[b].out) || (b > 10 && !subs)))) { sel = i; return draw(); }
  my[a] = q; my[b] = p; if (live && b > 10) { subs--; p.gone = true; } sel = null; draw();
}
$('back1').onclick = () => step === 1 ? tell({ koora: 'exit' }) : show(1); $('next1').onclick = () => { edS = -1; show(step + 1); }; $('back3').onclick = () => { sel = null; show(2); }; $('back4').onclick = () => show(3); $('next3').onclick = () => { sel = null; live ? endSubs() : show(4); }; $('start').onclick = () => begin();

/* ---------- الصوت ---------- */
const A = { on: true, init() { if (this.c) { this.c.resume(); return; } try { const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .1; d[i] = l * (1 + .35 * Math.sin(i / 9000)); } this.n = n; this.m = c.createGain(); this.m.connect(c.destination); const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = n; s.loop = true; f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = .5; this.g = c.createGain(); this.g.gain.value = 0; s.connect(f).connect(this.g).connect(this.m); s.start(); } catch (e) { this.c = null; } },
  crowd(v, t = .6) { if (this.c) this.g.gain.setTargetAtTime(v, this.c.currentTime, t); }, mute(x) { this.on = !x; if (this.c) this.m.gain.value = x ? 0 : 1; },
  tone(f, d, v, ty = 'square', to) { if (!this.c) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = ty; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(this.m); o.start(); o.stop(t + d); },
  kick(v) { this.tone(150, .13, clamp(v / 32, .12, .7), 'sine', 48); }, whistle(l) { this.tone(2350, l ? .9 : .32, .07); this.tone(2480, l ? .9 : .32, .06); }, post() { this.tone(820, .5, .22, 'triangle', 760); } };

/* ---------- المباراة ---------- */
const GKK = [K('#2bd07b', '#0c3a25', 'solid', '#0c3a25', '#2bd07b'), K('#c65bf0', '#2d0f3a', 'solid', '#2d0f3a', '#c65bf0')];
let M = null, V = null, run = false, last = 0, acc = 0, rc = 0, msgT = 0, repIn = 0, repS = 1, slow = 0, frames = 0;
const inp = { x: 0, z: 0 }, keys = {}, hold = {}; let stk = null, sprint = false;
function begin() {
  if (!window.THREE || !window.MODEL) { $('start').textContent = 'ما تحمّل محرك الرسم، تأكد من النت وحدّث الصفحة'; return; } save(); A.init(); fixClash();
  const kits = [0, 1].map(s => Object.assign({}, kitOf(s), { gk: GKK[s] })), of = ['4-3-3', '4-2-3-1', '4-4-2'][S.team[1] % 3]; my.forEach(a => { delete a.gone; delete a._s; delete a._y; }); subs = 5; live = false;
  M = new Match({ teams: [{ xi: my.slice(0, 11), form: S.form }, { xi: arrange(squad(S.team[1]), of).slice(0, 11), form: of }], human: 0, level: S.level, half: S.half });
  $('menu').hidden = true; $('game').hidden = false; $('pan').hidden = true; if (V) V.dispose();
  const old = $('cv'), c = old.cloneNode(); old.replaceWith(c); try { V = new View(c, M, kits, { night: !!S.night, cam: S.cam, names: S.team.map(t => TEAMS[t].name), label: p => p.t === 0 ? S.names[p.a.id] || '' : '' }); } catch (e) { console.error(e); V = null; panel('جهازك ما فتح الرسم ثلاثي الأبعاد', [['home', 'القائمة']]); return; }
  V.onRep = endRep; layout(); hud(true); run = true; last = 0; acc = 0; repIn = 0; A.crowd(.35); A.whistle(); say('انطلاقة المباراة'); if (!loopOn) { loopOn = true; requestAnimationFrame(loop); }
}
let loopOn = false;
const attacking = () => { const b = M.ball; if (M.phase === 'set') return M.sp_.team === 0; return b.owner ? b.owner.t === 0 : b.to ? b.to.t === 0 : M.poss === 0; };
function stickIn() { let x = 0, y = 0; if (stk) { x = stk.dx; y = stk.dy; } x += (keys.ArrowRight || 0) - (keys.ArrowLeft || 0); y += (keys.ArrowDown || 0) - (keys.ArrowUp || 0); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } const w = V.toWorld(x, y); inp.x = w[0]; inp.z = w[1]; inp.sprint = sprint || !!keys.Shift || !!(stk && stk.far); inp.press = !!(hold.through && !hold.through.atk); V.penZ = clamp(inp.z, -1, 1); }
const CH = { pass: .7, through: .7, lob: .8, shoot: .85 };
function down(b) { if (!M || !run || hold[b]) return; if (V.rep) return V.rep.i = 1e9; const atk = attacking(); hold[b] = { t: performance.now(), atk }; const el = document.querySelector(`[data-b=${b}]`); el.classList.add('dn'); if (!atk) { if (b === 'pass') inp.sw = 1; if (b === 'shoot') inp.tackle = 1; if (b === 'lob') inp.slide = 1; } }
function up(b) { const h = hold[b]; if (!h) return; delete hold[b]; document.querySelector(`[data-b=${b}]`).classList.remove('dn'); if (h.atk && !h.done) fire(b, h); }
function fire(b, h) { h.done = 1; const p = clamp((performance.now() - h.t) / 1000 / CH[b], 0, 1); inp.act = { k: b, p: p < .12 ? 0 : p, x: inp.x, z: inp.z }; }
function loop(now) {
  if (!V || $('game').hidden) { loopOn = false; return; } requestAnimationFrame(loop); const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
  if (run) { stickIn(); let pw = 0; for (const b in hold) { const h = hold[b]; if (h.atk && !h.done) { pw = clamp((now - h.t) / 1000 / CH[b], 0, 1); if (pw >= 1 && b === 'shoot') fire(b, h); } } $('pw').firstElementChild.style.width = pw * 100 + '%';
    if (!V.rep) { acc += dt; let n = 0; while (acc >= DT && n++ < 4) { acc -= DT; M.step(DT, inp); inp.act = inp.sw = inp.tackle = inp.slide = 0; if (rc++ % 2 === 0) V.record(); events(); if (repIn > 0 && (repIn -= DT) <= 0) { V.startReplay(repS); $('msg').textContent = ''; $('msg').className = ''; $('rep').hidden = false; $('hud').hidden = true; hold.shoot = hold.pass = undefined; delete hold.shoot; delete hold.pass; break; } } if (n > 4) acc = 0; }
    if (msgT > 0 && (msgT -= dt) <= 0) { $('msg').textContent = ''; $('msg').className = ''; } hud();
    if (++frames > 60) { slow = slow * .95 + dt * .05; if (slow > .027 && V.dpr > 1 && frames % 60 === 0) { V.dpr = Math.max(1, V.dpr - .35); V.size(); slow = 0; } else if (slow > .034 && V.sun.castShadow && frames % 60 === 0) { V.sun.castShadow = false; slow = 0; } } }
  V.render(run ? dt : 0);
}
function endRep() { $('rep').hidden = true; $('hud').hidden = false; $('cut').className = ''; void $('cut').offsetWidth; $('cut').className = 'go'; }
$('rep').onclick = () => { if (V && V.rep) V.rep.i = 1e9; };
function say(t, sub, kit, s = 1.6) { const m = $('msg'); m.className = kit ? 'goal' : ''; if (kit) { m.style.setProperty('--gc', kit.a); m.style.setProperty('--gt', ink(kit.a)); } m.innerHTML = `<span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`; msgT = s; }
const plN = p => p.t === 0 ? nmg(p.a) : 'رقم ' + p.a.n, SP = { corner: 'ركنية', goalkick: 'ركلة مرمى', throw: 'رمية تماس', fk: 'ركلة حرة', pen: 'ركلة جزاء', kickoff: 'ركلة البداية' };
function events() {
  for (const e of M.ev) {
    if (e.k === 'kick') A.kick(e.v); else if (e.k === 'whistle') A.whistle(e.long); else if (e.k === 'post') { A.post(); A.crowd(.9, .1); setTimeout(() => A.crowd(.35), 900); say('في القائم!'); V.exc = .6; }
    else if (e.k === 'shot' && e.e < 28) { A.crowd(.75, .15); setTimeout(() => A.crowd(.35), 1100); V.exc = Math.max(V.exc, .4); } else if (e.k === 'save') { V.exc = .55; say('تصدّى لها الحارس'); }
    else if (e.k === 'goal') { A.crowd(1.6, .08); setTimeout(() => A.crowd(.35, 1.5), 4500); A.whistle(); $('hud').hidden = true; V.exc = 1.6; say('قووول!', e.own ? 'هدف عكسي' : plN(e.p) + (e.as ? '، صناعة ' + plN(e.as) : ''), kitOf(e.t), 3); repIn = 2.4; repS = Math.sign(M.ball.x); }
    else if (e.k === 'offside') { A.whistle(); say('تسلل'); } else if (e.k === 'foul') say(e.pen ? 'ركلة جزاء!' : 'خطأ', '', null, 2); else if (e.k === 'card') say(e.c === 'r' ? 'بطاقة حمراء' : 'بطاقة صفراء', plN(e.p), { a: e.c === 'r' ? '#e0162b' : '#ffd60a' }, 2.2);
    else if (e.k === 'set') { if (e.type !== 'throw') { $('cut').className = ''; void $('cut').offsetWidth; $('cut').className = 'go'; V.snap = true; } if (e.type !== 'kickoff') say(SP[e.type], e.team === 0 && e.type !== 'goalkick' ? (e.type === 'pen' ? 'وجّه بالعصا واضغط تسديد' : e.type === 'corner' ? 'اضغط عرضية' : 'وجّه بالعصا ونفّذ') : ''); }
    else if (e.k === 'half') say('نهاية الشوط الأول', '', null, 3); else if (e.k === 'full') say('نهاية المباراة', '', null, 3);
    else if (e.k === 'break') { run = false; panel('بين الشوطين', [['second', 'الشوط الثاني'], ['subs', 'التشكيلة والتبديلات']], true); } else if (e.k === 'end') { run = false; A.crowd(.2); const d = M.score[0] - M.score[1]; tell({ koora: 'result', gf: M.score[0], ga: M.score[1] }); panel(d > 0 ? 'مبروك الفوز!' : d < 0 ? 'خيرها بغيرها' : 'تعادل', [['again', 'مباراة إعادة'], ['home', 'فريق جديد']], true); }
  } M.ev.length = 0;
}
let hs = '', atkL = null;
function hud(f) {
  const mn = M.minute(), lim = M.half * 45, t = mn > lim ? `${lim}+${Math.ceil(mn - lim)}` : `${String(mn | 0).padStart(2, '0')}:${String((mn % 1) * 60 | 0).padStart(2, '0')}`, q = [t, ...M.score].join();
  if (f || q !== hs) { hs = q; const c = s => { const k = kitOf(s); return `<span style="background:${k.a};color:${ink(k.a)}">${TEAMS[S.team[s]].name}</span>`; }; $('sb').innerHTML = `<span style="min-width:62px;justify-content:center">${t}</span>${c(0)}<span class="sc">${M.score[0]} - ${M.score[1]}</span>${c(1)}`; }
  const a = attacking(); if (f || a !== atkL) { atkL = a; const T = a ? { pass: 'تمرير', shoot: 'تسديد', through: 'بينية', lob: 'عرضية' } : { pass: 'تبديل', shoot: 'قطع', through: 'ضغط', lob: 'انزلاق' }; for (const b in T) document.querySelector(`[data-b=${b}]`).textContent = T[b]; }
  const w = $('who'), p = M.ctrl; if (p) { const n = `${p.a.n}  ${S.names[p.a.id] || POS[p.slot.pos]}`; if (w.firstElementChild.textContent !== n) w.firstElementChild.textContent = n; w.children[1].firstElementChild.style.width = p.stam * 100 + '%'; } if (f || frames % 4 === 0) radar();
}
function radar() { const c = $('rd'), g = c.getContext('2d'), w = c.width, h = c.height, end = V.mode() === 'end', d = M.dir[0]; g.clearRect(0, 0, w, h); g.fillStyle = '#12151ba0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff70'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); if (end) { g.moveTo(0, h / 2); g.lineTo(w, h / 2); } else { g.moveTo(w / 2, 0); g.lineTo(w / 2, h); } g.stroke();
  const P = (x, z) => end ? [(z * d / W / 2 + .5) * w, (-x * d / L / 2 + .5) * h] : [(x / L / 2 + .5) * w, (z / W / 2 + .5) * h], dot = (p, r, f, s) => { const q = P(p.x, p.z); g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.stroke(); } }; for (const p of M.P) if (!p.out) dot(p, p === M.ctrl ? 7 : 5, kitOf(p.t).a, p === M.ctrl ? '#fff' : '#0008'); dot(M.ball, 4, '#fff', '#000'); }
function layout() { if (!V) return; V.size(); const c = $('rd'), end = V.mode() === 'end', st = c.style; c.width = end ? 130 : 200; c.height = end ? 200 : 130; st.width = c.width / 2 + 'px'; st.height = c.height / 2 + 'px'; if (V.port) { st.left = 'calc(10px + var(--sl))'; st.top = 'calc(52px + var(--st))'; st.bottom = 'auto'; st.transform = ''; } else { st.left = '50%'; st.top = 'auto'; st.bottom = 'calc(70px + var(--sb))'; st.transform = 'translateX(-50%)'; } rest(); }
/* الشاشة بالعرض دايمًا: لو الجوال واقف ندوّر اللعبة 90 درجة */
let rot = false; const pt = e => rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY - oy]; let oy = 0;
function fit() { if (document.activeElement && document.activeElement.id === 'pname') return; const w = innerWidth, h = innerHeight, a = $('app'), t = a.style, tall = h > w; rot = tall && matchMedia('(pointer:coarse)').matches; a.classList.toggle('rot', rot); oy = 0; if (rot) { t.width = h + 'px'; t.height = w + 'px'; t.transform = `translateX(${w}px) rotate(90deg)`; } else { const H = tall ? Math.round(w * .6) : h; oy = tall ? (h - H) / 2 : 0; t.width = w + 'px'; t.height = H + 'px'; t.transform = oy ? `translateY(${oy}px)` : ''; } if (V && !$('game').hidden) layout(); }
addEventListener('resize', fit); document.addEventListener('focusout', () => setTimeout(fit, 300));

/* ---------- اللوحات ---------- */
function panel(title, btns, stats) {
  $('msg').textContent = ''; $('msg').className = ''; msgT = 0;
  const s = M ? M.st : null, kc = [0, 1].map(i => { const a = kitOf(i).a; return lum(a) < .12 ? '#8b93a1' : a; }), tot = s ? s[0].poss + s[1].poss || 1 : 1, R = s ? [['الاستحواذ %', Math.round(s[0].poss / tot * 100), 100 - Math.round(s[0].poss / tot * 100)], ['التسديدات', s[0].shots, s[1].shots], ['على المرمى', s[0].on, s[1].on], ['دقة التمرير %', ...s.map(q => q.pass ? Math.round(q.ok / q.pass * 100) : 0)], ['قطع الكرة', s[0].tack, s[1].tack], ['الأخطاء', s[0].foul, s[1].foul], ['الركنيات', s[0].corner, s[1].corner], ['البطاقات', s[0].y + s[0].r, s[1].y + s[1].r]] : [];
  const gl = t => M.goals.filter(g => g.t === t).map(g => `<div>${esc(g.p ? plN(g.p.t === 0 ? { t: 0, a: g.name } : { t: 1, a: g.name }) : '')} (د ${g.m})${g.own ? ' (عكسي)' : ''}</div>`).join('');
  $('pan').innerHTML = `<div class="card"><h2>${title}</h2>${M ? `<div class="big"><span>${TEAMS[S.team[0]].name}</span><b>${M.score[0]} - ${M.score[1]}</b><span>${TEAMS[S.team[1]].name}</span></div><div class="gl"><div>${gl(0)}</div><div>${gl(1)}</div></div>` : ''}${stats ? R.map(([l, a, b]) => `<div class="sr"><b>${a}</b>${l}<b>${b}</b><p><i style="flex:${a || .02};background:${kc[0]}"></i><i style="flex:${b || .02};background:${kc[1]}"></i></p></div>`).join('') : ''}<div class="acts">${btns.map(([k, l], i) => `<button class="btn ${i ? '' : 'go'}" data-act="${k}">${l}</button>`).join('')}</div></div>`; $('pan').hidden = false;
}
const pause = () => { if (!M || M.phase === 'end' || M.phase === 'break' || !run) return; run = false; A.crowd(.08); for (const b in hold) { delete hold[b]; document.querySelector(`[data-b=${b}]`).classList.remove('dn'); } panel('إيقاف مؤقت', [['resume', 'كمّل اللعب'], ['subs', 'التشكيلة والتبديلات'], ['cam', 'غيّر الكاميرا'], ['snd', A.on ? 'اكتم الصوت' : 'شغّل الصوت'], ['full', 'ملء الشاشة'], ['home', 'اطلع من المباراة']], true); };
const resume = () => { $('pan').hidden = true; run = true; last = 0; A.crowd(.35); };
const ACT = { resume, second() { M.second(); resume(); }, again() { my.forEach(a => delete a.gone); begin(); }, home() { run = false; A.crowd(0, .1); $('game').hidden = true; $('menu').hidden = false; if (V) { V.dispose(); V = null; } M = null; live = false; my = arrange(squad(S.team[0]), S.form); show(1); }, snd() { A.mute(A.on); run = true; pause(); }, cam() { const n = V.mode() === 'side' ? 'end' : 'side'; S.cam = V.o.cam = n; save(); layout(); resume(); },
  full() { const e = document.documentElement; try { document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen().catch(() => { }); } catch (x) { } resume(); }, subs() { live = true; sel = null; M.P.slice(0, 11).forEach(p => { p.a._s = p.stam; p.a._y = p.yel; }); $('game').style.visibility = 'hidden'; $('menu').hidden = false; show(3); } };
function endSubs() { M.setForm(0, S.form); for (let i = 0; i < 11; i++) { const p = M.P[i], a = my[i]; if (p.a !== a) { p.a = a; p.stam = a._s ?? 1; p.yel = a._y || 0; V.dress(i); } } live = false; $('menu').hidden = true; $('game').style.visibility = ''; if (M.phase === 'break') panel('بين الشوطين', [['second', 'الشوط الثاني'], ['subs', 'التشكيلة والتبديلات']], true); else resume(); }
$('pz').onclick = pause; document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- اللمس والكيبورد ---------- */
const z = $('zone'), se = $('stk'), R = 50; function rest() { se.style.left = Math.min(110, z.offsetWidth / 2) + 'px'; se.style.top = $('app').clientHeight - 92 + 'px'; se.style.opacity = .5; se.firstElementChild.style.transform = ''; }
const mv = e => { if (!stk || e.pointerId !== stk.id) return; const q = pt(e); let x = (q[0] - stk.x) / R, y = (q[1] - stk.y) / R; const m = Math.hypot(x, y); stk.far = m > 1.12; if (m > 1.7) { stk.x += (x - x / m * 1.7) * R; stk.y += (y - y / m * 1.7) * R; se.style.left = stk.x + 'px'; se.style.top = stk.y + 'px'; } if (m > 1) { x /= m; y /= m; } stk.dx = m < .15 ? 0 : x; stk.dy = m < .15 ? 0 : y; se.firstElementChild.style.transform = `translate(${x * 42}px,${y * 42}px)`; };
z.addEventListener('pointerdown', e => { e.preventDefault(); if (stk) return; try { z.setPointerCapture(e.pointerId); } catch (x) { } const q = pt(e); stk = { id: e.pointerId, x: q[0], y: q[1], dx: 0, dy: 0 }; se.style.left = q[0] + 'px'; se.style.top = q[1] + 'px'; se.style.opacity = 1; }); z.addEventListener('pointermove', mv); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(k, e => { if (stk && e.pointerId === stk.id) { stk = null; rest(); } });
document.querySelectorAll('#pad button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } down(b.dataset.b); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, () => up(b.dataset.b)); });
const rn = $('run'); rn.addEventListener('pointerdown', e => { e.preventDefault(); try { rn.setPointerCapture(e.pointerId); } catch (x) { } sprint = true; rn.classList.add('dn'); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) rn.addEventListener(k, () => { sprint = false; rn.classList.remove('dn'); });
$('game').addEventListener('contextmenu', e => e.preventDefault()); $('game').addEventListener('touchmove', e => { if (!e.target.closest('#pan')) e.preventDefault(); }, { passive: false });
const KM = { KeyJ: 'pass', KeyK: 'shoot', KeyL: 'through', KeyI: 'lob' }, AK = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' };
addEventListener('keydown', e => { if ($('game').hidden || !run) return; const k = AK[e.code] || e.key; if (k.startsWith('Arrow') || k === 'Shift') { keys[k] = 1; e.preventDefault(); } if (KM[e.code] && !e.repeat) down(KM[e.code]); if (e.key === 'Escape') pause(); }); addEventListener('keyup', e => { delete keys[AK[e.code] || e.key]; if (KM[e.code]) up(KM[e.code]); }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
window.__g = { get M() { return M; }, get V() { return V; }, stop() { run = false; }, S, inp, events };
if (S.team[0] === S.team[1]) S.team[1] = (S.team[0] + 1) % TEAMS.length; show(1); fit();
}
