/* Bull Market v1.1 — Wegmans, Ithaca NY.
 *
 * The sub counter has two stations: JEROME (warm, proud, builds EPIC subs; sprite id 'devon') and RUSTY (grumpy,
 * metal claw, builds tiny sad ones). They serve the line strictly ALTERNATING, one customer each in turn, in real
 * time. You choose when to join the line, so you can time your entry (count the people ahead, watch who was served
 * last) to land on Jerome. No randomness decides who serves you. You pay at the counter.
 * Snacks are eaten at the self-checkout, which has Opinions about the bagging area.
 * Uses window.ShopKit (icons + the pixel sub builder), published by farmers.js (loaded just before this file).
 */
(function () {
  'use strict';
  const Kit = window.ShopKit;
  if (!Kit) { console.error('wegmans.js: ShopKit (farmers.js) is missing'); return; }

  const H = Art.h, R = H.R, P = H.P, ctext = H.ctext, hash = H.hash, SW = H.SW, SH = H.SH;
  const State = Game.state;

  // =====================================================================
  //  THE STORE
  // =====================================================================
  const RED = '#d51e2a', DRED = '#8a0f18';
  const PRODUCT = ['#e23b3b', '#ffd23f', '#3fae52', '#2f6fd8', '#f08a24', '#f6f6f6', '#b57ad6', '#9a6a3a', '#ff8ac0'];

  function bigText(c, s, x, y, col, k) {           // the 3x5 font blown up k times
    const w = s.length * 4 - 1, t = document.createElement('canvas'); t.width = w; t.height = 5;
    ctext(t.getContext('2d'), s, 0, 0, col);
    c.imageSmoothingEnabled = false; c.drawImage(t, x, y, w * k, 5 * k);
  }
  function aisle(c, x0, x1, flip, seed) {          // a gondola of shelving seen in perspective
    const span = x1 - x0;
    for (let i = 0; i < span; i++) {
      const x = flip ? x1 - 1 - i : x0 + i, t = i / span;
      const top = Math.round(13 + t * 11), bot = Math.round(72 - t * 13), hgt = bot - top;
      R(c, x, top - 1, 1, 1, '#3f465a');
      for (let y = top; y < bot; y++) {
        const u = (y - top) / hgt, lvl = Math.min(3, Math.floor(u * 4)), fr = u * 4 - lvl;
        let col;
        if (fr > 0.84) col = '#59627a';
        else if (i % 17 === 0) col = '#59627a';
        else {
          const cell = Math.floor(i / (4 - t * 1.6)), hh = hash(cell * 3 + lvl * 11 + seed);
          col = fr < 0.18 && hh > 0.5 ? '#c7ccd8' : PRODUCT[Math.floor(hh * PRODUCT.length)];
          if (fr > 0.55 && fr <= 0.84 && hash(cell + lvl * 5 + seed) > 0.8) col = '#ffffff';
        }
        P(c, x, y, col);
      }
    }
  }
  function cart(c, x, y) {
    R(c, x, y, 18, 1, '#aab2c1');
    for (let i = 0; i < 18; i += 3) R(c, x + i, y, 1, 8, '#9aa3b2');
    R(c, x, y + 4, 18, 1, '#9aa3b2'); R(c, x, y + 8, 18, 1, '#9aa3b2'); R(c, x + 18, y, 1, 9, '#9aa3b2');
    R(c, x - 3, y - 3, 8, 1, DRED); R(c, x - 3, y - 3, 1, 4, '#8a93a3'); R(c, x + 4, y - 3, 1, 3, '#8a93a3');
    R(c, x + 3, y + 9, 13, 1, '#8a93a3'); R(c, x + 2, y + 10, 3, 3, '#2b2f3a'); R(c, x + 14, y + 10, 3, 3, '#2b2f3a');
    R(c, x + 3, y - 2, 5, 3, '#ffd23f'); R(c, x + 9, y - 3, 4, 4, '#e23b3b'); R(c, x + 12, y - 1, 5, 2, '#3fae52');
  }
  const SPOTS = [[84, 46], [100, 56], [116, 64], [132, 70], [146, 74], [160, 74]];   // where people stand in the line: front ... back
  const STATION_X = { devon: 72, rusty: 120 };

  function wegBg(c) {
    // ceiling
    R(c, 0, 0, SW, 11, '#dcdfe6');
    for (let x = 0; x < SW; x += 16) R(c, x, 0, 1, 11, '#c3c8d2'); R(c, 0, 5, SW, 1, '#c3c8d2'); R(c, 0, 10, SW, 1, '#9aa1b0');
    for (let i = 0; i < 6; i++) R(c, 8 + i * 31, 3, 22, 4, '#aab0bd');                                   // (lit up in bgDyn)
    // wall + red stripe
    R(c, 0, 11, SW, 51, '#efe9dc'); R(c, 0, 11, SW, 2, RED); R(c, 0, 13, SW, 1, DRED);
    for (let x = 0; x < SW; x += 12) R(c, x, 14, 1, 48, '#e2dccc');
    // floor, reflective tiles in perspective toward (96, 28)
    R(c, 0, 60, SW, 48, '#cfd3da');
    for (let y = 60; y < SH; y++) {
      const dy = y - 60;
      for (let k = -14; k <= 14; k++) P(c, Math.round(96 + k * (7 + dy * 0.2)), y, '#b8bdc8');
    }
    [63, 67, 72, 79, 88, 100].forEach((y) => R(c, 0, y, SW, 1, '#b8bdc8'));
    for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i * 3) * SW), y = 62 + Math.floor(hash(i * 7) * 46); P(c, x, y, hash(i) > 0.5 ? '#dfe3ea' : '#c4c9d4'); }
    // the sub shop back wall
    R(c, 52, 14, 88, 46, '#f6f8fa');
    for (let y = 22; y < 60; y += 4) R(c, 52, y, 88, 1, '#dfe3e8'); for (let x = 52; x < 140; x += 8) R(c, x, 22, 1, 38, '#dfe3e8');
    R(c, 52, 14, 88, 1, '#aeb4c0'); R(c, 52, 14, 1, 46, '#aeb4c0'); R(c, 139, 14, 1, 46, '#aeb4c0');
    R(c, 54, 36, 3, 22, '#c89a5a'); R(c, 54, 36, 3, 2, '#e8c080'); R(c, 134, 36, 3, 22, '#c89a5a'); R(c, 134, 36, 3, 2, '#e8c080');       // bread racks
    // aisles
    aisle(c, 0, 52, false, 1); aisle(c, 140, 192, true, 9);
    R(c, 52, 13, 1, 50, '#3f465a'); R(c, 139, 13, 1, 50, '#3f465a');
    R(c, 14, 14, 25, 8, '#2f6fd8'); R(c, 14, 14, 25, 1, '#6aa0ff'); ctext(c, 'DAIRY', 17, 16, '#fff'); R(c, 17, 12, 1, 2, '#555'); R(c, 35, 12, 1, 2, '#555');
    R(c, 152, 16, 31, 8, '#2e9a6a'); R(c, 152, 16, 31, 1, '#58d19a'); ctext(c, 'PRODUCE', 154, 18, '#fff'); R(c, 155, 14, 1, 2, '#555'); R(c, 179, 14, 1, 2, '#555');
    // produce tables in the right aisle
    for (let i = 0; i < 3; i++) {
      const x = 144 + i * 16, cols = [['#d7263d', '#ff7a7a'], ['#f08a24', '#ffc070'], ['#58c25a', '#9ae08a']][i];
      R(c, x, 56, 14, 5, '#8a5a30'); R(c, x, 56, 14, 1, '#c89258');
      for (let j = 0; j < 6; j++) { R(c, x + 1 + j * 2, 52 - (j % 2), 2, 4, cols[0]); P(c, x + 1 + j * 2, 52 - (j % 2), cols[1]); }
    }
    // the big sign
    R(c, 63, 0, 1, 3, '#555'); R(c, 127, 0, 1, 3, '#555');
    R(c, 56, 3, 80, 13, DRED); R(c, 55, 2, 80, 13, RED); R(c, 55, 2, 80, 1, '#ff5a64'); R(c, 55, 14, 80, 1, '#b3141f');
    bigText(c, 'WEGMANS', 68, 5, '#ffffff', 2);
    R(c, 78, 15, 36, 6, '#1e7a46'); R(c, 78, 15, 36, 1, '#35a366'); ctext(c, 'SUB SHOP', 80, 16, '#ffffff');
    // self checkout
    R(c, 4, 37, 34, 9, '#1e7a46'); R(c, 4, 37, 34, 1, '#35a366'); ctext(c, 'SELF PAY', 6, 39, '#ffffff');
    R(c, 8, 50, 24, 26, '#aab2c1'); R(c, 8, 50, 24, 2, '#d5dae4'); R(c, 8, 50, 2, 26, '#c3c9d6'); R(c, 30, 50, 2, 26, '#8a93a3');
    R(c, 10, 52, 20, 14, '#2a3140'); R(c, 10, 68, 20, 6, '#2a3140'); R(c, 12, 70, 16, 2, '#e23b3b');
    R(c, 19, 44, 2, 6, '#7c8494'); R(c, 9, 76, 6, 2, '#4a5060'); R(c, 25, 76, 6, 2, '#4a5060');
    R(c, 1, 66, 7, 10, '#d5dae4'); R(c, 2, 60, 5, 6, '#c9a26a'); R(c, 2, 60, 5, 1, '#dcb97f');
    // carts
    cart(c, 6, 90); cart(c, 26, 96);
    // the line: footprints + belts on posts
    SPOTS.forEach(([x, y]) => { R(c, x + 4, y + 34, 16, 2, '#e6c030'); R(c, x + 6, y + 34, 2, 1, '#8a6a00'); R(c, x + 16, y + 34, 2, 1, '#8a6a00'); });
    const posts = [[80, 84], [104, 94], [128, 103], [152, 106]];
    posts.forEach(([x, y], i) => {
      if (i) { const [px, py] = posts[i - 1]; for (let s = 0; s <= 24; s++) P(c, px + s, Math.round(py - 8 + (y - py) * s / 24), '#d51e2a'); }
      R(c, x, y - 10, 2, 11, '#7c8494'); R(c, x - 1, y - 11, 4, 2, '#aab2c1'); R(c, x - 1, y + 1, 4, 1, '#4a5060');
    });
  }
  function wegDyn(c, t) {
    for (let i = 0; i < 6; i++) {                                                  // fluorescent lights, one of them dying
      const f = hash(Math.floor(t * 7) + i * 13);
      const a = i === 2 ? (f > 0.55 ? 0.25 : 0.95) : (f > 0.97 ? 0.5 : 0.95);
      c.globalAlpha = a; R(c, 8 + i * 31, 3, 22, 4, '#fffff2'); c.globalAlpha = 0.1 * a; R(c, 11 + i * 31, 64, 14, 44, '#ffffff'); c.globalAlpha = 1;
    }
    P(c, 20 + (Math.floor(t * 3) % 2) * 2, 71, '#ff6a6a');
    for (let i = 0; i < 5; i++) P(c, 56 + Math.floor(hash(Math.floor(t * 2) + i * 5) * 76), 62 + Math.floor(hash(i * 3 + Math.floor(t * 2)) * 44), '#ffffff');   // glints on the floor
  }
  function wegFg(c) {
    c.globalAlpha = 0.16; R(c, 54, 44, 84, 14, '#cfe8ff'); c.globalAlpha = 1;                         // sneeze guard
    R(c, 54, 44, 84, 1, '#e8f4ff'); R(c, 54, 44, 1, 15, '#e8f4ff'); R(c, 137, 44, 1, 15, '#e8f4ff');
    R(c, 95, 24, 2, 34, '#aeb4c0'); R(c, 95, 24, 1, 34, '#d8dde6');                                    // divider between the stations
    [[57, '#e23b3b'], [66, '#58c25a'], [75, '#ffd23f'], [109, '#b57ad6'], [118, '#6a9a2a'], [127, '#f29a9a']].forEach(([x, col]) => { R(c, x, 53, 8, 5, '#8a93a3'); R(c, x + 1, 52, 6, 3, col); R(c, x + 1, 52, 6, 1, '#ffffff'); });
    R(c, 52, 58, 88, 3, '#c9ced8'); R(c, 52, 58, 88, 1, '#eef1f6'); R(c, 52, 60, 88, 1, '#8a93a3');       // counter
    R(c, 53, 61, 86, 20, RED); R(c, 53, 61, 86, 2, '#ff4a56'); R(c, 53, 79, 86, 2, DRED); R(c, 53, 81, 86, 2, '#2b2f3a');
    for (let x = 58; x < 138; x += 14) R(c, x, 66, 1, 12, '#b3141f');
    ctext(c, 'SUBS', 61, 68, '#ffffff'); ctext(c, 'SUBS', 115, 68, '#ffffff');
  }
  Art.registerScene('wegmans', { bgStatic: wegBg, bgDyn: wegDyn, fgStatic: wegFg });

  // =====================================================================
  //  THE SCREEN
  // =====================================================================
  const SUB_PRICE = 8.49;
  const SNACKS = [
    { id: 'chips',    name: 'FAMILY-SIZE CHIPS',      price: 4.99, lbs: 9 },
    { id: 'cookies',  name: 'CHOCOLATE CHIP COOKIES', price: 5.49, lbs: 7 },
    { id: 'icecream', name: 'ICE CREAM TUB',          price: 6.99, lbs: 12 },
  ];
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const meName = () => String(State.char.name).toUpperCase();
  const FRONT = 'WEGMANS';

  const loc = Game.location({ id: 'wegmans', title: 'WEGMANS', sub: 'ITHACA, NY', music: 'wegmans', back: 'ithaca', backLabel: 'ITHACA', bg: ['#3a1418', '#241012', '#140a0c'], scene: 'wegmans' });
  const sceneEl = loc.scene;
  const say = (n, t, o) => loc.dialog.say(n, t, Object.assign({ wait: false }, o || {}));
  const w = (ms) => Game.wait(Game.reduceMotion ? Math.min(ms, 60) : ms);

  // DOM that lives inside the scene
  const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const ticket = mk('div', 'sh-ticket', '<small>NOW SERVING</small><b>041</b><i></i><small class="sh-tl">LAST SERVED BY</small><span class="sh-trail"></span>');
  const spot = mk('div', 'sh-spot'); spot.hidden = true;
  const arrow = mk('div', 'sh-arrow', '<b>&#9650;</b><span>YOUR TURN</span>'); arrow.hidden = true;
  const subEl = mk('canvas', 'sh-sub'); subEl.hidden = true;
  const served = mk('canvas', 'sh-served'); served.hidden = true;
  const kscreen = mk('div', 'sh-kscreen', 'SCAN ITEM'), klight = mk('div', 'sh-klight');
  [ticket, spot, arrow, subEl, served, kscreen, klight].forEach((e) => { e.setAttribute('aria-hidden', 'true'); sceneEl.appendChild(e); });
  const tNow = ticket.querySelector('b'), tYou = ticket.querySelector('i'), trailEl = ticket.querySelector('.sh-trail');
  const pad3 = (n) => String(n).padStart(3, '0');

  const NAME = { devon: 'JEROME', rusty: 'RUSTY' };                     // the sprite id stays 'devon'; the man is JEROME
  const otherOf = (m) => (m === 'devon' ? 'rusty' : 'devon');
  const MAXQ = 5;                                                        // other customers in line (you are the sixth)
  const TICK_MIN = 2900, TICK_VAR = 600;                                 // one customer is served about every 3 seconds

  let busy = false, visited = false, me = null, dev = null, rus = null, plD = null, plR = null;
  let q = [], meC = null, meIn = false, nextTicket = 0, nowServing = 0, svc = 0, firstMaker = 'devon', trail = [];
  let talkPending = false;
  const timers = new Set();
  const sched = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  const makerNow = () => ((svc % 2) === 0 ? firstMaker : otherOf(firstMaker));   // who takes the NEXT customer called

  const setPos = (a, x, y, z) => { a.style.setProperty('--x', x); a.style.setProperty('--y', y); if (z != null) a.style.zIndex = z; };
  const setVars = (e, o) => Object.keys(o).forEach((k) => e.style.setProperty('--' + k, o[k]));
  const retrigger = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
  const fx = (text, x, y) => {
    const e = mk('div', 'sh-fx'); e.textContent = text; setVars(e, { fx: x, fy: y }); sceneEl.appendChild(e); setTimeout(() => e.remove(), 1000);
  };
  const kiosk = (text, err) => { kscreen.textContent = text; kscreen.classList.toggle('err', !!err); klight.classList.toggle('err', !!err); };
  const mood = (el, id, m) => Game.paintChar(el, id, false, m);

  // conversation lines: typed quickly, and the player taps / clicks / presses Enter to move on (same for everyone)
  const talk = (n, t) => { talkPending = true; return loc.dialog.say(n, t, { wait: true, speed: 18 }).then(() => { talkPending = false; }); };
  sceneEl.addEventListener('click', () => { if (talkPending) loc.el.querySelector('.dialog').click(); });

  // ---------------------------------------------------------------
  //  THE LINE  (a real-time queue; the makers take every OTHER customer)
  // ---------------------------------------------------------------
  const waitingAhead = () => {                       // people still to be called before you (not counting the one at the counter now)
    if (!meC) return 0;
    const i = q.indexOf(meC);
    return Math.max(0, i - (q[0] && q[0].started ? 1 : 0));
  };
  function board() {
    tNow.textContent = pad3(nowServing);
    tYou.textContent = meC ? `YOUR #${pad3(meC.ticket)} · ${waitingAhead()} AHEAD` : `${q.length} IN LINE`;
    trailEl.innerHTML = trail.slice(-6).map((m) => `<u class="${m === 'devon' ? 'j' : 'r'}">${m === 'devon' ? 'J' : 'R'}</u>`).join('');
  }
  function layout() { q.forEach((c, i) => setPos(c.el, SPOTS[i][0], SPOTS[i][1], 5 + i)); }
  function addCustomer(instant) {
    if (q.length >= MAXQ) return;
    const i = q.length, id = ['res1', 'res2', 'res3'][nextTicket % 3];       // cycle so neighbours in line look different
    const c = { ticket: nextTicket++, id, isMe: false, started: false, el: loc.actor(id, instant ? SPOTS[i][0] : 205, SPOTS[i][1], { cls: 'sh-walk', z: 5 + i }) };
    q.push(c);
    if (!instant) { void sceneEl.offsetWidth; layout(); }
    board();
  }
  function menu() {
    if (meIn) {                                      // waiting in line: the only thing to do is wait (or give up)
      loc.actions([{ label: 'LEAVE THE LINE', sub: 'NO CHARGE · YOU LOSE YOUR SPOT', icon: (cv) => Kit.drawIcon(cv, 'cross'), onClick: leaveLine }]);
      return;
    }
    loc.actions([
      { label: 'JOIN THE SUB LINE', sub: `${Game.fmt2(SUB_PRICE)} · TIME IT RIGHT`, icon: (cv) => Kit.drawIcon(cv, 'sub'), onClick: joinLine },
      ...SNACKS.map((it) => ({ label: it.name, sub: `${Game.fmt2(it.price)} · +${it.lbs} LBS · SELF CHECKOUT`, icon: (cv) => Kit.drawIcon(cv, it.id), onClick: () => snack(it) })),
    ]);
  }

  loc.onEnter(() => {
    clearTimers(); busy = false; meIn = false; meC = null; q = []; trail = []; svc = 0; talkPending = false;
    firstMaker = Math.random() < 0.5 ? 'devon' : 'rusty';
    nextTicket = 21 + Math.floor(Math.random() * 60); nowServing = nextTicket - 1;
    tYou.textContent = ''; spot.hidden = arrow.hidden = subEl.hidden = served.hidden = true; kiosk('SCAN ITEM', false);
    me = loc.actor('me', 36, 64, { cls: 'sh-walk', z: 5 });
    dev = loc.actor('devon', 60, 28); rus = loc.actor('rusty', 108, 28);
    plD = loc.plate('JEROME', 60, 21); plR = loc.plate('RUSTY', 108, 21);
    for (let i = 0; i < 4; i++) addCustomer(true);
    board(); menu();
    sched(tick, 2400);
    if (!visited) { visited = true; say(FRONT, 'TWO SUB ARTISTS: JEROME AND RUSTY. THEY TAKE EVERY OTHER CUSTOMER. COUNT THE LINE... THEN JOIN IT.', { speed: 22 }); }
    else say(FRONT, pickOne(['WELCOME BACK TO WEGMANS.', 'THE LINE IS... A LINE.', 'SUBS, SNACKS, OR REGRET?', 'EVERY OTHER CUSTOMER. REMEMBER.']), { speed: 22 });
  });
  loc.onLeave(() => { clearTimers(); busy = false; meIn = false; meC = null; q = []; talkPending = false; });

  // one customer is called every ~3 s, alternating JEROME / RUSTY
  function tick() {
    if (!q.length) { addCustomer(); sched(tick, 900); return; }
    const front = q[0], maker = makerNow(), isJ = maker === 'devon';
    front.started = true; svc++; nowServing = front.ticket; trail.push(maker);
    const st = isJ ? dev : rus, pl = isJ ? plD : plR;
    pl.classList.add('sh-hot'); st.classList.add(isJ ? 'sh-work' : 'sh-grump'); Music.sfx('ding');
    board();
    if (front.isMe) { meServed(maker); return; }                       // the queue waits while you are served
    if (!busy) say(FRONT, `NOW SERVING #${pad3(front.ticket)}... ${isJ ? "JEROME'S GOT THIS ONE." : "RUSTY'S GOT THIS ONE."}`, { speed: 20 });
    sched(() => {
      st.classList.remove('sh-work', 'sh-grump'); pl.classList.remove('sh-hot');
      mood(front.el, front.id, isJ ? 'yum' : 'sour'); Music.sfx(isJ ? 'cash' : 'miss');
    }, 1100);
    sched(() => {                                                      // walks off with their sub, the line steps up
      const i = q.indexOf(front); if (i >= 0) q.splice(i, 1);
      front.el.classList.remove('sh-walk'); front.el.classList.add('sh-quick'); setPos(front.el, -34, SPOTS[0][1]);
      layout(); board();
      sched(() => front.el.remove(), 900);
      sched(() => addCustomer(), 500 + Math.random() * 900);
      if (q.length <= 3 && Math.random() < 0.6) sched(() => addCustomer(), 1500 + Math.random() * 800);
    }, 1750);
    sched(tick, TICK_MIN + Math.random() * TICK_VAR);
  }

  // ---------------------------------------------------------------
  //  YOU
  // ---------------------------------------------------------------
  function joinLine() {
    if (busy || meIn) return;
    if (State.money < SUB_PRICE) { say('CASHIER', `A SUB IS ${Game.fmt2(SUB_PRICE)}. YOU HAVE ${Game.fmt2(State.money)}. HOW ABOUT A... NAPKIN?`, { speed: 20 }); return; }
    meC = { ticket: nextTicket++, id: 'me', isMe: true, started: false, el: me };
    q.push(meC); meIn = true;
    me.classList.add('sh-walk'); layout(); board(); menu();
    say(FRONT, `TICKET #${pad3(meC.ticket)}. ${waitingAhead()} AHEAD OF YOU. WATCH WHO GETS CALLED.`, { speed: 20 });
  }
  function leaveLine() {
    if (!meIn || !meC || meC.started || busy) return;
    const i = q.indexOf(meC); if (i >= 0) q.splice(i, 1);
    meIn = false; meC = null;
    me.classList.add('sh-walk'); setPos(me, 36, 64, 5); layout(); board(); menu();
    say(FRONT, pickOne(['NO SUB? THE LINE CLOSES BEHIND YOU.', 'NOT TODAY, THEN. THE LINE MOVES ON.']), { speed: 20 });
  }

  // your number comes up: JEROME or RUSTY, decided by where you stood in line
  async function meServed(maker) {
    const stale = loc.guard();
    busy = true; loc.actions([]);
    const isJ = maker === 'devon', st = isJ ? dev : rus, pl = isJ ? plD : plR;
    setVars(spot, { sx: STATION_X[maker] }); setVars(arrow, { sx: STATION_X[maker] });
    spot.hidden = false; arrow.hidden = false;
    Music.sfx(isJ ? 'fanfare' : 'miss');
    await talk('NOW SERVING', `#${pad3(meC.ticket)}... THAT'S YOU! ${NAME[maker]} WILL MAKE IT. ${Game.fmt2(SUB_PRICE)}, PLEASE.`); if (stale()) return;
    if (!Game.spend(SUB_PRICE)) {
      await talk('CASHIER', `YOU HAVE ${Game.fmt2(State.money)}. THAT'S NOT ENOUGH. NEXT!`); if (stale()) return;
    } else if (isJ) await jeromeSub(stale, st);
    else await rustySub(stale, st);
    if (stale()) return;

    // clean up, step out of line, let the queue carry on
    spot.hidden = arrow.hidden = true; pl.classList.remove('sh-hot'); st.classList.remove('sh-work', 'sh-grump'); mood(rus, 'rusty');
    const i = q.indexOf(meC); if (i >= 0) q.splice(i, 1);
    meIn = false; meC = null;
    me.classList.add('sh-walk'); setPos(me, 36, 64, 5); layout(); board();
    await w(900); if (stale()) return;
    busy = false; menu(); sched(tick, 1500);
  }

  async function build(kind, st, lines, stepMs, stale) {
    const N = Kit.subCount(kind);
    setVars(subEl, { sx: 96, sy: kind === 'epic' ? 82 : 68, sc: kind === 'epic' ? 0.95 : 1 });
    subEl.hidden = false;
    for (let n = 1; n <= N; n++) {
      Kit.drawSub(subEl, kind, n); retrigger(subEl, 'slap'); Music.sfx(kind === 'epic' ? 'drop' : 'bump');
      if (kind === 'tiny') fx('CLACK', 116, 36);
      if (lines[n - 1]) say(kind === 'epic' ? 'JEROME' : 'RUSTY', lines[n - 1], { speed: 16 });
      await w(stepMs);
      if (stale && stale()) return;                                    // the player walked out mid-sandwich
    }
  }
  async function eat(kind, bites, stale) {
    setVars(subEl, { sx: 96, sy: kind === 'epic' ? 76 : 68, sc: kind === 'epic' ? 0.55 : 1 });
    await w(700); if (stale && stale()) return;
    for (let k = 1; k <= bites; k++) {
      Music.sfx('chew'); Kit.chompSub(subEl, kind, bites, k);
      Game.paintPlayer(me, k % 2 ? { mood: 'yum' } : {}); await w(kind === 'epic' ? 520 : 480);
      if (stale && stale()) return;
    }
    subEl.hidden = true;
  }

  const BUILD_STEP = 520;                                               // the same pace for both artists
  async function jeromeSub(stale, st) {
    st.classList.add('sh-work');
    await talk('JEROME', 'HEY HEY, WELCOME IN! ONE SUB? OH, I GOT YOU. WATCH THIS.'); if (stale()) return;
    await build('epic', st, [
      'FRESH BAKED BREAD...', 'HAM. A LOT OF HAM.', 'SALAMI, FOR THE SOUL.', "CHEESE. DON'T ASK HOW MUCH.", 'LETTUCE. FOR HEALTH.',
      'TOMATO...', 'ONION!', 'PICKLES!!', 'SECRET SAUCE...', 'AND THE TOP. BOOM!',
    ], BUILD_STEP, stale);
    if (stale()) return;
    st.classList.remove('sh-work'); Music.sfx('fanfare');
    await talk(meName(), 'WHOA. IS THAT... LEGAL?'); if (stale()) return;
    await talk('JEROME', 'ALL YOURS, MY FRIEND. EAT UP. YOU DESERVE IT.'); if (stale()) return;
    await eat('epic', 6, stale); if (stale()) return;
    Game.addWeight(25); Game.paintPlayer(me, { mood: 'yum' });
    await talk('JEROME', 'THAT FILLS YOU UP, HUH? COME BACK ANYTIME!'); if (stale()) return;
    Game.paintPlayer(me, {});
  }
  async function rustySub(stale, st) {
    st.classList.add('sh-grump'); mood(rus, 'rusty', 'sour');
    await talk('RUSTY', 'WHAT.'); if (stale()) return;
    await talk(meName(), 'ONE SUB, PLEASE?'); if (stale()) return;
    await talk('RUSTY', '...HNNGH. FINE.'); if (stale()) return;
    await build('tiny', st, ['(CLACK) BREAD.', 'ONE SLICE. THAT IS THE RULE.', 'AND A LEAF. DONT GET EXCITED.', 'THERE. DONT SAY I NEVER DID NOTHING.'], BUILD_STEP + 80, stale);
    if (stale()) return;
    st.classList.remove('sh-grump');
    await talk('RUSTY', pickOne(['...MUMBLE... SOME NEW IDIOT EVERY DAY... MUMBLE...', '...MUMBLE... DONT EVEN TIP... MUMBLE...', '...MUMBLE... WHO RAISED THIS ONE... MUMBLE...'])); if (stale()) return;
    Game.paintPlayer(me, { mood: 'frown' });
    await talk(meName(), "THAT'S IT?"); if (stale()) return;
    await talk('RUSTY', "THAT'S IT. NEXT."); if (stale()) return;
    Music.sfx('chew'); await eat('tiny', 2, stale); if (stale()) return;
    Game.addWeight(3); Game.paintPlayer(me, { mood: 'frown' });
    await talk(meName(), '...I AM STILL HUNGRY.'); if (stale()) return;
    Game.paintPlayer(me, {});
  }

  // ---------------------------------------------------------------
  //  SNACKS AT THE SELF-CHECKOUT
  // ---------------------------------------------------------------
  async function snack(it) {
    if (busy) return;
    busy = true; loc.actions([]);
    const stale = loc.guard();
    const KSAY = (t, o) => say('SELF CHECKOUT', t, o);
    Kit.drawIcon(served, it.id); setVars(served, { sx: 22, sy: 56, ss: 0.8 }); served.hidden = true; served.className = 'sh-served';
    kiosk('SCAN ITEM', false);
    await KSAY('PLEASE SCAN YOUR FIRST ITEM.', { speed: 24 }); await w(1000); if (stale()) return;
    served.hidden = false; setVars(served, { sx: 20, sy: 62 }); Music.sfx('beep'); kiosk(Game.fmt2(it.price), false);
    await KSAY(`BEEP. ${it.name}. ${Game.fmt2(it.price)}.`, { speed: 20 }); await w(1300); if (stale()) return;
    setVars(served, { sx: 5, sy: 56 }); Music.sfx('beep'); kiosk('BAG IT', false);
    await KSAY('PLEASE PLACE THE ITEM IN THE BAGGING AREA.', { speed: 20 }); await w(1500); if (stale()) return;
    Music.sfx('beep'); await w(150); Music.sfx('beep'); kiosk('ERROR', true);
    await KSAY('UNEXPECTED ITEM IN THE BAGGING AREA.', { speed: 20 }); await w(1700); if (stale()) return;
    if (Math.random() < 0.5) {
      setVars(served, { sx: 20, sy: 62 }); Music.sfx('beep');
      await KSAY('PLEASE REMOVE THE ITEM FROM THE BAGGING AREA.', { speed: 18 }); await w(1400); if (stale()) return;
      setVars(served, { sx: 5, sy: 56 }); Music.sfx('beep');
      await KSAY('PLEASE PLACE THE ITEM IN THE BAGGING AREA.', { speed: 18 }); await w(1300); if (stale()) return;
    } else {
      await KSAY('AN ATTENDANT HAS BEEN NOTIFIED.', { speed: 22 }); await w(1500); if (stale()) return;
      await KSAY('...NO ATTENDANT HAS BEEN FOUND.', { speed: 28 }); await w(1400); if (stale()) return;
    }
    await say(meName(), "I'LL JUST... TAKE IT.", { speed: 28 }); await w(900); if (stale()) return;
    kiosk('PAY ' + Game.fmt2(it.price), false);
    if (!Game.spend(it.price)) {
      kiosk('DECLINED', true);
      await KSAY(`CARD DECLINED. YOU HAVE ${Game.fmt2(State.money)}. PLEASE SEE AN ATTENDANT.`, { speed: 20 }); await w(1800); if (stale()) return;
      await KSAY('(THERE ARE NO ATTENDANTS.)', { speed: 30 }); await w(1200); if (stale()) return;
      served.hidden = true; kiosk('SCAN ITEM', false); busy = false; menu(); return;
    }
    kiosk('PAID', false); await KSAY('THANK YOU FOR SHOPPING AT WEGMANS.', { speed: 22 }); await w(1100); if (stale()) return;
    setVars(served, { sx: 48, sy: 46 }); served.className = 'sh-served eat'; await w(600); if (stale()) return;
    for (let i = 0; i < 3; i++) { Music.sfx('chew'); Game.paintPlayer(me, i % 2 ? {} : { mood: 'yum' }); await w(520); if (stale()) return; }
    served.hidden = true; Game.addWeight(it.lbs); Game.paintPlayer(me, { mood: 'yum' });
    kiosk('ERROR', true); await KSAY('UNEXPECTED CUSTOMER IN THE BAGGING AREA.', { speed: 22 }); await w(1700); if (stale()) return;
    Game.paintPlayer(me, {}); kiosk('SCAN ITEM', false);
    busy = false; menu();
  }
})();
