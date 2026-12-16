/* Bull Market — game core: stats (money + drunk), screen router, the NY State map.
 *
 *   Game.state            { char, money, drunk, loc }
 *   Game.go('map')        'select' | 'map' | 'exchange' | 'llenroc' | 'teahouse'
 *   Game.register(name, { enter(), leave() })
 *   Game.addMoney(n) · Game.addDrunk(n)
 *   Game.makeDialog(el)   RPG text box:  await dialog.say('JOHN', 'HELLO', { wait })
 *   Game.fitScene(el)     keeps a scene's --u (one art pixel in CSS px) up to date
 */
(function () {
  'use strict';

  const START_MONEY = 10000;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const State = { char: null, money: START_MONEY, drunk: 0, loc: 'exchange' };

  // ---------------------------------------------------------------
  // Saving: your money and drunkenness are remembered per trader
  // ---------------------------------------------------------------
  function save() {
    try { localStorage.setItem('bullmarket.save', JSON.stringify({ id: State.char && State.char.id, money: State.money, drunk: State.drunk })); } catch (e) { /* ignore */ }
  }
  function loadSave() {
    try { return JSON.parse(localStorage.getItem('bullmarket.save') || 'null'); } catch (e) { return null; }
  }

  // ---------------------------------------------------------------
  // Stats bar
  // ---------------------------------------------------------------
  const SEGS = 20;
  const meter = $('meter');
  const segs = [];
  for (let i = 0; i < SEGS; i++) {
    const s = document.createElement('i');
    s.style.setProperty('--c', i < 8 ? '#3ddc84' : i < 13 ? '#ffd23f' : i < 17 ? '#ff9a2e' : '#ff5468');
    meter.appendChild(s); segs.push(s);
  }
  Art.drawCoin($('coinIcon'));
  Art.drawMug($('mugIcon'));

  const drunkWord = (d) => d >= 100 ? 'BLACKOUT' : d >= 75 ? 'WASTED' : d >= 50 ? 'DRUNK' : d >= 30 ? 'BUZZED' : d >= 10 ? 'TIPSY' : 'SOBER';
  const drunkLevel = (d) => d >= 75 ? 3 : d >= 50 ? 2 : d >= 25 ? 1 : 0;

  let shownMoney = State.money, moneyTween = null;
  function paintMoney(v) { $('statMoney').textContent = fmt(v); }
  function paintDrunk() {
    const d = State.drunk, on = Math.round(d / 100 * SEGS);
    segs.forEach((s, i) => s.classList.toggle('on', i < on));
    $('statDrunk').textContent = Math.round(d) + '%';
    $('drunkWord').textContent = drunkWord(d);
    meter.setAttribute('aria-valuenow', String(Math.round(d)));
    document.body.dataset.drunk = String(drunkLevel(d));
    window.dispatchEvent(new CustomEvent('bullmarket:stats'));
  }
  function popFloat(el, text, cls) {
    el.className = 'pop-float ' + cls; el.textContent = text;
    void el.offsetWidth;                                   // restart the animation
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function bump(sel) {
    const el = document.querySelector(sel);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  function addMoney(n) {
    const from = shownMoney;
    State.money = Math.max(0, State.money + n);
    save();
    popFloat($('moneyFloat'), (n >= 0 ? '+' : '-') + fmt(Math.abs(n)), 'up');
    bump('.stat-money');
    if (moneyTween) cancelAnimationFrame(moneyTween);
    const to = State.money, t0 = performance.now(), dur = reduceMotion ? 1 : 1100;
    if (n > 0) Music.sfx('cash');
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      shownMoney = from + (to - from) * p;
      paintMoney(shownMoney);
      if (p < 1) moneyTween = requestAnimationFrame(step); else { shownMoney = to; moneyTween = null; }
    })(t0);
    return State.money;
  }

  function addDrunk(n) {
    const before = State.drunk;
    State.drunk = Math.max(0, Math.min(100, State.drunk + n));
    const gained = State.drunk - before;
    save();
    if (gained) { popFloat($('drunkFloat'), (gained > 0 ? '+' : '') + Math.round(gained) + '%', 'drunk'); bump('.stat-drunk'); }
    paintDrunk();
    return State.drunk;
  }

  function setCharacter(c) {
    const saved = loadSave();
    if (saved && saved.id === c.id) { State.money = saved.money; State.drunk = saved.drunk; }   // welcome back
    else { State.money = START_MONEY; State.drunk = 0; }
    State.char = c; State.loc = 'exchange';
    shownMoney = State.money;
    paintMoney(State.money); paintDrunk(); save();
    Sprites.drawMini($('tbFace'), c.id);
    $('tbName').textContent = c.name;
    document.documentElement.style.setProperty('--accent', c.accent);
  }

  // ---------------------------------------------------------------
  // Screen router
  // ---------------------------------------------------------------
  const SCREENS = {
    select:   { el: $('screenSelect'), music: 'title',    hud: false },
    map:      { el: $('screenMap'),    music: 'map',      hud: true },
    exchange: { el: $('screenMarket'), music: 'exchange', hud: true },
    llenroc:  { el: $('screenLlenroc'), music: 'llenroc', hud: true },
    teahouse: { el: $('screenTea'),    music: 'teahouse', hud: true },
  };
  let current = 'select';

  function go(name) {
    const to = SCREENS[name];
    if (!to) return;
    const from = SCREENS[current];
    if (from && from.leave) from.leave();
    Object.values(SCREENS).forEach((s) => { s.el.hidden = true; });
    document.documentElement.classList.remove('locked');
    ['result', 'pong'].forEach((id) => { $(id).hidden = true; });
    $('tray').hidden = true;
    current = name;
    to.el.hidden = false;
    document.body.dataset.screen = name;
    document.body.classList.toggle('has-hud', to.hud);
    $('topbar').hidden = !to.hud;
    Music.play(to.music);
    window.scrollTo(0, 0);
    if (to.enter) to.enter();
    if (name === 'select') window.dispatchEvent(new CustomEvent('bullmarket:show-select'));
  }
  function register(name, hooks) { Object.assign(SCREENS[name], hooks); }

  // ---------------------------------------------------------------
  // RPG dialog box with a typewriter effect
  // ---------------------------------------------------------------
  function makeDialog(root) {
    const nameEl = root.querySelector('.dialog-name'), textEl = root.querySelector('.dialog-text');
    let timer = null, full = '', i = 0, done = null, waiting = false;
    const finish = () => {
      clearInterval(timer); timer = null; textEl.textContent = full; root.classList.add('ready');
      if (!waiting && done) { const d = done; done = null; d(); }
    };
    const advance = () => {
      if (timer) { finish(); return; }
      if (waiting && done) { const d = done; done = null; waiting = false; root.classList.remove('ready'); d(); }
    };
    root.addEventListener('click', advance);
    document.addEventListener('keydown', (e) => {
      if (root.offsetParent === null) return;
      if ((e.key === 'Enter' || e.key === ' ') && (timer || (waiting && done)) && document.activeElement === document.body) { e.preventDefault(); advance(); }
    });
    return {
      say(name, text, opts) {
        const o = opts || {};
        return new Promise((resolve) => {
          clearInterval(timer);
          root.classList.remove('ready');
          nameEl.textContent = name || '';
          full = text; i = 0; textEl.textContent = '';
          waiting = o.wait !== false; root.classList.toggle('wait', waiting);
          done = resolve;
          if (reduceMotion) { finish(); return; }
          timer = setInterval(() => {
            i++; textEl.textContent = full.slice(0, i);
            if (i % 2 === 0 && full[i - 1] !== ' ') Music.sfx('talk', (full.charCodeAt(i - 1) % 5) / 5);
            if (i >= full.length) finish();
          }, o.speed || 26);
        });
      },
      cancel() { clearInterval(timer); timer = null; done = null; },
    };
  }

  // keep a scene's art-pixel size in step with its on-screen width
  function fitScene(el, artW) {
    const set = () => el.style.setProperty('--u', (el.clientWidth / (artW || 192)) + 'px');
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(el);
    else window.addEventListener('resize', set);
  }

  // ---------------------------------------------------------------
  // The map of New York State
  // ---------------------------------------------------------------
  const PLACES = [
    { id: 'exchange', screen: 'exchange', pin: 'nyse',     w: 16, h: 16, name: 'NYSE',          full: 'NEW YORK STOCK EXCHANGE', where: 'NEW YORK CITY',        what: 'PICK 5 STOCKS. HIT A BULL MARKET. GET RICH.' },
    { id: 'llenroc',  screen: 'llenroc',  pin: 'llenroc',  w: 16, h: 14, name: 'LLENROC',       full: 'LLENROC',                 where: 'CORNELL · ITHACA',     what: 'FRAT HOUSE. DRINK BEER. PLAY BEER PONG.' },
    { id: 'teahouse', screen: 'teahouse', pin: 'teahouse', w: 16, h: 12, name: 'OLD TEAHOUSE',  full: 'THE OLD TEAHOUSE',        where: 'CORNELL · ITHACA',     what: 'BUBBLE TEA WITH JOHN.' },
  ];
  const mapWrap = $('mapWrap'), walker = $('walker');
  const mapArt = Art.drawMap($('mapCanvas'));
  let mapTimer = null, traveling = false, sel = 0;
  const pinEls = [], placeEls = [];

  PLACES.forEach((p, i) => {
    const pos = Art.PINS[p.pin];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pin'; b.dataset.id = p.id;
    b.style.cssText = `--x:${pos.x};--y:${pos.y};--w:${p.w};--h:${p.h}`;
    b.setAttribute('aria-label', `${p.full}, ${p.where}`);
    b.innerHTML = '<canvas aria-hidden="true"></canvas><span class="pin-label"></span>';
    b.querySelector('.pin-label').textContent = p.name;
    Art.drawPin(b.querySelector('canvas'), p.pin);
    b.addEventListener('click', () => travel(p.id));
    mapWrap.appendChild(b); pinEls.push(b);

    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="place" data-id="${p.id}"><canvas aria-hidden="true"></canvas>
      <span class="place-t"><span class="place-n"></span><span class="place-w"></span><span class="place-d"></span></span></button>`;
    li.querySelector('.place-n').textContent = p.full;
    li.querySelector('.place-w').textContent = p.where;
    li.querySelector('.place-d').textContent = p.what;
    Art.drawBuilding(li.querySelector('canvas'), p.pin);
    li.querySelector('button').addEventListener('click', () => travel(p.id));
    $('places').appendChild(li); placeEls.push(li.querySelector('button'));
  });
  fitScene(mapWrap, 192);
  const mapPlace = (id) => { const p = Art.PINS[PLACES.find((q) => q.id === id).pin]; return { x: p.x + 13, y: p.y - 3 }; };
  const putWalker = (x, y) => { walker.style.left = (x / 192 * 100) + '%'; walker.style.top = (y / 152 * 100) + '%'; };

  function paintMap() {
    pinEls.forEach((b, i) => b.classList.toggle('sel', i === sel));
    placeEls.forEach((b) => b.classList.toggle('here', b.dataset.id === State.loc));
  }

  function travel(id) {
    if (traveling) return;
    const idx = PLACES.findIndex((p) => p.id === id);
    sel = idx; paintMap();
    const place = PLACES[idx];
    if (id === State.loc) { Music.sfx('door'); go(place.screen); return; }
    traveling = true;
    const a = mapPlace(State.loc), b = mapPlace(id);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const dur = reduceMotion ? 1 : Math.min(2000, 500 + dist * 14);
    walker.classList.add('walking');
    const t0 = performance.now();
    let lastStep = 0;
    (function frame(now) {
      const p = Math.min(1, (now - t0) / dur), e = p * p * (3 - 2 * p);
      putWalker(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e);
      if (now - lastStep > 150) { lastStep = now; Music.sfx('step'); }
      if (p < 1) requestAnimationFrame(frame);
      else {
        walker.classList.remove('walking');
        State.loc = id; traveling = false; paintMap();
        Music.sfx('arrive');
        setTimeout(() => go(place.screen), reduceMotion ? 0 : 350);
      }
    })(t0);
  }

  function enterMap() {
    $('mapWho').textContent = State.char ? State.char.name : '';
    Sprites.drawMini($('walkerSprite'), State.char.id);
    const here = mapPlace(State.loc);
    putWalker(here.x, here.y);
    sel = Math.max(0, PLACES.findIndex((p) => p.id === State.loc));
    paintMap();
    traveling = false;
    walker.classList.remove('walking');
    const t0 = performance.now();
    mapArt.frame(0);
    if (!reduceMotion) { clearInterval(mapTimer); mapTimer = setInterval(() => mapArt.frame((performance.now() - t0) / 1000), 400); }
    pinEls[sel].focus({ preventScroll: true });
  }
  register('map', { enter: enterMap, leave() { clearInterval(mapTimer); mapTimer = null; } });

  document.addEventListener('keydown', (e) => {
    if (current !== 'map' || traveling || e.metaKey || e.ctrlKey || e.altKey) return;
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    sel = (sel + dir + PLACES.length) % PLACES.length;
    paintMap(); pinEls[sel].focus({ preventScroll: true }); Music.sfx('select');
  });
  $('mapBack').addEventListener('click', () => { Music.sfx('drop'); go('select'); });

  // "BACK TO MAP" buttons in the rooms
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) { Music.sfx('drop'); go(b.dataset.go); }
  });

  // choosing a trader on the title screen starts / resumes the game
  window.addEventListener('bullmarket:character-selected', (e) => { setCharacter(e.detail); go('map'); });

  window.Game = { state: State, go, register, addMoney, addDrunk, makeDialog, fitScene, fmt, wait, drunkWord, reduceMotion, current: () => current };
})();
