/* Bull Market — pixel art sprites
 *
 * Every sprite is built pixel-by-pixel into a tiny colour grid, outlined
 * automatically, then painted onto a small canvas. CSS scales the canvas up
 * with `image-rendering: pixelated`, so it stays crisp at any size.
 *
 * Characters live on a 24x34 grid. To tweak a look, edit its palette or its
 * `detail()` function below.
 */
(function (global) {
  'use strict';

  const OUTLINE = '#150e22';
  const SPRITE_W = 24;
  const SPRITE_H = 34;

  // ---------- tiny drawing toolkit ----------
  const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill(null));
  const put = (g, x, y, c) => {
    if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c;
  };
  const box = (g, x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c);
  };
  const row = (g, x1, x2, y, c) => box(g, x1, y, x2 - x1 + 1, 1, c);
  // Draw an ASCII picture; '.' (or any char missing from `pal`) is transparent.
  const art = (g, x0, y0, rows, pal) =>
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) put(g, x0 + i, y0 + j, pal[ch]); }));

  const outlined = (g, color) => {
    const h = g.length, w = g[0].length;
    const out = g.map(r => r.slice());
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (g[y][x]) continue;
        if ((y > 0 && g[y - 1][x]) || (y < h - 1 && g[y + 1][x]) ||
            (x > 0 && g[y][x - 1]) || (x < w - 1 && g[y][x + 1])) out[y][x] = color;
      }
    }
    return out;
  };

  const paint = (canvas, g) => {
    canvas.width = g[0].length;
    canvas.height = g.length;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    g.forEach((r, y) => r.forEach((c, x) => {
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }));
  };

  // ---------- colour + line helpers ----------
  const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lighten = (c, t) => mix(c, '#ffffff', t);
  const darken = (c, t) => mix(c, '#000000', t);
  const line = (g, x0, y0, x1, y1, c) => {                    // Bresenham
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      put(g, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };

  // ---------- getting fat ----------
  // The finished 24x34 character is stretched sideways row by row (nearest neighbour,
  // symmetric about the centre) — a little for the head, a lot for the belly — then outlined.
  const FAT_W = [24, 28, 32, 36, 40, 46];                    // canvas widths, fat 0..5
  const FAT_S = [1, 1.18, 1.4, 1.65, 1.95, 2.3];             // max torso stretch
  //                    head/hair (0-13)                      chin  shoulders  belly                         legs
  const FAT_ROWS = [.1, .1, .1, .2, .2, .2, .2, .2, .2, .2, .2, .2, .2, .2, .3, .4, .6, .75, .9, 1, 1.05, 1.1, 1.12, 1.14, 1.14, 1.1, 1, .85, .7, .65, .6, .6, .6, .6];
  const MINI_W = [12, 14, 16, 18, 20, 22];
  const MINI_S = [1, 1.15, 1.3, 1.5, 1.7, 1.95];
  const MINI_ROWS = [0, .1, .1, .2, .2, .2, .2, .3, .8, 1, 1.1, 1.1, 1, .7, .6, .6];

  function stretch(g, W, scaleOf) {
    const H = g.length, srcW = g[0].length, out = grid(W, H);
    for (let y = 0; y < H; y++) {
      const s = scaleOf(y);
      for (let x = 0; x < W; x++) {
        const sx = Math.floor((x + 0.5 - W / 2) / s + srcW / 2);
        if (sx >= 0 && sx < srcW) out[y][x] = g[y][sx];
      }
    }
    return out;
  }
  const fatScale = (fat) => (y) => 1 + (FAT_S[fat] - 1) * FAT_ROWS[Math.min(y, FAT_ROWS.length - 1)];

  // a few extra pixels so a big belly reads as a belly
  function fatDetail(g, p, fat) {
    if (fat < 2) return;
    const W = g[0].length, cx = W / 2, s = fatScale(fat)(23);
    const onTop = (x, y) => g[y] && g[y][x] === p.top;
    const shine = lighten(p.top, 0.3), crease = p.topShade || darken(p.top, 0.25);
    // belly shine (left side, where the light is)
    const sx = Math.round(cx - 3.4 * s);
    [[sx, 21], [sx, 22], [sx + 1, 21]].slice(0, fat >= 3 ? 3 : 2).forEach(([x, y]) => { if (onTop(x, y)) put(g, x, y, shine); });
    // belly button dent
    put(g, Math.floor(cx), 25, onTop(Math.floor(cx), 25) ? crease : (g[25][Math.floor(cx)]));
    if (fat >= 3 && onTop(Math.floor(cx) - 1, 25)) put(g, Math.floor(cx) - 1, 25, crease);
    // stretched-shirt creases
    if (fat >= 4) {
      [22, 24].forEach((y, i) => {
        const o = Math.round(5.2 * s) - i;
        [0, 1, 2].forEach((k) => { if (onTop(Math.round(cx - o) + k, y)) put(g, Math.round(cx - o) + k, y, crease); if (onTop(Math.round(cx + o - 1) - k, y)) put(g, Math.round(cx + o - 1) - k, y, crease); });
      });
    }
    // chubby rosy cheeks
    if (fat >= 3) {
      let a = -1, b = -1;
      for (let x = 0; x < W; x++) if (g[12][x] === p.skin || g[12][x] === p.skinShade) { if (a < 0) a = x; b = x; }
      if (a >= 0) { if (g[12][a + 1] === p.skin) put(g, a + 1, 12, '#ff8a8a'); if (g[12][b - 1] === p.skin) put(g, b - 1, 12, '#ff8a8a'); }
    }
  }

  // ---------- shared chibi body ----------
  // Head x6-17 / y4-15, torso x6-17 / y17-26, legs y27-31. Face is symmetric
  // around x=11.5 so features mirror cleanly.
  function base(g, p, blink) {
    // legs + shoes
    box(g, 7, 27, 4, 3, p.pants);  box(g, 13, 27, 4, 3, p.pants);
    box(g, 10, 27, 1, 3, p.pantsShade); box(g, 16, 27, 1, 3, p.pantsShade);
    box(g, 6, 30, 5, 2, p.shoes);  box(g, 13, 30, 5, 2, p.shoes);
    box(g, 6, 31, 5, 1, p.sole);   box(g, 13, 31, 5, 1, p.sole);

    // arms + hands
    box(g, 4, 17, 2, 8, p.sleeve); box(g, 18, 17, 2, 8, p.sleeve);
    box(g, 19, 17, 1, 8, p.sleeveShade);
    put(g, 4, 17, null); put(g, 19, 17, null); // rounded shoulders
    box(g, 4, 25, 2, 2, p.skin); box(g, 18, 25, 2, 2, p.skin);
    put(g, 19, 25, p.skinShade); put(g, 19, 26, p.skinShade);

    // torso
    box(g, 6, 17, 12, 10, p.top);
    box(g, 17, 17, 1, 10, p.topShade);

    // neck + head
    box(g, 10, 16, 4, 1, p.skinShade);
    box(g, 6, 4, 12, 12, p.skin);
    box(g, 17, 6, 1, 9, p.skinShade);
    row(g, 7, 16, 15, p.skinShade);
    put(g, 6, 15, null); put(g, 17, 15, null);
    put(g, 6, 4, null);  put(g, 17, 4, null);

    // ears
    box(g, 5, 10, 1, 2, p.skin);
    box(g, 18, 10, 1, 2, p.skinShade);

    // eyes
    if (blink) {
      row(g, 8, 9, 10, p.eye); row(g, 14, 15, 10, p.eye);
    } else {
      box(g, 8, 9, 2, 2, p.eye); box(g, 14, 9, 2, 2, p.eye);
      put(g, 8, 9, '#ffffff'); put(g, 14, 9, '#ffffff');
      if (p.eye2) { put(g, 9, 10, p.eye2); put(g, 15, 10, p.eye2); }
    }
    if (p.brow) { row(g, 8, 9, 8, p.brow); row(g, 14, 15, 8, p.brow); }
    if (p.blush) { put(g, 7, 12, p.blush); put(g, 16, 12, p.blush); }

    // nose + little smile
    put(g, 12, 11, p.skinShade);
    put(g, 10, 12, p.mouth); put(g, 13, 12, p.mouth);
    put(g, 11, 13, p.mouth); put(g, 12, 13, p.mouth);
  }

  // ---------- the four traders ----------
  const CHARACTERS = {
    // FRANKIE — China: sleek black hair, red Tang-style jacket with gold trim.
    frankie: {
      pal: {
        skin: '#f6d3ad', skinShade: '#dcab7f', blush: '#f2a08a',
        eye: '#1c1b26', brow: '#23222e', mouth: '#8a3a3a',
        hair: '#262533', hairHi: '#5d5d7c', frame: '#3b3350', lens: '#e4f3ff',
        top: '#d4142c', topShade: '#9b0e20', sleeve: '#d4142c', sleeveShade: '#9b0e20',
        gold: '#ffcf3a',
        pants: '#2f2e40', pantsShade: '#202030', shoes: '#17161f', sole: '#ece7dc',
      },
      detail(g, p) {
        // mandarin collar + trim
        box(g, 9, 16, 6, 1, p.top);
        row(g, 9, 14, 17, p.gold);
        // centre placket with gold frog buttons
        box(g, 11, 18, 2, 9, p.topShade);
        [19, 22, 25].forEach(y => row(g, 11, 12, y, p.gold));
        // gold hem + cuffs
        row(g, 6, 17, 26, p.gold);
        row(g, 4, 5, 24, p.gold); row(g, 18, 19, 24, p.gold);
        // short side-swept hair
        const H = p.hair;
        row(g, 8, 15, 2, H);
        row(g, 6, 17, 3, H); row(g, 6, 17, 4, H); row(g, 6, 17, 5, H); row(g, 6, 17, 6, H);
        row(g, 6, 13, 7, H); put(g, 17, 7, H);
        put(g, 6, 8, H); put(g, 17, 8, H);
        row(g, 9, 11, 3, p.hairHi); row(g, 13, 14, 4, p.hairHi); put(g, 7, 5, p.hairHi);
        // Clear-lens glasses (NOT shades): two thin round rims with the face and
        // eyes showing through, a pale glass glint, a bridge and temple arms.
        //   left rim  x7-11, y8-11   right rim x12-16, y8-11   (corners left open = round)
        const F = p.frame;
        [[8, 10, 7, 11], [13, 15, 12, 16]].forEach(([x1, x2, sideL, sideR]) => {
          row(g, x1, x2, 8, F); row(g, x1, x2, 11, F);            // top + bottom rim
          put(g, sideL, 9, F); put(g, sideL, 10, F);              // outer side
          put(g, sideR, 9, F); put(g, sideR, 10, F);              // inner side
        });
        put(g, 6, 9, F); put(g, 17, 9, F);                        // temple arms
        [10, 13].forEach((x) => { put(g, x, 9, p.lens); put(g, x, 10, p.lens); }); // glass glint by the nose
      },
    },

    // ROSH — India: thick dark quiff, moustache, cream kurta + saffron vest.
    rosh: {
      pal: {
        skin: '#b97b4f', skinShade: '#94593a', blush: null,
        eye: '#1b1219', brow: '#1b1219', mouth: '#5a1d1d',
        hair: '#1b1219', hairHi: '#4c3a4a', beard: '#1b1219', beardHi: '#3c2c3a',
        top: '#f4ecd6', topShade: '#cfc3a1', sleeve: '#f4ecd6', sleeveShade: '#cfc3a1',
        vest: '#ff9933', vestShade: '#d1730f', gold: '#ffd23f',
        pants: '#e8e1ca', pantsShade: '#c6bc9e', shoes: '#6b3a1e', sole: '#3b200f',
      },
      detail(g, p) {
        // Nehru vest panels over the kurta
        box(g, 6, 17, 4, 10, p.vest); box(g, 14, 17, 4, 10, p.vest);
        box(g, 9, 17, 1, 10, p.vestShade); box(g, 14, 17, 1, 10, p.vestShade);
        box(g, 17, 17, 1, 10, p.vestShade);
        // mandarin collar, placket buttons, long kurta hem
        box(g, 9, 16, 6, 1, p.top);
        row(g, 10, 13, 17, p.topShade);
        [19, 22, 25].forEach(y => row(g, 11, 12, y, p.gold));
        row(g, 6, 17, 27, p.topShade);
        // voluminous quiff
        const H = p.hair;
        row(g, 9, 14, 1, H);
        row(g, 7, 16, 2, H);
        row(g, 5, 18, 3, H); row(g, 5, 18, 4, H); row(g, 5, 18, 5, H); row(g, 5, 18, 6, H);
        row(g, 5, 9, 7, H); row(g, 14, 18, 7, H);
        row(g, 5, 6, 8, H); row(g, 17, 18, 8, H);
        put(g, 6, 9, H); put(g, 17, 9, H);
        row(g, 8, 9, 2, p.hairHi); row(g, 12, 14, 3, p.hairHi); row(g, 7, 8, 4, p.hairHi); row(g, 15, 16, 4, p.hairHi);
        // thick brows
        row(g, 7, 9, 8, H); row(g, 14, 16, 8, H);
        // moustache + big smile
        row(g, 9, 14, 12, H);
        put(g, 10, 13, p.mouth); put(g, 13, 13, p.mouth);
        put(g, 11, 13, '#f7f2ea'); put(g, 12, 13, '#f7f2ea');
        // full dark beard joined to the sideburns
        const B = p.beard;
        row(g, 6, 6, 10, H); row(g, 17, 17, 10, H); row(g, 6, 6, 11, H); row(g, 17, 17, 11, H);
        row(g, 7, 8, 11, B); row(g, 15, 16, 11, B);
        row(g, 7, 8, 12, B); row(g, 15, 16, 12, B);
        row(g, 7, 9, 13, B); row(g, 14, 16, 13, B);
        row(g, 7, 16, 14, B);
        row(g, 7, 16, 15, B);
        put(g, 9, 14, p.beardHi); put(g, 14, 14, p.beardHi); put(g, 11, 15, p.beardHi); put(g, 12, 15, p.beardHi);
      },
    },

    // MATT — USA: navy cap, red/white varsity jacket with an "M", jeans, big grin.
    matt: {
      pal: {
        skin: '#f9d6bc', skinShade: '#e0a98a', blush: '#f08a80',
        eye: '#22304f', brow: null, mouth: '#7a1f1f',
        hair: '#7a4a26', beard: '#6b4020', beardShade: '#52301a', beardHi: '#8a5a32',
        top: '#d7263d', topShade: '#a01a2c', sleeve: '#f4f4f6', sleeveShade: '#c9cdd6',
        navy: '#1d3f8f', navyShade: '#14296a', white: '#f4f4f6', brim: '#d7263d', brimShade: '#9a1424',
        capShadow: '#c98d70',
        pants: '#3f64b5', pantsShade: '#2c4a8c', shoes: '#f4f4f6', sole: '#9aa0b0',
      },
      detail(g, p) {
        // white tee showing through the open jacket
        box(g, 10, 17, 4, 10, p.white);
        row(g, 11, 12, 17, p.skinShade);
        row(g, 8, 9, 16, p.top); row(g, 14, 15, 16, p.top);
        // chest letter
        art(g, 7, 19, ['X.X', 'XXX', 'XXX', 'X.X', 'X.X'], { X: p.white });
        // varsity hem + striped cuffs
        row(g, 6, 17, 26, p.navy);
        row(g, 4, 5, 23, p.navy); row(g, 4, 5, 24, p.top);
        row(g, 18, 19, 23, p.navy); row(g, 18, 19, 24, p.top);
        // sneaker details
        put(g, 8, 30, p.top); put(g, 15, 30, p.top);
        // baseball cap
        row(g, 8, 15, 2, p.navy);
        row(g, 6, 17, 3, p.navy); row(g, 6, 17, 4, p.navy); row(g, 6, 17, 5, p.navy); row(g, 6, 17, 6, p.navy);
        row(g, 5, 18, 7, p.brim);
        row(g, 6, 17, 8, p.capShadow);
        row(g, 9, 14, 6, p.navyShade); box(g, 11, 4, 2, 2, p.white);
        row(g, 8, 10, 3, '#2c58b8');
        put(g, 6, 9, p.hair); put(g, 17, 9, p.hair);
        // wide open grin
        put(g, 10, 12, null); put(g, 13, 12, null);
        put(g, 10, 12, p.skin); put(g, 13, 12, p.skin);
        put(g, 9, 12, p.mouth); put(g, 14, 12, p.mouth);
        row(g, 10, 13, 12, '#ffffff');
        row(g, 10, 13, 13, p.mouth);
        put(g, 11, 13, '#d4626a'); put(g, 12, 13, '#d4626a');
        // brown beard framing the grin
        const B = p.beard;
        row(g, 7, 9, 13, B); row(g, 14, 16, 13, B);
        row(g, 7, 16, 14, B);
        row(g, 7, 16, 15, p.beardShade);
        put(g, 6, 10, p.hair); put(g, 17, 10, p.hair);
        put(g, 7, 12, B); put(g, 16, 12, B);
        put(g, 9, 14, p.beardHi); put(g, 14, 14, p.beardHi);
      },
    },

    // LUDWIG — Sweden: swept rat-brown hair, scruffy beard, blue Nordic-knit sweater.
    ludwig: {
      pal: {
        skin: '#fcdcc6', skinShade: '#e8b09a', blush: null,
        // "råttfärgat" — light, mousy ash-brown (tweak these three to taste)
        eye: '#2f8fd8', eye2: '#1a5fa0', brow: '#8c7556', mouth: '#a0524a',
        hair: '#b8a07c', hairHi: '#e0cfae', hairShade: '#8f7858',
        beard: '#a38a68', beardShade: '#7f694b',
        top: '#2160b0', topShade: '#184a8c', sleeve: '#2160b0', sleeveShade: '#184a8c',
        rib: '#3a7ed4', yellow: '#ffd21f', white: '#ffffff',
        pants: '#b79a68', pantsShade: '#957b4f', shoes: '#5a3a22', sole: '#2b1b10',
      },
      detail(g, p) {
        // roll-neck collar
        box(g, 9, 16, 6, 2, p.rib);
        // Nordic yoke pattern
        row(g, 6, 17, 19, p.yellow);
        for (let x = 6; x <= 17; x++) put(g, x, 20, x % 2 === 0 ? p.white : p.top);
        row(g, 6, 17, 21, p.yellow);
        put(g, 17, 19, '#d9aa00'); put(g, 17, 21, '#d9aa00');
        // ribbed hem + cuffs
        row(g, 6, 17, 26, p.rib);
        row(g, 4, 5, 24, p.rib); row(g, 18, 19, 24, p.rib);
        // swept, side-parted blond hair
        const H = p.hair;
        row(g, 8, 15, 2, H);
        row(g, 6, 17, 3, H);
        row(g, 5, 18, 4, H); row(g, 5, 18, 5, H); row(g, 5, 18, 6, H);
        row(g, 5, 12, 7, H); row(g, 16, 18, 7, H);
        row(g, 5, 6, 8, H); row(g, 17, 18, 8, H);
        row(g, 5, 6, 9, H); row(g, 17, 18, 9, H);
        row(g, 5, 6, 10, H); row(g, 17, 18, 10, H);
        put(g, 5, 11, p.hairShade); put(g, 18, 11, p.hairShade);
        row(g, 9, 11, 3, p.hairHi); row(g, 12, 14, 4, p.hairHi); row(g, 7, 8, 5, p.hairHi);
        row(g, 6, 8, 6, p.hairShade);
        // scruffy beard framing the smile
        const B = p.beard;
        row(g, 7, 9, 12, B); row(g, 14, 16, 12, B);
        row(g, 7, 9, 13, B); row(g, 14, 16, 13, B);
        row(g, 7, 16, 14, B);
        row(g, 7, 16, 15, p.beardShade);
        put(g, 11, 14, p.skinShade); put(g, 12, 14, p.skinShade); // lip gap under the smile
        put(g, 11, 13, p.mouth); put(g, 12, 13, p.mouth);
      },
    },

    // JOHN — runs the Old Teahouse: half-Asian, swept black hair, green apron.
    john: {
      pal: {
        skin: '#f0cba4', skinShade: '#d3a679', blush: '#f2a08a',
        eye: '#1a1722', brow: '#1a1722', mouth: '#8a3a3a',
        hair: '#17141e', hairHi: '#4a4660',
        top: '#f4f1e8', topShade: '#d3cdbd', sleeve: '#f4f1e8', sleeveShade: '#d3cdbd',
        apron: '#2e9a6a', apronShade: '#1f7550', apronHi: '#a8f0cc', pearl: '#2a1a14',
        pants: '#3a3f55', pantsShade: '#2a2e40', shoes: '#f4f1e8', sole: '#8a8fa8',
      },
      detail(g, p) {
        // green apron over a white shirt, with a little bubble-tea cup logo
        box(g, 8, 18, 8, 9, p.apron);
        box(g, 15, 18, 1, 9, p.apronShade);
        put(g, 8, 17, p.apron); put(g, 15, 17, p.apron);
        art(g, 10, 20, ['WWWW', 'WPPW', 'WPPW', '.WW.'], { W: p.apronHi, P: p.pearl });
        // rolled-up sleeves
        row(g, 4, 5, 20, p.topShade); row(g, 18, 19, 20, p.topShade);
        box(g, 4, 21, 2, 4, p.skin); box(g, 18, 21, 2, 4, p.skinShade);
        // messy swept hair with a heavy fringe
        const H = p.hair;
        row(g, 9, 10, 1, H); row(g, 13, 14, 1, H);
        row(g, 8, 15, 2, H);
        row(g, 6, 17, 3, H); row(g, 6, 17, 4, H); row(g, 6, 17, 5, H); row(g, 6, 17, 6, H);
        row(g, 6, 13, 7, H); put(g, 17, 7, H);
        put(g, 6, 8, H); put(g, 17, 8, H);
        row(g, 9, 12, 3, p.hairHi); row(g, 7, 9, 5, p.hairHi); put(g, 14, 4, p.hairHi);
      },
    },

    // CHAD — the Llenroc brother: backwards red cap, blond fringe, popped pink polo.
    chad: {
      pal: {
        skin: '#f5cfae', skinShade: '#dba883', blush: '#f09a8a',
        eye: '#26324f', brow: '#b58a3c', mouth: '#7a1f1f',
        hair: '#e6c25a', cap: '#c8102e', capShade: '#8c0a20', capHi: '#ea4a5f',
        top: '#ff8fb1', topShade: '#d2678a', sleeve: '#ff8fb1', sleeveShade: '#d2678a', collar: '#ffc4d8',
        pants: '#cdb98a', pantsShade: '#a89466', shoes: '#8a5a2b', sole: '#f4f1e8',
      },
      detail(g, p) {
        // popped polo collar + placket
        row(g, 8, 10, 16, p.collar); row(g, 13, 15, 16, p.collar);
        put(g, 8, 17, p.collar); put(g, 15, 17, p.collar);
        box(g, 11, 17, 2, 4, p.topShade);
        // backwards cap
        row(g, 8, 15, 2, p.cap);
        row(g, 6, 17, 3, p.cap); row(g, 6, 17, 4, p.cap); row(g, 6, 17, 5, p.cap);
        row(g, 6, 17, 6, p.capShade);
        row(g, 9, 12, 3, p.capHi);
        // blond fringe sticking out below it
        row(g, 6, 17, 7, p.hair); put(g, 6, 8, p.hair); put(g, 17, 8, p.hair);
        // huge grin
        put(g, 10, 12, p.skin); put(g, 13, 12, p.skin);
        put(g, 9, 12, p.mouth); put(g, 14, 12, p.mouth);
        row(g, 10, 13, 12, '#ffffff');
        row(g, 10, 13, 13, p.mouth);
      },
    },
  };

  // ---------- v1.1 cast ----------
  Object.assign(CHARACTERS, {
    // ROBERT SHURE — Israeli student: curly hair, small round glasses, navy sweater-vest. Normal neutral face.
    robert: {
      pal: {
        skin: '#dcad7c', skinShade: '#b98759', blush: '#e8a080',
        eye: '#1f1410', brow: null, mouth: '#8a3f38',
        hair: '#3a2415', hairHi: '#6a4528', hairDark: '#24140a', frame: '#7a6a58',
        top: '#8ec5f0', topShade: '#6aa3d4', sleeve: '#8ec5f0', sleeveShade: '#6aa3d4',
        vest: '#1f2f66', vestShade: '#16214a', trim: '#4a62b8', white: '#ffffff', blue: '#2c6fe0',
        pants: '#c9b17a', pantsShade: '#a8925f', shoes: '#6b4423', sole: '#3a2312',
      },
      detail(g, p) {
        // navy sweater-vest with a V-neck over the light-blue shirt
        box(g, 6, 18, 12, 9, p.vest); box(g, 17, 18, 1, 9, p.vestShade);
        row(g, 10, 13, 18, p.top); row(g, 11, 12, 19, p.top);
        [[9, 18], [14, 18], [10, 19], [13, 19], [11, 20], [12, 20]].forEach(([x, y]) => put(g, x, y, p.trim));
        for (let y = 19; y <= 25; y += 2) { put(g, 8, y, p.vestShade); put(g, 15, y, p.vestShade); }   // knit lines
        row(g, 6, 17, 26, p.vestShade);
        // shirt collar + white cuffs
        put(g, 9, 16, p.white); put(g, 14, 16, p.white); row(g, 9, 10, 17, p.white); row(g, 13, 14, 17, p.white);
        put(g, 11, 17, p.skinShade); put(g, 12, 17, p.skinShade);
        row(g, 4, 5, 24, p.white); row(g, 18, 19, 24, p.white);
        // tiny blue-and-white pin on the vest
        put(g, 8, 21, p.white); put(g, 9, 21, p.blue); put(g, 8, 22, p.blue); put(g, 9, 22, p.white);
        // big curly hair
        const H = p.hair;
        row(g, 9, 10, 0, H); row(g, 13, 14, 0, H);
        row(g, 8, 15, 1, H); row(g, 6, 17, 2, H);
        for (let y = 3; y <= 6; y++) row(g, 5, 18, y, H);
        row(g, 5, 8, 7, H); row(g, 15, 18, 7, H);
        row(g, 5, 6, 8, H); row(g, 17, 18, 8, H); put(g, 5, 9, H); put(g, 18, 9, H);
        for (let y = 0; y <= 9; y++) for (let x = 5; x <= 18; x++) {
          if (g[y][x] !== H) continue;
          const k = (x + (y % 2) * 2) % 4;
          if (k === 0) g[y][x] = p.hairHi; else if (k === 2) g[y][x] = p.hairDark;
        }
        // small round glasses (4x4 rims, thin)
        const F = p.frame;
        [[8, 9, 7, 10], [14, 15, 13, 16]].forEach(([x1, x2, a, b]) => {
          row(g, x1, x2, 8, F); row(g, x1, x2, 11, F);
          put(g, a, 9, F); put(g, a, 10, F); put(g, b, 9, F); put(g, b, 10, F);
        });
        put(g, 11, 9, F); put(g, 12, 9, F); put(g, 6, 9, F); put(g, 17, 9, F);
        // clear lenses: a pale glassy tint with a glint, and a single dark pupil per eye, so they read as
        // glasses you can see through (not shades)
        const L1 = '#e6f4ff', L2 = '#b9d9ee';
        put(g, 8, 9, L1); put(g, 8, 10, L2); put(g, 9, 9, p.eye); put(g, 9, 10, p.eye);
        put(g, 15, 9, L1); put(g, 15, 10, L2); put(g, 14, 9, p.eye); put(g, 14, 10, p.eye);
        // earnest, slightly worried little mouth
        put(g, 10, 12, p.skin); put(g, 13, 12, p.skin); row(g, 10, 13, 13, p.mouth);
      },
    },

    // KRAMER — sitcom neighbour: sky-high hair, loud retro shirt, mustard jacket, big startled eyes.
    kramer: {
      pal: {
        skin: '#f2c9a0', skinShade: '#d2a074', blush: '#f09a8a',
        eye: '#1c1b26', brow: '#3a2a1a', mouth: '#7a1f1f',
        hair: '#7a5230', hairHi: '#b07c44', hairShade: '#55361c',
        top: '#d6a73a', topShade: '#a8801e', sleeve: '#d6a73a', sleeveShade: '#a8801e',
        shirtA: '#e8452c', shirtB: '#1fa5a5', shirtC: '#ffe07a', shirtD: '#fff6dc', white: '#fff6dc',
        pants: '#2b2a3c', pantsShade: '#1d1c2a', shoes: '#f6f6f6', sole: '#9aa0b0',
      },
      detail(g, p) {
        // loud 70s diagonal-stripe shirt between the open jacket fronts
        const cols = [p.shirtA, p.shirtB, p.shirtC, p.shirtD];
        for (let y = 17; y <= 26; y++) for (let x = 9; x <= 14; x++) put(g, x, y, cols[(x + y) % 4]);
        box(g, 8, 17, 1, 10, p.topShade); box(g, 15, 17, 1, 10, p.topShade);
        row(g, 6, 8, 26, p.topShade); row(g, 15, 17, 26, p.topShade);
        // huge pointy collar
        row(g, 8, 9, 16, p.white); row(g, 14, 15, 16, p.white); put(g, 8, 17, p.white); put(g, 15, 17, p.white);
        put(g, 9, 17, p.shirtD); put(g, 14, 17, p.shirtD);
        // hair standing straight up
        const H = p.hair;
        row(g, 8, 9, 0, H); row(g, 11, 12, 0, H); row(g, 14, 15, 0, H);
        row(g, 7, 16, 1, H); row(g, 6, 17, 2, H);
        for (let y = 3; y <= 6; y++) row(g, 5, 18, y, H);
        row(g, 5, 7, 7, H); row(g, 16, 18, 7, H);
        put(g, 5, 8, H); put(g, 6, 8, H); put(g, 17, 8, H); put(g, 18, 8, H);
        for (let y = 0; y <= 6; y++) for (let x = 5; x <= 18; x++) if (g[y][x] === H) { if ((x + y) % 3 === 0) g[y][x] = p.hairHi; else if ((x + y) % 5 === 1) g[y][x] = p.hairShade; }
        // raised brows + huge round eyes
        row(g, 8, 10, 7, p.brow); row(g, 13, 15, 7, p.brow);
        [[7, 9], [7, 10], [10, 9], [10, 10], [13, 9], [13, 10], [16, 9], [16, 10]].forEach(([x, y]) => put(g, x, y, '#ffffff'));
        // wide open "WHOA" mouth
        put(g, 9, 12, p.mouth); put(g, 14, 12, p.mouth); row(g, 10, 13, 12, '#ffffff'); row(g, 10, 13, 13, p.mouth);
      },
    },

    // BRYEN — the building janitor: grey-blue coverall, flat cap, grey moustache, yellow glove in the pocket.
    bryen: {
      pal: {
        skin: '#e0b48c', skinShade: '#bf8e66', blush: null,
        eye: '#2a2a3a', brow: '#4a3322', mouth: '#7a4a44',
        hair: '#586878', miniHair: '#586878', grey: '#5a4030', cap: '#586878', capShade: '#3d4b5a', capHi: '#7388a0',
        top: '#6f8fa8', topShade: '#55748c', sleeve: '#6f8fa8', sleeveShade: '#55748c',
        patch: '#f4f4f4', glove: '#ffd21f', gloveShade: '#d9a800',
        pants: '#6f8fa8', pantsShade: '#55748c', shoes: '#17161f', sole: '#555a66',
      },
      detail(g, p) {
        // coverall: collar, zip, name patch, belt, pocket with a rubber glove
        row(g, 8, 9, 16, p.topShade); row(g, 14, 15, 16, p.topShade);
        box(g, 11, 17, 1, 9, p.topShade);
        box(g, 7, 19, 4, 2, p.patch); row(g, 8, 9, 20, '#3a4a8a');
        row(g, 6, 17, 25, p.capShade);
        box(g, 13, 22, 4, 3, p.topShade); row(g, 13, 16, 22, p.sleeveShade);
        art(g, 13, 19, ['.Y.Y', 'YYYY', 'YYYY'], { Y: p.glove });
        put(g, 14, 20, p.gloveShade); put(g, 16, 20, p.gloveShade);
        // flat cap
        row(g, 7, 16, 2, p.cap); row(g, 5, 18, 3, p.cap); row(g, 5, 18, 4, p.cap); row(g, 5, 18, 5, p.cap);
        row(g, 6, 17, 6, p.capShade); row(g, 7, 16, 7, p.capShade);
        row(g, 8, 11, 3, p.capHi); put(g, 11, 1, p.cap); put(g, 12, 1, p.cap);
        // a man in his mid-forties: brown sideburns, thick dark brows, a short brown moustache and a little stubble (no grey yet)
        [[6, 8], [17, 8], [6, 9], [17, 9]].forEach(([x, y]) => put(g, x, y, p.grey));
        row(g, 7, 9, 8, p.brow); row(g, 14, 16, 8, p.brow);
        row(g, 9, 14, 12, p.grey); put(g, 11, 13, p.mouth); put(g, 12, 13, p.mouth);
        [[8, 14], [10, 14], [13, 14], [15, 14], [9, 15], [11, 15], [12, 15], [14, 15]].forEach(([x, y]) => put(g, x, y, '#b98f6c'));
      },
    },

    // DEVON — sandwich artist #1: dreadlocks, big smile, red apron, light-blue gloves.
    devon: {
      pal: {
        skin: '#6b4423', skinShade: '#4d2f17', blush: null,
        eye: '#120c0c', brow: '#150d0d', mouth: '#4a1414',
        hair: '#1a110b', hairHi: '#3d2b1d', bead1: '#ffd21f', bead2: '#3ddc84', bead3: '#ff5468',
        top: '#f6f6f8', topShade: '#d0d3de', sleeve: '#f6f6f8', sleeveShade: '#d0d3de',
        apron: '#c8102e', apronShade: '#8c0a20', apronHi: '#ea4a5f', glove: '#8fd0f0', gloveShade: '#5aa6d0',
        pants: '#2a2d3a', pantsShade: '#1b1d28', shoes: '#1a1a1a', sole: '#dddddd',
      },
      detail(g, p) {
        // red apron over the white shirt, with a little logo and pocket
        box(g, 7, 18, 10, 9, p.apron); box(g, 16, 18, 1, 9, p.apronShade);
        put(g, 8, 17, p.apron); put(g, 15, 17, p.apron);
        row(g, 9, 14, 23, p.apronShade); row(g, 10, 13, 22, p.apronHi);
        art(g, 10, 19, ['WW', 'WW'], { W: p.apronHi });
        // disposable gloves
        box(g, 4, 25, 2, 2, p.glove); box(g, 18, 25, 2, 2, p.glove);
        put(g, 5, 26, p.gloveShade); put(g, 19, 26, p.gloveShade);
        // dreadlocks: thick locks on top + two long strands on each side, a few beads
        const H = p.hair;
        row(g, 9, 9, 0, H); row(g, 12, 12, 0, H); row(g, 14, 14, 0, H);
        row(g, 8, 15, 1, H); row(g, 6, 17, 2, H);
        for (let y = 3; y <= 6; y++) row(g, 5, 18, y, H);
        [6, 8, 10, 13, 15, 17].forEach((x) => { put(g, x, 7, H); });
        for (let y = 1; y <= 6; y++) for (let x = 5; x <= 18; x++) if (g[y][x] === H && x % 3 === 0) g[y][x] = p.hairHi;
        for (let y = 7; y <= 16; y++) { put(g, 5, y, y % 3 === 0 ? p.hairHi : H); put(g, 18, y, y % 3 === 1 ? p.hairHi : H); }
        for (let y = 9; y <= 15; y++) { put(g, 4, y, H); put(g, 19, y, y % 2 ? H : p.hairHi); }
        // no beads or jewellery: a plain man with a thick brow, a moustache and a short beard
        const B = p.hair;
        row(g, 7, 9, 8, p.brow); row(g, 14, 16, 8, p.brow);
        // friendly wide grin under a moustache, with a short beard around it
        put(g, 10, 12, p.skin); put(g, 13, 12, p.skin); put(g, 9, 12, p.mouth); put(g, 14, 12, p.mouth);
        row(g, 10, 13, 12, '#ffffff'); row(g, 10, 13, 13, p.mouth);
        row(g, 9, 14, 11, B);                               // moustache
        put(g, 8, 12, B); put(g, 15, 12, B); put(g, 7, 13, B); put(g, 8, 13, B); put(g, 15, 13, B); put(g, 16, 13, B);
        row(g, 8, 15, 14, B); row(g, 9, 14, 15, B); put(g, 10, 13, p.mouth); put(g, 13, 13, p.mouth);
        // (the white teeth stay clear of the beard)
        row(g, 10, 13, 12, '#ffffff');
      },
    },

    // RUSTY — sandwich artist #2: grumpy, stubbly, scruffy hairnet, and a nasty steel claw for a right hand.
    rusty: {
      pal: {
        skin: '#f2d8c6', skinShade: '#cfa992', blush: null,
        eye: '#1a1a20', brow: '#4a3a2a', mouth: '#5a2a2a',
        hair: '#8a6a3c', net: '#dcdde6', netDark: '#b6b8c8', stubble: '#a88f84',
        top: '#8a8f9c', topShade: '#686d7a', sleeve: '#8a8f9c', sleeveShade: '#686d7a',
        apron: '#b3202f', apronShade: '#7e1420', apronHi: '#d9505e',
        steel: '#b8c0cc', steelHi: '#f0f4fa', steelDk: '#5a6270', rust: '#a85a2a',
        pants: '#33333f', pantsShade: '#22222c', shoes: '#222228', sole: '#777',
      },
      detail(g, p) {
        // red apron (a bit stained)
        box(g, 7, 18, 10, 9, p.apron); box(g, 16, 18, 1, 9, p.apronShade);
        put(g, 8, 17, p.apron); put(g, 15, 17, p.apron);
        [[9, 22], [10, 22], [13, 24], [12, 20]].forEach(([x, y]) => put(g, x, y, p.apronShade));
        put(g, 11, 20, p.apronHi);
        // scruffy hairnet over messy hair
        row(g, 8, 15, 1, p.net); row(g, 6, 17, 2, p.net);
        for (let y = 3; y <= 6; y++) row(g, 6, 17, y, p.net);
        for (let y = 2; y <= 6; y++) for (let x = 6; x <= 17; x++) if ((x + y) % 2 === 0) put(g, x, y, p.netDark);
        [[7, 3], [10, 5], [13, 4], [15, 6], [8, 6]].forEach(([x, y]) => put(g, x, y, p.hair));
        row(g, 6, 17, 7, p.hair); put(g, 9, 7, p.skin); put(g, 14, 7, p.skin);
        put(g, 5, 8, p.hair); put(g, 18, 8, p.hair); put(g, 5, 9, p.hair); put(g, 18, 9, p.hair);
        // angry brows, scowl, stubble
        [[7, 7], [8, 8], [9, 8], [16, 7], [15, 8], [14, 8]].forEach(([x, y]) => put(g, x, y, p.brow));
        put(g, 10, 12, p.skin); put(g, 13, 12, p.skin); put(g, 11, 13, p.skin); put(g, 12, 13, p.skin);
        put(g, 11, 12, p.mouth); put(g, 12, 12, p.mouth); put(g, 10, 13, p.mouth); put(g, 13, 13, p.mouth);
        [[8, 13], [10, 14], [12, 14], [14, 14], [15, 13], [7, 14], [16, 14], [9, 15], [13, 15], [11, 15]].forEach(([x, y]) => put(g, x, y, p.stubble));
        // the claw: a steel cuff, a palm, two curved prongs and a rust spot
        box(g, 18, 25, 2, 2, null);
        art(g, 18, 24, ['DD..', 'HSS.', 'SD.S', 'S..S', '.S.S', '..S.'], { D: p.steelDk, H: p.steelHi, S: p.steel });
        put(g, 18, 26, p.rust); put(g, 21, 27, p.rust);
      },
    },

    // MR. KIM — elderly farmers-market cashier: thin white hair, round glasses, cream cardigan.
    mrkim: {
      pal: {
        skin: '#e8c9a0', skinShade: '#c2a078', blush: '#eaa890',
        eye: '#2a2a2a', brow: '#d8d8de', mouth: '#8a4a44',
        hair: '#ecedf4', hairHi: '#ffffff', frame: '#8a7a5a', lens: '#e8f4ff',
        top: '#e8dcc0', topShade: '#c4b594', sleeve: '#e8dcc0', sleeveShade: '#c4b594',
        under: '#9fc4a8', button: '#7a5230',
        pants: '#6a5a4a', pantsShade: '#4f4236', shoes: '#3a2a20', sole: '#1e1510',
      },
      detail(g, p) {
        // cardigan over a pale-green shirt, buttons, pockets
        row(g, 10, 13, 17, p.under); row(g, 11, 12, 18, p.under); put(g, 11, 19, p.under); put(g, 12, 19, p.under);
        box(g, 11, 20, 2, 6, p.topShade);
        [20, 23].forEach((y) => put(g, 11, y, p.button));
        box(g, 7, 23, 3, 2, p.topShade); box(g, 14, 23, 3, 2, p.topShade);
        row(g, 6, 17, 26, p.topShade); row(g, 4, 5, 24, p.topShade); row(g, 18, 19, 24, p.topShade);
        // thin white hair: tufts at the sides, a wisp on top
        const H = p.hair;
        row(g, 8, 15, 3, H); [8, 11, 14].forEach((x) => put(g, x, 3, p.hairHi));
        row(g, 6, 7, 4, H); row(g, 16, 17, 4, H);
        for (let y = 5; y <= 9; y++) { put(g, 6, y, H); put(g, 17, y, H); }
        put(g, 5, 8, H); put(g, 18, 8, H); put(g, 5, 9, H); put(g, 18, 9, H);
        // white bushy brows + round glasses
        row(g, 7, 10, 7, p.brow); row(g, 13, 16, 7, p.brow);
        const F = p.frame;
        [[8, 10, 7, 11], [13, 15, 12, 16]].forEach(([x1, x2, a, b]) => {
          row(g, x1, x2, 8, F); row(g, x1, x2, 11, F);
          put(g, a, 9, F); put(g, a, 10, F); put(g, b, 9, F); put(g, b, 10, F);
        });
        put(g, 6, 9, F); put(g, 17, 9, F);
        [10, 13].forEach((x) => { put(g, x, 9, p.lens); put(g, x, 10, p.lens); });
        // age lines
        [[9, 5], [10, 5], [13, 5], [14, 5], [7, 12], [16, 12], [6, 11], [17, 11]].forEach(([x, y]) => put(g, x, y, p.skinShade));
        // tiny, gentle smile
        put(g, 10, 12, p.skin); put(g, 13, 12, p.skin); row(g, 10, 13, 13, p.mouth); put(g, 9, 12, p.mouth); put(g, 14, 12, p.mouth);
      },
    },

    // JESS — ponytail + red hoodie
    res1: {
      pal: {
        skin: '#f0c8a8', skinShade: '#d4a280', blush: '#f2a08a',
        eye: '#3a2a20', brow: '#5a3a22', mouth: '#a04a4a',
        hair: '#6a3a1a', hairHi: '#9a5a2c', tie: '#ff5aa0',
        top: '#d63a3a', topShade: '#a02828', sleeve: '#d63a3a', sleeveShade: '#a02828', white: '#ffffff',
        pants: '#4a62a0', pantsShade: '#364a80', shoes: '#f4f4f4', sole: '#9aa0b0',
      },
      detail(g, p) {
        // hoodie: hood ring, drawstrings, kangaroo pocket, ribbed hem
        row(g, 8, 15, 16, p.topShade); row(g, 8, 9, 17, p.topShade); row(g, 14, 15, 17, p.topShade);
        [[10, 18], [10, 19], [10, 20], [13, 18], [13, 19], [13, 20]].forEach(([x, y]) => put(g, x, y, p.white));
        box(g, 8, 22, 8, 4, p.topShade); put(g, 11, 22, p.top); put(g, 12, 22, p.top);
        row(g, 6, 17, 26, p.topShade); row(g, 4, 5, 24, p.topShade); row(g, 18, 19, 24, p.topShade);
        // hair + ponytail on the right
        const H = p.hair;
        row(g, 8, 15, 2, H); for (let y = 3; y <= 6; y++) row(g, 6, 17, y, H);
        row(g, 6, 12, 7, H); put(g, 17, 7, H); put(g, 6, 8, H); put(g, 17, 8, H);
        row(g, 9, 11, 3, p.hairHi); row(g, 13, 14, 4, p.hairHi);
        put(g, 18, 5, p.tie); put(g, 19, 5, p.tie);
        [[18, 6], [19, 6], [19, 7], [19, 8], [20, 8], [20, 9], [20, 10], [19, 11], [19, 12], [20, 12]].forEach(([x, y]) => put(g, x, y, H));
        [[19, 9], [20, 11], [19, 7]].forEach(([x, y]) => put(g, x, y, p.hairHi));
      },
    },

    // DAN — orange beanie + green jacket
    res2: {
      pal: {
        skin: '#c68f64', skinShade: '#a06f48', blush: null,
        eye: '#1c1410', brow: '#2a1a12', mouth: '#7a3a2a',
        hair: '#2a1a12', miniHair: '#f08a24', beanie: '#f08a24', beanieDk: '#c96a10', beanieHi: '#ffb255', pom: '#f4e4c0',
        top: '#2f8a4a', topShade: '#1f6a36', sleeve: '#2f8a4a', sleeveShade: '#1f6a36', zip: '#d0d2da',
        pants: '#2a3350', pantsShade: '#1c2338', shoes: '#e4e4ea', sole: '#8a8fa0',
      },
      detail(g, p) {
        // zip-up jacket: high collar, zipper, pockets
        row(g, 8, 15, 16, p.topShade); put(g, 8, 17, p.topShade); put(g, 15, 17, p.topShade);
        box(g, 11, 17, 2, 10, p.zip); box(g, 12, 17, 1, 10, p.topShade); put(g, 11, 17, p.zip);
        [[7, 23], [8, 23], [9, 23], [14, 23], [15, 23], [16, 23]].forEach(([x, y]) => put(g, x, y, p.topShade));
        row(g, 6, 17, 26, p.topShade); row(g, 4, 5, 24, p.topShade); row(g, 18, 19, 24, p.topShade);
        // beanie with a pompom and a folded band
        row(g, 10, 13, 0, p.pom); row(g, 9, 14, 1, p.pom);
        row(g, 8, 15, 2, p.beanie);
        for (let y = 3; y <= 4; y++) row(g, 6, 17, y, p.beanie);
        row(g, 6, 17, 5, p.beanieDk); row(g, 6, 17, 6, p.beanieDk);
        for (let y = 2; y <= 4; y++) for (let x = 6; x <= 17; x += 2) if (g[y][x] === p.beanie) g[y][x] = p.beanieHi;
        for (let x = 7; x <= 16; x += 2) { put(g, x, 5, p.beanie); put(g, x, 6, p.beanie); }
        // dark hair poking out + short brows
        put(g, 6, 7, p.hair); put(g, 17, 7, p.hair); put(g, 6, 8, p.hair); put(g, 17, 8, p.hair);
        row(g, 7, 9, 8, p.brow); row(g, 14, 16, 8, p.brow);
      },
    },

    // PRIYA — long dark hair + yellow sweater
    res3: {
      pal: {
        skin: '#c28558', skinShade: '#9c6540', blush: '#e8907a',
        eye: '#1c1218', brow: '#14101c', mouth: '#a04a48',
        hair: '#14101c', hairHi: '#463a5c',
        top: '#ffd23f', topShade: '#d9aa00', sleeve: '#ffd23f', sleeveShade: '#d9aa00', rib: '#fff0a0', white: '#fff6c8',
        pants: '#3a3a52', pantsShade: '#26263a', shoes: '#e8e8f0', sole: '#8a8fa0',
      },
      detail(g, p) {
        // sweater: ribbed neck, a pale stripe, ribbed hem + cuffs
        row(g, 9, 14, 16, p.rib); row(g, 9, 10, 17, p.rib); row(g, 13, 14, 17, p.rib);
        row(g, 6, 17, 21, p.white); row(g, 6, 17, 22, p.white);
        row(g, 6, 17, 26, p.rib); row(g, 4, 5, 24, p.rib); row(g, 18, 19, 24, p.rib);
        // long hair framing the face and falling over the shoulders
        const H = p.hair;
        row(g, 8, 15, 2, H); row(g, 6, 17, 3, H);
        for (let y = 4; y <= 6; y++) row(g, 5, 18, y, H);
        row(g, 5, 8, 7, H); row(g, 15, 18, 7, H); row(g, 12, 14, 7, H);
        for (let y = 8; y <= 21; y++) { row(g, 5, 6, y, H); row(g, 17, 18, y, H); }
        [[7, 8], [16, 8], [7, 9], [16, 9]].forEach(([x, y]) => put(g, x, y, H));
        for (let y = 17; y <= 21; y++) { put(g, 7, y, H); put(g, 16, y, H); }
        row(g, 9, 11, 3, p.hairHi); row(g, 7, 8, 5, p.hairHi); row(g, 15, 16, 4, p.hairHi);
        for (let y = 9; y <= 20; y += 3) { put(g, 5, y, p.hairHi); put(g, 18, y + 1, p.hairHi); }
        // lashes
        put(g, 7, 9, p.eye); put(g, 16, 9, p.eye);
      },
    },
  });

  // Facial "moods" painted over a finished character.
  function applyMood(g, p, mood) {
    const skin = (pts) => pts.forEach(([x, y]) => put(g, x, y, p.skin));
    const EYES = [[8, 9], [9, 9], [8, 10], [9, 10], [14, 9], [15, 9], [14, 10], [15, 10]];
    if (mood === 'shout') {            // wide-open mouth
      box(g, 10, 12, 4, 3, '#3a0d17');
      row(g, 10, 13, 12, '#ffffff');
      row(g, 11, 12, 14, '#e0606c');
    } else if (mood === 'sour') {      // scrunched eyes + puckered mouth
      skin(EYES);
      put(g, 8, 9, p.eye); put(g, 9, 10, p.eye); put(g, 15, 9, p.eye); put(g, 14, 10, p.eye);
      box(g, 10, 12, 4, 2, p.skin);
      box(g, 11, 12, 2, 2, p.mouth);
    } else if (mood === 'drunk') {     // heavy lids + rosy cheeks
      [[8, 9], [9, 9], [14, 9], [15, 9]].forEach(([x, y]) => put(g, x, y, p.skinShade));
      put(g, 8, 11, '#ff6f8a'); put(g, 15, 11, '#ff6f8a');
      put(g, 7, 12, '#ff6f8a'); put(g, 16, 12, '#ff6f8a');
    } else if (mood === 'yum') {       // happy closed eyes
      skin(EYES);
      row(g, 8, 9, 10, p.eye); row(g, 14, 15, 10, p.eye);
      put(g, 7, 12, '#ff8a9a'); put(g, 16, 12, '#ff8a9a');
    } else if (mood === 'squeal') {    // stomach pain: ><  eyes, wide mouth, tears, sweat
      skin(EYES);
      [[8, 9], [9, 10], [8, 11]].forEach(([x, y]) => put(g, x, y, p.eye));
      [[15, 9], [14, 10], [15, 11]].forEach(([x, y]) => put(g, x, y, p.eye));
      box(g, 9, 12, 6, 3, '#3a0d17'); row(g, 10, 13, 12, '#ffffff'); row(g, 11, 12, 14, '#e0606c');
      [[7, 11], [7, 12], [16, 11], [16, 12]].forEach(([x, y]) => put(g, x, y, '#8fd8ff'));
      [[4, 5], [4, 6], [19, 6], [19, 7]].forEach(([x, y]) => put(g, x, y, '#8fd8ff'));
    } else if (mood === 'angel') {     // peaceful closed eyes + a gold halo above the head
      skin(EYES);
      row(g, 8, 9, 10, p.eye); row(g, 14, 15, 10, p.eye);
      row(g, 8, 15, 0, '#ffd23f'); put(g, 7, 1, '#ffd23f'); put(g, 16, 1, '#ffd23f'); row(g, 10, 11, 0, '#fff3a0');
    } else if (mood === 'hungover') {  // green face, heavy lids, dark bags, queasy wavy mouth
      for (let y = 4; y <= 16; y++) for (let x = 5; x <= 18; x++) {
        if (g[y][x] === p.skin) g[y][x] = '#a9c98f'; else if (g[y][x] === p.skinShade) g[y][x] = '#86a874';
      }
      [[8, 9], [9, 9], [14, 9], [15, 9]].forEach(([x, y]) => put(g, x, y, '#86a874'));
      [[8, 11], [9, 11], [14, 11], [15, 11]].forEach(([x, y]) => put(g, x, y, '#6f8a63'));
      box(g, 10, 12, 4, 2, '#a9c98f');
      [[10, 13], [11, 12], [12, 13], [13, 12]].forEach(([x, y]) => put(g, x, y, p.mouth));
    } else if (mood === 'frown') {     // grumpy: angry brows + downturned mouth
      box(g, 10, 12, 4, 2, p.skin);
      [[7, 7], [8, 8], [9, 8], [16, 7], [15, 8], [14, 8]].forEach(([x, y]) => put(g, x, y, '#1a1420'));
      [[11, 12], [12, 12], [10, 13], [13, 13]].forEach(([x, y]) => put(g, x, y, p.mouth));
    } else if (mood === 'ko') {        // knocked out: X eyes + tongue out
      [7, 8, 9, 14, 15, 16].forEach((x) => [8, 9, 10].forEach((y) => put(g, x, y, p.skin)));
      [[7, 8], [9, 8], [8, 9], [7, 10], [9, 10], [14, 8], [16, 8], [15, 9], [14, 10], [16, 10]].forEach(([x, y]) => put(g, x, y, p.eye));
      box(g, 10, 12, 4, 3, '#3a0d17'); row(g, 11, 12, 14, '#e0606c');
    } else if (mood === 'cheer') {     // happy arcs + huge open grin
      skin(EYES);
      row(g, 8, 9, 9, p.eye); put(g, 7, 10, p.eye); put(g, 10, 10, p.eye);
      row(g, 14, 15, 9, p.eye); put(g, 13, 10, p.eye); put(g, 16, 10, p.eye);
      box(g, 9, 12, 6, 3, '#3a0d17'); row(g, 10, 13, 12, '#ffffff'); row(g, 11, 12, 14, '#e0606c');
      put(g, 7, 12, '#ff8a9a'); put(g, 16, 12, '#ff8a9a');
    }
  }

  // Tiny 12x16 "map token" version of a trader.
  function miniGrid(id) {
    const p = CHARACTERS[id].pal, g = grid(12, 16);
    const cap = id === 'matt';
    const hair = cap ? p.navy : p.hair;
    box(g, 3, 3, 6, 5, p.skin);                       // face
    row(g, 3, 8, 1, hair); row(g, 2, 9, 2, hair);     // hair / cap
    if (!cap) { put(g, 2, 3, hair); put(g, 9, 3, hair); }
    if (cap) row(g, 2, 9, 3, p.brim);
    put(g, 4, 5, p.eye); put(g, 7, 5, p.eye);
    if (id === 'frankie') [[3, 5], [5, 5], [6, 5], [8, 5]].forEach(([x, y]) => put(g, x, y, p.frame));
    if (p.beard) { row(g, 3, 8, 7, p.beard); put(g, 3, 6, p.beard); put(g, 8, 6, p.beard); }
    // body, arms, hands
    box(g, 2, 8, 8, 5, p.top);
    box(g, 1, 9, 1, 3, p.sleeve); box(g, 10, 9, 1, 3, p.sleeve);
    put(g, 1, 12, p.skin); put(g, 10, 12, p.skin);
    if (id === 'rosh') { box(g, 2, 8, 2, 5, p.vest); box(g, 8, 8, 2, 5, p.vest); }
    if (id === 'ludwig') row(g, 2, 9, 10, p.yellow);
    if (id === 'matt') box(g, 5, 8, 2, 5, p.white);
    // legs + shoes
    box(g, 3, 13, 2, 2, p.pants); box(g, 7, 13, 2, 2, p.pants);
    row(g, 2, 4, 15, p.shoes); row(g, 7, 9, 15, p.shoes);
    return g;           // un-outlined: drawMini stretches (fat) and outlines
  }

  // ---------- flags (39x26) ----------
  function flag(id) {
    const w = 39, h = 26;
    const g = grid(w, h);
    if (id === 'frankie') { // Hong Kong: red field, white five-petal bauhinia
      box(g, 0, 0, w, h, '#de2910');
      const cx = 19, cy = 13, W = '#ffffff';
      // five teardrop petals around the centre, each with a thin red "star" line down its middle
      const P = 2 * Math.PI / 5;
      for (let y = 4; y <= 22; y++) for (let x = 9; x <= 29; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (r < 1.2 || r > 8) continue;
        let a = Math.atan2(dy, dx) + Math.PI / 2;                 // 0 = straight up
        a = ((a % P) + P) % P; if (a > P / 2) a -= P;             // offset from nearest petal axis
        if (Math.abs(a) * r <= 0.5 + 2.6 * Math.sin(Math.PI * Math.min(r, 8) / 8.6)) put(g, x, y, W);
      }
      for (let k = 0; k < 5; k++) {                                // red stamen lines
        const a = -Math.PI / 2 + k * P;
        for (let t = 3; t <= 6; t++) put(g, Math.round(cx + Math.cos(a) * t), Math.round(cy + Math.sin(a) * t), '#de2910');
      }
      put(g, cx, cy, '#de2910');
    } else if (id === 'robert') { // Israel: white, two blue stripes, blue Star of David
      box(g, 0, 0, w, h, '#ffffff');
      box(g, 0, 3, w, 3, '#0038b8'); box(g, 0, 20, w, 3, '#0038b8');
      const cx = 19, cy = 12.5, B = '#0038b8';
      // point-up triangle: apex 5 above the centre, base 3 below it, 5 wide each side
      const inTri = (px, py, up) => {
        const dy = (py - cy) * (up ? 1 : -1);
        if (dy < -5 || dy > 3) return false;
        return Math.abs(px - cx) <= (dy + 5) / 8 * 5;
      };
      for (let y = 7; y <= 19; y++) for (let x = 12; x <= 26; x++) {
        const A = inTri(x, y, true), D = inTri(x, y, false);
        // draw only the outlines so it reads as a hexagram, not a blob
        const edge = (up) => { const e = (xx, yy) => inTri(xx, yy, up); return e(x, y) && !(e(x - 1, y) && e(x + 1, y) && e(x, y - 1) && e(x, y + 1)); };
        if ((A && edge(true)) || (D && edge(false))) put(g, x, y, B);
      }
    } else if (id === 'rosh') { // India
      box(g, 0, 0, w, 9, '#ff9933');
      box(g, 0, 9, w, 9, '#ffffff');
      box(g, 0, 18, w, 8, '#138808');
      const N = '#000080';
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const r = Math.hypot(dx, dy);
          if ((r >= 2.5 && r <= 3.5) || ((dx === 0 || dy === 0) && r <= 3)) put(g, 19 + dx, 13 + dy, N);
        }
      }
    } else if (id === 'matt') { // USA
      for (let i = 0; i < 13; i++) box(g, 0, i * 2, w, 2, i % 2 === 0 ? '#b22234' : '#ffffff');
      box(g, 0, 0, 16, 14, '#3c3b6e');
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) put(g, 1 + i * 3, 2 + j * 3, '#ffffff');
    } else { // Sweden
      box(g, 0, 0, w, h, '#006aa7');
      box(g, 10, 0, 6, h, '#fecc00');
      box(g, 0, 10, w, 6, '#fecc00');
    }
    return g;
  }

  // ---------- the bull (logo mascot, 20x13) ----------
  const BULL = [
    'H..................H',
    'HH................HH',
    '.HH..............HH.',
    '..HHddddddddddddHH..',
    '...dddddddddddddd...',
    '.eeddddddddddddddee.',
    '...drrddddddddrrd...',
    '...dddddddddddddd...',
    '...ddppppppppppdd...',
    '....pppppppppppp....',
    '....pppkppppkppp....',
    '.....ppppggpppp.....',
    '.........gg.........',
  ];
  const BULL_PAL = { H: '#f4e8c2', d: '#9b5230', e: '#e89a8a', r: '#ff4141', p: '#f2aaa2', k: '#2a1220', g: '#ffd23f' };

  // ---------- the bear (22x14): grumpy red-eyed head for a bear market ----------
  const BEAR = [
    '.dddd............dddd.',
    '.deed............deed.',
    '.dddddddddddddddddddd.',
    'dddddddddddddddddddddd',
    'dddkkddddddddddddkkddd',
    'dddddrrddddddddrrddddd',
    'dddddddddddddddddddddd',
    'dddddddmmmmmmmmddddddd',
    '.dddddmmmmmmmmmmddddd.',
    '..ddddmmmmkkmmmmdddd..',
    '...dddmmmmmmmmmmddd...',
    '....dddmmmmmmmmddd....',
    '.....dddddddddddd.....',
  ];
  const BEAR_PAL = { d: '#7a4a2a', e: '#d99a7a', m: '#d8b28a', r: '#ff4141', k: '#1a1020' };

  // 8x8 sector icons for the stock cards. X = sector colour, Y = white highlight.
  const ICONS = {
    ai:       ['...XX...', '...XX...', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', 'X.XXXX.X', '.XXXXXX.', '..X..X..'],
    tech:     ['XXXXXXXX', 'XYYYYYYX', 'XY....YX', 'XY....YX', 'XXXXXXXX', '..XXXX..', '.XXXXXX.', '........'],
    chips:    ['.X.X.X..', '.XXXXXX.', 'XXX..XXX', '.XX..XX.', 'XXX..XXX', '.XXXXXX.', '.X.X.X..', '........'],
    energy:   ['...XX...', '..XXXX..', '..XXXX..', '.XXXXXX.', '.XXXXXX.', 'XYXXXXXX', 'XYXXXXXX', '.XXXXXX.'],
    green:    ['.....XXX', '....XXXX', '...XXXXX', '..XXXXX.', '.XXXXX..', 'XXXXX...', 'XX......', 'X.......'],
    biotech:  ['XX....XX', '.XX..XX.', '..XXXX..', '...XX...', '..XXXX..', '.XX..XX.', 'XX....XX', 'XX....XX'],
    pharma:   ['........', '.XXXYYY.', 'XXXXYYYY', 'XXXXYYYY', '.XXXYYY.', '........', '........', '........'],
    finance:  ['...XX...', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', '.X.XX.X.', '.X.XX.X.', '.X.XX.X.', 'XXXXXXXX'],
    crypto:   ['..XXXX..', '.XYYYXX.', 'XXYXXYXX', 'XXYYYXXX', 'XXYXXYXX', 'XXYYYXXX', '.XXXXXX.', '..XXXX..'],
    auto:     ['........', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', 'XYXXXXYX', 'XXXXXXXX', '.YY..YY.', '.YY..YY.'],
    consumer: ['XXXXXXXX', '.XXXXXX.', '.XYYYYX.', '.XXXXXX.', '.XYYYYX.', '.XXXXXX.', '..XXXX..', '..XXXX..'],
    retail:   ['X.......', 'XX......', '.XXXXXXX', '..XXXXXX', '..XXXXXX', '...XXXX.', '...X..X.', '..YY..YY'],
    media:    ['XXXXXXXX', 'X.X....X', 'X.XX...X', 'X.XXX..X', 'X.XX...X', 'X.X....X', 'XXXXXXXX', '..XXXX..'],
    defense:  ['XXXXXXXX', 'XYYYYYYX', 'XYYXXYYX', 'XYYXXYYX', '.XYYYYX.', '.XYYYYX.', '..XYYX..', '...XX...'],
  };

  // ---------- public API ----------
  global.Sprites = {
    W: SPRITE_W,
    H: SPRITE_H,
    // mood: undefined | 'shout' | 'sour' | 'drunk' | 'yum' | ('squeal' | 'angel' | 'hungover' | 'frown' once drawn)
    // fat: 0..5 body size (0 = normal). The canvas gets wider with fat; it sets
    //   canvas.style --wx = canvasWidth / 24 so CSS (.actor, .sprite) can keep the figure centred.
    has: (id) => !!CHARACTERS[id],
    drawCharacter(canvas, id, blink, mood, fat) {
      const def = CHARACTERS[id];
      const g = grid(SPRITE_W, SPRITE_H);
      base(g, def.pal, !!blink);
      def.detail(g, def.pal);
      applyMood(g, def.pal, mood);
      fat = Math.max(0, Math.min(5, Math.floor(fat || 0)));
      let out = g;
      if (fat > 0) {
        out = stretch(g, FAT_W[fat], fatScale(fat));
        fatDetail(out, def.pal, fat);
      }
      paint(canvas, outlined(out, OUTLINE));
      // CSS reads --wx (canvas width / 24) to keep the wider figure centred
      canvas.style.setProperty('--wx', String(+(out[0].length / SPRITE_W).toFixed(3)));
    },
    drawMini(canvas, id, fat) {
      fat = Math.max(0, Math.min(5, Math.floor(fat || 0)));
      let g = miniGrid(id);
      if (fat > 0) {
        const s = (y) => 1 + (MINI_S[fat] - 1) * MINI_ROWS[Math.min(y, MINI_ROWS.length - 1)];
        g = stretch(g, MINI_W[fat], s);
      }
      paint(canvas, outlined(g, OUTLINE));
      canvas.style.setProperty('--wx', String(+(g[0].length / 12).toFixed(3)));
    },
    // the drawing toolkit, shared with art.js
    kit: { grid, put, box, row, art, outlined, paint, OUTLINE },
    drawFlag(canvas, id) { paint(canvas, flag(id)); },
    drawBull(canvas) {
      const g = grid(22, 15);
      art(g, 1, 1, BULL, BULL_PAL);
      paint(canvas, outlined(g, OUTLINE));
    },
    drawBear(canvas) {
      const g = grid(24, 16);
      art(g, 1, 1, BEAR, BEAR_PAL);
      paint(canvas, outlined(g, OUTLINE));
    },
    drawIcon(canvas, sector, color) {
      const g = grid(8, 8);
      art(g, 0, 0, ICONS[sector] || ICONS.tech, { X: color, Y: '#ffffff' });
      paint(canvas, g);
    },
  };
})(window);
