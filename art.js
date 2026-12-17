/* Bull Market — pixel art for the map, buildings, rooms and props.
 *
 * Everything is drawn in code at a tiny resolution and scaled up with CSS
 * (`image-rendering: pixelated`), same as the characters in sprites.js.
 *
 *   Art.drawMap(canvas)           -> { frame(t) }   New York State overworld, 192x152
 *   Art.drawBuilding(canvas, id)  -> 'nyse' | 'llenroc' | 'teahouse'
 *   Art.drawDrink(canvas, id)     -> 'mango' | 'blizzard' | 'starfruit'
 *   Art.drawCup(canvas, kind)     -> 'solo' | 'beer' ; Art.drawMug / drawCoin
 *   Art.runScene(bg, fg, 'llenroc'|'teahouse') -> { stop() }   animated 192x108 rooms
 *   Art.text(ctx, str, x, y, color)  3x5 pixel font
 */
(function (global) {
  'use strict';

  const K = global.Sprites.kit;
  const { grid, put, box, row, art, outlined, paint } = K;
  const OUT = K.OUTLINE;

  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const P = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };

  // ---------- tiny 3x5 pixel font (capitals) ----------
  const FONT = {
    A: '.X.|X.X|XXX|X.X|X.X', B: 'XX.|X.X|XX.|X.X|XX.', C: '.XX|X..|X..|X..|.XX', D: 'XX.|X.X|X.X|X.X|XX.',
    E: 'XXX|X..|XX.|X..|XXX', F: 'XXX|X..|XX.|X..|X..', G: '.XX|X..|X.X|X.X|.XX', H: 'X.X|X.X|XXX|X.X|X.X',
    I: 'XXX|.X.|.X.|.X.|XXX', J: '..X|..X|..X|X.X|.X.', K: 'X.X|X.X|XX.|X.X|X.X', L: 'X..|X..|X..|X..|XXX',
    M: 'X.X|XXX|XXX|X.X|X.X', N: 'XX.|X.X|X.X|X.X|X.X', O: '.X.|X.X|X.X|X.X|.X.', P: 'XX.|X.X|XX.|X..|X..',
    R: 'XX.|X.X|XX.|X.X|X.X', S: '.XX|X..|.X.|..X|XX.', T: 'XXX|.X.|.X.|.X.|.X.', U: 'X.X|X.X|X.X|X.X|XXX',
    V: 'X.X|X.X|X.X|X.X|.X.', W: 'X.X|X.X|XXX|XXX|X.X', X: 'X.X|X.X|.X.|X.X|X.X', Y: 'X.X|X.X|.X.|.X.|.X.',
    Z: 'XXX|..X|.X.|X..|XXX', ' ': '...|...|...|...|...',
  };
  const textW = (s) => s.length * 4 - 1;
  function eachGlyph(s, fn) {
    let cx = 0;
    for (const ch of s) {
      (FONT[ch] || FONT[' ']).split('|').forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') fn(cx + i, j); }));
      cx += 4;
    }
  }
  const ctext = (c, s, x, y, col) => eachGlyph(s, (i, j) => P(c, x + i, y + j, col));
  const gtext = (g, s, x, y, col) => eachGlyph(s, (i, j) => put(g, x + i, y + j, col));

  // =====================================================================
  //  BUILDINGS (map pins)
  // =====================================================================
  function nyseGrid() {
    const g = grid(24, 30);
    const S = '#ece7d9', Sh = '#bdb6a2', D = '#8c8574', DOOR = '#2b2a3a', GOLD = '#ffd23f';
    box(g, 11, 0, 1, 5, '#cfd0dc'); box(g, 12, 0, 3, 2, '#d7263d'); box(g, 12, 2, 3, 1, '#ffffff');   // flag
    for (let i = 0; i < 6; i++) {                                                                      // pediment
      row(g, 11 - 2 * i, 12 + 2 * i, 4 + i, S);
      put(g, 11 - 2 * i, 4 + i, Sh); put(g, 12 + 2 * i, 4 + i, Sh);
    }
    box(g, 11, 7, 2, 2, GOLD);
    row(g, 0, 23, 10, Sh); row(g, 0, 23, 11, D);                                                      // cornice
    box(g, 0, 12, 24, 7, S);                                                                           // frieze
    gtext(g, 'NYSE', 5, 13, '#2b2a3a');
    [1, 5, 9, 13, 17, 21].forEach((x) => { box(g, x, 19, 2, 8, S); box(g, x + 1, 19, 1, 8, Sh); });   // columns
    box(g, 11, 21, 2, 6, DOOR);
    row(g, 0, 23, 27, S); row(g, 0, 23, 28, Sh); row(g, 1, 22, 29, D);                                 // steps
    return outlined(g, OUT);
  }

  function llenrocGrid() {
    const g = grid(28, 29);
    const ST = '#aaa296', STd = '#857d72', STh = '#c8c1b4', ROOF = '#4d4a68', ROOFh = '#6b6890', WIN = '#ffd26a', DOOR = '#7d1625';
    const oy = 3;
    // pennant on the tower
    box(g, 14, 0, 1, 4, '#cfd0dc'); box(g, 15, 0, 3, 2, '#c8102e');
    // tower
    [[13, 14, 0], [12, 15, 1], [11, 16, 2], [10, 17, 3]].forEach(([a, b, y]) => { row(g, a, b, y + oy, ROOF); put(g, a, y + oy, ROOFh); });
    box(g, 10, 4 + oy, 8, 20, STh); box(g, 16, 4 + oy, 2, 20, ST);
    box(g, 12, 6 + oy, 4, 5, WIN); box(g, 13, 6 + oy, 1, 5, STd); row(g, 12, 15, 8 + oy, STd);
    // wings with slate roofs
    [[2, 9], [18, 25]].forEach(([x1, x2]) => {
      box(g, x1, 10 + oy, x2 - x1 + 1, 13, ST);
      [[x1 + 2, x2 - 2, 7], [x1 + 1, x2 - 1, 8], [x1, x2, 9]].forEach(([a, b, y]) => { row(g, a, b, y + oy, ROOF); put(g, a, y + oy, ROOFh); });
      row(g, x1 - 1, x2 + 1, 10 + oy, ROOF);
      [x1 + 1, x1 + 5].forEach((wx) => { [12, 17].forEach((wy) => { box(g, wx, wy + oy, 2, 3, WIN); }); });
    });
    for (let y = 11 + oy; y < 23 + oy; y += 3) for (let x = 2 + ((y / 3 | 0) % 2) * 2; x < 26; x += 4) {
      if (x < 10 || x > 17) { if (g[y][x] === ST) put(g, x, y, STd); }
    }
    // door + steps
    box(g, 12, 17 + oy, 4, 6, DOOR); put(g, 15, 20 + oy, '#ffd23f');
    row(g, 10, 17, 23 + oy, STh); row(g, 9, 18, 24 + oy, ST);
    return outlined(g, OUT);
  }

  function teaGrid() {
    const g = grid(24, 24);
    const ROOF = '#2e9a6a', ROOFh = '#58d19a', ROOFd = '#1f7550', WALL = '#f4e8c8', WOOD = '#8a5a36', WOODd = '#5e3b25', RED = '#c0392b', GOLD = '#ffd23f';
    box(g, 11, 0, 2, 3, GOLD);
    [[8, 15, 3], [5, 18, 4], [3, 20, 5], [1, 22, 6], [0, 23, 7]].forEach(([a, b, y]) => {
      row(g, a, b, y, ROOF); put(g, a, y, ROOFh); put(g, b, y, ROOFd);
      if (y > 3) for (let x = a + 2; x < b - 1; x += 3) put(g, x, y, ROOFd);
    });
    put(g, 0, 6, ROOFh); put(g, 23, 6, ROOFd);
    row(g, 1, 22, 8, WOODd);
    box(g, 2, 9, 20, 14, WALL);
    box(g, 2, 9, 1, 14, WOOD); box(g, 21, 9, 1, 14, WOOD);
    box(g, 4, 9, 16, 7, WOODd);
    gtext(g, 'TEA', 7, 10, GOLD);
    box(g, 4, 18, 7, 4, '#ffe9a8'); row(g, 4, 10, 18, WOOD); row(g, 4, 10, 22, WOOD); put(g, 7, 19, '#ff9a2e'); put(g, 7, 20, '#ff9a2e'); put(g, 8, 19, '#ff9a2e');
    box(g, 14, 17, 4, 6, RED); put(g, 16, 20, GOLD);
    box(g, 0, 9, 2, 3, RED); put(g, 0, 8, GOLD); put(g, 1, 12, GOLD);       // paper lanterns
    box(g, 22, 9, 2, 3, RED); put(g, 22, 8, GOLD); put(g, 23, 12, GOLD);
    return outlined(g, OUT);
  }

  // =====================================================================
  //  PROPS: drinks, cups, mug, coin
  // =====================================================================
  const STAR = [
    '....Y....', '....Y....', '...YYY...', 'YYYYoYYYY', '.YYYoYYY.', '..YYYYY..', '..YYYYY..', '.YYY.YYY.', '.YY...YY.',
  ];

  function drinkGrid(kind) {
    const g = grid(20, 30);
    const C = {
      mango:     { l: ['#ffd98a', '#ffb347', '#ff9a2e'], straw: '#ff6fa8' },
      blizzard:  { l: ['#e4f7da', '#c5ebb3', '#a6d98f'], straw: '#3fb97a' },
      starfruit: { l: ['#f6f79a', '#e6ee5c', '#d0de3c'], straw: '#ff8a3a' },
    }[kind];
    const y0 = 9, y1 = 27;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const x1 = Math.round(3 + t * 2), x2 = Math.round(16 - t * 2);
      row(g, x1 + 1, x2 - 1, y, t < 0.35 ? C.l[0] : t < 0.7 ? C.l[1] : C.l[2]);
      put(g, x1, y, '#e8f6ff'); put(g, x2, y, '#9fc4e0');
      if (t > 0.1 && t < 0.6) put(g, x1 + 1, y, '#ffffff');
    }
    if (kind === 'mango') {
      row(g, 5, 14, 15, '#ffeec8'); row(g, 6, 12, 16, '#ffeec8'); put(g, 8, 14, '#ffeec8');   // milky swirl
    }
    if (kind === 'blizzard') {
      for (let x = 5; x < 15; x += 2) put(g, x, 14 + (x % 3), '#ffffff');                       // frosty flecks
    }
    if (kind === 'starfruit') art(g, 5, 13, STAR, { Y: '#ffe14d', o: '#d9a800' });
    if (kind !== 'blizzard') {                                                                   // tapioca pearls
      [[6, 23], [9, 24], [12, 23], [7, 25], [11, 25]].forEach(([x, y]) => {
        box(g, x, y, 2, 2, '#3a2216'); put(g, x, y, '#6b4a3a');
      });
    }
    if (kind === 'blizzard') {                                                                   // whipped-cream dome
      row(g, 6, 13, 3, '#ffffff'); row(g, 4, 15, 4, '#ffffff'); row(g, 3, 16, 5, '#ffffff');
      row(g, 2, 17, 6, '#f4f4f4'); row(g, 2, 17, 7, '#e8eee8'); row(g, 2, 17, 8, '#d6e2d6');
      [[6, 5], [10, 4], [13, 6], [8, 7]].forEach(([x, y]) => put(g, x, y, '#7fc66e'));
      row(g, 5, 14, 6, '#e6f2e0');
      box(g, 14, 0, 2, 6, C.straw); box(g, 13, 0, 4, 2, C.straw);                                // spoon-straw
    } else {
      row(g, 3, 16, 7, '#e8eefc'); row(g, 2, 17, 8, '#ffffff');                                  // lid
      [[10, 5], [10, 4], [11, 3], [11, 2], [12, 1], [12, 0]].forEach(([x, y]) => box(g, x, y, 2, 1, C.straw));
      box(g, 10, 6, 2, 2, C.straw);
    }
    return outlined(g, OUT);
  }

  function soloGrid(beer) {
    const g = grid(14, 19);
    if (beer) {
      row(g, 2, 11, 0, '#fffbe8'); row(g, 1, 12, 1, '#ffffff'); row(g, 0, 13, 2, '#fff3c4');
      [[3, 1], [7, 0], [10, 2]].forEach(([x, y]) => put(g, x, y, '#ffe9a0'));
    }
    const y0 = 3, y1 = 18;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0), x1 = Math.round(t * 2.5), x2 = 13 - Math.round(t * 2.5);
      row(g, x1, x2, y, y <= y0 + 1 ? '#ffffff' : '#e23b3b');
      if (y > y0 + 1) { put(g, x1 + 1, y, '#ff7a7a'); put(g, x2, y, '#b32222'); put(g, x2 - 1, y, '#c92a2a'); }
    }
    if (beer) row(g, 1, 12, 3, '#f0b020');
    return outlined(g, OUT);
  }

  function mugGrid() {
    const g = grid(12, 12);
    box(g, 0, 0, 9, 3, '#fff7d6');
    box(g, 0, 3, 9, 8, '#f0b020');
    box(g, 1, 4, 2, 6, '#ffd35a'); box(g, 7, 3, 2, 8, '#c98a10');
    [[4, 6], [5, 8], [3, 9]].forEach(([x, y]) => put(g, x, y, '#fff3b0'));
    box(g, 9, 3, 2, 1, '#cfe8ff'); box(g, 10, 4, 1, 5, '#cfe8ff'); box(g, 9, 8, 2, 1, '#cfe8ff');
    return outlined(g, OUT);
  }

  const COIN = ['..dddd..', '.dyyyyd.', 'dywyyoyd', 'dywyoyyd', 'dyyyyoyd', 'dyyyooyd', '.dyyyyd.', '..dddd..'];
  function coinGrid() {
    const g = grid(10, 10);
    art(g, 1, 1, COIN, { d: '#b07a00', y: '#ffd23f', w: '#fff4b0', o: '#e0a800' });
    return outlined(g, OUT);
  }

  // =====================================================================
  //  THE MAP: New York State, rasterised pixel by pixel from lon/lat
  // =====================================================================
  const MAP_W = 192, MAP_H = 152;
  const proj = (lon, lat) => [8 + (lon + 79.9) * 21.7, 6 + (45.1 - lat) * 29.8];
  const poly = (pts) => pts.map(([lo, la]) => proj(lo, la));

  const NY = poly([
    [-79.76, 42.0], [-79.76, 42.27], [-79.35, 42.5], [-79.05, 42.7], [-78.87, 42.88], [-78.92, 43.0], [-79.05, 43.26],
    [-78.7, 43.37], [-78.0, 43.37], [-77.6, 43.26], [-77.0, 43.28], [-76.7, 43.3], [-76.51, 43.46], [-76.2, 43.55],
    [-76.2, 43.75], [-76.12, 43.95], [-76.33, 44.13], [-75.9, 44.35], [-75.5, 44.69], [-74.9, 44.99], [-74.7, 45.0],
    [-73.35, 45.01], [-73.36, 44.5], [-73.4, 44.0], [-73.4, 43.62], [-73.25, 43.57], [-73.27, 42.74], [-73.49, 42.05],
    [-73.55, 41.3], [-73.66, 41.0], [-73.72, 40.93], [-73.8, 40.85], [-73.75, 40.8], [-73.6, 40.9], [-73.2, 40.96],
    [-72.8, 40.95], [-72.5, 40.99], [-72.3, 41.16], [-72.0, 41.05], [-71.86, 41.07], [-72.3, 40.82], [-72.9, 40.7],
    [-73.3, 40.65], [-73.7, 40.58], [-73.95, 40.58], [-74.05, 40.6], [-74.2, 40.5], [-74.25, 40.5], [-74.2, 40.6],
    [-74.06, 40.7], [-74.02, 40.8], [-73.93, 41.0], [-74.69, 41.36], [-75.06, 41.6], [-75.28, 41.94], [-75.35, 42.0],
  ]);
  const ERIE = poly([[-81.0, 41.6], [-81.0, 42.9], [-79.4, 42.83], [-78.9, 42.86], [-78.87, 42.88], [-79.05, 42.7], [-79.35, 42.5], [-79.76, 42.27], [-80.08, 42.13], [-80.5, 41.97]]);
  const ONTARIO = poly([
    [-79.9, 43.25], [-79.05, 43.26], [-78.7, 43.37], [-78.0, 43.37], [-77.6, 43.26], [-77.0, 43.28], [-76.7, 43.3],
    [-76.51, 43.46], [-76.2, 43.55], [-76.2, 43.75], [-76.12, 43.95], [-76.33, 44.13], [-76.6, 44.15], [-77.5, 43.95],
    [-78.5, 43.88], [-79.5, 43.65], [-79.9, 43.3],
  ]);
  const ATLANTIC = poly([[-74.03, 40.2], [-74.03, 40.45], [-74.25, 40.49], [-73.95, 40.58], [-73.3, 40.65], [-72.3, 40.82], [-71.86, 41.07], [-71.3, 41.1], [-71.3, 40.2]]);
  const SOUND = poly([[-73.7, 40.95], [-73.66, 41.0], [-73.0, 41.17], [-72.5, 41.27], [-71.9, 41.31], [-71.3, 41.31], [-71.3, 41.0], [-72.3, 41.0]]);

  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const LAKES = [
    { w: 2, pts: [[-76.53, 42.42], [-76.62, 42.65], [-76.7, 42.92]] },           // Cayuga
    { w: 2, pts: [[-76.88, 42.45], [-76.93, 42.7], [-76.97, 42.87]] },           // Seneca
    { w: 1, pts: [[-77.08, 42.42], [-77.12, 42.62]] },                           // Keuka
    { w: 1, pts: [[-77.28, 42.72], [-77.3, 42.88]] },                            // Canandaigua
    { w: 1, pts: [[-76.4, 42.84], [-76.42, 42.95]] },                            // Skaneateles
    { w: 2, pts: [[-76.15, 43.2], [-75.7, 43.2]] },                              // Oneida
    { w: 1, pts: [[-73.6, 43.4], [-73.55, 43.75]] },                             // Lake George
    { w: 2, pts: [[-73.37, 43.62], [-73.38, 44.0], [-73.4, 44.5], [-73.36, 44.95]] },   // Champlain
    { w: 1, pts: [[-79.5, 42.15], [-79.3, 42.3]] },                              // Chautauqua
    { w: 1, pts: [[-74.0, 40.8], [-73.95, 41.2], [-73.95, 41.7], [-73.85, 42.2], [-73.75, 42.65], [-73.7, 43.1], [-73.62, 43.35]] },   // Hudson
    { w: 1, pts: [[-73.75, 42.65], [-74.2, 42.9], [-74.9, 42.98], [-75.2, 43.1], [-76.1, 43.15], [-77.0, 43.1], [-77.6, 43.15]] },    // Mohawk / Erie Canal
  ].map((l) => ({ w: l.w, pts: l.pts.map(([lo, la]) => proj(lo, la)) }));

  const PEAK = ['....w....', '...wwg...', '..wwggg..', '.ggggggd.', 'gggggdddd'];
  const CITIES = [[-78.88, 42.89], [-77.6, 43.16], [-76.15, 43.05], [-73.76, 42.65], [-75.9, 42.1], [-75.23, 43.1]];

  // pin positions (map pixels: the base-centre of each building)
  // New York State map: just the Exchange and the Ithaca (Cornell) pin.
  const PINS = {
    nyse:   { x: 137, y: 135 },
    ithaca: { x: 84,  y: 91 },
  };
  // The Ithaca / Cornell campus map (its own 192x152 screen) — base-centre of each pin.
  const IPINS = {
    market:   { x: 78,  y: 52 },
    wegmans:  { x: 40,  y: 62 },
    llenroc:  { x: 156, y: 52 },
    libe:     { x: 116, y: 82 },
    becker:   { x: 24,  y: 102 },
    noyes:    { x: 60,  y: 112 },
    teahouse: { x: 148, y: 118 },
  };
  // pin sprite sizes in art pixels (w x h); modules that register a pin set theirs
  const PIN_SIZE = { nyse: [16, 16], ithaca: [14, 18], llenroc: [16, 14], teahouse: [16, 12], becker: [16, 14], market: [16, 12], wegmans: [16, 12], noyes: [16, 13], libe: [16, 14] };
  // registries so other files (art2.js, scenes) can add pins / building cards / scenes
  const REG = { pin: {}, building: {}, scene: {}, ithaca: null };

  const rgbCache = {};
  const rgb = (hex) => rgbCache[hex] || (rgbCache[hex] = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]);

  function buildMap() {
    const W = MAP_W, H = MAP_H;
    const kind = new Uint8Array(W * H);         // 0 water · 1 New York · 2 other land · 3 lake/river
    const K_ = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : kind[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const cx = x + 0.5, cy = y + 0.5;
      kind[y * W + x] = inPoly(cx, cy, NY) ? 1
        : (inPoly(cx, cy, ERIE) || inPoly(cx, cy, ONTARIO) || inPoly(cx, cy, ATLANTIC) || inPoly(cx, cy, SOUND)) ? 0 : 2;
    }
    // lakes and rivers (only carve into New York)
    const carve = (x, y, w) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) if (K_(x + i, y + j) === 1) kind[(y + j) * W + x + i] = 3; };
    LAKES.forEach(({ w, pts }) => {
      for (let s = 0; s < pts.length - 1; s++) {
        const [ax, ay] = pts[s], [bx, by] = pts[s + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
        for (let i = 0; i <= n; i++) carve(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), w);
      }
    });

    const img = new ImageData(W, H);
    const set = (x, y, hex) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const c = rgb(hex), i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    const nearLand = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = K_(x + i, y + j); if (k === 1 || k === 2) return true; } return false; };
    const nyc = proj(-74.0, 40.72), adk = proj(-74.3, 44.05), cat = proj(-74.4, 42.15), south = proj(-76.6, 42.0);
    const inEll = (x, y, c, rx, ry) => ((x - c[0]) / rx) ** 2 + ((y - c[1]) / ry) ** 2 <= 1;

    const water = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = kind[y * W + x];
      if (k === 0) {
        const shallow = nearLand(x, y, 2);
        set(x, y, shallow ? ((x + y) % 2 ? '#2f6fc4' : '#2a66b8') : ((x + y) % 4 === 0 ? '#1f5099' : '#1b4a8f'));
        if (!shallow) water.push(y * W + x);
      } else if (k === 3) {
        set(x, y, (x + y) % 3 === 0 ? '#5aa0ee' : '#3d84dc');
      } else if (k === 2) {
        const coast = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => K_(x + a, y + b) === 0);
        set(x, y, coast ? '#8f9a86' : ((x + y) % 5 === 0 ? '#44594e' : '#3d5247'));
      } else {
        const coast = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => K_(x + a, y + b) === 0);
        const border = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => K_(x + a, y + b) === 2);
        let c;
        if (coast) c = '#f1e2a8';
        else if (border) c = (x + y) % 2 ? '#ffe58a' : '#d9a93a';
        else if (inEll(x, y, nyc, 5, 4)) c = (x + y) % 3 ? '#9a98ad' : '#8a889d';
        else if (inEll(x, y, adk, 26, 20) || inEll(x, y, cat, 15, 9) || inEll(x, y, south, 34, 7)) c = (x + y) % 4 === 0 ? '#3d9a52' : '#349048';
        else if (hash((x >> 2) * 31 + (y >> 2) * 17) > 0.55) c = '#9fd25f';
        else c = (x + y) % 5 === 0 ? '#4fae5a' : '#58b85a';
        set(x, y, c);
      }
    }
    // sparkly foam along the shore
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (K_(x, y) === 0 && nearLand(x, y, 1) && hash(x * 13 + y * 7) > 0.6) set(x, y, '#cfe6ff');
    }

    const spr = (rows, x0, y0, pal) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) set(x0 + i, y0 + j, pal[ch]); }));
    // trees
    for (let gy = 4; gy < H - 4; gy += 4) for (let gx = 4; gx < W - 4; gx += 4) {
      const x = gx + Math.floor(hash(gx * 3 + gy * 5) * 3), y = gy + Math.floor(hash(gx * 7 + gy * 11) * 3);
      if (K_(x, y) !== 1) continue;
      const dense = inEll(x, y, adk, 26, 20) ? 0.7 : inEll(x, y, cat, 15, 9) ? 0.6 : inEll(x, y, south, 34, 7) ? 0.4 : 0.06;
      if (hash(gx * 13 + gy * 29) > dense) continue;
      let ok = true;
      for (let j = -1; j <= 3 && ok; j++) for (let i = -1; i <= 3; i++) if (K_(x + i, y + j) !== 1) { ok = false; break; }
      if (!ok || [[x, y], [x + 2, y + 3]].some(([a, b]) => { const c = proj(-74.0, 40.72); return Math.hypot(a - c[0], b - c[1]) < 7; })) continue;
      spr(['.t.', 'ttt', 'ttt', '.b.'].map((r) => r), x, y, { t: '#1f7a3e', b: '#5a3a1e' });
      set(x, y + 1, '#2f9a52');
    }
    // mountains
    [[-74.7, 44.35], [-74.2, 44.45], [-73.8, 44.15], [-74.45, 43.85], [-73.95, 43.75], [-75.1, 43.95]].forEach(([lo, la]) => { const [px, py] = proj(lo, la); spr(PEAK, Math.round(px) - 4, Math.round(py) - 4, { w: '#ffffff', g: '#9a96ac', d: '#6f6c86' }); });
    [[-74.6, 42.25], [-74.25, 42.1], [-74.45, 41.95]].forEach(([lo, la]) => { const [px, py] = proj(lo, la); spr(PEAK, Math.round(px) - 4, Math.round(py) - 4, { w: '#e6f4e0', g: '#7fa88a', d: '#4f7a60' }); });
    // towns
    CITIES.forEach(([lo, la]) => { const [px, py] = proj(lo, la), x = Math.round(px), y = Math.round(py); set(x, y + 2, '#2a2a40'); set(x + 1, y + 2, '#2a2a40'); set(x, y, '#e8e4f2'); set(x + 1, y, '#e8e4f2'); set(x, y + 1, '#c9c4da'); set(x + 1, y + 1, '#c9c4da'); });
    // dotted roads between the pins
    const road = (a, b) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
      for (let i = 0; i <= n; i++) if (i % 4 < 2) { const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n); set(x, y + 1, '#7a5a1a'); set(x, y, '#ffe28a'); }
    };
    road(PINS.nyse, PINS.ithaca);
    // compass
    const cx = 17, cy = 134;
    for (let i = -5; i <= 5; i++) { set(cx + i, cy, '#cfd8ff'); set(cx, cy + i, '#cfd8ff'); }
    set(cx, cy - 6, '#ff5468'); set(cx, cy - 5, '#ff5468'); set(cx - 1, cy - 4, '#ff5468'); set(cx + 1, cy - 4, '#ff5468');
    set(cx, cy, '#ffd23f');
    const lbl = [[cx - 1, cy - 13]]; // "N"
    eachGlyph('N', (i, j) => set(lbl[0][0] + i, lbl[0][1] + j, '#ffffff'));
    return { img, water };
  }

  let mapCache = null;
  function drawMap(canvas) {
    if (!mapCache) mapCache = buildMap();
    canvas.width = MAP_W; canvas.height = MAP_H;
    const c = canvas.getContext('2d');
    const { img, water } = mapCache;
    return {
      pins: PINS, W: MAP_W, H: MAP_H,
      frame(t) {
        c.putImageData(img, 0, 0);
        const k = Math.floor(t * 2.5);
        for (let n = 0; n < 34; n++) {
          const idx = water[Math.floor(hash(n * 17 + k * 3.1) * water.length)];
          P(c, idx % MAP_W, (idx / MAP_W) | 0, '#8cc4ff');
        }
      },
    };
  }

  // =====================================================================
  //  ROOMS: Llenroc (frat house) and the Old Teahouse — 192x108
  // =====================================================================
  const SW = 192, SH = 108;

  function archPx(c, x, y, w, h, ins, fn) {
    const r = w / 2;
    for (let j = ins; j < h - ins; j++) for (let i = ins; i < w - ins; i++) {
      if (j < r) { const dx = i + 0.5 - r, dy = j + 0.5 - r; if (dx * dx + dy * dy > (r - ins) * (r - ins)) continue; }
      fn(x + i, y + j, i, j);
    }
  }

  function stained(c, x, y, w, h, seed) {
    const pal = ['#d7263d', '#2f6fd8', '#ffc83a', '#2fae6a', '#9a4fd0'];
    archPx(c, x, y, w, h, 0, (px, py) => P(c, px, py, '#1b1218'));
    archPx(c, x, y, w, h, 2, (px, py, i, j) => {
      P(c, px, py, (i % 5 === 0 || j % 5 === 0) ? '#1b1218' : pal[Math.floor(hash((i / 5 | 0) * 7 + (j / 5 | 0) * 13 + seed) * pal.length)]);
    });
    R(c, x - 2, y + h, w + 4, 2, '#3a2418');
  }

  function llenrocStatic(c) {
    // stone wall
    R(c, 0, 0, SW, 64, '#5d596e');
    const tones = ['#6f6b82', '#686479', '#767289', '#615d73'];
    for (let y = 8, r = 0; y < 62; y += 8, r++) for (let x = -((r % 2) * 8); x < SW; x += 16) {
      R(c, x + 1, y + 1, 15, 7, tones[Math.floor(hash(x * 3 + y * 7) * 4)]);
      R(c, x + 1, y + 1, 15, 1, '#807c96');
    }
    // dark wood ceiling beam + posts
    R(c, 0, 0, SW, 8, '#3a2418'); R(c, 0, 6, SW, 2, '#241209');
    for (let x = 0; x < SW; x += 6) R(c, x, 1, 1, 4, '#4d3224');
    R(c, 0, 0, 4, 64, '#3a2418'); R(c, SW - 4, 0, 4, 64, '#3a2418');
    R(c, 0, 58, SW, 6, '#3a2418'); R(c, 0, 58, SW, 1, '#5a3a26');
    // stained-glass windows
    stained(c, 16, 14, 22, 36, 1);
    stained(c, 154, 14, 22, 36, 5);
    // the big red Llenroc banner
    R(c, 78, 6, 36, 2, '#e9c46a');
    for (let j = 0; j < 36; j++) {
      const inset = j > 28 ? j - 28 : 0;
      R(c, 79 + inset, 8 + j, 34 - inset * 2, 1, j % 2 ? '#b31b1b' : '#bd2222');
    }
    R(c, 79, 8, 1, 29, '#e9c46a'); R(c, 112, 8, 1, 29, '#e9c46a'); R(c, 80, 9, 32, 1, '#e9c46a');
    ctext(c, 'LLENROC', 83, 17, '#ffffff');
    // little castle crest
    R(c, 90, 27, 12, 8, '#f4efe0'); R(c, 90, 25, 2, 2, '#f4efe0'); R(c, 94, 25, 2, 2, '#f4efe0'); R(c, 98, 25, 2, 2, '#f4efe0'); R(c, 100, 25, 2, 2, '#f4efe0');
    R(c, 94, 30, 4, 5, '#b31b1b');
    // keg on a stand
    R(c, 6, 86, 24, 6, '#5a3a22'); R(c, 6, 86, 24, 1, '#7a5232');
    R(c, 10, 62, 16, 24, '#b9bfcc'); R(c, 11, 62, 3, 24, '#e2e6ef'); R(c, 22, 62, 4, 24, '#8d93a3');
    R(c, 10, 66, 16, 2, '#7b8194'); R(c, 10, 80, 16, 2, '#7b8194'); R(c, 12, 61, 12, 2, '#d5dae6');
    R(c, 26, 73, 5, 2, '#ffd23f'); R(c, 29, 75, 2, 3, '#ffd23f');
    // floor: warm wooden planks
    R(c, 0, 64, SW, 44, '#7a4a2e');
    for (let y = 64, r = 0; y < SH; y += 6, r++) {
      R(c, 0, y, SW, 1, '#5f381f');
      for (let x = (r % 2) * 13; x < SW; x += 26) R(c, x, y, 1, 6, '#5f381f');
      R(c, 0, y + 1, SW, 1, '#86553a');
    }
    R(c, 0, 64, SW, 4, '#4a2c19');
    // red rug
    R(c, 38, 88, 116, 17, '#7d1625'); R(c, 40, 90, 112, 13, '#98213a');
    for (let x = 44; x < 150; x += 8) { R(c, x, 94, 4, 5, '#e9c46a'); R(c, x + 1, 95, 2, 3, '#7d1625'); }
    // beer-pong table + both racks of cups
    R(c, 62, 76, 68, 3, '#e6c894'); R(c, 62, 76, 68, 1, '#f6e2b8'); R(c, 62, 79, 68, 3, '#a98a60');
    R(c, 65, 82, 3, 12, '#7a5b3a'); R(c, 124, 82, 3, 12, '#7a5b3a');
    R(c, 70, 94, 52, 2, 'rgba(0,0,0,0.25)');
    const cup = (x, y) => { R(c, x, y, 5, 1, '#fff'); R(c, x, y + 1, 5, 4, '#e23b3b'); R(c, x + 1, y + 1, 1, 4, '#ff7a7a'); R(c, x + 4, y + 1, 1, 4, '#b32222'); };
    [[66, 70], [71, 70], [76, 70], [68, 72], [73, 72], [70, 74]].forEach(([x, y]) => cup(x, y));
    [[110, 70], [115, 70], [120, 70], [112, 72], [117, 72], [114, 74]].forEach(([x, y]) => cup(x, y));
    R(c, 95, 74, 2, 2, '#ffffff');
    // a stack of cups on a cooler, right side
    R(c, 168, 80, 20, 12, '#2f6fd8'); R(c, 168, 80, 20, 2, '#e9eefc'); R(c, 170, 84, 16, 1, '#1d4fa8');
    cup(172, 70); cup(178, 70); cup(175, 75);
    // neon beer sign
    R(c, 128, 20, 26, 12, '#1b1218');
  }

  function llenrocDynamic(c, t) {
    // string lights
    const cols = ['#ff5468', '#ffd23f', '#3ddc84', '#5b95ff'];
    for (let x = 0; x < SW; x++) {
      const seg = x % 48, sag = Math.round(Math.sin(seg / 48 * Math.PI) * 5);
      P(c, x, 9 + sag, '#150e22');
      if (x % 8 === 4) {
        const col = cols[(Math.floor(x / 8) + Math.floor(t * 2)) % 4];
        R(c, x, 10 + sag, 2, 3, col);
        c.globalAlpha = 0.25; R(c, x - 1, 10 + sag - 1, 4, 5, col); c.globalAlpha = 1;
      }
    }
    // neon "BEER"
    const on = Math.floor(t * 3) % 11 !== 0;
    ctext(c, 'BEER', 133, 23, on ? '#ff6fd8' : '#6a2f5e');
    if (on) { c.globalAlpha = 0.18; R(c, 128, 20, 26, 12, '#ff6fd8'); c.globalAlpha = 1; }
    R(c, 128, 20, 26, 1, '#ff6fd8'); R(c, 128, 31, 26, 1, '#ff6fd8'); R(c, 128, 20, 1, 12, '#ff6fd8'); R(c, 153, 20, 1, 12, '#ff6fd8');
    // foam drips on the keg tap
    if (Math.floor(t * 2) % 2) P(c, 30, 78, '#fff3c4');
  }

  function teaStaticBg(c) {
    R(c, 0, 0, SW, 62, '#a9cf9c');
    for (let x = 0; x < SW; x += 8) R(c, x, 0, 2, 62, '#9fc692');
    R(c, 0, 46, SW, 16, '#8a5a36'); R(c, 0, 46, SW, 2, '#b27d4e');
    for (let x = 4; x < SW; x += 20) { R(c, x, 50, 16, 10, '#7a4c2c'); R(c, x + 1, 51, 14, 8, '#865536'); }
    R(c, 0, 0, SW, 7, '#4a2e1c'); R(c, 0, 7, SW, 1, '#2a1a10');
    for (let x = 0; x < SW; x += 6) R(c, x, 1, 1, 5, '#5e3b25');
    // plaque
    R(c, 62, 9, 68, 11, '#3a2418'); R(c, 63, 10, 66, 9, '#5e3b25');
    ctext(c, 'OLD TEAHOUSE', 72, 12, '#ffd23f');
    // chalk menu board
    R(c, 52, 23, 88, 29, '#5e3b25'); R(c, 54, 25, 84, 25, '#23332b');
    ctext(c, 'MANGO TEA', 58, 28, '#ffd98a');
    ctext(c, 'BLIZZARD', 58, 35, '#c5ebb3');
    ctext(c, 'STARFRUIT', 58, 42, '#f6f79a');
    [28, 35, 42].forEach((y, i) => { const col = ['#ff9a2e', '#7fc66e', '#ffe14d'][i]; R(c, 131, y, 4, 3, col); P(c, 132, y, '#ffffff'); });
    // shelf with tea tins and jars
    R(c, 6, 40, 40, 3, '#5e3b25'); R(c, 6, 26, 40, 3, '#5e3b25');
    ['#d7263d', '#ffc83a', '#2fae6a', '#2f6fd8', '#9a4fd0'].forEach((col, i) => { R(c, 8 + i * 8, 29, 6, 11, col); R(c, 8 + i * 8, 29, 6, 2, 'rgba(255,255,255,0.35)'); R(c, 10 + i * 8, 33, 2, 3, '#fff7d6'); });
    ['#8a5a36', '#c9a26a', '#8a5a36', '#c9a26a', '#8a5a36'].forEach((col, i) => { R(c, 9 + i * 8, 17, 5, 9, col); R(c, 9 + i * 8, 16, 5, 1, '#e9d6b0'); });
    // round window with cherry blossoms
    R(c, 148, 18, 38, 30, '#5e3b25'); R(c, 150, 20, 34, 26, '#8fd0ff'); R(c, 150, 20, 34, 10, '#b8e3ff');
    R(c, 166, 20, 2, 26, '#5e3b25'); R(c, 150, 32, 34, 2, '#5e3b25');
    R(c, 150, 40, 34, 6, '#6fbf6a');
    [[154, 24], [158, 27], [172, 24], [176, 28], [156, 38], [178, 38]].forEach(([x, y]) => { R(c, x, y, 3, 3, '#ffb3cf'); P(c, x + 1, y + 1, '#ff7fa8'); });
    // wooden floor to the left of the counter
    R(c, 0, 62, SW, 46, '#c9a26a');
    for (let y = 62, r = 0; y < SH; y += 8, r++) {
      R(c, 0, y, SW, 1, '#a77f4a');
      for (let x = (r % 2) * 12; x < SW; x += 24) R(c, x, y, 1, 8, '#a77f4a');
    }
    R(c, 0, 62, SW, 3, '#7e5a30');
    R(c, 4, 94, 38, 11, '#2e9a6a'); R(c, 6, 96, 34, 7, '#3fb97a');       // welcome mat
    ctext(c, 'HI', 18, 97, '#ffffff');
  }
  function teaStaticFg(c) {
    // counter (x 44..192) with items on top
    R(c, 44, 58, 148, 4, '#d8a86a'); R(c, 44, 58, 148, 1, '#f0c88a');
    R(c, 44, 62, 148, 32, '#8a5a36');
    for (let x = 48; x < 188; x += 24) { R(c, x, 66, 20, 24, '#7a4c2c'); R(c, x + 2, 68, 16, 20, '#9a6a40'); }
    R(c, 44, 94, 148, 3, '#4a2e1c'); R(c, 44, 58, 2, 39, '#b27d4e');
    // cash register
    R(c, 54, 50, 14, 8, '#d8d4c8'); R(c, 56, 46, 10, 5, '#2b2a3a'); R(c, 57, 47, 8, 3, '#7fe0b0'); R(c, 54, 56, 14, 2, '#a9a59a');
    // three boba cups on display
    [['#ffb347', 76], ['#c5ebb3', 84], ['#f0f58a', 92]].forEach(([col, x]) => {
      R(c, x, 48, 6, 10, '#e8f6ff'); R(c, x + 1, 50, 4, 8, col); R(c, x - 1, 47, 8, 2, '#ffffff'); R(c, x + 3, 41, 1, 7, '#ff6fa8');
      R(c, x + 1, 56, 2, 2, '#3a2216'); R(c, x + 3, 56, 2, 2, '#3a2216');
    });
    // tapioca pot
    R(c, 134, 48, 16, 10, '#3a3f55'); R(c, 132, 47, 20, 2, '#5a5f78'); R(c, 150, 50, 4, 2, '#5a5f78'); R(c, 136, 50, 12, 2, '#3a2216');
    // jar of pearls
    R(c, 176, 46, 10, 12, '#e8f6ff'); R(c, 177, 50, 8, 8, '#3a2216'); R(c, 176, 44, 10, 2, '#d8a86a');
  }
  function teaDynamic(c, t) {
    const sw = Math.round(Math.sin(t * 1.6) * 1.2);
    // paper lanterns swaying from the beam
    [30, 142].forEach((x, i) => {
      const s = Math.round(Math.sin(t * 1.6 + i) * 1.4);
      R(c, x + s, 8, 1, 6, '#2a1a10');
      R(c, x - 5 + s, 14, 11, 12, '#d7263d'); R(c, x - 5 + s, 14, 11, 2, '#ffd23f'); R(c, x - 5 + s, 24, 11, 2, '#ffd23f');
      R(c, x - 3 + s, 17, 2, 6, '#ff7a6a'); R(c, x + 1 + s, 17, 2, 6, '#b3202f');
      c.globalAlpha = 0.18; R(c, x - 8 + s, 11, 17, 18, '#ffd23f'); c.globalAlpha = 1;
    });
    // neon TEA sign in the window
    const on = Math.floor(t * 3) % 9 !== 0;
    R(c, 156, 33, 11, 7, '#101820');
    ctext(c, 'TEA', 157 + 0, 34, on ? '#ff6fd8' : '#6a2f5e');
    // falling petals
    for (let i = 0; i < 5; i++) {
      const x = 152 + ((i * 9 + t * 5) % 32), y = 21 + ((i * 7 + t * 6) % 24);
      P(c, Math.floor(x), Math.floor(y), '#ffb3cf');
    }
    // steam over the tapioca pot
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.2 + i / 3) % 1;
      c.globalAlpha = 1 - p; P(c, 138 + i * 5 + Math.round(Math.sin(t * 3 + i) * 1), 45 - Math.floor(p * 14), '#ffffff'); c.globalAlpha = 1;
    }
  }
  function teaDynamicFg(c, t) {
    // maneki-neko waving on the counter
    const up = Math.floor(t * 3) % 2 === 0;
    R(c, 160, 42, 12, 16, '#fff7ea'); R(c, 161, 38, 10, 6, '#fff7ea');
    R(c, 160, 36, 3, 3, '#fff7ea'); R(c, 169, 36, 3, 3, '#fff7ea'); P(c, 161, 37, '#ff9ab0'); P(c, 170, 37, '#ff9ab0');
    P(c, 163, 40, '#2a2a3a'); P(c, 168, 40, '#2a2a3a'); R(c, 165, 42, 2, 1, '#ff6a6a');
    R(c, 160, 45, 12, 2, '#d7263d'); R(c, 164, 47, 4, 3, '#ffd23f');
    if (up) R(c, 171, 34, 3, 9, '#fff7ea'); else R(c, 171, 40, 3, 7, '#fff7ea');
    R(c, 160, 56, 12, 2, '#d8d4c8');
  }

  const SCENES = {
    llenroc:  { bgStatic: llenrocStatic, bgDyn: llenrocDynamic },
    teahouse: { bgStatic: teaStaticBg, bgDyn: teaDynamic, fgStatic: teaStaticFg, fgDyn: teaDynamicFg },
  };

  function runScene(bgCanvas, fgCanvas, name) {
    const def = SCENES[name] || REG.scene[name];
    if (!def) throw new Error('Art.runScene: unknown scene ' + name);
    const mk = () => { const o = document.createElement('canvas'); o.width = SW; o.height = SH; return o; };
    bgCanvas.width = SW; bgCanvas.height = SH;
    const bgS = mk(); def.bgStatic(bgS.getContext('2d'));
    let fgS = null;
    if (fgCanvas && def.fgStatic) { fgCanvas.width = SW; fgCanvas.height = SH; fgS = mk(); def.fgStatic(fgS.getContext('2d')); }
    const bg = bgCanvas.getContext('2d'), fg = fgCanvas ? fgCanvas.getContext('2d') : null;
    const draw = (t) => {
      bg.clearRect(0, 0, SW, SH); bg.drawImage(bgS, 0, 0); if (def.bgDyn) def.bgDyn(bg, t);
      if (fg && fgS) { fg.clearRect(0, 0, SW, SH); fg.drawImage(fgS, 0, 0); if (def.fgDyn) def.fgDyn(fg, t); }
    };
    let timer = null;
    const start = () => {
      if (timer) return;
      const t0 = performance.now();
      draw(0);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => draw((performance.now() - t0) / 1000), 140);
    };
    start();
    return { stop() { if (timer) { clearInterval(timer); timer = null; } }, start, draw };
  }

  // small versions of the three buildings, drawn 1:1 on the map
  function pinGrid(id) {
    if (id === 'nyse') {
      const g = grid(16, 16);
      art(g, 0, 0, [
        '.......p........', '.......prr......', '.......p........', '.......SS.......', '......SSSS......',
        '.....SSggSS.....', '....SSSggSSS....', '...SSSSSSSSSS...', '..dddddddddddd..', '..SSSSSSSSSSSS..',
      ], { p: '#cfd0dc', r: '#d7263d', S: '#ece7d9', g: '#ffd23f', d: '#8c8574' });
      box(g, 3, 10, 10, 4, '#4a4658');
      [3, 6, 9, 12].forEach((x) => box(g, x, 10, 1, 4, '#ece7d9'));
      row(g, 2, 13, 14, '#ece7d9'); row(g, 1, 14, 15, '#bdb6a2');
      return outlined(g, OUT);
    }
    if (id === 'llenroc') {
      const g = grid(16, 14);
      art(g, 0, 0, [
        '.......p........', '.......pcc......', '......RRRR......', '......TTTT......', '......TWWT......', '......TWWT......',
        '......TTTT......', '.RR...TTTT...RR.', 'RRRR..TTTT..RRRR', 'SSSSSSTTTTSSSSSS', 'SWWSSSTTTTSSSWWS',
        'SWWSSSTKKTSSSWWS', 'SSSSSSTKKTSSSSSS', 'SSSSSSSSSSSSSSSS',
      ], { p: '#cfd0dc', c: '#c8102e', R: '#4d4a68', T: '#c8c1b4', S: '#aaa296', W: '#ffd26a', K: '#7d1625' });
      return outlined(g, OUT);
    }
    const g = grid(16, 12);
    art(g, 0, 0, [
      '.......gg.......', '.....GGGGGG.....', '...GGGGGGGGGG...', '.hGGGGGGGGGGGG..', 'hhGGGGGGGGGGGGGG',
      '..BByByyBByBB...', '..WWWWWWWWWWWW..', '..WLLWWWWWWDDW..', '..WLLWWWWWWDDW..', '..WWWWWWWWWDDW..',
      '..WWWWWWWWWDDW..', '..SSSSSSSSSSSS..',
    ], { g: '#ffd23f', G: '#2e9a6a', h: '#58d19a', B: '#5e3b25', y: '#ffd23f', W: '#f4e8c8', L: '#ffe9a8', D: '#c0392b', S: '#9a96ac' });
    return outlined(g, OUT);
  }

  // ---------- public API ----------
  global.Art = {
    SW, SH, PINS, IPINS, PIN_SIZE, MAP_W, MAP_H,
    text: ctext, textWidth: textW, hash,
    // ---- extension points for art2.js and the location modules ----
    // helpers: R(ctx,x,y,w,h,col) rect · P(ctx,x,y,col) pixel · ctext(ctx,str,x,y,col) 3x5 font · gtext(grid,...) · hash(n) -> 0..1
    h: { R, P, ctext, gtext, hash, SW, SH, archPx },
    // def = { bgStatic(ctx), bgDyn?(ctx,t), fgStatic?(ctx), fgDyn?(ctx,t) } — 192x108 canvases; runScene(bg, fg, name) animates it
    registerScene(name, def) { REG.scene[name] = def; },
    // fn(id) -> colour grid (use Sprites.kit) for a 16-ish px map pin / a ~24-30px place-card icon
    registerPin(id, fn) { REG.pin[id] = fn; },
    registerBuilding(id, fn) { REG.building[id] = fn; },
    // fn(canvas) -> { frame(t) } draws the 192x152 Ithaca campus map (uses Art.IPINS for where the pins go)
    registerIthacaMap(fn) { REG.ithaca = fn; },
    drawIthaca(canvas) { return REG.ithaca ? REG.ithaca(canvas) : drawMap(canvas); },
    drawMap,
    drawPin(canvas, id) { paint(canvas, REG.pin[id] ? REG.pin[id](id) : pinGrid(id)); },
    drawBuilding(canvas, id) { paint(canvas, REG.building[id] ? REG.building[id](id) : id === 'nyse' ? nyseGrid() : id === 'llenroc' ? llenrocGrid() : teaGrid()); },
    drawDrink(canvas, id) { paint(canvas, drinkGrid(id)); },
    drawCup(canvas, kind) { paint(canvas, soloGrid(kind === 'beer')); },
    drawMug(canvas) { paint(canvas, mugGrid()); },
    drawCoin(canvas) { paint(canvas, coinGrid()); },
    runScene,
  };
})(window);
