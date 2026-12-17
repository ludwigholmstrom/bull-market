/* Bull Market v1.1 — more pixel art: the Ithaca / Cornell map, plus pins and
 * card icons for Ithaca, Carl Becker House, the Farmers Market, Wegmans, Noyes
 * and Libe Slope. Loaded right after art.js; everything plugs in through
 * Art.registerIthacaMap / registerPin / registerBuilding.
 */
(function (global) {
  'use strict';

  const K = global.Sprites.kit;
  const { grid, put, box, row, art, outlined, paint } = K;
  const OUT = K.OUTLINE;
  const hash = global.Art.hash;
  const W = 192, H = 152;

  // pins that needed a little room: keep them on land away from the lake tip
  // (positions from art.js are fine; nudge here if the terrain ever demands it)
  const IP = global.Art.IPINS;

  // =====================================================================
  //  PIN SPRITES (drawn 1:1 on the maps)
  // =====================================================================

  // McGraw Tower: brick clock tower, white clock face, green copper spire — 14x18
  function ithacaPin() {
    const g = grid(14, 18);
    art(g, 0, 0, [
      '......yy......',
      '.....gGGg.....',
      '.....gGGg.....',
      '....gGGGGg....',
      '....gGGGGg....',
      '...gGGGGGGg...',
      '..ssssssssss..',
      '...bsbbbbsbB..',
      '...bsbbbbsbB..',
      '...bbwwwwbbB..',
      '...bbwkkwbbB..',
      '...bbwwwwbbB..',
      '...bbbbbbbbB..',
      '...bsbbbbsbB..',
      '...bbbbbbbbB..',
      '..ssssssssss..',
      '..BBBBBBBBBB..',
      '..dddddddddd..',
    ], { y: '#ffd23f', g: '#2f8a6c', G: '#58c9a6', s: '#d8d0c0', b: '#b5543a', B: '#8a3a28', w: '#ffffff', k: '#2b2a3a', d: '#8c8574' });
    return outlined(g, OUT);
  }

  // Carl Becker House: brick residence hall, slate gables, lit windows — 16x14
  function beckerPin() {
    const g = grid(16, 14);
    art(g, 0, 0, [
      '....h.......h...',
      '...hRR.....hRR..',
      '..RrRRR...RrRRR.',
      '.RrRRRRRRRrRRRRR',
      '.bbbbbbbbbbbbbb.',
      '.bWbbWbbbbWbbWb.',
      '.bbbbbbbbbbbbbB.',
      '.bWbbWbDDbWbbWB.',
      '.bbbbbbDDbbbbbB.',
      '.bWbbWbDDbWbbWB.',
      '.bbbbbbDDbbbbbB.',
      '.sssssssssssssss',
      '.GGGGGGGGGGGGGG.',
      '................',
    ], { h: '#8a3a28', R: '#4d4a68', r: '#6b6890', b: '#b5543a', B: '#8a3a28', W: '#ffd26a', D: '#5e3b25', s: '#d8d0c0', G: '#58b85a' });
    return outlined(g, OUT);
  }

  // Farmers market: striped awnings over crates of produce — 16x12
  function marketPin() {
    const g = grid(16, 12);
    art(g, 0, 0, [
      '................',
      '.RWRWRWRWRWRWRW.',
      'RWRWRWRWRWRWRWRW',
      '.WRWRWRWRWRWRWR.',
      '.p............p.',
      '.p..yy..oo....p.',
      '.p.yyyyoooo.gGp.',
      '.ttttttttttttt..',
      '.toGoGyyoGGooGt.',
      '.tGoyyGGooGyyot.',
      '.ttttttttttttt..',
      '.d............d.',
    ], { R: '#d7263d', W: '#ffffff', p: '#7a5230', y: '#ffd23f', o: '#ff8a2e', G: '#58b85a', g: '#7fd05a', t: '#c9a26a', d: '#5e3b25' });
    return outlined(g, OUT);
  }

  // Wegmans: red sign band with a white W, glass doors, a shopping cart — 16x12
  function wegmansPin() {
    const g = grid(16, 12);
    art(g, 0, 0, [
      '................',
      '.rrrrrrrrrrrrrr.',
      '.rrwrrrwrwrrrrr.',
      '.rrrwrwrwrwrrrr.',
      '.rrrrwrrrrwrrrr.',
      '.cccccccccccccc.',
      '.cGGcGggGcGGcccc',
      '.cGGcGggGcGGcckk',
      '.cGGcGggGcGGckkk',
      '.cccccccccccck.k',
      '.ssssssssssssssk',
      '................',
    ], { r: '#d7263d', w: '#ffffff', c: '#f4e8c8', G: '#8fd0ff', g: '#c9ecff', s: '#9a96ac', k: '#4a4a60' });
    return outlined(g, OUT);
  }

  // Noyes rec centre: glass front, concrete roof, hoop on the side — 16x13
  function noyesPin() {
    const g = grid(16, 13);
    art(g, 0, 0, [
      '................',
      '.ssssssssssss.ww',
      '.sSSSSSSSSSSs.wr',
      '.sCCmCCmCCmCs.ww',
      '.sCCmCCmCCmCs.ok',
      '.sCCmCCmCCmCs.pn',
      '.sCCmCCmCCmCs.p.',
      '.sCCmCCmCCmCs.p.',
      '.sCCmCCkkCmCs.p.',
      '.sCCmCCkkCmCs.p.',
      '.ssssssssssss.p.',
      '.BBBBBBBBBBBB.p.',
      '................',
    ], { s: '#bdb6a2', S: '#8c8574', C: '#8fd0ff', m: '#3a4a6a', k: '#2b2a3a', w: '#ffffff', r: '#d7263d', o: '#ff8a2e', n: '#e8eefc', p: '#8d93a3', B: '#6f6c86' });
    return outlined(g, OUT);
  }

  // Libe Slope: snowy hill, the library tower on top, a cardboard-box sled — 16x14
  function libePin() {
    const g = grid(16, 14);
    art(g, 0, 0, [
      '.......rr.......',
      '......rRRr......',
      '......bbbb......',
      '......bwwb......',
      '.....sbbbbs.....',
      '...sssbWWbsss...',
      '.wwwwwwwwwwwwww.',
      '..wwwwwwwwwwww..',
      '.wwwwwwwwwwwwwG.',
      'wwwwwwwwwwwwwGGG',
      'wwcwwwwwwwwwwwGg',
      'wwwwxxwwwwwwwwww',
      'wnwwxxwwwwwwwnww',
      'nnnnnnnnnnnnnnnn',
    ], { r: '#4a8a6c', R: '#2f6a50', b: '#b5543a', w: '#ffffff', W: '#ffd26a', s: '#d8d0c0', n: '#cfe6ff', c: '#bfe0ff', x: '#b27d4e', G: '#2f8a48', g: '#1f6a38' });
    return outlined(g, OUT);
  }

  // =====================================================================
  //  CARD ICONS (bigger, shown ~48px wide on the place cards)
  // =====================================================================
  function ithacaCard() {
    const g = grid(24, 30);
    const BR = '#b5543a', BRd = '#8a3a28', BRh = '#d27a58', S = '#d8d0c0', Sd = '#a89f8e', CG = '#58c9a6', CGd = '#2f8a6c';
    box(g, 11, 0, 2, 2, '#ffd23f');
    [[11, 12, 2], [10, 13, 3], [10, 13, 4], [9, 14, 5], [9, 14, 6], [8, 15, 7], [8, 15, 8]].forEach(([a, b, y]) => {
      row(g, a, b, y, CG); put(g, b, y, CGd); put(g, a, y, '#8fe8cc');
    });
    row(g, 6, 17, 9, S); row(g, 6, 17, 10, Sd);                                // cornice
    box(g, 7, 11, 10, 17, BR); box(g, 16, 11, 1, 17, BRd); box(g, 7, 11, 1, 17, BRh);
    [[8, 12], [11, 12], [14, 12]].forEach(([x, y]) => { box(g, x, y, 2, 4, '#2b2a3a'); put(g, x, y, S); put(g, x + 1, y, S); });   // belfry arches
    box(g, 9, 17, 6, 6, '#ffffff'); box(g, 10, 18, 4, 4, '#f4f1e8');            // clock face
    put(g, 11, 19, '#2b2a3a'); put(g, 11, 20, '#2b2a3a'); put(g, 12, 20, '#2b2a3a'); put(g, 12, 21, '#2b2a3a');
    row(g, 9, 14, 17, '#cfc9b8'); row(g, 9, 9, 22, '#cfc9b8');
    [[9, 24], [14, 24]].forEach(([x, y]) => { box(g, x, y, 2, 2, '#ffd26a'); });
    row(g, 6, 17, 28, S); row(g, 5, 18, 29, Sd);
    return outlined(g, OUT);
  }

  function beckerCard() {
    const g = grid(30, 24);
    const BR = '#b5543a', BRd = '#8a3a28', RF = '#4d4a68', RFh = '#6b6890', W = '#ffd26a', S = '#d8d0c0';
    // twin gables + slate roof
    [[0, 29, 6], [1, 28, 5]].forEach(([a, b, y]) => row(g, a, b, y, RF));
    [[4, 11], [18, 25]].forEach(([a, b]) => { for (let i = 0; i < 5; i++) { row(g, a + i, b - i, i + 1, RF); put(g, a + i, i + 1, RFh); } });
    box(g, 7, 2, 2, 2, W); box(g, 21, 2, 2, 2, W);                              // attic lights
    box(g, 12, 0, 1, 5, '#cfd0dc'); box(g, 13, 0, 3, 2, '#d7263d');             // flag
    row(g, 0, 29, 7, RFh);
    box(g, 1, 8, 28, 13, BR); box(g, 28, 8, 1, 13, BRd);
    for (let y = 10; y < 19; y += 4) for (let x = 3; x < 27; x += 5) { if (x >= 12 && x <= 17) continue; box(g, x, y, 3, 3, W); put(g, x, y, '#fff3b0'); row(g, x, x + 2, y + 3, S); }
    box(g, 12, 9, 6, 12, S); box(g, 13, 11, 4, 10, '#5e3b25'); put(g, 16, 16, '#ffd23f');   // entrance
    [12, 17].forEach((x) => box(g, x, 9, 1, 12, '#ffffff'));
    row(g, 11, 18, 8, '#ffffff');
    row(g, 0, 29, 21, S); row(g, 1, 28, 22, '#a89f8e');
    row(g, 0, 29, 23, '#58b85a');
    return outlined(g, OUT);
  }

  function marketCard() {
    const g = grid(30, 24);
    // bunting
    for (let x = 0; x < 30; x++) put(g, x, 0, '#7a5230');
    [2, 6, 10, 14, 18, 22, 26].forEach((x, i) => { box(g, x, 1, 2, 2, ['#d7263d', '#ffd23f', '#3fb97a', '#5b95ff'][i % 4]); });
    // striped awning
    for (let y = 4; y < 9; y++) for (let x = 1; x < 29; x++) put(g, x, y, ((x >> 1) + (y > 6 ? 1 : 0)) % 2 ? '#ffffff' : '#d7263d');
    for (let x = 1; x < 29; x += 2) put(g, x, 9, (x >> 1) % 2 ? '#ffffff' : '#d7263d');
    box(g, 1, 9, 1, 12, '#7a5230'); box(g, 28, 9, 1, 12, '#7a5230');
    // produce crates
    const crate = (x, y, w, col, col2) => { box(g, x, y + 2, w, 4, '#c9a26a'); row(g, x, x + w - 1, y + 2, '#e6c894'); for (let i = 0; i < w - 1; i += 2) { put(g, x + i, y + 1, col); put(g, x + i + 1, y + 1, col2); put(g, x + i, y, col2); } };
    crate(3, 14, 8, '#d7263d', '#ff6b6b');              // apples
    crate(12, 14, 7, '#ff8a2e', '#ffb347');             // pumpkins/oranges
    crate(20, 14, 8, '#ffd23f', '#fff3a0');             // corn
    box(g, 2, 20, 26, 3, '#a77f4a'); row(g, 2, 27, 20, '#c9a26a');
    // milk jugs on the counter
    [[7, 10], [22, 10]].forEach(([x, y]) => { box(g, x, y, 3, 4, '#ffffff'); box(g, x + 1, y - 1, 1, 1, '#5b95ff'); put(g, x + 2, y + 1, '#cfd8ee'); });
    row(g, 0, 29, 23, '#58b85a');
    return outlined(g, OUT);
  }

  function wegmansCard() {
    const g = grid(30, 24);
    const R = '#d7263d', Rd = '#a01a2c';
    box(g, 1, 1, 28, 8, R); row(g, 1, 28, 8, Rd);
    // big white W
    [[4, 2], [5, 3], [6, 4], [7, 5], [8, 6], [9, 5], [10, 4], [11, 3], [12, 4], [13, 5], [14, 6], [15, 5], [16, 4], [17, 3], [18, 2]].forEach(([x, y]) => { put(g, x + 2, y, '#ffffff'); put(g, x + 3, y, '#ffffff'); });
    row(g, 24, 27, 4, '#ffffff'); row(g, 24, 27, 6, '#ffd23f');
    box(g, 1, 9, 28, 12, '#f4e8c8'); box(g, 28, 9, 1, 12, '#d8c9a0');
    box(g, 3, 11, 7, 6, '#8fd0ff'); box(g, 20, 11, 7, 6, '#8fd0ff'); row(g, 4, 8, 12, '#c9ecff');
    [3, 20].forEach((x) => { box(g, x + 3, 11, 1, 6, '#f4e8c8'); });
    box(g, 11, 11, 8, 10, '#8fd0ff'); box(g, 14, 11, 2, 10, '#4a4a60'); row(g, 12, 17, 12, '#c9ecff');
    // shopping cart out front
    box(g, 21, 18, 6, 3, '#9a96ac'); row(g, 21, 26, 18, '#cfd4e6'); put(g, 20, 17, '#4a4a60'); put(g, 21, 17, '#4a4a60'); put(g, 22, 19, '#4a4a60');
    put(g, 22, 21, '#2b2a3a'); put(g, 25, 21, '#2b2a3a'); put(g, 23, 17, '#ff8a2e'); put(g, 25, 17, '#58b85a');
    row(g, 0, 29, 21, '#9a96ac'); row(g, 0, 29, 22, '#6f6c86');
    row(g, 0, 29, 23, '#3a3a52');
    return outlined(g, OUT);
  }

  function noyesCard() {
    const g = grid(30, 24);
    const C = '#8fd0ff', M = '#3a4a6a';
    box(g, 1, 2, 22, 3, '#bdb6a2'); row(g, 1, 22, 4, '#8c8574');                // overhanging roof
    box(g, 2, 5, 20, 15, C);
    for (let x = 2; x < 22; x += 4) box(g, x, 5, 1, 15, M);
    row(g, 2, 21, 12, M); row(g, 3, 7, 7, '#c9ecff'); row(g, 11, 15, 8, '#c9ecff');
    box(g, 9, 14, 6, 6, '#2b2a3a'); box(g, 11, 14, 2, 6, '#4a5a7a');             // doors
    // dumbbell sign
    box(g, 6, 0, 10, 1, '#d7263d'); box(g, 5, 0, 1, 2, '#2b2a3a'); box(g, 16, 0, 1, 2, '#2b2a3a');
    box(g, 1, 20, 22, 2, '#6f6c86'); row(g, 0, 23, 22, '#bdb6a2');
    // hoop + ball
    box(g, 26, 8, 1, 14, '#8d93a3');
    box(g, 24, 3, 5, 5, '#ffffff'); box(g, 26, 5, 2, 2, '#d7263d');
    row(g, 23, 25, 8, '#ff8a2e'); [23, 24, 25].forEach((x, i) => put(g, x, 9 + (i % 2), '#e8eefc'));
    box(g, 23, 17, 4, 4, '#ff8a2e'); row(g, 23, 26, 18, '#8a3a00'); put(g, 24, 17, '#ffb347');
    row(g, 0, 29, 23, '#58b85a');
    return outlined(g, OUT);
  }

  function libeCard() {
    const g = grid(30, 26);
    const SN = '#ffffff', SNs = '#cfe6ff', SNd = '#a6c8ea';
    // library tower on top
    box(g, 12, 0, 1, 2, '#ffd23f');
    [[12, 13, 2], [11, 14, 3], [10, 15, 4]].forEach(([a, b, y]) => { row(g, a, b, y, '#4a8a6c'); put(g, a, y, '#7fd0b0'); });
    box(g, 10, 5, 6, 8, '#b5543a'); box(g, 15, 5, 1, 8, '#8a3a28'); box(g, 12, 6, 2, 3, '#ffd26a');
    row(g, 8, 17, 13, '#d8d0c0'); box(g, 5, 14, 16, 4, '#d8d0c0'); [6, 9, 12, 15, 18].forEach((x) => box(g, x, 15, 2, 3, '#ffd26a'));
    // snowy slope
    for (let y = 18; y < 26; y++) { const a = Math.max(0, 8 - (y - 18) * 2), b = 29 - Math.max(0, (y - 18) * 0); row(g, a, b, y, ((y + 1) % 3 === 0) ? SNs : SN); }
    row(g, 0, 29, 25, SNd);
    // diagonal sled tracks + box sled
    [[9, 19], [11, 21], [13, 23]].forEach(([x, y]) => { put(g, x, y, SNd); put(g, x + 3, y, SNd); });
    box(g, 14, 21, 5, 3, '#b27d4e'); row(g, 14, 18, 21, '#d8a86a'); put(g, 16, 22, '#8a5a2e');
    box(g, 15, 19, 3, 2, '#ff8a9a');                                           // rider's hat
    // pines
    [[22, 14], [26, 17]].forEach(([x, y]) => { row(g, x, x, y, '#1f7a3e'); row(g, x - 1, x + 1, y + 1, '#1f7a3e'); row(g, x - 2, x + 2, y + 2, '#2f9a52'); row(g, x - 3, x + 3, y + 3, '#1f7a3e'); put(g, x, y + 4, '#5a3a1e'); put(g, x, y + 5, '#5a3a1e'); });
    return outlined(g, OUT);
  }

  // =====================================================================
  //  THE ITHACA MAP — 192x152, rasterised per pixel like the NY map
  // =====================================================================
  const rgbCache = {};
  const rgb = (hex) => rgbCache[hex] || (rgbCache[hex] = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]);

  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const LAKE = [[62, -2], [112, -2], [110, 12], [106, 24], [100, 31], [93, 36], [86, 37], [80, 35], [73, 29], [68, 20], [64, 9]];
  const FALL = [[193, 41], [178, 35], [166, 32], [152, 31], [138, 27], [124, 23], [112, 20]];
  const CASC = [[193, 128], [172, 132], [150, 138], [128, 141], [104, 137], [82, 143], [60, 147], [40, 146], [-2, 150]];
  const FALLS = [[168, 32], [146, 30], [128, 24]];                       // waterfalls along Fall Creek
  const SLOPE = [[100, 97], [126, 94], [133, 104], [125, 114], [99, 113], [94, 104]];   // Libe Slope
  const HOME = { x: 98, y: 76 };                                          // the walker's town-square spot

  const g2 = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  const elev = (x, y) => Math.max(g2(x, y, 172, 98, 44, 46) * 0.95, g2(x, y, 6, 108, 34, 36) * 0.9, g2(x, y, 182, 20, 34, 26) * 0.85, g2(x, y, 40, 150, 40, 14) * 0.5);

  function buildIthaca() {
    const kind = new Uint8Array(W * H);            // 0 land · 1 lake · 2 creek
    const K_ = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : kind[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const wob = (hash(y * 3.1 + 7) - 0.5) * 2.4;
      if (inPoly(x + 0.5 + wob, y + 0.5, LAKE)) kind[y * W + x] = 1;
    }
    const carve = (pts, w) => {
      for (let s = 0; s < pts.length - 1; s++) {
        const [ax, ay] = pts[s], [bx, by] = pts[s + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
        for (let i = 0; i <= n; i++) {
          const cx = Math.round(ax + (bx - ax) * i / n), cy = Math.round(ay + (by - ay) * i / n + Math.sin((cx + s * 7) * 0.45) * 0.9);
          for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) if (K_(cx + k, cy + j) === 0 && cx + k >= 0 && cy + j >= 0 && cx + k < W && cy + j < H) kind[(cy + j) * W + cx + k] = 2;
        }
      }
    };
    carve(FALL, 2); carve(CASC, 2);

    const img = new ImageData(W, H);
    const set = (x, y, hex) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const c = rgb(hex), i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    const nearKind = (x, y, r, kk) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (K_(x + i, y + j) === kk) return true; return false; };
    const adj4 = (x, y, kk) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => K_(x + a, y + b) === kk);

    // ---- areas we keep clear of props (pins + their labels + the walker's spot) ----
    const keep = Object.values(IP).map((p) => [p.x - 10, p.y - 21, 32, 36]);
    keep.push([HOME.x - 10, HOME.y - 20, 20, 26]);
    keep.push([2, 118, 32, 34]);                                           // compass corner
    const inSlope = (x, y) => inPoly(x + 0.5, y + 0.5, SLOPE);
    const free = (x, y, w, h) => {
      for (const [kx, ky, kw, kh] of keep) if (x < kx + kw && x + w > kx && y < ky + kh && y + h > ky) return false;
      for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (K_(x + i, y + j) !== 0 || inSlope(x + i, y + j)) return false;
      return true;
    };
    const inQuad = (x, y) => x >= 118 && x < 152 && y >= 58 && y < 94;
    const inPlaza = (x, y) => ((x - HOME.x) / 9.5) ** 2 + ((y - (HOME.y + 4)) / 5.2) ** 2 <= 1;
    const inTown = (x, y) => x >= 58 && x < 114 && y >= 42 && y < 100;

    // ---- ground ----
    const water = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = kind[y * W + x];
      if (k === 1) {
        const shallow = nearKind(x, y, 2, 0) || nearKind(x, y, 2, 2);
        set(x, y, shallow ? ((x + y) % 2 ? '#2f6fc4' : '#2a66b8') : ((x + y) % 4 === 0 ? '#1f5099' : '#1b4a8f'));
        water.push(y * W + x);
      } else if (k === 2) {
        set(x, y, (x + y) % 3 === 0 ? '#5aa0ee' : '#3d84dc');
        water.push(y * W + x);
      } else {
        const e = elev(x, y);
        let c;
        if (adj4(x, y, 1)) c = '#f1e2a8';                                   // sandy lake shore
        else if (adj4(x, y, 2)) c = (x + y) % 2 ? '#8f8478' : '#a39787';    // gorge rock
        else if (inPlaza(x, y)) c = (x + y) % 2 ? '#d8cfae' : '#c9bf9a';
        else if (inQuad(x, y)) c = ((y >> 1) % 2) ? '#a8dc6c' : '#9ad060';
        else if (inTown(x, y)) c = ((x >> 2) + (y >> 2)) % 2 ? '#b5cf72' : '#a9c968';
        else {
          const lvl = Math.max(0, Math.min(3, Math.floor(e * 4 + ((x + y) & 1 ? 0.14 : -0.14))));
          if (lvl === 0) c = hash((x >> 2) * 31 + (y >> 2) * 17) > 0.55 ? '#9fd25f' : ((x + y) % 5 === 0 ? '#4fae5a' : '#58b85a');
          else if (lvl === 1) c = (x + y) % 5 === 0 ? '#4fae5a' : '#58b85a';
          else if (lvl === 2) c = (x + y) % 4 === 0 ? '#3d9a52' : '#43a152';
          else c = (x + y) % 4 === 0 ? '#2f8a48' : '#349048';
        }
        set(x, y, c);
      }
    }
    // foam along the lake shore
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (K_(x, y) === 1 && nearKind(x, y, 1, 0) && hash(x * 13 + y * 7) > 0.6) set(x, y, '#cfe6ff');

    const blit = (gr, x0, y0) => gr.forEach((r, j) => r.forEach((c, i) => { if (c) set(x0 + i, y0 + j, c); }));
    const tinySpr = (rows, pal) => { const gr = grid(rows[0].length, rows.length); art(gr, 0, 0, rows, pal); return gr; };

    // ---- Libe Slope: a striped white-and-green hillside ----
    for (let y = 90; y < 118; y++) for (let x = 90; x < 136; x++) {
      if (!inSlope(x, y)) continue;
      const edge = !inSlope(x - 1, y) || !inSlope(x + 1, y) || !inSlope(x, y - 1) || !inSlope(x, y + 1);
      const s = (x + y * 2) % 8;
      set(x, y, edge ? '#2f8a48' : s < 3 ? '#ffffff' : s < 4 ? '#bfe0ff' : s < 7 ? '#58b85a' : '#3d9a52');
    }
    [[106, 100], [118, 106], [110, 109]].forEach(([x, y]) => { set(x, y, '#b27d4e'); set(x + 1, y, '#b27d4e'); set(x, y + 1, '#8a5a2e'); set(x + 1, y + 1, '#8a5a2e'); });   // cardboard sleds
    for (let i = 0; i < 8; i++) { set(103 + i, 99 + i, '#9ac4e8'); set(115 + (i >> 1), 101 + i, '#9ac4e8'); }                                                         // sled tracks

    // ---- downtown streets + rooftops ----
    for (let x = 60; x < 112; x += 13) for (let y = 44; y < 99; y++) if (K_(x, y) === 0 && !inPlaza(x, y) && !inSlope(x, y)) set(x, y, '#cfc7b0');
    for (let y = 48; y < 99; y += 12) for (let x = 60; x < 112; x++) if (K_(x, y) === 0 && !inPlaza(x, y) && !inSlope(x, y)) set(x, y, '#cfc7b0');
    const ROOFS = ['#6b6890', '#b5543a', '#e8dcb0', '#8a7a8a', '#c9703c'];
    for (let gy = 48; gy < 98; gy += 12) for (let gx = 60; gx < 112; gx += 13) {
      for (let n = 0; n < 4; n++) {
        if (hash(gx * 5 + gy * 3 + n * 11) < 0.15) continue;
        const bx = gx + 2 + (n % 2) * 6, by = gy + 2 + (n >> 1) * 5;
        if (!free(bx, by, 5, 4)) continue;
        const col = ROOFS[Math.floor(hash(bx * 7 + by * 3) * ROOFS.length)];
        const gr = grid(5, 4); box(gr, 0, 0, 4, 3, col); row(gr, 1, 3, 0, lightHex(col)); put(gr, 0, 0, lightHex(col)); row(gr, 0, 4, 3, '#2f2f44'); put(gr, 4, 1, '#2f2f44'); put(gr, 4, 2, '#2f2f44');
        blit(gr, bx, by);
      }
    }    function lightHex(hex) { const c = rgb(hex); return '#' + c.map((v) => Math.min(255, v + 40).toString(16).padStart(2, '0')).join(''); }
    // plaza fountain
    set(HOME.x - 1, HOME.y + 5, '#5aa0ee'); set(HOME.x, HOME.y + 5, '#8cc4ff'); set(HOME.x + 1, HOME.y + 5, '#5aa0ee'); set(HOME.x, HOME.y + 4, '#cfe6ff');

    // ---- the Cornell quad: paths, stone halls, McGraw Tower ----
    for (let x = 118; x < 152; x++) set(x, 76, '#e6d9a8');
    for (let y = 58; y < 94; y++) set(135, y, '#e6d9a8');
    for (let i = 0; i < 14; i++) { set(122 + i, 66 + Math.floor(i * 0.9), '#e6d9a8'); }
    const HALLS = [[122, 60, 10, 6], [140, 70, 9, 6], [140, 80, 10, 6], [140, 90, 9, 5], [152, 72, 8, 6], [154, 84, 9, 6], [156, 96, 9, 6], [164, 66, 8, 6], [166, 80, 8, 6], [140, 100, 9, 5], [150, 104, 8, 6]];
    HALLS.forEach(([hx, hy, hw, hh]) => {
      if (!free(hx, hy, hw, hh)) return;
      const gr = grid(hw, hh); box(gr, 0, 0, hw, hh, '#8a8aa8'); row(gr, 0, hw - 1, 0, '#b4b4cc'); row(gr, 0, hw - 1, hh - 1, '#5e5e7c');
      for (let i = 2; i < hw - 1; i += 3) put(gr, i, 2, '#ffd26a');
      blit(outlined((() => { const o = grid(hw + 2, hh + 2); for (let j = 0; j < hh; j++) for (let i = 0; i < hw; i++) o[j + 1][i + 1] = gr[j][i]; return o; })(), OUT), hx - 1, hy - 1);
    });
    // McGraw Tower
    (function () {
      const tw = tinySpr([
        '..y..', '..g..', '.ggg.', '.ggg.', 'sssss', 'bbbbb', 'bwwwb', 'bwkwb', 'bwwwb', 'bbbbb', 'bsbsb', 'bbbbb', 'bsbsb', 'bBBBB',
      ], { y: '#ffd23f', g: '#2f8a6c', s: '#d8d0c0', b: '#b5543a', B: '#8a3a28', w: '#ffffff', k: '#2b2a3a' });
      const o = grid(7, 16); for (let j = 0; j < 14; j++) for (let i = 0; i < 5; i++) o[j + 1][i + 1] = tw[j][i];
      blit(outlined(o, OUT), 136, 49);
    })();

    // ---- West Campus dorms ----
    [[3, 80, 9, 6], [14, 76, 9, 6], [3, 98, 8, 6], [4, 114, 9, 6], [18, 122, 9, 5], [6, 130, 9, 5]].forEach(([hx, hy, hw, hh]) => {
      if (!free(hx, hy, hw, hh)) return;
      const o = grid(hw + 2, hh + 2);
      for (let j = 0; j < hh; j++) for (let i = 0; i < hw; i++) o[j + 1][i + 1] = j === 0 ? '#d27a58' : j === hh - 1 ? '#6e2e20' : '#b5543a';
      for (let i = 2; i < hw - 1; i += 3) o[3][i + 1] = '#ffd26a';
      blit(outlined(o, OUT), hx - 1, hy - 1);
    });

    // ---- trees: dense on the hills and along the edges, a few golden ones ----
    const TREE = ['.t.', 'ttt', 'ttt', '.b.'], ROUND = ['.tt.', 'tttt', 'tttt', '..b.'];
    for (let gy = 2; gy < H - 4; gy += 4) for (let gx = 2; gx < W - 4; gx += 4) {
      const x = gx + Math.floor(hash(gx * 3 + gy * 5) * 3), y = gy + Math.floor(hash(gx * 7 + gy * 11) * 3);
      const edge = Math.min(x, y, W - x, H - y) < 9 ? 0.45 : 0;
      const dense = 0.05 + elev(x, y) * 0.55 + edge;
      if (hash(gx * 13 + gy * 29) > dense) continue;
      if (inQuad(x, y) || inTown(x, y) || inPlaza(x, y)) continue;
      if (!free(x, y, 4, 4)) continue;
      const roll = hash(gx * 17 + gy * 3);
      const gold = roll > 0.8, orange = roll > 0.92;
      const pal = gold ? { t: orange ? '#d2691e' : '#e0a020', b: '#5a3a1e' } : { t: '#1f7a3e', b: '#5a3a1e' };
      const spr = hash(gx + gy * 9) > 0.5 ? TREE : ROUND;
      spr.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') set(x + i, y + j, pal[ch]); }));
      set(x + 1, y + 1, gold ? (orange ? '#ee8a3a' : '#f2c84a') : '#2f9a52');
    }
    // trees lining the quad paths
    for (let i = 0; i < 30; i += 6) { [[119 + i, 74], [119 + i, 78]].forEach(([tx, ty]) => { if (tx > 118 && tx < 150) { set(tx, ty, '#1f7a3e'); set(tx + 1, ty, '#2f9a52'); set(tx, ty + 1, '#1f7a3e'); set(tx + 1, ty + 1, '#1f7a3e'); } }); }

    // ---- dotted yellow roads between the pins ----
    const road = (a, b) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
      for (let i = 0; i <= n; i++) if (i % 4 < 2) { const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n); set(x, y + 1, '#7a5a1a'); set(x, y, '#ffe28a'); }
    };
    [[IP.market, HOME], [IP.wegmans, IP.market], [IP.wegmans, IP.becker], [IP.becker, IP.noyes], [IP.noyes, HOME], [HOME, IP.libe], [IP.libe, IP.teahouse], [IP.libe, IP.llenroc], [IP.llenroc, IP.market]].forEach(([a, b]) => road(a, b));

    // ---- compass ----
    const cx = 17, cy = 136;
    for (let i = -5; i <= 5; i++) { set(cx + i, cy, '#cfd8ff'); set(cx, cy + i, '#cfd8ff'); }
    set(cx, cy - 6, '#ff5468'); set(cx, cy - 5, '#ff5468'); set(cx - 1, cy - 4, '#ff5468'); set(cx + 1, cy - 4, '#ff5468'); set(cx, cy, '#ffd23f');
    (function () {      // "N" label with the 3x5 pixel font
      const glyph = ['XX.', 'X.X', 'X.X', 'X.X', 'X.X'];
      glyph.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') set(cx - 1 + i, cy - 13 + j, '#ffffff'); }));
    })();
    // lake caption
    (function () {
      const gl = { C: ['.XX', 'X..', 'X..', 'X..', '.XX'], A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'], Y: ['X.X', 'X.X', '.X.', '.X.', '.X.'], U: ['X.X', 'X.X', 'X.X', 'X.X', 'XXX'], G: ['.XX', 'X..', 'X.X', 'X.X', '.XX'] };
      let px = 70; 'CAYUGA'.split('').forEach((ch) => { gl[ch === 'A' ? 'A' : ch].forEach((r, j) => [...r].forEach((v, i) => { if (v === 'X') set(px + i, 6 + j, '#7fb4f0'); })); px += 4; });
    })();
    return { img, water, kind };
  }

  let cache = null;
  function drawIthaca(canvas) {
    if (!cache) cache = buildIthaca();
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    const { img, water } = cache;
    const P = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
    return {
      W, H,
      frame(t) {
        c.putImageData(img, 0, 0);
        const k = Math.floor(t * 2.5);
        for (let n = 0; n < 30; n++) {
          const idx = water[Math.floor(hash(n * 17 + k * 3.1) * water.length)];
          P(idx % W, (idx / W) | 0, '#8cc4ff');
        }
        // waterfalls shimmer
        FALLS.forEach(([fx, fy], i) => {
          const on = (k + i) % 2;
          P(fx, fy, '#ffffff'); P(fx + 1, fy, on ? '#cfe6ff' : '#ffffff');
          P(fx, fy + 1, on ? '#ffffff' : '#cfe6ff'); P(fx + 1, fy + 1, '#ffffff');
          P(fx, fy - 1, '#e8f4ff');
        });
        // two little sailboats drifting on Cayuga Lake
        [[88, 14, 0], [78, 25, 2]].forEach(([bx, by, ph]) => {
          const x = Math.round(bx + Math.sin(t * 0.5 + ph) * 3), y = by + (Math.floor(t * 1.5 + ph) % 2);
          P(x + 1, y - 3, '#ffffff'); P(x + 1, y - 2, '#ffffff'); P(x + 2, y - 2, '#ffffff'); P(x + 1, y - 1, '#ffffff'); P(x + 2, y - 1, '#ffffff'); P(x + 3, y - 1, '#ffffff');
          P(x, y, '#8a5a2e'); P(x + 1, y, '#8a5a2e'); P(x + 2, y, '#8a5a2e'); P(x + 3, y, '#8a5a2e');
        });
      },
    };
  }

  // ---- register everything ----
  const A = global.Art;
  A.registerIthacaMap(drawIthaca);
  const pins = { ithaca: ithacaPin, becker: beckerPin, market: marketPin, wegmans: wegmansPin, noyes: noyesPin, libe: libePin };
  Object.keys(pins).forEach((id) => {
    const g = pins[id]();
    A.PIN_SIZE[id] = [g[0].length, g.length];
    A.registerPin(id, () => pins[id]());
  });
  const cards = { ithaca: ithacaCard, becker: beckerCard, market: marketCard, wegmans: wegmansCard, noyes: noyesCard, libe: libeCard };
  Object.keys(cards).forEach((id) => A.registerBuilding(id, () => cards[id]()));
})(window);
