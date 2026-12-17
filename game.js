/* Bull Market v1.1 — game core: stats, screen router, roster/unlocks, the two maps.
 *
 *  STATS      Game.state { char, money, drunk, weight, loc }
 *             Game.addMoney(n) · Game.spend(n)->bool · Game.addDrunk(n) · Game.addWeight(lbs) · Game.fatLevel()
 *  PLAYER     Game.paintPlayer(canvas, {mood, blink})   draws YOUR trader (size + drunk face handled, auto-repaints)
 *             Game.paintChar(canvas, id, blink, mood, fat)   draws anybody else
 *             Game.isRobert() · Game.squeal(host, playerCanvas) · Game.robertDies(host, playerCanvas)
 *  ROSTER     Game.crew() ids you can party with · Game.others() = crew minus you · Game.unlockRobert() · Game.meta
 *  BLACKOUT   Game.checkBlackout() -> true if you hit 100% and the bathroom scene took over
 *  SCREENS    Game.go(name) · Game.defineScreen(name, {el,music,hud,bg,enter,leave}) · Game.register(name, hooks)
 *  LOCATIONS  Game.location({id,title,sub,music,back,bg,scene}) builds a standard room screen (see below)
 *  OVERLAYS   Game.overlay(id)  -> {el, panel, open(), close()}   full-screen mini-game layer
 *  UI         Game.makeDialog(el) · Game.fitScene(el, artW) · Game.banner(text, kind) · Game.fmt · Game.fmt2 · Game.wait
 */
