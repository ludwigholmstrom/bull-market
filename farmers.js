/* Bull Market v1.1 — the Ithaca Farmers Market.
 *
 * Buy fresh goods from MR. KIM (shaky hands, calls out the total ONE DIGIT AT A TIME,
 * then yells "BAG!?"). Everything you buy, you eat or drink on the spot — and gain weight.
 * Robert Shure squeals on every liquid.
 *
 * This file also publishes `window.ShopKit` (pixel icons + the pixel sub-sandwich builder)
 * which wegmans.js reuses.
 */
(function () {
  'use strict';

  const K = Sprites.kit, { grid, put, box, row, art, outlined, paint } = K, OUT = K.OUTLINE;
  const H = Art.h, R = H.R, P = H.P, ctext = H.ctext, gtext = H.gtext, hash = H.hash, SW = H.SW, SH = H.SH;
  const State = Game.state;

  // =====================================================================
  //  ICONS (shared with Wegmans)
  // =====================================================================
  function milkGrid() {
    const g = grid(16, 22);
    box(g, 5, 0, 4, 2, '#2f6fd8'); box(g, 4, 1, 6, 1, '#2f6fd8'); put(g, 5, 0, '#6aa0ff');
    box(g, 5, 2, 4, 2, '#e8eefc');
    box(g, 1, 4, 12, 17, '#f6f9ff');
    box(g, 2, 4, 1, 17, '#ffffff'); box(g, 11, 4, 1, 17, '#dde6f6'); box(g, 12, 4, 1, 17, '#c3cfe6');
    row(g, 1, 12, 20, '#c3cfe6'); put(g, 1, 4, null); put(g, 12, 4, null);
    box(g, 13, 5, 3, 8, '#f6f9ff'); box(g, 14, 6, 1, 6, null); box(g, 13, 5, 3, 1, '#c3cfe6');
    box(g, 2, 10, 10, 8, '#2f6fd8'); box(g, 2, 10, 10, 1, '#5b95ff');
    gtext(g, 'M', 6, 12, '#ffffff'); put(g, 3, 11, '#ffffff'); put(g, 4, 11, '#ffffff'); put(g, 3, 16, '#ffffff'); put(g, 10, 16, '#ffffff');
    return outlined(g, OUT);
  }
  function cornGrid() {
    const g = grid(12, 15);
    art(g, 0, 0, [
      '...yyyyy....', '..yYyYyyy...', '..yyyyyyy...', '..yYyYyyy...', '..yyyyyyy...', '..yYyYyyy...',
      '.gyyyyyyyg..', '.ggyYyYyygg.', '.gggyyyyggg.', '.ggggyyyggg.', '..gggggggg..', '..gGgggGgg..',
      '...gggggg...', '....gGgg....', '.....gg.....',
    ], { y: '#ffd23f', Y: '#e8a400', g: '#3fae52', G: '#2a8a3f' });
    return outlined(g, OUT);
  }
  function donutsGrid() {
    const g = grid(22, 17);
    const donut = (cx, cy, rx, ry, seed) => {
      for (let y = 0; y < 17; y++) for (let x = 0; x < 22; x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        const hole = ((x + 0.5 - cx) / (rx * 0.36)) ** 2 + ((y + 0.5 - cy) / (ry * 0.42)) ** 2;
        if (hole <= 1) continue;
        let col = dy < -0.2 ? '#e6b87a' : '#c98a4a';
        if (dy > 0.55) col = '#a86a30';
        if (dy < 0.1 && hash(x * 7 + y * 13 + seed) > 0.6) col = hash(x + seed) > 0.5 ? '#ffffff' : '#f4d9a8';   // cinnamon sugar
        put(g, x, y, col);
      }
    };
    donut(11, 11.5, 10, 4.6, 1); donut(11, 6.2, 10, 4.6, 7);
    return outlined(g, OUT);
  }
  function cheddarGrid() {
    const g = grid(22, 16);
    for (let y = 6; y <= 13; y++) {
      const inset = y > 11 ? (y - 11) : 0;
      row(g, 1 + inset, 20 - inset, y, '#c0392b');
    }
    row(g, 2, 19, 6, '#e0584a'); box(g, 2, 7, 1, 5, '#e0584a'); box(g, 19, 8, 1, 4, '#8f2a1f');
    for (let y = 0; y < 12; y++) for (let x = 0; x < 22; x++) {
      const dx = (x + 0.5 - 11) / 10, dy = (y + 0.5 - 6) / 5;
      if (dx * dx + dy * dy <= 1) put(g, x, y, dy < -0.5 ? '#ffe27a' : '#ffcf47');
    }
    [[7, 4], [13, 6], [10, 8], [16, 5], [5, 7]].forEach(([x, y]) => { put(g, x, y, '#b36b00'); put(g, x + 1, y, '#e0a010'); });
    put(g, 6, 8, '#b36b00');
    return outlined(g, OUT);
  }
  function syrupGrid() {
    const g = grid(15, 21);
    box(g, 5, 0, 4, 3, '#7a3b12'); box(g, 5, 3, 4, 2, '#d98a2a');
    box(g, 2, 5, 10, 15, '#b5651d'); box(g, 3, 5, 1, 15, '#e0903a'); box(g, 11, 5, 1, 15, '#8a4a12');
    put(g, 2, 5, null); put(g, 11, 5, null); row(g, 2, 11, 19, '#8a4a12');
    box(g, 12, 6, 3, 5, '#b5651d'); box(g, 13, 7, 1, 3, null);
    box(g, 3, 10, 8, 7, '#f4e8c8');
    art(g, 5, 11, ['.X.X.', 'XXXXX', '.XXX.', '..X..', '..X..'], { X: '#c0392b' });
    return outlined(g, OUT);
  }
  function ciderGrid() {
    const g = grid(16, 22);
    box(g, 5, 0, 4, 3, '#2e9a6a'); put(g, 5, 0, '#58d19a');
    box(g, 5, 3, 4, 2, '#f0b84a');
    box(g, 1, 5, 12, 16, '#e8a83a'); box(g, 2, 5, 2, 16, '#ffd27a'); box(g, 11, 5, 2, 16, '#b87a1a');
    put(g, 1, 5, null); put(g, 12, 5, null); row(g, 1, 12, 20, '#b87a1a');
    box(g, 13, 6, 3, 7, '#e8a83a'); box(g, 14, 7, 1, 5, null);
    box(g, 2, 10, 10, 8, '#fff2d0');
    art(g, 4, 11, ['..gg....', '.rrrrrr.', 'rrwrrrrr', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..'], { r: '#d7263d', g: '#3fae52', w: '#ff8a8a' });
    return outlined(g, OUT);
  }
  function chipsGrid() {
    const g = grid(15, 21);
    box(g, 1, 2, 13, 17, '#e23b3b'); box(g, 2, 2, 2, 17, '#ff7a6a'); box(g, 12, 2, 2, 17, '#b32222');
    for (let x = 1; x < 14; x++) { put(g, x, 0, x % 2 ? '#c92a2a' : '#e23b3b'); put(g, x, 1, x % 2 ? '#e23b3b' : '#c92a2a'); put(g, x, 19, x % 2 ? '#c92a2a' : '#e23b3b'); put(g, x, 20, x % 2 ? '#e23b3b' : '#c92a2a'); }
    art(g, 4, 7, ['.yyyyy.', 'yyYyyyy', 'yyyyYyy', 'yYyyyyy', '.yyyyy.'], { y: '#ffd23f', Y: '#e0a800' });
    gtext(g, 'LAY', 3, 14, '#ffffff');
    return outlined(g, OUT);
  }
  function cookiesGrid() {
    const g = grid(22, 15);
    const cookie = (cx, cy, r, seed) => {
      for (let y = 0; y < 15; y++) for (let x = 0; x < 22; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (d <= r) put(g, x, y, d > r - 1.2 ? '#b97a35' : '#dcA35a'.toLowerCase());
      }
      for (let i = 0; i < 5; i++) { const a = hash(seed + i) * 6.28, rr = hash(seed + i * 3) * (r - 2); put(g, Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), '#4a2a16'); }
    };
    cookie(6, 9, 5.5, 3); cookie(15.5, 9, 5.5, 11); cookie(11, 5.5, 5.2, 19);
    return outlined(g, OUT);
  }
  function iceCreamGrid() {
    const g = grid(18, 17);
    box(g, 1, 0, 16, 3, '#7fd0ff'); box(g, 1, 0, 16, 1, '#bfe8ff'); row(g, 1, 16, 2, '#4aa3e0');
    for (let y = 3; y < 16; y++) { const ins = Math.floor((y - 3) / 5); row(g, 2 + ins, 15 - ins, y, (Math.floor((y - 3) / 2) % 2) ? '#ff9ad8' : '#fff4fb'); }
    box(g, 4, 6, 10, 6, '#fffaf0'); art(g, 6, 7, ['.pppp.', 'pwppwp', '.pppp.', '..pp..'], { p: '#ff7ac0', w: '#ffffff' });
    row(g, 3, 14, 15, '#c76aa0');
    return outlined(g, OUT);
  }
  function subIconGrid() {
    const g = grid(26, 12);
    box(g, 2, 7, 22, 3, '#e0a85a'); row(g, 3, 22, 10, '#b87a35');
    row(g, 1, 24, 6, '#58c25a'); row(g, 2, 23, 5, '#f29a9a'); row(g, 1, 24, 4, '#ffd23f'); row(g, 3, 22, 3, '#e23b3b');
    box(g, 3, 0, 20, 3, '#f0b86a'); row(g, 5, 20, 0, '#ffd899'); put(g, 8, 1, '#fff2c0'); put(g, 13, 1, '#fff2c0'); put(g, 18, 1, '#fff2c0');
    return outlined(g, OUT);
  }
  function bagGrid() {
    const g = grid(16, 18);
    box(g, 2, 3, 12, 14, '#c9a26a'); box(g, 2, 3, 2, 14, '#dcb97f'); box(g, 12, 3, 2, 14, '#a8824a');
    for (let x = 2; x < 14; x++) put(g, x, 2, x % 2 ? '#a8824a' : '#c9a26a');
    row(g, 3, 12, 1, '#a8824a'); box(g, 6, 7, 4, 4, '#2e9a6a');
    return outlined(g, OUT);
  }
  function crossGrid() {
    const g = grid(14, 14);
    for (let i = 2; i < 12; i++) { put(g, i, i, '#e23b3b'); put(g, i + 1, i, '#e23b3b'); put(g, 13 - i, i, '#e23b3b'); put(g, 12 - i, i, '#e23b3b'); }
    return outlined(g, OUT);
  }
  const ICONS = { milk: milkGrid, corn: cornGrid, donuts: donutsGrid, cheddar: cheddarGrid, syrup: syrupGrid, cider: ciderGrid, chips: chipsGrid, cookies: cookiesGrid, icecream: iceCreamGrid, sub: subIconGrid, bag: bagGrid, cross: crossGrid };
  const iconCache = {};
  const iconGrid = (id) => iconCache[id] || (iconCache[id] = ICONS[id]());
  function drawIcon(canvas, id) { paint(canvas, iconGrid(id)); canvas.style.setProperty('--w', canvas.width); }

  // ---------------------------------------------------------------
  // The pixel sub sandwich, built layer by layer (bottom -> top).
  //   subGrid('epic' | 'tiny', n)  -> grid with the first n layers stacked
  // ---------------------------------------------------------------
  const wave = (x, a, f) => Math.round(Math.sin(x * f) * a);
  const EPIC_W = 52;
  const EPIC = [
    { id: 'bun', h: 5, draw(g, y) {
      box(g, 5, y, 42, 4, '#e0a85a'); row(g, 7, 44, y + 4, '#b87a35'); put(g, 5, y, null); put(g, 46, y, null);
      for (let x = 8; x < 40; x += 4) put(g, x, y, '#f0c070'); box(g, 44, y + 1, 2, 3, '#c98d45'); } },
    { id: 'ham', h: 3, draw(g, y) {
      box(g, 2, y, 48, 3, '#f29a9a'); for (let x = 2; x < 50; x++) { if (x % 6 < 3) put(g, x, y + 2, '#d97070'); if (x % 4 === 0) put(g, x, y, '#ffc0c0'); } } },
    { id: 'salami', h: 3, draw(g, y) {
      box(g, 3, y, 46, 3, '#b5403a'); row(g, 3, 48, y + 2, '#8a2a26'); for (let x = 4; x < 48; x += 5) { put(g, x, y + 1, '#f3d3c0'); put(g, x + 2, y, '#f3d3c0'); } } },
    { id: 'cheese', h: 3, draw(g, y) {
      box(g, 3, y, 46, 2, '#ffd23f'); row(g, 3, 48, y, '#ffe27a');
      [3, 4, 12, 13, 25, 26, 38, 39, 48, 47].forEach((x) => put(g, x, y + 2, '#ffd23f')); put(g, 4, y + 2, '#e0a800'); put(g, 26, y + 2, '#e0a800'); } },
    { id: 'lettuce', h: 4, draw(g, y) {
      for (let x = 0; x < EPIC_W; x++) { const off = Math.max(0, 1 + wave(x, 1, 0.9)); for (let j = off; j < 4; j++) put(g, x, y + j, j === off ? '#8fe07a' : j === 3 ? '#3fae52' : '#58c25a'); } } },
    { id: 'tomato', h: 3, draw(g, y) {
      for (let s = 4; s < 46; s += 8) { box(g, s, y, 6, 3, '#e23b3b'); put(g, s + 1, y, '#ff7a6a'); put(g, s + 3, y + 1, '#ffd0a0'); put(g, s + 4, y + 1, '#ffd0a0'); row(g, s + 1, s + 4, y + 2, '#b32222'); } } },
    { id: 'onion', h: 2, draw(g, y) { for (let x = 4; x < 48; x += 4) box(g, x, y, 4, 2, (x / 4) % 2 ? '#b57ad6' : '#f0e0f8'); } },
    { id: 'pickle', h: 2, draw(g, y) { for (let x = 5; x < 46; x += 6) { box(g, x, y, 4, 2, '#6a9a2a'); put(g, x + 1, y, '#9ac84a'); } } },
    { id: 'sauce', h: 2, draw(g, y) { for (let x = 4; x < 48; x++) { put(g, x, y + (x % 4 < 2 ? 0 : 1), '#fff7e0'); if (x % 5 === 0) put(g, x, y + 1, '#ffd23f'); } } },
    { id: 'top', h: 7, draw(g, y) {
      const widths = [26, 34, 40, 44, 44, 44, 42];
      widths.forEach((w, r) => { const x0 = Math.round(26 - w / 2); row(g, x0, x0 + w - 1, y + r, r === 6 ? '#b87a35' : '#f0b86a'); if (r < 6) { put(g, x0 + 1, y + r, '#ffd899'); put(g, x0 + w - 2, y + r, '#d99a4a'); } });
      for (let i = 0; i < 16; i++) { const x = 10 + Math.floor(hash(i * 5) * 32), yy = y + 1 + Math.floor(hash(i * 9 + 1) * 4); put(g, x, yy, '#fff2c0'); } } },
  ];
  const TINY_W = 14;
  const TINY = [
    { id: 'bun', h: 2, draw(g, y) { box(g, 2, y, 10, 2, '#e0a85a'); row(g, 3, 10, y + 1, '#b87a35'); } },
    { id: 'ham', h: 1, draw(g, y) { row(g, 1, 12, y, '#f29a9a'); put(g, 12, y, '#d97070'); } },
    { id: 'leaf', h: 1, draw(g, y) { row(g, 5, 9, y, '#58c25a'); put(g, 5, y, '#8fe07a'); } },
    { id: 'top', h: 3, draw(g, y) { row(g, 4, 9, y, '#f0b86a'); row(g, 3, 10, y + 1, '#f0b86a'); row(g, 2, 11, y + 2, '#e0a050'); put(g, 6, y, '#fff2c0'); put(g, 9, y + 1, '#fff2c0'); } },
  ];
  const subDef = (kind) => (kind === 'epic' ? { L: EPIC, W: EPIC_W } : { L: TINY, W: TINY_W });
  function subGrid(kind, n) {
    const { L, W } = subDef(kind), total = L.reduce((s, l) => s + l.h, 0), g = grid(W, total + 2);
    let y = total + 1;
    for (let i = 0; i < Math.min(n == null ? L.length : n, L.length); i++) { y -= L[i].h; L[i].draw(g, y); }
    return outlined(g, OUT);
  }
  const subCount = (kind) => subDef(kind).L.length;
  function drawSub(canvas, kind, n) { paint(canvas, subGrid(kind, n)); canvas.style.setProperty('--w', canvas.width); }
  // take `k` of `bites` bites out of a finished sub (ragged bite edge, from the left)
  function chompSub(canvas, kind, bites, k) {
    drawSub(canvas, kind); const ctx = canvas.getContext('2d'), W = canvas.width, Hh = canvas.height, edge = Math.round(W * k / bites);
    for (let y = 0; y < Hh; y++) { const e = edge + Math.round(Math.sin(y * 1.7 + k) * 1.4); if (e > 0) ctx.clearRect(0, y, e, 1); }
  }
  window.ShopKit = { drawIcon, iconGrid, subGrid, subCount, drawSub, chompSub };
  // =====================================================================
  //  THE ROOM: stalls on the Ithaca waterfront
  // =====================================================================
  function heap(c, x, y, kind, seed) {
    if (kind === 'pumpkin') for (let i = 0; i < 3; i++) { const px = x + i * 7, py = y - 5 - (i % 2) * 3; R(c, px, py, 6, 5, '#f08a24'); R(c, px + 1, py - 1, 4, 1, '#f08a24'); R(c, px + 2, py, 1, 5, '#c96a10'); R(c, px + 4, py + 1, 1, 3, '#ffb45a'); R(c, px + 2, py - 2, 2, 1, '#3f8a3a'); }
    else if (kind === 'apple') for (let r = 0; r < 2; r++) for (let i = 0; i < 7 - r; i++) { const px = x + i * 4 + r * 2, py = y - 4 - r * 3; R(c, px, py, 4, 4, '#d7263d'); P(c, px + 1, py, '#ff7a7a'); P(c, px + 2, py - 1, '#3f8a3a'); }
    else if (kind === 'corn') for (let i = 0; i < 6; i++) { const px = x + i * 4; R(c, px, y - 9 - (i % 2), 3, 9 + (i % 2), '#ffd23f'); R(c, px, y - 3, 3, 3, '#3fae52'); P(c, px + 1, y - 7, '#e8a400'); }
    else if (kind === 'squash') for (let i = 0; i < 3; i++) { const px = x + i * 8, py = y - 6; R(c, px, py, 7, 6, i % 2 ? '#e8b830' : '#3f8a52'); R(c, px + 1, py - 1, 5, 1, i % 2 ? '#e8b830' : '#3f8a52'); P(c, px + 2, py + 1, '#ffffff'); }
    else if (kind === 'jar') for (let i = 0; i < 5; i++) { const px = x + i * 5; R(c, px, y - 8, 4, 8, '#e8a83a'); R(c, px, y - 8, 4, 1, '#f4d27a'); R(c, px, y - 9, 4, 1, '#c0392b'); P(c, px + 1, y - 6, '#ffe9a8'); }
    else if (kind === 'milk') for (let i = 0; i < 4; i++) { const px = x + i * 6; R(c, px, y - 10, 5, 10, '#f6f9ff'); R(c, px, y - 7, 5, 4, '#2f6fd8'); R(c, px + 1, y - 12, 3, 2, '#2f6fd8'); P(c, px + 1, y - 9, '#ffffff'); }
  }
  function crate(c, x, y, w) { R(c, x, y, w, 7, '#b98a50'); for (let i = 1; i < 3; i++) R(c, x, y + i * 2 + 1, w, 1, '#8a5a30'); R(c, x, y, w, 1, '#d9a868'); R(c, x, y + 6, w, 1, '#7a4c26'); }

  function stall(c, x, w, a, b, sign, goods, sdx) {
    const sx = x + (w >> 1) + (sdx || 0);
    R(c, x, 40, 3, 36, '#6b4a2a'); R(c, x + w - 3, 40, 3, 36, '#6b4a2a'); R(c, x + 3, 44, w - 6, 24, '#8a6a42');       // posts + back wall
    for (let i = 0; i < w; i += 6) {                                                                                  // striped awning with scalloped edge
      const col = (i / 6) % 2 ? b : a;
      R(c, x + i, 34, 6, 10, col); R(c, x + i + 1, 44, 4, 1, col); R(c, x + i + 2, 45, 2, 1, col);
      R(c, x + i, 34, 6, 1, 'rgba(255,255,255,0.25)');
    }
    R(c, x - 1, 33, w + 2, 2, '#4a2e1c');
    R(c, sx - 12, 35, 24, 9, '#4a2e1c'); R(c, sx - 11, 36, 22, 7, '#26382f');                      // chalk sign, hung on the awning
    ctext(c, sign, sx - ((sign.length * 4 - 1) >> 1), 37, '#f4f1c8');
    if (goods) {
      R(c, x + 2, 62, w - 4, 4, '#a8743c'); R(c, x + 2, 62, w - 4, 1, '#d9a868'); R(c, x + 2, 66, w - 4, 10, '#8a5a30');
      for (let i = x + 6; i < x + w - 4; i += 14) { R(c, i, 67, 1, 8, '#6a4220'); }
      let cx = x + 5; goods.forEach(([kind, wd]) => { crate(c, cx, 56, wd); heap(c, cx + 1, 56, kind); cx += wd + 3; });
    }
  }

  function farmersBg(c) {
    ['#8ecbf5', '#a4d6f8', '#bce2fa', '#d4ecfc'].forEach((col, i) => R(c, 0, i * 5, SW, 5, col));
    for (let x = 0; x < SW; x++) {                                                          // far hills with autumn colour
      const h1 = Math.round(6 + 3 * Math.sin(x / 13) + 2 * Math.sin(x / 5.3)); R(c, x, 20 - h1, 1, h1, '#6d85ae');
      if (hash(x * 3) > 0.75) P(c, x, 20 - h1 + (hash(x) > 0.5 ? 1 : 0), hash(x * 5) > 0.5 ? '#c9702e' : '#a8451f');
      const h2 = Math.round(3 + 2 * Math.sin(x / 9 + 2)); R(c, x, 22 - h2, 1, h2, '#56729a');
      if (hash(x * 7 + 1) > 0.7) P(c, x, 22 - h2 + 1, hash(x * 5) > 0.5 ? '#d9822b' : '#b8451f');
    }
    R(c, 0, 20, SW, 18, '#4f8fd6'); for (let y = 20; y < 38; y += 3) R(c, 0, y, SW, 1, '#4584c8');
    R(c, 0, 38, SW, 2, '#e6d3a0');                                                           // shore
    R(c, 0, 40, SW, 26, '#8fc765'); for (let i = 0; i < 90; i++) P(c, Math.floor(hash(i * 3) * SW), 40 + Math.floor(hash(i * 7) * 26), hash(i) > 0.5 ? '#79b04f' : '#a2d474');
    R(c, 0, 66, SW, 42, '#cdb88e');                                                          // gravel
    for (let i = 0; i < 300; i++) P(c, Math.floor(hash(i * 11) * SW), 66 + Math.floor(hash(i * 13) * 42), hash(i * 17) > 0.5 ? '#b8a478' : '#dccaa2');
    stall(c, 2, 60, '#d7263d', '#fff7ea', 'FRESH', [['pumpkin', 24], ['apple', 30]]);
    stall(c, 66, 60, '#2e9a6a', '#fff7ea', 'CIDER', [['squash', 26], ['jar', 26]]);
    stall(c, 130, 60, '#2f6fd8', '#fff7ea', 'MILK', null, -17);
    R(c, 133, 58, 54, 2, '#6b4a2a'); heap(c, 134, 58, 'milk'); heap(c, 160, 58, 'jar');                       // shelf behind the cashier
    // hay bales + a leaf pile in front
    [[0, 98], [26, 102], [112, 99], [170, 100]].forEach(([x, y]) => { R(c, x, y, 24, 9, '#d9b24a'); R(c, x, y, 24, 2, '#f0cc66'); for (let i = 0; i < 6; i++) R(c, x + 2 + i * 4, y + 3, 1, 5, '#b8902c'); R(c, x + 8, y, 1, 9, '#7a5a1a'); R(c, x + 16, y, 1, 9, '#7a5a1a'); });
    for (let i = 0; i < 34; i++) P(c, 56 + Math.floor(hash(i) * 26), 100 + Math.floor(hash(i + 50) * 7), ['#d9822b', '#b8451f', '#e8b830'][i % 3]);
    // posts for the pennant string
    R(c, 0, 24, 2, 14, '#4a2e1c'); R(c, 190, 24, 2, 14, '#4a2e1c');
  }
  function farmersDyn(c, t) {
    for (let i = 0; i < 2; i++) {                                                            // drifting clouds
      const x = ((t * (2 + i) + i * 90) % 240) - 30, y = 3 + i * 6;
      R(c, x, y, 16, 3, '#ffffff'); R(c, x + 3, y - 2, 9, 3, '#ffffff'); R(c, x + 12, y - 1, 8, 3, '#f0f8ff'); R(c, x + 2, y + 3, 14, 1, '#cfe4f6');
    }
    for (let n = 0; n < 18; n++) { const k = Math.floor(t * 2.2); P(c, Math.floor(hash(n * 17 + k * 3.1) * SW), 21 + Math.floor(hash(n * 5 + k) * 16), '#bfe3ff'); }   // lake sparkle
    const cols = ['#d7263d', '#ffd23f', '#2f6fd8', '#2e9a6a'];                               // bunting
    for (let x = 2; x < 190; x++) { const sag = Math.round(Math.sin((x - 2) / 188 * Math.PI) * 5); P(c, x, 26 + sag, '#4a2e1c'); }
    for (let x = 8; x < 188; x += 9) {
      const sag = Math.round(Math.sin((x - 2) / 188 * Math.PI) * 5), sw = Math.round(Math.sin(t * 2 + x * 0.3));
      const col = cols[(x / 9 | 0) % 4];
      R(c, x, 27 + sag, 5, 1, col); R(c, x + (sw > 0 ? 1 : 0), 28 + sag, 4, 1, col); R(c, x + 1 + sw, 29 + sag, 3, 1, col); R(c, x + 2 + sw, 30 + sag, 1, 1, col);
    }
    for (let i = 0; i < 9; i++) {                                                            // falling leaves
      const p = (t * 0.16 + i / 9) % 1, x = (hash(i * 7) * 200 + p * 46 + Math.sin(t * 2 + i) * 3) % 192, y = 4 + p * 100;
      P(c, Math.floor(x), Math.floor(y), ['#d9822b', '#b8451f', '#e8b830'][i % 3]); if (i % 2) P(c, Math.floor(x) + 1, Math.floor(y), '#b8451f');
    }
  }
  function farmersFg(c) {
    R(c, 124, 69, 68, 4, '#d8a86a'); R(c, 124, 69, 68, 1, '#f0c88a');                       // counter
    R(c, 124, 73, 68, 22, '#8a5a36');
    for (let x = 128; x < 190; x += 16) { R(c, x, 76, 12, 16, '#7a4c2c'); R(c, x + 1, 77, 10, 14, '#9a6a40'); }
    R(c, 124, 95, 68, 3, '#4a2e1c'); R(c, 124, 69, 2, 29, '#b27d4e');
    R(c, 128, 58, 16, 11, '#d8d4c8'); R(c, 130, 53, 12, 6, '#2b2a3a'); R(c, 131, 54, 10, 4, '#7fe0b0'); R(c, 128, 66, 16, 3, '#a9a59a');   // cash register
    R(c, 146, 64, 10, 5, '#a9a59a'); R(c, 148, 61, 6, 3, '#d8d4c8'); R(c, 150, 59, 2, 2, '#ff5468');                                      // little scale
    R(c, 185, 59, 6, 10, '#c9a26a'); R(c, 185, 59, 6, 2, '#dcb97f'); R(c, 186, 63, 4, 1, '#a8824a');                                       // paper bags
  }
  Art.registerScene('farmers', { bgStatic: farmersBg, bgDyn: farmersDyn, fgStatic: farmersFg });

  // =====================================================================
  //  THE SHOP
  // =====================================================================
  const GOODS = [
    { id: 'milk',    name: 'GALLON OF WHOLE MILK',     price: 5.99,  lbs: 15, drink: true },
    { id: 'corn',    name: 'HUSK OF CORN',             price: 0.75,  lbs: 2 },
    { id: 'donuts',  name: 'APPLE CIDER DONUTS',       price: 8.00,  lbs: 10 },
    { id: 'cheddar', name: 'AGED CHEDDAR WHEEL',       price: 12.49, lbs: 9 },
    { id: 'syrup',   name: 'MAPLE SYRUP JUG',          price: 14.99, lbs: 7, drink: true },
    { id: 'cider',   name: 'COLD-PRESSED APPLE CIDER', price: 7.99,  lbs: 9, drink: true },
  ];
  const SHORT = { milk: 'MILK', corn: 'CORN', donuts: 'DONUTS', cheddar: 'CHEDDAR', syrup: 'SYRUP', cider: 'CIDER' };
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

  const loc = Game.location({ id: 'farmers', title: 'FARMERS MARKET', sub: 'ITHACA WATERFRONT · SATURDAY', music: 'farmers', back: 'ithaca', backLabel: 'ITHACA', bg: ['#17304a', '#10202f', '#0a1420'], scene: 'farmers' });
  const sceneEl = loc.scene, dialogRoot = loc.el.querySelector('.dialog');
  const say = (n, t, o) => loc.dialog.say(n, t, o);
  const w = (ms) => Game.wait(Game.reduceMotion ? Math.min(ms, 60) : ms);

  // extra DOM that lives inside the scene
  const served = document.createElement('canvas'); served.className = 'sh-served'; served.hidden = true; served.setAttribute('aria-hidden', 'true');
  const shout = document.createElement('div'); shout.className = 'sh-shout'; shout.textContent = 'BAG!?'; shout.hidden = true; shout.setAttribute('aria-hidden', 'true');
  const digit = document.createElement('div'); digit.className = 'sh-digit'; digit.hidden = true; digit.setAttribute('aria-hidden', 'true');
  const drops = document.createElement('div'); drops.className = 'sh-drops'; drops.setAttribute('aria-hidden', 'true');
  sceneEl.append(served, shout, digit, drops);

  // goods grid + basket strip (below the dialog)
  const goodsEl = document.createElement('section'); goodsEl.className = 'sh-goods'; goodsEl.setAttribute('aria-label', 'Goods for sale');
  const basketEl = document.createElement('div'); basketEl.className = 'sh-basket';
  basketEl.innerHTML = '<div class="sh-basket-info"><span class="sh-basket-l">BASKET</span><span class="sh-basket-list"></span></div><span class="sh-basket-total">$0.00</span><button class="ghost sh-clear" type="button">CLEAR</button><button class="start sh-checkout" type="button">CHECKOUT</button>';
  loc.el.append(goodsEl, basketEl);
  const listEl = basketEl.querySelector('.sh-basket-list'), totalEl = basketEl.querySelector('.sh-basket-total'), clearBtn = basketEl.querySelector('.sh-clear'), payBtn = basketEl.querySelector('.sh-checkout');
  const goodBtns = {};
  GOODS.forEach((it) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sh-good'; b.dataset.id = it.id;
    b.innerHTML = '<span class="sh-qty" hidden>0</span><span class="sh-ic"><canvas aria-hidden="true"></canvas></span><span class="sh-good-t"><b></b><span class="sh-price"></span><small></small></span>';
    b.querySelector('b').textContent = it.name; b.querySelector('.sh-price').textContent = Game.fmt2(it.price);
    b.querySelector('small').textContent = `+${it.lbs} LBS${it.drink ? ' · A DRINK' : ''}`;
    drawIcon(b.querySelector('canvas'), it.id);
    b.addEventListener('click', () => add(it));
    goodsEl.appendChild(b); goodBtns[it.id] = b;
  });

  let basket = {}, busy = false, me = null, kim = null, visited = false;
  const count = () => GOODS.reduce((s, it) => s + (basket[it.id] || 0), 0);
  const totalCents = () => GOODS.reduce((s, it) => s + (basket[it.id] || 0) * Math.round(it.price * 100), 0);
  function render() {
    GOODS.forEach((it) => { const q = basket[it.id] || 0, qe = goodBtns[it.id].querySelector('.sh-qty'); qe.hidden = !q; qe.textContent = '×' + q; goodBtns[it.id].classList.toggle('in', !!q); goodBtns[it.id].disabled = busy; });
    const parts = GOODS.filter((it) => basket[it.id]).map((it) => `${SHORT[it.id]} ×${basket[it.id]}`);
    listEl.textContent = parts.length ? parts.join(' · ') : 'EMPTY';
    totalEl.textContent = Game.fmt2(totalCents() / 100);
    clearBtn.disabled = busy || !count(); payBtn.disabled = busy || !count();
    payBtn.textContent = count() ? `CHECKOUT (${count()})` : 'CHECKOUT';
  }
  function add(it) { if (busy) return; basket[it.id] = (basket[it.id] || 0) + 1; Music.sfx('pick'); render(); }
  clearBtn.addEventListener('click', () => { if (busy) return; basket = {}; Music.sfx('drop'); render(); });
  payBtn.addEventListener('click', checkout);

  loc.onEnter(() => {
    basket = {}; busy = false; render();
    served.hidden = true; shout.hidden = true; digit.hidden = true; drops.innerHTML = '';
    dialogRoot.classList.remove('sh-shaky-text');
    me = loc.actor('me', 10, 62);
    kim = loc.actor('mrkim', 157, 46, { cls: 'sh-shaky' });
    loc.plate('MR. KIM', 157, 38);
    loc.actions([]);
    if (!visited) { visited = true; say('MR. KIM', 'WELCOME... TO THE... FARMERS MARKET. TAKE... YOUR TIME.', { wait: false, speed: 55 }); }
    else say('MR. KIM', pickOne(['BACK... AGAIN. GOOD.', 'FRESH... TODAY. ALL OF IT.', 'WHAT... WILL IT BE?']), { wait: false, speed: 45 });
  });
  loc.onLeave(() => { busy = false; basket = {}; dialogRoot.classList.remove('sh-shaky-text'); sceneEl.classList.remove('shake'); });

  const showTotal = (cents, k) => {            // the digits he has called out so far
    const f = (cents / 100).toFixed(2); let out = '$', seen = 0;
    for (const ch of f) { if (ch === '.') { out += '.'; continue; } out += seen < k ? ch : ''; seen++; }
    digit.textContent = out; digit.hidden = false;
  };

  async function checkout() {
    if (busy) return;
    if (!count()) { say('MR. KIM', "YOU'RE HOLDING... NOTHING. THAT IS... NOT A PURCHASE.", { wait: false, speed: 45 }); Music.sfx('miss'); return; }
    busy = true; render();
    const stale = loc.guard();
    const cents = totalCents(), total = cents / 100;
    dialogRoot.classList.add('sh-shaky-text');
    await say('MR. KIM', 'LET ME... SEE... HERE...', { wait: false, speed: 70 }); if (stale()) return;
    await w(1000); if (stale()) return;
    const digits = (cents / 100).toFixed(2).replace('.', '');
    for (let i = 0; i < digits.length; i++) {
      Music.sfx('ding');
      showTotal(cents, i + 1);
      await say('MR. KIM', digits[i] + '....', { wait: false, speed: 140 }); if (stale()) return;
      await w(1000); if (stale()) return;
    }
    await say('MR. KIM', Game.fmt2(total).replace('$', '') + '... DOLLARS.', { wait: false, speed: 55 }); if (stale()) return;
    await w(900); if (stale()) return;
    dialogRoot.classList.remove('sh-shaky-text');

    if (State.money + 0.0001 < total) {                                                   // can't pay
      Music.sfx('miss'); digit.hidden = true;
      await say('MR. KIM', `...YOU HAVE... ${Game.fmt2(State.money)}. THAT IS... NOT ENOUGH. PUT SOME... BACK.`, { wait: false, speed: 45 }); if (stale()) return;
      busy = false; render(); return;
    }

    // BAG!?
    shout.hidden = false; sceneEl.classList.add('shake'); Music.sfx('bag');
    say('MR. KIM', 'BAG!?', { wait: false, speed: 18 });
    await w(1100); if (stale()) return;
    shout.hidden = true; sceneEl.classList.remove('shake');
    const wantBag = await new Promise((res) => {
      loc.actions([
        { label: 'YES, A BAG', sub: 'PAPER. VERY PAPER.', icon: (cv) => drawIcon(cv, 'bag'), onClick: () => res(true) },
        { label: 'NO BAG', sub: 'LIVE DANGEROUSLY', icon: (cv) => drawIcon(cv, 'cross'), onClick: () => res(false) },
      ]);
    });
    loc.actions([]); if (stale()) return;
    if (wantBag) {
      Music.sfx('bag');
      await say('MR. KIM', 'BAG... COMING... (RUSTLE) ... (RUSTLE) ...', { wait: false, speed: 45 }); if (stale()) return;
      await w(700); if (stale()) return;
      const items = GOODS.filter((it) => basket[it.id]);
      for (let i = 0; i < Math.min(4, Math.max(2, count() >> 1)); i++) {                  // his shaky hands drop half of it
        const d = document.createElement('canvas'); d.className = 'sh-drop'; drawIcon(d, pickOne(items).id);
        d.style.setProperty('--dx', 150 + i * 9 + Math.floor(Math.random() * 8)); d.style.animationDelay = (i * 0.18) + 's';
        drops.appendChild(d);
      }
      Music.sfx('bump'); sceneEl.classList.add('shake');
      await w(500); sceneEl.classList.remove('shake');
      await say('MR. KIM', 'OOPS. ...ONE MOMENT.', { wait: false, speed: 45 }); if (stale()) return;
      await w(1100); if (stale()) return;
      drops.innerHTML = '';
      await say(String(State.char.name).toUpperCase(), 'THE FIVE-SECOND RULE... DOES NOT APPLY HERE.', { wait: false }); if (stale()) return;
      await w(900); if (stale()) return;
    } else {
      await say('MR. KIM', pickOne(['NO BAG... ON YOUR HEAD... BE IT.', 'NO BAG. BOLD. ...VERY BOLD.', 'HANDS ONLY. ...GOOD LUCK.']), { wait: false, speed: 45 }); if (stale()) return;
      await w(1000); if (stale()) return;
    }

    if (!Game.spend(total)) { busy = false; render(); return; }
    digit.hidden = true;
    await say('MR. KIM', 'ENJOY... EVERYTHING.', { wait: false, speed: 50 }); if (stale()) return;
    await w(600); if (stale()) return;

    // eat and drink it all, one thing at a time — the weight goes up with every bite
    const queue = [];
    GOODS.forEach((it) => { for (let i = 0; i < (basket[it.id] || 0); i++) queue.push(it); });
    const gallons = basket.milk || 0, gained = queue.reduce((s, it) => s + it.lbs, 0);
    basket = {}; render();
    for (let i = 0; i < queue.length; i++) {
      const it = queue[i], fast = i >= 4;
      drawIcon(served, it.id); served.hidden = false; served.className = 'sh-served'; void served.offsetWidth; served.classList.add(it.drink ? 'drink' : 'eat');
      Game.paintPlayer(me, { mood: 'yum' });
      Music.sfx(it.drink ? 'gulp' : 'chew');
      if (it.drink && Game.isRobert()) { await Game.squeal(sceneEl, me); if (stale()) return; }
      else { await w(fast ? 260 : 750); if (stale()) return; }
      served.hidden = true;
      Game.addWeight(it.lbs);
      await w(fast ? 140 : 420); if (stale()) return;
      Game.paintPlayer(me, {});
    }
    if (gallons >= 3) { Music.sfx('mooo'); await say('MR. KIM', "THAT'S... A LOT OF MILK.", { wait: false, speed: 50 }); }
    else if (gained >= 40) await say('MR. KIM', 'YOU ARE... A LOT BIGGER... NOW.', { wait: false, speed: 50 });
    else await say('MR. KIM', pickOne(['ANYTHING... ELSE?', 'COME... AGAIN.', 'THANK... YOU.']), { wait: false, speed: 50 });
    if (stale()) return;
    busy = false; render();
  }
})();
