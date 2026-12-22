/* أونو تنافس: the display screen's table in 3D (three.js r160, loaded with this file).
   Draws the majlis rug, the oval table, the draw pile, the discard pile, each team's hand (face down) and the
   current colour, and animates cards flying between the table and the teams. The page keeps its HTML seat
   labels on top; UO3D.place() moves them over the 3D seats. If WebGL is missing the page stays in 2D. */
(function(){
  "use strict";
  const T = window.THREE;
  const COL = {r:"#E8403A", y:"#F2B01E", g:"#1FA855", b:"#1D6FE0"};
  const A = 5.2, B = 3.35;                 // table half-axes (world units)
  const CW = 1.02, CH = 1.53, CT = 0.012;  // card size and thickness
  const DECK = new T.Vector3(1.3, 0, -0.05), DISC = new T.Vector3(-1.1, 0, -0.05);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const rnd = s => { let x = Math.sin(s * 9301.7 + 49297.3) * 233280; return x - Math.floor(x); };

  /* ---------- canvas textures ---------- */
  const TEX = new Map();
  let maxAniso = 4;
  function tex(key, w, h, paint){
    if (TEX.has(key)) return TEX.get(key);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAniso; t.needsUpdate = true;
    TEX.set(key, t); return t;
  }
  function rrect(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const FONT = (wt, px) => `${wt} ${px}px "Readex Pro","Segoe UI",Tahoma,Arial,sans-serif`;
  function symText(g, s, x, y, px, fill, stroke){
    g.font = FONT(900, px); g.textAlign = "center"; g.textBaseline = "middle";
    if (stroke){ g.lineJoin = "round"; g.lineWidth = px * .09; g.strokeStyle = stroke; g.strokeText(s, x, y); }
    g.fillStyle = fill; g.fillText(s, x, y);
  }
  function skipIcon(g, x, y, r, col, lw){ g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(x - r * .7, y + r * .7); g.lineTo(x + r * .7, y - r * .7); g.stroke(); g.restore(); }
  function revIcon(g, x, y, r, col, lw){ g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round";
    const arr = (sx, sy, ex, ey, d) => { g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - d * r * .35, ey - r * .3); g.lineTo(ex - d * r * .35, ey + r * .3); g.closePath(); g.fill(); };
    arr(x - r * .8, y - r * .35, x + r * .75, y - r * .35, 1); arr(x + r * .8, y + r * .35, x - r * .75, y + r * .35, -1); g.restore(); }
  function cardFace(code){
    return tex("f:" + code, 256, 384, (g, w, h) => {
      const k = code[0], v = code.slice(1), wild = k === "w", sp = k === "x";
      rrect(g, 0, 0, w, h, 26); g.fillStyle = "#fbfaf7"; g.fill();
      const inner = sp ? (() => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#8b5cf6"); gr.addColorStop(.55, "#5b21b6"); gr.addColorStop(1, "#2e1065"); return gr; })() : wild ? "#15171c" : COL[k];
      rrect(g, 12, 12, w - 24, h - 24, 18); g.fillStyle = inner; g.fill();
      // the tilted oval
      g.save(); g.translate(w / 2, h / 2); g.rotate(-0.52);
      g.beginPath(); g.ellipse(0, 0, 92, 158, 0, 0, Math.PI * 2);
      if (wild){ g.save(); g.clip(); [["r", 0], ["y", 1], ["g", 2], ["b", 3]].forEach(([c, i]) => { g.fillStyle = COL[c]; g.fillRect(i % 2 ? 0 : -110, i < 2 ? -170 : 0, 110, 170); }); g.restore(); }
      else if (sp){ const gr = g.createLinearGradient(-90, -150, 90, 150); gr.addColorStop(0, "#fde68a"); gr.addColorStop(1, "#f59e0b"); g.fillStyle = gr; g.fill(); }
      else { g.fillStyle = "#fff"; g.fill(); }
      g.lineWidth = 6; g.strokeStyle = wild ? "#fff" : "rgba(255,255,255,.9)"; g.stroke(); g.restore();
      const ink = wild ? "#fff" : sp ? "#1f1300" : COL[k], dark = "rgba(0,0,0,.55)";
      const cx = w / 2, cy = h / 2;
      if (sp){
        const ICON = {S:"⇆", A:"∗", G:"♦", H:"◆"};
        const NAME = {S:"تبديل", A:"الكل يسحب", G:"الهدية", H:"الدرع"};
        symText(g, ICON[v] || "★", cx, cy - 6, 120, "#2e1065");
        g.font = FONT(800, 30); g.fillStyle = "#fde68a"; g.textAlign = "center"; g.fillText(NAME[v] || "", cx, h - 46);
      } else if (v === "S") skipIcon(g, cx, cy, 58, ink, 20);
      else if (v === "R") revIcon(g, cx, cy, 70, ink, 18);
      else if (v === "D") symText(g, "+2", cx, cy + 4, 118, ink, dark);
      else if (wild && v === "4") symText(g, "+4", cx, cy + 4, 120, "#fff", "#111");
      else if (wild) {}
      else symText(g, v, cx, cy + 6, 170, ink, dark);
      // corner marks
      const sm = v === "S" ? "⊘" : v === "R" ? "⇄" : v === "D" ? "+2" : wild && v === "4" ? "+4" : wild ? "★" : sp ? "★" : v;
      const cs = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); symText(g, sm, 0, 0, 46, "#fff", "rgba(0,0,0,.35)"); g.restore(); };
      cs(40, 52, 0); cs(w - 40, h - 52, Math.PI);
    });
  }
  const cardBack = () => tex("back", 256, 384, (g, w, h) => {
    rrect(g, 0, 0, w, h, 26); g.fillStyle = "#fbfaf7"; g.fill();
    rrect(g, 12, 12, w - 24, h - 24, 18); g.fillStyle = "#1b2a3c"; g.fill();
    g.save(); g.globalAlpha = .12; g.strokeStyle = "#E8C77A"; g.lineWidth = 2;
    for (let i = -h; i < w + h; i += 18){ g.beginPath(); g.moveTo(i, 12); g.lineTo(i - h, h); g.stroke(); } g.restore();
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.52); g.beginPath(); g.ellipse(0, 0, 92, 158, 0, 0, Math.PI * 2);
    g.fillStyle = "#C1272D"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#E8C77A"; g.stroke(); g.restore();
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.52); symText(g, "تنافس", 0, 4, 58, "#FFD23F", "rgba(0,0,0,.4)"); g.restore();
  });
  const rugTex = () => tex("rug", 1024, 704, (g, w, h) => {
    g.fillStyle = "#5b1418"; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * .62); gr.addColorStop(0, "rgba(160,52,40,.55)"); gr.addColorStop(1, "rgba(0,0,0,.35)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const band = (m, wd, c) => { g.strokeStyle = c; g.lineWidth = wd; g.strokeRect(m, m, w - 2 * m, h - 2 * m); };
    band(18, 10, "#d9b26a"); band(40, 26, "#2c1a3d"); band(62, 6, "#d9b26a");
    g.fillStyle = "#d9b26a"; for (let x = 52; x < w - 40; x += 34){ [[x, 40], [x, h - 40]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, b - 9); g.lineTo(a + 9, b); g.lineTo(a, b + 9); g.lineTo(a - 9, b); g.fill(); }); }
    for (let y = 70; y < h - 60; y += 34){ [[40, y], [w - 40, y]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, b - 9); g.lineTo(a + 9, b); g.lineTo(a, b + 9); g.lineTo(a - 9, b); g.fill(); }); }
    g.globalAlpha = .18; g.strokeStyle = "#e9c98a"; g.lineWidth = 3;
    for (let i = 0; i < 9; i++){ g.beginPath(); g.ellipse(w / 2, h / 2, 120 + i * 38, 80 + i * 26, 0, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = .06; for (let i = 0; i < 9000; i++){ g.fillStyle = Math.random() < .5 ? "#000" : "#fff"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  const feltTex = () => tex("felt", 1024, 680, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * .42, 30, w / 2, h / 2, w * .58); gr.addColorStop(0, "#1fa07f"); gr.addColorStop(.6, "#12715a"); gr.addColorStop(1, "#0a4a3b");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; for (let i = 0; i < 26000; i++){ g.fillStyle = Math.random() < .5 ? "#000" : "#fff"; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
    g.globalAlpha = .22; g.strokeStyle = "#e9d9a6"; g.lineWidth = 3; g.setLineDash([14, 10]);
    g.beginPath(); g.ellipse(w / 2, h / 2, w * .46, h * .45, 0, 0, Math.PI * 2); g.stroke();
  });
  const woodTex = () => tex("wood", 1024, 64, (g, w, h) => {
    g.fillStyle = "#6d3f22"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++){ g.strokeStyle = `rgba(${40 + Math.random() * 60},${20 + Math.random() * 25},10,${.15 + Math.random() * .25})`; g.lineWidth = 1 + Math.random() * 3;
      const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .02 + i) * 3); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,220,170,.25)"); gr.addColorStop(.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.35)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const glowTex = () => tex("glow", 256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.45, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });

  /* ---------- card meshes ---------- */
  let GEO = null;
  function geos(){
    if (GEO) return GEO;
    const r = 0.085, s = new T.Shape(), x = -CW / 2, y = -CH / 2;
    s.moveTo(x + r, y); s.lineTo(x + CW - r, y); s.quadraticCurveTo(x + CW, y, x + CW, y + r); s.lineTo(x + CW, y + CH - r); s.quadraticCurveTo(x + CW, y + CH, x + CW - r, y + CH);
    s.lineTo(x + r, y + CH); s.quadraticCurveTo(x, y + CH, x, y + CH - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const face = new T.ShapeGeometry(s, 5), p = face.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++){ uv[i * 2] = p.getX(i) / CW + .5; uv[i * 2 + 1] = p.getY(i) / CH + .5; }
    face.setAttribute("uv", new T.BufferAttribute(uv, 2));
    const edge = new T.ExtrudeGeometry(s, {depth: CT, bevelEnabled: false, curveSegments: 5});
    GEO = {face, edge, edgeMat: new T.MeshStandardMaterial({color: 0xf3efe6, roughness: .7})};
    return GEO;
  }
  const MAT = new Map();
  const faceMat = key => { if (!MAT.has(key)) MAT.set(key, new T.MeshStandardMaterial({map: key === "back" ? cardBack() : cardFace(key), roughness: .48, metalness: 0})); return MAT.get(key); };
  /* a card lying face up on the table; flip it with rotation.x = +PI/2 */
  function makeCard(code){
    const G = geos(), grp = new T.Group(), inner = new T.Group();
    const edge = new T.Mesh(G.edge, G.edgeMat); edge.castShadow = true; edge.receiveShadow = true;
    const fr = new T.Mesh(G.face, faceMat(code || "back")); fr.position.z = CT + .0006;
    const bk = new T.Mesh(G.face, faceMat("back")); bk.rotation.y = Math.PI; bk.position.z = -.0006;
    inner.add(edge, fr, bk); inner.position.z = -CT / 2;
    grp.add(inner); grp.rotation.x = -Math.PI / 2; grp.userData.front = fr;
    return grp;
  }
  function setFace(card, code){ card.userData.front.material = faceMat(code || "back"); }

  /* ---------- the scene ---------- */
  const S = {on: false};
  function seatAngle(F, i){ return (90 + i * 360 / F) * Math.PI / 180; }
  function seatPt(F, i, k){ const a = seatAngle(F, i); return new T.Vector3(A * k * Math.cos(a), 0, B * k * Math.sin(a)); }

  function init(host){
    dispose();
    let renderer;
    try { renderer = new T.WebGLRenderer({antialias: true, alpha: false, powerPreference: "high-performance"}); }
    catch(e){ return false; }
    if (!renderer || !renderer.getContext()) return false;
    maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const cv = renderer.domElement; cv.className = "uo3-cv"; host.prepend(cv);
    const scene = new T.Scene(); scene.background = new T.Color(0x1d1512); scene.fog = new T.Fog(0x1d1512, 18, 34);
    const cam = new T.PerspectiveCamera(36, 1.6, .1, 80);

    // room: wooden floor + majlis rug
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({color: 0x2a1a12, roughness: .9}));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.02; floor.receiveShadow = true; scene.add(floor);
    const rug = new T.Mesh(new T.PlaneGeometry(17.5, 12), new T.MeshStandardMaterial({map: rugTex(), roughness: .95}));
    rug.rotation.x = -Math.PI / 2; rug.position.y = -1.0; rug.receiveShadow = true; scene.add(rug);
    // the table: wooden rim, felt top, short pedestal
    const wood = woodTex(); wood.wrapS = T.RepeatWrapping; wood.repeat.set(6, 1);
    const rim = new T.Mesh(new T.CylinderGeometry(1, 1, .32, 128, 1, false), new T.MeshStandardMaterial({map: wood, roughness: .45, metalness: .05}));
    rim.scale.set(A + .38, 1, B + .38); rim.position.y = -.17; rim.castShadow = true; rim.receiveShadow = true; scene.add(rim);
    const lip = new T.Mesh(new T.TorusGeometry(1, .045, 12, 160), new T.MeshStandardMaterial({color: 0xd9b26a, roughness: .3, metalness: .6}));
    lip.rotation.x = Math.PI / 2; lip.scale.set(A + .38, B + .38, 1); lip.position.y = -.01; scene.add(lip);
    const felt = new T.Mesh(new T.CircleGeometry(1, 128), new T.MeshStandardMaterial({map: feltTex(), roughness: .95}));
    felt.rotation.x = -Math.PI / 2; felt.scale.set(A, B, 1); felt.position.y = .0; felt.receiveShadow = true; scene.add(felt);
    const base = new T.Mesh(new T.CylinderGeometry(1.4, 1.9, .7, 48), new T.MeshStandardMaterial({color: 0x4a2a16, roughness: .6}));
    base.position.y = -.68; base.castShadow = true; scene.add(base);

    // light: warm lamp above, soft room light, a rim light
    scene.add(new T.HemisphereLight(0xffe7c4, 0x2b1a12, .55));
    const key = new T.SpotLight(0xfff0d8, 420, 40, .62, .55, 1.6); key.position.set(0, 13, 3.5); key.target.position.set(0, 0, 0);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 4;
    scene.add(key, key.target);
    const fill = new T.DirectionalLight(0xbcd3ff, .35); fill.position.set(-8, 6, -6); scene.add(fill);

    // the current colour: a glow under the discard pile and a coloured light
    const glow = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({map: glowTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .7}));
    glow.rotation.x = -Math.PI / 2; glow.position.set(DISC.x, .004, DISC.z); scene.add(glow);
    const cl = new T.PointLight(0xffffff, 6, 6, 1.6); cl.position.set(DISC.x, 1.6, DISC.z); scene.add(cl);
    // whose turn: a soft spot on the felt in front of the team
    const turn = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({map: glowTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .8}));
    turn.rotation.x = -Math.PI / 2; turn.position.y = .005; scene.add(turn);
    // direction of play: a ring of chevrons that turns
    const dirG = new T.Group(), chev = new T.Shape(); chev.moveTo(-.18, -.22); chev.lineTo(.12, 0); chev.lineTo(-.18, .22); chev.lineTo(-.06, 0); chev.closePath();
    const chevM = new T.MeshBasicMaterial({color: 0xf6e7c1, transparent: true, opacity: .35, depthWrite: false});
    for (let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2, m = new T.Mesh(new T.ShapeGeometry(chev), chevM);
      m.rotation.x = -Math.PI / 2; const holder = new T.Group(); holder.add(m); holder.position.set(Math.cos(a) * A * .64, .003, Math.sin(a) * B * .64);
      holder.rotation.y = -a; dirG.add(holder); }
    scene.add(dirG);

    const piles = new T.Group(), seats = new T.Group(), fly = new T.Group(); scene.add(piles, seats, fly);
    Object.assign(S, {on: true, host, renderer, scene, cam, cv, glow, cl, turn, dirG, piles, seats, fly,
      sig: {}, anims: [], last: null, F: 0, dir: 1, t0: performance.now(), w: 0, h: 0, hidden: false, raf: 0, tc: "#ffffff", colHex: "#ffffff"});
    S.ro = new ResizeObserver(() => resize()); S.ro.observe(host);
    resize(); loop();
    return true;
  }

  function fitCamera(){
    const asp = S.w / S.h, port = asp < 1.05, el = (port ? 64 : 49) * Math.PI / 180;
    S.cam.fov = port ? 44 : 34; S.cam.aspect = asp;
    const dir = new T.Vector3(0, Math.sin(el), Math.cos(el)), look = new T.Vector3(0, -.15, port ? .25 : .45);
    // the table and the seat labels around it must fit, with room for a label's width at the sides
    const pts = []; for (let i = 0; i < 32; i++){ const a = i / 32 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * A * 1.2, 0, Math.sin(a) * B * 1.22)); }
    const half = Math.min(.86, 1 - 2 * 85 / S.w);
    let d = 6;
    for (; d < 44; d += .2){ S.cam.position.copy(look).addScaledVector(dir, d); S.cam.lookAt(look); S.cam.updateProjectionMatrix(); S.cam.updateMatrixWorld();
      if (pts.every(p => { const q = p.clone().project(S.cam); return Math.abs(q.x) < half && q.y > -.86 && q.y < .84; })) break; }
    S.look = look;
  }
  function resize(){
    if (!S.on) return;
    const w = S.host.clientWidth, h = S.host.clientHeight; if (!w || !h) return;
    if (w === S.w && h === S.h) return;
    S.w = w; S.h = h; S.renderer.setSize(w, h, false); S.cv.style.width = w + "px"; S.cv.style.height = h + "px";
    fitCamera(); place();
  }

  /* screen position (in % of the room) of a point on the table */
  function screenPct(v){ const q = v.clone().project(S.cam); return {x: (q.x + 1) * 50, y: (1 - q.y) * 50}; }
  /* move the page's seat labels and the pile labels over the 3D table */
  function place(){
    if (!S.on || !S.F) return;
    const seats = S.host.querySelectorAll(".uo-seat");
    seats.forEach((el, i) => { if (i >= S.F) return; const a = seatAngle(S.F, i), back = Math.sin(a) < -.2;
      const p = screenPct(seatPt(S.F, i, back ? 1.13 : 1.17).setY(back ? .5 : .1));
      el.style.setProperty("--x", p.x.toFixed(2) + "%"); el.style.setProperty("--y", p.y.toFixed(2) + "%"); });
    const dl = S.host.querySelector(".uo3-deck"), cl = S.host.querySelector(".uo3-col");
    if (dl){ const p = screenPct(DECK.clone().setZ(DECK.z + CH * .78)); dl.style.left = p.x + "%"; dl.style.top = p.y + "%"; }
    if (cl){ const p = screenPct(DISC.clone().setZ(DISC.z + CH * .86)); cl.style.left = p.x + "%"; cl.style.top = p.y + "%"; }
  }

  /* ---------- table state ---------- */
  function seatGroup(F, i, count, out){
    const g = new T.Group(), a = seatAngle(F, i), p = seatPt(F, i, .84);
    g.position.copy(p); g.rotation.y = Math.PI / 2 - a;          // local -z points to the middle of the table
    if (out) return g;
    // the team's hand: face down on the felt, fanned open towards the middle of the table
    const n = Math.min(count, 14), step = Math.min(.15, 1.35 / Math.max(n, 1)), r = .62, sc = .64;
    for (let k = 0; k < n; k++){
      const ph = (k - (n - 1) / 2) * step, c = makeCard(null);
      c.rotation.order = "YXZ"; c.rotation.y = -ph; c.rotation.x = Math.PI / 2; c.scale.setScalar(sc);
      c.position.set(Math.sin(ph) * r, CT * sc / 2 + k * .0035, .42 - Math.cos(ph) * r);
      g.add(c);
    }
    return g;
  }
  function buildSeats(H){
    const F = H.names.length; S.seats.clear();
    H.names.forEach((_, i) => S.seats.add(seatGroup(F, i, H.hands[i].length, H.out.includes(i))));
  }
  function buildPiles(H, hideTop){
    S.piles.clear();
    const dn = Math.min(26, Math.ceil(H.deck.length / 3));
    for (let k = 0; k < Math.max(1, dn); k++){ const c = makeCard(null); c.rotation.x = Math.PI / 2; c.rotation.z = (rnd(k) - .5) * .06;
      c.position.set(DECK.x + (rnd(k + 9) - .5) * .03, CT / 2 + k * (CT + .002), DECK.z + (rnd(k + 3) - .5) * .03); S.piles.add(c); }
    S.deckTop = (CT + .002) * Math.max(1, dn);
    const L = H.pile.length, show = H.pile.slice(-6);
    show.forEach((code, k) => { const idx = L - show.length + k, top = idx === L - 1;
      if (top && hideTop) return;
      const c = makeCard(code); c.rotation.z = top ? (rnd(idx) - .5) * .22 : (rnd(idx) - .5) * 1.1;
      c.position.set(DISC.x + (top ? 0 : (rnd(idx + 5) - .5) * .35), CT / 2 + k * (CT + .002), DISC.z + (top ? 0 : (rnd(idx + 7) - .5) * .3)); S.piles.add(c); });
    S.discTop = CT / 2 + show.length * (CT + .002);
  }

  function animFly(code, from, to, faceUpEnd, dur, done){
    const c = makeCard(code); c.position.copy(from); c.rotation.x = Math.PI / 2; S.fly.add(c);
    const spin = (Math.random() - .5) * 1.2, zr = (Math.random() - .5) * .3;
    S.anims.push({t0: performance.now(), dur, step: t => {
      const e = ease(t); c.position.lerpVectors(from, to, e); c.position.y += Math.sin(e * Math.PI) * 1.6;
      c.rotation.x = faceUpEnd ? Math.PI / 2 - Math.PI * e : Math.PI / 2;
      c.rotation.z = zr + spin * (1 - e); c.scale.setScalar(faceUpEnd ? 1 : 1 - .35 * e);
    }, end: () => { S.fly.remove(c); if (done) done(); }});
  }

  function update(H, tcOf){
    if (!S.on) return;
    const F = H.names.length;
    if (F !== S.F){ S.F = F; S.last = null; }
    const counts = H.hands.map(h => h.length), out = H.out.slice();
    const sig = JSON.stringify([counts, out, H.pile.length, H.top, H.deck.length > 0 ? Math.ceil(H.deck.length / 3) : 0]);
    const prev = S.last;
    S.dir = H.dir < 0 ? -1 : 1;
    const act = H.phase === "play" ? (H.stage === "pick" && H.pk ? H.pk.t : H.turn) : -1;
    S.act = act; S.tc = act >= 0 && tcOf ? tcOf(act) : "#ffffff";
    S.turn.visible = act >= 0 && !out.includes(act);
    if (act >= 0){ const p = seatPt(F, act, .66); S.turn.position.set(p.x, .005, p.z); S.turn.material.color.set(S.tc); }
    S.colHex = COL[H.color] || "#ffffff";
    if (sig === S.sig) { place(); return; }
    S.sig = sig;
    if (!prev){ buildPiles(H); buildSeats(H); S.last = {counts, pile: H.pile.length}; place(); return; }
    // a card was played: it flies from the team that played it to the discard pile
    const played = H.pile.length - prev.pile;
    let hideTop = false;
    if (played === 1 && H.feed && H.feed[0]){
      const who = H.feed[0].t, from = seatPt(F, who, .86).setY(.6), to = new T.Vector3(DISC.x, S.discTop || .1, DISC.z);
      hideTop = true; const top = H.top;
      animFly(top, from, to, true, 620, () => { buildPiles(H); });
    }
    buildPiles(H, hideTop); buildSeats(H);
    // cards drawn: fly from the draw pile to each team that got more cards
    counts.forEach((c, i) => { const d = c - (prev.counts[i] || 0); if (d <= 0) return;
      for (let k = 0; k < Math.min(d, 4); k++) setTimeout(() => { if (!S.on) return;
        animFly(null, new T.Vector3(DECK.x, (S.deckTop || .2) + .05, DECK.z), seatPt(F, i, .86).setY(.4), false, 520); }, k * 140); });
    S.last = {counts, pile: H.pile.length};
    place();
  }

  function loop(){
    if (!S.on) return;
    S.raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    const now = performance.now(), t = (now - S.t0) / 1000;
    if (S.anims.length) S.anims = S.anims.filter(a => { const k = Math.min(1, (now - a.t0) / a.dur); a.step(k); if (k >= 1){ a.end(); return false; } return true; });
    S.dirG.rotation.y = -S.dir * t * .18;
    const pulse = .62 + Math.sin(t * 3.2) * .18;
    S.glow.material.color.set(S.colHex); S.glow.material.opacity = .55 + Math.sin(t * 2) * .12;
    S.cl.color.set(S.colHex);
    S.turn.material.opacity = pulse;
    S.renderer.render(S.scene, S.cam);
  }

  function dispose(){
    if (!S.on) return;
    S.on = false; cancelAnimationFrame(S.raf); if (S.ro) S.ro.disconnect();
    try { S.renderer.dispose(); S.renderer.forceContextLoss(); } catch(e){}
    if (S.cv && S.cv.parentNode) S.cv.parentNode.removeChild(S.cv);
    for (const k of Object.keys(S)) if (k !== "on") delete S[k];
  }

  window.UO3D = {init, update, place, dispose, get on(){ return S.on; }, get host(){ return S.host; }};
})();
