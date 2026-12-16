/* Bull Market — Llenroc (the frat house at Cornell)
 *
 * Two ways to get drunk:
 *   DRINK A BEER   +BEER_DRUNK % per cup
 *   BEER PONG      you vs CHAD, 6 cups each. Lock your aim sideways, then lock
 *                  your power. Every cup CHAD sinks, you drink (+CUP_DRUNK %).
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

  const dialog = Game.makeDialog($('llDialog'));
  const player = $('llPlayer'), chad = $('llChad'), cup = $('llCup');
  const btnBeer = $('btnBeer'), btnPong = $('btnPong');
  Game.fitScene($('sceneLl'), 192);
  Art.drawCup($('beerIcon'), 'beer');
  Art.drawCup($('pongIcon'), 'solo');
  Art.drawCup(cup, 'beer');

  let scene = null, blinkTimer = null, busy = false, epoch = 0;

  const HELLO = [
    'YO! WELCOME TO LLENROC! THE KEG IS COLD AND THE CUPS ARE RED.',
    "LLENROC ALL DAY, BRO! GRAB A BEER OR RACK 'EM UP FOR BEER PONG.",
    "THIS PLACE IS A CASTLE. A CASTLE FULL OF GUYS NAMED CHAD. WHAT'LL IT BE?",
  ];
  const CHEERS = ["THAT'S MY GUY!", 'CHUG CHUG CHUG!', 'SMOOTH. VERY SMOOTH.', 'LLENROC! LLENROC!', 'HOLD IT DOWN, CHAMP!', 'ANOTHER ONE! ANOTHER ONE!'];
  const MILESTONES = [
    [100, "YOU CAN'T FEEL YOUR FACE. EVERYTHING GOES DARK... YOU'RE DONE FOR TONIGHT."],
    [75, 'THE ROOM IS SPINNING. CHAD HAS TWO HEADS NOW.'],
    [50, "YOU'RE DEFINITELY DRUNK. EVERYTHING IS HILARIOUS."],
    [25, 'YOU FEEL A WARM BUZZ. THIS IS FINE.'],
  ];
  const milestone = (before, after) => { const m = MILESTONES.find(([t]) => before < t && after >= t); return m ? m[1] : null; };

  // ---------------------------------------------------------------
  // The room
  // ---------------------------------------------------------------
  const mood = () => (State.drunk >= 30 ? 'drunk' : undefined);
  const paintPlayer = (blink) => Sprites.drawCharacter(player, State.char.id, !!blink, mood());
  function startBlink() {
    stopBlink();
    if (Game.reduceMotion) return;
    blinkTimer = setInterval(() => {
      paintPlayer(true); Sprites.drawCharacter(chad, 'chad', true);
      setTimeout(() => { paintPlayer(false); Sprites.drawCharacter(chad, 'chad', false); }, 140);
    }, 3200);
  }
  const stopBlink = () => { clearInterval(blinkTimer); blinkTimer = null; };

  function setButtons() {
    const full = State.drunk >= 100;
    btnBeer.disabled = btnPong.disabled = busy || full;
    btnBeer.querySelector('small').textContent = full ? "YOU'RE DONE FOR TONIGHT" : `+${BEER_DRUNK}% DRUNK`;
  }

  Game.register('llenroc', {
    enter() {
      epoch++;
      scene = Art.runScene($('llBg'), null, 'llenroc');
      paintPlayer(false); Sprites.drawCharacter(chad, 'chad', false);
      cup.hidden = true;
      busy = false; setButtons(); startBlink();
      dialog.say('CHAD', State.drunk >= 100 ? "BRO. YOU'RE DONE. SIT DOWN. DRINK WATER." : pick(HELLO), { wait: false });
    },
    leave() { epoch++; if (scene) scene.stop(); stopBlink(); dialog.cancel(); stopPong(); busy = false; },
  });
  window.addEventListener('bullmarket:stats', () => { if (Game.current() === 'llenroc') { paintPlayer(false); setButtons(); } });

  // ---------------------------------------------------------------
  // Drink a beer
  // ---------------------------------------------------------------
  btnBeer.addEventListener('click', drinkBeer);
  async function drinkBeer() {
    if (busy || State.drunk >= 100) return;
    busy = true; setButtons();
    const me = epoch;
    Music.sfx('select');
    cup.hidden = false; cup.classList.remove('chug'); void cup.offsetWidth; cup.classList.add('chug');
    player.classList.remove('tilt'); void player.offsetWidth; player.classList.add('tilt');
    await wait(Game.reduceMotion ? 0 : 620); if (me !== epoch) return;
    Music.sfx('gulp');
    await wait(Game.reduceMotion ? 0 : 520); if (me !== epoch) return;
    const before = State.drunk;
    Game.addDrunk(BEER_DRUNK);
    cup.hidden = true; player.classList.remove('tilt');
    const note = milestone(before, State.drunk);
    await dialog.say(note ? '' : 'CHAD', note || pick(CHEERS), { wait: false });
    if (me !== epoch) return;
    busy = false; setButtons();
  }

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

  btnPong.addEventListener('click', () => { if (!busy && State.drunk < 100) openPong(); });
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
    if (Game.current() === 'llenroc') {
      const note = milestone(before, State.drunk);
      dialog.say(note ? '' : 'CHAD', note || (drank ? 'GOOD GAME, BRO. THAT WAS A WAR.' : pick(CHEERS)), { wait: false });
    }
  }

  function newGame() {
    $('pongEnd').hidden = true;
    pg = { cups: makeCups(), you: 6, bro: 6, round: 1, phase: 'aimX', t0: performance.now(), x: 96, y: 45, xLock: 0, yLock: 0, ball: null, fx: [], drank: START_SIP, startDrunk: State.drunk, over: false };
    Game.addDrunk(START_SIP);
    renderRacks();
    say('EVERYONE TAKES A SIP. YOUR THROW!');
    setThrowBtn();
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
      pg.yLock = pg.y; pg.phase = 'fly'; pg.t0 = now;
      pg.ball = { from: { x: 96, y: 106 }, to: { x: pg.xLock, y: pg.yLock }, dur: 720, t0: now, arc: 30, kind: 'throw' };
      Music.sfx('throw'); say(''); setThrowBtn();
    }
  }
  $('pongThrow').addEventListener('click', lock);
  pc.addEventListener('pointerdown', (e) => { e.preventDefault(); lock(); });
  $('pongQuit').addEventListener('click', () => { Music.sfx('drop'); closePong(); });
  $('pongDone').addEventListener('click', () => { Music.sfx('drop'); closePong(); });
  $('pongAgain').addEventListener('click', () => { Music.sfx('select'); if (State.drunk >= 100) return; newGame(); });
  document.addEventListener('keydown', (e) => {
    if (pongEl.hidden) return;
    if (e.key === 'Escape') { closePong(); return; }
    if ((e.key === ' ' || e.key === 'Enter') && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); lock(); }
  });

  // what happens when the ball lands
  async function landed() {
    const me = pg;
    const hit = pg.cups.find((c) => c.alive && inCup(c, pg.xLock, pg.yLock));
    if (hit) {
      hit.alive = false; pg.bro--; renderRacks();
      for (let i = 0; i < 14; i++) pg.fx.push({ x: hit.x, y: hit.y + hit.w * 0.5, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 38 - 10, t0: performance.now(), c: i % 2 ? '#ffffff' : '#f0b020' });
      Music.sfx('splash'); say('SPLASH! CHAD DRINKS!');
    } else {
      pg.ball = { from: { x: pg.xLock, y: pg.yLock }, to: { x: pg.xLock + (pg.xLock < 96 ? -9 : 9), y: pg.yLock - 7 }, dur: 380, t0: performance.now(), arc: 6, kind: 'bounce', fade: true };
      Music.sfx('bounce'); say('MISS!');
    }
    await wait(Game.reduceMotion ? 0 : 1100);
    if (pg !== me || pongEl.hidden) return;
    if (pg.bro === 0) return endGame('win');
    opponentTurn();
  }

  async function opponentTurn() {
    const me = pg;
    pg.phase = 'opp'; setThrowBtn();
    say('CHAD THROWS…');
    pg.ball = { from: { x: 96 + (Math.random() - 0.5) * 20, y: 26 }, to: { x: 96, y: 108 }, dur: 650, t0: performance.now(), arc: -10, kind: 'opp' };
    Music.sfx('throw');
    await wait(Game.reduceMotion ? 0 : 750);
    if (pg !== me || pongEl.hidden) return;
    if (Math.random() < OPP_ACCURACY) {
      pg.you--; renderRacks();
      const before = State.drunk;
      Game.addDrunk(CUP_DRUNK); pg.drank += State.drunk - before;
      Music.sfx('gulp'); say('CHAD SINKS ONE — YOU DRINK!');
      pc.classList.remove('flash'); void pc.offsetWidth; pc.classList.add('flash');
    } else {
      Music.sfx('miss'); say('CHAD MISSES!');
    }
    await wait(Game.reduceMotion ? 0 : 1000);
    if (pg !== me || pongEl.hidden) return;
    if (State.drunk >= 100) return endGame('blackout');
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
                 blackout: ['BLACKOUT!', "YOU'RE 100% DRUNK. THE ROOM GOES DARK..."] }[kind];
    Music.sfx(kind === 'win' ? 'win' : kind === 'draw' ? 'select' : 'lose');
    $('pongEndTitle').textContent = T_[0];
    $('pongEndTitle').style.color = kind === 'win' ? 'var(--green)' : 'var(--red)';
    $('pongEndSub').innerHTML = `${T_[1]}<br><br>YOU DRANK +${Math.round(pg.drank)}% THIS GAME`;
    $('pongAgain').disabled = State.drunk >= 100;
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
