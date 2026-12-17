/* Bull Market v1.1 — Carl Becker House (West Campus, Cornell)
 *
 * One screen ('becker') with five pixel-art rooms you swap between:
 *   beckerHall    the lobby with four doors
 *   beckerDinner  HOUSE DINNER with the whole crew + residents  (+6 lbs a helping)
 *   beckerDoor / beckerRobert   knock on the locked door -> unlocks ROBERT SHURE as a 5th trader
 *   beckerCloset  BRYEN the janitor, who talks about the weather
 *   beckerFlush   FLUSH: take turns drawing a card and drink that many gulps of water (A=1 ... K=13,
 *                 -1% drunk per gulp). 2 cards totalling 13+ (or 3 cards) and you're done; when everyone is done
 *                 the crew is ready to party. Robert takes one gulp, squeals and leaves the table.
 */
(function () {
  'use strict';

  const { R, P, ctext, hash } = Art.h;
  const K = Sprites.kit;
  const SW = 192, SH = 108;
  const wait = Game.wait;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const State = Game.state;
  const tw = (s) => s.length * 4 - 1;
  const ctextC = (c, s, cx, y, col) => ctext(c, s, Math.round(cx - tw(s) / 2), y, col);
  const line = (c, x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) P(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col); };

  // =====================================================================
  //  ART
  // =====================================================================
  function brickWall(c, x, y, w, h, tones, mortar, seed) {
    R(c, x, y, w, h, mortar);
    for (let j = 0, yy = y; yy < y + h; yy += 6, j++) {
      for (let xx = x - (j % 2) * 8; xx < x + w; xx += 16) {
        const x0 = Math.max(x, xx + 1), x1 = Math.min(x + w, xx + 15);
        if (x1 <= x0) continue;
        R(c, x0, yy + 1, x1 - x0, Math.min(5, y + h - yy - 1), tones[Math.floor(hash(xx * 3 + yy * 7 + seed) * tones.length)]);
        R(c, x0, yy + 1, x1 - x0, 1, 'rgba(255,255,255,0.12)');
      }
    }
  }
  function planks(c, y0, base, ln, hi, rowH) {
    R(c, 0, y0, SW, SH - y0, base);
    for (let y = y0, r = 0; y < SH; y += rowH, r++) {
      R(c, 0, y, SW, 1, ln);
      for (let x = (r % 2) * 13; x < SW; x += 26) R(c, x, y, 1, rowH, ln);
      R(c, 0, y + 1, SW, 1, hi);
    }
  }
  function beam(c, h) {
    R(c, 0, 0, SW, h, '#3a2418'); R(c, 0, h - 2, SW, 2, '#241209');
    for (let x = 0; x < SW; x += 6) R(c, x, 1, 1, h - 3, '#4d3224');
  }
  function glow(c, x, y, w, h, col, a) { c.globalAlpha = a; R(c, x, y, w, h, col); c.globalAlpha = 1; }
  function motes(c, t, n, x0, x1, y0, y1, col) {
    for (let i = 0; i < n; i++) {
      const x = x0 + ((hash(i * 7.1) * (x1 - x0) + t * (1.5 + hash(i) * 2)) % (x1 - x0));
      const y = y0 + ((hash(i * 3.3) * (y1 - y0) + t * (0.8 + hash(i + 9))) % (y1 - y0));
      c.globalAlpha = 0.35 + 0.3 * Math.sin(t * 2 + i); P(c, Math.floor(x), Math.floor(y), col); c.globalAlpha = 1;
    }
  }

  // ---------- HALL ----------
  const DOORS = [
    { x: 8,   col: '#8a4f2a', sh: '#6e3c1e', label: 'DINING' },
    { x: 50,  col: '#2f5f8a', sh: '#244a6e', label: 'R SHURE' },
    { x: 92,  col: '#6f7a73', sh: '#59635d', label: 'JANITOR' },
    { x: 134, col: '#2a6b45', sh: '#1f5434', label: 'FLUSH' },
  ];
  function hallStatic(c) {
    brickWall(c, 0, 0, SW, 64, ['#8c5040', '#84483a', '#93584a', '#7b4235'], '#4a2a24', 3);
    beam(c, 7);
    // wainscot
    R(c, 0, 52, SW, 12, '#5a3322'); R(c, 0, 52, SW, 2, '#7a4a30');
    for (let x = 3; x < SW; x += 22) { R(c, x, 56, 18, 6, '#6b3f2a'); R(c, x, 56, 18, 1, '#85553a'); }
    // the big sign
    R(c, 56, 8, 80, 10, '#1b3a2a'); R(c, 57, 9, 78, 8, '#26503a'); R(c, 56, 8, 80, 1, '#c9a050'); R(c, 56, 17, 80, 1, '#c9a050');
    R(c, 56, 8, 1, 10, '#c9a050'); R(c, 135, 8, 1, 10, '#c9a050');
    ctextC(c, 'CARL BECKER HOUSE', 96, 11, '#ffe9a8');
    // doors with plaques
    DOORS.forEach((d) => {
      R(c, d.x - 2, 26, 28, 38, '#2c1a10');
      R(c, d.x, 28, 24, 36, d.col); R(c, d.x, 28, 24, 1, 'rgba(255,255,255,0.25)');
      [[3, 31, 8, 12], [13, 31, 8, 12], [3, 46, 8, 14], [13, 46, 8, 14]].forEach(([ox, oy, w, h]) => { R(c, d.x + ox, oy, w, h, d.sh); R(c, d.x + ox, oy, w, 1, 'rgba(255,255,255,0.18)'); });
      R(c, d.x + 19, 47, 2, 3, '#ffd23f'); P(c, d.x + 19, 47, '#fff4b0');
      R(c, d.x - 3, 19, 30, 8, '#2a1a10'); R(c, d.x - 2, 20, 28, 6, '#d9b45e');
      ctextC(c, d.label, d.x + 12, 21, '#2a1408');
    });
    // the robert door has a tiny taped note; the closet door a vent
    R(c, 63, 36, 7, 7, '#f7f2dc'); R(c, 64, 38, 5, 1, '#6b6b6b'); R(c, 64, 40, 4, 1, '#6b6b6b');
    for (let y = 36; y < 46; y += 2) R(c, 98, y, 12, 1, '#4a534d');
    // bulletin board between doors 2 and 3
    R(c, 77, 32, 13, 17, '#5a3322'); R(c, 78, 33, 11, 15, '#c28a54');
    [['#ffffff', 79, 34], ['#ffe14d', 83, 35], ['#ff9ab0', 80, 39], ['#9ad0ff', 84, 40], ['#ffffff', 80, 44]].forEach(([col, x, y]) => { R(c, x, y, 4, 4, col); P(c, x + 1, y, '#d7263d'); });
    // framed photo + sconce bases in the other gaps
    R(c, 37, 33, 9, 11, '#3a2418'); R(c, 38, 34, 7, 9, '#9fd0ff'); R(c, 38, 40, 7, 3, '#4fae5a'); P(c, 42, 37, '#ffd23f');
    [41, 125].forEach((x) => { R(c, x + 1, 46, 3, 2, '#c9a050'); });
    R(c, 123, 33, 9, 11, '#3a2418'); R(c, 124, 34, 7, 9, '#e8d0a0'); R(c, 126, 36, 3, 4, '#7a4a30');
    // fireplace
    R(c, 163, 8, 28, 22, '#8c847c'); for (let y = 9; y < 30; y += 5) for (let x = 164 + ((y / 5 | 0) % 2) * 5; x < 190; x += 10) { R(c, x, y, 8, 4, '#a49c92'); R(c, x, y, 8, 1, '#bbb3a8'); }
    R(c, 161, 30, 32, 5, '#5a3322'); R(c, 161, 30, 32, 1, '#7a4a30');
    R(c, 163, 35, 28, 29, '#8c847c'); R(c, 167, 41, 20, 23, '#120a08');
    for (let y = 36; y < 64; y += 5) for (let x = 164 + ((y / 5 | 0) % 2) * 4; x < 190; x += 9) if (x < 167 || x > 186) { R(c, x, y, 7, 4, '#a49c92'); }
    R(c, 169, 58, 16, 4, '#4a2c19'); R(c, 171, 56, 12, 3, '#5a3322');
    // stockings on the mantel
    [[166, '#d7263d'], [172, '#2fae6a'], [178, '#ffffff']].forEach(([x, col]) => { R(c, x, 35, 3, 6, col); R(c, x, 40, 4, 2, '#ffffff'); });
    // floor
    planks(c, 64, '#b07a46', '#8a5a32', '#c28a54', 6);
    R(c, 0, 64, SW, 4, '#4a2c19'); R(c, 0, 64, SW, 1, '#6b4228');
    // runner rug
    R(c, 20, 88, 130, 15, '#1f4d3a'); R(c, 22, 90, 126, 11, '#2c6b4f');
    for (let x = 26; x < 146; x += 10) { R(c, x, 93, 5, 5, '#c9a050'); R(c, x + 1, 94, 3, 3, '#1f4d3a'); }
    R(c, 20, 88, 130, 1, '#c9a050'); R(c, 20, 102, 130, 1, '#c9a050');
    // couch
    R(c, 100, 68, 58, 14, '#7a2f3a'); R(c, 100, 68, 58, 2, '#93404c');
    R(c, 96, 76, 8, 16, '#6a2631'); R(c, 154, 76, 8, 16, '#6a2631'); R(c, 96, 76, 8, 2, '#93404c'); R(c, 154, 76, 8, 2, '#93404c');
    R(c, 104, 78, 50, 12, '#93404c'); R(c, 104, 78, 24, 1, '#b05a66'); R(c, 130, 78, 24, 1, '#b05a66'); R(c, 128, 78, 1, 12, '#6a2631');
    R(c, 98, 92, 4, 3, '#2c1a10'); R(c, 156, 92, 4, 3, '#2c1a10');
    R(c, 108, 70, 10, 8, '#e9c46a'); R(c, 108, 70, 10, 1, '#f6dd96'); R(c, 140, 70, 10, 8, '#2f6fd8'); R(c, 140, 70, 10, 1, '#5a92ee');
    // plant
    R(c, 6, 76, 10, 10, '#a85a38'); R(c, 6, 76, 10, 2, '#c4724a'); R(c, 7, 86, 8, 4, '#8c4a2c');
    [[4, 60, 6, 16], [9, 56, 5, 20], [13, 62, 6, 14], [2, 68, 5, 8]].forEach(([x, y, w, h]) => { R(c, x, y, w, h, '#2f9a52'); R(c, x + 1, y, 1, h, '#58d17a'); });
  }
  function hallDyn(c, t) {
    const k = Math.floor(t * 8);
    for (let i = 0; i < 9; i++) {
      const x = 169 + i * 2, h = 6 + Math.floor(hash(i * 7 + k * 3.3) * 10);
      R(c, x, 60 - h, 2, h, '#e8501e'); const h2 = Math.floor(h * 0.7); R(c, x, 60 - h2, 2, h2, '#ff9a2e'); const h3 = Math.floor(h * 0.4); R(c, x, 60 - h3, 2, h3, '#ffe14d');
    }
    glow(c, 150, 30, 42, 50, '#ff9a2e', 0.10 + 0.04 * Math.sin(t * 9));
    // wall sconces
    [43, 127].forEach((x, i) => { R(c, x - 1, 46, 5, 3, '#c9a050'); const f = 0.18 + 0.06 * Math.sin(t * 5 + i); glow(c, x - 8, 26, 21, 26, '#ffd98a', f); R(c, x, 42, 3, 4, '#fff1b0'); });
    motes(c, t, 10, 8, 160, 14, 80, '#ffe9a8');
  }

  // ---------- DINNER ----------
  function dinnerStatic(c) {
    R(c, 0, 0, SW, 62, '#4b2b1e'); for (let x = 0; x < SW; x += 8) R(c, x, 0, 1, 62, '#3f2418');
    R(c, 0, 38, SW, 24, '#3a2016'); R(c, 0, 38, SW, 2, '#5a3322'); for (let x = 3; x < SW; x += 22) { R(c, x, 43, 18, 16, '#47291c'); R(c, x, 43, 18, 1, '#5e3a28'); }
    beam(c, 6);
    // three snowy windows
    [12, 80, 148].forEach((x) => {
      R(c, x - 2, 8, 36, 38, '#2a1a10'); R(c, x, 10, 32, 34, '#1b2a52');
      R(c, x, 10, 32, 12, '#26407a'); R(c, x, 22, 32, 11, '#2c4a8c'); R(c, x, 36, 32, 8, '#dfe9f7'); R(c, x, 36, 32, 1, '#ffffff');
      R(c, x + 15, 10, 2, 34, '#2a1a10'); R(c, x, 26, 32, 2, '#2a1a10');
      R(c, x - 3, 46, 38, 2, '#7a5a3a');
    });
    // chalkboard + pennant
    R(c, 48, 7, 28, 16, '#5e3b25'); R(c, 50, 9, 24, 12, '#23332b');
    ctextC(c, 'PASTA', 62, 10, '#ffd98a'); ctextC(c, 'NIGHT', 62, 16, '#ffffff');
    for (let i = 0; i < 14; i++) { R(c, 118 + i, 8, 1, 14 - i, i % 4 < 2 ? '#d7263d' : '#ffffff'); }
    R(c, 116, 7, 2, 16, '#c9a050');
    // floor
    planks(c, 62, '#6a4328', '#4f301b', '#7a5233', 7);
    R(c, 0, 62, SW, 3, '#2c1a10');
  }
  function dinnerDyn(c, t) {
    // chandelier
    R(c, 95, 6, 2, 8, '#2a1a10'); R(c, 82, 14, 28, 2, '#c9a050'); R(c, 88, 12, 16, 2, '#c9a050');
    [82, 90, 98, 106].forEach((x, i) => { R(c, x, 11, 3, 3, '#fff1b0'); const f = 0.2 + 0.08 * Math.sin(t * 6 + i); glow(c, x - 4, 6, 11, 14, '#ffd98a', f); });
    glow(c, 60, 6, 72, 40, '#ffd98a', 0.05 + 0.02 * Math.sin(t * 4));
    // falling snow beyond the windows
    for (let w = 0; w < 3; w++) for (let i = 0; i < 7; i++) {
      const x = [12, 80, 148][w] + ((hash(i * 5 + w) * 32 + t * 3) % 32), y = 10 + ((hash(i * 9 + w * 2) * 26 + t * (5 + i)) % 26);
      P(c, Math.floor(x), Math.floor(y), '#ffffff');
    }
  }
  function dinnerFg(c) {
    // tablecloth: top surface + front
    R(c, 0, 52, SW, 8, '#f3ead4'); R(c, 0, 52, SW, 1, '#ffffff');
    for (let x = 0; x < SW; x += 6) R(c, x, 53, 3, 6, 'rgba(215,38,61,0.35)');
    R(c, 0, 60, SW, 26, '#e4dcc4'); for (let x = 0; x < SW; x += 6) R(c, x, 60, 3, 26, 'rgba(215,38,61,0.25)');
    R(c, 0, 60, SW, 2, '#b8b09a'); R(c, 0, 84, SW, 2, '#b8b09a');
    for (let x = 4; x < SW; x += 12) { R(c, x, 78, 4, 6, '#b8b09a'); }
    // serving dishes along the middle
    const bowl = (x, col, extra) => { R(c, x, 49, 18, 3, '#ece6d6'); R(c, x + 1, 46, 16, 4, '#f4efe0'); R(c, x + 2, 45, 14, 2, col); if (extra) extra(x); };
    bowl(34, '#d9462a', (x) => { [[x + 4, 44], [x + 9, 44], [x + 13, 45]].forEach(([a, b]) => R(c, a, b, 2, 2, '#ffd23f')); });
    // garlic bread basket
    R(c, 70, 48, 20, 4, '#8a5a32'); R(c, 71, 45, 18, 4, '#a87a48'); [74, 79, 84].forEach((x) => { R(c, x, 42, 4, 5, '#e6b657'); R(c, x, 42, 4, 1, '#f6d58a'); });
    // salad bowl
    R(c, 104, 49, 18, 3, '#ece6d6'); R(c, 105, 45, 16, 5, '#f4efe0'); R(c, 106, 43, 14, 3, '#3fae5a'); [[108, 42], [113, 42], [117, 43]].forEach(([a, b]) => R(c, a, b, 3, 2, '#d7263d'));
    // bowl of matzah ball soup: golden broth, pale round dumplings
    R(c, 140, 50, 24, 2, '#ece6d6'); R(c, 142, 46, 20, 5, '#cfe0f4'); R(c, 142, 46, 20, 1, '#eef5ff'); R(c, 143, 45, 18, 2, '#e8b84a');
    [[145, 41], [151, 40], [157, 41], [148, 43], [154, 43]].forEach(([a, b]) => { R(c, a, b, 5, 4, '#f4e6c0'); R(c, a + 1, b - 1, 3, 1, '#f4e6c0'); R(c, a, b + 3, 5, 1, '#d8c48c'); P(c, a + 1, b + 1, '#c9a868'); P(c, a + 3, b + 2, '#c9a868'); });
    // candles
    [18, 96, 176].forEach((x) => { R(c, x, 44, 3, 8, '#f7f1d8'); R(c, x - 1, 51, 5, 2, '#c9a050'); });
  }
  function dinnerFgDyn(c, t) {
    [18, 96, 176].forEach((x, i) => { const f = Math.floor(t * 7 + i) % 3; R(c, x, 41 - (f === 0 ? 1 : 0), 3, 3 + (f === 0 ? 1 : 0), '#ffd23f'); P(c, x + 1, 41, '#fff4b0'); glow(c, x - 6, 35, 15, 16, '#ffd98a', 0.12); });
    [43, 80, 113].forEach((x, i) => { for (let s = 0; s < 3; s++) { const p = (t * 1.1 + s / 3 + i * 0.2) % 1; c.globalAlpha = 0.8 * (1 - p); P(c, x + Math.round(Math.sin(t * 3 + s + i) * 1.5), 42 - Math.floor(p * 12), '#ffffff'); c.globalAlpha = 1; } });
  }

  // ---------- ROBERT'S DOOR + ROOM ----------
  let doorOpen = false;
  function doorStatic(c) {
    brickWall(c, 0, 0, SW, 64, ['#7d8aa0', '#74819a', '#8793aa', '#6d7a92'], '#4a5266', 11);
    beam(c, 7);
    R(c, 0, 52, SW, 12, '#4a5266'); R(c, 0, 52, SW, 2, '#6a7390');
    planks(c, 64, '#8a6a46', '#6a4f32', '#9a7a54', 6);
    R(c, 0, 64, SW, 4, '#2c2f3e');
    // the door
    R(c, 72, 12, 36, 54, '#2c1a10'); R(c, 74, 14, 32, 50, '#2f5f8a'); R(c, 74, 14, 32, 1, 'rgba(255,255,255,0.25)');
    [[77, 17, 12, 18], [91, 17, 12, 18], [77, 38, 12, 22], [91, 38, 12, 22]].forEach(([x, y, w, h]) => { R(c, x, y, w, h, '#244a6e'); R(c, x, y, w, 1, 'rgba(255,255,255,0.18)'); });
    R(c, 99, 40, 3, 4, '#ffd23f');
    R(c, 74, 62, 32, 2, '#ffe9a8');                                     // light under the door
    // taped paper sign + DND tag
    R(c, 82, 19, 16, 13, '#f7f2dc'); ctextC(c, 'R SHURE', 90, 21, '#2a2a3a'); ctextC(c, 'STUDY', 90, 27, '#c0123f');
    R(c, 98, 33, 6, 8, '#d7263d'); R(c, 99, 35, 4, 1, '#ffffff'); R(c, 99, 37, 4, 1, '#ffffff');
    // lamps either side
    [50, 130].forEach((x) => { R(c, x, 30, 6, 10, '#c9a050'); R(c, x + 1, 26, 4, 5, '#fff1b0'); });
    // rug
    R(c, 52, 90, 88, 14, '#3a3f6a'); R(c, 54, 92, 84, 10, '#4a5090'); for (let x = 58; x < 134; x += 8) R(c, x, 95, 4, 4, '#ffd23f');
  }
  function doorDyn(c, t) {
    if (doorOpen) {
      R(c, 74, 14, 32, 50, '#e6cfa0'); R(c, 74, 14, 32, 14, '#d9bb84');
      R(c, 78, 44, 24, 20, '#8a6a46'); R(c, 80, 36, 8, 8, '#fff'); R(c, 90, 30, 10, 14, '#2f6fd8');
      glow(c, 74, 14, 32, 50, '#ffe9a8', 0.18);
      R(c, 74, 14, 5, 50, '#244a6e'); R(c, 74, 14, 5, 1, 'rgba(255,255,255,0.25)'); R(c, 72, 12, 2, 54, '#2c1a10');
    }
    const f = 0.2 + 0.07 * Math.sin(t * 5);
    [50, 130].forEach((x) => glow(c, x - 7, 24, 20, 24, '#ffd98a', f));
    motes(c, t, 6, 20, 170, 16, 80, '#ffe9a8');
  }

  let roomMode = 'open';
  function robertStatic(c) {
    R(c, 0, 0, SW, 66, '#95a6c0'); for (let x = 0; x < SW; x += 8) R(c, x, 0, 4, 66, '#8c9db8');
    R(c, 0, 62, SW, 4, '#e8e4da'); R(c, 0, 62, SW, 1, '#fff');
    planks(c, 66, '#b58a54', '#8f6a3c', '#c49a64', 6);
    // flag poster
    R(c, 13, 9, 32, 26, '#2c3a52'); R(c, 14, 10, 30, 24, '#ffffff'); R(c, 14, 12, 30, 2, '#0038b8'); R(c, 14, 30, 30, 2, '#0038b8');
    const cx = 29, cy = 21;
    [[cx, cy - 5, cx + 5, cy + 3], [cx + 5, cy + 3, cx - 5, cy + 3], [cx - 5, cy + 3, cx, cy - 5], [cx - 5, cy - 2, cx + 5, cy - 2], [cx + 5, cy - 2, cx, cy + 6], [cx, cy + 6, cx - 5, cy - 2]].forEach(([a, b, d, e]) => line(c, a, b, d, e, '#0038b8'));
    // periodic table poster
    R(c, 56, 11, 30, 20, '#2c3a52'); R(c, 57, 12, 28, 18, '#f4f1e8');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if (!(j < 2 && i > 0 && i < 7)) R(c, 58 + i * 3, 13 + j * 4, 2, 3, ['#ff8a8a', '#ffd98a', '#9ad0ff', '#a8e6a0', '#d0a8ff'][(i + j * 2) % 5]);
    // corkboard of angry sticky notes (complaint letters)
    R(c, 98, 11, 34, 22, '#5a3322'); R(c, 99, 12, 32, 20, '#c28a54');
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const col = ['#ffe14d', '#ff9ab0', '#ffffff', '#9ad0ff'][(i + j * 3) % 4], x = 101 + i * 8, y = 14 + j * 9;
      R(c, x, y, 6, 7, col); P(c, x + 2, y, '#d7263d'); R(c, x + 1, y + 2, 4, 1, '#c0123f'); R(c, x + 1, y + 4, 3, 1, '#c0123f'); P(c, x + 4, y + 5, '#c0123f');
    }
    // window with snow
    R(c, 144, 10, 40, 38, '#f0efe8'); R(c, 147, 13, 34, 32, '#1b2a52'); R(c, 147, 13, 34, 14, '#2c4a8c'); R(c, 147, 38, 34, 7, '#dfe9f7');
    R(c, 163, 13, 2, 32, '#f0efe8'); R(c, 147, 28, 34, 2, '#f0efe8'); R(c, 142, 47, 44, 3, '#d9d2c0');
    R(c, 170, 17, 5, 5, '#fff7d0'); R(c, 171, 16, 3, 7, '#fff7d0'); R(c, 172, 18, 3, 3, '#2c4a8c');
    // bed
    R(c, 2, 46, 5, 28, '#5a3a22'); R(c, 2, 46, 5, 1, '#7a5232'); R(c, 7, 54, 44, 22, '#6b4a2e'); R(c, 7, 54, 44, 2, '#8a6240');
    R(c, 8, 50, 42, 8, '#f4f1e8'); R(c, 8, 50, 42, 1, '#ffffff'); R(c, 8, 56, 42, 14, '#3a6fb8');
    for (let x = 8; x < 50; x += 6) R(c, x, 58, 3, 12, '#4a82cf');
    R(c, 9, 47, 14, 6, '#ffffff'); R(c, 9, 47, 14, 1, '#dfe4f5'); R(c, 48, 76, 3, 4, '#5a3a22'); R(c, 9, 76, 3, 4, '#5a3a22');
    // rug
    R(c, 58, 88, 36, 12, '#7a2f3a'); R(c, 60, 90, 32, 8, '#93404c');
    // books on the floor
    R(c, 150, 76, 14, 4, '#2f6fd8'); R(c, 151, 72, 12, 4, '#d7263d'); R(c, 150, 68, 14, 4, '#2fae6a');
  }
  function robertDyn(c, t) {
    // string lights along the ceiling
    const cols = ['#ffd23f', '#ff9ab0', '#7fe0b0', '#9ad0ff'];
    for (let x = 0; x < SW; x += 6) { const sag = Math.round(Math.sin((x % 48) / 48 * Math.PI) * 4); P(c, x, 3 + sag, '#2a1a10'); if (x % 12 === 0) { const col = cols[(x / 12 + Math.floor(t * 2)) % 4]; R(c, x, 4 + sag, 2, 3, col); glow(c, x - 1, 3 + sag, 4, 5, col, 0.22); } }
    // snow outside
    for (let i = 0; i < 9; i++) { const x = 147 + ((hash(i * 5) * 34 + t * 3) % 34), y = 13 + ((hash(i * 11) * 30 + t * (4 + i % 3)) % 30); P(c, Math.floor(x), Math.floor(y), '#ffffff'); }
  }
  function robertFg(c) {
    // desk
    R(c, 88, 54, 52, 4, '#c28a54'); R(c, 88, 54, 52, 1, '#dba870'); R(c, 88, 58, 52, 22, '#8a5a32'); R(c, 90, 62, 22, 14, '#9a6a40'); R(c, 116, 62, 22, 14, '#9a6a40');
    R(c, 98, 68, 4, 2, '#ffd23f'); R(c, 124, 68, 4, 2, '#ffd23f'); R(c, 88, 80, 52, 2, '#4a2e1c');
    // laptop
    R(c, 98, 42, 20, 12, '#2c2c3a'); R(c, 99, 43, 18, 10, roomMode === 'dead' ? '#0b0f26' : '#1c3a6a'); R(c, 94, 53, 28, 2, '#aab0c8');
    if (roomMode === 'dead') ctextC(c, 'DONE', 108, 46, '#7fe0b0');
    else for (let i = 0; i < 4; i++) R(c, 101, 45 + i * 2, 6 + (i * 5) % 9, 1, i % 2 ? '#7fe0b0' : '#9ad0ff');
    // textbooks + mug
    R(c, 126, 46, 12, 4, '#d7263d'); R(c, 127, 42, 11, 4, '#2f6fd8'); R(c, 126, 38, 12, 4, '#2fae6a'); R(c, 126, 50, 12, 4, '#ffd23f');
    if (roomMode !== 'dead') {
      // a bowl of matzah ball soup on the desk
      R(c, 119, 51, 7, 3, '#cfe0f4'); R(c, 120, 54, 5, 1, '#9fb8d8'); R(c, 119, 50, 7, 1, '#e8b84a');
      [[119, 47], [122, 47]].forEach(([a, b]) => { R(c, a, b, 3, 3, '#f4e6c0'); R(c, a, b - 1, 3, 1, '#f4e6c0'); P(c, a + 1, b + 1, '#c9a868'); });
    }
    else {
      // candle, framed photo and a pair of tiny round glasses
      R(c, 120, 47, 3, 7, '#f7f1d8'); R(c, 119, 53, 5, 2, '#c9a050');
      R(c, 90, 44, 9, 10, '#3a2418'); R(c, 91, 45, 7, 8, '#cfd8e8'); R(c, 93, 46, 3, 3, '#7a4a30'); R(c, 92, 49, 5, 4, '#2f6fd8');
      R(c, 110, 56, 3, 3, '#2a2a3a'); R(c, 114, 56, 3, 3, '#2a2a3a'); R(c, 111, 57, 1, 1, '#9ad0ff'); R(c, 115, 57, 1, 1, '#9ad0ff'); R(c, 113, 57, 1, 1, '#2a2a3a');
    }
  }
  function robertFgDyn(c, t) {
    if (roomMode === 'dead') {
      const f = Math.floor(t * 6) % 3; R(c, 120, 44 - (f === 0 ? 1 : 0), 3, 3 + (f === 0 ? 1 : 0), '#ffd23f'); P(c, 121, 45, '#fff4b0');
      glow(c, 110, 36, 24, 22, '#ffd98a', 0.14 + 0.05 * Math.sin(t * 8));
    } else {
      for (let s = 0; s < 3; s++) { const p = (t * 1.1 + s / 3) % 1; c.globalAlpha = 0.8 * (1 - p); P(c, 124 + Math.round(Math.sin(t * 3 + s)), 46 - Math.floor(p * 10), '#ffffff'); c.globalAlpha = 1; }
      if (Math.floor(t * 2) % 3 === 0) R(c, 101, 45, 8, 1, '#ffffff');
    }
  }

  // ---------- JANITOR CLOSET ----------
  function closetStatic(c) {
    R(c, 0, 0, SW, SH, '#59625d');
    for (let y = 0, r = 0; y < 76; y += 9, r++) { R(c, 0, y, SW, 1, '#444c47'); for (let x = (r % 2) * 14; x < SW; x += 28) R(c, x, y, 1, 9, '#444c47'); }
    R(c, 0, 76, SW, 32, '#454a47'); for (let x = 0; x < SW; x += 16) R(c, x, 76, 1, 32, '#3a3f3c'); R(c, 0, 76, SW, 3, '#2c302d');
    R(c, 20, 94, 34, 5, '#5a7088'); R(c, 24, 95, 22, 1, '#8fb0cc');                      // puddle
    // ceiling pipe
    R(c, 0, 4, SW, 5, '#7a8080'); R(c, 0, 4, SW, 1, '#a0a8a8'); for (let x = 20; x < SW; x += 50) R(c, x, 3, 3, 7, '#4a4f4f');
    // shelves (left)
    [26, 48, 70].forEach((y) => { R(c, 4, y, 44, 3, '#7a5a3a'); R(c, 4, y, 44, 1, '#9a7a54'); R(c, 6, y + 3, 2, 6, '#4a3626'); R(c, 44, y + 3, 2, 6, '#4a3626'); });
    const bottle = (x, y, col, h) => { R(c, x, y - h, 5, h, col); R(c, x + 1, y - h - 2, 3, 2, '#2a2a3a'); R(c, x, y - h, 1, h, 'rgba(255,255,255,0.35)'); };
    [['#3fae5a', 14], ['#d7263d', 12], ['#2f6fd8', 15], ['#ffd23f', 11], ['#9a4fd0', 13]].forEach(([col, h], i) => bottle(7 + i * 7, 48, col, h));
    [['#ffffff', 8], ['#e8e4da', 10], ['#ffffff', 9]].forEach(([col, h], i) => { R(c, 8 + i * 12, 70 - h, 10, h, col); R(c, 8 + i * 12, 70 - h, 10, 1, '#c8c4b8'); R(c, 11 + i * 12, 70 - h + 2, 4, 1, '#b8b4a8'); });
    R(c, 38, 62, 8, 8, '#ffd23f'); R(c, 39, 63, 6, 2, '#2a2a3a');                      // sponges
    // radio on the top shelf
    R(c, 8, 16, 22, 10, '#8a4a2a'); R(c, 9, 17, 20, 8, '#b06a3a'); R(c, 11, 19, 8, 5, '#3a2216'); for (let y = 20; y < 24; y += 2) R(c, 12, y, 6, 1, '#6a5a4a'); R(c, 22, 19, 5, 5, '#e8d9b0'); P(c, 24, 21, '#2a2a3a');
    line(c, 28, 16, 38, 6, '#cfd0dc');
    // utility sink (right)
    R(c, 150, 52, 38, 4, '#9aa0a0'); R(c, 152, 56, 34, 22, '#b8c0c0'); R(c, 154, 60, 30, 16, '#8fa0a8'); R(c, 150, 52, 38, 1, '#d8e0e0');
    R(c, 166, 40, 3, 12, '#cfd8d8'); R(c, 160, 40, 9, 3, '#cfd8d8'); R(c, 160, 43, 2, 4, '#6fa0d0');
    R(c, 152, 78, 3, 24, '#7a8080'); R(c, 183, 78, 3, 24, '#7a8080');
    // safety sign
    R(c, 100, 18, 32, 22, '#1a1a1a'); R(c, 102, 20, 28, 18, '#ffd23f'); ctextC(c, 'SAFETY', 116, 23, '#1a1a1a'); ctextC(c, 'FIRST', 116, 30, '#1a1a1a'); R(c, 102, 20, 28, 1, '#fff2a0');
  }
  function closetDyn(c, t) {
    const flick = (Math.floor(t * 12) % 11 === 0) ? 0 : 1;
    R(c, 95, 8, 2, 8, '#1a1a1a'); R(c, 93, 16, 6, 5, flick ? '#fff4b0' : '#8a7a50'); R(c, 94, 21, 4, 1, '#c9c9b8');
    if (flick) glow(c, 70, 14, 52, 50, '#ffe9a8', 0.08 + 0.02 * Math.sin(t * 7));
    // moody dark vignette (heavier when the bulb flickers)
    c.globalAlpha = flick ? 0.16 : 0.42; R(c, 0, 0, SW, SH, '#05060f'); c.globalAlpha = 1;
    // radio notes
    for (let i = 0; i < 2; i++) { const p = (t * 0.9 + i / 2) % 1; c.globalAlpha = 1 - p; const x = 22 + Math.round(Math.sin(t * 3 + i * 3) * 3) + Math.floor(p * 6), y = 13 - Math.floor(p * 10); R(c, x, y, 2, 2, '#ffd23f'); R(c, x + 1, y - 3, 1, 3, '#ffd23f'); c.globalAlpha = 1; }
    if (Math.floor(t * 0.7) % 2 === 0) P(c, 160, 47, '#9fd0ff');                       // dripping faucet
  }
  function closetFg(c) {
    // leaning mop
    line(c, 137, 30, 129, 86, '#8a5a32'); line(c, 138, 30, 130, 86, '#a87a48');
    R(c, 123, 86, 15, 5, '#d6d2c2'); for (let x = 123; x < 138; x += 2) R(c, x, 91, 1, 4, '#bdb8a6');
    // bucket
    R(c, 142, 74, 20, 20, '#e0b020'); R(c, 142, 74, 20, 2, '#f6d050'); R(c, 143, 76, 4, 18, '#f6d050'); R(c, 157, 76, 5, 18, '#b88a10'); R(c, 142, 92, 20, 2, '#8a6a10');
    R(c, 144, 76, 16, 3, '#6fa0d0'); R(c, 140, 70, 2, 8, '#7a8080'); R(c, 162, 70, 2, 8, '#7a8080'); R(c, 140, 70, 24, 2, '#7a8080');
    // WET FLOOR sign
    [[0, 14], [1, 12], [2, 10], [3, 8], [4, 6]].forEach(([i, w]) => R(c, 98 + 6 - Math.floor(w / 2) + 3, 84 + i * 3, w, 3, '#ffd23f'));
    R(c, 100, 84, 12, 1, '#ffe780'); R(c, 100, 98, 12, 1, '#8a6a10'); ctextC(c, 'WET', 106, 89, '#1a1a1a'); ctextC(c, 'FLOOR', 106, 95, '#1a1a1a');
  }

  // ---------- FLUSH ROOM ----------
  const flushDraw = { tilt: 0, cup: 0 };
  function flushStatic(c) {
    R(c, 0, 0, SW, 70, '#1f3a3a'); for (let x = 0; x < SW; x += 12) R(c, x, 0, 1, 70, '#1a3232');
    R(c, 0, 44, SW, 26, '#3a2418'); R(c, 0, 44, SW, 2, '#5a3a22'); for (let x = 3; x < SW; x += 22) { R(c, x, 49, 18, 17, '#432a1c'); R(c, x, 49, 18, 1, '#5e3c28'); }
    beam(c, 5);
    // game shelf (left) and clock (right) and a poster
    R(c, 6, 12, 50, 3, '#5a3a22'); R(c, 6, 30, 50, 3, '#5a3a22');
    [['#d7263d', 12], ['#2f6fd8', 14], ['#ffd23f', 10], ['#2fae6a', 13], ['#9a4fd0', 11], ['#ff9a2e', 12]].forEach(([col, w], i) => { R(c, 8 + i * 8, 15, 7, w + 3, col); R(c, 8 + i * 8, 15, 7, 1, 'rgba(255,255,255,0.35)'); });
    [['#ffffff', 16, 4], ['#2a2a3a', 14, 4], ['#d7263d', 16, 4]].forEach(([col, w, h], i) => { R(c, 8 + i * 17, 33 - h * 2 + 2, w, h * 2 - 2, col); });
    R(c, 140, 10, 28, 28, '#c9a050'); R(c, 142, 12, 24, 24, '#f4efe0');
    line(c, 154, 24, 154, 15, '#2a2a3a'); line(c, 154, 24, 160, 27, '#2a2a3a'); P(c, 154, 24, '#d7263d');
    R(c, 100, 12, 28, 20, '#2a1a10'); R(c, 102, 14, 24, 16, '#1b1218'); ctextC(c, 'FLUSH', 114, 17, '#ffd23f'); ctextC(c, 'CLUB', 114, 24, '#d7263d');
    planks(c, 70, '#4a2a3a', '#3a2030', '#5a3a4a', 8);
    for (let x = 6; x < SW; x += 24) R(c, x, 92, 10, 3, '#6a4a5a');
  }
  function flushDyn(c, t) {
    // hanging lamp + light cone over the table
    R(c, 95, 0, 2, 5, '#1a1a1a'); R(c, 82, 5, 28, 4, '#1f7a4a'); R(c, 82, 5, 28, 1, '#3fae7a'); R(c, 88, 9, 16, 2, '#fff4b0');
    c.globalAlpha = 0.10 + 0.02 * Math.sin(t * 5);
    for (let y = 11; y < 60; y++) { const w = 16 + (y - 11) * 1.1; R(c, Math.round(96 - w / 2), y, Math.round(w), 1, '#ffe9a8'); }
    c.globalAlpha = 1;
    motes(c, t, 8, 40, 150, 14, 56, '#ffe9a8');
  }
  function flushFg(c) {
    // oval card table
    R(c, 6, 54, 180, 16, '#1f7a4a'); R(c, 6, 54, 180, 1, '#3fae7a'); R(c, 16, 56, 160, 10, '#27905a');
    for (let x = 22; x < 170; x += 6) R(c, x, 61, 3, 1, 'rgba(255,255,255,0.25)');
    R(c, 6, 70, 180, 4, '#6b3f2a'); R(c, 6, 70, 180, 1, '#8a5a3a'); R(c, 8, 74, 176, 10, '#4a2c19'); R(c, 8, 74, 176, 1, '#5e3a24');
    R(c, 18, 84, 8, 16, '#3a2216'); R(c, 166, 84, 8, 16, '#3a2216');
    // deck pile + loose cards
    R(c, 54, 58, 10, 7, '#d7263d'); R(c, 55, 59, 8, 5, '#f4f1e8'); R(c, 56, 60, 6, 3, '#d7263d'); R(c, 54, 57, 10, 1, '#fff');
    R(c, 128, 60, 8, 5, '#ffffff'); R(c, 132, 61, 8, 5, '#f4f1e8'); P(c, 130, 62, '#d7263d'); P(c, 135, 63, '#2a2a3a');
  }
  function drawJug(c, x, y, tilt) {
    // x,y = top-left of an upright 12x18 water jug; tilt 0..1 shears the top toward the drinker (left)
    for (let j = 0; j < 18; j++) {
      const off = -Math.round(tilt * (17 - j) * 0.28);
      const neck = j < 5;
      const xx = x + off + (neck ? 3 : 0), w = neck ? 6 : 12;
      R(c, xx, y + j, w, 1, j > 6 ? '#8fd0ff' : '#cfe9ff');
      P(c, xx, y + j, '#e8f6ff'); P(c, xx + w - 1, y + j, '#6fa8d8');
    }
    R(c, x - 1 + Math.round(-tilt * 4.8), y - 3, 8, 3, '#2f6fd8');
    R(c, x + 10, y + 7, 3, 7, '#9fc4e0');
    if (!tilt) { R(c, x + 2, y + 9, 3, 6, '#ffffff'); }
  }
  function flushFgDyn(c, t) {
    drawJug(c, 90, 41, flushDraw.tilt);
    // a paper cup + a couple of ripple pixels
    R(c, 110, 54, 6, 6, '#ffffff'); R(c, 110, 54, 6, 1, '#cfe9ff'); R(c, 111, 59, 4, 1, '#c8c8d0');
    if (!flushDraw.tilt && Math.floor(t * 2) % 2) P(c, 95, 47, '#ffffff');
    if (flushDraw.tilt) { for (let i = 0; i < 3; i++) P(c, 84 - i * 2, 46 + (Math.floor(t * 10) + i) % 4, '#8fd0ff'); }
  }

  Art.registerScene('beckerHall',   { bgStatic: hallStatic,   bgDyn: hallDyn });
  Art.registerScene('beckerDinner', { bgStatic: dinnerStatic, bgDyn: dinnerDyn, fgStatic: dinnerFg, fgDyn: dinnerFgDyn });
  Art.registerScene('beckerDoor',   { bgStatic: doorStatic,   bgDyn: doorDyn });
  Art.registerScene('beckerRobert', { bgStatic: robertStatic, bgDyn: robertDyn, fgStatic: robertFg, fgDyn: robertFgDyn });
  Art.registerScene('beckerCloset', { bgStatic: closetStatic, bgDyn: closetDyn, fgStatic: closetFg });
  Art.registerScene('beckerFlush',  { bgStatic: flushStatic,  bgDyn: flushDyn,  fgStatic: flushFg, fgDyn: flushFgDyn });

  // =====================================================================
  //  PLAYING CARDS (drawn pixel by pixel)
  // =====================================================================
  const SUIT_PX = {
    hearts:   ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...', '.......'],
    diamonds: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
    spades:   ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', '...X...', '..XXX..'],
    clubs:    ['..XXX..', '..XXX..', 'XX.X.XX', 'XXXXXXX', 'XX.X.XX', '...X...', '..XXX..'],
  };
  const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const RANK_NAME = { A: 'ACE', J: 'JACK', Q: 'QUEEN', K: 'KING' };
  const DIG = {
    0: 'XXX|X.X|X.X|X.X|XXX', 1: '.X.|XX.|.X.|.X.|XXX', 2: 'XXX|..X|XXX|X..|XXX', 3: 'XXX|..X|XXX|..X|XXX', 4: 'X.X|X.X|XXX|..X|..X',
    5: 'XXX|X..|XXX|..X|XXX', 6: 'XXX|X..|XXX|X.X|XXX', 7: 'XXX|..X|.X.|.X.|.X.', 8: 'XXX|X.X|XXX|X.X|XXX', 9: 'XXX|X.X|XXX|..X|XXX',
  };
  function rankPx(c, rank, x, y, col, flip) {
    const glyphs = rank === '10' ? [DIG[1], DIG[0]] : /\d/.test(rank) ? [DIG[rank]] : null;
    if (glyphs) { glyphs.forEach((g, gi) => g.split('|').forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') P(c, x + gi * 4 + i, y + j, col); }))); }
    else ctext(c, rank, x, y, col);
  }
  function suitPx(c, suit, x, y, s, col) {
    SUIT_PX[suit].forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') R(c, x + i * s, y + j * s, s, s, col); }));
  }
  function drawCardFace(canvas, card) {
    canvas.width = 26; canvas.height = 36;
    const c = canvas.getContext('2d'), red = card.suit === 'hearts' || card.suit === 'diamonds', col = red ? '#d7263d' : '#1b1b2a';
    c.clearRect(0, 0, 26, 36);
    R(c, 1, 0, 24, 36, '#1b1218'); R(c, 0, 1, 26, 34, '#1b1218');
    R(c, 1, 1, 24, 34, '#fffdf4'); R(c, 1, 1, 24, 1, '#ffffff');
    rankPx(c, card.rank, 3, 3, col); suitPx(c, card.suit, 3, 10, 1, col);
    rankPx(c, card.rank, card.rank === '10' ? 15 : 19, 28, col); suitPx(c, card.suit, 15, 20, 1, col);
    suitPx(c, card.suit, 6, 12, 2, col);
    if (card.rank === 'J' || card.rank === 'Q' || card.rank === 'K') { c.globalAlpha = 0.9; R(c, 1, 1, 24, 1, '#ffd23f'); R(c, 1, 34, 24, 1, '#ffd23f'); R(c, 1, 1, 1, 34, '#ffd23f'); R(c, 24, 1, 1, 34, '#ffd23f'); c.globalAlpha = 1; }
  }

  // =====================================================================
  //  THE SCREEN
  // =====================================================================
  const loc = Game.location({
    id: 'becker', title: 'CARL BECKER HOUSE', sub: 'CORNELL UNIVERSITY · ITHACA, NY', music: 'becker',
    back: 'ithaca', backLabel: 'ITHACA', bg: ['#2a1710', '#1a0f12', '#0d0709'],
  });
  const dlg = loc.dialog, sceneEl = loc.scene;
  let run = null, roomEp = 0, extras = [], timers = [], busy = false, seats = {}, meCanvas = null;
  const meId = () => State.char.id;
  const meName = () => State.char.name;
  const guard = () => { const t = roomEp; return () => t !== roomEp; };
  const say = (n, t, o) => dlg.say(n, t, o);
  const narr = (t, o) => dlg.say('', t, o);
  const nameFor = (id) => (id === 'me' || id === meId()) ? meName() : Game.nameOf(id);
  const fgTop = () => sceneEl.appendChild(loc.fg);
  const sprOf = (id) => (id === 'me' ? 'me' : id);

  function addExtra(el) { sceneEl.appendChild(el); extras.push(el); return el; }
  function clearExtras() { extras.forEach((e) => e.remove()); extras = []; timers.forEach(clearTimeout); timers = []; }
  function goRoom(sceneName, music) {
    roomEp++; dlg.cancel(); clearExtras(); loc.clearActors(); busy = false; seats = {}; meCanvas = null;
    run = loc.setScene(sceneName);
    Music.play(music || 'becker');
  }
  const redraw = () => { if (run) run.draw(performance.now() / 1000); };
  function lockActs(on) { loc.actionsEl.querySelectorAll('button').forEach((b) => { if (b.id !== 'bkBack') b.disabled = on; }); }
  const talk = (canvas) => { if (!canvas) return; canvas.classList.remove('bk-talk'); void canvas.offsetWidth; canvas.classList.add('bk-talk'); };
  const meLabel = () => nameFor('me');

  const paintIcon = (rows, pal) => (canvas) => { const w = Math.max(...rows.map((r) => r.length)) + 2, g = K.grid(w, rows.length + 2); K.art(g, 1, 1, rows, pal); K.paint(canvas, K.outlined(g, K.OUTLINE)); };
  const IC = {
    dinner: paintIcon(['..XXXXXX..', '.XWWWWWWX.', 'XWRRYYRRWX', 'XWRYRRYRWX', 'XWWRRRRWWX', '.XWWWWWWX.', '..XXXXXX..'], { X: '#9aa0b4', W: '#f4f4f8', R: '#d7263d', Y: '#ffd23f' }),
    door:   paintIcon(['.XXXXXXXX.', '.XBBBBBBX.', '.XBBBBBBX.', '.XBBBBBBX.', '.XBBBBGBX.', '.XBBBBBBX.', '.XBBBBBBX.', 'XXXXXXXXXX'], { X: '#2c1a10', B: '#3a74b0', G: '#ffd23f' }),
    mop:    paintIcon(['.....B....', '.....B....', '.....B....', '.....B....', '..YYYYYYY.', '.YYYYYYYYY', '.Y.Y.Y.Y.Y'], { B: '#a87a48', Y: '#e0e0d0' }),
    card:   paintIcon(['.XXXXXXXX.', '.XWWWWWWX.', '.XWRWWRWX.', '.XRRRRRRX.', '.XWRRRRWX.', '.XWWRRWWX.', '.XWWWRWWX.', '.XXXXXXXX.'], { X: '#1b1218', W: '#fffdf4', R: '#d7263d' }),
    back:   paintIcon(['..X.....', '.XX.....', 'XXXXXXXX', '.XX.....', '..X.....'], { X: '#ffd23f' }),
    matzah: paintIcon(['..WWW.WW...', '.WWDWWWDW..', '.WWWWWWWW..', 'GGGGGGGGGGG', 'XBBBBBBBBBX', '.XBBBBBBBX.', '..XXXXXXX..'], { X: '#4a6a98', B: '#cfe0f4', G: '#e8b84a', W: '#f4e6c0', D: '#c9a868' }),
    party:  paintIcon(['.XXXXXXXX.', '.XWWWWWWX.', '..XRRRRX..', '..XRRRRX..', '..XRRRRX..', '...XRRX...', '...XXXX...'], { X: '#7a1020', W: '#ffffff', R: '#d7263d' }),
    talk:   paintIcon(['.XXXXXXXX.', 'XWWWWWWWWX', 'XWXWXWXWWX', 'XWWWWWWWWX', '.XXXWXXXX.', '...XWX....', '....X.....'], { X: '#9aa0b4', W: '#ffffff' }),
    knock:  paintIcon(['..XXXXXX..', '.XBBBBBBX.', 'XBBBBBBBBX', 'XBBFFBBBBX', 'XBFFFFBBBX', 'XBBFFBBBBX', '.XBBBBBBX.'], { X: '#2c1a10', B: '#3a74b0', F: '#f0cba4' }),
  };
  const backAct = { id: 'bkBack', label: '◀ BACK TO THE HALL', sub: 'THE LOBBY', icon: IC.back, onClick: () => { Music.sfx('drop'); enterHall(false); } };

  loc.onLeave(() => { roomEp++; clearExtras(); run = null; busy = false; seats = {}; });

  // =====================================================================
  //  HALL
  // =====================================================================
  function robertMode() {
    if (Game.isRobert()) return 'own';
    if (Game.meta.dead.robert) return 'dead';
    if (Game.meta.unlocked.robert) return 'open';
    return 'locked';
  }
  const HALL_LINES = {
    res1: ['HEY! WELCOME TO CARL BECKER HOUSE. DINNER IS AT SIX. THERE IS ALWAYS PASTA.', 'THIS IS THE BEST HOUSE ON WEST CAMPUS. DO NOT ASK THE OTHER HOUSES.', 'THE FIREPLACE ONLY WORKS ON THURSDAYS. IT IS ALWAYS THURSDAY IN HERE.'],
    res2: ['YO. FLUSH STARTS WHENEVER SOMEONE FINDS THE CARDS. THE CARDS ARE ALWAYS MISSING.', 'IF YOU SEE THE JANITOR, ASK HIM ABOUT THE WEATHER. SIT DOWN FIRST.', 'I HAVE LIVED HERE TWO YEARS. I STILL GET LOST IN THE BASEMENT.'],
    res3: ['HI! ARE YOU WITH THE TRADERS? THE ONE WITH THE BEARD IS VERY LOUD.', 'THE COUCH IS FREE. THE COUCH IS ALWAYS FREE. THE COUCH KNOWS EVERYTHING.', 'YOU HAVE TO TRY HOUSE DINNER. I MEAN IT. I WILL STAND HERE UNTIL YOU DO.'],
  };
  function enterHall(first) {
    goRoom('beckerHall', 'becker');
    const resId = pick(['res1', 'res2', 'res3']);
    loc.actor(resId, 68, 56); loc.plate(Game.nameOf(resId), 68, 49);
    meCanvas = loc.actor('me', 28, 56);
    fgTop();
    const rm = robertMode();
    const rl = { own: ['YOUR ROOM', 'HOME SWEET HOME'], dead: ["ROBERT'S EMPTY ROOM", 'A QUIET DOOR'], open: ["ROBERT SHURE'S ROOM", 'DROP IN ON ROBERT'], locked: ['??? A LOCKED DOOR', 'SOMEONE IS IN THERE'] }[rm];
    loc.actions([
      { id: 'bkDinner', label: 'HOUSE DINNER', sub: 'WHOLE HOUSE · +6 LBS A HELPING', icon: IC.dinner, onClick: enterDinner },
      { id: 'bkRobert', label: rl[0], sub: rl[1], icon: IC.door, onClick: enterRobert },
      { id: 'bkCloset', label: 'JANITOR CLOSET', sub: 'THERE IS A GUY IN THERE', icon: IC.mop, onClick: enterCloset },
      { id: 'bkFlush',  label: 'FLUSH', sub: 'CARDS + WATER · A QUEEN IS 12 GULPS', icon: IC.card, onClick: enterFlush },
    ]);
    let lines = HALL_LINES[resId].slice();
    if (rm === 'locked') lines.push('THE BLUE DOOR? THAT IS ROBERT SHURE. HE LIVES HERE. HE IS... GRUMPY. NOBODY EVER SEES HIM. WHY NOT KNOCK?');
    if (rm === 'dead') lines.push('...THE BLUE DOOR IS QUIET NOW. WE LEAVE THE LIGHT ON.');
    say(Game.nameOf(resId), first === false ? pick(lines) : (rm === 'locked' ? lines[lines.length - 1] : pick(lines)), { wait: false });
  }
  loc.onEnter(() => enterHall(true));

  // =====================================================================
  //  HOUSE DINNER
  // =====================================================================
  const FOOD = {
    frankie: ['THIS PASTA IS... ACTUALLY GOOD. WHO COOKED?', 'IN HONG KONG WE WOULD ADD CHILI OIL TO THIS. DO NOT TELL JESS.', 'I WATCHED THE MARKETS ALL DAY. I HAVE EARNED SECONDS.'],
    rosh:    ['NO ONE TOUCH THE GARLIC BREAD. IT IS MINE.', 'MY MOTHER WOULD SAY THIS NEEDS MORE SPICE. BUT SHE WOULD EAT IT.', 'EAT, EAT! THERE IS PLENTY!'],
    matt:    ['IS THERE A THIRD HELPING, OR IS THAT A MYTH?', 'THIS IS WHY I CAME TO COLLEGE.', 'USA! USA! ...FOR PASTA.'],
    ludwig:  ['AT HOME WE WOULD HAVE THIS WITH LINGONBERRIES.', 'IT IS VERY COLD OUT. PASTA IS THE ANSWER.', 'THIS IS VERY GOOD. WE SAY: "GOTT!"'],
    robert:  ['FOOD DOES NOT HURT. THIS IS MY FAVORITE THING ABOUT FOOD.', 'I HAVE A SPREADSHEET FOR THE PORTIONS. I AM UNDER BUDGET.', 'PLEASE PASS THE BREAD. NOT THE WATER. NEVER THE WATER.'],
    res1:    ['THIS IS THE BEST MEAL OF THE WEEK. EVERY WEEK.', 'THE SECRET IS A LOT OF BUTTER. DO NOT ASK HOW MUCH.'],
    res2:    ['SOMEONE LEFT A BOWL OF MATZAH BALLS ON THE TABLE. THEY ARE AMAZING. NOBODY ADMITS TO IT.', 'WHO IS THAT? OH, THE TRADERS. HI TRADERS!'],
    res3:    ['I HAVE EATEN HERE 300 TIMES AND I REGRET NOTHING.', 'TWELVE PEOPLE AT A TABLE FOR EIGHT. THIS IS COMMUNITY.'],
  };
  function sizeLine(speaker) {
    const f = Game.fatLevel(), n = meName();
    if (f >= 5) return pick([`...${n}? THE TABLE IS CREAKING. IS THE TABLE OKAY?`, `WE HAVE ORDERED A SECOND POT OF PASTA. JUST FOR ${n}.`, `${n} HAS BECOME A LOAD-BEARING MEMBER OF THIS HOUSE.`, 'SOMEONE CHECK THE CHAIR. THE CHAIR IS CRYING.']);
    if (f >= 4) return pick([`${n}, THAT IS A SERIOUS AMOUNT OF PASTA. I RESPECT IT.`, `IS ${n} EATING FOR THREE? FOUR?`, 'DO NOT STAND BETWEEN ' + n + ' AND THE GARLIC BREAD.']);
    return pick([`WOW, ${n}. THAT IS A LOT OF PASTA.`, `${n} IS ON FIRE TONIGHT. SOMEBODY BRING MORE BREAD.`, `NICE APPETITE, ${n}!`]);
  }
  function enterDinner() {
    goRoom('beckerDinner', 'becker');
    const crew = Game.crew(), me = meId();
    const others = crew.filter((i) => i !== me);
    const order = [others[0], 'res1', others[1], 'me', 'res2', others[2], 'res3'];
    if (others[3]) order.push(others[3]);
    const n = order.length, sp = n >= 8 ? 22 : 26, x0 = Math.floor((SW - (24 + (n - 1) * sp)) / 2);
    order.forEach((id, i) => { if (id !== 'me') seats[id] = loc.actor(id, x0 + i * sp, 24); });
    const mi = order.indexOf('me'); meCanvas = loc.actor('me', x0 + mi * sp, 24); seats.me = meCanvas;
    fgTop();
    setDinnerActs();
    narr('PASTA NIGHT AT CARL BECKER HOUSE. THE WHOLE HOUSE IS HERE, AND SOMEONE ALREADY STOLE THE GARLIC BREAD.', { wait: false });
  }
  function setDinnerActs() {
    loc.actions([
      { id: 'bkEat', label: 'EAT DINNER', sub: '+6 LBS PER HELPING · PASTA NIGHT', icon: IC.dinner, onClick: eatDinner },
      backAct,
    ]);
  }
  async function eatDinner() {
    if (busy) return; busy = true; lockActs(true);
    const stale = guard();
    const c = meCanvas;
    c.classList.add('bk-chew'); Music.sfx('chew');
    await wait(Game.reduceMotion ? 100 : 520); if (stale()) return;
    Music.sfx('chew'); Game.paintPlayer(c, { mood: 'yum' });
    await wait(Game.reduceMotion ? 100 : 520); if (stale()) return;
    c.classList.remove('bk-chew');
    Game.addWeight(6);
    Game.paintPlayer(c, {});
    const ids = Object.keys(seats).filter((k) => k !== 'me');
    const sp = pick(ids);
    const line = (Game.fatLevel() >= 3 && Math.random() < 0.6) ? sizeLine(sp) : pick(FOOD[sp] || FOOD.res1);
    talk(seats[sp]);
    await say(nameFor(sp), line); if (stale()) return;
    busy = false; lockActs(false);
  }

  // =====================================================================
  //  ROBERT'S DOOR / ROOM
  // =====================================================================
  function enterRobert() {
    const rm = robertMode();
    if (rm === 'locked') return knockScene();
    showRoom(rm);
  }
  async function knockScene() {
    goRoom('beckerDoor', 'becker'); doorOpen = false; redraw();
    meCanvas = loc.actor('me', 38, 56); fgTop();
    const stale = guard();
    loc.actions([
      { id: 'bkKnock', label: 'KNOCK ON THE DOOR', sub: 'TWO KNOCKS, AS THE SIGN SAYS', icon: IC.knock, onClick: doKnock },
      backAct,
    ]);
    narr("A BLUE DOOR AT THE END OF THE HALL. A TAPED SIGN: 'R. SHURE — STUDYING. KNOCK TWICE.' A LINE OF LIGHT GLOWS UNDER IT.", { wait: false });

    async function doKnock() {
      if (busy) return; busy = true; lockActs(true);
      Music.sfx('knock'); await wait(380); if (stale()) return; Music.sfx('knock');
      await wait(Game.reduceMotion ? 100 : 700); if (stale()) return;
      await say('???', '(MUFFLED) ...WHO IS IT?'); if (stale()) return;
      await say(meName(), `IT'S ${meName()}. FROM THE CREW.`); if (stale()) return;
      await say('???', '(MUFFLED) ONE MOMENT. I AM IN THE MIDDLE OF A PROBLEM SET. THE PROBLEM IS WINNING.'); if (stale()) return;
      Music.sfx('door'); doorOpen = true; redraw();
      const rob = loc.actor('robert', 82, 34); loc.plate('ROBERT', 82, 27); fgTop();
      await wait(Game.reduceMotion ? 100 : 500); if (stale()) return;
      await say('ROBERT', 'OH. HELLO. I AM ROBERT. ROBERT SHURE. I LIVE HERE. I AM FROM ISRAEL. I AM... A LITTLE UPSET. IT IS NOT YOU. PROBABLY.'); if (stale()) return;
      await say('ROBERT', 'I HEARD YOU AND YOUR FRIENDS ARE... TRADING THINGS? AND PARTYING? CAN I JOIN YOUR CREW? I AM VERY RELIABLE. I AM ALSO VERY ANNOYED, BUT RELIABLE.'); if (stale()) return;
      await say('ROBERT', 'BUT YOU SHOULD KNOW. I CANNOT DRINK ANYTHING. EVEN WATER HURTS MY STOMACH.'); if (stale()) return;
      Game.paintChar(rob, 'robert', false, 'squeal'); Music.sfx('squeal');
      await say('ROBERT', 'EEEE! SORRY. EVEN THINKING ABOUT IT.'); if (stale()) return;
      Game.paintChar(rob, 'robert');
      await say('ROBERT', 'AND IF I DRINK A BEER... I WILL NOT SURVIVE. I HAVE A DOCTOR\'S NOTE. ALSO I MISS EVERY SHOT AT BEER PONG. EVERY ONE.'); if (stale()) return;
      await say(meName(), 'NO BEER FOR ROBERT. GOT IT. WELCOME TO THE CREW.'); if (stale()) return;
      Game.unlockRobert();
      Music.sfx('fanfare'); Game.banner('NEW TRADER UNLOCKED: ROBERT', 'mass');
      const pop = document.createElement('div'); pop.className = 'bk-pop';
      pop.innerHTML = '<b>ROBERT SHURE JOINED YOUR CREW!</b><small>FIND HIM ON THE TITLE SCREEN</small>'; addExtra(pop);
      talk(rob);
      await wait(Game.reduceMotion ? 600 : 2600); if (stale()) return;
      pop.remove();
      await say('ROBERT', 'COME IN, COME IN. IT IS SMALL, BUT IT HAS EXCELLENT WI-FI.'); if (stale()) return;
      showRoom('open');
    }
  }
  const ROB_LINES = [
    'THE DINING HALL RAN OUT OF PASTA AT 6:05. SIX OH FIVE. I AM NOT OKAY.',
    'SOMEONE PLAYED MUSIC AT 2 AM. I KNOW IT WAS 2 AM BECAUSE I WAS AWAKE. FURIOUS.',
    'PEOPLE BORROW MY STAPLER. NOBODY RETURNS A STAPLER. THAT IS HOW CIVILIZATIONS FALL.',
    'THE THERMOSTAT IS EITHER THE SURFACE OF THE SUN OR SIBERIA. NOTHING IN BETWEEN. I HAVE WRITTEN A LETTER.',
    'MY PROBLEM SET IS DUE AT NINE. IT IS 8:58. THE PROBLEM SET KNOWS WHAT IT DID.',
    'THE HALL SMELLS LIKE BEER AGAIN. I CAN SMELL IT THROUGH THE DOOR. THROUGH TWO DOORS.',
    'QUIET HOURS ARE QUIET HOURS. THEY ARE IN THE RULES. I HAVE LAMINATED THE RULES.',
    'THE SNOW IS UP TO MY KNEES AND SOMEBODY BORROWED THE SHOVEL. SOMEBODY ALWAYS BORROWS.',
    'THE LAUNDRY TAKES FORTY MINUTES. SOMEONE TOOK MY SOCKS OUT AT MINUTE THIRTY-NINE.',
    'PLEASE, DO NOT OFFER ME A BEER. I WILL BE VERY DEAD. THIS IS NOT A FIGURE OF SPEECH. I AM ALSO UPSET ABOUT THAT.',
    'NOBODY ASKS HOW I AM. I AM UPSET. THANK YOU FOR ASKING. I WILL NOW TELL YOU FOR TWENTY MINUTES.',
  ];
  const MATZAH_LINES = [
    "MY BUBBE'S RECIPE. DO NOT ASK FOR THE RECIPE. SHE WILL KNOW.",
    'FLUFFY, NOT SINKERS. THIS IS THE ONE THING I AM NOT UPSET ABOUT.',
    'TAKE TWO! NO. TAKE ONE. I NEED THE OTHER. IT IS FOR MY SOUP. THE SOUP IS ALSO FOR ME.',
    'THE BALLS ARE FINE. THE BROTH IS... DO NOT TELL MY STOMACH THE BROTH IS THERE.',
  ];
  async function showRoom(mode) {
    roomMode = mode; goRoom('beckerRobert', 'becker');
    const stale = guard();
    let rob = null;
    if (mode === 'open') { rob = loc.actor('robert', 100, 28); loc.plate('ROBERT', 100, 21); }
    meCanvas = loc.actor(mode === 'own' ? 'me' : 'me', mode === 'own' ? 100 : 58, mode === 'own' ? 28 : 56);
    fgTop();
    let acts;
    if (mode === 'open') {
      acts = [
        { id: 'bkTalkR', label: 'TALK TO ROBERT', sub: 'HE IS UPSET. VERY UPSET.', icon: IC.talk, onClick: async () => { if (busy) return; busy = true; lockActs(true); talk(rob); await say('ROBERT', pick(ROB_LINES)); if (stale()) return; busy = false; lockActs(false); } },
        { id: 'bkMatzah', label: 'EAT A MATZAH BALL', sub: "ROBERT'S SOUP · NOT A DRINK · +4 LBS", icon: IC.matzah, onClick: async () => { if (busy) return; busy = true; lockActs(true); Music.sfx('chew'); await wait(Game.reduceMotion ? 50 : 500); if (stale()) return; Music.sfx('chew'); Game.addWeight(4); Game.paintPlayer(meCanvas, { mood: 'yum' }); talk(rob); await say('ROBERT', pick(MATZAH_LINES)); if (stale()) return; Game.paintPlayer(meCanvas, {}); busy = false; lockActs(false); } },
        backAct,
      ];
      await say('ROBERT', pick(['OH! HELLO AGAIN. PLEASE, SIT. NOT ON THE BED. THE BED IS A COUNTRY.', 'WELCOME BACK! I WAS JUST STUDYING. AGAIN.', 'HELLO! I HAVE MATZAH BALLS. THEY ARE NOT DRINKS. I CHECKED. TWICE.']), { wait: false });
    } else if (mode === 'own') {
      acts = [
        { id: 'bkStudy', label: 'STUDY', sub: 'A COZY EVENING IN', icon: IC.talk, onClick: async () => { if (busy) return; busy = true; lockActs(true); await say('ROBERT', pick(['I AM VERY GOOD AT STUDYING. THIS IS MY ONLY SKILL AT PARTIES.', 'THE LAPTOP SAYS I HAVE 47 UNREAD EMAILS. I HAVE 47 ANSWERS.', 'WHEN YOU CANNOT DRINK ANYTHING, YOU GET A LOT OF STUDYING DONE.', 'MY ROOM. MY BED. MY SPREADSHEET OF THINGS I CANNOT DRINK.'])); if (stale()) return; busy = false; lockActs(false); } },
        backAct,
      ];
      await say('ROBERT', 'HOME SWEET HOME. NO BEER IN HERE. NO WATER IN HERE. JUST ME AND MY COMPLAINTS.', { wait: false });
    } else {
      acts = [
        { id: 'bkRespects', label: 'PAY YOUR RESPECTS', sub: 'A CANDLE, A PHOTO, A LAPTOP', icon: IC.talk, onClick: async () => {
          if (busy) return; busy = true; lockActs(true);
          for (const t of ['THE CANDLE FLICKERS NEXT TO A FRAMED PHOTO OF ROBERT, SCOWLING AT THE CAMERA. HE LOOKS SO PROUD OF IT.', "THE LAPTOP SAYS: 'PROBLEM SET 4 — DONE.' HE WAS ALWAYS EARLY.", 'HIS TINY GLASSES SIT ON THE DESK. SOMEWHERE, A BEER IS FINALLY BEING DRUNK IN PEACE.', 'YOU WHISPER: "SORRY ABOUT THE BEER."']) { await narr(t); if (stale()) return; }
          busy = false; lockActs(false);
        } },
        backAct,
      ];
      await narr('THE ROOM IS QUIET. THE BED IS MADE. A CANDLE BURNS ON THE DESK.', { wait: false });
    }
    if (!stale()) loc.actions(acts);
  }

  // =====================================================================
  //  JANITOR CLOSET
  // =====================================================================
  const WEATHER = [
    'WEATHER, MAN. IT IS SOMETHING, HUH. LAST WEEK IT SNOWED SO HARD THE SNOW HAD SNOW.',
    'THE WIND OFF THE LAKE... SHE GOES RIGHT THROUGH YOUR COAT. RIGHT THROUGH YOUR SOUL.',
    'GORGES GON\' BE GORGES. THAT IS WHAT MY GRANDPA USED TO SAY ABOUT THE WEATHER.',
    'I CAN FEEL A FRONT COMING IN. EITHER A FRONT OR LUNCH. HARD TO TELL.',
    'FORECAST SAID SUNNY. THEN IT SNOWED. THEN IT RAINED. THEN IT WAS SUNNY AGAIN. ITHACA.',
    'MY KNEE DOES THE WEATHER REPORT. TODAY IT SAYS: "MEH."',
    'YOU KNOW WHAT I LIKE? WHEN IT\'S COLD OUTSIDE AND WARM IN HERE. THE CLOSET IS WARM. IT IS THE BEST ROOM.',
  ];
  const SIGNATURE = "HEY MAN, I HEARD IT'S GETTING WARM OUT THERE.";
  function enterCloset() {
    goRoom('beckerCloset', 'closet');
    const stale = guard();
    meCanvas = loc.actor('me', 26, 48);
    const bry = loc.actor('bryen', 94, 46); loc.plate('BRYEN', 94, 39);
    fgTop();
    let last = -1;
    const weather = () => { let i; do { i = Math.floor(Math.random() * WEATHER.length); } while (i === last); last = i; return WEATHER[i]; };
    async function chat(greeting) {
      if (busy) return; busy = true; lockActs(true);
      talk(bry);
      await say('BRYEN', greeting || weather()); if (stale()) return;
      talk(bry);
      await say('BRYEN', weather()); if (stale()) return;
      Music.sfx('select'); talk(bry);
      await say('BRYEN', SIGNATURE); if (stale()) return;
      busy = false; lockActs(false);
    }
    loc.actions([
      { id: 'bkTalkB', label: 'TALK TO BRYEN', sub: 'HE HAS OPINIONS ABOUT THE WEATHER', icon: IC.talk, onClick: () => chat() },
      backAct,
    ]);
    chat("OH, HEY. DIDN'T SEE YOU THERE. I WAS JUST LEANING ON THE MOP.");
  }

  // =====================================================================
  //  FLUSH
  // =====================================================================
  let fl = null;
  const SQ = ['EEEEEEEK!', 'SQUEEEE!', 'MY STOMACH!!', 'OWWWIE!', 'EEEE! EEEE!'];
  const cardVal = (r) => (r === 'A' ? 1 : r === 'J' ? 11 : r === 'Q' ? 12 : r === 'K' ? 13 : parseInt(r, 10));
  const DONE_TOTAL = 13, MAX_CARDS = 3;           // done = 2 cards adding up to 13+, or any 3 cards
  const isDone = (cards, total) => cards >= MAX_CARDS || (cards >= 2 && total >= DONE_TOTAL);
  function newDeck() {
    const d = [];
    SUITS.forEach((s) => RANKS.forEach((r) => d.push({ rank: r, suit: s })));
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }

  // little status chip under each seat: three pips (cards drawn) + running gulp total
  function makeChip(cx) {
    const d = document.createElement('div'); d.className = 'bk-chip';
    d.style.left = (cx / SW * 100) + '%';
    d.innerHTML = '<span class="pips"><i></i><i></i><i></i></span><b>0</b>';
    return addExtra(d);
  }
  function paintChip(id) {
    const ch = fl.chips[id];
    ch.classList.toggle('done', !!fl.done[id] && !fl.left[id]);
    ch.classList.toggle('left', !!fl.left[id]);
    ch.querySelectorAll('i').forEach((p, k) => p.classList.toggle('on', k < fl.cards[id]));
    ch.querySelector('b').textContent = fl.left[id] ? 'LEFT' : String(fl.gulps[id]);
  }

  function enterFlush() {
    goRoom('beckerFlush', 'flush');
    flushDraw.tilt = 0;
    const crew = Game.crew(), n = crew.length, sp = n >= 5 ? 34 : 40, x0 = Math.round(96 - 12 - (n - 1) * sp / 2);
    const plates = {}, chips = {}, xs = {};
    crew.forEach((id, i) => { xs[id] = x0 + i * sp; if (id !== meId()) seats[id] = loc.actor(id, xs[id], 18); });
    meCanvas = loc.actor('me', xs[meId()], 18); seats[meId()] = meCanvas;
    crew.forEach((id) => { plates[id] = loc.plate(nameFor(id), xs[id], 12); chips[id] = makeChip(xs[id] + 12); });
    fgTop();
    const me = meId(), start = crew.indexOf(me);
    const order = crew.slice(start).concat(crew.slice(0, start));
    fl = { crew, plates, chips, xs, order, deck: newDeck(), turn: 0, cards: {}, gulps: {}, done: {}, left: {}, over: false, endNow: false, soberNoted: false, wake: null };
    crew.forEach((id) => { fl.cards[id] = 0; fl.gulps[id] = 0; fl.done[id] = false; fl.left[id] = false; paintChip(id); });
    flushActs(false, true);
    const stale = guard(), mine = fl;
    (async () => {
      await narr('RULES OF FLUSH: TAKE TURNS DRAWING A CARD, THEN DRINK THAT MANY GULPS OF WATER. ACE IS 1, JACK 11, QUEEN 12, KING 13.'); if (stale() || fl !== mine) return;
      await narr('TWO CARDS ADDING UP TO 13 OR MORE, OR THREE CARDS, AND YOU ARE DONE. THE CHIPS BELOW SHOW CARDS DRAWN AND GULPS. ' + (crew.includes('robert') ? 'ROBERT WILL TAKE ONE GULP AND RUN. ' : '') + 'WHEN EVERYONE IS DONE, WE PARTY.'); if (stale() || fl !== mine) return;
      flushLoop(stale, mine);
    })();
  }
  function flushActs(canDraw, intro) {
    loc.actions([
      { id: 'bkDraw', label: canDraw ? 'DRAW A CARD' : (intro ? 'GET READY…' : '…WAITING'), sub: canDraw ? 'YOUR TURN · DRINK WHAT IT SAYS' : 'OTHERS ARE DRAWING', icon: IC.card, disabled: !canDraw, onClick: () => { if (fl && fl.wake) { const w = fl.wake; fl.wake = null; w(); } } },
      backAct,
    ]);
  }
  function setTurn(id) { fl.crew.forEach((c) => fl.plates[c].classList.toggle('bk-turn', c === id)); }
  function showCard(card) {
    sceneEl.querySelectorAll('.bk-card').forEach((e) => e.remove());
    const cv = document.createElement('canvas'); cv.className = 'bk-card' + (cardVal(card.rank) >= 11 ? ' big' : '');
    drawCardFace(cv, card); addExtra(cv); return cv;
  }
  const hideCard = () => sceneEl.querySelectorAll('.bk-card').forEach((e) => e.remove());
  const rankName = (r) => RANK_NAME[r] || r;

  async function flushLoop(stale, mine) {
    const dead = () => stale() || fl !== mine;
    while (!mine.over) {
      if (mine.crew.every((id) => mine.done[id])) { await finishRound(mine, dead); return; }
      let id;
      do { id = mine.order[mine.turn % mine.order.length]; mine.turn++; } while (mine.done[id]);
      setTurn(id);
      if (id === meId()) {
        flushActs(true);
        await new Promise((res) => { mine.wake = res; });
        if (dead()) return;
        flushActs(false);
      } else {
        await wait(Game.reduceMotion ? 150 : 900); if (dead()) return;
      }
      await drawFor(id, mine, dead); if (dead()) return;
      if (mine.endNow) { await finishRound(mine, dead); return; }
    }
  }

  async function drawFor(id, mine, dead) {
    if (!mine.deck.length) mine.deck = newDeck();
    const card = mine.deck.pop(), val = cardVal(card.rank), nm = nameFor(id), c = seats[id], rob = id === 'robert';
    mine.cards[id]++; paintChip(id);
    Music.sfx('card'); showCard(card); talk(c);
    const big = val >= 11;
    if (big) {
      Music.sfx('fanfare');
      const ban = document.createElement('div'); ban.className = 'bk-flushbanner'; ban.textContent = 'FLUSH!'; addExtra(ban); timers.push(setTimeout(() => ban.remove(), 1300));
    }
    await narr(`${nm} DRAWS THE ${rankName(card.rank)} OF ${card.suit.toUpperCase()}.${rob ? '' : ` ${val} GULP${val === 1 ? '' : 'S'} OF WATER!`}`, { wait: false }); if (dead()) return;
    await wait(Game.reduceMotion ? 250 : (big ? 1200 : 800)); if (dead()) return;
    hideCard();
    if (rob) return robertFlees(id, mine, dead);
    await gulps(id, val, mine, dead);
  }

  function quickSqueal(id, canvas) {
    Music.sfx('squeal');
    const isMe = id === meId();
    if (isMe) Game.paintPlayer(canvas, { mood: 'squeal' }); else Game.paintChar(canvas, 'robert', false, 'squeal');
    canvas.classList.add('shake');
    const b = document.createElement('div'); b.className = 'fx-bubble squeal'; b.textContent = pick(SQ);
    b.style.left = ((parseFloat(canvas.style.getPropertyValue('--x')) + 12) / 192 * 100) + '%'; b.style.top = '4%';
    addExtra(b); timers.push(setTimeout(() => b.remove(), 900));
    return wait(Game.reduceMotion ? 120 : 460).then(() => {
      canvas.classList.remove('shake');
      if (isMe) Game.paintPlayer(canvas, {}); else Game.paintChar(canvas, 'robert');
    });
  }

  async function gulps(id, n, mine, dead) {
    const c = seats[id], isMe = id === meId(), nm = nameFor(id);
    if (isMe && State.drunk <= 0 && !mine.soberNoted) {
      mine.soberNoted = true;
      await narr('YOU ARE ALREADY PERFECTLY SOBER. NO HARM IN HYDRATING. JUST FOR FUN!', { wait: false }); if (dead()) return;
      await wait(Game.reduceMotion ? 100 : 700); if (dead()) return;
    }
    // big cards drink faster so a king does not take all night
    const hold = n <= 4 ? 430 : Math.max(150, 430 - (n - 4) * 30), rest = n <= 4 ? 170 : Math.max(70, 170 - (n - 4) * 12);
    for (let i = 1; i <= n; i++) {
      flushDraw.tilt = 1; redraw();
      c.classList.remove('tilt'); void c.offsetWidth; c.classList.add('tilt');
      Music.sfx('gulp');
      narr(`${nm}: GULP ${i} / ${n}`, { wait: false });
      if (isMe) Game.addDrunk(-1);
      mine.gulps[id]++; paintChip(id);
      await wait(Game.reduceMotion ? 60 : hold); if (dead()) return;
      flushDraw.tilt = 0; redraw();
      await wait(Game.reduceMotion ? 30 : rest); if (dead()) return;
    }
    const done = isDone(mine.cards[id], mine.gulps[id]);
    if (done) { mine.done[id] = true; paintChip(id); }
    const after = isMe
      ? (State.drunk > 0 ? `YOU FEEL A LITTLE CLEARER. DRUNK: ${Math.round(State.drunk)}%.` : 'REFRESHING. VERY HYDRATED.')
      : pick([`${nm}: AAAH. HYDRATION.`, `${nm}: I CAN FEEL MY KIDNEYS THANKING ME.`, `${nm}: WATER IS UNDERRATED.`, `${nm}: GLUG GLUG GLUG. NAILED IT.`]);
    await narr(after + (done ? (isMe ? ' YOU ARE DONE!' : ' DONE FOR THE NIGHT!') : ''), { wait: false }); if (dead()) return;
    await wait(Game.reduceMotion ? 150 : 900);
  }

  function leaveSeat(id) {
    const c = seats[id], pl = fl.plates[id], dir = fl.xs[id] < 96 ? -1 : 1;
    c.style.transition = 'left 0.9s steps(9), opacity 0.9s steps(9)';
    void c.offsetWidth;
    c.style.left = `calc(${fl.xs[id] + dir * 120} * var(--u))`;
    c.style.opacity = '0';
    pl.style.transition = 'opacity 0.5s steps(5)'; pl.style.opacity = '0';
    return wait(Game.reduceMotion ? 100 : 950);
  }

  // Robert takes one gulp, his stomach says no, and he leaves the table (he does not die)
  async function robertFlees(id, mine, dead) {
    const c = seats[id], isMe = id === meId(), nm = nameFor(id);
    flushDraw.tilt = 1; redraw();
    c.classList.remove('tilt'); void c.offsetWidth; c.classList.add('tilt');
    Music.sfx('gulp');
    narr(isMe ? 'YOU TAKE ONE TINY GULP...' : `${nm} TAKES ONE TINY GULP...`, { wait: false });
    mine.gulps[id] = 1; paintChip(id);
    await wait(Game.reduceMotion ? 80 : 520); if (dead()) return;
    flushDraw.tilt = 0; redraw();
    await quickSqueal(id, c); if (dead()) return;
    await quickSqueal(id, c); if (dead()) return;
    await narr(isMe ? 'EEEEK! YOUR STOMACH! YOU STUMBLE AWAY FROM THE TABLE, CLUTCHING YOUR BELLY.' : 'EEEEK! HIS STOMACH! ROBERT STUMBLES AWAY FROM THE TABLE, CLUTCHING HIS BELLY.', { wait: false }); if (dead()) return;
    await leaveSeat(id); if (dead()) return;
    mine.left[id] = true; mine.done[id] = true; paintChip(id);
    if (isMe) mine.endNow = true;
    await wait(Game.reduceMotion ? 100 : 500);
  }

  async function finishRound(mine, dead) {
    mine.over = true; mine.crew.forEach((id) => mine.plates[id].classList.remove('bk-turn'));
    Music.sfx('win');
    const tally = mine.crew.map((id) => `${nameFor(id)} ${mine.gulps[id]}${mine.left[id] ? ' (LEFT)' : ''}`).join(' · ');
    const drinkers = mine.crew.filter((id) => !mine.left[id]);
    const top = Math.max(0, ...drinkers.map((id) => mine.gulps[id]));
    const winners = drinkers.filter((id) => mine.gulps[id] === top && top > 0).map(nameFor);
    await say('', `ROUND OVER! GULPS: ${tally}.${winners.length ? ` MOST WATER: ${winners.join(' & ')}.` : ''}`); if (dead()) return;
    loc.actions([
      { id: 'bkParty', label: 'PARTY AT LLENROC', sub: 'THE CREW IS READY', icon: IC.party, onClick: () => { Music.sfx('select'); Game.go('llenroc'); } },
      { id: 'bkAgain', label: 'PLAY AGAIN', sub: 'A FRESH DECK', icon: IC.card, onClick: () => { Music.sfx('select'); hideCard(); enterFlush(); } },
      backAct,
    ]);
    await say('', `${mine.endNow ? 'THE CREW FINISHES WITHOUT YOU. ' : ''}EVERYONE IS HYDRATED AND READY TO PARTY. NEXT STOP: LLENROC!`, { wait: false });
  }
})();