(function () {
  'use strict';

  const START_MONEY = 10000, START_WEIGHT = 165, MIN_W = 100, MAX_W = 500;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const fmt2 = (n) => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const State = { char: null, money: START_MONEY, drunk: 0, weight: START_WEIGHT, loc: 'exchange' };
  const ROSTER = window.ROSTER || [];                       // set by main.js
  const NPC_NAMES = { chad: 'CHAD', john: 'JOHN', kramer: 'KRAMER', bryen: 'BRYEN', devon: 'JEROME', rusty: 'RUSTY', mrkim: 'MR. KIM', res1: 'JESS', res2: 'DAN', res3: 'PRIYA' };
  const nameOf = (id) => { const r = ROSTER.find((c) => c.id === id); return r ? r.name : (NPC_NAMES[id] || id.toUpperCase()); };

  // ---------------------------------------------------------------
  // Saving. `save` = this trader's run; `meta` = things that outlive a run
  // ---------------------------------------------------------------
  const META_KEY = 'bullmarket.meta', SAVE_KEY = 'bullmarket.save';
  const Meta = { unlocked: { robert: false }, dead: { robert: false }, best: {} };
  try { const m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); if (m) { Object.assign(Meta.unlocked, m.unlocked); Object.assign(Meta.dead, m.dead); Object.assign(Meta.best, m.best); } } catch (e) { /* ignore */ }
  const saveMeta = () => { try { localStorage.setItem(META_KEY, JSON.stringify(Meta)); } catch (e) { /* ignore */ } };
  // One save slot per trader: { frankie: {money, drunk, weight}, ... }. Kept in memory too,
  // so it still works where storage is blocked. (v1.0 / early v1.1 saved just one trader: migrated.)
  const Saves = {};
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (s && s.id && typeof s.money === 'number') Saves[s.id] = { money: s.money, drunk: s.drunk || 0, weight: s.weight || START_WEIGHT };
    else if (s && typeof s === 'object') Object.keys(s).forEach((k) => { if (s[k] && typeof s[k].money === 'number') Saves[k] = s[k]; });
  } catch (e) { /* ignore */ }
  const persistSaves = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(Saves)); } catch (e) { /* ignore */ } };
  function save() {
    if (!State.char) return;
    Saves[State.char.id] = { money: Math.round(State.money * 100) / 100, drunk: State.drunk, weight: State.weight };
    persistSaves();
  }
  const loadSave = (id) => Saves[id] || null;
  const roster = () => window.dispatchEvent(new CustomEvent('bullmarket:roster'));
  const isRobert = () => !!State.char && State.char.id === 'robert';

  function unlockRobert() {
    if (Meta.unlocked.robert) return false;
    Meta.unlocked.robert = true; saveMeta(); roster(); return true;
  }
  function crew() {
    const ids = ['frankie', 'rosh', 'matt', 'ludwig'];
    if (Meta.unlocked.robert && !Meta.dead.robert) ids.push('robert');
    return ids;
  }
  const others = () => crew().filter((id) => !State.char || id !== State.char.id);
  function resetAll() {
    try { localStorage.removeItem(META_KEY); localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    Object.keys(Saves).forEach((k) => { delete Saves[k]; });
    Meta.unlocked.robert = false; Meta.dead.robert = false; Meta.best = {};
    roster();
  }

  // ---------------------------------------------------------------
  // Your size: weight -> how round your trader looks (0 normal .. 5 ridiculous)
  // ---------------------------------------------------------------
  const FAT_AT = [0, 185, 210, 245, 300, 380];
  const fatLevel = (w) => { w = w == null ? State.weight : w; let l = 0; FAT_AT.forEach((t, i) => { if (w >= t) l = i; }); return l; };

  // every canvas drawn with paintPlayer is remembered and redrawn when your stats change
  const playerCanvases = new Set();
  function paintPlayer(canvas, o) {
    if (!State.char) return;
    o = o || {};
    canvas._po = o; playerCanvases.add(canvas);
    const auto = State.drunk >= 30 && !isRobert() ? 'drunk' : undefined;
    Sprites.drawCharacter(canvas, State.char.id, !!o.blink, o.mood || auto, fatLevel());
  }
  function paintChar(canvas, id, blink, mood, fat) { Sprites.drawCharacter(canvas, id, !!blink, mood, fat || 0); }
  function repaintPlayers() {
    playerCanvases.forEach((c) => { if (c.isConnected && c.offsetParent !== null) paintPlayer(c, c._po); });
  }

  // ---------------------------------------------------------------
  // Stats bar
  // ---------------------------------------------------------------
  const SEGS = 20;
  const meter = $('meter'), wMeter = $('wMeter');
  const segs = [], wsegs = [];
  const segColor = (i) => (i < 8 ? '#3ddc84' : i < 13 ? '#ffd23f' : i < 17 ? '#ff9a2e' : '#ff5468');
  for (let i = 0; i < SEGS; i++) {
    const s = document.createElement('i'); s.style.setProperty('--c', segColor(i)); meter.appendChild(s); segs.push(s);
    const w = document.createElement('i'); w.style.setProperty('--c', i < 6 ? '#7fd0ff' : i < 12 ? '#b58cff' : i < 16 ? '#ff8ad8' : '#ff5468'); wMeter.appendChild(w); wsegs.push(w);
  }
  Art.drawCoin($('coinIcon'));
  Art.drawMug($('mugIcon'));
  (function scaleIcon() {                                  // little bathroom scale
    const K = Sprites.kit, g = K.grid(12, 12);
    K.box(g, 1, 3, 10, 8, '#cfd4e6'); K.box(g, 1, 3, 10, 1, '#f1f3fb'); K.box(g, 1, 10, 10, 1, '#8b92ad');
    K.box(g, 3, 4, 6, 4, '#1a1e3a'); K.box(g, 4, 5, 3, 1, '#7fe0b0'); K.box(g, 6, 6, 1, 2, '#ff5468');
    K.box(g, 2, 9, 2, 1, '#8b92ad'); K.box(g, 8, 9, 2, 1, '#8b92ad');
    K.paint($('scaleIcon'), K.outlined(g, K.OUTLINE));
  })();

  const drunkWord = (d) => d >= 100 ? 'BLACKOUT' : d >= 75 ? 'WASTED' : d >= 50 ? 'DRUNK' : d >= 30 ? 'BUZZED' : d >= 10 ? 'TIPSY' : 'SOBER';
  const drunkLevel = (d) => d >= 75 ? 3 : d >= 50 ? 2 : d >= 25 ? 1 : 0;
  const weightWord = (w) => ['FIT', 'COZY', 'ROUND', 'HEFTY', 'MASSIVE', 'COLOSSAL'][fatLevel(w)];

  let shownMoney = State.money, moneyTween = null;
  function paintMoney(v) { $('statMoney').textContent = fmt(v); }
  function paintDrunk() {
    const d = State.drunk, on = Math.round(d / 100 * SEGS);
    segs.forEach((s, i) => s.classList.toggle('on', i < on));
    $('statDrunk').textContent = Math.round(d) + '%';
    $('drunkWord').textContent = drunkWord(d);
    meter.setAttribute('aria-valuenow', String(Math.round(d)));
    document.body.dataset.drunk = String(drunkLevel(d));
  }
  function paintWeight() {
    const w = State.weight, on = Math.max(0, Math.min(SEGS, Math.round((w - MIN_W) / (MAX_W - MIN_W) * SEGS)));
    wsegs.forEach((s, i) => s.classList.toggle('on', i < on));
    $('statWeight').textContent = Math.round(w) + ' LBS';
    $('weightWord').textContent = weightWord(w);
    wMeter.setAttribute('aria-valuenow', String(Math.round(w)));
    document.body.dataset.fat = String(fatLevel(w));
    if (State.char) Sprites.drawMini($('tbFace'), State.char.id, fatLevel(w));
  }
  const paintAll = () => { paintMoney(shownMoney); paintDrunk(); paintWeight(); };
  function emitStats() { window.dispatchEvent(new CustomEvent('bullmarket:stats')); repaintPlayers(); }

  function popFloat(el, text, cls) {
    el.className = 'pop-float ' + cls; el.textContent = text;
    void el.offsetWidth;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function bump(sel) { const el = document.querySelector(sel); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  function addMoney(n) {
    const from = shownMoney;
    State.money = Math.max(0, Math.round((State.money + n) * 100) / 100);
    save();
    popFloat($('moneyFloat'), (n >= 0 ? '+' : '-') + (Math.abs(n) % 1 ? fmt2(Math.abs(n)) : fmt(Math.abs(n))), n >= 0 ? 'up' : 'down');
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
  // pay for something: false (and a "no money" blip) if you can't afford it
  function spend(n) {
    if (State.money + 0.0001 < n) { Music.sfx('miss'); return false; }
    addMoney(-n); Music.sfx('coin'); return true;
  }

  function addDrunk(n) {
    if (isRobert()) { State.drunk = 0; paintDrunk(); return 0; }            // Robert can never be drunk
    const before = State.drunk;
    State.drunk = Math.max(0, Math.min(100, State.drunk + n));
    const gained = State.drunk - before;
    save();
    if (gained) { popFloat($('drunkFloat'), (gained > 0 ? '+' : '') + Math.round(gained) + '%', 'drunk'); bump('.stat-drunk'); }
    paintDrunk(); emitStats();
    return State.drunk;
  }

  function addWeight(lbs) {
    const before = State.weight;
    State.weight = Math.max(MIN_W, Math.min(MAX_W, Math.round((State.weight + lbs) * 10) / 10));
    const d = State.weight - before;
    save();
    if (d) {
      popFloat($('weightFloat'), (d > 0 ? '+' : '') + Math.round(d) + ' LBS', d > 0 ? 'mass' : 'lean');
      bump('.stat-weight');
      banner(d > 0 ? 'CULTIVATING MASS' : 'SHEDDING LBS', d > 0 ? 'mass' : 'lean');
      if (fatLevel(State.weight) !== fatLevel(before)) Music.sfx(d > 0 ? 'mass' : 'lean');
    }
    paintWeight(); emitStats();
    return State.weight;
  }

  let bannerTimer = null;
  function banner(text, kind) {
    const el = $('massBanner');
    el.textContent = text; el.className = 'mass-banner ' + (kind || '');
    el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { el.hidden = true; }, reduceMotion ? 1800 : 2000);
  }

  function setCharacter(c) {
    const saved = loadSave(c.id);
    if (saved) { State.money = saved.money; State.drunk = saved.drunk; State.weight = saved.weight || START_WEIGHT; }   // welcome back
    else { State.money = START_MONEY; State.drunk = 0; State.weight = START_WEIGHT; }
    if (c.id === 'robert') State.drunk = 0;
    State.char = c; State.loc = 'exchange';
    shownMoney = State.money;
    paintAll(); save();
    $('tbName').textContent = c.name;
    document.documentElement.style.setProperty('--accent', c.accent);
    emitStats();
  }

  // ---------------------------------------------------------------
  // Robert Shure: any drink hurts his tummy, beer kills him
  // ---------------------------------------------------------------
  const SQUEALS = ['EEEEEEEK!', 'SQUEEEE!', 'MY STOMACH!!', 'OWWWIE!', 'EEEE! EEEE!'];
  function bubble(host, text, cls) {
    const b = document.createElement('div');
    b.className = 'fx-bubble ' + (cls || ''); b.textContent = text;
    host.appendChild(b); setTimeout(() => b.remove(), 1700);
    return b;
  }
  async function squeal(host, canvas) {
    Music.sfx('squeal');
    if (canvas) paintPlayer(canvas, { mood: 'squeal' });
    if (host) { bubble(host, SQUEALS[Math.floor(Math.random() * SQUEALS.length)], 'squeal'); host.classList.add('shake'); }
    if (canvas) canvas.classList.add('shake');
    await wait(reduceMotion ? 300 : 1500);
    if (host) host.classList.remove('shake');
    if (canvas) { canvas.classList.remove('shake'); paintPlayer(canvas, {}); }
  }
  async function robertDies(host, canvas) {
    if (!isRobert()) return;
    Music.sfx('squeal');
    if (canvas) { paintPlayer(canvas, { mood: 'squeal' }); canvas.classList.add('shake'); }
    await wait(reduceMotion ? 200 : 900);
    if (canvas) { canvas.classList.remove('shake'); paintPlayer(canvas, { mood: 'angel' }); canvas.classList.add('ascend'); }
    Music.sfx('angel');
    const fx = $('fxOverlay');
    fx.hidden = false; fx.className = 'fx-overlay'; fx.innerHTML = '<p class="fx-big">ROBERT SHURE<br>HAS LEFT THE GAME</p><p class="fx-small">HE WAS TOLD ABOUT THE BEER.</p>';
    await wait(reduceMotion ? 1200 : 3800);
    if (canvas) canvas.classList.remove('ascend');
    fx.hidden = true; fx.innerHTML = '';
    Meta.dead.robert = true; saveMeta();
    delete Saves.robert; persistSaves();
    State.char = null; State.drunk = 0; State.weight = START_WEIGHT;
    roster();
    go('select');
  }

  // ---------------------------------------------------------------
  // Screen router
  // ---------------------------------------------------------------
  const SCREENS = {
    select:   { el: $('screenSelect'),  music: 'title',    hud: false },
    exchange: { el: $('screenMarket'),  music: 'exchange', hud: true },
    llenroc:  { el: $('screenLlenroc'), music: 'llenroc',  hud: true },
    teahouse: { el: $('screenTea'),     music: 'teahouse', hud: true },
  };
  let current = 'select';

  function defineScreen(name, def) {
    SCREENS[name] = Object.assign({ hud: true }, def);
    if (def.el && !def.el.parentNode) document.body.insertBefore(def.el, document.querySelector('.ticker'));
    def.el.hidden = true;
    return SCREENS[name];
  }

  function go(name) {
    // you hit 100%: wherever you were headed, the bathroom comes first
    if (State.drunk >= 100 && name !== 'select' && name !== 'bathroom' && !isRobert() && SCREENS.bathroom) name = 'bathroom';
    const to = SCREENS[name];
    if (!to) return;
    const from = SCREENS[current];
    if (from && from.leave) from.leave();
    Object.values(SCREENS).forEach((s) => { s.el.hidden = true; });
    document.documentElement.classList.remove('locked');
    document.querySelectorAll('[data-overlay]').forEach((o) => { o.hidden = true; });
    $('tray').hidden = true;
    current = name;
    to.el.hidden = false;
    document.body.dataset.screen = name;
    document.body.classList.toggle('has-hud', !!to.hud);
    document.body.style.background = to.bg ? `linear-gradient(${to.bg[0]}, ${to.bg[1]} 70%, ${to.bg[2] || to.bg[1]})` : '';
    $('topbar').hidden = !to.hud;
    Music.play(to.music);
    window.scrollTo(0, 0);
    if (to.enter) to.enter();
    if (name === 'select') window.dispatchEvent(new CustomEvent('bullmarket:show-select'));
  }
  function register(name, hooks) { Object.assign(SCREENS[name], hooks); }
  function checkBlackout() {
    if (State.drunk >= 100 && !isRobert() && SCREENS.bathroom && current !== 'bathroom') { go('bathroom'); return true; }
    return false;
  }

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
      // say('JOHN', 'TEXT', { wait:false, speed:26 }) -> resolves when read (or when typed, if wait:false)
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

  function fitScene(el, artW) {
    const set = () => el.style.setProperty('--u', (el.clientWidth / (artW || 192)) + 'px');
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(el);
    else window.addEventListener('resize', set);
  }

  // ---------------------------------------------------------------
  // Game.location(): a standard room (title, 192x108 scene with actors, dialog, action buttons)
  //   const loc = Game.location({ id:'becker', title:'CARL BECKER HOUSE', sub:'CORNELL · ITHACA, NY',
  //                               music:'becker', back:'ithaca', bg:['#top','#mid','#bottom'], scene:'beckerHall' });
  //   loc.onEnter(() => {...})   loc.onLeave(() => {...})
  //   loc.setScene('beckerDinner')                 swap the pixel-art room (Art.registerScene name)
  //   const me = loc.actor('me', 36, 58)           a 24x34 sprite canvas at art-pixel (x,y); loc.clearActors()
  //   loc.plate('JOHN', 99, 26)                    a floating name tag
  //   loc.actions([{ id, label, sub, icon: (canvas)=>{}, onClick, disabled }])   the button row
  //   const stale = loc.guard(); await wait(); if (stale()) return;     bail out if the player left the room
  //   loc.dialog.say(name, text, {wait})  loc.scene (the .scene div) loc.el  loc.bg / loc.fg canvases
  // ---------------------------------------------------------------
  function location(cfg) {
    const el = document.createElement('main');
    el.className = 'screen loc'; el.id = 'screen_' + cfg.id; el.hidden = true;
    el.innerHTML = `
      <header class="loc-head">
        <button class="back" data-go="${cfg.back || 'ithaca'}" type="button">&#9664; ${cfg.backLabel || 'ITHACA'}</button>
        <div class="loc-titles"><h2 class="loc-title"></h2><p class="loc-sub"></p></div>
      </header>
      <div class="scene" id="scene_${cfg.id}">
        <canvas class="scene-bg" aria-hidden="true"></canvas>
        <canvas class="scene-fg" aria-hidden="true"></canvas>
      </div>
      <div class="dialog" role="status" aria-live="polite"><span class="dialog-name"></span><p class="dialog-text"></p><span class="dialog-next" aria-hidden="true">&#9660;</span></div>
      <div class="actions"></div>`;
    el.querySelector('.loc-title').textContent = cfg.title;
    el.querySelector('.loc-sub').textContent = cfg.sub || '';
    const sceneEl = el.querySelector('.scene'), bg = el.querySelector('.scene-bg'), fg = el.querySelector('.scene-fg'), actionsEl = el.querySelector('.actions');
    const dialog = makeDialog(el.querySelector('.dialog'));
    let ep = 0, run = null, sceneName = cfg.scene, enterFn = null, leaveFn = null;
    const actors = [];

    const api = {
      el, scene: sceneEl, bg, fg, actionsEl, dialog,
      onEnter(fn) { enterFn = fn; }, onLeave(fn) { leaveFn = fn; },
      guard() { const t = ep; return () => t !== ep; },
      setScene(name) {
        if (run) run.stop();
        fg.getContext('2d').clearRect(0, 0, fg.width || 1, fg.height || 1);
        sceneName = name; run = Art.runScene(bg, fg, name);
        return run;
      },
      actor(id, x, y, opts) {
        const c = document.createElement('canvas');
        c.className = 'actor' + ((opts && opts.cls) ? ' ' + opts.cls : '');
        c.style.setProperty('--x', x); c.style.setProperty('--y', y);
        if (opts && opts.z) c.style.zIndex = opts.z;
        c.setAttribute('aria-hidden', 'true');
        sceneEl.appendChild(c); actors.push(c);
        if (id === 'me') paintPlayer(c, {}); else paintChar(c, id);
        return c;
      },
      plate(text, x, y) {
        const s = document.createElement('span');
        s.className = 'nameplate'; s.style.setProperty('--x', x); s.style.setProperty('--y', y); s.textContent = text;
        sceneEl.appendChild(s); actors.push(s); return s;
      },
      clearActors() { while (actors.length) { const a = actors.pop(); playerCanvases.delete(a); a.remove(); } },
      actions(list) {
        actionsEl.innerHTML = '';
        (list || []).forEach((a) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'act'; if (a.id) b.id = a.id;
          b.innerHTML = '<canvas class="act-icon" aria-hidden="true"></canvas><span class="act-t"><b></b><small></small></span>';
          b.querySelector('b').textContent = a.label; b.querySelector('small').textContent = a.sub || '';
          if (a.icon) a.icon(b.querySelector('canvas')); else b.querySelector('canvas').remove();
          b.disabled = !!a.disabled;
          b.addEventListener('click', () => { if (a.onClick) a.onClick(b); });
          actionsEl.appendChild(b);
        });
        return actionsEl;
      },
      showActions(on) { actionsEl.hidden = !on; },
    };
    fitScene(sceneEl, 192);
    defineScreen(cfg.id, {
      el, music: cfg.music, bg: cfg.bg,
      enter() { ep++; api.clearActors(); actionsEl.innerHTML = ''; actionsEl.hidden = false; if (sceneName) api.setScene(sceneName); if (enterFn) enterFn(); },
      leave() { ep++; if (run) { run.stop(); run = null; } dialog.cancel(); api.clearActors(); if (leaveFn) leaveFn(); },
    });
    return api;
  }

  // full-screen mini-game layer (hidden automatically whenever the screen changes)
  function overlay(id) {
    const el = document.createElement('div');
    el.className = 'overlay'; el.id = 'overlay_' + id; el.hidden = true; el.setAttribute('data-overlay', '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="overlay-panel"></div>';
    document.body.insertBefore(el, document.querySelector('.ticker'));
    return {
      el, panel: el.firstChild,
      open() { el.hidden = false; document.documentElement.classList.add('locked'); },
      close() { el.hidden = true; document.documentElement.classList.remove('locked'); },
    };
  }

  // ---------------------------------------------------------------
  // The maps: New York State (screen 'map') and Ithaca / Cornell (screen 'ithaca')
  // ---------------------------------------------------------------
  const IHOME = { x: 98, y: 76 };         // where you stand on the Ithaca map when you've just arrived
  const NY_PLACES = [
    { id: 'exchange', screen: 'exchange', pin: 'nyse',   name: 'NYSE',   full: 'NEW YORK STOCK EXCHANGE', where: 'NEW YORK CITY',           what: 'PICK 5 STOCKS. HIT A BULL MARKET. GET RICH.' },
    { id: 'ithaca',   screen: 'ithaca',   pin: 'ithaca', name: 'ITHACA', full: 'ITHACA · CORNELL',        where: 'UPSTATE NEW YORK',        what: 'FRATS, TEA, GROCERIES, GYMS & ONE BIG HILL.' },
  ];
  const ITHACA_PLACES = [
    { id: 'llenroc',  screen: 'llenroc',  pin: 'llenroc',  name: 'LLENROC',    full: 'LLENROC',          where: 'CORNELL · ITHACA', what: 'BEER. BEER PONG. DRUNK KART UPSTAIRS.' },
    { id: 'teahouse', screen: 'teahouse', pin: 'teahouse', name: 'TEAHOUSE',   full: 'THE OLD TEAHOUSE', where: 'CORNELL · ITHACA', what: 'BUBBLE TEA WITH JOHN.' },
    { id: 'becker',   screen: 'becker',   pin: 'becker',   name: 'BECKER',     full: 'CARL BECKER HOUSE', where: 'CORNELL · ITHACA', what: 'HOUSE DINNER, FLUSH & A LOCKED DOOR.' },
    { id: 'market',   screen: 'farmers',  pin: 'market',   name: 'MARKET',     full: "FARMERS MARKET",   where: 'ITHACA WATERFRONT', what: 'FRESH MILK, CORN & MORE. CASH ONLY-ISH.' },
    { id: 'wegmans',  screen: 'wegmans',  pin: 'wegmans',  name: 'WEGMANS',    full: "WEGMANS",          where: 'ITHACA',           what: 'SUBS, SNACKS AND A GAMBLE IN LINE.' },
    { id: 'noyes',    screen: 'noyes',    pin: 'noyes',    name: 'NOYES',      full: 'NOYES CENTER',     where: 'CORNELL · ITHACA', what: 'GYM + BASKETBALL. BURN IT OFF.' },
    { id: 'libe',     screen: 'libe',     pin: 'libe',     name: 'LIBE SLOPE', full: 'LIBE SLOPE',       where: 'CORNELL · ITHACA', what: 'SLEDDING IN A CARDBOARD BOX.' },
  ];

  function createMap(cfg) {
    const el = document.createElement('main');
    el.className = 'screen map'; el.id = 'screen_' + cfg.id; el.hidden = true;
    el.innerHTML = `
      <header class="loc-head">
        <button class="back" type="button">&#9664; ${cfg.backLabel}</button>
        <div class="loc-titles"><h2 class="loc-title">${cfg.title}</h2><p class="loc-sub">${cfg.sub}</p></div>
      </header>
      <div class="map-wrap"><canvas class="map-canvas" aria-hidden="true"></canvas><div class="walker" aria-hidden="true"><canvas></canvas></div></div>
      <p class="map-hint"><span class="hint-touch">TAP A BUILDING TO TRAVEL</span><span class="hint-keys">&larr; &rarr; PICK A PLACE &middot; ENTER TO GO</span></p>
      <ul class="places"></ul>`;
    const wrap = el.querySelector('.map-wrap'), walker = el.querySelector('.walker'), walkerSprite = walker.querySelector('canvas'), list = el.querySelector('.places');
    const art = cfg.draw(el.querySelector('.map-canvas'));
    const places = cfg.places;
    const pinPos = (p) => cfg.pins[p.pin];
    let timer = null, traveling = false, sel = 0;
    const pinEls = [], placeEls = [];

    places.forEach((p) => {
      const pos = pinPos(p), sz = Art.PIN_SIZE[p.pin] || [16, 16];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pin'; b.dataset.id = p.id;
      b.style.cssText = `--x:${pos.x};--y:${pos.y};--w:${sz[0]};--h:${sz[1]}`;
      b.setAttribute('aria-label', `${p.full}, ${p.where}`);
      b.innerHTML = '<canvas aria-hidden="true"></canvas><span class="pin-label"></span>';
      b.querySelector('.pin-label').textContent = p.name;
      Art.drawPin(b.querySelector('canvas'), p.pin);
      b.addEventListener('click', () => travel(p.id));
      wrap.appendChild(b); pinEls.push(b);

      const li = document.createElement('li');
      li.innerHTML = `<button type="button" class="place" data-id="${p.id}"><canvas aria-hidden="true"></canvas>
        <span class="place-t"><span class="place-n"></span><span class="place-w"></span><span class="place-d"></span></span></button>`;
      li.querySelector('.place-n').textContent = p.full;
      li.querySelector('.place-w').textContent = p.where;
      li.querySelector('.place-d').textContent = p.what;
      Art.drawBuilding(li.querySelector('canvas'), p.pin);
      li.querySelector('button').addEventListener('click', () => travel(p.id));
      list.appendChild(li); placeEls.push(li.querySelector('button'));
    });
    fitScene(wrap, 192);

    const putWalker = (x, y) => { walker.style.left = (x / 192 * 100) + '%'; walker.style.top = (y / 152 * 100) + '%'; };
    const spot = (p) => { const q = pinPos(p); return { x: q.x + 13, y: q.y - 3 }; };
    const hereSpot = () => cfg.here(spot);
    function paint() {
      pinEls.forEach((b, i) => b.classList.toggle('sel', i === sel));
      placeEls.forEach((b) => b.classList.toggle('here', b.dataset.id === State.loc));
    }

    function travel(id) {
      if (traveling) return;
      const idx = places.findIndex((p) => p.id === id);
      sel = idx; paint();
      const place = places[idx];
      const a = hereSpot(), b = spot(place);
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist < 1) { Music.sfx('door'); cfg.arrive(place); return; }
      traveling = true;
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
          traveling = false; paint();
          Music.sfx('arrive');
          setTimeout(() => cfg.arrive(place), reduceMotion ? 0 : 350);
        }
      })(t0);
    }

    function enter() {
      el.querySelector('.loc-sub').innerHTML = cfg.sub.replace('{who}', State.char ? State.char.name : '');
      Sprites.drawMini(walkerSprite, State.char.id, fatLevel());
      const h = hereSpot(); putWalker(h.x, h.y);
      sel = Math.max(0, places.findIndex((p) => p.id === State.loc));
      if (cfg.start) cfg.start();
      paint(); traveling = false; walker.classList.remove('walking');
      const t0 = performance.now();
      art.frame(0);
      if (!reduceMotion) { clearInterval(timer); timer = setInterval(() => art.frame((performance.now() - t0) / 1000), 400); }
      pinEls[sel].focus({ preventScroll: true });
    }
    defineScreen(cfg.id, { el, music: cfg.music, enter, leave() { clearInterval(timer); timer = null; } });
    el.querySelector('.back').addEventListener('click', () => { Music.sfx('drop'); go(cfg.back); });
    window.addEventListener('bullmarket:stats', () => { if (current === cfg.id && State.char) Sprites.drawMini(walkerSprite, State.char.id, fatLevel()); });
    document.addEventListener('keydown', (e) => {
      if (current !== cfg.id || traveling || e.metaKey || e.ctrlKey || e.altKey) return;
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      sel = (sel + dir + places.length) % places.length;
      paint(); pinEls[sel].focus({ preventScroll: true }); Music.sfx('select');
    });
    return { el };
  }

  // New York State: the walker stands on the Exchange, or on Ithaca if you're somewhere in town
  createMap({
    id: 'map', title: 'NEW YORK STATE', sub: 'WHERE TO, <span>{who}</span>?', backLabel: 'TRADERS', music: 'map', back: 'select',
    draw: (c) => Art.drawMap(c), places: NY_PLACES, pins: Art.PINS,
    here: (spot) => spot(State.loc === 'exchange' ? NY_PLACES[0] : NY_PLACES[1]),
    arrive(place) {
      if (place.id === 'exchange') { State.loc = 'exchange'; go('exchange'); }
      else { if (State.loc === 'exchange') State.loc = 'ithaca'; go('ithaca'); }
    },
  });
  // Ithaca: seven places around Cornell
  createMap({
    id: 'ithaca', title: 'ITHACA, NY', sub: 'CORNELL UNIVERSITY &middot; WHERE TO, <span>{who}</span>?', backLabel: 'NEW YORK', music: 'ithaca', back: 'map',
    draw: (c) => Art.drawIthaca(c), places: ITHACA_PLACES, pins: Art.IPINS,
    here: (spot) => {
      const p = ITHACA_PLACES.find((q) => q.id === State.loc);
      return p ? spot(p) : { x: IHOME.x, y: IHOME.y };
    },
    arrive(place) { State.loc = place.id; go(place.screen); },
  });

  // "BACK TO MAP" style buttons in rooms: <button data-go="ithaca">
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) { Music.sfx('drop'); go(b.dataset.go); }
  });

  // choosing a trader on the title screen starts / resumes the game
  window.addEventListener('bullmarket:character-selected', (e) => { setCharacter(e.detail); go('map'); });

  window.Game = {
    state: State, meta: Meta, go, register, defineScreen, location, overlay,
    addMoney, spend, addDrunk, addWeight, fatLevel, checkBlackout,
    paintPlayer, paintChar, isRobert, squeal, robertDies, crew, others, unlockRobert, resetAll, nameOf, saveMeta, getSave: loadSave, saves: Saves,
    makeDialog, fitScene, banner, fmt, fmt2, wait, drunkWord, reduceMotion, current: () => current,
    FAT_AT, START_WEIGHT,
  };
})();
