/* Bull Market — DRUNK KART (upstairs at Llenroc)
 *
 * A Rainbow-Road-style top-down racer on a 192x108 canvas.
 *   - 3 laps against three crew-mates (rubber-banded AI)
 *   - after laps 1 and 2 you must stop for a PIT STOP and chug a beer (+5% drunk)
 *   - the drunker you are, the more the kart wobbles, the screen sways and you see double
 *   - no guard rails: fall off the road and you respawn at your last checkpoint
 * API: DrunkKart.open({ host, playerCanvas, onClose({place, quit}) }) / DrunkKart.close()
 */
(function () {
  'use strict';

  const W = 192, H = 108, LAPS = 3, CHUG_BEER = 5;
  const RB = ['#ff4a5e', '#ff9a2e', '#ffe14a', '#4ade80', '#38bdf8', '#6366f1', '#c084fc'];
  const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const RBC = RB.map(hexRGB);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const ordinal = (n) => ['1ST', '2ND', '3RD', '4TH', '5TH'][n - 1] || n + 'TH';
  const fmtT = (s) => { const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const KART_COL = { frankie: '#ff4a5e', rosh: '#ff9a2e', matt: '#3b82f6', ludwig: '#ffe14a', robert: '#9be37a', chad: '#c084fc' };

  // ---------------------------------------------------------------
  // The track: a closed loop through these points (Catmull-Rom), road 14px wide
  // ---------------------------------------------------------------
  const CTRL = [[60, 88], [110, 92], [150, 84], [172, 64], [160, 40], [128, 30], [112, 46], [92, 58], [70, 44], [50, 24], [26, 30], [18, 56], [30, 78]];
  const HALF = 7, FALL_AT = 8.6;
  let TK = null;

  function buildTrack() {
    if (TK) return TK;
    const n = CTRL.length, pts = [];
    for (let i = 0; i < n; i++) {
      const p0 = CTRL[(i - 1 + n) % n], p1 = CTRL[i], p2 = CTRL[(i + 1) % n], p3 = CTRL[(i + 2) % n];
      for (let s = 0; s < 32; s++) {
        const t = s / 32, t2 = t * t, t3 = t2 * t;
        const q = (k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        pts.push([q(0), q(1)]);
      }
    }
    const cum = [0];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = cum[pts.length], L = Math.floor(total);
    const cl = new Array(L);
    for (let k = 0, j = 0; k < L; k++) {
      const s = k * total / L;
      while (cum[j + 1] < s) j++;
      const a = pts[j], b = pts[(j + 1) % pts.length], f = (s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
      cl[k] = { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx: 1, ty: 0 };
    }
    for (let k = 0; k < L; k++) {
      const a = cl[(k - 1 + L) % L], b = cl[(k + 1) % L], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1;
      cl[k].tx = dx / m; cl[k].ty = dy / m; cl[k].ang = Math.atan2(dy, dx);
    }
    // per-pixel: distance to the road centre, which centreline index is nearest, which side
    const dist = new Float32Array(W * H), idx = new Uint16Array(W * H), lat = new Float32Array(W * H), band = new Uint8Array(W * H);
    const roadP = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x + 0.5, py = y + 0.5;
        let best = 1e9, bi = 0;
        for (let i = 0; i < L; i++) { const dx = px - cl[i].x, dy = py - cl[i].y, d2 = dx * dx + dy * dy; if (d2 < best) { best = d2; bi = i; } }
        const p = y * W + x, d = Math.sqrt(best);
        dist[p] = d; idx[p] = bi;
        const c = cl[bi]; lat[p] = (px - c.x) * -c.ty + (py - c.y) * c.tx;
        band[p] = clamp(Math.floor((lat[p] + HALF) / 2), 0, 6);
        if (d < HALF + 2.5) roadP.push(p);
      }
    }
    TK = { L, cl, dist, idx, lat, band, roadP: Int32Array.from(roadP), nRoad: roadP.length };
    TK.bg = makeBackground();
    return TK;
  }

  function makeBackground() {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const lerp = (a, b, t) => Math.round(a + (b - a) * t);
    for (let y = 0; y < H; y += 4) { const t = y / H; R(0, y, W, 4, `rgb(${lerp(6, 24, t)},${lerp(3, 10, t)},${lerp(26, 52, t)})`); }
    // nebula smudges
    [[34, 12, 40, 10, '#5b2a8a'], [150, 98, 44, 9, '#1d4f9a'], [96, 70, 30, 8, '#7a2a6a'], [170, 40, 18, 8, '#2a3a9a']].forEach(([cx, cy, w, h, col]) => {
      c.globalAlpha = 0.16;
      for (let j = -h; j <= h; j += 2) { const k = Math.sqrt(1 - (j / h) * (j / h)); R(Math.round(cx - w * k), cy + j, Math.round(w * 2 * k), 2, col); }
      c.globalAlpha = 1;
    });
    const planet = (cx, cy, r, base, shade, hi, ring) => {
      if (ring) { R(cx - r - 5, cy - 1, r * 2 + 10, 2, ring); }
      for (let j = -r; j <= r; j++) { const k = Math.round(Math.sqrt(r * r - j * j)); R(cx - k, cy + j, k * 2, 1, base); R(cx + Math.round(k * 0.35), cy + j, k - Math.round(k * 0.35), 1, shade); }
      R(cx - Math.round(r * 0.6), cy - Math.round(r * 0.6), 2, 2, hi);
      if (ring) { R(cx - r - 5, cy + 1, 4, 1, ring); R(cx + r + 1, cy + 1, 4, 1, ring); R(cx - r - 5, cy - 1, 4, 1, ring); R(cx + r + 1, cy - 1, 4, 1, ring); }
    };
    planet(176, 12, 7, '#ff9a5e', '#c8563a', '#ffd3a8', '#ffe1a0');
    planet(8, 99, 5, '#8be0d0', '#3a8f96', '#d8fff6');
    planet(101, 11, 4, '#9aa6ff', '#5a5fc8', '#e0e4ff');
    planet(186, 88, 3, '#ff7ad8', '#b0409a', '#ffd0f2');
    // "START" painted beside the grid
    Art.h.ctext(c, 'START', 40, 99, '#bfb8ff');
    return c.getImageData(0, 0, W, H);
  }

  // ---------------------------------------------------------------
  // The overlay UI (built the first time you open it)
  // ---------------------------------------------------------------
  let ov = null, ui = null, cv = null, ctx = null, off = null, octx = null, frameImg = null, mug = null;
  const kq = (k) => ov.panel.querySelector(`[data-k="${k}"]`);

  function build() {
    if (ov) return;
    ov = Game.overlay('kart');
    ov.el.classList.add('ll-kart-ov');
    ov.panel.classList.add('ll-kart-panel');
    ov.panel.innerHTML = `
      <div class="ll-kart-hud">
        <span class="ll-cell">LAP <b data-k="lap">1/${LAPS}</b></span>
        <span class="ll-cell">POS <b data-k="pos">4TH</b></span>
        <span class="ll-cell">DRUNK <b data-k="drunk">0%</b></span>
        <span class="ll-cell">TIME <b data-k="time">0:00.0</b></span>
        <span class="ll-boost" title="BOOST"><i data-k="boost"></i></span>
        <button class="ghost ll-kart-quit" data-k="quit" type="button">QUIT</button>
      </div>
      <div class="ll-kart-stage" data-k="stage">
        <canvas class="ov-canvas ll-kart-cv" data-k="cv" width="${W}" height="${H}" aria-label="Drunk Kart race track"></canvas>
        <div class="ll-kart-count" data-k="count" hidden></div>
        <div class="ll-kart-flash" data-k="flash" hidden></div>
        <div class="ll-pit" data-k="pit" hidden>
          <h3 class="ll-pit-title" data-k="pittitle">PIT STOP! CHUG!</h3>
          <div class="ll-mug-wrap" data-k="mugwrap"><canvas class="ll-mug" data-k="mug"></canvas></div>
          <div class="ll-pit-bar"><i data-k="pitbar"></i></div>
          <p class="ll-pit-sub"><span class="hint-touch">TAP THE MUG!</span><span class="hint-keys">MASH SPACE / ENTER!</span></p>
        </div>
        <div class="ov-end ll-kart-end" data-k="end" hidden>
          <h2 class="verdict-title" data-k="endtitle"></h2>
          <p class="verdict-sub" data-k="endsub"></p>
          <div class="verdict-btns">
            <button class="start" data-k="again" type="button">&#9654; RACE AGAIN</button>
            <button class="ghost" data-k="back" type="button">BACK TO THE DEN</button>
          </div>
        </div>
      </div>
      <div class="ll-kart-ctl">
        <button class="ll-kbtn" data-k="left" type="button" aria-label="Steer left">&#9664;</button>
        <button class="ll-kbtn ll-kbtn-boost" data-k="boostbtn" type="button">BOOST</button>
        <button class="ll-kbtn" data-k="right" type="button" aria-label="Steer right">&#9654;</button>
      </div>
      <p class="hint ll-kart-hint"><span class="hint-touch">HOLD &#9664; &#9654; TO STEER &middot; THE CAR DRIVES ITSELF</span><span class="hint-keys">&larr; &rarr; / A D STEER &middot; SPACE / &uarr; BOOST &middot; ESC QUIT</span></p>`;
    cv = kq('cv'); ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    off = document.createElement('canvas'); off.width = W; off.height = H; octx = off.getContext('2d'); octx.imageSmoothingEnabled = false;
    mug = kq('mug');
    ui = {};
    ['lap', 'pos', 'drunk', 'time', 'boost', 'count', 'flash', 'pit', 'pitbar', 'pittitle', 'mugwrap', 'end', 'endtitle', 'endsub', 'again', 'back', 'quit', 'left', 'right', 'boostbtn', 'stage'].forEach((k) => { ui[k] = kq(k); });

    // inputs: buttons, canvas halves, keys
    const hold = (el, side) => {
      const on = (e) => { e.preventDefault(); IN[side] = true; };
      const offf = () => { IN[side] = false; };
      el.addEventListener('pointerdown', on);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => el.addEventListener(ev, offf));
    };
    hold(ui.left, 'left'); hold(ui.right, 'right');
    ui.boostbtn.addEventListener('pointerdown', (e) => { e.preventDefault(); tryBoost(); });
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (S && S.state === 'pit') { chugPress(); return; }
      const r = cv.getBoundingClientRect(), left = (e.clientX - r.left) < r.width / 2;
      IN.padL = left; IN.padR = !left;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => cv.addEventListener(ev, () => { IN.padL = IN.padR = false; }));
    ui.pit.addEventListener('pointerdown', (e) => { e.preventDefault(); chugPress(); });
    ui.quit.addEventListener('click', () => { Music.sfx('drop'); close({ quit: true }); });
    ui.back.addEventListener('click', () => { Music.sfx('drop'); close({ place: S && S.place }); });
    ui.again.addEventListener('click', () => { Music.sfx('select'); startRace(); });
  }

  const IN = { left: false, right: false, padL: false, padR: false, kl: false, kr: false };
  const steerInput = () => ((IN.left || IN.padL || IN.kl) ? -1 : 0) + ((IN.right || IN.padR || IN.kr) ? 1 : 0);

  function onKeyDown(e) {
    if (!S || !S.open) return;
    const k = e.key;
    if (k === 'Escape') { e.preventDefault(); close({ quit: true }); return; }
    if (S.state === 'pit') {
      if (k === ' ' || k === 'Enter') { e.preventDefault(); if (!e.repeat) chugPress(); }
      return;
    }
    if (S.state === 'end' && ui && !ui.end.hidden) { if (k === ' ' || k === 'Enter') { /* buttons handle it */ } return; }
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); IN.kl = true; }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); IN.kr = true; }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') { e.preventDefault(); if (!e.repeat) tryBoost(); }
  }
  function onKeyUp(e) {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') IN.kl = false;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') IN.kr = false;
  }
  const onBlur = () => { IN.left = IN.right = IN.padL = IN.padR = IN.kl = IN.kr = false; };

  // ---------------------------------------------------------------
  // Karts
  // ---------------------------------------------------------------
  const bodyCache = {};
  function kartBody(col) {
    if (bodyCache[col]) return bodyCache[col];
    const c = document.createElement('canvas'); c.width = 16; c.height = 12;
    const g = c.getContext('2d'), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    const rgb = hexRGB(col), dark = `rgb(${rgb.map((v) => Math.round(v * 0.6)).join(',')})`, light = `rgb(${rgb.map((v) => Math.min(255, Math.round(v * 1.25 + 30))).join(',')})`;
    R(2, 1, 4, 2, '#15101f'); R(10, 1, 4, 2, '#15101f'); R(2, 9, 4, 2, '#15101f'); R(10, 9, 4, 2, '#15101f');   // wheels
    R(1, 3, 2, 6, dark);                                                                                   // rear wing
    R(3, 2, 10, 8, col); R(3, 2, 10, 1, light); R(3, 9, 10, 1, dark);                                      // body
    R(13, 4, 2, 4, dark); R(14, 5, 1, 2, '#15101f');                                                       // nose
    R(5, 5, 6, 2, '#ffffff'); R(5, 5, 6, 1, '#e6ecff');                                                    // racing stripe
    R(0, 4, 1, 1, '#ffb347'); R(0, 7, 1, 1, '#ffb347');                                                   // exhausts
    return (bodyCache[col] = c);
  }
  const headCache = {};
  function headOf(id) {
    if (headCache[id]) return headCache[id];
    const c = document.createElement('canvas');
    try { Sprites.drawMini(c, id); } catch (e) { Sprites.drawMini(c, 'chad'); }
    return (headCache[id] = c);
  }

  function drawKart(g, k, t) {
    const x = Math.round(k.x), y = Math.round(k.y);
    const s = k.scale == null ? 1 : k.scale;
    if (s <= 0.02) return;
    if (k.blink && Math.floor(t * 14) % 2) return;
    g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(x - 6 * s, y + 3, 12 * s, 3 * s);
    g.save(); g.translate(x, y + 1);
    const step = Math.PI / 12;
    g.rotate(Math.round(k.ang / step) * step); g.scale(s, s);
    g.drawImage(kartBody(k.color), -8, -6);
    g.restore();
    const hd = k.head, hh = Math.min(10, hd.height), hw = hd.width;
    g.drawImage(hd, 0, 0, hw, hh, x - Math.round(hw * s / 2), y - Math.round(9 * s), Math.round(hw * s), Math.round(hh * s));
    if (k.you) {                                      // little gold arrow over you
      const ay = y - Math.round(14 * s) - (Math.floor(t * 4) % 2);
      g.fillStyle = '#ffd23f'; g.fillRect(x - 2, ay, 5, 1); g.fillRect(x - 1, ay + 1, 3, 1); g.fillRect(x, ay + 2, 1, 1);
    }
  }

  // ---------------------------------------------------------------
  // Race state
  // ---------------------------------------------------------------
  let S = null, raf = 0, last = 0, stars = null;
  const wrapIdx = (d, L) => { d = ((d + L / 2) % L + L) % L - L / 2; return d; };

  function pickRivals() {
    let ids = Game.others().slice();
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    ids = ids.slice(0, 3);
    ['chad', 'chad', 'chad'].forEach((x) => { if (ids.length < 3) ids.push(x); });
    return ids;
  }

  function newRace(opts) {
    const L = TK.L, ids = pickRivals();
    // starting grid: two lanes, staggered rows (you start third)
    const grid = [[-6, 3.4], [-10, -3.4], [-21, -3.4]].sort(() => Math.random() - 0.5), mine = [-16, 3.4];
    const me = Game.state.char || { id: 'ludwig' };
    const startAt = (D, off) => { const i = ((Math.floor(D) % L) + L) % L, c = TK.cl[i]; return { x: c.x - c.ty * off, y: c.y + c.tx * off, ang: c.ang }; };
    const p = startAt(mine[0], mine[1]);
    S = Object.assign(S || {}, {
      opts, open: true, run: (S ? S.run : 0) + 1, state: 'count', t: 0, time: 0, L,
      you: { id: me.id, head: headOf(me.id), color: me.accent && /^#[0-9a-f]{6}$/i.test(me.accent) ? me.accent : (KART_COL[me.id] || '#ff4a5e'), you: true,
             x: p.x, y: p.y, ang: p.ang, speed: 0, D: mine[0], prevIdx: ((L + mine[0]) % L), lapsDone: 0, maxLaps: 0, boostT: 0, boostCd: 0, falling: 0, safeIdx: L + mine[0], safeD: mine[0], blink: 0, scale: 1 },
      rivals: ids.map((id, i) => {
        const D = grid[i][0], q = startAt(D, grid[i][1]);
        return { id, head: headOf(id), color: KART_COL[id] || '#c084fc', x: q.x, y: q.y, ang: q.ang, D, v: 0, vBase: 36 + Math.random() * 4.5, lat: grid[i][1], lane: grid[i][1], phase: Math.random() * 6, pause: 0, lapsDone: 0, finished: 0, scale: 1 };
      }),
      parts: [], place: 0, pit: null, finishTime: 0, auto: S ? S.auto : false, wobT: 0,
    });
  }

  function startRace() {
    buildTrack();
    newRace(S && S.opts);
    ui.end.hidden = true; ui.pit.hidden = true; ui.flash.hidden = true;
    Music.play('kart');
    ui.count.hidden = true;
    runCountdown('RAINBOW ROAD');
  }

  async function runCountdown(title) {
    const run = S.run;
    S.state = 'count';
    const show = (txt, cls) => { ui.count.hidden = false; ui.count.textContent = txt; ui.count.className = 'll-kart-count ' + (cls || ''); ui.count.style.animation = 'none'; void ui.count.offsetWidth; ui.count.style.animation = ''; };
    if (title) { show(title, 'title'); await wait(900); if (!S || S.run !== run || !S.open) return; }
    for (const n of [3, 2, 1]) {
      show(String(n)); Music.sfx('countdown', n);
      await wait(720); if (!S || S.run !== run || !S.open) return;
    }
    show('GO!', 'go'); Music.sfx('countdown', 0); Music.sfx('go');
    S.state = 'race';
    await wait(650); if (S && S.run === run) ui.count.hidden = true;
  }

  const tryBoost = () => {
    if (!S || S.state !== 'race' || S.you.falling || S.you.boostCd > 0) return;
    S.you.boostT = 0.8; S.you.boostCd = 2.6; Music.sfx('boost');
  };

  // ---------------------------------------------------------------
  // Physics
  // ---------------------------------------------------------------
  const roadAt = (x, y) => {
    const px = Math.floor(x), py = Math.floor(y);
    if (px < 0 || py < 0 || px >= W || py >= H) return null;
    const p = py * W + px;
    return { d: TK.dist[p], i: TK.idx[p] };
  };

  function stepYou(dt) {
    const y = S.you, L = S.L, drunk = Game.state.drunk, robert = Game.isRobert();
    y.boostCd = Math.max(0, y.boostCd - dt);
    y.blink = Math.max(0, y.blink - dt);
    if (y.falling) {
      y.falling += dt; y.ang += dt * 9; y.scale = Math.max(0, 1 - y.falling / 0.8);
      if (y.falling >= 1.15) respawn();
      return;
    }
    const pitting = S.state === 'pit' || S.state === 'end';
    let steer = steerInput();
    const here = roadAt(y.x, y.y);
    if (S.auto && !pitting) {                                         // autopilot (used by tests)
      const i = here ? here.i : y.prevIdx, tgt = TK.cl[(i + 15) % L];
      let da = Math.atan2(tgt.y - y.y, tgt.x - y.x) - y.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      steer = clamp(da * 2.6, -1, 1);
    }
    const vmax = 40;
    y.boostT = Math.max(0, y.boostT - dt);
    if (pitting) y.speed *= Math.exp(-5 * dt);
    else {
      const target = vmax * (y.boostT > 0 ? 1.5 : 1);
      y.speed += (target - y.speed) * Math.min(1, dt * 1.7);
      const wob = robert ? 0 : (drunk / 100) * 1.9 * Math.sin(S.t * 2.1 + 1.3 * Math.sin(S.t * 0.63));
      y.ang += (steer * 3.5 * (0.45 + 0.55 * Math.min(1, y.speed / vmax)) + wob) * dt;
    }
    y.x += Math.cos(y.ang) * y.speed * dt; y.y += Math.sin(y.ang) * y.speed * dt;
    // sparkle trail
    if (!pitting && y.speed > 5 && Math.random() < (y.boostT > 0 ? 1 : 0.35)) {
      S.parts.push({ x: y.x - Math.cos(y.ang) * 7, y: y.y - Math.sin(y.ang) * 7 + 1, vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10, life: y.boostT > 0 ? 0.5 : 0.3, c: y.boostT > 0 ? pick(RB) : '#cfd2ff' });
    }
    const r = roadAt(y.x, y.y);
    if (!r || r.d >= FALL_AT) {
      if (!pitting && y.blink <= 0) { y.falling = 0.001; y.boostT = 0; Music.sfx('thud'); }
      return;
    }
    if (r.d < 14) {
      y.D += wrapIdx(r.i - y.prevIdx, L); y.prevIdx = r.i;
      if (r.d < 5) { y.safeIdx = r.i; y.safeD = y.D; }
    }
    const done = Math.floor(y.D / L);
    if (done > y.maxLaps && done >= 1) {
      y.maxLaps = done; y.lapsDone = done;
      if (done >= LAPS) finishRace(); else startPit(done);
    }
  }

  function respawn() {
    const y = S.you, L = S.L, i = ((y.safeIdx - 9) % L + L) % L, c = TK.cl[i];
    y.x = c.x; y.y = c.y; y.ang = c.ang; y.speed = 0; y.falling = 0; y.scale = 1; y.blink = 1.0; y.D = y.safeD - 9; y.prevIdx = i;
  }

  function stepRival(r, dt) {
    const L = S.L, you = S.you;
    if (r.pause > 0) { r.pause -= dt; r.v *= Math.exp(-6 * dt); }
    else {
      const target = r.vBase * (1 + clamp((you.D - r.D) * 0.0038, -0.09, 0.1));
      r.v += (target - r.v) * Math.min(1, dt * 2.5);
    }
    r.D += r.v * dt;
    const done = Math.floor(r.D / L);
    if (done > r.lapsDone) {
      r.lapsDone = done;
      if (done >= LAPS) r.finished = S.time || 0.01;
      else r.pause = 4.5 + Math.random() * 3;                 // each rival stops for his own chug
    }
    const k = clamp(S.time / 2.5, 0, 1);                       // ease from the grid lane into a gentle weave
    r.lat = r.lane * (1 - k) + 3.2 * Math.sin(S.t * 0.8 + r.phase) * k;
    const i = ((Math.floor(r.D) % L) + L) % L, c = TK.cl[i];
    r.x = c.x - c.ty * r.lat; r.y = c.y + c.tx * r.lat; r.ang = c.ang;
  }

  function rank() {
    const you = S.you;
    return 1 + S.rivals.filter((r) => (r.finished && !S.youFinished) || r.D > you.D).length;
  }

  // ---------------------------------------------------------------
  // Pit stop: stop the kart, chug a beer
  // ---------------------------------------------------------------
  function drawMug(level) {
    mug.width = 28; mug.height = 32;
    const g = mug.getContext('2d'), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    R(21, 7, 6, 2, '#cfe8ff'); R(25, 7, 2, 15, '#cfe8ff'); R(21, 20, 6, 2, '#cfe8ff');
    R(2, 2, 20, 30, '#e8f6ff'); R(4, 3, 16, 27, '#27304c');
    const h = Math.round(25 * level);
    if (h > 0) { R(4, 29 - h, 16, h, '#f0a818'); R(4, 29 - h, 3, h, '#ffd25a'); R(17, 29 - h, 3, h, '#c9840c'); R(3, 26 - h, 18, 3, '#fff8dc'); R(5, 24 - h, 5, 3, '#fff8dc'); R(12, 25 - h, 6, 3, '#fff8dc'); }
    R(2, 29, 20, 3, '#cfe8ff'); R(2, 2, 2, 28, '#ffffff');
  }

  function setPit(level) {
    drawMug(level);
    ui.pitbar.style.width = Math.round((1 - level) * 100) + '%';
    ui.mugwrap.style.transform = Game.reduceMotion ? '' : `rotate(${(-(1 - level) * 52).toFixed(1)}deg) translateY(${((1 - level) * 6).toFixed(1)}px)`;
  }

  function startPit(lap) {
    S.state = 'pit';
    Music.sfx('lap');
    const robert = Game.isRobert();
    S.pit = { need: 10 + Math.floor(Math.random() * 5), n: 0, done: false, lap };
    flash(`LAP ${lap} DONE!`, 900);
    setTimeout(() => {
      if (!S || !S.open || S.state !== 'pit') return;
      ui.pittitle.textContent = robert ? 'PIT STOP! DON\'T DRINK IT!' : 'PIT STOP! CHUG!';
      setPit(1); ui.pit.hidden = false;
    }, Game.reduceMotion ? 100 : 700);
  }

  async function chugPress() {
    if (!S || S.state !== 'pit' || !S.pit || S.pit.done || ui.pit.hidden) return;
    const run = S.run;
    if (Game.isRobert()) {                            // one sip and it's over
      S.pit.done = true; Music.sfx('gulp');
      const opts = S.opts || {};
      close({ robert: true });
      await Game.robertDies(opts.host || document.body, opts.playerCanvas || null);
      return;
    }
    S.pit.n++; Music.sfx('chug');
    setPit(Math.max(0, 1 - S.pit.n / S.pit.need));
    if (S.pit.n < S.pit.need) return;
    S.pit.done = true;
    Game.addDrunk(CHUG_BEER);
    flash(`BEER DOWN! +${CHUG_BEER}% DRUNK`, 1100);
    await wait(Game.reduceMotion ? 300 : 800);
    if (!S || S.run !== run || !S.open) return;
    ui.pit.hidden = true;
    if (Game.state.drunk >= 100) { flash('...THAT WAS ONE BEER TOO MANY.', 1400); await wait(1500); if (!S || S.run !== run || !S.open) return; close({ blackout: true }); Game.checkBlackout(); return; }
    S.state = 'count';
    S.pit = null;
    runCountdown();
  }

  let flashT = 0;
  function flash(text, ms) {
    ui.flash.hidden = false; ui.flash.textContent = text;
    ui.flash.style.animation = 'none'; void ui.flash.offsetWidth; ui.flash.style.animation = '';
    clearTimeout(flashT); flashT = setTimeout(() => { if (ui) ui.flash.hidden = true; }, ms);
  }

  // ---------------------------------------------------------------
  // Finish
  // ---------------------------------------------------------------
  async function finishRace() {
    if (S.state === 'end') return;
    const run = S.run;
    S.youFinished = true;
    S.place = 1 + S.rivals.filter((r) => r.finished).length;
    S.finishTime = S.time; S.state = 'end';
    S.you.boostT = 0;
    const last = S.place === S.rivals.length + 1;
    Music.sfx(S.place === 1 ? 'fanfare' : last ? 'lose' : 'win');
    flash(S.place === 1 ? 'FINISH! FIRST PLACE!' : last ? 'FINISH... LAST.' : 'FINISH!', 1400);
    await wait(Game.reduceMotion ? 300 : 1500);
    if (!S || S.run !== run || !S.open) return;
    const rows = [{ name: 'YOU', D: Infinity, t: S.finishTime, you: true }].concat(S.rivals.map((r) => ({ name: (Game.nameOf ? Game.nameOf(r.id) : r.id).toUpperCase(), D: r.D, t: r.finished || 0 })));
    // order: you at your place, rivals who finished before you above, the rest by distance
    const fin = S.rivals.filter((r) => r.finished).sort((a, b) => a.finished - b.finished).map((r) => (Game.nameOf ? Game.nameOf(r.id) : r.id).toUpperCase());
    const rest = S.rivals.filter((r) => !r.finished).sort((a, b) => b.D - a.D).map((r) => (Game.nameOf ? Game.nameOf(r.id) : r.id).toUpperCase());
    const order = fin.concat(['YOU'], rest);
    void rows;
    ui.endtitle.textContent = S.place === 1 ? '1ST PLACE!' : last ? 'JANITOR TIME.' : ordinal(S.place) + ' PLACE';
    ui.endtitle.style.color = S.place === 1 ? 'var(--green)' : last ? '#c792ff' : 'var(--gold)';
    ui.endsub.innerHTML = (last ? '<span style="color:#c792ff">YOU WON THE PURPLE FLAVOR ICE.</span><br><br>' : '')
      + order.map((n, i) => `${ordinal(i + 1)} ${n === 'YOU' ? '&#9654; YOU' : n}`).join('<br>') + `<br><br>TIME ${fmtT(S.finishTime)} &middot; ${Math.round(Game.state.drunk)}% DRUNK`;
    ui.end.hidden = false;
    ui.again.focus({ preventScroll: true });
    if (Game.state.drunk >= 100 && !Game.isRobert()) { await wait(900); if (!S || S.run !== run || !S.open) return; close({ blackout: true, place: S.place }); Game.checkBlackout(); }
  }

  // ---------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------
  function makeStars() {
    stars = [];
    for (let i = 0; i < 44; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, layer: i % 3, ph: Math.random() * 6 });
  }

  function render(t) {
    const fd = frameImg.data, bd = TK.bg.data;
    const tt = Math.floor(t * 26);
    const { dist, idx, band, roadP, nRoad } = TK;
    for (let q = 0; q < nRoad; q++) {
      const p = roadP[q], d = dist[p], s = idx[p], o = p * 4;
      let r, g, b;
      if (d < HALF) {
        const c = RBC[band[p]];
        r = c[0]; g = c[1]; b = c[2];
        if (s < 4) {                                         // start / finish line
          const cell = (Math.floor((TK.lat[p] + HALF) / 2) + (s >> 1)) & 1;
          r = g = b = cell ? 250 : 28;
        } else {
          if ((((s - tt) % 10) + 10) % 10 < 2) { r += 46; g += 46; b += 46; }       // tiles sliding by
          if (d > HALF - 1) { r *= 0.78; g *= 0.78; b *= 0.78; }
        }
      } else {
        const a = (HALF + 2.5 - d) / 2.5 * 0.62, c = RBC[(((s >> 4) + Math.floor(t * 4)) % 7 + 7) % 7];
        r = bd[o] * (1 - a) + c[0] * a; g = bd[o + 1] * (1 - a) + c[1] * a; b = bd[o + 2] * (1 - a) + c[2] * a;
      }
      fd[o] = r; fd[o + 1] = g; fd[o + 2] = b;
    }
    octx.putImageData(frameImg, 0, 0);
    // twinkling, drifting stars (parallax: three layers)
    stars.forEach((s) => {
      const x = (((s.x - t * [1.5, 3.5, 7][s.layer]) % W) + W) % W, px = Math.floor(x), py = Math.floor(s.y);
      if (TK.dist[py * W + px] < HALF + 3.5) return;
      const tw = Math.sin(t * 3 + s.ph);
      octx.fillStyle = tw > 0.4 ? '#ffffff' : tw > -0.3 ? '#a9a4e8' : '#5b5690';
      octx.fillRect(px, py, s.layer === 2 && tw > 0.4 ? 2 : 1, 1);
    });
    // karts, back to front
    const all = [S.you].concat(S.rivals).sort((a, b) => a.y - b.y);
    all.forEach((k) => drawKart(octx, k, t));
    S.parts.forEach((p) => { octx.globalAlpha = clamp(p.life * 2.5, 0, 1); octx.fillStyle = p.c; octx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); });
    octx.globalAlpha = 1;
    // blit, with a little double vision when you're wasted
    const d = Game.state.drunk, calm = Game.reduceMotion || Game.isRobert();
    ctx.globalAlpha = 1; ctx.drawImage(off, 0, 0);
    if (!calm && d >= 75) { ctx.globalAlpha = 0.34; ctx.drawImage(off, Math.round(Math.sin(t * 1.7) * 2.5), Math.round(Math.cos(t * 1.3) * 1.5)); ctx.globalAlpha = 1; }
    if (calm || d < 50) { cv.style.transform = ''; cv.style.filter = ''; }
    else {
      const k = (d - 40) / 60;
      cv.style.transform = `rotate(${(Math.sin(t * 1.15) * 2.4 * k).toFixed(2)}deg) scale(${(1 + 0.025 * k).toFixed(3)})`;
      cv.style.filter = `hue-rotate(${Math.round(Math.sin(t * 0.9) * 55 * k)}deg) saturate(${(1 + 0.4 * k).toFixed(2)})`;
    }
  }

  const hudCache = {};
  function hud() {
    const set = (k, v) => { if (hudCache[k] !== v) { hudCache[k] = v; ui[k].textContent = v; } };
    set('lap', `${clamp(S.you.maxLaps + 1, 1, LAPS)}/${LAPS}`);
    set('pos', ordinal(S.youFinished ? S.place : rank()));
    set('drunk', Math.round(Game.state.drunk) + '%');
    set('time', fmtT(S.time));
    ui.boost.style.width = S.you.boostCd > 0 ? Math.round((1 - S.you.boostCd / 2.6) * 100) + '%' : '100%';
    ui.boost.classList.toggle('ready', S.you.boostCd <= 0);
  }

  function loop(now) {
    if (!S || !S.open) return;
    if (ov.el.hidden) { close({ auto: true }); return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    S.t += dt;
    if (S.state === 'race' || S.state === 'pit' || S.state === 'end') {
      if (S.state !== 'end') S.time += dt;
      stepYou(dt);
      S.rivals.forEach((r) => stepRival(r, dt));
    }
    S.parts = S.parts.filter((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.life > 0; });
    render(S.t);
    hud();
    raf = requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------
  // open / close
  // ---------------------------------------------------------------
  function open(opts) {
    build(); buildTrack();
    if (!stars) makeStars();
    if (!frameImg) { frameImg = ctx.createImageData(W, H); frameImg.data.set(TK.bg.data); }
    if (S && S.open) return;
    IN.left = IN.right = IN.padL = IN.padR = IN.kl = IN.kr = false;
    Object.keys(hudCache).forEach((k) => delete hudCache[k]);
    ov.open();
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    S = S || { run: 0, auto: false };
    startRace();
    S.opts = opts || {};
    last = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // Space = boost, not "press the focused button"
  }

  function close(info) {
    if (!S || !S.open) return;
    S.open = false; S.run++;
    cancelAnimationFrame(raf); raf = 0;
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    clearTimeout(flashT);
    ov.close();
    cv.style.transform = ''; cv.style.filter = '';
    if (Game.current() === 'llenroc' && !(info && info.robert)) Music.play('llenroc');
    const cb = S.opts && S.opts.onClose;
    if (cb && !(info && info.robert)) cb(Object.assign({ place: S.place }, info || {}));
  }

  window.DrunkKart = {
    open, close,
    isOpen: () => !!(S && S.open),
    _state: () => S,                                   // test hooks
    _autopilot: (on) => { S = S || { run: 0 }; S.auto = !!on; },
    _track: () => TK,
  };
})();
