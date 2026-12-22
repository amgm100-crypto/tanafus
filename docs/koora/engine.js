/* محرك المباراة: فيزياء، ذكاء اصطناعي، قوانين. لا يعتمد على الرسم.
   الإحداثيات بالمتر: x طول الملعب، z عرضه، y الارتفاع. */
(function (G) {
const L = 52.5, W = 34, GW = 3.66, GH = 2.44, BX = 16.5, BZ = 20.16, GR = 11, FR = 5, BR = .16, DT = 1 / 60;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, H = Math.hypot;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const angd = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
const stride = v => v < 1.3 ? 1.45 : v < 3.6 ? lerp(1.45, 2.7, (v - 1.3) / 2.3) : lerp(2.7, 4.2, clamp((v - 3.6) / 5, 0, 1));
const LV = [
  { think: .6, err: 1.7, spd: .93, tack: .3, shot: .7, react: .1 },
  { think: .4, err: 1.15, spd: 1, tack: .5, shot: 1, react: .02 },
  { think: .26, err: .85, spd: 1.05, tack: .72, shot: 1.15, react: -.03 }];
/* [المركز، العمق 0..1، العرض -1..1 (يمين +)] */
const FORMS = {
  '4-3-3': [['GK', 0, 0], ['RB', .08, .82], ['CB', 0, .27], ['CB', 0, -.27], ['LB', .08, -.82], ['DM', .34, 0], ['CM', .52, .42], ['CM', .52, -.42], ['RW', .9, .78], ['ST', 1, 0], ['LW', .9, -.78]],
  '4-4-2': [['GK', 0, 0], ['RB', .08, .82], ['CB', 0, .27], ['CB', 0, -.27], ['LB', .08, -.82], ['RM', .55, .82], ['CM', .42, .25], ['CM', .42, -.25], ['LM', .55, -.82], ['ST', 1, .22], ['ST', .95, -.22]],
  '4-2-3-1': [['GK', 0, 0], ['RB', .08, .82], ['CB', 0, .27], ['CB', 0, -.27], ['LB', .08, -.82], ['DM', .34, .26], ['DM', .34, -.26], ['RW', .74, .78], ['AM', .68, 0], ['LW', .74, -.78], ['ST', 1, 0]],
  '3-5-2': [['GK', 0, 0], ['CB', 0, .46], ['CB', 0, 0], ['CB', 0, -.46], ['RM', .45, .88], ['DM', .3, 0], ['CM', .52, .34], ['CM', .52, -.34], ['LM', .45, -.88], ['ST', 1, .22], ['ST', .95, -.22]],
  '5-3-2': [['GK', 0, 0], ['RB', .12, .9], ['CB', 0, .42], ['CB', 0, 0], ['CB', 0, -.42], ['LB', .12, -.9], ['DM', .36, 0], ['CM', .55, .42], ['CM', .55, -.42], ['ST', 1, .22], ['ST', .92, -.22]],
  '4-1-4-1': [['GK', 0, 0], ['RB', .08, .82], ['CB', 0, .27], ['CB', 0, -.27], ['LB', .08, -.82], ['DM', .28, 0], ['RM', .66, .82], ['CM', .56, .27], ['CM', .56, -.27], ['LM', .66, -.82], ['ST', 1, 0]]
};

class Match {
  /* o: {teams:[{xi:[11 لاعب],form}], human:0|-1, level, half: ثواني الشوط} */
  constructor(o) {
    this.o = o; this.lv = LV[o.level ?? 1]; this.human = o.human ?? 0;
    this.dir = [1, -1]; this.score = [0, 0]; this.half = 1; this.clock = 0; this.ev = []; this.t = 0;
    this.st = [0, 1].map(() => ({ shots: 0, on: 0, pass: 0, ok: 0, foul: 0, corner: 0, tack: 0, off: 0, poss: 0, save: 0, y: 0, r: 0 }));
    this.goals = []; this.ball = { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, owner: null, to: null, last: null, shot: null };
    this.P = []; this.ref = { x: 0, z: 10, vx: 0, vz: 0, h: 0, ph: 0, sp: 0 };
    for (const t of [0, 1]) o.teams[t].xi.forEach((a, i) => this.P.push(this.mk(t, i, a, FORMS[o.teams[t].form][i])));
    this.poss = 0; this.ctrl = null; this.ch = [null, null]; this.offl = [0, 0]; this.pred = []; this.aiT = 0; this.first = rnd() < .5 ? 0 : 1;
    this.setPiece('kickoff', this.first, 0, 0);
  }
  mk(t, i, a, s) {
    return { t, i, a, slot: { pos: s[0], d: s[1], z: s[2] }, gk: i === 0, x: 0, z: 0, vx: 0, vz: 0, h: 0, ph: rnd(6), sp: 0, stam: 1, cd: 0,
      kick: 0, slide: 0, sdx: 0, sdz: 0, fall: 0, lunge: 0, dive: 0, dvs: 0, dvy: 0, jump: 0, cele: 0, stun: 0, thr: 0, hold: 0, rt: 0, wind: 0, pend: null, tk: 0, th: rnd(.4), dx: 1, dz: 0, yel: 0, out: false, wob: rnd(6) };
  }
  team(t) { return this.P.filter(p => p.t === t && !p.out); }
  emit(k, d) { this.ev.push(Object.assign({ k }, d)); }
  sub(t, i, a) { const p = this.P.find(q => q.t === t && q.i === i); if (p && !p.out) { p.a = a; p.stam = 1; p.yel = 0; } }
  setForm(t, f) { this.o.teams[t].form = f; for (const p of this.P) if (p.t === t) { const s = FORMS[f][p.i]; p.slot = { pos: s[0], d: s[1], z: s[2] }; } }
  minute() { const base = this.half === 1 ? 0 : 45; return base + this.clock / this.o.half * 45; }

  /* ---------- أماكن اللاعبين بلا كرة ---------- */
  home(p) {
    const d = this.dir[p.t], b = this.ball, bx = b.x * d, bz = b.z * d, att = this.poss === p.t;
    if (p.gk) {
      const dx = -L - bx, dist = H(dx, b.z), out = clamp((dist - 6) * .13, .7, 9), a = Math.atan2(bz, bx + L);
      return [(-L + Math.cos(a) * out) * d, clamp(Math.sin(a) * out, -GW + .4, GW - .4) * d];
    }
    let bk, fr, w;
    if (att) { bk = clamp(bx - 25, -36, 8); fr = clamp(bx + 21, 2, 45); w = 29; }
    else { bk = clamp(bx - 16, -44, -6); fr = clamp(bk + 35, -12, 24); w = 22; }
    let x = lerp(bk, fr, p.slot.d) + Math.sin(this.t * .5 + p.wob) * 1.6, z = clamp(p.slot.z * w + bz * (att ? .16 : .34), -W + 1.5, W - 1.5) + Math.cos(this.t * .43 + p.wob) * 1.6;
    if (att) {
      if (bx > 28 && p.slot.d > .6) { x = clamp(x, 34, 46); z = lerp(z, clamp(z, -13, 13), Math.abs(bz) > 14 && Math.sign(bz) !== Math.sign(p.slot.z) ? .9 : .45); }
      x = Math.min(x, Math.max(this.offl[p.t] - .5, bx - .5, 0));
    } else if (p.slot.d < .45) {
      let m = null, md = 10;
      for (const q of this.P) if (q.t !== p.t && !q.out && !q.gk && q !== b.owner) { const e = H(q.x * d - x, q.z * d - z); if (e < md) { md = e; m = q; } }
      if (m) { x = lerp(x, Math.min(m.x * d - 1.6, bx + 6), .45); z = lerp(z, m.z * d * .94, .5); }
      x = Math.max(x, -47);
    }
    return [x * d, z * d];
  }
  vmax(p, spr) {
    let v = 5.7 + (p.a.pac - 50) * .03; if (spr) v *= p.stam > .12 ? 1.3 : 1.12;
    if (this.ball.owner === p) v *= .9 + (p.a.pas - 60) * .001;
    if (p.t !== this.human && this.human >= 0) v *= this.lv.spd; return v;
  }
  seek(p, x, z, spr, dt, stop = .5) {
    const dx = x - p.x, dz = z - p.z, e = H(dx, dz); if (e < stop) return this.move(p, 0, 0, 0, dt);
    this.move(p, dx / e, dz / e, clamp(e / 2.2, .3, 1), dt, spr && e > 2);
  }
  move(p, ux, uz, m, dt, spr) {
    if (p.pend) m *= .7; const v = this.vmax(p, spr) * m, tx = ux * v, tz = uz * v, ac = (p.sp > 6 ? 14 : 20) * dt;
    let ax = tx - p.vx, az = tz - p.vz; const q = H(ax, az); if (q > ac) { ax *= ac / q; az *= ac / q; } p.vx += ax; p.vz += az;
    if (spr && m > .5) p.stam = Math.max(0, p.stam - dt * .035); else p.stam = Math.min(1, p.stam + dt * .012);
  }
  face(p, x, z, dt, k = 10) { const a = Math.atan2(x - p.x, z - p.z); p.h += clamp(angd(a, p.h), -k * dt, k * dt); }

  /* ---------- الكرة ---------- */
  integrate(b, dt) {
    if (b.y > BR + .01 || b.vy > 0) b.vy -= GR * dt;
    if (b.spin) { const s = H(b.vx, b.vz); if (s > 1) { const k = b.spin * dt; const vx = b.vx; b.vx += -b.vz / s * k; b.vz += vx / s * k; } b.spin *= 1 - .5 * dt; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y <= BR) { b.y = BR; if (b.vy < -1.6) { b.vy *= -.52; b.vx *= .84; b.vz *= .84; } else b.vy = 0;
      if (b.vy === 0) { const s = H(b.vx, b.vz), n = Math.max(0, s - FR * dt); if (s > 0) { b.vx *= n / s; b.vz *= n / s; } } }
  }
  predict() { const c = Object.assign({}, this.ball), o = [[c.x, c.y, c.z]]; for (let i = 0; i < 30; i++) { for (let k = 0; k < 4; k++) this.integrate(c, .025); o.push([c.x, c.y, c.z]); } this.pred = o; }
  icpt(p) {
    const v = this.vmax(p, true) * .92;
    for (let i = 0; i < this.pred.length; i++) { const q = this.pred[i]; if (q[1] > 2) continue; if (Math.max(0, H(q[0] - p.x, q[2] - p.z) - .7) / v <= i * .1 + .04) return [q[0], q[2], i * .1]; }
    const q = this.pred[this.pred.length - 1]; return [q[0], q[2], 3 + H(q[0] - p.x, q[2] - p.z) / v];
  }
  /* يؤخّر الضربة لحظة حتى تكتمل حركة الرجل */
  windup(p, t, f) { if (p.go || this.phase !== 'play' || this.ball.owner !== p || p.gk) return false; if (!p.pend) { p.pend = f; p.wind = p.wind0 = t; } return true; }
  kickBall(p, vx, vy, vz, o = {}) {
    const b = this.ball; if (o.to && p.go) this.toRecv(o.to); b.owner = null; b.last = p; b.vx = vx; b.vy = vy; b.vz = vz; b.spin = o.spin || 0; b.to = o.to || null; b.shot = o.shot ? p : null; b.pass = o.pass ? p : null; b.lt = this.t;
    p.cd = .4; p.kick = o.head || o.thr ? 0 : .42; p.kk = o.shot || Math.hypot(vx, vz) > 19 || vy > 5 ? 'shot' : 'pass'; if (o.head && !p.jump) p.jump = .4; p.hold = 0; p.thr = o.thr ? .4 : 0; if (o.pass) this.st[p.t].pass++;
    p.h = Math.atan2(vx, vz);
    this.offs = null; const d = this.dir[p.t];
    if (!o.noOff) this.offs = { t: p.t, s: new Set(this.team(p.t).filter(q => q !== p && !q.gk && q.x * d > Math.max(0, this.offl[p.t], b.x * d) + .25)) };
    this.emit('kick', { v: H(vx, vz), shot: !!o.shot }); this.predict();
  }
  ground(p, x, z, o = {}) {
    if (this.windup(p, .11, () => this.ground(p, x, z, o))) return p.kk = 'pass';
    const b = this.ball, e = H(x - b.x, z - b.z) || 1, vf = o.vf ?? 5.5, v = clamp(Math.sqrt(vf * vf + 2 * FR * e), 7, 27);
    const er = (o.err ?? 1) * (1 - p.a.pas / 125) * .14 * (rnd() + rnd() - 1), a = Math.atan2(z - b.z, x - b.x) + er;
    this.kickBall(p, Math.cos(a) * v, 0, Math.sin(a) * v, o);
  }
  loft(p, x, z, o = {}) {
    if (this.windup(p, .16, () => this.loft(p, x, z, o))) return p.kk = 'shot';
    const b = this.ball, e = H(x - b.x, z - b.z) || 1, er = (1 - p.a.pas / 120) * e * .13, T = o.T ?? clamp(e / 19, .75, 2.1);
    x += rnd(-er, er); z += rnd(-er, er);
    this.kickBall(p, (x - b.x) / T, ((o.y ?? 1.4) - b.y) / T + GR * T / 2, (z - b.z) / T, o);
  }
  shoot(p, pw, az, o = {}) { /* az: -1..1 زاوية المرمى، pw قوة 0..1 */
    if (!o.head && this.windup(p, .19, () => this.shoot(p, pw, az, o))) return p.kk = 'shot';
    const b = this.ball, d = this.dir[p.t], gx = L * d, e = H(gx - b.x, b.z), near = this.nearOpp(p);
    let er = (1.15 - p.a.sho / 100) * (1 + e / 13) * (near < 1.8 ? 1.6 : 1) * (o.err ?? 1); if (o.head) er *= 1.3;
    const v = o.head ? 14 + pw * 4 : 17 + pw * 9 + p.a.sho * .04, tz = az * (GW - .45) + (rnd() + rnd() - 1) * er * 2.9;
    const ty = clamp(.25 + Math.pow(pw, 1.4) * 2.3 + (rnd() + rnd() - .8) * er * 1.5, BR, 7), T = H(gx - b.x, tz - b.z) / v, cv = o.head ? 0 : clamp(-az * 5 * p.a.sho / 80, -5, 5) * d;
    let vz = (tz - b.z) / T, vx = (gx - b.x) / T; const vy = Math.max(0, (ty - b.y) / T + GR * T / 2);
    /* القوس: ينحرف ثم يرجع نحو الهدف */
    vz -= cv * T * .45;
    this.st[p.t].shots++; if (Math.abs(tz) < GW && ty < GH) this.st[p.t].on++;
    this.kickBall(p, vx, vy, vz, { shot: true, spin: cv * d, head: o.head, noOff: false }); for (const q of this.P) if (q.gk) { q.rt = -(q.late || 0); q.late = 0; }
    this.lsh = { p, t: this.t }; this.emit('shot', { p, e });
  }
  nearOpp(p) { let m = 99; for (const q of this.P) if (q.t !== p.t && !q.out && !q.fall) m = Math.min(m, H(q.x - p.x, q.z - p.z)); return m; }
  lane(p, x, z) { /* أمان خط التمرير */
    const b = this.ball, dx = x - b.x, dz = z - b.z, e = H(dx, dz) || 1; let m = 9;
    for (const q of this.P) if (q.t !== p.t && !q.out) { const s = clamp(((q.x - b.x) * dx + (q.z - b.z) * dz) / (e * e), 0, 1), pd = H(q.x - b.x - dx * s, q.z - b.z - dz * s); m = Math.min(m, pd - s * e * .2); }
    return m;
  }
  onside(p) { const d = this.dir[p.t]; return p.x * d <= Math.max(0, this.offl[p.t], this.ball.x * d) + .2; }
  gain(p) {
    const b = this.ball, prev = b.last; if (this.offs && this.offs.t === p.t && this.offs.s.has(p) && b.last !== p) { this.st[p.t].off++; this.emit('offside', { p }); this.offs = null; return this.whistle('fk', 1 - p.t, p.x, p.z); }
    if (b.pass && b.pass.t === p.t && b.pass !== p) this.st[p.t].ok++;
    this.assist = prev && prev.t === p.t && prev !== p ? prev : (prev === p ? this.assist : null);
    b.owner = p; b.last = p; b.to = null; b.shot = null; b.pass = null; b.spin = 0; b.vy = 0; this.offs = null; this.poss = p.t; p.th = p.t === this.human ? 0 : rnd(.15, .15 + this.lv.think); p.hold = 0; p.own = this.t;
    if (p.t === this.human && !p.gk) this.ctrl = p;
  }

  /* ---------- توقفات اللعب ---------- */
  whistle(type, team, x, z, wait = 1.1) {
    if (this.phase !== 'play') return; this.phase = 'stop'; this.after = { t: wait, f: () => this.setPiece(type, team, x, z) };
    if (type !== 'corner' && type !== 'goalkick' && type !== 'throw') this.emit('whistle', {}); this.emit('dead', { type, team });
  }
  setPiece(type, team, x, z) {
    const b = this.ball, d = this.dir[team], opp = 1 - team; this.phase = 'set'; this.poss = team; this.offs = null;
    if (type === 'corner') { x = L * d - .3 * d; z = (Math.sign(z) || 1) * (W - .3); } if (type === 'goalkick') { x = (-L + 5.5) * d; z = (Math.sign(z) || 1) * 5; } if (type === 'pen') { x = (L - 11) * d; z = 0; }
    if (type === 'throw') { z = Math.sign(z) * W; x = clamp(x, -L + 1, L - 1); }
    Object.assign(b, { x, z, y: BR, vx: 0, vy: 0, vz: 0, spin: 0, owner: null, to: null, shot: null, pass: null });
    this.calcOff(); const mates = this.team(team), best = (k, f) => mates.filter(q => !q.gk && (!f || f(q))).sort((m, n) => n.a[k] - m.a[k])[0];
    let tk = type === 'goalkick' ? mates.find(q => q.gk) || best('pas') : type === 'pen' ? best('sho') : type === 'corner' ? best('pas') : type === 'kickoff' ? mates.filter(q => !q.gk).sort((m, n) => n.slot.d - m.slot.d)[0]
      : type === 'fk' && (L - x * d) < 30 ? best('sho') : mates.filter(q => !q.gk).sort((m, n) => H(m.x - x, m.z - z) - H(n.x - x, n.z - z))[0];
    for (const p of this.P) { if (p.out) continue;
      Object.assign(p, { vx: 0, vz: 0, kick: 0, slide: 0, fall: 0, lunge: 0, dive: 0, jump: 0, stun: 0, cele: 0, hold: 0, rt: 0, thr: 0, cd: 0, sp: 0, wind: 0, pend: null });
      const pd = this.dir[p.t];
      if (type === 'kickoff') { if (p.gk) { p.x = -L * pd + pd * 2; p.z = 0; } else { p.x = lerp(-34, -3, p.slot.d) * pd; p.z = p.slot.z * 26 * pd; if (p.t !== team && H(p.x, p.z) < 10) p.x = -10 * pd; } }
      else if (type === 'pen') { if (p.gk) { p.x = (-L + (p.t === team ? 8 : .2)) * pd; p.z = 0; } else { p.x = (L - 18.5 - rnd(4)) * d; p.z = (p.i - 6) * 3.4 + (p.t ? 1.4 : 0); } }
      else if (type === 'corner' && !p.gk) {
        if (p.t === team) { if (p.slot.d < .1) { p.x = rnd(2, 10) * d; p.z = p.slot.z * 15; } else { p.x = (L - rnd(6, 15)) * d; p.z = rnd(-9, 9); } }
        else if (p.slot.d > .85) { p.x = (L - 32) * d; p.z = p.slot.z * 14; } else { p.x = (L - rnd(3, 13)) * d; p.z = rnd(-8, 8); }
      } else { const h = this.home(p); p.x = h[0]; p.z = h[1];
        if (type === 'goalkick' && p.t !== team && (p.x * d < -L + BX + 3)) p.x = (-L + BX + 4) * d;
        if (type === 'fk' && p.t !== team && !p.gk) { const gd = H(L * d - x, z); if (gd < 32 && p.i >= 5 && p.i <= 8) { const ux = (L * d - x) / gd, uz = -z / gd, k = (p.i - 6.5) * .85; p.x = x + ux * 9.2 - uz * k; p.z = z + uz * 9.2 + ux * k; p.wall = true; } } }
      const e = H(p.x - x, p.z - z), mn = type === 'throw' ? 3 : 9.2; if (p.t !== team && e < mn && !(p.gk && type === 'pen')) { const k = mn / (e || 1); p.x = x + (p.x - x) * k - (e ? 0 : mn * d); p.z = z + (p.z - z) * k; }
      p.x = clamp(p.x, -L, L); p.z = clamp(p.z, -W, W); p.h = Math.atan2(x - p.x, z - p.z);
    }
    const gx = type === 'kickoff' ? 0 : L * d, ux = gx - x, uz = -z, ul = H(ux, uz) || 1, bk = type === 'throw' ? .3 : type === 'pen' ? 1.4 : .75;
    if (type === 'throw') { tk.x = x; tk.z = z + Math.sign(z) * .3; tk.h = Math.atan2(0, -z); } else if (type === 'kickoff') { tk.x = -.6 * d; tk.z = 0; tk.h = Math.atan2(d, 0); } else { tk.x = x - ux / ul * bk; tk.z = z - uz / ul * bk; tk.h = Math.atan2(ux, uz); }
    if (type === 'kickoff') { const m = mates.find(q => q !== tk && q.slot.pos === 'CM') || mates[6]; m.x = -7 * d; m.z = 5 * d; }
    this.sp_ = { type, team, tk, t: 0 }; b.owner = tk; b.last = tk; this.assist = null; if (team === this.human && type !== 'goalkick') this.ctrl = tk; else if (this.human >= 0 && (!this.ctrl || this.ctrl.out || team !== this.human)) this.autoSwitch(true);
    this.predict(); this.emit('set', { type, team });
  }
  takeSet(a) { /* a: {k,p,x,z} */
    const s = this.sp_, p = s.tk, b = this.ball, d = this.dir[p.t], no = s.type === 'throw' || s.type === 'corner' || s.type === 'goalkick'; if (this.phase !== 'set') return;
    this.phase = 'play'; for (const q of this.P) q.wall = false;
    if (s.type === 'throw') { b.y = 2; const q = this.pick(p, a, 24); const T = clamp(H(q.x - b.x, q.z - b.z) / 13, .5, 1.3); this.kickBall(p, (q.x - b.x) / T, (.6 - b.y) / T + GR * T / 2, (q.z - b.z) / T, { to: q, noOff: true, thr: true, pass: true }); }
    else if (s.type === 'pen') { const az = a.k === 'ai' ? (rnd() < .5 ? -1 : 1) * rnd(.4, .95) : clamp(a.z * 1.05, -1, 1); this.shoot(p, a.k === 'ai' ? rnd(.25, .6) : clamp(a.p, .15, 1), az, { err: .55 }); }
    else if (s.type === 'corner') { if (a.k === 'pass') return this.userPass(p, a, no); const m = this.team(p.t).filter(q => q !== p && !q.gk && q.x * d > L - 18), q = m[rnd(m.length) | 0]; const tx = q ? q.x + d * .6 : (L - 8) * d, tz = q ? q.z : 0; this.loft(p, tx, tz, { to: q, y: 2, noOff: true, pass: true }); }
    else if (a.k === 'shoot') this.shoot(p, a.p, a.z);
    else if (a.k === 'lob' || (a.k === 'ai' && s.type === 'goalkick' && rnd() < .5)) this.userLob(p, a, no);
    else if (a.k === 'ai') { const e = H(L * d - b.x, b.z); if (s.type === 'fk' && e < 27) this.shoot(p, rnd(.4, .62), (rnd() < .5 ? -1 : 1) * rnd(.6, .95)); else if (s.type === 'fk' && e < 42) this.loft(p, (L - 9) * d, rnd(-5, 5), { y: 2, pass: true }); else { const o = this.bestPass(p); o ? this.ground(p, o.x, o.z, { to: o.q, noOff: no, pass: true }) : this.userLob(p, a, no); } }
    else if (a.k === 'through') this.userThrough(p, a, no); else this.userPass(p, a, no);
    s.tk.cd = .8;
  }

  /* ---------- أفعال اللاعب البشري ---------- */
  pick(p, a, want, ahead) {
    let ux = a.x || 0, uz = a.z0 ?? a.z ?? 0; const m = H(ux, uz); if (m < .2) { ux = Math.sin(p.h); uz = Math.cos(p.h); } else { ux /= m; uz /= m; }
    let best = null, bs = 1e9; for (const q of this.team(p.t)) { if (q === p) continue; const dx = q.x + q.vx * .4 - p.x, dz = q.z + q.vz * .4 - p.z, e = H(dx, dz) || 1, c = (dx * ux + dz * uz) / e, an = Math.acos(clamp(c, -1, 1)); if (q.gk && an > .4) continue; const s = an * 22 + Math.abs(e - want) * .35 + (e < 4 ? 8 : 0) + (ahead && !this.onside(q) ? 14 : 0) - Math.min(3, this.lane(p, q.x, q.z)); if (s < bs) { bs = s; best = q; } }
    return best;
  }
  userPass(p, a, no) { const q = this.pick(p, a, 9 + (a.p || 0) * 30); if (!q) return; const e = H(q.x - p.x, q.z - p.z), T = e / 13; this.ground(p, q.x + q.vx * T * .8, q.z + q.vz * T * .8, { to: q, noOff: no, pass: true, vf: 5 + (a.p || 0) * 4, err: .7 }); this.toRecv(q); }
  userThrough(p, a, no) { const d = this.dir[p.t], q = this.pick(p, a, 14 + (a.p || 0) * 28, true); if (!q) return; const k = 7 + (a.p || 0) * 7; let x = q.x + d * k + q.vx * .5, z = q.z + q.vz * .8 + (a.z || 0) * 1.5; x = clamp(x, -L + 4, L - 4); z = clamp(z, -W + 2, W - 2); this.ground(p, x, z, { to: q, noOff: no, pass: true, vf: 3.5, err: .7 }); q.burst = 1.6; this.toRecv(q); }
  userLob(p, a, no) {
    const d = this.dir[p.t], b = this.ball, wide = Math.abs(b.z) > 13 && b.x * d > L - 27; let q, x, z;
    if (wide && a.k !== 'ai') { const m = this.team(p.t).filter(r => r !== p && !r.gk && r.x * d > L - 20).sort((r, s) => this.nearOpp(s) - this.nearOpp(r)); q = m[0]; x = q ? q.x + q.vx * .8 : (L - 9) * d; z = q ? q.z + q.vz * .8 : -Math.sign(b.z) * 3; }
    else { q = this.pick(p, a, 26 + (a.p || 0) * 26, true); if (!q) return; const T = 1.3; x = q.x + q.vx * T + d * 2; z = q.z + q.vz * T; }
    this.loft(p, clamp(x, -L + 2, L - 2), clamp(z, -W + 2, W - 2), { to: q, y: 1.6, noOff: no, pass: true }); this.toRecv(q);
  }
  toRecv(q) { if (q && q.t === this.human && !q.gk) { this.ctrl = q; this.swT = this.t + .5; } }
  act(p, a) { /* تنفيذ أمر على الكرة */
    if (a.k === 'shoot') this.shoot(p, clamp(a.p, .08, 1), Math.abs(a.z) > .25 ? clamp(a.z * 1.1, -1, 1) : clamp(p.z / 30, -.4, .4) * -1);
    else if (a.k === 'pass') this.userPass(p, a); else if (a.k === 'through') this.userThrough(p, a); else if (a.k === 'lob') this.userLob(p, a);
  }
  autoSwitch(force) {
    if (this.human < 0) return; if (!force && this.t < (this.swT || 0)) return; const c = this.ch[this.human]; let q = c && c.p;
    if (!q || q.gk) q = this.team(this.human).filter(m => !m.gk).sort((m, n) => H(m.x - this.ball.x, m.z - this.ball.z) - H(n.x - this.ball.x, n.z - this.ball.z))[0];
    if (q && q !== this.ctrl) { this.ctrl = q; this.swT = this.t + .9; }
  }
  manualSwitch() {
    const b = this.ball, d = this.dir[this.human]; const s = this.team(this.human).filter(m => !m.gk && m !== this.ctrl).sort((m, n) => (H(m.x - b.x, m.z - b.z) + (m.x * d > b.x * d ? 5 : 0)) - (H(n.x - b.x, n.z - b.z) + (n.x * d > b.x * d ? 5 : 0)));
    if (s[0]) { this.ctrl = s[0]; this.swT = this.t + 1.6; }
  }

  /* ---------- ذكاء الاصطناعي ---------- */
  calcOff() { for (const t of [0, 1]) { const d = this.dir[t], xs = this.team(1 - t).map(q => q.x * d).sort((a, b) => b - a); this.offl[t] = xs[1] ?? 0; } }
  bestPass(p, back) {
    const d = this.dir[p.t], bx = this.ball.x * d; let best = null, bs = -1e9;
    for (const q of this.team(p.t)) { if (q === p || q.gk && !back) continue; const e = H(q.x - p.x, q.z - p.z); if (e < 5 || e > 40 || !this.onside(q)) continue;
      const T = e / 14, x = clamp(q.x + q.vx * T * .8, -L + 1, L - 1), z = clamp(q.z + q.vz * T * .8, -W + 1, W - 1), ln = this.lane(p, x, z), op = this.nearOpp(q);
      const s = Math.min(ln, 3) * 3 + Math.min(op, 6) * .7 + (x * d - bx) * .27 - e * .05 - (q.gk ? 6 : 0) + rnd(1.5); if (ln > .6 && s > bs) { bs = s; best = { q, x, z, s }; } }
    return best;
  }
  brain(p, dt) {
    if (p.pend) return this.move(p, Math.sin(p.h), Math.cos(p.h), .55, dt);
    const d = this.dir[p.t], bx = p.x * d, gd = H(L - bx, p.z), np = this.nearOpp(p), lv = p.t === this.human || this.human < 0 ? LV[1] : this.lv; p.th -= dt;
    if (p.th <= 0) {
      p.th = lv.think * rnd(.7, 1.3);
      const ang = Math.atan2(GW * 2 * (L - bx), (L - bx) ** 2 + p.z ** 2 - GW ** 2), q = clamp((ang - .1) * 3.6 + .09, 0, .95) * lv.shot * (np < 1.4 ? .7 : 1);
      if (gd < 30 && bx < L - 1 && rnd() < q) { const gk = this.P.find(g => g.gk && g.t !== p.t), side = gk && gk.z > .1 ? -1 : gk && gk.z < -.1 ? 1 : rnd() < .5 ? -1 : 1; return this.shoot(p, clamp(rnd(.15, .5) + gd * .006, .1, .75), side * rnd(.5, .98), { err: lv.err }); }
      if (bx > L - 20 && Math.abs(p.z) > 14 && rnd() < .55) { const m = this.team(p.t).filter(r => r !== p && !r.gk && r.x * d > L - 18 && Math.abs(r.z) < 12); if (m.length) { const r = m[rnd(m.length) | 0]; return this.loft(p, r.x + r.vx * .8 + d, r.z + r.vz * .8, { to: r, y: 1.9, pass: true }); } }
      if (rnd() < .24 && bx > -22) { const r = this.team(p.t).filter(r => r !== p && r.slot.d > .6 && this.onside(r) && r.x * d > bx + 4).sort(() => rnd() - .5)[0]; if (r) { const x = clamp(r.x + d * 10, -L + 5, L - 7), z = clamp(r.z * .9, -W + 3, W - 3); if (this.lane(p, x, z) > 1.2) { r.burst = 1.6; return this.ground(p, x, z, { to: r, pass: true, vf: 3.5, err: lv.err }); } } }
      const held = this.t - (p.own || 0); if (np < 3.2 || rnd() < .13 + held * .07) { const o = this.bestPass(p, np < 2.5); if (o && (o.s > 8 || np < 1.9)) return this.ground(p, o.x, o.z, { to: o.q, pass: true, err: lv.err }); if (np < 1.6 && bx < -25) return this.loft(p, p.x + d * 35, p.z * .8, { pass: true }); }
      let ba = 0, bs = -1e9; const ga = Math.atan2(-p.z * (bx > 25 ? 1 : .35), L * 1.02 - bx);
      for (let k = -4; k <= 4; k++) { const a = ga + k * .35, x = p.x + Math.cos(a) * d * 5, z = p.z + Math.sin(a) * 5; let s = Math.cos(k * .35) * 3 + rnd(.6); if (Math.abs(z) > W - 1.5 || Math.abs(x) > L - 1) s -= 8; for (const q of this.P) if (q.t !== p.t && !q.out) { const e = H(q.x + q.vx * .3 - x, q.z + q.vz * .3 - z); if (e < 5) s -= (5 - e) * .9; } if (s > bs) { bs = s; ba = a; } }
      p.dx = Math.cos(ba) * d; p.dz = Math.sin(ba); p.run = np > 3.5 || bx > 15;
    }
    this.move(p, p.dx, p.dz, .95, dt, p.run);
  }
  tackle(p, slide) {
    if (p.stun > 0 || p.slide > 0 || p.lunge > 0 || p.fall > 0) return; const b = this.ball, e = H(b.x - p.x, b.z - p.z) || 1;
    if (slide) { p.slide = .75; const f = e < 7; p.sdx = f ? (b.x + b.vx * .15 - p.x) / e : Math.sin(p.h); p.sdz = f ? (b.z + b.vz * .15 - p.z) / e : Math.cos(p.h); p.h = Math.atan2(p.sdx, p.sdz); p.hit = false; this.emit('slide', {}); } else { p.lunge = .32; p.hit = false; }
  }
  contact(p) { /* محاولة قطع */
    const b = this.ball, o = b.owner; if (p.hit || !(p.lunge > 0 || p.slide > .15)) return; const e = H(b.x - p.x, b.z - p.z), r = p.slide > 0 ? 1.35 : 1.2;
    if (o && o.t !== p.t && !o.gk) {
      const bd = H(o.x - p.x, o.z - p.z), behind = Math.sin(o.h) * (p.x - o.x) + Math.cos(o.h) * (p.z - o.z) < -.35 * bd;
      if (e < r) { p.hit = true; const pr = clamp((p.slide > 0 ? .72 : .6) + (p.a.def - o.a.pas) / 150 - (behind ? .22 : 0), .2, .9);
        if (rnd() < pr) { this.st[p.t].tack++; b.owner = null; o.cd = .55; o.stun = p.slide > 0 ? 0 : .3; if (p.slide > 0) o.fall = .7;
          if (p.slide > 0) { b.vx = p.sdx * 8 + rnd(-2, 2); b.vz = p.sdz * 8 + rnd(-2, 2); b.vy = 1; b.last = p; b.to = null; p.cd = .3; } else { p.cd = 0; this.gain(p); }
          this.emit('tackle', { p }); this.predict(); return; }
        if (rnd() < (p.slide > 0 ? (behind ? .75 : .4) : behind ? .22 : .06)) return this.foul(p, o, behind && p.slide > 0); p.stun = p.slide > 0 ? 0 : .45; return; }
      if (p.slide > 0 && bd < .85) { p.hit = true; return this.foul(p, o, behind); }
    } else if (!o && e < r && b.y < 1) { p.hit = true; if (p.slide > 0) { b.vx = p.sdx * 9; b.vz = p.sdz * 9; b.last = p; b.shot = null; b.to = null; this.predict(); } }
  }
  foul(p, o, hard) {
    if (this.phase !== 'play') return; const d = this.dir[o.t]; this.st[p.t].foul++; o.fall = 1.6; o.vx *= .3; o.vz *= .3; const x = o.x, z = o.z; this.ball.owner = null; this.ball.vx *= .2; this.ball.vz *= .2;
    const pen = x * d > L - BX && Math.abs(z) < BZ; this.emit('foul', { p, o, pen }); const last = x * d > 25 && this.team(p.t).filter(q => q !== p && !q.gk && q.x * d > x * d).length === 0;
    if (last && hard && rnd() < .6) this.card(p, 'r'); else if (rnd() < (hard ? .6 : .14)) this.card(p, ++p.yel > 1 ? 'r' : 'y');
    this.whistle(pen ? 'pen' : 'fk', o.t, x, z, 2);
  }
  card(p, c) { this.st[p.t][c]++; this.emit('card', { p, c }); if (c === 'r') p.expel = true; }

  /* ---------- حارس المرمى ---------- */
  keeper(p, dt) {
    const b = this.ball, d = this.dir[p.t], own = -L * d;
    if (p.dive > 0) { p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= 1 - 2 * dt; p.vz *= 1 - 1.8 * dt; return true; }
    if (b.owner === p) { p.hold += dt; this.move(p, d, 0, p.hold < .9 && Math.abs(p.x - own) < 13 ? .35 : 0, dt); this.face(p, p.x + d * 9, p.z * .5, dt);
      if (p.hold > 1.5) { const o = this.bestPass(p); if (o && o.s > 7 && rnd() < .75) this.ground(p, o.x, o.z, { to: o.q, pass: true, err: .5 }); else this.loft(p, p.x + d * rnd(42, 52), rnd(-16, 16), { pass: true, y: .5 }); } return true; }
    if (!b.owner && b.vx * -d > 6) {
      const tt = (p.x - b.x) / b.vx; if (tt > 0 && tt < 1.7) {
        const z = b.z + b.vz * tt, y = Math.max(BR, b.y + b.vy * tt - GR * tt * tt / 2), dz = z - p.z;
        if (Math.abs(z) < GW + 1.3 && y < 3.2) { p.rt += dt; this.face(p, b.x, b.z, dt); const re = .27 - (p.a.gk - 60) * .002 + (p.t !== this.human ? this.lv.react : 0);
          if (p.rt > re) { const ds = 4.3 + (p.a.gk - 50) * .04; if ((Math.abs(dz) > .8 || y > 1.9) && tt < .5) { p.dive = .95; p.dvs = Math.sign(dz) || 1; p.dvy = clamp(y, .3, 2.3); p.vz = clamp(dz / Math.max(tt, .1), -ds, ds); p.vx = 0; } else { p.vz = clamp(dz * 6, -ds * .7, ds * .7); p.vx *= .8; } } else { p.vx *= .9; p.vz *= .9; } return true; } } }
    const c = this.ch[p.t], bx = b.x * d; /* خروج */
    const box = bx < -L + 15 && Math.abs(b.z) < 18;
    if (!b.owner && box && c && c.p === p) { const q = this.icpt(p); this.seek(p, q[0], q[1], true, dt, .1); return true; }
    if (b.owner && b.owner.t !== p.t && box) { const cov = this.team(p.t).some(q => q !== p && q.x * d < bx - .3 && H(q.x - b.x, q.z - b.z) < 5); if (!cov) { this.seek(p, b.x, b.z, true, dt, .1); if (H(p.x - b.x, p.z - b.z) < 1.15 && rnd() < dt * 5) { b.owner.cd = .5; b.owner.stun = .3; this.gain(p); this.emit('save', { p }); } return true; } }
    return false;
  }
  gkTouch(p) {
    const b = this.ball; if (b.owner || p.cd > 0 || b.y > 2.65) return false; const sp = H(b.vx, b.vz), dv = p.dive > 0, rx = .75, rz = dv ? 1.1 : .7;
    const dz = b.z - p.z; if (Math.abs(b.x - p.x) > rx || Math.abs(dz) > rz || (dv && dz * p.dvs < -.6)) return false; if (Math.abs(p.x) < L - BX - 1) return false;
    if (b.last === p && this.t - b.lt < .5) return false;
    const shot = b.shot; if (shot && shot.t !== p.t) { if (rnd() < clamp((sp - 17) * .025 + (dv ? .1 : 0) - (p.a.gk - 75) * .006, .03, .45)) { p.cd = .5; return false; } this.st[p.t].save++; this.emit('save', { p }); }
    if (sp > 17 && rnd() < .5 + (dv ? .2 : -.2)) { b.vx = b.vx * (rnd() < .5 ? rnd(.25, .4) : -rnd(.1, .25)); b.vz = (Math.sign(dz) || 1) * rnd(8, 13); b.vy = rnd(1, 4); b.last = p; b.shot = null; b.to = null; b.pass = null; b.spin = 0; p.cd = .5; this.predict(); } else { this.gain(p); p.hold = dv ? -.7 : 0; }
    return true;
  }

  /* ---------- الخطوة ---------- */
  step(dt, inp) {
    this.t += dt; const b = this.ball, hu = this.human; inp = inp || { x: 0, z: 0 };
    this.aiT -= dt; if (this.aiT <= 0) { this.aiT = .1; this.calcOff(); this.predict(); for (const t of [0, 1]) { let m = null; for (const p of this.team(t)) { if (p.fall > 0 || p.stun > 0 || (p.gk && !(b.x * this.dir[t] < -L + 15 && Math.abs(b.z) < 18))) continue; const q = b.owner ? [b.owner.x, b.owner.z, H(p.x - b.x, p.z - b.z) / 7] : this.icpt(p); if (!m || q[2] < m.t) m = { p, x: q[0], z: q[1], t: q[2] }; } this.ch[t] = m; } }
    for (const p of this.P) for (const k of ['cd', 'kick', 'slide', 'fall', 'lunge', 'dive', 'jump', 'stun', 'thr', 'tk', 'burst']) if (p[k] > 0) { p[k] -= dt; if (k === 'slide' && p[k] <= 0) p.stun = .35; if (p[k] < 0) p[k] = 0; }
    if (this.phase === 'stop') { this.stopStep(dt); }
    else if (this.phase === 'set') this.setStep(dt, inp);
    else if (this.phase === 'play') this.playStep(dt, inp);
    /* حركة الأجسام */
    for (const p of this.P) { if (p.out) continue;
      if (p.slide > 0) { const v = 9.5 * Math.min(1, p.slide / .5); p.vx = p.sdx * v; p.vz = p.sdz * v; } else if (p.lunge > 0 && b.x) { const e = H(b.x - p.x, b.z - p.z) || 1; p.vx = (b.x - p.x) / e * 7.5; p.vz = (b.z - p.z) / e * 7.5; }
      if (p.fall > 0 || p.stun > .05) { p.vx *= 1 - 5 * dt; p.vz *= 1 - 5 * dt; }
      if (!(p.gk && p.dive > 0)) { p.x += p.vx * dt; p.z += p.vz * dt; } p.sp = H(p.vx, p.vz); p.ph += p.sp * dt * 6.2832 / stride(p.sp);
      if (p.sp > .8 && !p.slide && !p.dive && !p.fall) p.h += clamp(angd(Math.atan2(p.vx, p.vz), p.h), -9 * dt, 9 * dt); else if (!p.slide && !p.dive && !p.fall && !p.cele) this.face(p, b.x, b.z, dt, 6);
      p.x = clamp(p.x, -L - 3, L + 3); p.z = clamp(p.z, -W - 3, W + 3); }
    const A = this.P; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const p = A[i], q = A[j]; if (p.out || q.out || p.slide || q.slide || p.wall && q.wall) continue; const dx = q.x - p.x, dz = q.z - p.z, e = H(dx, dz); if (e < .75 && e > .001) { const k = (.75 - e) / 2 / e; p.x -= dx * k; p.z -= dz * k; q.x += dx * k; q.z += dz * k; } }
    const r = this.ref, tx = b.x - 9 * Math.sign(b.x || 1), tz = clamp(b.z + 9 * (b.z > 0 ? -1 : 1), -28, 28), e = H(tx - r.x, tz - r.z), v = clamp(e - 3, 0, 6.5); r.vx = lerp(r.vx, e ? (tx - r.x) / e * v : 0, dt * 3); r.vz = lerp(r.vz, e ? (tz - r.z) / e * v : 0, dt * 3); r.x += r.vx * dt; r.z += r.vz * dt; r.sp = H(r.vx, r.vz); r.ph += r.sp * dt * 6.2832 / stride(r.sp); r.h += clamp(angd(r.sp > 1 ? Math.atan2(r.vx, r.vz) : Math.atan2(b.x - r.x, b.z - r.z), r.h), -8 * dt, 8 * dt);
  }
  freeBall(dt) { const b = this.ball; if (b.owner) { b.owner = null; } this.integrate(b, dt); if (b.net) { const s = Math.sign(b.x); if (Math.abs(b.x) > L + 1.7) { b.x = s * (L + 1.7); b.vx *= -.15; } if (Math.abs(b.x) < L + .2 && b.vx * s < 0) b.vx = 0; if (Math.abs(b.z) > GW - .2) { b.z = Math.sign(b.z) * (GW - .2); b.vz *= -.2; } if (b.y > GH - .2) { b.y = GH - .2; b.vy = Math.min(0, b.vy); } b.vx *= 1 - 3 * dt; b.vz *= 1 - 3 * dt; } else if (Math.abs(b.x) > L + 4.5 || Math.abs(b.z) > W + 3.6) { b.vx *= -.3; b.vz *= -.3; b.x = clamp(b.x, -L - 4.5, L + 4.5); b.z = clamp(b.z, -W - 3.6, W + 3.6); } }
  stopStep(dt) {
    this.freeBall(dt); for (const p of this.P) { if (p.out) continue; if (p.expel && this.after.t < .3) { p.out = true; p.x = 0; p.z = -60; if (this.ctrl === p) this.ctrl = null; continue; }
      if (p.dive > 0) this.keeper(p, dt); else if (p.cele > 0 && this.scorer) { const s = this.scorer, c = [Math.sign(s.x) * (L - 6), Math.sign(s.z || 1) * (W - 5)], k = p === s ? 0 : 1.2 + (p.i % 4) * .7; this.seek(p, c[0] - k * Math.cos(p.i), c[1] + k * Math.sin(p.i), true, dt, .8); } else if (!p.slide) this.move(p, 0, 0, 0, dt * .3); }
    this.after.t -= dt; if (this.after.t <= 0) { const f = this.after.f; for (const p of this.P) if (p.expel && !p.out) { p.out = true; p.x = 0; p.z = -60; if (this.ctrl === p) this.ctrl = null; } this.ball.net = false; f(); }
  }
  setStep(dt, inp) {
    const s = this.sp_, b = this.ball, p = s.tk; s.t += dt; if (p.out) return this.setPiece(s.type, s.team, b.x, b.z);
    if (s.type === 'throw') { b.x = p.x; b.y = 2.2; b.z = p.z; }
    for (const q of this.P) { if (q.out || q === p) continue; if (q.wall || s.type === 'pen' || s.type === 'kickoff' || (s.type === 'corner' && s.t < 1)) { this.move(q, 0, 0, 0, dt); continue; }
      if (q === this.ctrl && q.t === this.human && H(inp.x, inp.z) > .2) this.move(q, inp.x, inp.z, Math.min(1, H(inp.x, inp.z)), dt, inp.sprint); else if (s.type !== 'corner') { const h = this.home(q); this.seek(q, h[0], h[1], false, dt, 1); } else this.move(q, 0, 0, 0, dt);
      const e = H(q.x - b.x, q.z - b.z), mn = s.type === 'throw' ? 3 : 9; if (q.t !== s.team && e < mn) { q.x = b.x + (q.x - b.x) / e * mn; q.z = b.z + (q.z - b.z) / e * mn; } }
    this.move(p, 0, 0, 0, dt);
    const user = s.team === this.human; if (user && H(inp.x, inp.z) > .25 && s.type !== 'pen') { const a = Math.atan2(inp.x, inp.z); p.h += clamp(angd(a, p.h), -5 * dt, 5 * dt); if (s.type !== 'throw') { p.x = b.x - Math.sin(p.h) * .75; p.z = b.z - Math.cos(p.h) * .75; } }
    if (user) { if (inp.act) this.takeSet(inp.act); else if (s.t > (s.type === 'goalkick' ? 5 : 12)) this.takeSet({ k: 'ai', p: .4, x: 0, z: 0 }); } else if (s.t > (s.type === 'pen' ? 1.8 : s.type === 'throw' ? .9 : 1.3)) this.takeSet({ k: 'ai', p: .5, x: 0, z: 0 });
    if (this.phase === 'play' && s.type === 'pen') { const g = this.P.find(q => q.gk && q.t !== s.team && !q.out); if (g && rnd() < .45) g.late = .35; }
  }
  playStep(dt, inp) {
    const b = this.ball, hu = this.human; this.clock += dt; this.st[this.poss].poss += dt; for (const p of this.P) if (p.pend) { if (b.owner !== p || p.fall > 0) { p.pend = null; p.wind = 0; } else if ((p.wind -= dt) <= 0) { const f = p.pend; p.pend = null; p.wind = 0; p.go = true; f(); p.go = false; if (this.phase !== 'play') return; } }
    if (!b.owner && b.y > 1.2) for (const p of this.P) if (!p.jump && !p.gk && !p.out && !p.fall && p.cd <= 0 && (b.to === p || this.ch[p.t]?.p === p)) { const q = this.pred[2]; if (q && q[1] > 1.45 && q[1] < 2.5 && H(q[0] - p.x, q[2] - p.z) < 1.1 && H(b.x - p.x, b.z - p.z) > 1) p.jump = .62; }
    const o = b.owner, im = Math.min(1, H(inp.x, inp.z));
    if (hu >= 0) {
      if (o && o.t === hu && !o.gk) this.ctrl = o;
      else if (!this.ctrl || this.ctrl.out) this.autoSwitch(true);
      else { const c = this.ch[hu]; if (c && c.p !== this.ctrl && !c.p.gk && !(b.to === this.ctrl)) { const me = b.owner ? H(this.ctrl.x - b.x, this.ctrl.z - b.z) / 7 : this.icpt(this.ctrl)[2]; if (me - c.t > (b.owner ? 1.3 : .5)) this.autoSwitch(); } }
      if (inp.act) { if (o && o.t === hu && !o.pend) { this.act(o, inp.act); } else this.buf = { a: inp.act, t: .7 }; }
      if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null;
      if (inp.sw) this.manualSwitch(); if (inp.tackle && this.ctrl) this.tackle(this.ctrl, false); if (inp.slide && this.ctrl) this.tackle(this.ctrl, true);
    }
    /* ثاني لاعب يضغط */
    const pr = [null, null]; for (const t of [0, 1]) if (this.poss !== t || !b.owner) { let m = null, md = 99; for (const p of this.team(t)) { if (p.gk || p === this.ctrl || p.fall > 0) continue; const d = this.dir[t], e = H(p.x - b.x, p.z - b.z) + (p.x * d > b.x * d ? 3 : 0); if (e < md) { md = e; m = p; } } pr[t] = m; }
    for (const p of this.P) { if (p.out || p.fall > 0 || p.slide > 0) continue;
      if (p.stun > 0 && !(p.gk && p.dive > 0)) continue; if (p.gk && this.keeper(p, dt)) continue; const mine = b.owner && b.owner.t === p.t, d = this.dir[p.t];
      if (p === this.ctrl) {
        if (b.to === p && !b.owner) { const q = this.icpt(p); let x = q[0] - p.x, z = q[1] - p.z; const e = H(x, z); if (e > .3) { const k = im > .3 && (inp.x * x + inp.z * z) / e < -.2 && this.t - b.lt > .5 ? .6 : 0; this.move(p, lerp(x / e, inp.x, k), lerp(z / e, inp.z, k), clamp(e / 1.5, .35, 1), dt, true); } else this.move(p, 0, 0, 0, dt); }
        else if (im < .15 && !b.owner && this.ch[p.t]?.p === p) { const q = this.icpt(p); this.seek(p, q[0], q[1], false, dt, .2); }
        else if (im < .15 && inp.press && !mine && b.owner) this.seek(p, b.x - d * 1.2, b.z, true, dt, .3);
        else this.move(p, im ? inp.x / Math.max(im, .001) * Math.min(1, 1) : 0, im ? inp.z / Math.max(im, .001) : 0, im, dt, inp.sprint);
        continue;
      }
      if (b.owner === p) { this.brain(p, dt); continue; }
      if (!b.owner && (b.to === p || (this.ch[p.t]?.p === p && !(b.to && b.to.t === p.t)))) { const q = this.icpt(p); this.seek(p, q[0], q[1], true, dt, .15); continue; }
      if (p.burst > 0) { this.move(p, d, 0, 1, dt, true); continue; }
      if (!mine && b.owner && !b.owner.gk) {
        const hum = p.t === hu, press = this.ch[p.t]?.p === p && !hum, sec = pr[p.t] === p;
        if (press || (hum && sec && inp.press)) { const e = H(b.x - p.x, b.z - p.z), lv = hum || hu < 0 ? LV[1] : this.lv; this.seek(p, b.x + b.owner.vx * .25 - d * .5, b.z + b.owner.vz * .25, e > 4, dt, .2); if (e < 1.6 && p.tk <= 0) { p.tk = rnd(.7, 1.5); if (rnd() < lv.tack) this.tackle(p, rnd() < .07); } continue; }
        if (sec) { const gx = -L * d, ux = gx - b.x, uz = -b.z, ul = H(ux, uz) || 1, k = hum ? 5.5 : 7; this.seek(p, b.x + ux / ul * k, b.z + uz / ul * k, true, dt, .6); continue; }
      }
      const h = this.home(p), far = H(h[0] - p.x, h[1] - p.z); this.seek(p, h[0], h[1], far > 9 || (this.poss !== p.t && far > 5), dt, .8);
    }
    for (const p of this.P) if (!p.out && this.phase === 'play') this.contact(p); if (this.phase !== 'play') return;
    this.ballStep(dt); if (this.phase === 'play') this.time();
  }
  ballStep(dt) {
    const b = this.ball, o = b.owner;
    if (o) {
      if (o.fall > 0 || o.out) { b.owner = null; return; }
      if (o.gk) { b.x = o.x + Math.sin(o.h) * .4; b.z = o.z + Math.cos(o.h) * .4; b.y = o.dive > 0 ? .5 : 1.1; b.vx = o.vx; b.vz = o.vz; return; }
      const k = .55 + (o.sp > 2 ? .28 + .28 * Math.sin(o.ph * 2) * Math.min(1, o.sp / 7) : 0), x = o.x + Math.sin(o.h) * k, z = o.z + Math.cos(o.h) * k, f = Math.min(1, 16 * dt); const px = b.x, pz = b.z;
      b.x = lerp(b.x, x, f) + o.vx * dt * (1 - f); b.z = lerp(b.z, z, f) + o.vz * dt * (1 - f); b.y = lerp(b.y, BR, f); b.vx = (b.x - px) / dt; b.vz = (b.z - pz) / dt; b.vy = 0;
      if (this.t - (o.own || 0) > .5) for (const p of this.P) if (p.t !== o.t && !p.out && !p.gk && p.cd <= 0 && p.stun <= 0 && p.fall <= 0 && H(p.x - b.x, p.z - b.z) < .55 && rnd() < dt * 1.6 * p.a.def / o.a.pas) { o.cd = .5; o.stun = .2; this.st[p.t].tack++; this.gain(p); this.emit('tackle', { p }); return; }
      if (this.buf && o.t === this.human) { const a = this.buf.a; this.buf = null; this.act(o, a); return; }
      return this.bounds(px, b.y, pz);
    }
    const px = b.x, py = b.y, pz = b.z; this.integrate(b, dt); this.bounds(px, py, pz); if (this.phase !== 'play') return;
    for (const p of this.P) if (p.gk && !p.out && this.gkTouch(p)) return;
    let m = null, md = 9; const sp = H(b.vx, b.vz);
    for (const p of this.P) { if (p.out || p.cd > 0 || p.fall > 0 || p.stun > .05) continue; const fs = b.shot && sp > 13; if (fs && b.shot.t === p.t) continue; const e = H(p.x - b.x, p.z - b.z), r = fs ? (b.y < 1.9 ? .5 : 0) : b.y < 1.15 ? (b.to === p ? 1.1 : .85) : b.y < 2.45 ? 1.05 : 0; if (e < r && e - (b.to === p ? .15 : 0) + rnd(.1) < md) { md = e; m = p; } }
    if (!m) return; const p = m, d = this.dir[p.t];
    if (b.y >= 1.15 && !b.shot) return this.header(p);
    if (b.shot && b.shot.t !== p.t && sp > 13) { b.vx = b.vx * rnd(-.35, .45); b.vz = b.vz * .3 + rnd(-9, 9); b.vy = rnd(0, 5); b.last = p; b.shot = null; b.to = null; b.pass = null; p.cd = .3; this.predict(); this.emit('block', {}); return; }
    if (b.shot === null && sp > 17 && b.to !== p && rnd() < .5) { b.vx *= .35; b.vz = b.vz * .35 + rnd(-3, 3); b.last = p; b.to = null; b.pass = null; p.cd = .25; this.predict(); return; }
    this.gain(p); if (this.phase !== 'play') return;
    if (this.buf && p.t === this.human && !p.gk) { const a = this.buf.a; this.buf = null; this.act(p, a); }
  }
  header(p) {
    const b = this.ball, d = this.dir[p.t]; if (this.offs && this.offs.t === p.t && this.offs.s.has(p)) return this.gain(p);
    if (b.pass && b.pass.t === p.t && b.pass !== p) { this.st[p.t].ok++; this.assist = b.pass; } if (!p.jump) p.jump = .4; const bx = p.x * d;
    if (bx > L - 14 && Math.abs(p.z) < 11) { const a = this.buf && p.t === this.human ? this.buf.a : null; this.buf = null; return this.shoot(p, a ? clamp(a.p, .1, .7) : rnd(.05, .45), a && Math.abs(a.z) > .2 ? clamp(a.z, -1, 1) : (rnd() < .5 ? -1 : 1) * rnd(.4, .9), { head: true, err: .9 }); }
    if (bx < -L + 25) return this.kickBall(p, d * rnd(11, 16), rnd(4, 7), rnd(-6, 6), { head: true });
    if (rnd() < .55) { b.vx = p.vx * .8 + d * .5; b.vz = p.vz * .8; b.vy = -1; b.last = p; b.to = p; b.shot = null; b.pass = null; b.spin = 0; this.offs = null; p.cd = .12; this.predict(); return; }
    const o = this.bestPass(p); o ? this.kickBall(p, clamp((o.x - b.x) * 1.1, -14, 14), 1, clamp((o.z - b.z) * 1.1, -14, 14), { head: true, to: o.q }) : this.kickBall(p, d * 9, 2, rnd(-4, 4), { head: true });
  }
  bounds(px, py, pz) {
    const b = this.ball, s = Math.sign(b.x);
    if (Math.abs(b.x) > L && Math.abs(px) <= L) {
      const k = (L - Math.abs(px)) / (Math.abs(b.x) - Math.abs(px) || 1), z = lerp(pz, b.z, k), y = lerp(py, b.y, k), az = Math.abs(z);
      if ((Math.abs(az - GW) < .17 && y < GH + .12) || (Math.abs(y - GH) < .15 && az < GW)) { b.x = s * (L - .05); b.vx *= -.55; if (Math.abs(y - GH) < .15) b.vy = y > GH ? 3 : -2; else b.vz += (az < GW ? -1 : 1) * Math.sign(z) * 3; if (b.owner) { b.owner.cd = .4; b.owner = null; } b.spin = 0; b.to = null; this.emit('post', {}); this.predict(); return; }
      if (az < GW && y < GH) return this.goal(s);
      const def = this.dir[0] * s < 0 ? 0 : 1, last = b.last ? b.last.t : 1 - def; if (b.shot) this.emit('miss', { p: b.shot });
      if (last === def) { this.st[1 - def].corner++; this.whistle('corner', 1 - def, b.x, z || 1); } else this.whistle('goalkick', def, b.x, z || 1); b.owner = null; return;
    }
    if (Math.abs(b.z) > W && Math.abs(pz) <= W) { const l = b.last ? b.last.t : 0; b.owner = null; this.whistle('throw', 1 - l, b.x, b.z, .8); }
  }
  goal(s) {
    const t = this.dir[0] === s ? 0 : 1, b = this.ball; let l = b.last; if (l && l.t !== t) l = this.lastShot(t) || l; const own = l && l.t !== t; this.score[t]++; b.owner = null; b.net = true; b.vx *= .5; b.vz *= .4; b.shot = null; this.phase = 'stop'; this.offs = null;
    const sc = l; this.scorer = own ? null : sc; const as = !own && this.assist && this.assist !== sc && this.assist.t === t ? this.assist : null; const mn = Math.max(1, Math.ceil(this.minute()));
    this.goals.push({ t, p: l, name: l?.a, m: mn, own, as }); if (!own && this.st[t].on < this.score[t]) { this.st[t].on++; if (this.st[t].shots < this.st[t].on) this.st[t].shots++; }
    for (const p of this.P) if (p.t === t && !p.gk && !own) p.cele = 1; this.emit('goal', { t, p: l, own, as, m: mn }); this.after = { t: 3.4, f: () => { this.scorer = null; this.setPiece('kickoff', 1 - t, 0, 0); } };
  }
  lastShot(t) { const s = this.lsh; return s && s.p.t === t && this.t - s.t < 2.5 ? s.p : null; }
  time() {
    const b = this.ball, danger = !b.owner && b.shot || Math.abs(b.x) > L - 28 && b.owner && b.x * this.dir[b.owner.t] > 0; if (this.clock < this.o.half || (danger && this.clock < this.o.half * 1.07)) return;
    this.phase = 'stop'; b.owner = null; this.emit('whistle', { long: true });
    if (this.half === 1) { this.emit('half', {}); this.after = { t: 1.5, f: () => { this.phase = 'break'; this.emit('break', {}); } }; } else { this.emit('full', {}); this.after = { t: 1.8, f: () => { this.phase = 'end'; this.emit('end', {}); } }; }
  }
  second() { this.half = 2; this.clock = 0; this.dir = [-1, 1]; for (const p of this.P) p.stam = Math.min(1, p.stam + .35); this.setPiece('kickoff', 1 - this.first, 0, 0); }
}
G.FB = { Match, FORMS, L, W, GW, GH, BX, BZ, BR, DT, clamp, lerp, rnd, angd };
})(typeof window !== 'undefined' ? window : globalThis);
