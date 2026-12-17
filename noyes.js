/* Bull Market v1.1 — Noyes (Cornell's rec centre)
 *
 *   LIFT WEIGHTS      8 reps. A marker sweeps a power bar: tap it inside the green. Plates get heavier
 *                     every two reps (the zone shrinks). Each rep -1 LB, a perfect set -2 more.
 *   PLAY BASKETBALL   you vs THE GUYS, 6 rounds. Lock your aim sideways, then lock your power. Each guy
 *                     shoots back at ~38%. Reward: -(3 + your makes) LBS.
 *
 * This file also exports window.SportsKit (tiny font, overlay builder, helpers) which libe.js reuses.
 * All CSS lives in sports.css (prefix sp-).
 */
(function () {
  'use strict';
  const Game = window.Game, Art = window.Art, Sprites = window.Sprites, Music = window.Music;
  if (!Game || !Art || !Sprites) return;
  const S = Game.state;
  const rr = Math.round;
  const H = Art.h;

  // ===================================================================
  //  SportsKit — shared by noyes.js and libe.js
  // ===================================================================
  const FONT_SRC = {
    A: '.X.|X.X|XXX|X.X|X.X', B: 'XX.|X.X|XX.|X.X|XX.', C: '.XX|X..|X..|X..|.XX', D: 'XX.|X.X|X.X|X.X|XX.',
    E: 'XXX|X..|XX.|X..|XXX', F: 'XXX|X..|XX.|X..|X..', G: '.XX|X..|X.X|X.X|.XX', H: 'X.X|X.X|XXX|X.X|X.X',
    I: 'XXX|.X.|.X.|.X.|XXX', J: '..X|..X|..X|X.X|.X.', K: 'X.X|X.X|XX.|X.X|X.X', L: 'X..|X..|X..|X..|XXX',
    M: 'X.X|XXX|XXX|X.X|X.X', N: 'XX.|X.X|X.X|X.X|X.X', O: 'XXX|X.X|X.X|X.X|XXX', P: 'XX.|X.X|XX.|X..|X..',
    Q: 'XXX|X.X|X.X|XXX|..X', R: 'XX.|X.X|XX.|X.X|X.X', S: '.XX|X..|.X.|..X|XX.', T: 'XXX|.X.|.X.|.X.|.X.',
    U: 'X.X|X.X|X.X|X.X|XXX', V: 'X.X|X.X|X.X|X.X|.X.', W: 'X.X|X.X|XXX|XXX|X.X', X: 'X.X|X.X|.X.|X.X|X.X',
    Y: 'X.X|X.X|.X.|.X.|.X.', Z: 'XXX|..X|.X.|X..|XXX',
    0: 'XXX|X.X|X.X|X.X|XXX', 1: '.X.|XX.|.X.|.X.|XXX', 2: 'XX.|..X|.X.|X..|XXX', 3: 'XX.|..X|.X.|..X|XX.',
    4: 'X.X|X.X|XXX|..X|..X', 5: 'XXX|X..|XX.|..X|XX.', 6: '.XX|X..|XXX|X.X|XXX', 7: 'XXX|..X|.X.|.X.|.X.',
    8: 'XXX|X.X|XXX|X.X|XXX', 9: 'XXX|X.X|XXX|..X|XX.',
    ':': '...|.X.|...|.X.|...', '.': '...|...|...|...|.X.', '!': '.X.|.X.|.X.|...|.X.', '-': '...|...|XXX|...|...',
    '+': '...|.X.|XXX|.X.|...', '%': 'X.X|..X|.X.|X..|X.X', '/': '..X|..X|.X.|X..|X..', '?': 'XX.|..X|.X.|...|.X.',
    ',': '...|...|...|.X.|X..', "'": '.X.|.X.|...|...|...', ' ': '...|...|...|...|...',
  };
  const FONT = {};
  Object.keys(FONT_SRC).forEach((k) => { FONT[k] = FONT_SRC[k].split('|'); });

  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(rr(x), rr(y), rr(w), rr(h)); };
  const P = (g, x, y, c) => R(g, x, y, 1, 1, c);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const tri = (t, period) => { const u = (t / period) % 2; return u < 1 ? u : 2 - u; };
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sfx = (n, a) => { try { Music.sfx(n, a); } catch (e) { /* silent */ } };

  function glyphs(g, s, x, y, col, k) {
    k = k || 1; g.fillStyle = col; let cx = 0;
    x = rr(x); y = rr(y);
    for (const ch of s) {
      const gl = FONT[ch] || FONT[' '];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (gl[j][i] === 'X') g.fillRect(x + (cx + i) * k, y + j * k, k, k);
      cx += 4;
    }
  }
  const txtW = (s, k) => (String(s).length * 4 - 1) * (k || 1);
  function txt(g, s, x, y, col, sh, k) {
    s = String(s).toUpperCase();
    if (sh) glyphs(g, s, x + (k || 1), y + (k || 1), sh, k);
    glyphs(g, s, x, y, col, k);
  }
  const txtC = (g, s, cx, y, col, sh, k) => txt(g, s, cx - Math.floor(txtW(s, k) / 2), y, col, sh, k);
  function line(g, x0, y0, x1, y1, col, w) {
    x0 = rr(x0); y0 = rr(y0); x1 = rr(x1); y1 = rr(y1); w = w || 1;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let n = 0; n < 400; n++) {
      R(g, x0, y0, w, w, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function disc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.5) g.fillRect(rr(cx) + x, rr(cy) + y, 1, 1);
  }
  function ball(g, x, y, size) {
    x = rr(x); y = rr(y);
    if (size >= 5) { R(g, x - 1, y - 2, 3, 5, '#ff8a1f'); R(g, x - 2, y - 1, 5, 3, '#ff8a1f'); R(g, x, y - 2, 1, 5, '#7a3300'); R(g, x - 2, y, 5, 1, '#7a3300'); P(g, x - 1, y - 1, '#ffb768'); }
    else if (size === 4) { R(g, x - 1, y - 2, 3, 4, '#ff8a1f'); R(g, x - 2, y - 1, 5, 2, '#ff8a1f'); R(g, x, y - 2, 1, 4, '#7a3300'); }
    else { R(g, x - 1, y - 1, 3, 3, '#ff8a1f'); P(g, x, y, '#7a3300'); }
  }

  // the player as a 1:1 pixel canvas (fat-aware), cached; not registered for auto-repaint
  let ptmp = null, pkey = '';
  function playerCanvas(blink) {
    if (!S.char) return null;
    const fat = Game.fatLevel();
    const mood = (S.drunk >= 30 && !Game.isRobert()) ? 'drunk' : undefined;
    const key = [S.char.id, fat, mood, !!blink].join('|');
    if (!ptmp) ptmp = document.createElement('canvas');
    if (key !== pkey) { Sprites.drawCharacter(ptmp, S.char.id, !!blink, mood, fat); pkey = key; }
    return ptmp;
  }
  const miniCache = {};
  function miniCanvas(id, fat) {
    const key = id + '|' + (fat || 0);
    if (miniCache[key]) return miniCache[key];
    const c = document.createElement('canvas');
    try { Sprites.drawMini(c, Sprites.has(id) ? id : 'chad', fat || 0); } catch (e) { c.width = 12; c.height = 16; }
    miniCache[key] = c; return c;
  }
  const nameOf = (id) => { let n = ''; try { n = Game.nameOf(id) || ''; } catch (e) { n = ''; } return String(n || id).toUpperCase(); };

  // the rest of the crew (everyone who isn't you; Robert only while he's unlocked and alive)
  const crewOthers = () => Game.others().filter((id) => Sprites.has(id));
  const tag3 = (id) => nameOf(id).slice(0, 3);
  const accentOf = (id) => { const r = (window.ROSTER || []).find((c) => c.id === id); return (r && r.accent) || '#ffd23f'; };
  // a small canvas prop for room scenes (sized/positioned in art pixels by sports.css .sp-prop)
  function propCanvas(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'sp-prop'; c.setAttribute('aria-hidden', 'true');
    c.style.setProperty('--w', w); c.style.setProperty('--h', h); fn(c.getContext('2d')); return c;
  }

  // a full-screen mini-game overlay: message line, 192x108 canvas, control row, hint, end panel
  function buildOverlay(id, cfg) {
    const ov = Game.overlay(id);
    ov.panel.classList.add('sp-panel');
    ov.panel.innerHTML =
      '<p class="ov-msg sp-msg">&nbsp;</p>' +
      '<canvas class="ov-canvas sp-canvas" width="192" height="108" role="img"></canvas>' +
      '<div class="ov-ctl sp-ctl">' +
        (cfg.pad ? '<button class="sp-pad sp-pad-l" type="button" aria-label="STEER LEFT">&#9664;</button>' : '') +
        '<button class="start sp-main" type="button"></button>' +
        (cfg.pad ? '<button class="sp-pad sp-pad-r" type="button" aria-label="STEER RIGHT">&#9654;</button>' : '') +
        '<button class="ghost sp-quit" type="button">LEAVE</button>' +
      '</div>' +
      '<p class="hint sp-hint"><span class="hint-touch"></span><span class="hint-keys"></span></p>' +
      '<div class="ov-end sp-end" hidden><h2 class="verdict-title sp-end-t"></h2><p class="verdict-sub sp-end-s"></p><p class="sp-end-l"></p>' +
        '<div class="verdict-btns"><button class="start sp-again" type="button">&#9654; PLAY AGAIN</button><button class="ghost sp-back" type="button"></button></div></div>';
    const q = (s) => ov.panel.querySelector(s);
    const canvas = q('.sp-canvas'), g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    canvas.setAttribute('aria-label', cfg.label || id);
    q('.hint-touch').textContent = cfg.hintTouch || ''; q('.hint-keys').textContent = cfg.hintKeys || '';
    const ui = {
      ov, canvas, g, msgEl: q('.sp-msg'), mainBtn: q('.sp-main'), quitBtn: q('.sp-quit'), endEl: q('.sp-end'),
      padL: q('.sp-pad-l'), padR: q('.sp-pad-r'), againBtn: q('.sp-again'), backBtn: q('.sp-back'),
      msg(t) { ui.msgEl.textContent = t || ' '; },
      main(label, disabled) {
        ui.mainBtn.textContent = label; ui.mainBtn.disabled = !!disabled;
        if (!disabled && !ov.el.hidden && ui.endEl.hidden && !cfg.pad) { try { ui.mainBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      },
      showEnd(o) {
        q('.sp-end-t').textContent = o.title; q('.sp-end-s').textContent = o.sub || ''; q('.sp-end-l').textContent = o.lines || '';
        ui.endEl.hidden = false;
        try { ui.againBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      },
      hideEnd() { ui.endEl.hidden = true; },
      open() { ov.open(); ui.hideEnd(); },
      close() { ov.close(); },
      isOpen() { return !ov.el.hidden; },
    };
    ui.backBtn.textContent = cfg.backLabel || 'BACK';
    ui.mainBtn.addEventListener('click', () => { if (cfg.onMain) cfg.onMain(); });
    ui.quitBtn.addEventListener('click', () => { if (cfg.onQuit) cfg.onQuit(); });
    ui.againBtn.addEventListener('click', () => { if (cfg.onAgain) cfg.onAgain(); });
    ui.backBtn.addEventListener('click', () => { if (cfg.onBack) cfg.onBack(); });
    if (cfg.onTap) canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); cfg.onTap(e); });
    document.addEventListener('keydown', (e) => {
      if (ov.el.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { e.preventDefault(); if (cfg.onQuit) cfg.onQuit(); return; }
      if (e.key !== ' ' && e.key !== 'Enter') return;
      const a = document.activeElement;
      if (a && a.tagName === 'BUTTON') return;          // a focused button turns Space/Enter into a click by itself
      e.preventDefault();
      if (e.repeat) return;
      if (!ui.endEl.hidden) { if (cfg.onAgain) cfg.onAgain(); } else if (cfg.onMain) cfg.onMain();
    });
    return ui;
  }

  window.SportsKit = { R, P, clamp, lerp, tri, ease, pick, rnd, sfx, txt, txtC, txtW, line, disc, ball, playerCanvas, miniCanvas, nameOf, buildOverlay, FONT, crewOthers, tag3, accentOf, propCanvas };

  // ===================================================================
  //  The room: NOYES CENTER (gym on the left, court behind glass on the right)
  // ===================================================================
  function noyesStatic(c) {
    // gym wall
    R(c, 0, 0, 96, 64, '#353b63');
    for (let y = 8; y < 62; y += 9) R(c, 0, y, 96, 1, '#2c3156');
    for (let x = 12; x < 96; x += 24) R(c, x, 5, 1, 57, '#2f3559');
    R(c, 0, 0, 96, 5, '#1d2040');
    [14, 62].forEach((x) => { R(c, x, 1, 18, 3, '#fff6c8'); R(c, x + 1, 4, 16, 1, '#8f8654'); });
    R(c, 0, 60, 96, 3, '#1e2140'); R(c, 0, 60, 96, 1, '#454c7c');
    // rubber floor
    R(c, 0, 63, 96, 45, '#25252e');
    for (let i = 0; i < 300; i++) { const x = (H.hash(i * 2) * 96) | 0, y = 63 + ((H.hash(i * 2 + 1) * 45) | 0); P(c, x, y, H.hash(i * 3) > 0.5 ? '#30303c' : '#1c1c24'); }
    for (let x = 0; x < 96; x += 24) R(c, x, 63, 1, 45, '#2e2e3a');
    R(c, 0, 63, 96, 1, '#34343f');
    // mirror
    R(c, 3, 25, 44, 34, '#7e86ad'); R(c, 4, 26, 42, 32, '#8fb6d8');
    for (let y = 26; y < 58; y += 4) R(c, 4, y, 42, 2, '#9cc4e2');
    for (let k = 0; k < 4; k++) for (let y = 26; y < 58; y++) { const x = 8 + k * 11 + (y - 26) * 0.5; if (x < 46) P(c, rr(x), y, '#d6edf8'); }
    R(c, 4, 56, 42, 2, '#6f9bbf');
    // wall tv (screen is animated)
    R(c, 5, 6, 28, 16, '#0e0f1a'); R(c, 6, 7, 26, 14, '#2a2d4d'); R(c, 17, 22, 4, 2, '#3a3f66');
    // poster
    R(c, 50, 7, 34, 20, '#f2ecd8'); R(c, 51, 8, 32, 18, '#d7263d');
    txtC(c, 'NO PAIN', 67, 11, '#ffffff', '#6a0f1d'); txtC(c, 'NO GAIN', 67, 18, '#ffd23f', '#6a0f1d');
    // wall fan grille (blades are animated)
    R(c, 78, 28, 16, 0, '#000');
    // dumbbell racks
    [[52, 36], [52, 48]].forEach(([x, y], row) => {
      R(c, x - 2, y + 2, 44, 2, '#5a5f80'); R(c, x - 2, y + 4, 44, 1, '#2b2e48');
      for (let i = 0; i < 7; i++) {
        const h = 2 + ((i / 2) | 0) + row, dx = x + i * 6, top = y + 2 - h;
        R(c, dx, top, 2, h, '#2a2a33'); R(c, dx + 3, top, 2, h, '#2a2a33'); R(c, dx + 2, top + ((h / 2) | 0), 1, 1, '#aab0c8');
        P(c, dx, top, '#7a7f99'); P(c, dx + 3, top, '#7a7f99');
      }
    });
    R(c, 49, 30, 2, 28, '#454a6a'); R(c, 93, 30, 2, 28, '#454a6a');
    // bench + barbell on a rack
    R(c, 9, 68, 2, 16, '#9aa1bf'); R(c, 29, 68, 2, 16, '#9aa1bf'); R(c, 8, 67, 4, 2, '#6c7391'); R(c, 28, 67, 4, 2, '#6c7391');
    R(c, 6, 84, 30, 4, '#1b1b22'); R(c, 6, 84, 30, 1, '#c1272d'); R(c, 8, 88, 2, 8, '#6c7391'); R(c, 32, 88, 2, 8, '#6c7391');
    R(c, 2, 69, 38, 1, '#d3d8e6');
    [[2, '#d7263d'], [4, '#2e6bd8'], [37, '#d7263d'], [35, '#2e6bd8']].forEach(([x, col]) => { R(c, x, 63, 2, 14, col); R(c, x, 63, 2, 1, '#ffffff'); });
    // kettlebells and a medicine ball on the floor
    [54, 62, 70].forEach((x, i) => { R(c, x + 1, 97, 5, 1, '#3a3a46'); R(c, x, 98, 7, 4, '#15151c'); R(c, x + 1, 102, 5, 1, '#15151c'); P(c, x + 1, 98, '#5a5a6a'); R(c, x + 1, 95 - (i % 2), 5, 1, '#15151c'); });
    disc(c, 80, 100, 3, '#b8501f'); R(c, 77, 100, 7, 1, '#7a2f10');
    // glass wall to the court
    R(c, 96, 0, 4, 108, '#6f78a0'); R(c, 96, 0, 1, 108, '#9aa3c9'); R(c, 99, 0, 1, 108, '#454c7c');
    // court seen through the glass
    R(c, 100, 4, 90, 36, '#46538a');
    for (let r = 0; r < 3; r++) { R(c, 100, 8 + r * 9, 90, 7, r % 2 ? '#2d3f7a' : '#3a4d90'); R(c, 100, 15 + r * 9, 90, 2, '#202c5c'); }
    for (let i = 0; i < 110; i++) { const x = 101 + ((H.hash(i + 40) * 88) | 0), y = 8 + ((H.hash(i + 90) * 28) | 0); P(c, x, y, pick(['#ffd23f', '#ff6fd8', '#7ae0ff', '#ffffff', '#d7263d', '#7be37b'])); }
    R(c, 138, 8, 38, 9, '#d7263d'); R(c, 138, 8, 38, 1, '#ffffff'); R(c, 138, 16, 38, 1, '#ffffff'); txtC(c, 'BIG RED', 157, 10, '#ffffff');
    R(c, 106, 7, 28, 10, '#0e0f1a'); R(c, 107, 8, 26, 8, '#1a0c10');
    for (let y = 40; y < 104; y += 4) {
      R(c, 100, y, 90, 4, ((y - 40) / 4) % 2 ? '#d9984f' : '#e0a35c'); R(c, 100, y + 3, 90, 1, '#b97a3a');
      for (let x = 100 + (((y / 4) * 13) % 23); x < 190; x += 23) R(c, x, y, 1, 3, '#b97a3a');
    }
    R(c, 100, 38, 90, 2, '#2d54a8'); R(c, 100, 36, 90, 2, '#c9ced8');
    // court lines
    const LN = '#f6ecd2';
    for (let a = 90; a <= 270; a += 2) { const r = a * Math.PI / 180; P(c, rr(190 + 62 * Math.cos(r)), rr(68 + 32 * Math.sin(r)), LN); }
    R(c, 150, 52, 40, 1, LN); R(c, 150, 84, 40, 1, LN); R(c, 150, 52, 1, 33, LN);
    for (let a = -90; a <= 90; a += 6) { const r = a * Math.PI / 180; P(c, rr(150 + 10 * Math.cos(r)), rr(68 + 16 * Math.sin(r)), LN); }
    R(c, 100, 103, 90, 1, LN);
    // hoop (side view) on the right
    R(c, 185, 28, 3, 24, '#f0f4ff'); R(c, 185, 28, 1, 24, '#aab2d0'); R(c, 185, 36, 3, 8, '#d7263d');
    R(c, 176, 44, 9, 1, '#ff5a1f'); R(c, 176, 45, 1, 1, '#ff5a1f');
    for (let k = 0; k < 7; k++) { P(c, 177 + k, 46 + ((k % 2) ? 1 : 0), '#e8e8f0'); P(c, 178 + k * 0.7, 48 + k * 0.4, '#d6d6e4'); }
    R(c, 188, 52, 2, 52, '#5a5f80');
    // steel frame, mullions, sill
    R(c, 100, 0, 92, 4, '#6f78a0'); R(c, 100, 0, 92, 1, '#9aa3c9'); R(c, 190, 0, 2, 108, '#6f78a0');
    R(c, 130, 4, 2, 100, '#6f78a0'); R(c, 160, 4, 2, 100, '#6f78a0'); R(c, 130, 4, 1, 100, '#9aa3c9'); R(c, 160, 4, 1, 100, '#9aa3c9');
    R(c, 96, 104, 96, 4, '#454c7c'); R(c, 96, 104, 96, 1, '#6f78a0');
    for (let x = 100; x < 190; x += 6) R(c, x, 106, 3, 1, '#c9a227');
    // little signs
    txtC(c, 'NOYES', 20, 2, '#ffd23f');
  }

  function noyesDyn(c, t) {
    // TV: a ticking sports ticker
    R(c, 7, 8, 24, 12, '#1a2a6a');
    R(c, 7, 8, 24, 3, '#2e6bd8');
    const msg = 'GAME DAY  BIG RED  HOOPS TONIGHT  ';
    const w = txtW(msg), off = rr((t * 9) % w);
    c.save(); c.beginPath(); c.rect(7, 12, 24, 6); c.clip();
    txt(c, msg + msg, 7 - off, 13, '#ffd23f');
    c.restore();
    R(c, 7, 19, 24, 1, '#0e0f1a');
    if (((t * 2) | 0) % 2) P(c, 29, 9, '#d7263d');
    // wall fan
    R(c, 78, 24, 16, 16, '#4a5075'); R(c, 79, 25, 14, 14, '#14162b');
    const cx = 86, cy = 32, a = t * 9;
    for (let k = 0; k < 3; k++) {
      const an = a + k * 2.094;
      line(c, cx, cy, cx + Math.cos(an) * 6, cy + Math.sin(an) * 6, '#9aa3c9', 1);
    }
    P(c, cx, cy, '#ffd23f');
    // scoreboard colon
    const on = ((t * 2) | 0) % 2;
    txt(c, '21', 109, 10, '#ff3b3b'); if (on) { P(c, 118, 11, '#ff3b3b'); P(c, 118, 13, '#ff3b3b'); } txt(c, '47', 121, 10, '#ff3b3b');
  }

  function noyesFgStatic(c) {
    for (const [x0, w] of [[108, 3], [140, 2], [170, 3]]) for (let y = 6; y < 103; y++) {
      const x = x0 + ((y - 6) * 0.55);
      if (x < 190) { c.fillStyle = 'rgba(255,255,255,0.09)'; c.fillRect(rr(x), y, w, 1); }
    }
  }
  function noyesFgDyn(c, t) {
    const bx = 134 + Math.sin(t * 2.2) * 6, by = 96 - Math.abs(Math.sin(t * 5)) * 16;
    ball(c, bx, by, 4);
    R(c, bx - 2, 99, 5, 1, 'rgba(0,0,0,0.3)');
  }
  Art.registerScene('noyes', { bgStatic: noyesStatic, bgDyn: noyesDyn, fgStatic: noyesFgStatic, fgDyn: noyesFgDyn });

  // little action icons (14x14)
  function iconDumbbell(cv) {
    cv.width = 14; cv.height = 14; const g = cv.getContext('2d');
    R(g, 1, 4, 2, 6, '#d7263d'); R(g, 3, 3, 2, 8, '#d7263d'); R(g, 5, 6, 4, 2, '#c9ced8'); R(g, 9, 3, 2, 8, '#d7263d'); R(g, 11, 4, 2, 6, '#d7263d');
    R(g, 1, 4, 1, 6, '#ff8a9a'); R(g, 3, 3, 1, 8, '#ff8a9a'); R(g, 9, 3, 1, 8, '#ff8a9a'); R(g, 11, 4, 1, 6, '#ff8a9a');
  }
  function iconBall(cv) {
    cv.width = 14; cv.height = 14; const g = cv.getContext('2d');
    disc(g, 7, 7, 6, '#ff8a1f'); R(g, 7, 1, 1, 12, '#7a3300'); R(g, 1, 7, 12, 1, '#7a3300');
    for (let y = 2; y < 12; y++) { P(g, 3 + ((y < 7) ? (7 - y) * 0 : 0), y, 'rgba(0,0,0,0)'); }
    P(g, 4, 3, '#7a3300'); P(g, 3, 4, '#7a3300'); P(g, 3, 9, '#7a3300'); P(g, 4, 10, '#7a3300'); P(g, 10, 3, '#7a3300'); P(g, 11, 4, '#7a3300'); P(g, 11, 9, '#7a3300'); P(g, 10, 10, '#7a3300');
  }
  function iconWater(cv) {
    cv.width = 14; cv.height = 14; const g = cv.getContext('2d');
    R(g, 5, 1, 4, 2, '#c9ced8'); R(g, 4, 3, 6, 10, '#bfe9ff'); R(g, 4, 7, 6, 6, '#4fb8ff'); R(g, 4, 3, 1, 10, '#ffffff'); R(g, 4, 12, 6, 1, '#2e6bd8');
  }

  // ===================================================================
  //  The location
  // ===================================================================
  const loc = Game.location({
    id: 'noyes', title: 'NOYES CENTER', sub: 'CORNELL UNIVERSITY · ITHACA, NY',
    music: 'noyes', back: 'ithaca', bg: ['#14162e', '#1d2042', '#0b0d1e'], scene: 'noyes',
  });

  let hopTimer = null;
  const say = (name, text, o) => loc.dialog.say(name, text, o || { wait: false });

  const HELLO = [
    "YO. NOYES CENTER. WE DON'T DO 'LEG DAY' HERE, WE DO 'LEG LIFE'. WHAT'S THE PLAN?",
    'BRO. EVERY REP IS A VOTE FOR THE PERSON YOU WANT TO BE. THE WHOLE CREW IS HERE, SO NO EXCUSES.',
    "THE CREW'S ALREADY WARMED UP. HALF OF THEM ARE LIFTING, HALF ARE HOOPING. PICK A SIDE!",
    "WELCOME TO THE GYM. THE BAR IS HEAVY, THE COURT IS WAITING AND I'VE GOT PROTEIN POWDER.",
  ];
  const HELLO_FAT = [
    "BRO, YOU'VE BEEN CULTIVATING MASS. LET'S TURN IT INTO MUSCLE. OR AT LEAST MOMENTUM.",
    "WE'LL TAKE YOU AS YOU ARE. THE BAR DOESN'T JUDGE. THE MIRRORS, A LITTLE.",
  ];

  function refreshActions() {
    if (Game.current() !== 'noyes') return;
    const list = [
      { id: 'noyesLift', label: 'LIFT WEIGHTS', sub: 'WITH THE CREW · 8 REPS · -1 LB EACH · PERFECT SET: -2 MORE', icon: iconDumbbell, onClick: () => lift.open() },
      { id: 'noyesHoops', label: 'PLAY BASKETBALL', sub: 'WHOLE CREW · 6 ROUNDS · -3 LBS + MAKES', icon: iconBall, onClick: () => hoops.open() },
    ];
    if (!Game.isRobert() && S.drunk > 0) list.push({ id: 'noyesWater', label: 'DRINK WATER?', sub: '-4% DRUNK', icon: iconWater, onClick: drinkWater });
    loc.actions(list);
  }
  function drinkWater() {
    sfx('gulp');
    Game.addDrunk(-4);
    say('CHAD', pick(['HYDRATION IS A LIFESTYLE, BRO.', 'GLUG GLUG. LOOK AT YOU, TAKING CARE OF YOURSELF.', 'WATER. THE ONLY SUPPLEMENT THAT SLAPS.']));
  }
  window.addEventListener('bullmarket:stats', () => { if (Game.current() === 'noyes' && !ovBusy()) refreshActions(); });
  const ovBusy = () => (lift && lift.ui.isOpen()) || (hoops && hoops.ui.isOpen());

  // The whole crew is in the room: you and two or three friends lift on the gym side, the rest
  // shoot hoops behind the glass, and CHAD referees. Barbells and balls bob with the idle animation.
  let props = [];
  const clearProps = () => { props.forEach((p) => p.remove()); props = []; };
  function addProp(w, h, x, y, fn) {
    const c = propCanvas(w, h, fn);
    c.style.setProperty('--x', x); c.style.setProperty('--y', y); loc.scene.appendChild(c); props.push(c); return c;
  }
  // dark-outlined gold plates on a silver bar: reads against any jacket colour
  const drawBarbell = (g) => {
    R(g, 3, 1, 8, 3, '#101018'); R(g, 3, 2, 8, 1, '#e0e4f0');
    R(g, 0, 0, 3, 5, '#101018'); R(g, 11, 0, 3, 5, '#101018'); R(g, 1, 1, 1, 3, '#ffd23f'); R(g, 12, 1, 1, 3, '#ffd23f');
  };
  const drawHoopBall = (g) => ball(g, 2, 2, 5);

  loc.onEnter(() => {
    clearProps(); clearInterval(hopTimer);
    const crew = crewOthers();
    const gymSlots = [[46, 60], [10, 58]], courtSlots = [[108, 44], [146, 51]];
    const anim = [];
    const place = (id, x, y, z, kind) => {
      const el = loc.actor(id, x, y, { z });
      loc.plate(nameOf(id === 'me' ? S.char.id : id), x, y - 4);
      const e = { el, x, y, kind };
      if (kind === 'lift') e.prop = addProp(14, 5, x + 5, y + 20, drawBarbell);
      else if (kind === 'hoop') e.prop = addProp(5, 5, x + 17, y + 26, drawHoopBall);
      anim.push(e);
    };
    crew.slice(0, 2).forEach((id, i) => place(id, gymSlots[i][0], gymSlots[i][1], 3, 'lift'));
    crew.slice(2, 4).forEach((id, i) => place(id, courtSlots[i][0], courtSlots[i][1], 2, 'hoop'));
    if (S.char) place('me', 80, 58, 4, 'lift');
    loc.actor('chad', 120, 72, { z: 3 }); loc.plate('CHAD', 120, 68);
    if (!Game.reduceMotion) {
      let k = 0;
      hopTimer = setInterval(() => {
        k++;
        anim.forEach((e, i) => {
          if (e.kind === 'lift') {
            const cyc = (k + i * 3) % 8, up = cyc < 3;
            e.el.style.setProperty('--y', e.y + (cyc === 1 ? -1 : 0));
            e.prop.style.setProperty('--y', e.y + 20 - (up ? 5 : 0) - (cyc === 1 ? 1 : 0));
          } else {
            const cyc = (k + i * 2) % 12, shoot = cyc === 0 || cyc === 1;
            e.el.style.setProperty('--y', e.y + (shoot ? -2 : 0));
            e.prop.style.setProperty('--y', shoot ? e.y - 2 : e.y + [26, 31, 34, 31][k % 4]);
            e.prop.style.setProperty('--x', shoot ? e.x + 15 : e.x + 17);
          }
        });
      }, 180);
    }
    refreshActions();
    say('CHAD', S.weight >= 210 && Math.random() < 0.6 ? pick(HELLO_FAT) : pick(HELLO));
  });
  loc.onLeave(() => {
    clearInterval(hopTimer); hopTimer = null; clearProps();
    lift.stop(); hoops.stop();
    lift.ui.close(); hoops.ui.close();
  });

  // ===================================================================
  //  LIFT WEIGHTS
  // ===================================================================
  function makeLift() {
    const ATT = 8, ZONE = [0.17, 0.13, 0.10, 0.075], PERIOD = [1.5, 1.28, 1.1, 0.94];
    const PLATE = ['#d7263d', '#2e6bd8', '#ffd23f', '#2fb34a'], LVL = ['WARM-UP PLATES', 'LIGHT PLATES', 'HEAVY PLATES', 'MAX PLATES'];
    let ui = null, raf = 0, st = null, last = 0, running = false, ep = 0, bgCv = null;

    // the rest of the crew lifts alongside you (small figures curling dumbbells at their own stations)
    const MSLOT = [[16, 97], [32, 93], [122, 97], [138, 93]];
    const MP = { robert: 0.12, frankie: 0.74, rosh: 0.68, matt: 0.78, ludwig: 0.7 };
    const makeMates = () => crewOthers().slice(0, 4).map((id, i) => ({ id, x: MSLOT[i][0], y: MSLOT[i][1], p: MP[id] || 0.7, reps: 0, ok: null, img: miniCanvas(id, 0), tag: tag3(id), col: accentOf(id) }));
    const phaseP = () => (st.phase === 'lift' ? st.pt / 1.15 : st.phase === 'fail' ? st.pt / 1.0 : -1);
    function mateUp(m) {
      const p = phaseP();
      if (m.ok == null || p < 0) return 0;
      if (m.ok) return p < 0.4 ? ease(p / 0.4) : p < 0.85 ? 1 : 1 - ease((p - 0.85) / 0.15);
      return p < 0.25 ? ease(p / 0.25) * 0.6 : Math.max(0, 0.6 * (1 - ease((p - 0.25) / 0.45)));
    }
    function drawMates(g, now) {
      st.mates.slice().sort((a, b) => a.y - b.y).forEach((m) => {
        const x0 = rr(m.x - 6), y0 = m.y - 16, p = phaseP();
        const bob = st.phase === 'aim' && Math.sin(now / 260 + m.x) > 0.65 ? -1 : 0;
        R(g, m.x - 7, m.y - 1, 14, 2, 'rgba(0,0,0,0.4)');
        g.drawImage(m.img, x0, y0 + bob);
        const u = mateUp(m);
        [1, 10].forEach((hx) => {
          const cx = x0 + hx, cy = y0 + bob + 12 - rr(u * 6);
          R(g, cx - 1, cy, 3, 1, '#d3d8e6'); R(g, cx - 2, cy - 1, 1, 3, m.col); R(g, cx + 2, cy - 1, 1, 3, m.col);
        });
        if (m.ok === false && p > 0.3 && p < 0.8) txtC(g, 'UNH', m.x, y0 - 6, '#ff6b6b', '#000');
      });
    }

    function leave(early) {
      const had = st; stop(); ui.close();
      if (!had) return;
      let kind = early && !had.made ? 'quit' : had.pr ? 'pr' : had.made >= 5 ? 'good' : had.made >= 1 ? 'meh' : 'zero';
      if (early && had.made && !had.pr) kind = 'meh';
      say('CHAD', pick({
        quit: ['WALKING OUT WITHOUT LIFTING? THE BAR WILL REMEMBER THIS.', "THAT WAS THE SHORTEST WORKOUT IN NOYES HISTORY."],
        pr: ["PERSONAL RECORD!! I'M CRYING. THIS IS A SAFE SPACE FOR CRYING.", 'EIGHT FOR EIGHT. YOU ABSOLUTE UNIT.'],
        good: ['SOLID SESSION, BRO. PROTEIN SHAKE ON ME.', 'NOT BAD AT ALL. THE MIRROR APPROVES.'],
        meh: ["IT'S A START. EVERY LEGEND DROPPED A BAR ONCE.", 'WE CALL THAT "WARMING UP". NICE.'],
        zero: ["ZERO REPS?! THE BAR SAT ON YOU, DIDN'T IT.", 'BRO. THE WEIGHT WON. RETURN TOMORROW.'],
      }[kind]));
      refreshActions();
    }
    function stop() { running = false; cancelAnimationFrame(raf); ep++; st = null; }

    function prerender() {
      bgCv = document.createElement('canvas'); bgCv.width = 192; bgCv.height = 108;
      const c = bgCv.getContext('2d');
      R(c, 0, 0, 192, 108, '#262b52');
      for (let y = 6; y < 76; y += 9) R(c, 0, y, 192, 1, '#2a3060');
      for (let x = 14; x < 192; x += 28) R(c, x, 0, 1, 76, '#2a3060');
      R(c, 0, 0, 192, 7, '#171a36');
      [20, 100].forEach((x) => { R(c, x, 1, 22, 3, '#fff6c8'); R(c, x + 1, 4, 20, 1, '#8f8654'); });
      txtC(c, 'NOYES FITNESS CENTER', 76, 10, '#ffd23f', '#6a4a00');
      // big mirror
      R(c, 6, 20, 140, 46, '#7e86ad'); R(c, 7, 21, 138, 44, '#7fa7cf');
      for (let y = 21; y < 65; y += 5) R(c, 7, y, 138, 2, '#8db4d8');
      for (let k = 0; k < 9; k++) for (let y = 21; y < 65; y++) { const x = 10 + k * 16 + (y - 21) * 0.6; if (x < 145) P(c, rr(x), y, '#c9e5f5'); }
      // power rack posts + safety arms
      [44, 108].forEach((x) => { R(c, x, 18, 3, 62, '#aab2cf'); R(c, x, 18, 1, 62, '#d6dbee'); R(c, x + 2, 18, 1, 62, '#6c7391'); R(c, x - 3, 78, 9, 2, '#454c7c'); });
      R(c, 44, 18, 67, 3, '#aab2cf'); R(c, 44, 18, 67, 1, '#d6dbee');
      R(c, 3, 70, 14, 1, '#454c7c');
      // rubber floor
      R(c, 0, 80, 192, 28, '#22222b'); R(c, 0, 80, 192, 1, '#3a3a48');
      for (let i = 0; i < 360; i++) { const x = (H.hash(i * 2 + 7) * 192) | 0, y = 81 + ((H.hash(i * 2 + 8) * 27) | 0); P(c, x, y, H.hash(i * 5) > 0.5 ? '#2e2e3a' : '#1a1a22'); }
      for (let x = 0; x < 192; x += 32) R(c, x, 81, 1, 27, '#2c2c38');
      // plate trees + dumbbells
      R(c, 6, 74, 2, 26, '#6c7391');
      [[0, '#d7263d'], [1, '#2e6bd8'], [2, '#ffd23f'], [3, '#2fb34a']].forEach(([i, col]) => { R(c, 3, 78 + i * 5, 8, 4, col); R(c, 3, 78 + i * 5, 8, 1, '#ffffff'); R(c, 5, 80 + i * 5, 4, 1, '#1a1a22'); });
      R(c, 150, 74, 2, 26, '#6c7391');
      [[0, '#2fb34a'], [1, '#ffd23f'], [2, '#2e6bd8']].forEach(([i, col]) => { R(c, 147, 78 + i * 5, 8, 4, col); R(c, 147, 78 + i * 5, 8, 1, '#ffffff'); });
    }

    function newAttempt() {
      st.lvl = Math.floor(st.att / 2); st.half = ZONE[st.lvl];
      st.zc = rnd(0.22, 0.78); st.sweep = rnd(0, 0.4); st.phase = 'aim'; st.pt = 0;
      st.mates.forEach((m) => { m.ok = null; });
      ui.main('LIFT!', false);
      ui.msg('REP ' + (st.att + 1) + ' OF ' + ATT + ' · ' + LVL[st.lvl] + ' · HIT THE GREEN!');
    }

    function start() {
      cancelAnimationFrame(raf); ep++;
      ui.open();
      if (!bgCv) prerender();
      st = { att: 0, made: 0, w0: S.weight, res: [], phase: 'aim', pt: 0, sweep: 0, m: 0, zc: 0.5, half: 0.17, lvl: 0, pop: [], flash: 0, pr: false, thud: false, shake: 0, mates: makeMates() };
      newAttempt();
      running = true; last = performance.now(); raf = requestAnimationFrame(frame);
    }

    function lock() {
      if (!running || !st || st.phase !== 'aim') return;
      const ok = Math.abs(st.m - st.zc) <= st.half;
      st.res.push(ok); st.phase = ok ? 'lift' : 'fail'; st.pt = 0; st.thud = false;
      st.mates.forEach((m) => { m.ok = Math.random() < m.p * (st.lvl >= 3 ? 0.85 : 1); if (m.ok) m.reps++; });
      ui.main('...', true);
      if (ok) {
        st.made++; Game.addWeight(-1); sfx('lift');
        st.pop.push({ t: 0, s: 'NICE! -1 LB', col: '#8cff9a' });
        ui.msg('REP ' + (st.att + 1) + ' · GOOD LIFT!');
      } else {
        sfx('grunt');
        st.pop.push({ t: 0, s: pick(['UNNGH!', 'TOO HEAVY!', 'MISSED IT!']), col: '#ff6b6b' });
        ui.msg('REP ' + (st.att + 1) + ' · THE BAR SAGS...');
      }
    }

    function endAttempt() {
      st.att++;
      if (st.att >= ATT) finish(); else newAttempt();
    }
    function finish() {
      st.phase = 'done'; const me = ep, had = st;
      ui.main('...', true);
      if (st.made === ATT) { st.pr = true; Game.addWeight(-2); sfx('fanfare'); st.flash = 1.7; ui.msg('PERSONAL RECORD! -2 MORE LBS!'); } else ui.msg('SET COMPLETE');
      setTimeout(() => {
        if (me !== ep || !running) return;
        const lost = Math.max(0, Math.round(had.w0 - S.weight));
        const m = had.made;
        ui.showEnd({
          title: had.pr ? 'PERSONAL RECORD!' : m >= 5 ? 'SOLID SESSION' : m >= 1 ? 'WARM-UP DONE' : 'THE BAR WON',
          sub: 'REPS ' + m + '/' + ATT + (had.pr ? ' · PERFECT SET' : ''),
          lines: 'THE CREW: ' + had.mates.map((x) => nameOf(x.id) + ' ' + x.reps + '/' + ATT).join(' · ') +
            '\nLOST ' + lost + ' LB' + (lost === 1 ? '' : 'S') + ' · NOW ' + rr(S.weight) + ' LBS',
        });
        sfx(m >= 5 ? 'win' : 'select');
      }, had.pr ? 1900 : 700);
    }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (st) {
        const mul = 1 + S.drunk / 120;
        if (st.phase === 'aim') {
          st.sweep += dt / PERIOD[st.lvl] * mul * (Game.reduceMotion ? 0.6 : 1);
          let m = tri(st.sweep, 1);
          if (S.drunk >= 20) m += Math.sin(now * 0.012) * 0.045 * (S.drunk / 100);
          st.m = clamp(m, 0, 1);
        } else if (st.phase === 'lift') { st.pt += dt; if (st.pt >= 1.15) endAttempt(); }
        else if (st.phase === 'fail') {
          st.pt += dt;
          if (st.pt > 0.45 && !st.thud) { st.thud = true; sfx('thud'); st.shake = 0.25; }
          if (st.pt >= 1.0) endAttempt();
        }
        st.shake = Math.max(0, st.shake - dt); st.flash = Math.max(0, st.flash - dt);
        st.pop.forEach((p) => { p.t += dt; }); st.pop = st.pop.filter((p) => p.t < 1.1);
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    }

    function draw(now) {
      const g = ui.g;
      g.save();
      if (st.shake > 0 && !Game.reduceMotion) g.translate(rr(Math.sin(now * 0.08) * 1.5), 0);
      g.drawImage(bgCv, 0, 0);
      drawMates(g, now);
      const pc = playerCanvas(((now / 3200) % 1) < 0.04), cx = 76, fy = 98;
      const px = rr(cx - pc.width / 2), py = fy - pc.height;
      R(g, cx - 15, fy - 1, 30, 3, 'rgba(0,0,0,0.4)');
      g.drawImage(pc, px, py);
      // the bar
      const restY = py + 15, topY = py - 13;
      let by = restY + (st.phase === 'aim' ? Math.sin(now / 320) * 0.6 : 0), tilt = 0, rattle = 0;
      if (st.phase === 'lift') {
        const p = st.pt / 1.15;
        if (p < 0.45) by = lerp(restY, topY, ease(p / 0.45)); else if (p < 0.85) { by = topY; rattle = 1; } else by = lerp(topY, restY, ease((p - 0.85) / 0.15));
      } else if (st.phase === 'fail') {
        const p = st.pt / 1.0;
        if (p < 0.2) by = lerp(restY, restY - 5, p / 0.2); else { const q = ease((p - 0.2) / 0.8); by = lerp(restY - 5, fy - 6, q); tilt = 8 * q; }
      } else if (st.phase === 'done') by = st.pr ? topY : restY;
      const gw = clamp(pc.width * 0.42, 10, 20), hw = gw + 12, sw = clamp(pc.width * 0.3, 6, 14);
      const sleeve = (S.char && S.char.accent) || '#e0ac82';
      const yAt = (dx) => by + tilt * (dx / hw) * 0.5;
      // arms (behind the bar), then the bar, plates and fists
      [-1, 1].forEach((sd) => {
        line(g, cx + sd * sw, py + 18, cx + sd * gw, yAt(sd * gw) + 1, sleeve, 2);
        R(g, cx + sd * gw - 1, yAt(sd * gw) - 1, 3, 3, '#f1c9a5');
      });
      for (let dx = -hw - 2; dx <= hw + 2; dx++) R(g, cx + dx, yAt(dx), 1, 2, dx % 5 === 0 ? '#ffffff' : '#c9ced8');
      const n = st.lvl + 1;
      [-1, 1].forEach((sd) => {
        for (let i = 0; i < n; i++) {
          const ph = 17 - i, x = cx + sd * (hw - 1 - i * 3) + (sd < 0 ? 0 : -1), y = yAt(sd * hw) - ph / 2 + 1 + (rattle ? rr(Math.sin(now * 0.05 + i) * 1) : 0);
          R(g, x, y, 2, ph, PLATE[i]); R(g, x, y, 1, ph, 'rgba(255,255,255,0.35)'); R(g, x, y, 2, 1, '#ffffff');
        }
      });
      g.restore();

      // HUD: rep pips
      txt(g, 'REPS', 6, 13, '#ffd23f', '#000');
      for (let i = 0; i < ATT; i++) {
        const col = i < st.res.length ? (st.res[i] ? '#4cd964' : '#d7263d') : (i === st.att && st.phase !== 'done' ? '#ffd23f' : '#3a3f6a');
        R(g, 28 + i * 9, 12, 8, 6, '#000'); R(g, 29 + i * 9, 13, 6, 4, col);
      }
      txt(g, 'LVL ' + (st.lvl + 1), 6, 22, '#b9b2ff', '#000');
      // crew leaderboard: good reps so far
      const rows = [{ t: 'YOU', n: st.made, col: '#ffd23f' }].concat(st.mates.map((m) => ({ t: m.tag, n: m.reps, col: m.col })));
      R(g, 5, 29, 27, 3 + rows.length * 6, 'rgba(0,0,0,0.62)');
      rows.forEach((r, i) => txt(g, r.t + ' ' + r.n, 7, 31 + i * 6, r.col));
      // power bar
      txtC(g, 'POWER', 162, 9, '#ffffff', '#000');
      R(g, 154, 15, 16, 78, '#000'); R(g, 155, 16, 14, 76, '#1a1d3c');
      const yOf = (v) => 17 + 74 * (1 - v);
      for (let k = 0; k <= 8; k++) R(g, 155, rr(yOf(k / 8)), 3, 1, '#3a3f6a');
      const z0 = yOf(clamp(st.zc + st.half, 0, 1)), z1 = yOf(clamp(st.zc - st.half, 0, 1));
      R(g, 157, z0, 10, z1 - z0, '#2fb34a'); R(g, 157, z0, 10, 1, '#8cff9a'); R(g, 157, z1 - 1, 10, 1, '#1b7a31'); R(g, 160, z0 + 1, 4, Math.max(1, z1 - z0 - 2), '#4cd964');
      const my = rr(yOf(st.m)), mcol = st.phase === 'aim' ? '#ffffff' : (st.res[st.res.length - 1] ? '#8cff9a' : '#ff6b6b');
      R(g, 155, my - 1, 14, 2, mcol);
      R(g, 149, my - 2, 1, 5, mcol); R(g, 150, my - 1, 1, 3, mcol); R(g, 151, my, 1, 1, mcol);
      R(g, 173, my - 2, 1, 5, mcol); R(g, 172, my - 1, 1, 3, mcol); R(g, 171, my, 1, 1, mcol);
      // pops
      st.pop.forEach((p) => { txtC(g, p.s, cx, 30 - p.t * 14, p.col, '#000'); });
      if (st.flash > 0 && (((now / 120) | 0) % 2)) { txtC(g, 'PERSONAL', 96, 36, '#ffd23f', '#7a4a00', 2); txtC(g, 'RECORD!', 96, 48, '#ffffff', '#7a4a00', 2); }
    }

    ui = buildOverlay('lift', {
      label: 'Weight lifting timing game',
      hintTouch: 'TAP THE BUTTON (OR THE SCREEN) WHEN THE MARKER IS IN THE GREEN',
      hintKeys: 'SPACE / ENTER: LIFT WHEN THE MARKER IS IN THE GREEN · ESC: LEAVE',
      backLabel: 'BACK TO THE GYM',
      onMain: lock, onTap: lock, onQuit: () => leave(true), onAgain: start, onBack: () => leave(false),
    });
    return { ui, open: start, stop };
  }

  // ===================================================================
  //  BASKETBALL
  // ===================================================================
  function makeHoops() {
    const ROUNDS = 6, ACC = 0.38, HX = 124, HY = 33, AIM0 = 98, AIM1 = 150;
    let ui = null, raf = 0, st = null, last = 0, running = false, ep = 0, courtCv = null;

    function stop() { running = false; cancelAnimationFrame(raf); ep++; if (st && st.lockRes) st.lockRes = null; st = null; }
    function leave(early) {
      const had = st; stop(); ui.close();
      if (!had) return;
      if (early) say('CHAD', pick(['WALKING OFF THE COURT MID-GAME? THE GUYS WILL TALK.', "FORFEIT?! I DIDN'T KNOW THAT WAS A MOVE."]));
      else {
        const o = had.outcome;
        say('CHAD', o === 'win' ? pick(["YOU BALLED OUT. THE GUYS ARE STILL ARGUING ABOUT THE LAST SHOT.", 'LEGEND. ABSOLUTE LEGEND. I HAVE A SHAKE FOR YOU.'])
          : o === 'draw' ? pick(["A DRAW. EVERYBODY GETS A TROPHY. NOBODY GETS A TROPHY.", "TIED. WE'LL SETTLE IT NEXT TIME. IN OVERTIME. IN OUR HEARTS."])
            : pick(['TOUGH ONE. THE GUYS SAY "GOOD GAME" BUT THEY MEAN "HA".', "THEY GOT YOU. YOU'LL GET THEM NEXT TIME. LIKELY."]));
      }
      refreshActions();
    }

    function prerender() {
      courtCv = document.createElement('canvas'); courtCv.width = 192; courtCv.height = 108;
      const c = courtCv.getContext('2d');
      R(c, 0, 0, 192, 30, '#2f3563');
      for (let i = 0; i < 22; i++) { const x = 4 + i * 9 + ((H.hash(i) * 3) | 0); R(c, x, 20, 4, 10, i % 2 ? '#d7263d' : '#f2ecd8'); }
      R(c, 0, 24, 192, 6, '#2d54a8'); R(c, 0, 24, 192, 1, '#c9ced8');
      for (let y = 30; y < 108; y += 4) {
        R(c, 0, y, 192, 4, ((y - 30) / 4) % 2 ? '#d9984f' : '#e0a35c'); R(c, 0, y + 3, 192, 1, '#b97a3a');
        for (let x = ((y / 4) * 17) % 29; x < 192; x += 29) R(c, x, y, 1, 3, '#b97a3a');
      }
      R(c, 0, 30, 192, 2, '#f6ecd2');
      const LN = '#f6ecd2';
      for (let a = 0; a <= 180; a += 2) { const r = a * Math.PI / 180; P(c, rr(HX + 70 * Math.cos(r)), rr(36 + 62 * Math.sin(r)), LN); }
      R(c, HX - 22, 36, 1, 40, LN); R(c, HX + 21, 36, 1, 40, LN); R(c, HX - 22, 75, 44, 1, LN);
      for (let a = 0; a <= 360; a += 6) { const r = a * Math.PI / 180; P(c, rr(HX + 15 * Math.cos(r)), rr(75 + 6 * Math.sin(r)), LN); }
      for (let i = 0; i < 5; i++) { R(c, HX - 22, 44 + i * 6, 3, 1, LN); R(c, HX + 19, 44 + i * 6, 3, 1, LN); }
      // backboard + back half of the rim
      R(c, HX - 14, 5, 28, 22, '#c9ced8'); R(c, HX - 13, 6, 26, 20, '#f0f4ff'); R(c, HX - 6, 13, 12, 10, '#d7263d'); R(c, HX - 5, 14, 10, 8, '#f0f4ff');
      R(c, HX - 1, 26, 3, 5, '#6c7391');
      R(c, HX - 9, HY - 1, 19, 1, '#a63a12');
    }

    // EVERYONE in the crew plays: each friend shoots after you every round, with their own touch
    const GACC = { frankie: 0.36, rosh: 0.32, matt: 0.38, ludwig: 0.34, chad: 0.34, robert: 0.05 };
    function newGuys() {
      const ids = crewOthers().slice(0, 4);
      ['chad', 'res1', 'res2'].forEach((f) => { if (ids.length < 3 && !ids.includes(f) && Sprites.has(f)) ids.push(f); });
      const spots = [[148, 62], [168, 85], [102, 72], [72, 98]];
      return ids.map((id, i) => ({
        id, name: nameOf(id), tag: tag3(id), col: accentOf(id), acc: GACC[id] == null ? 0.34 : GACC[id], score: 0,
        x: spots[i][0], y: spots[i][1], hop: 0, img: miniCanvas(id, 0),
      }));
    }

    const sleep = (ms) => new Promise((r) => setTimeout(r, Game.reduceMotion ? ms * 0.5 : ms));
    const waitLock = () => new Promise((r) => { if (st) st.lockRes = r; });
    function lock() { if (running && st && st.lockRes) { const r = st.lockRes; st.lockRes = null; r(); } }

    async function start() {
      stop(); const me = ++ep;
      ui.open();
      if (!courtCv) prerender();
      st = {
        round: 0, you: 0, guys: newGuys(), phase: 'idle', sweepA: rnd(0, 1), sweepP: rnd(0, 1), aimX: 124, pw: 0, aimLive: 124, pwLive: 0,
        ball: null, netT: -9, call: null, w0: S.weight, lockRes: null, outcome: '', shooter: null,
      };
      running = true; last = performance.now(); raf = requestAnimationFrame(frame);
      const bad = () => me !== ep || !running;
      for (let r = 1; r <= ROUNDS; r++) {
        st.round = r;
        st.phase = 'aim'; ui.main('LOCK AIM', false); ui.msg('ROUND ' + r + '/' + ROUNDS + ' · LOCK YOUR AIM!');
        await waitLock(); if (bad()) return;
        st.aimX = st.aimLive; sfx('select');
        st.phase = 'power'; ui.main('LOCK POWER', false); ui.msg('NOW LOCK YOUR POWER (GREEN = SWEET SPOT)');
        await waitLock(); if (bad()) return;
        st.pw = st.pwLive; sfx('select');
        st.phase = 'shot'; ui.main('...', true);
        await youShoot(me); if (bad()) return;
        for (let i = 0; i < st.guys.length; i++) { await guyShoot(i, me); if (bad()) return; }
      }
      finish();
    }

    // ball helpers
    function launch(sx, sy, ex, ey, dur, arc, big) { st.ball = { kind: 'fly', t0: performance.now(), dur: dur * 1000, sx, sy, ex, ey, arc, big: !!big }; }
    function drop(x, y, vx, vy, floor) { st.ball = { kind: 'phys', x, y, vx, vy, floor, bounces: 0, born: performance.now() }; }
    function callout(s, col) { st.call = { s, col, t0: performance.now() }; }

    async function youShoot(me) {
      const pc = playerCanvas(), px = 26 - pc.width / 2, py = 102 - pc.height;
      const dx = st.aimX - HX, dp = st.pw - 0.8, d = Math.hypot(dx / 7, dp / 0.12);
      let kind;
      if (d <= 0.75) kind = 'swish'; else if (d <= 1.4) kind = Math.random() < 0.6 ? 'rimin' : 'rimout'; else kind = dp > 0.1 ? 'long' : dp < -0.1 ? 'short' : 'wide';
      let ex, ey;
      if (kind === 'swish') { ex = HX + dx * 0.25; ey = HY + 1; }
      else if (kind === 'rimin' || kind === 'rimout') { ex = HX + dx * 0.8; ey = HY + 1; }
      else if (kind === 'long') { ex = HX + dx; ey = HY - 8 - clamp(dp, 0, 0.4) * 40; }
      else if (kind === 'short') { ex = HX + dx; ey = HY + 10 + clamp(-dp, 0, 0.5) * 60; }
      else { ex = HX + dx * 1.2; ey = HY + dp * 70; }
      st.shooter = -1;
      launch(px + pc.width / 2 + 8, py + 8, ex, ey, 0.9, 26, true);
      sfx('dribble');
      await sleep(900); if (me !== ep) return;
      resolveShot(kind, ex, ey, dx, true, 'YOU');
      await sleep(1000);
    }

    function resolveShot(kind, ex, ey, dx, you, who) {
      const sgn = dx >= 0 ? 1 : -1;
      if (kind === 'swish') { st.netT = performance.now(); sfx('swish'); drop(ex, ey, 0, 30, 70 + rnd(0, 12)); callout(you ? 'SWISH!' : who + ' IN!', '#8cff9a'); score(you); }
      else if (kind === 'rimin') { st.netT = performance.now(); sfx('clang'); setTimeout(() => sfx('swish'), 150); drop(ex, ey, sgn * 6, 10, 70 + rnd(0, 12)); callout(you ? 'RATTLES IN!' : who + ' IN!', '#8cff9a'); score(you); }
      else if (kind === 'rimout') { sfx('clang'); drop(ex, ey, sgn * rnd(18, 30), -60, 70 + rnd(0, 14)); callout(you ? 'RIM OUT!' : who + ' MISSES', '#ff9a6b'); }
      else if (kind === 'long') { sfx('clang'); drop(ex, ey, -rnd(14, 26), -8, 70 + rnd(0, 14)); callout(you ? 'OFF THE GLASS!' : who + ' MISSES', '#ff9a6b'); }
      else if (kind === 'short') { sfx('thud'); drop(ex, ey, sgn * 8, 10, 70 + rnd(0, 14)); callout(you ? 'SHORT!' : who + ' MISSES', '#ff9a6b'); }
      else { sfx('thud'); drop(ex, ey, sgn * 12, 0, 72 + rnd(0, 14)); callout(you ? 'AIRBALL!' : who + ' MISSES', '#ff9a6b'); }
      if (you) ui.msg(kind === 'swish' ? 'NOTHING BUT NET!' : kind === 'rimin' ? 'IT DROPS!' : 'NO GOOD...');
    }
    function score(you, guy) { if (you) st.you++; else if (guy) guy.score++; }

    async function guyShoot(i, me) {
      const gy = st.guys[i];
      st.shooter = i; gy.hop = 1;
      const robert = gy.id === 'robert';
      ui.msg(gy.name + (robert ? ' SHOOTS... VERY CAREFULLY.' : ' SHOOTS...'));
      await sleep(robert ? 520 : 260); if (me !== ep) return;
      gy.hop = 0;
      const made = Math.random() < gy.acc;
      let kind, ex, ey;
      if (made) { kind = Math.random() < 0.65 ? 'swish' : 'rimin'; ex = HX + rnd(-2, 2); ey = HY + 1; }
      else { kind = robert ? pick(['short', 'short', 'wide', 'long']) : pick(['rimout', 'rimout', 'short', 'long', 'wide']); ex = HX + rnd(-16, 16); ey = kind === 'rimout' ? HY + 1 : kind === 'short' ? HY + rnd(10, 22) : kind === 'long' ? HY - rnd(10, 20) : HY + rnd(-20, 24); if (kind === 'rimout') ex = HX + (Math.random() < 0.5 ? -1 : 1) * rnd(4, 9); }
      launch(gy.x + 6, gy.y - 10, ex, ey, 0.55, 20, false);
      await sleep(550); if (me !== ep) return;
      const was = st.you;
      resolveShot(kind, ex, ey, ex - HX, false, gy.tag);
      if (made) gy.score++;
      void was;
      await sleep(520);
      st.shooter = null;
    }

    function finish() {
      st.phase = 'done'; ui.main('...', true);
      const top = st.guys.reduce((a, b) => (b.score > a.score ? b : a), st.guys[0]);
      const standings = [{ n: 'YOU', s: st.you }].concat(st.guys.map((o) => ({ n: o.name, s: o.score }))).sort((a, b) => b.s - a.s);
      const you = st.you, outcome = you > top.score ? 'win' : you === top.score ? 'draw' : 'lose';
      st.outcome = outcome;
      Game.addWeight(-(3 + you));
      const lost = Math.max(0, Math.round(st.w0 - S.weight));
      sfx(outcome === 'win' ? 'win' : outcome === 'lose' ? 'lose' : 'fanfare');
      ui.msg(outcome === 'win' ? 'YOU WIN!' : outcome === 'draw' ? 'DEAD HEAT' : 'THE GUYS TAKE IT');
      setTimeout(() => {
        if (!running || !st) return;
        ui.showEnd({
          title: outcome === 'win' ? 'YOU WIN!' : outcome === 'draw' ? "IT'S A DRAW" : 'YOU LOSE',
          sub: standings.map((o) => o.n + ' ' + o.s).join(' · '),
          lines: 'LOST ' + lost + ' LB' + (lost === 1 ? '' : 'S') + ' (3 + ' + you + ' MAKES) · NOW ' + rr(S.weight) + ' LBS',
        });
      }, 1100);
    }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (st) {
        const mul = 1 + S.drunk / 120, slow = Game.reduceMotion ? 0.6 : 1;
        if (st.phase === 'aim') {
          st.sweepA += dt / 1.0 * mul * slow;
          st.aimLive = clamp(AIM0 + (AIM1 - AIM0) * tri(st.sweepA, 1) + (S.drunk >= 20 ? Math.sin(now * 0.011) * 3 * (S.drunk / 100) : 0), AIM0 - 4, AIM1 + 4);
        } else if (st.phase === 'power') {
          st.sweepP += dt / 0.85 * mul * slow;
          st.pwLive = clamp(tri(st.sweepP, 1) + (S.drunk >= 20 ? Math.sin(now * 0.013) * 0.05 * (S.drunk / 100) : 0), 0, 1);
        }
        const b = st.ball;
        if (b && b.kind === 'phys') {
          b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.y >= b.floor && b.vy > 0) { b.y = b.floor; b.vy *= -0.5; b.vx *= 0.7; b.bounces++; if (b.bounces === 1) sfx('dribble'); if (b.bounces > 2) st.ball = null; }
        }
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    }

    function draw(now) {
      const g = ui.g;
      g.drawImage(courtCv, 0, 0);
      // guys (back to front) + the shooter
      const pc = playerCanvas(((now / 3200) % 1) < 0.04), cx = 26, fy = 102;
      const px = rr(cx - pc.width / 2), py = fy - pc.height;
      const list = st.guys.map((gy) => ({ y: gy.y, gy })); list.push({ y: fy, me: true }); list.sort((a, b) => a.y - b.y);
      list.forEach((o) => {
        if (o.me) {
          R(g, cx - 12, fy - 1, 24, 3, 'rgba(0,0,0,0.3)');
          g.drawImage(pc, px, py);
          if (st.phase === 'aim' || st.phase === 'power') ball(g, px + pc.width - 3, py + 22 + rr(Math.sin(now / 200)), 5);
          txtC(g, 'YOU ' + st.you, cx, py - 6, '#ffd23f', '#000');
        } else {
          const gy = o.gy, hop = gy.hop ? -3 : 0, im = gy.img;
          R(g, gy.x - 5, gy.y - 1, 12, 2, 'rgba(0,0,0,0.3)');
          g.drawImage(im, rr(gy.x - im.width / 2), gy.y - im.height + hop);
          txtC(g, gy.name + ' ' + gy.score, gy.x, gy.y - im.height - 7 + hop, st.shooter === st.guys.indexOf(gy) ? '#ffffff' : '#c9ced8', '#000');
        }
      });
      // net (animated) + front rim
      const netAge = (now - st.netT) / 1000, swing = netAge < 0.45 ? Math.sin(netAge * 30) * (1 - netAge / 0.45) : 0, stretch = netAge < 0.35 ? 3 : 0;
      for (let k = 0; k < 6; k++) {
        const len = 9 + stretch;
        for (let y = 0; y < len; y++) { const w = 9 - y * 0.35 - k * 0; const xl = HX - w + (y * 0.1) + swing * (y / 4); P(g, rr(xl + k * (w * 2 / 5)), HY + 1 + y, '#e8e8f0'); }
      }
      for (let y = 2; y < 9 + stretch; y += 3) R(g, HX - 8 + y * 0.35 + swing * (y / 4), HY + 1 + y, 16 - y * 0.7, 1, '#cfcfe0');
      R(g, HX - 9, HY, 19, 1, '#ff5a1f'); R(g, HX - 9, HY + 1, 1, 1, '#ff5a1f'); R(g, HX + 9, HY + 1, 1, 1, '#ff5a1f');
      // ball
      const b = st.ball;
      if (b && b.kind === 'fly') {
        let t = (now - b.t0) / b.dur;
        if (t >= 1) { t = 1; }
        const x = lerp(b.sx, b.ex, t), y = lerp(b.sy, b.ey, t) - b.arc * 4 * t * (1 - t) * (b.big ? 1.6 : 1);
        ball(g, x, y, t > 0.6 ? 3 : (b.big ? 5 : 4));
        if (t < 1) R(g, x - 1, lerp(b.sy, b.ey, t) + 2, 3, 1, 'rgba(0,0,0,0.12)');
      } else if (b && b.kind === 'phys') ball(g, b.x, b.y, b.y > 56 ? 4 : 3);
      // reticle
      if (st.phase === 'aim' || st.phase === 'power') {
        const ax = rr(st.phase === 'aim' ? st.aimLive : st.aimX), ay = HY + 3, col = st.phase === 'aim' ? '#ffd23f' : '#ff9a3f';
        for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; P(g, ax + rr(Math.cos(r) * 5), ay + rr(Math.sin(r) * 5), col); }
        R(g, ax - 7, ay, 4, 1, col); R(g, ax + 4, ay, 4, 1, col); R(g, ax, ay - 7, 1, 4, col); R(g, ax, ay + 4, 1, 4, col);
        // aim lane hint
        if (((now / 220) | 0) % 2) { R(g, AIM0 - 4, ay + 9, 1, 3, '#ffffff'); R(g, AIM1 + 4, ay + 9, 1, 3, '#ffffff'); }
      }
      // power meter (left)
      txt(g, 'POWER', 4, 20, '#ffffff', '#000');
      R(g, 4, 26, 11, 42, '#000'); R(g, 5, 27, 9, 40, '#1a1d3c');
      const yOf = (v) => 28 + 38 * (1 - v);
      R(g, 6, yOf(0.96), 7, yOf(0.64) - yOf(0.96), '#1b7a31'); R(g, 6, yOf(0.884), 7, yOf(0.716) - yOf(0.884), '#4cd964'); R(g, 6, yOf(0.8), 7, 1, '#ffffff');
      if (st.phase === 'power' || st.phase === 'shot' || st.phase === 'done') {
        const pv = st.phase === 'power' ? st.pwLive : st.pw, my = rr(yOf(pv));
        R(g, 4, my - 1, 11, 2, '#ffffff'); R(g, 16, my - 2, 1, 5, '#ffffff'); R(g, 17, my - 1, 1, 3, '#ffffff');
      }
      // scoreboard
      R(g, 3, 2, 62, 14, '#000'); R(g, 4, 3, 60, 12, '#161a3c'); R(g, 4, 3, 60, 1, '#ffd23f');
      txt(g, 'RND ' + Math.max(1, st.round) + '/' + ROUNDS, 7, 6, '#ffffff');
      const top = st.guys.reduce((m, o) => Math.max(m, o.score), 0);
      txt(g, 'YOU ' + st.you + ' TOP ' + top, 7, 11, '#ffd23f');
      // crew scoreboard (top right): everyone's makes
      const rows = [{ t: 'YOU', n: st.you, col: '#ffd23f' }].concat(st.guys.map((o) => ({ t: o.tag, n: o.score, col: o.col })));
      R(g, 163, 2, 27, 3 + rows.length * 6, '#000'); R(g, 164, 3, 25, 1 + rows.length * 6, '#161a3c');
      rows.forEach((r, i) => txt(g, r.t + ' ' + r.n, 166, 5 + i * 6, r.col));
      // callout
      if (st.call && now - st.call.t0 < 1100) {
        const age = (now - st.call.t0) / 1000, k = age < 0.15 ? 1 : 2;
        txtC(g, st.call.s, 96, 44 - age * 6, st.call.col, '#000', k);
      }
    }

    ui = buildOverlay('hoops', {
      label: 'Basketball shooting game',
      hintTouch: 'TAP THE BUTTON (OR THE COURT) TO LOCK YOUR AIM, THEN AGAIN FOR POWER',
      hintKeys: 'SPACE / ENTER: LOCK AIM, THEN LOCK POWER · ESC: LEAVE',
      backLabel: 'BACK TO THE GYM',
      onMain: lock, onTap: lock, onQuit: () => leave(true), onAgain: start, onBack: () => leave(false),
    });
    return { ui, open: start, stop };
  }

  const lift = makeLift();
  const hoops = makeHoops();
})();
