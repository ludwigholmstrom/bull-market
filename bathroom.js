/* Bull Market — the blackout (screen 'bathroom')
 *
 * Hit 100% drunk and you stagger into the Llenroc bathroom, lock the door and pass out.
 * Your three crew-mates break the window, climb in, and sober you up (the %-drunk meter drains).
 * Then: THE NEXT DAY. You wake up hungover in the bathtub, %-drunk back at 0.
 * No back button: the scene is forced (SKIP just fast-forwards to the morning).
 */
(function () {
  'use strict';

  const { R, P, ctext, hash } = Art.h;
  const State = Game.state;
  const ABORT = { abort: true };
  const RM = () => Game.reduceMotion;

  // what the art functions read
  const B = { win: 'intact', sil: 0, locked: false, knockUntil: 0, rock: null, sun: false, morning: false, puddle: 0, floorShards: false };
  const resetB = () => Object.assign(B, { win: 'intact', sil: 0, locked: false, knockUntil: 0, rock: null, sun: false, morning: false, puddle: 0, floorShards: false });

  // ---------------------------------------------------------------
  // The bathroom (192x108)
  // ---------------------------------------------------------------
  function bathStatic(c) {
    // paint + tile wainscot
    R(c, 0, 0, 192, 30, '#7fa39b');
    for (let x = 0; x < 192; x += 16) R(c, x, 4, 1, 26, '#759790');
    R(c, 0, 30, 192, 32, '#cfd8d6');
    for (let y = 30; y < 62; y += 8) R(c, 0, y, 192, 1, '#9aa6a4');
    for (let x = 0; x < 192; x += 8) R(c, x, 30, 1, 32, '#9aa6a4');
    R(c, 0, 29, 192, 1, '#4d6a64'); R(c, 0, 30, 192, 1, '#e8eeec');
    for (let i = 0; i < 70; i++) {                                           // grime
      const x = Math.floor(hash(i * 3.3) * 192), y = 31 + Math.floor(hash(i * 7.1) * 28), h = 1 + Math.floor(hash(i * 1.7) * 4);
      c.globalAlpha = 0.22; R(c, x, y, 1, h, '#4a5a2c'); c.globalAlpha = 1;
    }
    R(c, 0, 58, 192, 4, '#5a6a68'); R(c, 0, 58, 192, 1, '#7d8d8b');
    R(c, 0, 0, 192, 4, '#556b66');
    // floor: grubby checker tile
    for (let y = 62; y < 108; y += 8) for (let x = 0; x < 192; x += 8) {
      R(c, x, y, 8, 8, ((x / 8 + (y - 62) / 8) & 1) ? '#c4cccf' : '#8d979b');
      R(c, x, y, 8, 1, '#aab3b6'); R(c, x, y, 1, 8, '#aab3b6');
    }
    for (let i = 0; i < 26; i++) { c.globalAlpha = 0.18; R(c, Math.floor(hash(i * 5.3) * 184), 64 + Math.floor(hash(i * 2.9) * 40), 3 + Math.floor(hash(i) * 5), 2, '#3a3a1a'); c.globalAlpha = 1; }
    // fluorescent fixture
    R(c, 66, 3, 60, 6, '#2b3633'); R(c, 66, 3, 60, 1, '#4a5a56');
    // mirror + sink
    R(c, 52, 11, 28, 24, '#3a3f48'); R(c, 54, 13, 24, 20, '#b9d9e6');
    for (let i = 0; i < 9; i++) { P(c, 56 + i, 30 - i, '#e9f7ff'); P(c, 57 + i, 30 - i, '#e9f7ff'); }
    for (let i = 0; i < 6; i++) P(c, 64 + i, 14 + i, '#6a8a98');
    R(c, 60, 36, 14, 3, '#9aa6a4'); R(c, 64, 34, 5, 3, '#c0cac8');
    R(c, 50, 39, 32, 6, '#eef2f1'); R(c, 50, 39, 32, 1, '#ffffff'); R(c, 50, 44, 32, 1, '#b3bdbb');
    R(c, 59, 45, 14, 17, '#dbe3e1'); R(c, 59, 45, 3, 17, '#eef2f1');
    R(c, 53, 36, 3, 3, '#e23b3b'); R(c, 76, 36, 3, 3, '#3b82e2');
    R(c, 82, 40, 3, 6, '#2a6fd8'); R(c, 82, 39, 3, 1, '#ffffff');               // toothbrush cup
    // toilet
    R(c, 94, 24, 24, 15, '#eef2f1'); R(c, 94, 24, 24, 2, '#ffffff'); R(c, 94, 38, 24, 1, '#b3bdbb'); R(c, 114, 26, 4, 12, '#d4dcda');
    R(c, 97, 27, 5, 2, '#9aa6a4');
    R(c, 91, 40, 30, 4, '#f4f7f6'); R(c, 91, 43, 30, 1, '#b3bdbb');
    R(c, 94, 44, 24, 14, '#e4eae8'); R(c, 94, 44, 4, 14, '#f4f7f6'); R(c, 114, 44, 4, 14, '#c8d0ce');
    R(c, 98, 57, 16, 6, '#d4dcda'); R(c, 98, 62, 16, 1, '#9aa6a4');
    R(c, 97, 41, 22, 2, '#2b3a40');
    // window frame + sill (the glass is dynamic)
    R(c, 132, 9, 36, 34, '#e8eeec'); R(c, 132, 9, 36, 2, '#ffffff'); R(c, 130, 42, 40, 3, '#cfd8d6'); R(c, 130, 45, 40, 1, '#9aa6a4');
    // bathtub (back + interior) — the front face is drawn in the foreground layer
    R(c, 122, 44, 68, 12, '#c4cfcd'); R(c, 124, 46, 64, 9, '#d8e1df'); R(c, 124, 46, 64, 2, '#aab8b6');
    R(c, 122, 44, 68, 2, '#ffffff'); R(c, 126, 34, 3, 9, '#9aa6a4'); R(c, 124, 32, 7, 2, '#9aa6a4'); R(c, 122, 38, 3, 2, '#e23b3b');
    // shower curtain, pulled aside
    R(c, 120, 8, 72, 2, '#9aa6a4');
    for (let x = 122; x < 190; x += 8) R(c, x, 7, 2, 4, '#c0cac8');
    R(c, 172, 10, 20, 42, '#6b3aa8');
    for (let x = 172; x < 192; x += 4) { R(c, x, 10, 2, 42, '#8452c8'); R(c, x + 2, 10, 1, 42, '#52288a'); }
    R(c, 172, 50, 20, 2, '#3e1a70');
    // tub feet + a rubber duck
    R(c, 124, 66, 4, 3, '#9aa6a4'); R(c, 184, 66, 4, 3, '#9aa6a4');
    R(c, 134, 40, 5, 4, '#ffd23f'); R(c, 138, 39, 3, 3, '#ffd23f'); R(c, 140, 40, 2, 1, '#ff7a2e'); P(c, 139, 39, '#150e22');
    // toilet-paper roll on the wall
    R(c, 88, 48, 5, 6, '#f1f1ea'); R(c, 87, 47, 1, 8, '#9aa6a4');
  }

  function bathFront(c) { /* the tub front is drawn dynamically (only the morning uses it) */ R(c, 0, 0, 1, 1, 'rgba(0,0,0,0)'); }

  function bathDyn(c, t) {
    const now = performance.now();
    // the door (rattles when they knock)
    const ox = now < B.knockUntil ? (Math.floor(now / 40) % 2 ? 1 : -1) : 0;
    R(c, 4, 10, 32, 53, '#3a2418'); R(c, 6 + ox, 12, 28, 51, '#8a5a38'); R(c, 6 + ox, 12, 28, 2, '#a8734a');
    R(c, 9 + ox, 16, 22, 16, '#7a4a2e'); R(c, 9 + ox, 36, 22, 22, '#7a4a2e');
    R(c, 9 + ox, 16, 22, 1, '#5e3820'); R(c, 9 + ox, 36, 22, 1, '#5e3820'); R(c, 9 + ox, 16, 1, 16, '#5e3820'); R(c, 9 + ox, 36, 1, 22, '#5e3820');
    R(c, 28 + ox, 38, 4, 4, '#e9c46a'); R(c, 28 + ox, 38, 4, 1, '#fff0a8');
    R(c, 28 + ox, 30, 4, 6, '#9aa6a4'); R(c, 29 + ox, 32, 2, 2, B.locked ? '#ff3b4f' : '#3ddc84');
    if (B.locked) { R(c, 5 + ox, 44, 30, 9, '#b31b1b'); R(c, 5 + ox, 44, 30, 1, '#ff6a6a'); ctext(c, 'OCCUPIED', 5 + ox, 46, '#ffffff'); }
    // the window glass
    const wx = 135, wy = 12, ww = 30, wh = 28;
    if (B.win === 'intact') {
      R(c, wx, wy, ww, wh, '#bcd9e6');
      for (let y = wy; y < wy + wh; y += 4) for (let x = wx + ((y - wy) / 4 % 2) * 2; x < wx + ww; x += 4) P(c, x, y, '#d7ecf5');
      R(c, wx + ww / 2 - 1, wy, 2, wh, '#e8eeec'); R(c, wx, wy + wh / 2 - 1, ww, 2, '#e8eeec');
      for (let i = 0; i < B.sil; i++) {                           // silhouettes behind the frosted glass
        const sx = 141 + i * 9, bob = Math.round(Math.sin(t * 3 + i * 2));
        c.globalAlpha = 0.85;
        R(c, sx - 2, wy + 7 + bob, 5, 5, '#1f3566'); R(c, sx - 3, wy + 12 + bob, 7, 12, '#1f3566');
        c.globalAlpha = 1;
      }
      c.globalAlpha = 0.18; R(c, wx, wy, ww, wh, '#ffffff'); c.globalAlpha = 1;
    } else {
      const day = B.morning;
      for (let y = 0; y < wh; y++) R(c, wx, wy + y, ww, 1, day ? (y < 14 ? '#8fd0ff' : '#b8e6ff') : (y < 14 ? '#121a45' : '#1c2a62'));
      if (day) { R(c, wx + 3, wy + 17, 11, 3, '#ffffff'); R(c, wx + 6, wy + 15, 8, 3, '#ffffff'); R(c, wx + 20, wy + 8, 7, 2, '#ffffff'); R(c, wx + 21, wy + 3, 6, 6, '#fff3a8'); R(c, wx + 22, wy + 4, 4, 4, '#ffe14a'); }
      else { for (let i = 0; i < 9; i++) P(c, wx + Math.floor(hash(i * 4.1) * ww), wy + Math.floor(hash(i * 2.3) * 20), (Math.floor(t * 2) + i) % 3 ? '#ffffff' : '#7a86c8'); R(c, wx + 21, wy + 4, 5, 5, '#f4f1d0'); R(c, wx + 23, wy + 4, 3, 5, '#121a45'); }
      // jagged shards left in the frame
      for (let i = 0; i < ww; i += 3) { const h = 2 + Math.floor(hash(i * 1.9) * 5); for (let j = 0; j < h; j++) R(c, wx + i + (j >> 1), wy + j, Math.max(1, 3 - j), 1, '#dff3ff'); }
      for (let i = 1; i < ww; i += 4) { const h = 1 + Math.floor(hash(i * 3.7) * 4); for (let j = 0; j < h; j++) R(c, wx + i, wy + wh - 1 - j, Math.max(1, 3 - j), 1, '#dff3ff'); }
      R(c, wx, wy, 3, wh, '#dff3ff'); P(c, wx + 3, wy + 6, '#dff3ff'); R(c, wx + ww - 2, wy, 2, 9, '#dff3ff');
      if (B.sun) {                                                // a bright, mean beam of morning sun
        c.globalAlpha = 0.17;
        for (let y = 45; y < 104; y++) { const x0 = Math.round(wx - (y - 45) * 0.8), x1 = Math.round(x0 + ww - 3 + (y - 45) * 0.1); R(c, Math.max(0, x0), y, Math.max(0, x1 - Math.max(0, x0)), 1, '#fff0a0'); }
        c.globalAlpha = 1;
      }
    }
    // broken glass on the floor under the window
    if (B.floorShards) {
      for (let i = 0; i < 26; i++) {
        const x = 96 + Math.floor(hash(i * 2.7) * 70), y = 74 + Math.floor(hash(i * 5.9) * 26);
        P(c, x, y, i % 3 ? '#dff3ff' : '#9fd2e8'); if (i % 4 === 0) P(c, x + 1, y + 1, '#ffffff');
      }
    }
    if (B.rock) { R(c, B.rock.x - 2, B.rock.y - 2, 5, 5, '#6a6a72'); R(c, B.rock.x - 2, B.rock.y - 2, 2, 2, '#9a9aa4'); R(c, B.rock.x + 1, B.rock.y + 1, 2, 2, '#44444c'); }
    // puddle from all that water
    if (B.puddle > 0) { c.globalAlpha = 0.5; const rx = Math.round(6 + B.puddle * 16), ry = Math.round(2 + B.puddle * 4); for (let j = -ry; j <= ry; j++) { const k = Math.sqrt(1 - (j / ry) * (j / ry)); R(c, Math.round(72 - rx * k), 92 + j, Math.round(rx * 2 * k), 1, '#4a86c8'); } c.globalAlpha = 1; }
    if (B.morning) {                                               // the morning after: an empty cup, an unhelpful sandwich wrapper
      R(c, 108, 92, 6, 1, '#fff'); R(c, 108, 93, 6, 4, '#e23b3b'); R(c, 109, 93, 1, 4, '#ff7a7a'); R(c, 100, 96, 6, 3, '#e8e2c8'); R(c, 101, 97, 3, 1, '#b89a5a');
    }
    // fluorescent tube, flickering as if it has seen things
    const flick = !B.morning && (Math.floor(t * 7) % 23 === 0 || Math.floor(t * 5) % 31 === 0);
    R(c, 68, 5, 56, 3, B.morning ? '#f6f6e8' : (flick ? '#5a6460' : '#e9f5ee'));
    c.globalAlpha = B.morning ? 0.06 : (flick ? 0.02 : 0.09); R(c, 60, 8, 72, 54, '#dfffe9'); c.globalAlpha = 1;
    if (!B.morning) { c.globalAlpha = 0.16; R(c, 0, 0, 192, 108, '#05101a'); c.globalAlpha = 1; }
  }

  function bathFrontDyn(c) {
    if (!B.morning) return;
    // tub front face: hides the legs of whoever is sitting in the tub
    R(c, 122, 54, 68, 14, '#eef2f1'); R(c, 122, 54, 68, 2, '#ffffff'); R(c, 122, 67, 68, 1, '#9aa6a4'); R(c, 122, 54, 3, 14, '#dbe3e1'); R(c, 187, 54, 3, 14, '#cfd8d6');
    for (let x = 130; x < 186; x += 12) R(c, x, 59, 6, 1, '#d4dcda');
  }
  Art.registerScene('bathroom', { bgStatic: bathStatic, bgDyn: bathDyn, fgStatic: bathFront, fgDyn: bathFrontDyn });

  // ---------------------------------------------------------------
  // The screen
  // ---------------------------------------------------------------
  const el = document.createElement('main');
  el.className = 'screen loc ll-bath'; el.id = 'screenBath'; el.hidden = true;
  el.innerHTML = `
    <header class="loc-head">
      <div class="loc-titles">
        <h2 class="loc-title" id="bathTitle">THE BATHROOM</h2>
        <p class="loc-sub" id="bathSub">LLENROC &middot; SECOND FLOOR &middot; DOOR LOCKED</p>
      </div>
    </header>
    <div class="scene" id="sceneBath">
      <canvas class="scene-bg" id="bathBg" aria-hidden="true"></canvas>
      <canvas class="actor ll-a" id="bathA" aria-hidden="true" hidden></canvas>
      <canvas class="actor ll-a" id="bathB" aria-hidden="true" hidden></canvas>
      <canvas class="actor ll-a" id="bathC" aria-hidden="true" hidden></canvas>
      <canvas class="actor" id="bathMe" style="--x:30;--y:58" aria-hidden="true"></canvas>
      <canvas class="ll-prop" id="bathProp" aria-hidden="true" hidden></canvas>
      <canvas class="ll-prop ll-towel" id="bathTowel" aria-hidden="true" hidden></canvas>
      <canvas class="scene-bg scene-fg" id="bathFg" aria-hidden="true"></canvas>
      <div class="ll-zzz" id="bathZzz" aria-hidden="true" hidden><i>Z</i><i>Z</i><i>Z</i></div>
      <div class="ll-fx" id="bathFx" aria-hidden="true"></div>
      <div class="ll-fade on" id="bathFade" aria-hidden="true"></div>
      <div class="ll-card" id="bathCard" hidden><span class="ll-card-big">THE NEXT DAY</span><span class="ll-card-small">&hellip;</span></div>
    </div>
    <div class="dialog" id="bathDialog" role="status" aria-live="polite">
      <span class="dialog-name"></span><p class="dialog-text"></p><span class="dialog-next" aria-hidden="true">&#9660;</span>
    </div>
    <div class="ll-bath-btns">
      <button class="ghost" id="bathSkip" type="button">SKIP SCENE &raquo;</button>
      <button class="start" id="bathBack" type="button" hidden>&#9654; BACK TO LLENROC</button>
    </div>`;

  const q = (s) => el.querySelector(s);
  const sceneEl = q('#sceneBath'), bg = q('#bathBg'), fgCv = q('#bathFg'), fade = q('#bathFade'), card = q('#bathCard'), fx = q('#bathFx'), zzz = q('#bathZzz');
  const me = q('#bathMe'), kids = [q('#bathA'), q('#bathB'), q('#bathC')], prop = q('#bathProp'), towel = q('#bathTowel');
  const skipBtn = q('#bathSkip'), backBtn = q('#bathBack');
  const dialog = Game.makeDialog(q('#bathDialog'));

  Game.defineScreen('bathroom', { el, music: 'bathroom', hud: true, bg: ['#0b1517', '#16272a', '#1d3338'], enter, leave });
  Game.fitScene(sceneEl, 192);

  // little props
  (function drawProps() {
    const K = Sprites.kit;
    const g = K.grid(14, 8);
    K.box(g, 0, 0, 14, 8, '#4a8fe0'); K.box(g, 0, 0, 14, 2, '#7fb3f0'); K.box(g, 0, 3, 14, 1, '#ffffff'); K.box(g, 0, 6, 14, 1, '#3a74c0');
    K.paint(towel, K.outlined(g, K.OUTLINE));
  })();
  const paintProp = (kind) => {
    const K = Sprites.kit;
    if (kind === 'coffee') {
      const g = K.grid(10, 10);
      K.box(g, 1, 3, 6, 6, '#f4f4f4'); K.box(g, 2, 4, 4, 2, '#3a2418'); K.box(g, 7, 4, 2, 3, '#f4f4f4'); K.put(g, 8, 5, null);
      K.put(g, 2, 1, '#cfd2ff'); K.put(g, 4, 0, '#cfd2ff'); K.put(g, 5, 2, '#cfd2ff');
      K.paint(prop, K.outlined(g, K.OUTLINE));
    } else if (kind === 'water') {
      const g = K.grid(8, 14);
      K.box(g, 2, 0, 4, 2, '#2a6fd8'); K.box(g, 1, 2, 6, 11, '#bfe6ff'); K.box(g, 1, 6, 6, 7, '#6fb8ff'); K.box(g, 1, 8, 6, 1, '#ffffff'); K.box(g, 1, 4, 6, 1, '#2a6fd8');
      K.paint(prop, K.outlined(g, K.OUTLINE));
    } else if (kind === 'ice') {
      const g = K.grid(12, 8);
      K.box(g, 0, 0, 12, 8, '#9fe0ff'); K.box(g, 0, 0, 12, 2, '#d4f4ff'); K.box(g, 2, 3, 3, 3, '#ffffff'); K.box(g, 7, 4, 3, 2, '#ffffff'); K.box(g, 0, 6, 12, 2, '#5ab4e0');
      K.paint(prop, K.outlined(g, K.OUTLINE));
    }
  };

  // ---------------------------------------------------------------
  // Little engine for the cutscene
  // ---------------------------------------------------------------
  let epoch = 0, skip = false, sleepers = [], scene = null, fxTimers = [];
  const place = (n, x, y) => { n.style.setProperty('--x', x); n.style.setProperty('--y', y); };
  const getXY = (n) => [parseFloat(n.style.getPropertyValue('--x')) || 0, parseFloat(n.style.getPropertyValue('--y')) || 0];
  const sfx = (name, arg) => { if (!skip) Music.sfx(name, arg); };

  function sleeper(my) {
    return (ms) => new Promise((resolve, reject) => {
      if (my !== epoch) return reject(ABORT);
      if (skip || ms <= 0) return resolve();
      const done = () => { sleepers = sleepers.filter((s) => s !== done); if (my !== epoch) reject(ABORT); else resolve(); };
      sleepers.push(done);
      const tm = setTimeout(done, RM() ? ms * 0.6 : ms);
      done.cancel = () => clearTimeout(tm);
    });
  }
  const flushSleepers = () => { const s = sleepers.slice(); sleepers = []; s.forEach((d) => { if (d.cancel) d.cancel(); d(); }); };

  function walker(my) {
    return (node, x, y, ms, o) => new Promise((resolve, reject) => {
      o = o || {};
      if (my !== epoch) return reject(ABORT);
      const [x0, y0] = getXY(node);
      if (skip || RM() || ms <= 0) { place(node, x, y); return resolve(); }
      const t0 = performance.now(); let lastStep = -1;
      (function f(now) {
        if (my !== epoch) return reject(ABORT);
        if (skip) { place(node, x, y); return resolve(); }
        const p = Math.min(1, (now - t0) / ms), st = Math.floor(p * (ms / 90));
        if (st !== lastStep) {
          lastStep = st;
          const sx = Math.round(x0 + (x - x0) * p + (o.wobble ? Math.sin(p * 16) * 1.6 : 0));
          const sy = Math.round(y0 + (y - y0) * p - Math.sin(Math.PI * p) * (o.arc || 0));
          place(node, sx, sy);
        }
        if (p < 1) requestAnimationFrame(f); else { place(node, x, y); resolve(); }
      })(t0);
    });
  }

  function burst(x, y, n, cls) {
    if (skip || RM()) return;
    const u = sceneEl.clientWidth / 192;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'll-bit ' + cls;
      d.style.left = (x * u) + 'px'; d.style.top = (y * u) + 'px';
      d.style.setProperty('--dx', ((Math.random() - 0.5) * 34 * u).toFixed(1) + 'px');
      d.style.setProperty('--dy', (-(8 + Math.random() * 22) * u).toFixed(1) + 'px');
      d.style.setProperty('--dd', (Math.random() * 0.12).toFixed(2) + 's');
      fx.appendChild(d);
      fxTimers.push(setTimeout(() => d.remove(), 1000));
    }
  }
  function shakeScene(ms) {
    if (skip || RM()) return;
    sceneEl.classList.add('shake'); fxTimers.push(setTimeout(() => sceneEl.classList.remove('shake'), ms));
  }
  function whiteFlash() {
    if (skip || RM()) return;
    fade.classList.add('white', 'on'); fxTimers.push(setTimeout(() => { fade.classList.remove('on'); fxTimers.push(setTimeout(() => fade.classList.remove('white'), 400)); }, 90));
  }

  const nameOf = (id) => String(Game.nameOf(id)).toUpperCase();
  const paintKid = (i, id, mood) => { Game.paintChar(kids[i], id, false, mood, 0); };

  // ---------------------------------------------------------------
  // The cutscene
  // ---------------------------------------------------------------
  async function run(my) {
    const sleep = sleeper(my), walk = walker(my);
    const alive = () => { if (my !== epoch) throw ABORT; };
    const line = async (name, text, hold) => {
      alive(); if (skip) return;
      dialog.say(name, text, { wait: false });
      await sleep(Math.round((hold != null ? hold : Math.max(1300, 800 + text.length * 40)) * 0.8));
    };
    const meName = String(State.char ? State.char.name : 'YOU').toUpperCase();
    const ids = ['frankie', 'rosh', 'matt', 'ludwig'].filter((id) => !State.char || id !== State.char.id).slice(0, 3);
    while (ids.length < 3) ids.push('chad');
    const [nA, nB, nC] = ids.map(nameOf);
    const knock = async (n) => { for (let i = 0; i < n; i++) { sfx('knock'); B.knockUntil = performance.now() + 220; await sleep(300); } };
    const drain = (n) => { Game.addDrunk(-Math.min(State.drunk, n)); };
    const stepper = () => { const iv = setInterval(() => sfx('step'), 330); return () => clearInterval(iv); };

    try {
      // 1. black -> the room
      await sleep(500);
      fade.classList.remove('on'); await sleep(600);
      await line('', "YOU CAN'T FEEL YOUR FACE. YOU STUMBLE INTO THE NEAREST BATHROOM...", 2400);
      B.locked = true; sfx('door');
      await line('', 'CLICK. YOU LOCK THE DOOR BEHIND YOU.', 1700);
      let stop = stepper();
      await walk(me, 78, 56, 1700, { wobble: true }); stop();
      me.classList.add('ll-hug'); sfx('sour');
      await line('', 'YOU HUG THE TOILET LIKE AN OLD FRIEND.', 1800);
      // 2. out cold
      me.classList.remove('ll-hug'); me.classList.add('ll-down');
      place(me, 66, 67); Game.paintPlayer(me, { mood: 'ko' }); sfx('thud'); shakeScene(300);
      zzz.hidden = false;
      await line('', '...AND PASS OUT ON THE BATHROOM FLOOR. 100% DRUNK. ZZZ...', 2700);

      // 3. the knocking
      paintKid(0, ids[0], 'frown'); paintKid(1, ids[1], 'frown'); paintKid(2, ids[2], 'frown');
      await knock(1); await line(nA, `HEY ${meName}? YOU IN THERE?`, 1500);
      await knock(2); await line(nB, `OPEN UP, ${meName}!`, 1400);
      await knock(3); await line(nC, `${meName}!! OPEN UP!!`, 1400);
      await knock(2); await line(nA, "NO ANSWER... THE DOOR IS LOCKED!", 1700);
      await line(nB, '...IS THAT SNORING?', 1500);
      await line(nC, "THAT'S IT. WE'RE GOING THROUGH THE WINDOW.", 2000);
      await line(nA, "IT'S THE SECOND FLOOR.", 1400);
      await line(nC, 'WE HAVE A ROCK AND NO FEAR.', 1700);

      // 4. the window
      for (let i = 1; i <= 3; i++) { B.sil = i; sfx('step'); await sleep(450); }
      await line('', 'THREE SHADOWS APPEAR AT THE WINDOW...', 1600);
      B.rock = { x: 190, y: 2 };
      for (let i = 0; i <= 8; i++) { B.rock = { x: Math.round(190 - i * 5), y: Math.round(2 + i * 3) }; await sleep(45); }
      B.rock = null; B.win = 'broken'; B.sil = 0; B.floorShards = true;
      sfx('glass'); shakeScene(650); whiteFlash(); burst(150, 28, 16, 'shard');
      await line('', 'CRRRASH!!', 1500);

      // 5. they climb in, one by one
      const spots = [[108, 62], [128, 68], [150, 62]];
      for (let i = 0; i < 3; i++) {
        place(kids[i], 140, 14); kids[i].hidden = false;
        await walk(kids[i], spots[i][0], spots[i][1], 650, { arc: 16 });
        sfx('thud'); shakeScene(160);
        await line([nA, nB, nC][i], ['OOF! WE\'RE IN!', 'OW. GLASS. OW. WE\'RE IN!', 'NAILED IT. OW.'][i], 1200);
      }
      paintKid(0, ids[0], 'frown');
      await line(nA, `${meName}! WAKE UP!`, 1500);
      await line(nB, "STILL BREATHING. OKAY. WE'RE FIXING THIS.", 2000);

      // 6. sober up (the %-drunk meter drains)
      let nodeStop = stepper();
      await walk(kids[2], 52, 60, 800);
      nodeStop();
      await line(nC, 'COLD WATER! GO GO GO!', 1400);
      sfx('splash'); burst(72, 80, 18, 'drop'); B.puddle = 0.4; drain(25);
      await line('', 'SPLASH!! ...NOTHING. STILL SNORING.', 1700);
      paintProp('coffee'); prop.hidden = false; place(prop, 134, 70);
      await line(nB, 'BLACK COFFEE. NO SUGAR. THIS IS A CRISIS.', 2000);
      await walk(prop, 84, 72, 800, { arc: 10 });
      sfx('sip'); burst(84, 72, 8, 'drop'); drain(25); prop.hidden = true;
      await line('', 'HOT COFFEE ON THE CHIN. A FAINT GROAN.', 1700);
      towel.hidden = false; place(towel, 106, 62);
      await line(nA, 'WET TOWEL ON THE FOREHEAD!', 1600);
      await walk(towel, 80, 78, 700, { arc: 12 });
      sfx('splash'); drain(25); B.puddle = 0.75;
      for (const i of [0, 1, 2]) paintKid(i, ids[i], undefined);
      paintProp('water'); prop.hidden = false; place(prop, 150, 68);
      await line(nC, 'NOW... DRINK THIS!', 1400);
      await walk(prop, 84, 70, 700, { arc: 12 });
      for (let i = 0; i < 3; i++) { sfx('gulp'); drain(i === 2 ? 100 : 6); await sleep(450); }
      prop.hidden = true; B.puddle = 1; Game.paintPlayer(me, { mood: 'drunk' });
      for (const i of [0, 1, 2]) paintKid(i, ids[i], 'cheer');
      sfx('win');
      await line('', 'GLUG GLUG GLUG. THE METER DROPS. 0% DRUNK. (STILL VERY ASLEEP.)', 2800);

      // 7. THE NEXT DAY
      skip = false; skipBtn.hidden = true;
      fade.classList.add('on'); await sleep(800);
      dialog.cancel(); q('.dialog-name', el).textContent = ''; q('.dialog-text').textContent = '';
      kids.forEach((k) => { k.hidden = true; }); prop.hidden = true; towel.hidden = true; zzz.hidden = true;
      me.classList.remove('ll-down', 'll-hug');
      B.morning = true; B.sun = true; B.puddle = 0.6; B.sil = 0; B.locked = false;
      place(me, 136, 32); me.classList.add('ll-slump'); Game.paintPlayer(me, { mood: 'hungover' });
      q('#bathTitle').textContent = 'THE MORNING AFTER'; q('#bathSub').textContent = 'LLENROC · SECOND FLOOR · WINDOW: SHATTERED';
      card.hidden = false; Music.play('morning'); Music.sfx('wake');
      await sleep(2800);
      card.hidden = true;
      paintProp('ice'); prop.hidden = false; prop.classList.add('ll-ice'); place(prop, 138, 29);
      fade.classList.remove('on'); await sleep(900);
      Music.sfx('hurt');
      await line(meName, '...UNNNGH. MY HEAD.', 2100);
      await line(meName, 'WHY IS THE WINDOW BROKEN?! ...WHY AM I IN THE BATHTUB?', 3200);
      await line('', 'A NOTE ON THE MIRROR: "DRINK WATER. ALSO, YOU OWE US A WINDOW."', 3400);
      await line('', "0% DRUNK. 100% HUNGOVER. LLENROC IS NOT SORRY.", 2800);
      State.hungover = true;
      backBtn.hidden = false; backBtn.focus({ preventScroll: true });
    } catch (e) {
      if (e !== ABORT) throw e;
    }
  }

  skipBtn.addEventListener('click', () => { Music.sfx('select'); skip = true; skipBtn.hidden = true; flushSleepers(); });
  backBtn.addEventListener('click', () => { Music.sfx('confirm'); Game.go('llenroc'); });

  function enter() {
    epoch++; skip = false; resetB(); sleepers = [];
    const my = epoch;
    q('#bathTitle').textContent = 'THE BATHROOM'; q('#bathSub').textContent = 'LLENROC · SECOND FLOOR · DOOR LOCKED';
    kids.forEach((k) => { k.hidden = true; k.className = 'actor ll-a'; }); prop.hidden = true; prop.className = 'll-prop'; towel.hidden = true; zzz.hidden = true; card.hidden = true;
    fx.innerHTML = ''; sceneEl.classList.remove('shake');
    me.className = 'actor'; place(me, 30, 58);
    fade.className = 'll-fade on';
    skipBtn.hidden = false; backBtn.hidden = true;
    dialog.say('', '', { wait: false });
    Game.paintPlayer(me, { mood: 'drunk' });
    if (scene) scene.stop();
    scene = Art.runScene(bg, fgCv, 'bathroom');
    run(my);
  }
  function leave() {
    epoch++; flushSleepers();
    if (scene) { scene.stop(); scene = null; }
    dialog.cancel();
    fxTimers.forEach(clearTimeout); fxTimers = [];
    fx.innerHTML = ''; sceneEl.classList.remove('shake');
  }

  // test hook
  window.Bathroom = { _skip: () => skipBtn.click(), _state: () => ({ B, skip, epoch }) };
})();
