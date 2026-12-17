/* Bull Market — character select screen (title) */
(function () {
  'use strict';

  // ---------------------------------------------------------------
  // The roster. Add a trader here (and a look in sprites.js) and a
  // new card appears automatically. Robert is secret: he stays a locked
  // "???" card until you open his door at Carl Becker House (Game.unlockRobert),
  // and he vanishes for good if he drinks a beer.
  // ---------------------------------------------------------------
  const BASE = [
    { id: 'frankie', name: 'FRANKIE', country: 'HONG KONG', accent: '#ff5468', c1: '#8a1224', c2: '#2c0f1c' },
    { id: 'rosh',    name: 'ROSH',    country: 'INDIA',     accent: '#ff9933', c1: '#8a4a10', c2: '#14391c' },
    { id: 'matt',    name: 'MATT',    country: 'USA',       accent: '#5b95ff', c1: '#1e3478', c2: '#5c1424' },
    { id: 'ludwig',  name: 'LUDWIG',  country: 'SWEDEN',    accent: '#ffd21f', c1: '#125596', c2: '#0a2a4d' },
  ];
  const ROBERT = { id: 'robert', name: 'ROBERT', country: 'ISRAEL', accent: '#6db6ff', c1: '#14509e', c2: '#0a1d44', secret: true };
  window.ROSTER = BASE.concat([ROBERT]);          // game.js reads this

  // (once game.js is loaded its in-memory copy is the truth, so this also works where storage is blocked)
  const readMeta = () => { if (window.Game && window.Game.meta) return window.Game.meta; try { return JSON.parse(localStorage.getItem('bullmarket.meta') || 'null') || {}; } catch (e) { return {}; } };
  const robertState = () => { const m = readMeta(); return (m.dead && m.dead.robert) ? 'dead' : (m.unlocked && m.unlocked.robert) ? 'open' : 'locked'; };
  // the cards on screen right now (Robert: a locked "???" card, a playable card, or a memorial)
  const lineup = () => { const s = robertState(); return BASE.concat([Object.assign({}, ROBERT, { locked: s === 'locked', dead: s === 'dead' })]); };
  // each trader's saved run, shown on their card
  const progress = (id) => (window.Game && Game.getSave ? Game.getSave(id) : null);
  const fatOf = (w) => (window.Game ? Game.fatLevel(w) : 0);
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const cardsEl = $('cards');
  const startBtn = $('start');
  const soundBtn = $('sound');

  let selectedId = null;
  let cards = [];
  const blinkTimers = [];

  // ---------------------------------------------------------------
  // Cards
  // ---------------------------------------------------------------
  function buildCards() {
    blinkTimers.forEach(clearTimeout); blinkTimers.length = 0;
    cardsEl.innerHTML = '';
    const list = lineup();
    cardsEl.classList.toggle('five', list.length === 5);
    if (selectedId && !list.some((c) => c.id === selectedId && !c.locked && !c.dead)) { selectedId = null; cardsEl.classList.remove('has-selection'); startBtn.disabled = true; startBtn.classList.remove('ready'); startBtn.textContent = 'SELECT A TRADER'; }
    cards = list.map((c, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      const sv = c.locked || c.dead ? null : progress(c.id);
      const fat = sv ? fatOf(sv.weight) : 0;
      el.className = 'card' + (c.locked ? ' locked' : '') + (c.dead ? ' dead' : '');
      el.dataset.id = c.id;
      el.setAttribute('aria-pressed', 'false');
      el.setAttribute('aria-label', c.locked ? 'Locked trader. Find him at Carl Becker House.'
        : c.dead ? 'Robert Shure is dead. He drank a beer. Reset progress to bring him back.'
        : `${c.name} from ${c.country}` + (sv ? `. ${money(sv.money)}, ${Math.round(sv.weight)} pounds.` : '. New game.'));
      el.style.setProperty('--accent', c.accent);
      el.style.setProperty('--c1', c.c1);
      el.style.setProperty('--c2', c.c2);
      el.innerHTML = `
        <span class="badge">1P</span>
        <span class="key">${c.locked || c.dead ? (c.dead ? '&#10013;' : '?') : i + 1}</span>
        <span class="stage">
          <canvas class="sprite" style="--delay:${i * -0.28}s"></canvas>
          <span class="shadow"></span>
        </span>
        <span class="plate">
          <canvas class="flag"></canvas>
          <span class="who"><span class="name">${c.locked ? '???' : c.name}</span><span class="country">${c.locked ? 'LOCKED' : c.dead ? 'R.I.P.' : c.country}</span></span>
          ${c.locked ? '' : c.dead ? '<span class="stats dead-note">DRANK A BEER.<br>GONE FOR GOOD.</span>'
            : `<span class="stats${sv ? '' : ' fresh'}">${sv
              ? `<span class="st-money">${money(sv.money)}</span><span class="st-lbs">${Math.round(sv.weight)} LBS</span>`
              : '<span class="st-new">NEW GAME</span>'}</span>`}
        </span>`;
      cardsEl.appendChild(el);

      const sprite = el.querySelector('.sprite');
      const look = (blink) => {
        Sprites.drawCharacter(sprite, c.id, blink, c.dead ? 'angel' : undefined, fat);
        sprite.style.aspectRatio = sprite.width + ' / ' + sprite.height;     // fat figures are wider
      };
      look(false);
      if (c.dead) {
        el.querySelector('.flag').remove();
        el.setAttribute('aria-disabled', 'true');
      } else if (c.locked) {
        el.querySelector('.flag').remove();
        const q = document.createElement('span'); q.className = 'lock-q'; q.textContent = '?'; el.querySelector('.stage').appendChild(q);
        el.querySelector('.plate').insertAdjacentHTML('beforeend', '<span class="lock-hint">KNOCK ON THE RIGHT DOOR AT CARL BECKER HOUSE</span>');
      } else {
        Sprites.drawFlag(el.querySelector('.flag'), c.id);
      }

      el.addEventListener('click', () => {
        if (c.locked || c.dead) { Music.sfx(c.dead ? 'angel' : 'miss'); return; }
        if (selectedId === c.id) startGame(); // second click confirms
        else select(c.id);
      });

      // idle blink
      if (!reduceMotion && !c.locked && !c.dead) {
        const loop = () => blinkTimers.push(setTimeout(() => {
          if (!el.isConnected) return;
          look(true);
          blinkTimers.push(setTimeout(() => { look(false); loop(); }, 140));
        }, 2200 + Math.random() * 3200));
        loop();
      }
      return { c, el };
    });
    if (selectedId) select(selectedId, false, true);
    // the reset button is always there; it just says what it would erase
    const meta = readMeta(), saves = (window.Game && Game.saves) || {};
    const any = Object.keys(saves).length || (meta.unlocked && meta.unlocked.robert) || (meta.dead && meta.dead.robert);
    const rb = $('resetProgress');
    rb.hidden = false; rb.classList.toggle('idle', !any);
    if (!resetArmed) rb.textContent = any ? 'RESET ALL PROGRESS' : 'NOTHING TO RESET YET';
  }
  let resetArmed = null;                 // (two-tap reset, see below)
  buildCards();
  window.addEventListener('bullmarket:roster', buildCards);
  window.addEventListener('bullmarket:show-select', buildCards);   // fresh money / weight after a run
  window.addEventListener('load', buildCards);                     // game.js (saves) is loaded by now

  // mascot bulls beside the title
  Sprites.drawBull($('bullL'));
  Sprites.drawBull($('bullR'));

  function select(id, focus, quiet) {
    if (id !== selectedId && !quiet) Music.sfx('select');
    selectedId = id;
    const chosen = lineup().find((c) => c.id === id);
    cards.forEach(({ c, el }) => {
      const on = c.id === id;
      el.classList.toggle('selected', on);
      el.setAttribute('aria-pressed', String(on));
      if (on && focus) el.focus();
    });
    cardsEl.classList.add('has-selection');
    startBtn.disabled = false;
    startBtn.classList.add('ready');
    startBtn.textContent = `PLAY AS ${chosen.name} ▶`;
  }

  const playable = () => lineup().filter((c) => !c.locked && !c.dead);
  function move(delta) {
    const list = playable();
    const i = list.findIndex((c) => c.id === selectedId);
    const next = i === -1 ? (delta > 0 ? 0 : list.length - 1) : (i + delta + list.length) % list.length;
    select(list[next].id, true);
  }

  // ---------------------------------------------------------------
  // Starting the game: hands over to game.js (the map)
  // ---------------------------------------------------------------
  function startGame() {
    if (!selectedId) return;
    const chosen = lineup().find((c) => c.id === selectedId);
    Music.sfx('confirm');
    try { localStorage.setItem('bullmarket.character', chosen.id); } catch (e) { /* private mode */ }
    // game.js listens for this, sets up your stats and opens the map
    window.dispatchEvent(new CustomEvent('bullmarket:character-selected', { detail: chosen }));
  }

  // coming back from the map or a room
  window.addEventListener('bullmarket:show-select', () => {
    const hit = cards.find(({ c }) => c.id === selectedId);
    if (hit) hit.el.focus({ preventScroll: true });
  });

  startBtn.addEventListener('click', startGame);

  // two-tap confirm so nobody wipes their game by accident
  $('resetProgress').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (b.classList.contains('idle')) { Music.sfx('miss'); return; }
    if (!resetArmed) {
      b.textContent = 'TAP AGAIN: ERASE ALL MONEY, WEIGHT + ROBERT'; b.classList.add('armed'); Music.sfx('select');
      resetArmed = setTimeout(() => { resetArmed = null; b.classList.remove('armed'); buildCards(); }, 4000);
    } else {
      clearTimeout(resetArmed); resetArmed = null; b.classList.remove('armed');
      selectedId = null; Game.resetAll(); Music.sfx('drop');      // (fires the roster event, which rebuilds the cards)
    }
  });

  document.addEventListener('keydown', (e) => {
    if ($('screenSelect').hidden) return; // only active on the select screen
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const list = playable();
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    else if (e.key >= '1' && e.key <= String(list.length)) select(list[+e.key - 1].id, true);
    else if (e.key === 'Enter' && document.activeElement === document.body) startGame();
  });

  // ---------------------------------------------------------------
  // Music: browsers only allow sound after a tap/click/keypress, so the
  // first gesture anywhere on the page starts it. The button mutes it.
  // ---------------------------------------------------------------
  // States: playing · muted · waiting (audio not allowed yet — needs a tap)
  function paintSoundButton() {
    const muted = Music.isMuted();
    const playing = Music.isPlaying();
    const waiting = !muted && !playing;
    soundBtn.classList.toggle('off', muted);
    soundBtn.classList.toggle('wait', waiting);
    soundBtn.setAttribute('aria-pressed', String(!muted));
    soundBtn.setAttribute('aria-label', muted ? 'Music muted. Tap to turn on.'
      : waiting ? 'Tap to start the music.' : 'Music on. Tap to mute.');
    soundBtn.querySelector('.sound-text').textContent = muted ? 'MUTED' : waiting ? 'TAP FOR MUSIC' : 'MUSIC';
  }
  paintSoundButton();
  document.addEventListener('musicstate', paintSoundButton);

  soundBtn.addEventListener('click', () => {
    // If audio isn't actually playing yet, this tap is a retry, not a mute.
    if (!Music.isMuted() && !Music.isPlaying()) Music.start();
    else Music.toggle();
    paintSoundButton();
    setTimeout(paintSoundButton, 400);
  });

  // Any tap/click/key on the page tries to start (or wake) the music.
  // `true` = capture: runs before card/button handlers so their blips are audible.
  // The mute button is excluded so tapping it first doesn't instantly mute.
  const gesture = (e) => {
    if (e.target.closest && e.target.closest('#sound')) return;
    Music.start();
    setTimeout(paintSoundButton, 400);
  };
  ['click', 'keydown', 'touchend'].forEach((t) => document.addEventListener(t, gesture, true));

  // ---------------------------------------------------------------
  // Ticker tape
  // ---------------------------------------------------------------
  (function ticker() {
    const syms = ['BULL', 'FRNK', 'ROSH', 'MATT', 'LUDW', 'HODL', 'MOON', 'DIP', 'YOLO', 'APE', 'TO-THE-MOON', 'BUYDIP', 'DIAMOND'];
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const html = syms.map((s) => {
      const price = (20 + rand() * 480).toFixed(2);
      const pct = (rand() * 6 - 1.4).toFixed(2);
      const up = pct >= 0;
      return `<span>${s} ${price} <b class="${up ? 'up' : 'dn'}">${up ? '▲' : '▼'}${Math.abs(pct)}%</b></span>`;
    }).join('');
    $('ticker').innerHTML = html + html; // doubled for a seamless loop
  })();

  // ---------------------------------------------------------------
  // Backdrop: low-res night sky, scrolling candlestick chart, skyline
  // ---------------------------------------------------------------
  (function backdrop() {
    const cv = $('bg');
    const g = cv.getContext('2d');
    const LH = 135;            // logical height in art pixels
    const SP = 6;              // candle spacing
    let LW = 240;
    let skyline = [];
    let stars = [];

    const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const BANDS = ['#0a0f24', '#0d1430', '#111a3d', '#16214a', '#1b2a59', '#223466', '#2a3d74'];

    // price curve: long bull run, short sharp dip, repeat
    const price = (i) => {
      const t = ((i % 120) + 120) % 120;
      const trend = t < 100 ? 0.2 + 0.62 * (t / 100) : 0.82 - 0.5 * ((t - 100) / 20);
      return trend + 0.05 * Math.sin(i * 0.9) + 0.04 * (rnd(i) - 0.5) * 2;
    };
    const yOf = (v) => 104 - v * 84;

    function layout() {
      LW = Math.ceil(LH * window.innerWidth / window.innerHeight);
      cv.width = LW; cv.height = LH;
      skyline = [];
      for (let x = -4, i = 0; x < LW + 20; i++) {
        const w = 9 + Math.floor(rnd(i + 40) * 12);
        const h = 12 + Math.floor(rnd(i + 80) * 34);
        skyline.push({ x, w, h, i });
        x += w + Math.floor(rnd(i + 5) * 3);
      }
      stars = Array.from({ length: 60 }, (_, i) => ({
        x: Math.floor(rnd(i) * LW), y: Math.floor(rnd(i + 200) * 70), p: rnd(i + 9) * 6.28,
      }));
    }

    function draw(time) {
      const t = time / 1000;
      // sky bands with a dithered seam
      const bh = Math.ceil(LH / BANDS.length);
      BANDS.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * bh, LW, bh); });
      for (let i = 1; i < BANDS.length; i++) {
        g.fillStyle = BANDS[i];
        for (let x = 0; x < LW; x += 2) g.fillRect(x, i * bh - 1, 1, 1);
        for (let x = 1; x < LW; x += 2) g.fillRect(x, i * bh - 2, 1, 1);
      }
      // stars
      stars.forEach((s) => {
        g.fillStyle = Math.sin(t * 1.5 + s.p) > 0.2 ? '#cfd8ff' : '#5a6aa8';
        g.fillRect(s.x, s.y, 1, 1);
      });
      // chart grid
      g.fillStyle = 'rgba(160,180,255,0.07)';
      for (let y = 24; y < 104; y += 16) g.fillRect(0, y, LW, 1);

      // candles
      const scroll = reduceMotion ? 0 : t * 7;
      const first = Math.floor(scroll / SP);
      const offs = Math.floor(scroll % SP);
      g.globalAlpha = 0.55;
      for (let k = 0; k * SP - offs < LW + SP; k++) {
        const i = first + k;
        const o = price(i), c = price(i + 1);
        const hi = Math.max(o, c) + 0.015 + 0.03 * rnd(i + 3);
        const lo = Math.min(o, c) - 0.015 - 0.03 * rnd(i + 4);
        const x = k * SP - offs;
        const col = c >= o ? '#34d27b' : '#f0506e';
        g.fillStyle = col;
        g.fillRect(x + 1, Math.round(yOf(hi)), 1, Math.max(1, Math.round(yOf(lo) - yOf(hi))));
        const top = Math.round(yOf(Math.max(o, c)));
        g.fillRect(x, top, 3, Math.max(1, Math.round(Math.abs(yOf(o) - yOf(c)))));
      }
      g.globalAlpha = 1;

      // skyline silhouette
      skyline.forEach((b) => {
        const top = LH - b.h;
        g.fillStyle = '#090c1f';
        g.fillRect(b.x, top, b.w, b.h);
        g.fillStyle = '#0d1230';
        g.fillRect(b.x, top, 1, b.h);
        for (let wy = top + 3; wy < LH - 3; wy += 4) {
          for (let wx = b.x + 2; wx < b.x + b.w - 2; wx += 3) {
            if (rnd(b.i * 31 + wx * 7 + wy * 13) > 0.72) {
              g.fillStyle = rnd(wx + wy) > 0.5 ? 'rgba(255,214,102,0.55)' : 'rgba(150,190,255,0.4)';
              g.fillRect(wx, wy, 1, 2);
            }
          }
        }
      });
    }

    layout();
    draw(0);
    window.addEventListener('resize', () => { layout(); draw(performance.now()); });
    if (!reduceMotion) {
      // the night-sky backdrop only shows on the title and the Stock Exchange
      const frame = (t) => {
        const s = document.body.dataset.screen;
        if (!s || s === 'select' || s === 'exchange') draw(t);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  })();
})();
