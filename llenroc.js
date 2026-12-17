/* Bull Market — Llenroc (the frat house at Cornell)
 *
 * Downstairs:
 *   DRINK A BEER   +BEER_DRUNK % per cup
 *   BEER PONG      you vs CHAD, 6 cups each. Lock your aim sideways, then lock
 *                  your power. Every cup CHAD sinks, you drink (+CUP_DRUNK %).
 *   GO UPSTAIRS    the den: a big CRT, beanbags, and DRUNK KART (kart.js)
 * Hit 100% drunk anywhere and you black out -> the bathroom (bathroom.js).
 * Robert Shure can never get drunk, and beer kills him (see the confirm step).
 */
(function () {
  'use strict';

  const BEER_DRUNK = 5;        // % per beer
  const CUP_DRUNK = 4;         // % each time Chad sinks one of your cups
  const START_SIP = 2;         // % for the traditional pre-game sip
  const OPP_ACCURACY = 0.42;   // chance Chad sinks a cup on his turn
  const MAX_ROUNDS = 12;

  const $ = (id) => document.getElementById(id);
  const wait = Game.wait;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const State = Game.state;
  const RM = () => Game.reduceMotion;
  const { R: AR, P: AP, ctext, hash } = Art.h;

  const dialog = Game.makeDialog($('llDialog'));
  const sceneEl = $('sceneLl');
  const player = $('llPlayer'), chad = $('llChad'), cup = $('llCup'), plate = $('llChadPlate');
  const fade = $('llFade'), stairsCv = $('llStairs');
  const btnBeer = $('btnBeer'), btnPong = $('btnPong'), btnUp = $('btnUp'), btnKart = $('btnKart'), btnDown = $('btnDown');
  const btnYes = $('btnYes'), btnNo = $('btnNo'), confirmRow = $('llConfirm');
  const mainActions = btnBeer.parentNode;
  const fg = document.createElement('canvas');                     // front layer for the den (couch hides Chad's legs)
  fg.className = 'scene-bg scene-fg ll-fg'; fg.id = 'llFg'; fg.hidden = true; fg.setAttribute('aria-hidden', 'true');
  sceneEl.insertBefore(fg, plate);

  Game.fitScene(sceneEl, 192);
  Art.drawCup($('beerIcon'), 'beer');
  Art.drawCup($('pongIcon'), 'solo');
  Art.drawCup(cup, 'beer');

  // ---------------------------------------------------------------
  // Little icons for the new buttons
  // ---------------------------------------------------------------
  (function icons() {
    const K = Sprites.kit;
    const stairsIcon = (cv, down) => {
      const g = K.grid(14, 14);
      for (let i = 0; i < 5; i++) {                 // a little staircase, rising to the right (up) or to the left (down)
        const x = down ? 11 - 2 * i : 1 + 2 * i, t = 11 - 2 * i;
        K.box(g, x, t, 2, 13 - t, '#a9824a');
        K.box(g, x, t, 2, 1, '#f0d9a0');
      }
      const ax = down ? 3 : 10, ay = down ? 6 : 1;    // a gold arrow
      K.box(g, ax, ay, 1, 5, '#ffd23f');
      if (down) { K.put(g, ax - 1, ay + 3, '#ffd23f'); K.put(g, ax + 1, ay + 3, '#ffd23f'); }
      else { K.put(g, ax - 1, ay + 1, '#ffd23f'); K.put(g, ax + 1, ay + 1, '#ffd23f'); }
      K.paint(cv, K.outlined(g, K.OUTLINE));
    };
    stairsIcon($('upIcon'), false);
    stairsIcon($('downIcon'), true);
    const g = K.grid(16, 12);
    K.art(g, 1, 2, [
      '..rrrrrr.......',
      '.rRRRRRRrr.....',
      'rRRwwRRRRRrrrr.',
      'rRRRRRRRRRRRRRr',
      'rrrrrrrrrrrrrrr',
      '.kkk.....kkk...',
      '.kKk.....kKk...',
    ], { r: '#b3172b', R: '#ff4a5e', w: '#bfe8ff', k: '#1b1b24', K: '#9aa0b4' });
    K.paint($('kartIcon'), K.outlined(g, K.OUTLINE));
  })();

  // ---------------------------------------------------------------
  // The stairs (an opening on the back wall, drawn on its own canvas)
  // ---------------------------------------------------------------
  (function drawStairs() {
    stairsCv.width = 192; stairsCv.height = 108;
    const c = stairsCv.getContext('2d');
    const X = 46, W = 24, TOP = 24, BOT = 62;
    // frame
    AR(c, X - 2, TOP - 2, W + 4, BOT - TOP + 2, '#241209');
    AR(c, X - 1, TOP - 1, W + 2, BOT - TOP + 1, '#3a2418');
    AR(c, X, TOP, W, BOT - TOP, '#0b0713');
    // sign
    AR(c, X - 2, TOP - 12, W + 4, 8, '#3a2418'); AR(c, X - 1, TOP - 11, W + 2, 6, '#5e3b25');
    ctext(c, 'THE DEN', X + 1, TOP - 10, '#ffd23f');
    // warm light at the top of the stairs
    for (let j = 0; j < 12; j++) { c.globalAlpha = 0.5 - j * 0.04; AR(c, X, TOP + j, W, 1, '#ffb85a'); }
    c.globalAlpha = 1;
    // steps, narrowing as they climb
    for (let k = 0; k < 9; k++) {
      const y = BOT - 5 - k * 4, ins = Math.floor(k * 1.2);
      AR(c, X + ins, y, W - ins * 2, 1, '#d1a96e');
      AR(c, X + ins, y + 1, W - ins * 2, 3, '#7a5232');
      AR(c, X + ins, y + 4, W - ins * 2, 1, '#4a2c19');
    }
    // fade the upper steps into the dark
    for (let j = 0; j < 22; j++) { c.globalAlpha = (22 - j) / 36; AR(c, X, TOP + 4 + j, W, 1, '#0b0713'); }
    c.globalAlpha = 1;
    // banister
    AR(c, X + 1, BOT - 9, 1, 9, '#5a3a22');
    for (let i = 0; i < 12; i++) AR(c, X + 1 + i, BOT - 10 - Math.floor(i * 1.5), 1, 2, '#8a5a38');
  })();

  // ---------------------------------------------------------------
  // The den upstairs (art scene)
  // ---------------------------------------------------------------
  const RB = ['#ff4a5e', '#ff9a2e', '#ffe14a', '#4ade80', '#38bdf8', '#6366f1', '#c084fc'];
  const blob = (c, cx, cy, w, h, col, hi) => {
    for (let j = -h; j <= h; j++) {
      const k = Math.sqrt(Math.max(0, 1 - (j / h) * (j / h))), half = Math.round(w * k);
      AR(c, cx - half, cy + j, half * 2, 1, col);
    }
    if (hi) AR(c, cx - Math.round(w * 0.6), cy - Math.round(h * 0.6), Math.round(w * 0.5), 1, hi);
  };

  function denStatic(c) {
    // wall + panels
    AR(c, 0, 0, 192, 62, '#2c2244');
    for (let x = 0; x < 192; x += 12) AR(c, x, 8, 1, 54, '#352a52');
    AR(c, 0, 0, 192, 7, '#1d1430'); AR(c, 0, 6, 192, 1, '#110a1e');
    AR(c, 0, 58, 192, 4, '#1d1430'); AR(c, 0, 58, 192, 1, '#3c2d5e');
    // carpet
    AR(c, 0, 62, 192, 46, '#3a2a55');
    for (let y = 62; y < 108; y += 4) AR(c, 0, y, 192, 1, '#33244b');
    for (let y = 64, r = 0; y < 108; y += 4, r++) for (let x = (r % 2) * 6; x < 192; x += 12) AR(c, x, y, 1, 1, '#4a3868');
    // rug under the TV
    AR(c, 44, 80, 104, 22, '#5b2a52'); AR(c, 46, 82, 100, 18, '#7a3568');
    for (let x = 50; x < 142; x += 8) { AR(c, x, 90, 4, 2, '#e9c46a'); }
    // pennant
    AR(c, 28, 10, 38, 13, '#b31b1b');
    for (let j = 0; j < 13; j++) { const d = 6 - Math.abs(j - 6); if (d > 0) AR(c, 66 - d, 10 + j, d, 1, '#2c2244'); }
    AR(c, 28, 10, 38, 1, '#e9c46a'); AR(c, 28, 22, 32, 1, '#e9c46a');
    ctext(c, 'LLENROC', 31, 14, '#ffffff');
    // rad-racer poster
    AR(c, 42, 28, 20, 26, '#0d0820'); AR(c, 43, 29, 18, 24, '#1b1038');
    for (let j = 0; j < 14; j++) AR(c, 52 - Math.floor(j / 2) - 1, 36 + j, 2 + j, 1, RB[Math.floor(j / 2) % 7]);
    ctext(c, 'RAD', 47, 31, '#ffffff');
    AR(c, 48, 50, 8, 2, '#ff4a5e');
    // mini fridge + lava lamp
    AR(c, 6, 44, 20, 30, '#c9ced8'); AR(c, 6, 44, 20, 2, '#eef1f7'); AR(c, 6, 72, 20, 2, '#8a90a0'); AR(c, 24, 46, 2, 26, '#a4abba');
    AR(c, 6, 56, 20, 1, '#8a90a0'); AR(c, 21, 49, 2, 6, '#6c7284'); AR(c, 21, 60, 2, 8, '#6c7284');
    AR(c, 9, 60, 5, 4, '#ffd23f'); AR(c, 10, 61, 3, 1, '#b8860b'); AR(c, 9, 66, 4, 4, '#ff5468');
    AR(c, 12, 38, 8, 6, '#3a2a4a'); AR(c, 13, 29, 6, 9, '#3a1250'); AR(c, 14, 28, 4, 1, '#6b6b7a'); AR(c, 14, 38, 4, 1, '#6b6b7a');
    // TV: casing, bezel, stand
    AR(c, 66, 16, 60, 44, '#17141f'); AR(c, 68, 18, 56, 40, '#3a3a46'); AR(c, 68, 18, 56, 2, '#5b5b6b'); AR(c, 68, 56, 56, 2, '#24242e');
    AR(c, 71, 21, 50, 32, '#0a0a10');
    AR(c, 72, 54, 18, 3, '#22222c');
    AR(c, 100, 54, 3, 3, '#c9c9d6'); AR(c, 106, 54, 3, 3, '#c9c9d6'); AR(c, 118, 55, 2, 2, '#ff3b4f');
    for (let i = 0; i < 12; i++) { AP(c, 90 - i, 15 - i, '#9aa0b4'); AP(c, 102 + i, 15 - i, '#9aa0b4'); }
    AR(c, 69, 60, 54, 6, '#4a2c19'); AR(c, 69, 60, 54, 1, '#6a4026'); AR(c, 72, 66, 3, 6, '#3a2418'); AR(c, 117, 66, 3, 6, '#3a2418');
    AR(c, 78, 62, 12, 3, '#3b3b48'); AR(c, 80, 63, 3, 1, '#ff4a5e');                  // the console
    // neon sign frame (text is dynamic)
    AR(c, 135, 13, 44, 15, '#150e22');
    // couch back
    AR(c, 126, 42, 62, 24, '#6f2530'); AR(c, 128, 44, 58, 20, '#8c2f39');
    for (let i = 0; i < 3; i++) AR(c, 128 + i * 20, 44, 1, 20, '#6f2530');
    // beanbags
    blob(c, 98, 94, 15, 8, '#3b82f6', '#8bb8ff'); blob(c, 98, 94, 15, 1, '#2563c9');
    blob(c, 18, 96, 13, 7, '#22c55e', '#7de39d');
    // pizza boxes + cans
    AR(c, 138, 100, 28, 4, '#a37a45'); AR(c, 138, 100, 28, 1, '#c79a5b');
    AR(c, 140, 96, 24, 4, '#c79a5b'); AR(c, 140, 96, 24, 1, '#e0b878'); AR(c, 146, 97, 6, 2, '#b34a2c'); AR(c, 154, 98, 5, 1, '#b34a2c');
    AR(c, 142, 92, 20, 4, '#e0e0e0'); AR(c, 142, 92, 20, 1, '#ffffff'); AR(c, 148, 93, 4, 2, '#b34a2c');
    AR(c, 134, 98, 3, 5, '#d7263d'); AR(c, 134, 98, 3, 1, '#e9eefc'); AR(c, 170, 100, 3, 5, '#bfc6d6'); AR(c, 172, 103, 3, 2, '#d7263d');
    // controllers on the rug
    AR(c, 70, 90, 8, 3, '#2b2b36'); AR(c, 71, 90, 2, 1, '#ff4a5e'); AR(c, 118, 92, 8, 3, '#2b2b36'); AR(c, 123, 92, 2, 1, '#38bdf8');
  }

  function denFront(c) {                               // drawn over Chad: the couch seat, arms, base
    AR(c, 126, 66, 62, 14, '#a63a46'); AR(c, 126, 66, 62, 2, '#c24e5a');
    for (let i = 1; i < 3; i++) AR(c, 126 + i * 20 + (i - 1), 68, 1, 12, '#7f2a34');
    AR(c, 126, 80, 62, 4, '#4a1d22');
    AR(c, 122, 54, 8, 28, '#7f2a34'); AR(c, 122, 54, 8, 2, '#a63a46');
    AR(c, 184, 54, 8, 28, '#7f2a34'); AR(c, 184, 54, 8, 2, '#a63a46');
    AR(c, 124, 84, 3, 3, '#241209'); AR(c, 187, 84, 3, 3, '#241209');
  }

  function denDyn(c, t) {
    // ceiling strip light
    for (let x = 0; x < 192; x += 4) AR(c, x, 7, 3, 1, RB[(x / 4 + Math.floor(t * 4)) % 7]);
    // the CRT: a rainbow-road racer
    const sx = 72, sy = 22, sw = 48, sh = 30, hor = 31;
    AR(c, sx, sy, sw, sh, '#0a0620');
    for (let i = 0; i < 16; i++) AP(c, sx + Math.floor(hash(i * 3.1) * sw), sy + Math.floor(hash(i * 7.7) * (hor - sy)), (Math.floor(t * 3 + i) % 3) ? '#ffffff' : '#6b5fa8');
    blob(c, sx + 38, sy + 5, 4, 3, '#ff7ad8', '#ffc2ee');
    for (let y = hor; y < sy + sh; y++) {
      const tt = (y - hor + 1) / (sy + sh - hor), half = Math.round(3 + tt * 20);
      const cx = Math.round(96 + Math.sin(t * 0.9 + (1 - tt) * 2.4) * 9 * (1 - tt));
      const z = 1 / (tt + 0.08), band = (Math.floor(z * 1.6 - t * 5) % 7 + 7) % 7;
      AR(c, cx - half, y, half * 2, 1, RB[band]);
      AR(c, cx - half - 1, y, 1, 1, '#ffffff'); AR(c, cx + half, y, 1, 1, '#ffffff');
      if ((Math.floor(z * 1.6 - t * 5) % 2 + 2) % 2) { c.globalAlpha = 0.14; AR(c, cx - half, y, half * 2, 1, '#ffffff'); c.globalAlpha = 1; }
    }
    // karts on the road
    const k1 = Math.round(96 + Math.sin(t * 0.9 + 0.5) * 3), bob = Math.floor(t * 8) % 2;
    AR(c, k1 - 3, 42 + bob, 6, 3, '#ff4a5e'); AR(c, k1 - 3, 40 + bob, 6, 2, '#ffd9d9'); AR(c, k1 - 4, 44 + bob, 2, 2, '#1b1b24'); AR(c, k1 + 2, 44 + bob, 2, 2, '#1b1b24');
    const k2 = Math.round(96 + Math.sin(t * 0.9 + 1.8) * 4 - 3);
    AR(c, k2, 36, 3, 2, '#38bdf8'); AR(c, k2, 38, 3, 1, '#1b1b24');
    ctext(c, 'LAP', sx + 2, sy + 2, '#ffffff'); AR(c, sx + 15, sy + 3, 2, 3, '#ffe14a'); AR(c, sx + 18, sy + 3, 2, 3, '#ffe14a');
    for (let y = sy; y < sy + sh; y += 2) { c.globalAlpha = 0.14; AR(c, sx, y, sw, 1, '#000000'); }
    c.globalAlpha = 0.2; AR(c, sx + 1, sy + 1, 9, 1, '#ffffff'); c.globalAlpha = 1;
    // TV light spilling on everything
    c.globalAlpha = 0.07; AR(c, 40, 10, 112, 56, RB[Math.floor(t * 1.5) % 7]); AR(c, 50, 66, 92, 36, RB[Math.floor(t * 1.5 + 3) % 7]); c.globalAlpha = 1;
    // neon sign
    const on = Math.floor(t * 3) % 13 !== 0;
    ctext(c, 'KART NIGHT', 138, 18, on ? '#5ee6ff' : '#1d5a66');
    if (on) { c.globalAlpha = 0.16; AR(c, 135, 13, 44, 15, '#5ee6ff'); c.globalAlpha = 1; }
    AR(c, 135, 13, 44, 1, '#5ee6ff'); AR(c, 135, 27, 44, 1, '#5ee6ff'); AR(c, 135, 13, 1, 15, '#5ee6ff'); AR(c, 178, 13, 1, 15, '#5ee6ff');
    // lava lamp blobs
    c.globalAlpha = 0.9;
    for (let i = 0; i < 3; i++) { const y = 31 + (Math.sin(t * 0.8 + i * 2.1) * 0.5 + 0.5) * 6; AR(c, 15 + (i % 2), Math.round(y), 3, 2, i === 1 ? '#ffb347' : '#ff5fd0'); }
    c.globalAlpha = 0.12; AR(c, 8, 26, 16, 18, '#ff5fd0'); c.globalAlpha = 1;
  }
  Art.registerScene('llenrocUp', { bgStatic: denStatic, bgDyn: denDyn, fgStatic: denFront });

  // ---------------------------------------------------------------
  // Dialog
  // ---------------------------------------------------------------
  let floor = 'down', scene = null, blinkTimer = null, busy = false, epoch = 0, confirmResolve = null;

  const HELLO = [
    'YO! WELCOME TO LLENROC! THE KEG IS COLD AND THE CUPS ARE RED.',
    "LLENROC ALL DAY, BRO! GRAB A BEER OR RACK 'EM UP FOR BEER PONG.",
    "THIS PLACE IS A CASTLE. A CASTLE FULL OF GUYS NAMED CHAD. WHAT'LL IT BE?",
  ];
  const CHEERS = ["THAT'S MY GUY!", 'CHUG CHUG CHUG!', 'SMOOTH. VERY SMOOTH.', 'LLENROC! LLENROC!', 'HOLD IT DOWN, CHAMP!', 'ANOTHER ONE! ANOTHER ONE!'];
  const MILESTONES = [
    [100, "YOU CAN'T FEEL YOUR FACE. THE FLOOR IS COMING UP FAST... BATHROOM! BATHROOM!"],
    [75, 'THE ROOM IS SPINNING. CHAD HAS TWO HEADS NOW.'],
    [50, "YOU'RE DEFINITELY DRUNK. EVERYTHING IS HILARIOUS."],
    [25, 'YOU FEEL A WARM BUZZ. THIS IS FINE.'],
  ];
  const milestone = (before, after) => { const m = MILESTONES.find(([t]) => before < t && after >= t); return m ? m[1] : null; };

  // ---------------------------------------------------------------
  // The room
  // ---------------------------------------------------------------
  const place = (el, x, y) => { el.style.setProperty('--x', x); el.style.setProperty('--y', y); };
  const paintPlayer = (blink) => Game.paintPlayer(player, { blink: !!blink });
  function startBlink() {
    stopBlink();
    if (RM()) return;
    blinkTimer = setInterval(() => {
      if (!player.classList.contains('ll-climb')) paintPlayer(true);
      Sprites.drawCharacter(chad, 'chad', true);
      setTimeout(() => { paintPlayer(false); Sprites.drawCharacter(chad, 'chad', false); }, 140);
    }, 3200);
  }
  const stopBlink = () => { clearInterval(blinkTimer); blinkTimer = null; };

  function showFloor(f) {
    floor = f;
    if (scene) scene.stop();
    fg.hidden = f !== 'up';
    stairsCv.hidden = f !== 'down';
    scene = Art.runScene($('llBg'), f === 'up' ? fg : null, f === 'up' ? 'llenrocUp' : 'llenroc');
    if (f === 'up') { place(player, 38, 58); place(chad, 150, 44); place(plate, 150, 36); }
    else { place(player, 36, 60); place(chad, 140, 60); place(plate, 140, 52); }
    btnBeer.hidden = btnPong.hidden = btnUp.hidden = f !== 'down';
    btnKart.hidden = btnDown.hidden = f !== 'up';
  }

  function setButtons() {
    [btnBeer, btnPong, btnUp, btnKart, btnDown].forEach((b) => { b.disabled = busy; });
    btnBeer.querySelector('small').textContent = Game.isRobert() ? 'WARNING: FATAL FOR ROBERT' : `+${BEER_DRUNK}% DRUNK`;
  }

  Game.register('llenroc', {
    enter() {
      epoch++;
      busy = false; confirmResolve = null;
      confirmRow.hidden = true; mainActions.hidden = false;
      fade.classList.remove('on'); player.classList.remove('ll-climb', 'll-arrive', 'tilt');
      showFloor('down');
      paintPlayer(false); Sprites.drawCharacter(chad, 'chad', false);
      cup.hidden = true;
      setButtons(); startBlink();
      if (State.hungover) {
        State.hungover = false;
        dialog.say('CHAD', Game.isRobert() ? 'ROBERT! YOU LIVE! ...WAIT, WERE YOU EVEN HERE?' : "BRO. YOU LIVE. WE LOVE YOU. ALSO THE BATHROOM WINDOW IS... GONE. DON'T TELL ANYONE.", { wait: false });
      } else {
        dialog.say('CHAD', pick(HELLO), { wait: false });
      }
    },
    leave() {
      epoch++;
      if (scene) { scene.stop(); scene = null; }
      stopBlink(); dialog.cancel(); stopPong();
      if (window.DrunkKart && DrunkKart.close) DrunkKart.close();
      if (confirmResolve) { const r = confirmResolve; confirmResolve = null; r(false); }
      confirmRow.hidden = true; mainActions.hidden = false;
      busy = false;
    },
  });

  // ---------------------------------------------------------------
  // Robert: warn him, then let him choose
  // ---------------------------------------------------------------
  function askConfirm(line, yes, yesSub) {
    return new Promise((resolve) => {
      const me = epoch;
      Music.sfx('select');
      dialog.say('CHAD', line, { wait: false });
      btnYes.querySelector('.act-t').firstChild.nodeValue = yes;
      btnYes.querySelector('small').textContent = yesSub;
      mainActions.hidden = true; confirmRow.hidden = false;
      confirmResolve = (v) => { confirmResolve = null; confirmRow.hidden = true; mainActions.hidden = false; resolve(me === epoch ? v : false); };
      btnNo.focus({ preventScroll: true });
    });
  }
  btnYes.addEventListener('click', () => { if (confirmResolve) { Music.sfx('confirm'); confirmResolve(true); } });
  btnNo.addEventListener('click', () => { if (confirmResolve) { Music.sfx('drop'); confirmResolve(false); } });
  const SAFE = ['SMART. VERY SMART. WANT A WATER OR SOMETHING?', "GOOD CHOICE, ROBERT. WE'D MISS YOU. PROBABLY.", 'ATTA BOY. STAY ALIVE.'];

  // ---------------------------------------------------------------
  // Drink a beer
  // ---------------------------------------------------------------
  btnBeer.addEventListener('click', drinkBeer);
  async function drinkBeer() {
    if (busy) return;
    busy = true; setButtons();
    const me = epoch, robert = Game.isRobert();
    if (robert) {
      const ok = await askConfirm("BRO. YOU'RE ROBERT. BEER IS... FATAL.", 'DRINK ANYWAY', 'WHAT COULD GO WRONG');
      if (me !== epoch) return;
      if (!ok) { dialog.say('CHAD', pick(SAFE), { wait: false }); busy = false; setButtons(); return; }
    }
    Music.sfx('select');
    cup.hidden = false; cup.classList.remove('chug'); void cup.offsetWidth; cup.classList.add('chug');
    player.classList.remove('tilt'); void player.offsetWidth; player.classList.add('tilt');
    await wait(RM() ? 0 : 620); if (me !== epoch) return;
    Music.sfx('gulp');
    await wait(RM() ? 0 : 520); if (me !== epoch) return;
    if (robert) { cup.hidden = true; player.classList.remove('tilt'); await Game.robertDies(sceneEl, player); return; }
    const before = State.drunk;
    Game.addDrunk(BEER_DRUNK);
    cup.hidden = true; player.classList.remove('tilt');
    const note = milestone(before, State.drunk);
    await dialog.say(note ? '' : 'CHAD', note || pick(CHEERS), { wait: false });
    if (me !== epoch) return;
    if (State.drunk >= 100) { await wait(RM() ? 600 : 1800); if (me !== epoch) return; Game.checkBlackout(); return; }
    busy = false; setButtons();
  }

  // ---------------------------------------------------------------
  // Up and down the stairs
  // ---------------------------------------------------------------
  const fadeTo = async (on) => { fade.classList.toggle('on', on); await wait(RM() ? 0 : 520); };
  async function changeFloor(to) {
    if (busy) return;
    busy = true; setButtons();
    const me = epoch;
    const ok = () => me === epoch;
    dialog.say('', to === 'up' ? 'YOU HEAD FOR THE STAIRS...' : 'YOU HEAD BACK DOWN TO THE PARTY...', { wait: false });
    if (to === 'up') {
      player.classList.add('ll-climb');
      for (let i = 0; i < 4 && ok(); i++) { Music.sfx('step'); await wait(RM() ? 0 : 230); }
    } else {
      for (let i = 0; i < 3 && ok(); i++) { Music.sfx('step'); await wait(RM() ? 0 : 200); }
    }
    if (!ok()) return;
    await fadeTo(true); if (!ok()) return;
    player.classList.remove('ll-climb');
    showFloor(to);
    paintPlayer(false); Sprites.drawCharacter(chad, 'chad', false);
    if (to === 'down') place(player, 44, 62);
    await wait(RM() ? 0 : 260); if (!ok()) return;
    Music.sfx('door');
    await fadeTo(false); if (!ok()) return;
    busy = false; setButtons();
    if (to === 'up') dialog.say('CHAD', Game.isRobert() ? "ROBERT'S HERE TO RACE?! DON'T CHUG ANYTHING, OKAY?" : "WELCOME TO THE DEN! THREE LAPS ON RAINBOW ROAD. WE CHUG BETWEEN LAPS. IT'S THE RULES.", { wait: false });
    else dialog.say('CHAD', 'BACK DOWNSTAIRS! THE CUPS MISSED YOU.', { wait: false });
  }
  btnUp.addEventListener('click', () => changeFloor('up'));
  btnDown.addEventListener('click', () => changeFloor('down'));

  // ---------------------------------------------------------------
  // Drunk Kart (kart.js)
  // ---------------------------------------------------------------
  btnKart.addEventListener('click', async () => {
    if (busy) return;
    busy = true; setButtons();
    const me = epoch;
    if (Game.isRobert()) {
      const ok = await askConfirm("BRO. YOU'RE ROBERT. THE PIT STOP BEER... IS FATAL.", 'RACE ANYWAY', 'WHAT COULD GO WRONG');
      if (me !== epoch) return;
      if (!ok) { dialog.say('CHAD', pick(SAFE), { wait: false }); busy = false; setButtons(); return; }
    }
    if (!window.DrunkKart) { dialog.say('CHAD', 'THE ARCADE IS BROKEN. TRY LATER.', { wait: false }); busy = false; setButtons(); return; }
    Music.sfx('door');
    DrunkKart.open({
      host: sceneEl, playerCanvas: player,
      onClose(info) {
        if (me !== epoch || Game.current() !== 'llenroc') return;
        busy = false; setButtons();
        const place_ = info && info.place;
        dialog.say('CHAD', place_ === 1 ? 'FIRST PLACE! THE DEN BOWS TO YOU.' : place_ ? 'NICE RACE! RUN IT BACK?' : 'BACK FROM THE ROAD, HUH?', { wait: false });
      },
    });
  });

  // ---------------------------------------------------------------
  // Beer pong
  // ---------------------------------------------------------------
  const pongEl = $('pong'), pc = $('pongCanvas'), g = pc.getContext('2d');
  pc.width = 192; pc.height = 108;
  const rackYou = $('rackYou'), rackBro = $('rackBro');
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  const T = { y0: 30, y1: 100, l0: 58, r0: 134, l1: 12, r1: 180 };
  const tl = (y) => T.l0 + (T.l1 - T.l0) * ((y - T.y0) / (T.y1 - T.y0));
  const tr = (y) => T.r0 + (T.r1 - T.r0) * ((y - T.y0) / (T.y1 - T.y0));
  const AIM_X = [72, 120], AIM_Y = [33, 57];
  const tri = (t, period) => { const u = (t / period) % 2; return u < 1 ? u : 2 - u; };

  function makeCups() {
    const cups = [];
    [[36, 3], [43, 2], [50, 1]].forEach(([y, n]) => {
      const w = Math.max(6, Math.round((tr(y) - tl(y)) * 0.085));
      for (let i = 0; i < n; i++) cups.push({ x: 96 + (i - (n - 1) / 2) * (w + 2), y, w, alive: true });
    });
    return cups;
  }
  const inCup = (c, x, y) => (((x - c.x) / (c.w * 1.15)) ** 2 + ((y - (c.y + c.w * 0.7)) / (c.w * 1.0)) ** 2) <= 1;

  let pg = null, raf = 0;
  const rackEls = { you: [], bro: [] };
  [['you', rackYou], ['bro', rackBro]].forEach(([k, el]) => {
    for (let i = 0; i < 6; i++) { const c = document.createElement('canvas'); Art.drawCup(c, 'solo'); el.appendChild(c); rackEls[k].push(c); }
  });
  function renderRacks() {
    rackEls.you.forEach((c, i) => c.classList.toggle('gone', i >= pg.you));
    rackEls.bro.forEach((c, i) => c.classList.toggle('gone', i >= pg.bro));
  }
  const say = (t) => { $('pongMsg').textContent = t; };
  const ROBERT_MISS = ['ROBERT THROWS... INTO THE VOID.', 'THE BALL WANDERS OFF. AS BALLS DO.', 'ROBERT AIMS FOR THE CUPS. THE CUPS ARE NOT INVOLVED.', 'NOT EVEN CLOSE. IMPRESSIVELY NOT CLOSE.'];

  btnPong.addEventListener('click', async () => {
    if (busy) return;
    busy = true; setButtons();
    const me = epoch;
    if (Game.isRobert()) {
      const ok = await askConfirm("BRO. YOU'RE ROBERT. IF I SINK A CUP, YOU DRINK IT. THAT'S BEER. IT'S... FATAL.", 'PLAY ANYWAY', 'YOU CAN\'T WIN EITHER');
      if (me !== epoch) return;
      if (!ok) { dialog.say('CHAD', pick(SAFE), { wait: false }); busy = false; setButtons(); return; }
    }
    openPong();
  });
  function openPong() {
    busy = true; setButtons();
    pongEl.hidden = false;
    document.documentElement.classList.add('locked');
    newGame();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    Music.sfx('door');
    $('pongThrow').focus({ preventScroll: true });
  }
  function stopPong() {
    cancelAnimationFrame(raf); raf = 0;
    pongEl.hidden = true; pg = null;
    document.documentElement.classList.remove('locked');
  }
  function closePong() {
    const drank = pg ? pg.drank : 0, before = pg ? pg.startDrunk : State.drunk;
    stopPong();
    busy = false; setButtons();
    if (Game.current() !== 'llenroc') return;
    if (State.drunk >= 100 && !Game.isRobert()) { Game.checkBlackout(); return; }
    const note = milestone(before, State.drunk);
    dialog.say(note ? '' : 'CHAD', note || (drank ? 'GOOD GAME, BRO. THAT WAS A WAR.' : pick(CHEERS)), { wait: false });
  }

  function newGame() {
    const robert = Game.isRobert();
    $('pongEnd').hidden = true;
    $('pongDone').textContent = 'BACK TO THE PARTY'; $('pongAgain').hidden = false;
    pg = { cups: makeCups(), you: 6, bro: 6, round: 1, phase: 'aimX', t0: performance.now(), x: 96, y: 45, xLock: 0, yLock: 0, ball: null, fx: [], drank: robert ? 0 : START_SIP, startDrunk: State.drunk, over: false, robert };
    if (!robert) Game.addDrunk(START_SIP);
    renderRacks();
    say(robert ? 'NO SIP FOR ROBERT. YOUR THROW... GOOD LUCK.' : 'EVERYONE TAKES A SIP. YOUR THROW!');
    setThrowBtn();
    if (!robert && State.drunk >= 100) endGame('blackout');
  }

  function setThrowBtn() {
    const b = $('pongThrow');
    b.disabled = !(pg && (pg.phase === 'aimX' || pg.phase === 'aimY'));
    b.textContent = !pg ? 'AIM!' : pg.phase === 'aimX' ? 'LOCK AIM!' : pg.phase === 'aimY' ? 'LOCK POWER!' : '…';
  }

  function lock() {
    if (!pg || pg.over) return;
    const now = performance.now();
    if (pg.phase === 'aimX') {
      pg.xLock = pg.x; pg.phase = 'aimY'; pg.t0 = now;
      Music.sfx('select'); say('NOW LOCK THE POWER!'); setThrowBtn();
    } else if (pg.phase === 'aimY') {
      pg.yLock = pg.y;
      if (pg.robert) {                                   // Robert ignores his aim: the ball goes wild
        const side = Math.random() < 0.5 ? -1 : 1;
        pg.xLock = side < 0 ? 4 + Math.random() * 14 : 174 + Math.random() * 14;
        pg.yLock = 60 + Math.random() * 30;
      }
      pg.phase = 'fly'; pg.t0 = now;
      pg.ball = { from: { x: 96, y: 106 }, to: { x: pg.xLock, y: pg.yLock }, dur: 720, t0: now, arc: pg.robert ? 52 : 30, kind: 'throw' };
      Music.sfx('throw'); say(pg.robert ? pick(ROBERT_MISS) : ''); setThrowBtn();
    }
  }
  $('pongThrow').addEventListener('click', lock);
  pc.addEventListener('pointerdown', (e) => { e.preventDefault(); lock(); });
  $('pongQuit').addEventListener('click', () => { Music.sfx('drop'); closePong(); });
  $('pongDone').addEventListener('click', () => { Music.sfx('drop'); closePong(); });
  $('pongAgain').addEventListener('click', () => { Music.sfx('select'); if (State.drunk >= 100 && !Game.isRobert()) return; newGame(); });
  document.addEventListener('keydown', (e) => {
    if (pongEl.hidden) return;
    if (e.key === 'Escape') { closePong(); return; }
    if ((e.key === ' ' || e.key === 'Enter') && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); lock(); }
  });

  // what happens when the ball lands
  async function landed() {
    const me = pg;
    const hit = pg.robert ? null : pg.cups.find((c) => c.alive && inCup(c, pg.xLock, pg.yLock));
    if (hit) {
      hit.alive = false; pg.bro--; renderRacks();
      for (let i = 0; i < 14; i++) pg.fx.push({ x: hit.x, y: hit.y + hit.w * 0.5, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 38 - 10, t0: performance.now(), c: i % 2 ? '#ffffff' : '#f0b020' });
      Music.sfx('splash'); say('SPLASH! CHAD DRINKS!');
    } else if (pg.robert) {                              // bounces off the table edge and away
      const out = pg.xLock < 96 ? -1 : 1;
      pg.ball = { from: { x: pg.xLock, y: pg.yLock }, to: { x: pg.xLock + out * 22, y: pg.yLock + 6 }, dur: 520, t0: performance.now(), arc: 20, kind: 'bounce', fade: true };
      Music.sfx('bounce'); say('MISS! (OF COURSE.)');
    } else {
      pg.ball = { from: { x: pg.xLock, y: pg.yLock }, to: { x: pg.xLock + (pg.xLock < 96 ? -9 : 9), y: pg.yLock - 7 }, dur: 380, t0: performance.now(), arc: 6, kind: 'bounce', fade: true };
      Music.sfx('bounce'); say('MISS!');
    }
    await wait(RM() ? 0 : 1100);
    if (pg !== me || pongEl.hidden) return;
    if (pg.bro === 0) return endGame('win');
    opponentTurn();
  }

  async function opponentTurn() {
    const me = pg, ep = epoch;
    pg.phase = 'opp'; setThrowBtn();
    say('CHAD THROWS…');
    pg.ball = { from: { x: 96 + (Math.random() - 0.5) * 20, y: 26 }, to: { x: 96, y: 108 }, dur: 650, t0: performance.now(), arc: -10, kind: 'opp' };
    Music.sfx('throw');
    await wait(RM() ? 0 : 750);
    if (pg !== me || pongEl.hidden) return;
    if (Math.random() < OPP_ACCURACY) {
      pg.you--; renderRacks();
      Music.sfx('gulp');
      pc.classList.remove('flash'); void pc.offsetWidth; pc.classList.add('flash');
      if (pg.robert) {                                    // the first cup Chad sinks is the last thing Robert drinks
        say('CHAD SINKS ONE — ROBERT HAS TO DRINK IT...');
        await wait(RM() ? 200 : 1600);
        if (pg !== me || pongEl.hidden || ep !== epoch) return;
        stopPong(); busy = false; setButtons();
        await Game.robertDies(sceneEl, player);
        return;
      }
      const before = State.drunk;
      Game.addDrunk(CUP_DRUNK); pg.drank += State.drunk - before;
      say('CHAD SINKS ONE — YOU DRINK!');
    } else {
      Music.sfx('miss'); say('CHAD MISSES!');
    }
    await wait(RM() ? 0 : 1000);
    if (pg !== me || pongEl.hidden) return;
    if (State.drunk >= 100 && !pg.robert) return endGame('blackout');
    if (pg.you === 0) return endGame('lose');
    if (pg.round >= MAX_ROUNDS) return endGame(pg.you > pg.bro ? 'win' : pg.you < pg.bro ? 'lose' : 'draw');
    pg.round++; pg.phase = 'aimX'; pg.t0 = performance.now();
    say(`ROUND ${pg.round} OF ${MAX_ROUNDS} — YOUR THROW!`); setThrowBtn();
  }

  function endGame(kind) {
    pg.over = true; pg.phase = 'over'; setThrowBtn();
    const T_ = { win: ['YOU WIN!', 'CHAD DRINKS THE REST. LLENROC SALUTES YOU.'],
                 lose: ['YOU LOSE!', "CHAD'S CUPS SURVIVE. HE'S INSUFFERABLE ABOUT IT."],
                 draw: ['DRAW!', 'NOBODY WON. EVERYBODY DRANK.'],
                 blackout: ['BLACKOUT!', "YOU'RE 100% DRUNK. THE ROOM TILTS... YOU NEED THE BATHROOM. NOW."] }[kind];
    Music.sfx(kind === 'win' ? 'win' : kind === 'draw' ? 'select' : 'lose');
    $('pongEndTitle').textContent = T_[0];
    $('pongEndTitle').style.color = kind === 'win' ? 'var(--green)' : 'var(--red)';
    $('pongEndSub').innerHTML = `${T_[1]}<br><br>YOU DRANK +${Math.round(pg.drank)}% THIS GAME`;
    $('pongAgain').hidden = kind === 'blackout';
    $('pongDone').textContent = kind === 'blackout' ? 'UH OH...' : 'BACK TO THE PARTY';
    $('pongEnd').hidden = false;
  }

  // ---------------------------------------------------------------
  // Drawing the table (every frame while the game is open)
  // ---------------------------------------------------------------
  function drawCup(c) {
    const h = c.w, x = Math.round(c.x - c.w / 2), y = Math.round(c.y);
    R(x - 1, y + h, c.w + 2, 1, 'rgba(0,0,0,0.3)');
    for (let j = 0; j < h; j++) {
      const inset = Math.round(j / h * 1.5), w = c.w - inset * 2;
      R(x + inset, y + j, w, 1, j === 0 ? '#ffffff' : '#e23b3b');
      if (j > 0) { R(x + inset, y + j, 1, 1, '#ff7a7a'); R(x + inset + w - 1, y + j, 1, 1, '#b32222'); }
    }
    R(x + 1, y + 1, c.w - 2, 1, '#f0b020');
  }

  function frame(now) {
    if (!pg) return;
    // aim cursors move on their own until locked
    if (pg.phase === 'aimX') pg.x = AIM_X[0] + (AIM_X[1] - AIM_X[0]) * tri(now - pg.t0, 1150);
    if (pg.phase === 'aimY') pg.y = AIM_Y[0] + (AIM_Y[1] - AIM_Y[0]) * tri(now - pg.t0, 950);

    // room
    R(0, 0, 192, 108, '#1b1020');
    for (let y = 0; y < 28; y += 7) for (let x = -((y / 7 % 2) * 9); x < 192; x += 18) { R(x + 1, y + 1, 17, 6, ((x + y) % 3) ? '#2a1a32' : '#30203a'); }
    R(0, 28, 192, 80, '#3a2216');
    for (let y = 30; y < 108; y += 6) R(0, y, 192, 1, '#2c190f');
    // table felt, rails and edges
    for (let y = T.y0; y <= T.y1; y++) {
      const l = tl(y), r = tr(y);
      R(l, y, r - l, 1, ((y - T.y0) % 8 < 4) ? '#2c62b8' : '#2f68c4');
      R(l, y, 2, 1, '#f2f2f2'); R(r - 2, y, 2, 1, '#f2f2f2');
    }
    R(tl(T.y0), T.y0, tr(T.y0) - tl(T.y0), 2, '#f2f2f2');
    R(tl(T.y1), T.y1, tr(T.y1) - tl(T.y1), 2, '#cfcfcf');
    R(tl(T.y1) + 4, T.y1 + 2, tr(T.y1) - tl(T.y1) - 8, 3, 'rgba(0,0,0,0.35)');
    for (let x = Math.ceil(tl(65)) + 3; x < tr(65) - 3; x += 5) R(x, 65, 2, 1, 'rgba(255,255,255,0.35)');

    pg.cups.filter((c) => c.alive).forEach(drawCup);

    // aim helpers
    if (pg.phase === 'aimX') {
      for (let y = T.y0 + 2; y < T.y1; y += 3) R(pg.x, y, 1, 2, '#ffd23f');
      R(pg.x - 2, T.y0 - 4, 5, 1, '#ffd23f'); R(pg.x - 1, T.y0 - 3, 3, 1, '#ffd23f'); R(pg.x, T.y0 - 2, 1, 1, '#ffd23f');
    } else if (pg.phase === 'aimY') {
      for (let y = T.y0 + 2; y < T.y1; y += 3) R(pg.xLock, y, 1, 2, 'rgba(255,210,63,0.4)');
      for (let x = Math.ceil(tl(pg.y)) + 3; x < tr(pg.y) - 3; x += 3) R(x, pg.y, 2, 1, '#ffd23f');
      [[-3, -1, 7, 1], [-3, 1, 7, 1], [-1, -3, 1, 7], [1, -3, 1, 7]].forEach(([dx, dy, w, h]) => R(pg.xLock + dx, pg.y + dy, w, h, '#ffffff'));
      R(pg.xLock, pg.y, 1, 1, '#ff5468');
    }

    // ball
    if (pg.ball) {
      const b = pg.ball, p = Math.min(1, (now - b.t0) / b.dur);
      const x = b.from.x + (b.to.x - b.from.x) * p, gy = b.from.y + (b.to.y - b.from.y) * p;
      const y = gy - Math.sin(Math.PI * p) * b.arc;
      const size = b.kind === 'opp' ? 3 + p * 3 : 5 - p * 2;
      if (b.kind !== 'opp') R(x - 1, gy, 3, 1, 'rgba(0,0,0,0.35)');
      g.globalAlpha = b.fade ? 1 - p : 1;
      R(x - size / 2, y - size / 2, size, size, '#ffffff'); R(x - size / 2 + size - 1, y - size / 2 + size - 1, 1, 1, '#c8c8c8');
      g.globalAlpha = 1;
      if (p >= 1) {
        const kind = b.kind; pg.ball = null;
        if (kind === 'throw') landed();
      }
    } else if (pg.phase === 'aimX' || pg.phase === 'aimY') {
      R(94, 103, 5, 5, '#ffffff'); R(98, 107, 1, 1, '#c8c8c8');       // the ball in your hand
    }
    // splashes
    pg.fx = pg.fx.filter((f) => now - f.t0 < 600);
    pg.fx.forEach((f) => { const t = (now - f.t0) / 1000; R(f.x + f.vx * t, f.y + f.vy * t + 60 * t * t, 2, 2, f.c); });

    raf = requestAnimationFrame(frame);
  }
})();
