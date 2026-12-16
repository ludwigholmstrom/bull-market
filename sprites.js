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
    return outlined(g, OUTLINE);
  }

  // ---------- flags (39x26) ----------
  function flag(id) {
    const w = 39, h = 26;
    const g = grid(w, h);
    if (id === 'frankie') { // China
      box(g, 0, 0, w, h, '#de2910');
      const Y = '#ffde00';
      art(g, 3, 3, ['..X..', '.XXX.', 'XXXXX', '.XXX.', '.X.X.'], { X: Y });
      [[11, 1], [13, 4], [13, 8], [11, 11]].forEach(([x, y]) =>
        art(g, x, y, ['.X.', 'XXX', '.X.'], { X: Y }));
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
    // mood: undefined | 'shout' | 'sour' | 'drunk' | 'yum'
    drawCharacter(canvas, id, blink, mood) {
      const def = CHARACTERS[id];
      const g = grid(SPRITE_W, SPRITE_H);
      base(g, def.pal, !!blink);
      def.detail(g, def.pal);
      applyMood(g, def.pal, mood);
      paint(canvas, outlined(g, OUTLINE));
    },
    drawMini(canvas, id) { paint(canvas, miniGrid(id)); },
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
