/* Bull Market v1.1 — Libe Slope (winter sledding in a cardboard box)
 *
 *   SLED DOWN THE SLOPE   a downhill dash (you face the camera and the hill scrolls up past you).
 *                         Steer around pines, snowmen, rocks and slower sledders. Ramps launch you ("AIR!"),
 *                         ice slides you sideways, cocoa gives a boost. 2400 ft to the finish line.
 *                         Best time is saved in Game.meta.best.libe. Each finished run: -1 LB.
 *
 * Uses window.SportsKit (exported by noyes.js). All CSS lives in sports.css (prefix sp-).
 */
(function () {
  'use strict';
  const Game = window.Game, Art = window.Art, Sprites = window.Sprites, K = window.SportsKit;
  if (!Game || !Art || !Sprites || !K) return;
  const S = Game.state, H = Art.h, rr = Math.round;
  const { R, P, clamp, lerp, ease, pick, rnd, sfx, txt, txtC, txtW, line, disc, playerCanvas, miniCanvas, nameOf, buildOverlay, crewOthers, tag3, accentOf, propCanvas } = K;
  const ordinal = (n) => ['', '1ST', '2ND', '3RD', '4TH', '5TH', '6TH'][n] || n + 'TH';

  // ===================================================================
  //  Scene: Libe Slope at dusk, snow falling
  // ===================================================================
  function pine(c, x, by, s) {
    s = s || 1;
    const tier = (yb, w, h, col, dark) => {
      for (let i = 0; i < h; i++) {
        const ww = Math.max(1, rr(w * (i + 1) / h)), y = yb - h + i;
        R(c, x - ww / 2, y, ww, 1, i < 2 ? '#f4f9ff' : col);
        if (i >= 2) { P(c, rr(x - ww / 2), y, dark); P(c, rr(x + ww / 2) - 1, y, '#eaf3ff'); }
      }
    };
    R(c, x - 1, by - 3 * s, 3, 3 * s, '#4a2f1a');
    tier(by - 3 * s, 14 * s, 7 * s, '#1f5a43', '#154130');
    tier(by - 8 * s, 11 * s, 6 * s, '#277050', '#1b523b');
    tier(by - 12 * s, 8 * s, 6 * s, '#2f8860', '#216a49');
  }

  function libeStatic(c) {
    const SKY = ['#4f86d6', '#5f95de', '#74a7e6', '#8db8ec', '#a9c8f0', '#c8d6f0', '#e6d8e8', '#f7d4c0', '#ffcfa8'];
    SKY.forEach((col, i) => R(c, 0, i * 5, 192, 5, col));
    disc(c, 96, 45, 12, '#ffe6b0'); disc(c, 96, 45, 8, '#fff3d0');
    [[8, 8, 24], [60, 14, 20], [120, 6, 28], [160, 18, 22]].forEach(([x, y, w]) => { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x, y, w, 3); c.fillRect(x + 3, y - 2, w - 8, 2); });
    // distant ridge + far tree line
    for (let x = 0; x < 192; x++) { const y = rr(41 + Math.sin(x * 0.05) * 2 + Math.sin(x * 0.13) * 1.2); R(c, x, y, 1, 48 - y, '#8ea4d0'); }
    for (let x = 0; x < 192; x++) { const y = 44 - ((H.hash(x * 0.37) > 0.55) ? 2 : 0) - ((x % 5) === 2 ? 1 : 0); R(c, x, y, 1, 4, '#2b5a5c'); }
    // Uris Library: stone tower with a slate roof
    R(c, 22, 20, 22, 28, '#c0aa86'); R(c, 38, 20, 6, 28, '#a38e6c'); R(c, 22, 20, 22, 1, '#e0cfae');
    for (let y = 22; y < 48; y += 3) R(c, 22, y, 22, 1, '#b19b78');
    for (let i = 0; i < 11; i++) { const w = 26 - i * 2; R(c, 33 - w / 2, 10 + i, w, 1, i < 2 ? '#7b84a8' : '#58607e'); }
    R(c, 32, 5, 2, 6, '#58607e'); P(c, 33, 4, '#ffd23f');
    R(c, 28, 26, 10, 9, '#8f7a58'); R(c, 29, 27, 8, 7, '#e8d9a8'); R(c, 32, 28, 1, 3, '#2a2f55'); R(c, 32, 30, 3, 1, '#2a2f55');
    [26, 33, 40].forEach((x) => { R(c, x, 38, 3, 6, '#2a2f55'); R(c, x, 37, 3, 1, '#2a2f55'); });
    R(c, 20, 46, 26, 3, '#8f7a58');
    // McGraw Tower: tall and narrow with a belfry and a spire
    R(c, 140, 12, 14, 36, '#c9b690'); R(c, 149, 12, 5, 36, '#a99872'); R(c, 140, 12, 14, 1, '#e5d6b0');
    for (let y = 15; y < 48; y += 3) R(c, 140, y, 14, 1, '#b8a47e');
    R(c, 142, 14, 10, 8, '#2a2f55'); [143, 146, 149].forEach((x) => { R(c, x, 14, 2, 8, '#58607e'); }); R(c, 142, 13, 10, 1, '#e5d6b0');
    for (let i = 0; i < 13; i++) { const w = Math.max(1, 12 - i); R(c, 147 - w / 2, i, w, 1, i < 3 ? '#9aa3c9' : '#58607e'); }
    R(c, 144, 26, 6, 6, '#8f7a58'); R(c, 145, 27, 4, 4, '#f2ecd8');
    R(c, 143, 38, 3, 6, '#2a2f55'); R(c, 149, 38, 3, 6, '#2a2f55');
    R(c, 138, 46, 18, 3, '#8f7a58');
    // the slope itself
    for (let y = 48; y < 108; y++) {
      const t = (y - 48) / 60;
      R(c, 0, y, 192, 1, t < 0.3 ? '#f3f8ff' : t < 0.7 ? '#edf3ff' : '#e6eeff');
    }
    R(c, 0, 47, 192, 1, '#ffffff'); for (let x = 0; x < 192; x += 6) P(c, x, 48 + ((x / 6) % 2), '#d6e2f8');
    for (let k = 0; k < 14; k++) { const y = 52 + k * k * 0.3 + k * 2, x0 = rr(H.hash(k * 3) * 150), w = 20 + rr(H.hash(k * 5) * 50); R(c, x0, rr(y), w, 1, '#dbe7fb'); R(c, x0 + 2, rr(y) + 1, w - 6, 1, '#cfdcf5'); }
    for (let y = 48; y < 108; y++) { const w = 34 - (y - 48) * 0.3; if (w > 0) { c.fillStyle = 'rgba(150,170,214,0.22)'; c.fillRect(0, y, rr(w), 1); } }
    // footprints and sled tracks
    for (let j = 0; j < 30; j++) { const t = j / 29, x = lerp(116, 52, t) + ((j % 2) ? 2 : -2), y = lerp(50, 100, t); R(c, rr(x), rr(y), 2, 1, '#b7c6e6'); P(c, rr(x) + 1, rr(y) + 1, '#c8d6f0'); }
    [[-1, 0], [1, 0]].forEach(([s]) => { for (let j = 0; j <= 50; j++) { const t = j / 50, x = lerp(90, 62, t * t) + s * 3, y = 48 + t * 60; P(c, rr(x), rr(y), '#c3d1ec'); } });
    [[132, 60], [150, 78], [30, 90], [118, 96]].forEach(([x, y]) => { R(c, x, y, 5, 1, '#c3d1ec'); P(c, x + 2, y + 1, '#c3d1ec'); });
    // pines framing the slope
    [[6, 64, 1.5], [20, 56, 1.1], [4, 96, 1.8], [24, 80, 1.3], [186, 62, 1.5], [172, 54, 1.1], [188, 98, 1.8], [168, 76, 1.2]].forEach(([x, y, s]) => pine(c, x, y, s));
    // students' trays leaning in the snow
    R(c, 32, 78, 10, 2, '#d7263d'); R(c, 33, 79, 8, 1, '#8a1a2a'); R(c, 134, 72, 10, 2, '#2e6bd8'); R(c, 135, 73, 8, 1, '#1e4aa0');
    // FREE CARDBOARD
    R(c, 148, 71, 38, 14, '#f2ecd8'); R(c, 149, 72, 36, 12, '#7a4a20'); R(c, 150, 73, 34, 10, '#f2ecd8');
    txtC(c, 'FREE', 167, 74, '#7a3a10'); txtC(c, 'CARDBOARD', 167, 79, '#7a3a10');
    R(c, 166, 85, 3, 8, '#5a3a1a');
    for (let i = 0; i < 6; i++) { R(c, 150 + (i % 2) * 2, 92 + i * 2, 34, 2, '#c89b5b'); R(c, 150 + (i % 2) * 2, 92 + i * 2, 34, 1, '#e0b878'); R(c, 150 + (i % 2) * 2, 93 + i * 2, 34, 1, '#8f6a30'); }
    // the big box waiting for you
    R(c, 104, 86, 26, 14, '#c89b5b'); R(c, 104, 82, 26, 4, '#e0b878'); R(c, 104, 82, 26, 1, '#f0d29a'); R(c, 104, 86, 26, 1, '#8f6a30');
    R(c, 115, 82, 4, 18, '#e8d9a8'); R(c, 104, 99, 26, 1, '#6a4a20'); R(c, 129, 86, 1, 14, '#a07a3a');
    R(c, 108, 90, 3, 1, '#5a3a1a'); R(c, 109, 89, 1, 3, '#5a3a1a'); R(c, 122, 92, 6, 1, '#a07a3a');
    R(c, 104, 100, 27, 2, 'rgba(120,140,190,0.5)');
  }

  function libeDyn(c, t) {
    const on = (k) => (H.hash(k + Math.floor(t * 0.7)) > 0.25);
    [26, 33, 40].forEach((x, i) => { R(c, x, 38, 3, 6, on(i) ? '#ffe28a' : '#2a2f55'); R(c, x, 37, 3, 1, on(i) ? '#ffe28a' : '#2a2f55'); });
    R(c, 143, 38, 3, 6, on(5) ? '#ffe28a' : '#2a2f55'); R(c, 149, 38, 3, 6, on(6) ? '#ffe28a' : '#2a2f55');
    const a = t * 0.4; line(c, 147, 29, 147 + Math.cos(a) * 2, 29 + Math.sin(a) * 2, '#2a2f55', 1);
    line(c, 33, 31, 33 + Math.cos(a * 0.3), 31 + Math.sin(a * 0.3) * 2, '#2a2f55', 1);
  }
  function libeFgStatic() { /* nothing: needed so the fg layer runs */ }
  function libeFg(c, t) {
    for (let i = 0; i < 90; i++) {
      const sp = 7 + H.hash(i + 3) * 14;
      const x = (H.hash(i) * 192 + Math.sin(t * 0.9 + i) * 4 + t * 3) % 192, y = (H.hash(i + 9) * 108 + t * sp) % 108;
      c.fillStyle = i % 9 === 0 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.75)';
      c.fillRect(rr(x), rr(y), i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }
  }
  Art.registerScene('libe', { bgStatic: libeStatic, bgDyn: libeDyn, fgStatic: libeFgStatic, fgDyn: libeFg });

  function iconBox(cv) {
    cv.width = 14; cv.height = 14; const g = cv.getContext('2d');
    R(g, 1, 5, 12, 8, '#c89b5b'); R(g, 1, 3, 12, 3, '#e0b878'); R(g, 6, 3, 2, 10, '#e8d9a8'); R(g, 1, 12, 12, 1, '#8f6a30');
    R(g, 3, 1, 2, 1, '#ffffff'); R(g, 9, 0, 2, 1, '#ffffff'); R(g, 11, 2, 1, 1, '#ffffff');
  }

  // ===================================================================
  //  The location
  // ===================================================================
  const loc = Game.location({
    id: 'libe', title: 'LIBE SLOPE', sub: 'CORNELL UNIVERSITY · ITHACA, NY · WINTER',
    music: 'libe', back: 'ithaca', bg: ['#4f86d6', '#a9c8f0', '#e6eefc'], scene: 'libe',
  });
  const say = (name, text, o) => loc.dialog.say(name, text, o || { wait: false });
  const fmtT = (t) => t.toFixed(1) + 'S';
  const best = () => { const b = Game.meta && Game.meta.best; return b && typeof b.libe === 'number' ? b.libe : null; };
  let friend = 'chad';

  function refreshActions() {
    if (Game.current() !== 'libe') return;
    const b = best();
    loc.actions([{ id: 'libeSled', label: 'SLED DOWN THE SLOPE', sub: b ? 'BEST TIME ' + fmtT(b) + ' · -1 LB PER RUN' : 'NO RUN YET · -1 LB PER RUN', icon: iconBox, onClick: () => sled.open() }]);
  }

  // the whole crew lines up at the top of the slope, each with a cardboard box
  let props = [], hopT = null;
  const clearProps = () => { props.forEach((p) => p.remove()); props = []; };
  const drawBoxProp = (g) => {
    R(g, 0, 0, 18, 7, '#c89b5b'); R(g, 0, 0, 18, 1, '#e0b878'); R(g, 0, 6, 18, 1, '#8f6a30'); R(g, 8, 0, 2, 7, '#e8d9a8'); R(g, 0, 0, 1, 7, '#a07a3a'); R(g, 17, 0, 1, 7, '#a07a3a');
  };

  loc.onEnter(() => {
    clearProps(); clearInterval(hopT);
    const crew = crewOthers();
    friend = crew[0] || 'chad';
    const slots = [[22, 54], [48, 61], [100, 61], [126, 54]], bobs = [];
    const place = (id, x, y, z) => {
      const el = loc.actor(id, x, y, { z });
      loc.plate(nameOf(id === 'me' ? S.char.id : id), x, y - 4);
      const bx = propCanvas(18, 7, drawBoxProp); bx.style.setProperty('--x', x + 3); bx.style.setProperty('--y', y + 28); bx.style.zIndex = z + 1;
      loc.scene.appendChild(bx); props.push(bx);
      bobs.push({ el, bx, y });
    };
    crew.slice(0, 4).forEach((id, i) => place(id, slots[i][0], slots[i][1], 2));
    if (S.char) place('me', 74, 60, 3);
    if (!Game.reduceMotion) {
      let k = 0;
      hopT = setInterval(() => {
        k++;
        bobs.forEach((b, i) => { const up = (k + i * 2) % 7 === 0 ? -1 : 0; b.el.style.setProperty('--y', b.y + up); b.bx.style.setProperty('--y', b.y + 28 + up); });
      }, 260);
    }
    refreshActions();
    const b = best();
    say(nameOf(friend), b ? "THE WHOLE CREW IS HERE AND THE CARDBOARD IS FREE. YOUR BEST IS " + fmtT(b) + ". WE RACE DOWN TOGETHER!" : "IT'S FREEZING, THE CARDBOARD IS FREE AND THE HILL IS STEEP. EVERYONE RACES. WHAT COULD GO WRONG?");
  });
  loc.onLeave(() => { clearInterval(hopT); hopT = null; clearProps(); sled.stop(); sled.ui.close(); });

  // ===================================================================
  //  The sled run
  // ===================================================================
  function makeSled() {
    const SY = 26, FINISH = 2400, VMAX = 80, ACC = 38, AIRT = 0.85;
    const GRADES = [[33, 'S'], [37, 'A'], [43, 'B'], [Infinity, 'C']];
    let ui = null, raf = 0, st = null, last = 0, running = false, ep = 0, dots = null;
    const keys = { l: false, r: false }, ptr = { down: false, x: 96 }, pad = { l: false, r: false };

    function stop() { running = false; cancelAnimationFrame(raf); ep++; st = null; ptr.down = false; keys.l = keys.r = pad.l = pad.r = false; }
    function leave(early) {
      const had = st; stop(); ui.close();
      refreshActions();
      if (!had) return;
      if (had.finished && had.place === 1) say(nameOf(friend), pick(['YOU WON THE RACE! THE WHOLE CREW SAW IT. NO RECOUNT.', 'FIRST PLACE! THE BOX IS A TROPHY NOW.']));
      else if (had.finished && had.field > 1 && had.place === had.field) say(nameOf(friend), pick(['LAST PLACE... BUT YOU DID FINISH. THE BOX IS PROUD OF YOU.', 'DEAD LAST! THE HILL IS FREE, YOU CAN GO AGAIN.']));
      else if (had.finished) say(nameOf(friend), had.grade === 'S' ? 'THAT WAS INSANE. YOU ARE THE SLOPE.' : had.grade === 'A' ? 'NICE RIDE! SMOOTH AS FRESH SNOW.' : had.grade === 'B' ? 'NOT BAD! A FEW TREES HAVE OPINIONS ABOUT YOU.' : 'YOU MADE IT. THE BOX DID NOT. WE LOVE YOU ANYWAY.');
      else if (early) say(nameOf(friend), pick(['COLD FEET? THE BOX WILL WAIT.', 'WALKING BACK UP ALREADY? THAT IS THE HARD PART.']));
    }

    function mkObs() {
      const cols = []; for (let i = 0; i < 8; i++) cols.push(22 + i * 21.2);
      const obs = []; let d = 230, id = 0;
      const weighted = () => { const r = Math.random(); return r < 0.28 ? 'tree' : r < 0.42 ? 'snowman' : r < 0.55 ? 'rock' : r < 0.67 ? 'sledder' : r < 0.77 ? 'ramp' : r < 0.87 ? 'ice' : 'cocoa'; };
      while (d < FINISH - 140) {
        const n = 1 + (Math.random() < 0.55 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0);
        const slots = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => Math.random() - 0.5).slice(0, n);
        slots.forEach((s) => {
          const type = weighted(), x = cols[s] + rnd(-4, 4), od = d + rnd(-6, 6);
          const o = { type, x, d: od, id: id++, hit: false, gone: false };
          if (type === 'tree') { o.hw = 4; o.hh = 8; } else if (type === 'snowman') { o.hw = 4; o.hh = 9; } else if (type === 'rock') { o.hw = 5; o.hh = 5; }
          else if (type === 'sledder') { o.hw = 5; o.hh = 7; o.vd = rnd(34, 52); o.dx = rnd(-14, 14); o.who = pick(['res1', 'res2', 'res3', 'chad']); o.col = pick(['#d7263d', '#2e6bd8', '#2fb34a', '#ffd23f']); }
          else if (type === 'ramp') { o.w = 18; } else if (type === 'ice') { o.w = 30; o.h = 14; o.x = clamp(o.x, 24, 168); }
          obs.push(o);
        });
        d += rnd(40, 70) * (1 - (d / FINISH) * 0.22);
      }
      return obs.sort((a, b) => a.d - b.d);
    }

    // ---------- the rest of the crew races you down the hill ----------
    const LANES = { 3: [38, 66, 126], 4: [30, 60, 132, 162] };
    const RSKILL = { frankie: 0.95, rosh: 0.92, matt: 0.97, ludwig: 0.94, robert: 0.74 };
    const RDODGE = { robert: 0.4 };
    function makeRacers() {
      const ids = crewOthers().slice(0, 4);
      const lanes = (LANES[ids.length] || LANES[4]).slice(0, ids.length).sort(() => Math.random() - 0.5);
      return ids.map((id, i) => ({
        id, tag: tag3(id), col: accentOf(id), img: miniCanvas(id, 0),
        skill: (RSKILL[id] || 0.9) * rnd(0.985, 1.015), dodge: RDODGE[id] || rnd(0.82, 0.94),
        d: 0, v: 0, x: lanes[i], tx: lanes[i], stun: 0, air: 0, boost: 0, got: {}, seen: {}, retarget: rnd(0.6, 2), pop: null,
        finished: false, time: 0, crashes: 0, spin: 0,
      }));
    }
    function racerPop(r, s, col) { r.pop = { s, col: col || '#ff6b6b', t: 0 }; }
    function updateRacers(dt) {
      st.racers.forEach((r) => {
        if (r.pop) { r.pop.t += dt; if (r.pop.t > 0.9) r.pop = null; }
        r.stun = Math.max(0, r.stun - dt); r.boost = Math.max(0, r.boost - dt); r.air = Math.max(0, r.air - dt);
        if (r.stun > 0) r.spin += dt;
        if (r.finished) { r.v = Math.max(0, r.v - 55 * dt); r.d += r.v * dt; return; }
        // speed: same physics as yours, with their own top speed
        const target = VMAX * r.skill * (r.boost > 0 ? 1.28 : 1);
        if (r.v < target) r.v = Math.min(target, r.v + ACC * (r.stun > 0 ? 0.25 : 1) * (r.boost > 0 ? 2 : 1) * dt); else r.v = Math.max(target, r.v - 30 * dt);
        r.d += r.v * dt;
        // steering: look ahead, dodge (usually) what is coming, and sometimes aim at a ramp or a cocoa
        r.retarget -= dt;
        let want = null;
        for (const o of st.obs) {
          if (o.gone || o.type === 'ice') continue;
          const ahead = o.d - r.d;
          if (ahead < -8 || ahead > 55) continue;
          if (Math.abs(r.x - o.x) >= (o.hw || 9) + 12) continue;
          if (r.seen[o.id] === undefined) {
            if (o.type === 'ramp') r.seen[o.id] = Math.random() < 0.6 ? 'seek' : 'ignore';
            else if (o.type === 'cocoa') r.seen[o.id] = Math.random() < 0.75 ? 'seek' : 'ignore';
            else r.seen[o.id] = Math.random() < r.dodge ? 'dodge' : 'ignore';
          }
          const dec = r.seen[o.id];
          if (dec === 'dodge') want = o.x + (r.x >= o.x ? 1 : -1) * ((o.hw || 9) + 14);
          else if (dec === 'seek') want = o.x;
        }
        if (want != null) r.tx = clamp(want, 16, 176);
        else if (r.retarget <= 0) { r.tx = clamp(r.x + rnd(-26, 26), 16, 176); r.retarget = rnd(1, 2.6); }
        if (r.stun <= 0) r.x += clamp((r.tx - r.x) * 4, -55, 55) * dt;
        if (Math.abs(r.d - st.dist) < 16 && Math.abs(r.x - st.x) < 12) r.x += (r.x >= st.x ? 1 : -1) * 40 * dt;   // nobody rides through you
        r.x = clamp(r.x, 14, 178);
        // what they actually run into
        if (r.air <= 0) {
          for (const o of st.obs) {
            if (o.gone || o.type === 'ice' || r.got[o.id]) continue;
            if (Math.abs(o.d - r.d) > 7) continue;
            if (o.type === 'cocoa') { if (Math.abs(r.x - o.x) < 8) { r.got[o.id] = 1; r.boost = 1.4; racerPop(r, 'COCOA!', '#ffb86b'); } continue; }
            if (o.type === 'ramp') { if (Math.abs(r.x - o.x) < o.w / 2 + 2) { r.got[o.id] = 1; r.air = AIRT; r.v = Math.min(VMAX * 1.3, r.v + 8); racerPop(r, 'AIR!', '#8cff9a'); } continue; }
            if (Math.abs(r.x - o.x) < o.hw + 5) {
              r.got[o.id] = 1; r.stun = o.type === 'sledder' ? 0.55 : 0.8; r.v = Math.min(r.v, 18); r.crashes++; r.spin = 0;
              racerPop(r, r.id === 'robert' ? 'OW!' : 'CRASH!');
            }
          }
        }
        if (r.d >= FINISH) { r.finished = true; r.time = st.clock - (r.d - FINISH) / Math.max(r.v, 1); }
      });
    }

    function prerender() {
      dots = [];
      for (let i = 0; i < 80; i++) dots.push({ x: rr(H.hash(i * 2 + 1) * 190), y: rr(H.hash(i * 2 + 2) * 108), k: i % 4 });
    }

    function start() {
      stop(); const me = ++ep;
      ui.open();
      if (!dots) prerender();
      st = {
        phase: 'ready', t: 0, cd: 0, dist: 0, v: 0, x: 96, vx: 0, stun: 0, air: 0, boost: 0, ice: false, obs: mkObs(),
        crashes: 0, stunts: 0, pops: [], whoosh: 0, shake: 0, flash: 0, fin: 0, time: 0, w0: S.weight, finished: false, grade: '', cdSeen: 4, spin: 0,
        racers: makeRacers(), clock: 0, place: 0, field: 0,
      };
      running = true; last = performance.now(); raf = requestAnimationFrame(frame);
      ui.mainBtn.hidden = false; ui.main('START!', false);
      ui.msg('STEER WITH ◀ ▶ · DODGE THE TREES, HIT THE RAMPS!');
      void me;
    }
    function begin() {
      if (!running || !st || st.phase !== 'ready') return;
      st.phase = 'count'; st.cd = 3.2; ui.mainBtn.hidden = true; ui.msg('GET READY...');
    }

    function popup(s, col) { st.pops.push({ s, col, t: 0 }); }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (st) { update(dt, now); draw(now); }
      raf = requestAnimationFrame(frame);
    }

    function update(dt, now) {
      st.pops.forEach((p) => { p.t += dt; }); st.pops = st.pops.filter((p) => p.t < 1.0);
      st.shake = Math.max(0, st.shake - dt); st.flash = Math.max(0, st.flash - dt);
      if (st.phase === 'count') {
        st.cd -= dt;
        const n = Math.ceil(st.cd);
        if (n !== st.cdSeen && n >= 1 && n <= 3) { st.cdSeen = n; sfx('select'); }
        if (st.cd <= 0) { st.phase = 'run'; st.flash = 0.6; sfx('whoosh'); ui.msg('GO GO GO!'); }
        return;
      }
      if (st.phase !== 'run' && st.phase !== 'finish') return;
      const run = st.phase === 'run', drunk = S.drunk;
      if (run) st.t += dt;
      st.clock += dt;
      updateRacers(dt);
      // steering
      let dir = 0;
      if (run && st.stun <= 0) {
        dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
        if (!dir) dir = (pad.r ? 1 : 0) - (pad.l ? 1 : 0);
        if (!dir && ptr.down) { const dx = ptr.x - st.x; dir = Math.abs(dx) < 5 ? 0 : dx > 0 ? 1 : -1; }
      }
      const grip = st.air > 0 ? 0.5 : st.ice ? 0.13 : 1;
      if (dir) st.vx += (dir * 72 - st.vx) * clamp(14 * grip * dt, 0, 1);
      else if (!st.ice || st.air > 0) st.vx *= Math.max(0, 1 - 12 * dt);
      const drift = drunk > 0 ? Math.sin(st.t * 2.3) * Math.cos(st.t * 0.9 + 1) * drunk * 0.4 : 0;
      st.x += (st.vx + drift) * dt;
      if (st.x < 12) { st.x = 12; st.vx = 0; } if (st.x > 180) { st.x = 180; st.vx = 0; }
      // speed
      const mul = 1 + drunk / 200;
      st.boost = Math.max(0, st.boost - dt); st.stun = Math.max(0, st.stun - dt);
      const target = run ? VMAX * mul * (st.boost > 0 ? 1.32 : 1) : 0;
      if (run) { if (st.v < target) st.v = Math.min(target, st.v + ACC * (st.stun > 0 ? 0.25 : 1) * (st.boost > 0 ? 2 : 1) * dt); else st.v = Math.max(target, st.v - 30 * dt); }
      else st.v = Math.max(0, st.v - 70 * dt);
      st.dist += st.v * dt;
      st.whoosh -= dt;
      if (run && st.v > VMAX * 0.7 && st.whoosh <= 0) { sfx('whoosh'); st.whoosh = 0.6; }
      // airborne
      if (st.air > 0) { st.air -= dt; if (st.air <= 0) { st.air = 0; sfx('thud'); st.shake = 0.12; } }
      // world
      const sb = SY + 10; let onIce = false;
      for (const o of st.obs) {
        if (o.type === 'sledder') { o.d += o.vd * dt; o.x = clamp(o.x + o.dx * dt, 14, 178); if (o.x <= 14 || o.x >= 178) o.dx = -o.dx; }
        if (o.gone) continue;
        const by = sb + (o.d - st.dist);
        if (by < -30 || by > 130 || !run) continue;
        if (o.type === 'ice') { if (Math.abs(st.x - o.x) < o.w / 2 && Math.abs(by - (sb - 3)) < o.h / 2) onIce = true; continue; }
        if (o.hit) continue;
        if (o.type === 'cocoa') { if (Math.abs(st.x - o.x) < 8 && Math.abs(by - (sb - 4)) < 8) { o.hit = o.gone = true; st.boost = 1.4; popup('COCOA BOOST!', '#ffb86b'); sfx('coin'); } continue; }
        if (st.air > 0) continue;
        if (o.type === 'ramp') {
          if (Math.abs(st.x - o.x) < o.w / 2 + 2 && Math.abs(by - (sb - 2)) < 5) { o.hit = true; st.air = AIRT; st.stunts++; st.v = Math.min(VMAX * mul * 1.3, st.v + 8); popup('AIR!', '#8cff9a'); sfx('whoosh'); }
          continue;
        }
        if (Math.abs(st.x - o.x) < o.hw + 5 && by - o.hh < sb && by > sb - 9) {
          o.hit = true; if (o.type === 'snowman') o.gone = true;
          st.stun = o.type === 'sledder' ? 0.55 : 0.8; st.v = Math.min(st.v, 18); st.crashes++; st.shake = 0.3; st.vx = 0; st.spin = 0;
          popup(o.type === 'sledder' ? 'WATCH IT!' : 'CRASH!', '#ff6b6b'); sfx('bump');
        }
      }
      st.ice = onIce;
      if (st.stun > 0) st.spin += dt;
      if (run && st.dist >= FINISH) finishRun();
      else if (st.phase === 'finish') { st.fin += dt; if (st.fin > 1.5 && !st.shown) { st.shown = true; showEnd(); } }
    }

    function finishRun() {
      st.phase = 'finish'; st.fin = 0; st.time = st.t; st.finished = true; st.flash = 1.2;
      st.grade = GRADES.find(([lim]) => st.time <= lim)[1];
      sfx('fanfare');
      Game.addWeight(-1);
      const b = Game.meta && (Game.meta.best = Game.meta.best || {});
      st.newBest = !!b && (typeof b.libe !== 'number' || st.time < b.libe);
      if (st.newBest) { b.libe = Math.round(st.time * 10) / 10; try { Game.saveMeta(); } catch (e) { /* ignore */ } }
      ui.msg('FINISH! TIME ' + fmtT(st.time));
    }
    function showEnd() {
      if (!running || !st) return;
      const bt = best();
      // final placings: racers still on the hill are projected from where they are now
      const table = [{ n: 'YOU', t: st.time, you: true }].concat(st.racers.map((r) => ({
        n: nameOf(r.id), t: r.finished ? r.time : st.clock + (FINISH - r.d) / Math.max(r.v, VMAX * r.skill * 0.8),
      }))).sort((a, b) => a.t - b.t);
      st.place = table.findIndex((o) => o.you) + 1; st.field = table.length;
      ui.showEnd({
        title: st.place === 1 ? 'YOU WON THE RACE!' : 'FINISH! ' + ordinal(st.place) + ' OF ' + table.length,
        sub: 'TIME ' + fmtT(st.time) + ' · GRADE ' + st.grade + (st.newBest ? ' · NEW BEST!' : ''),
        lines: table.map((o, i) => (i + 1) + '. ' + o.n + ' ' + fmtT(o.t)).join('  ·  ') +
          '\nSTUNTS ' + st.stunts + ' · CRASHES ' + st.crashes + (bt ? ' · BEST ' + fmtT(bt) : '') + ' · -1 LB · NOW ' + rr(S.weight) + ' LBS',
      });
    }

    // ---------- drawing ----------
    function drawObs(g, o, by, now) {
      const x = rr(o.x), t = now / 1000;
      if (o.type === 'tree') pine(g, x, by, 1);
      else if (o.type === 'snowman') {
        R(g, x - 1, by - 2, 0, 0, '#000');
        disc(g, x, by - 3, 3, '#f4f9ff'); disc(g, x, by - 8, 2, '#eaf3ff'); disc(g, x, by - 12, 2, '#f4f9ff');
        R(g, x - 2, by - 16, 5, 2, '#222'); R(g, x - 1, by - 18, 3, 2, '#222');
        P(g, x - 1, by - 13, '#111'); P(g, x + 1, by - 13, '#111'); P(g, x + 1, by - 12, '#ff8a1f'); P(g, x + 2, by - 12, '#ff8a1f'); P(g, x, by - 8, '#111'); P(g, x, by - 6, '#111');
        R(g, x - 4, by - 10, 1, 2, '#6a4a20'); R(g, x + 4, by - 10, 1, 2, '#6a4a20');
      } else if (o.type === 'rock') {
        R(g, x - 4, by - 3, 9, 3, '#7b808f'); R(g, x - 3, by - 5, 7, 2, '#a3a8b4'); R(g, x - 2, by - 6, 5, 1, '#f4f9ff'); R(g, x - 3, by - 5, 3, 1, '#f4f9ff'); R(g, x + 2, by - 2, 3, 2, '#5a5f6e');
      } else if (o.type === 'sledder') {
        const im = miniCanvas(o.who, 0);
        R(g, x - 6, by - 3, 12, 3, o.col); R(g, x - 6, by - 3, 12, 1, 'rgba(255,255,255,0.4)'); R(g, x - 6, by - 1, 12, 1, 'rgba(0,0,0,0.3)');
        g.drawImage(im, rr(x - im.width / 2), by - 3 - im.height + 5);
        R(g, x - 6, by - 3, 12, 3, o.col); R(g, x - 6, by - 3, 12, 1, 'rgba(255,255,255,0.4)');
      } else if (o.type === 'ramp') {
        for (let i = 0; i < 6; i++) { const w = 12 + i * 2; R(g, x - w / 2, by - 6 + i, w, 1, i < 2 ? '#ffffff' : i < 5 ? '#dfeaff' : '#9db7e6'); }
        R(g, x - 1, by - 5, 2, 1, '#ffd23f'); R(g, x - 2, by - 3, 4, 1, '#ffd23f'); P(g, x - 1, by - 4, '#d7263d'); P(g, x, by - 4, '#d7263d');
      } else if (o.type === 'ice') {
        for (let y = -o.h / 2; y <= o.h / 2; y++) { const w = o.w * Math.sqrt(Math.max(0, 1 - (y / (o.h / 2)) ** 2)); R(g, x - w / 2, by - 3 + y, w, 1, y < 0 ? '#cfeeff' : '#aedcf8'); }
        for (let k = 0; k < 4; k++) P(g, x - 9 + rr(H.hash(o.id + k) * 18), by - 6 + rr(H.hash(o.id + k * 3) * 6), '#ffffff');
      } else if (o.type === 'cocoa') {
        R(g, x - 3, by - 7, 6, 6, '#d7263d'); R(g, x - 3, by - 7, 6, 1, '#6b3a1a'); R(g, x + 3, by - 6, 2, 3, '#d7263d'); P(g, x + 4, by - 5, '#aa1a2a'); R(g, x - 3, by - 2, 6, 1, '#8a1a2a');
        P(g, x - 1, by - 10 - (rr(t * 4) % 2), '#ffffff'); P(g, x + 1, by - 12 - (rr(t * 4 + 1) % 2), '#e8f0ff');
      }
    }

    // a racer from the crew: their own mini sprite in a cardboard box, with a name tag and the odd shout
    function drawRacer(g, r, by, now) {
      const x = rr(r.x), im = r.img;
      const air = r.air > 0 ? Math.sin(Math.PI * (1 - r.air / AIRT)) : 0;
      const lift = rr(air * 14), sc = 1 - 0.2 * air;
      R(g, x - 8 + rr(air * 2), by, 16 - rr(air * 3), 2, 'rgba(90,110,160,0.55)');
      const flip = r.stun > 0 ? (rr(r.spin * 14) % 2 === 0) : false;
      g.save(); g.translate(x, by - lift); g.scale(flip ? -sc : sc, sc);
      R(g, -9, -10, 18, 5, '#a07a3a'); R(g, -9, -10, 18, 1, '#e0b878');
      g.drawImage(im, rr(-im.width / 2), -10 - 13 + 3);
      R(g, -9, -7, 18, 7, '#c89b5b'); R(g, -9, -7, 18, 1, '#e0b878'); R(g, -9, -1, 18, 1, '#8f6a30'); R(g, -1, -7, 2, 7, '#e8d9a8'); R(g, -9, -7, 1, 7, '#a07a3a'); R(g, 8, -7, 1, 7, '#a07a3a');
      R(g, -9, -3, 18, 1, r.col);                                  // a stripe in their colour on the box
      g.restore();
      if (r.stun > 0) for (let k = 0; k < 3; k++) { const a = r.spin * 9 + k * 2.1; P(g, x + rr(Math.cos(a) * 9), by - lift - 22 + rr(Math.sin(a) * 2), '#ffd23f'); }
      if (r.boost > 0 && (rr(now / 80) % 2)) { R(g, x - 7, by - lift - 14, 1, 4, '#ffb86b'); R(g, x + 7, by - lift - 14, 1, 4, '#ffb86b'); }
      txtC(g, r.tag, x, by - lift - 28, r.col, '#000');
      if (r.pop) txtC(g, r.pop.s, x, by - lift - 36 - rr(r.pop.t * 8), r.pop.col, '#000');
    }

    function drawRider(g, now) {
      const x = rr(st.x), sb = SY + 10;
      const im = miniCanvas(S.char ? S.char.id : 'chad', Game.fatLevel());
      const air = st.air > 0 ? Math.sin(Math.PI * (1 - st.air / AIRT)) : 0;
      const lift = rr(air * 14), sc = 1 - 0.2 * air;
      // shadow stays on the snow
      R(g, x - 8 + rr(air * 2), sb, 16 - rr(air * 3), 2, 'rgba(90,110,160,0.55)');
      const flip = st.stun > 0 ? (rr(st.spin * 14) % 2 === 0) : false;
      g.save();
      g.translate(x, sb - lift);
      g.scale(flip ? -sc : sc, sc);
      // box back, rider, box front
      R(g, -9, -10, 18, 5, '#a07a3a'); R(g, -9, -10, 18, 1, '#e0b878');
      g.drawImage(im, rr(-im.width / 2), -10 - 13 + 3);
      R(g, -9, -7, 18, 7, '#c89b5b'); R(g, -9, -7, 18, 1, '#e0b878'); R(g, -9, -1, 18, 1, '#8f6a30'); R(g, -1, -7, 2, 7, '#e8d9a8'); R(g, -9, -7, 1, 7, '#a07a3a'); R(g, 8, -7, 1, 7, '#a07a3a');
      g.restore();
      if (st.stun > 0) for (let k = 0; k < 3; k++) { const a = st.spin * 9 + k * 2.1; P(g, x + rr(Math.cos(a) * 9), sb - 22 + rr(Math.sin(a) * 2), '#ffd23f'); }
      if (st.boost > 0 && (rr(now / 80) % 2)) { R(g, x - 7, sb - 14, 1, 4, '#ffb86b'); R(g, x + 7, sb - 14, 1, 4, '#ffb86b'); }
    }

    function draw(now) {
      const g = ui.g, sb = SY + 10, off = st.dist;
      g.save();
      if (st.shake > 0 && !Game.reduceMotion) g.translate(rr(Math.sin(now * 0.09) * 1.5), rr(Math.cos(now * 0.07)));
      // snow
      R(g, 0, 0, 192, 108, '#eef4ff');
      const yy = (w) => (((w - off) % 24) + 24) % 24;
      for (let k = -1; k < 6; k++) { R(g, 0, rr(yy(0) + k * 24), 192, 1, '#e1ebfc'); R(g, 0, rr(yy(0) + k * 24) + 1, 192, 1, '#e8f0fe'); }
      dots.forEach((d) => {
        const y = (((d.y - off * 1) % 108) + 108) % 108;
        R(g, d.x, rr(y), d.k === 0 ? 3 : 2, 1, d.k === 1 ? '#ffffff' : '#c8d6f0'); if (d.k === 2) P(g, d.x + 1, rr(y) + 1, '#d6e2f8');
      });
      // frozen edges + decorative pines
      R(g, 0, 0, 4, 108, '#d6e2f8'); R(g, 188, 0, 4, 108, '#d6e2f8');
      const k0 = Math.floor((off - 40) / 34);
      for (let k = k0; k < k0 + 8; k++) {
        const by = sb + (k * 34 - off); if (by < -4 || by > 130) continue;
        pine(g, 3 + ((k * 7) % 3), by, 1); pine(g, 189 - ((k * 5) % 3), by + 17, 1);
      }
      // start gate + finish line
      const sbY = sb + (0 - off);
      if (sbY > -30 && sbY < 130) { R(g, 60, sbY - 14, 2, 14, '#5a3a1a'); R(g, 130, sbY - 14, 2, 14, '#5a3a1a'); R(g, 60, sbY - 16, 72, 6, '#d7263d'); txtC(g, 'START', 96, sbY - 15, '#ffffff'); }
      const fy = sb + (FINISH - off);
      if (fy > -30 && fy < 150) {
        for (let x = 12; x < 180; x += 6) for (let r = 0; r < 2; r++) R(g, x, fy - 4 + r * 3, 6, 3, ((x / 6 + r) % 2) ? '#111' : '#fff');
        R(g, 10, fy - 26, 3, 26, '#5a3a1a'); R(g, 179, fy - 26, 3, 26, '#5a3a1a'); R(g, 10, fy - 30, 172, 9, '#2e6bd8'); R(g, 10, fy - 30, 172, 1, '#ffd23f'); R(g, 10, fy - 22, 172, 1, '#ffd23f');
        txtC(g, 'FINISH', 96, fy - 28, '#ffffff', '#102060');
      }
      // obstacles + rider painter-sorted
      const vis = st.obs.filter((o) => !o.gone && sb + (o.d - off) > -26 && sb + (o.d - off) < 140).map((o) => ({ o, by: rr(sb + (o.d - off)) }));
      st.racers.forEach((r) => { const by = rr(sb + (r.d - off)); if (by > -26 && by < 160) vis.push({ r, by }); });
      vis.sort((a, b) => a.by - b.by);
      let drewMe = false;
      vis.forEach(({ o, r, by }) => {
        if (!drewMe && by > sb + 1 && !(o && o.type === 'ice')) { drawRider(g, now); drewMe = true; }
        if (r) drawRacer(g, r, by, now); else drawObs(g, o, by, now);
      });
      if (!drewMe) drawRider(g, now);
      g.restore();
      // flurries near the camera
      for (let i = 0; i < 26; i++) { const x = (H.hash(i + 70) * 192 + now * 0.006 * (1 + H.hash(i))) % 192, y = (H.hash(i + 99) * 108 + now * 0.02 * (0.6 + H.hash(i + 3)) ) % 108; P(g, rr(x), rr(y), 'rgba(255,255,255,0.9)'); }
      // HUD
      txt(g, 'TIME ' + st.t.toFixed(1), 5, 4, '#102060', '#ffffff');
      txt(g, 'AIR ' + st.stunts + '  CRASH ' + st.crashes, 5, 11, '#102060', '#ffffff');
      const b = best(); if (b) txt(g, 'BEST ' + b.toFixed(1), 5, 18, '#7a4a00', '#ffffff');
      R(g, 183, 13, 6, 84, '#000'); R(g, 184, 14, 4, 82, '#1a2a6a');
      const pr = clamp(st.dist / FINISH, 0, 1); R(g, 184, 14, 4, rr(82 * pr), '#ffd23f');
      st.racers.forEach((r) => { const q = clamp(r.d / FINISH, 0, 1); R(g, 183, 13 + rr(80 * q), 6, 3, '#000'); R(g, 184, 14 + rr(80 * q), 4, 1, r.col); });   // the crew's dots
      R(g, 182, 13 + rr(80 * pr), 8, 3, '#ffffff'); R(g, 183, 14 + rr(80 * pr), 6, 1, '#d7263d');
      txt(g, 'FT ' + Math.max(0, FINISH - rr(st.dist)), 140, 4, '#102060', '#ffffff');
      if (st.phase === 'run' || st.phase === 'finish') {
        const pos = 1 + st.racers.filter((r) => (r.finished && st.finished ? r.time < st.time : r.d > st.dist)).length;
        txt(g, 'POS ' + pos + '/' + (st.racers.length + 1), 140, 11, '#7a2a00', '#ffffff');
      }
      st.pops.forEach((p) => { txtC(g, p.s, rr(st.x), SY - 20 - p.t * 14, p.col, '#000'); });
      if (st.boost > 0) txtC(g, 'BOOST', 96, 98, '#ffb86b', '#000');
      if (st.ice) txtC(g, 'ICE!', 96, 90, '#aee4ff', '#10305a');
      if (st.phase === 'count') { const n = Math.ceil(st.cd); txtC(g, n >= 1 && n <= 3 ? String(n) : 'READY', 96, 40, '#ffffff', '#102060', 4); }
      if (st.phase === 'run' && st.flash > 0) txtC(g, 'GO!', 96, 40, '#ffd23f', '#7a2a00', 4);
      if (st.phase === 'finish' && (rr(now / 140) % 2 || st.fin > 1)) txtC(g, 'FINISH!', 96, 40, '#ffd23f', '#7a2a00', 3);
      if (st.phase === 'ready') { txtC(g, 'LIBE SLOPE', 96, 36, '#102060', '#ffffff', 2); txtC(g, 'PRESS START', 96, 56, '#7a4a00', '#ffffff'); }
    }

    // ---------- input ----------
    function keyset(e, on) {
      if (!ui.isOpen()) return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.l = on; e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.r = on; e.preventDefault(); }
    }
    document.addEventListener('keydown', (e) => keyset(e, true));
    document.addEventListener('keyup', (e) => keyset(e, false));
    window.addEventListener('blur', () => { keys.l = keys.r = false; });

    ui = buildOverlay('sled', {
      label: 'Cardboard box sledding game', pad: true,
      hintTouch: 'HOLD THE ◀ ▶ BUTTONS OR DRAG ON THE SLOPE TO STEER',
      hintKeys: '◀ ▶ OR A / D: STEER · SPACE: START · ESC: LEAVE',
      backLabel: 'BACK TO THE SLOPE',
      onMain: begin, onQuit: () => leave(true), onAgain: start, onBack: () => leave(false),
    });
    const setPtr = (e) => { const r = ui.canvas.getBoundingClientRect(); ptr.x = ((e.clientX - r.left) / r.width) * 192; };
    ui.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (st && st.phase === 'ready') begin();
      ptr.down = true; setPtr(e); try { ui.canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    });
    ui.canvas.addEventListener('pointermove', (e) => { if (ptr.down) setPtr(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => ui.canvas.addEventListener(n, () => { ptr.down = false; }));
    [[ui.padL, 'l'], [ui.padR, 'r']].forEach(([el, k]) => {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); pad[k] = true; if (st && st.phase === 'ready') begin(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, () => { pad[k] = false; }));
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    return { ui, open: start, stop };
  }

  const sled = makeSled();
})();
