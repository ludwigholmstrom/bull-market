/* Bull Market — the New York Stock Exchange
 *
 * Pick 5 stocks (long or short) -> TRADE -> watch all 5 prices move for a few
 * seconds -> BULL MARKET (you win money) or BEAR MARKET (no profit).
 *
 * THE RULES
 *   - Each of your picks is "right" with probability RIGHT_ODDS, independently:
 *     a long is right if the price ends up, a short is right if it ends down.
 *   - 3 or more right out of 5 = BULL MARKET.
 *   - With RIGHT_ODDS = 0.555 that happens about 60% of the time
 *     (P(>=3 of 5) = 0.602). Nudge it to make the market kinder or crueller.
 *   - A bull market pays PAY_PER_RIGHT for every right pick, plus a bonus
 *     for a perfect 5/5. A bear market pays nothing (and costs nothing).
 *   - The price paths themselves are random walks that are forced to finish
 *     on the outcome, so they wander and fake you out along the way.
 */
(function () {
  'use strict';

  const { SECTORS, STOCKS, MAX_PICKS } = Stocks;
  const RIGHT_ODDS = 0.555;
  const NEED_RIGHT = 3;
  const PAY_PER_RIGHT = 1000;
  const PERFECT_BONUS = 2500;
  const RUN_MS = 6500;                      // how long the prices "play"
  const POINTS = 80;                        // samples per price path
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (id) => document.getElementById(id);
  const tray = $('tray');
  const slotsEl = $('slots');
  const tradeBtn = $('trade');
  const stocksEl = $('stocks');
  const chipsEl = $('chips');
  const resultEl = $('result');
  const posEl = $('positions');

  const sectorById = Object.fromEntries(SECTORS.map((s) => [s.id, s]));
  const stockByTicker = Object.fromEntries(STOCKS.map((s) => [s.ticker, s]));
  const picks = new Map();                  // ticker -> 'long' | 'short' (in pick order)
  let filter = 'all';
  let running = false, runId = 0;
  let record = { wins: 0, losses: 0 };
  try { record = Object.assign(record, JSON.parse(localStorage.getItem('bullmarket.record') || '{}')); } catch (e) { /* ignore */ }

  // ---------------------------------------------------------------
  // Build the industry chips and stock cards (once)
  // ---------------------------------------------------------------
  const chips = [{ id: 'all', label: 'ALL', color: '#ffffff' }, ...SECTORS].map((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.sector = s.id;
    b.style.setProperty('--sec', s.color);
    b.textContent = s.label;
    b.setAttribute('aria-pressed', String(s.id === 'all'));
    chipsEl.appendChild(b);
    return b;
  });

  const cards = STOCKS.map((s) => {
    const sec = sectorById[s.sector];
    const a = document.createElement('article');
    a.className = 'stock';
    a.dataset.ticker = s.ticker;
    a.dataset.sector = s.sector;
    a.style.setProperty('--sec', sec.color);
    a.innerHTML = `
      <div class="stock-top">
        <canvas class="sector-icon" aria-hidden="true"></canvas>
        <div class="stock-id"><span class="sym">${s.ticker}</span><span class="co">${s.name}</span></div>
      </div>
      <span class="tag">${sec.label}</span>
      <div class="dir">
        <button type="button" class="long" data-dir="long" aria-pressed="false" aria-label="Go long ${s.name} (${s.ticker})">&#9650; LONG</button>
        <button type="button" class="short" data-dir="short" aria-pressed="false" aria-label="Go short ${s.name} (${s.ticker})">&#9660; SHORT</button>
      </div>`;
    Sprites.drawIcon(a.querySelector('.sector-icon'), s.sector, sec.color);
    stocksEl.appendChild(a);
    return { s, el: a, longBtn: a.querySelector('.long'), shortBtn: a.querySelector('.short') };
  });
  Art.drawBuilding($('nyseIcon'), 'nyse');

  // ---------------------------------------------------------------
  // Picking
  // ---------------------------------------------------------------
  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    filter = b.dataset.sector;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    cards.forEach(({ s, el }) => { el.hidden = !(filter === 'all' || s.sector === filter); });
    Music.sfx('select');
  });

  stocksEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-dir]');
    if (!btn || btn.disabled) return;
    setPick(btn.closest('.stock').dataset.ticker, btn.dataset.dir);
  });

  function setPick(ticker, dir) {
    const cur = picks.get(ticker);
    if (cur === dir) { picks.delete(ticker); Music.sfx('drop'); }          // tap again = remove
    else if (cur) { picks.set(ticker, dir); Music.sfx('select'); }          // switch long <-> short
    else if (picks.size < MAX_PICKS) { picks.set(ticker, dir); Music.sfx('pick'); }
    else return;
    render();
  }

  slotsEl.addEventListener('click', (e) => {
    const x = e.target.closest('.slot-x');
    if (!x) return;
    picks.delete(x.dataset.ticker);
    Music.sfx('drop');
    render();
  });

  function render() {
    const full = picks.size >= MAX_PICKS;

    cards.forEach(({ s, el, longBtn, shortBtn }) => {
      const dir = picks.get(s.ticker);
      el.classList.toggle('picked', !!dir);
      el.classList.toggle('is-long', dir === 'long');
      el.classList.toggle('is-short', dir === 'short');
      longBtn.setAttribute('aria-pressed', String(dir === 'long'));
      shortBtn.setAttribute('aria-pressed', String(dir === 'short'));
      const lock = full && !dir;
      longBtn.disabled = shortBtn.disabled = lock;
      el.classList.toggle('locked', lock);
    });

    const entries = [...picks.entries()];
    slotsEl.innerHTML = '';
    for (let i = 0; i < MAX_PICKS; i++) {
      const li = document.createElement('li');
      const hit = entries[i];
      if (hit) {
        const [t, dir] = hit;
        li.className = `slot filled ${dir}`;
        li.innerHTML = `<span class="slot-t">${t}</span>
          <span class="slot-d">${dir === 'long' ? '&#9650; LONG' : '&#9660; SHORT'}</span>
          <button type="button" class="slot-x" data-ticker="${t}" aria-label="Remove ${t}">&times;</button>`;
      } else {
        li.className = 'slot';
        li.innerHTML = `<span class="slot-n">${i + 1}</span>`;
      }
      slotsEl.appendChild(li);
    }

    tradeBtn.disabled = !full;
    tradeBtn.classList.toggle('ready', full);
    tradeBtn.innerHTML = full ? '&#9654; TRADE!' : `PICK ${MAX_PICKS - picks.size} MORE`;
  }

  // ---------------------------------------------------------------
  // Entering / leaving the exchange
  // ---------------------------------------------------------------
  function resetPicks() {
    picks.clear();
    filter = 'all';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.sector === 'all')));
    cards.forEach(({ el }) => { el.hidden = false; });
    render();
  }

  // ---------------------------------------------------------------
  // Kramer — also on the floor, betting his own money, and very sure
  // about it. Tap his speech bubble for another tip.
  // ---------------------------------------------------------------
  const kramerEl = $('kramer'), kramerSays = $('kramerSays');
  // three "it's a lock" tips, then a pile of other Kramer / Seinfeld-isms
  const KRAMER_TIPS = [
    (n) => `IT'S A LOCK, ${n}! IT'S A LOCK!`,
    (n) => `GIDDYUP, ${n}! I'M PUTTING THE WHOLE KITCHEN TABLE ON ${hotTicker()}. IT'S A LOCK!`,
    (n) => `LISTEN, ${n}. LITTLE BUDDY. ${hotTicker()}. IT'S A LOCK.`,
    (n) => `I'M OUT THERE, ${n}, AND I'M LOVING EVERY MINUTE OF IT! THE EXCHANGE FLOOR IS BASICALLY A SITCOM SET!`,
    (n) => `I PUT EVERYTHING INTO VANDELAY INDUSTRIES, ${n}. IMPORT-EXPORT. LATEX, MOSTLY. DON'T ASK.`,
    (n) => `A BEAR MARKET IS LIKE THE SOUP NAZI, ${n}. DO IT WRONG AND IT'S "NO SOUP FOR YOU!"`,
    (n) => `THESE CHARTS ARE MAKING ME THIRSTY, ${n}. SOMEBODY GET ME A BAG OF PRETZELS.`,
    (n) => `YADA YADA YADA, ${n}. YOU BUY, YOU HOLD, YADA YADA YADA, YOU'RE RICH.`,
    (n) => `${n}, THE DIP IS FIRST ON MY LIST OF GRIEVANCES. WE'LL AIR THEM AT FESTIVUS. AROUND THE POLE.`,
    (n) => `BANIA SAYS ${hotTicker()} IS "A HELLUVA STOCK". HE SAYS THAT ABOUT EVERYTHING, ${n}.`,
    (n) => `I'M FUNDING MY COFFEE TABLE BOOK ABOUT COFFEE TABLES WITH THIS ONE, ${n}. IT'S GONNA BE HUGE.`,
    (n) => `JERRY SAYS I'M NOT ALLOWED NEAR A TICKER TAPE, ${n}. JERRY DOESN'T OWN A TICKER TAPE.`,
    (n) => `HEY ${n}, I TOLD NEWMAN ABOUT ${hotTicker()}. HE'S IN. NEWMAN!`,
  ];
  const LOCK_TIPS = 3;                                     // the first three: used when you walk in
  let tipIdx = 0;
  function hotTicker() { const s = Stocks.STOCKS; return s[Math.floor(Math.random() * s.length)].ticker; }
  function kramerSay(fn) {
    kramerSays.innerHTML = '';
    kramerSays.append(fn(Game.state.char.name));
    const hint = document.createElement('small'); hint.textContent = 'KRAMER · TAP FOR ANOTHER TIP'; kramerSays.append(hint);
  }
  function showKramer() {
    kramerEl.hidden = false;
    Game.paintChar($('kramerSprite'), 'kramer', false, 'cheer');
    tipIdx = Math.floor(Math.random() * LOCK_TIPS);        // he always greets you with "it's a lock"
    kramerSay(KRAMER_TIPS[tipIdx]);
    kramerEl.style.animation = 'none'; void kramerEl.offsetWidth; kramerEl.style.animation = '';
    Music.sfx('kramer');
  }
  kramerSays.addEventListener('click', () => {
    // tap for another tip: a random different one (so the "lock" lines are only 3 of 13)
    let next; do { next = Math.floor(Math.random() * KRAMER_TIPS.length); } while (next === tipIdx);
    tipIdx = next; kramerSay(KRAMER_TIPS[tipIdx]); Music.sfx('talk', 0.6);
  });

  Game.register('exchange', {
    enter() { resetPicks(); closeResult(); tray.hidden = false; showKramer(); },
    leave() { runId++; running = false; closeResult(); tray.hidden = true; },
  });
  $('marketBack').addEventListener('click', () => { Music.sfx('drop'); Game.go('map'); });

  function closeResult() {
    resultEl.hidden = true;
    document.documentElement.classList.remove('locked');
  }

  // ---------------------------------------------------------------
  // The trade
  // ---------------------------------------------------------------
  // A made-up but stable starting price, $20 - $480, from the ticker's letters.
  function startPrice(ticker) {
    let h = 7;
    for (const ch of ticker) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    return 20 + (h % 4600) / 10;
  }

  // Random-walk percent path that wanders, then lands exactly on finalPct.
  function makePath(finalPct) {
    const raw = [0];
    let w = 0;
    for (let i = 1; i < POINTS; i++) { w += Math.random() + Math.random() + Math.random() - 1.5; raw.push(w); }
    const endW = raw[POINTS - 1];
    const bridge = raw.map((v, i) => v - (i / (POINTS - 1)) * endW);   // 0 at both ends
    const peak = Math.max(0.001, ...bridge.map(Math.abs));
    const amp = 2 + Math.random() * 3;                                 // wander of 2-5 %
    return bridge.map((v, i) => finalPct * (i / (POINTS - 1)) + (v / peak) * amp);
  }

  function dealPositions() {
    return [...picks.entries()].map(([ticker, dir]) => {
      const right = Math.random() < RIGHT_ODDS;
      const up = (dir === 'long') === right;                          // right long = up, right short = down
      const mag = 2.5 + Math.random() * 9;                            // finishes 2.5 - 11.5 % away
      const pct = makePath((up ? 1 : -1) * mag);
      return { ticker, dir, right, start: startPrice(ticker), pct, final: pct[POINTS - 1] };
    });
  }

  tradeBtn.addEventListener('click', () => {
    if (picks.size < MAX_PICKS || running) return;
    Music.sfx('confirm');
    runTrade();
  });

  function buildCards(positions) {
    posEl.innerHTML = '';
    return positions.map((p) => {
      const a = document.createElement('article');
      a.className = `pos is-${p.dir}`;
      a.innerHTML = `
        <div class="pos-head"><span class="pos-sym">${p.ticker}</span><span class="pos-dir">${p.dir === 'long' ? '&#9650; LONG' : '&#9660; SHORT'}</span></div>
        <canvas class="pos-chart" aria-hidden="true"></canvas>
        <div class="pos-row"><span class="pos-price"></span><span class="pos-pct"></span></div>
        <div class="pos-state">&nbsp;</div>`;
      const cv = a.querySelector('canvas'); cv.width = 72; cv.height = 36;
      posEl.appendChild(a);
      const lo = Math.min(...p.pct, 0), hi = Math.max(...p.pct, 0), pad = (hi - lo) * 0.12 || 1;
      return { p, el: a, cv, g: cv.getContext('2d'), price: a.querySelector('.pos-price'), pctEl: a.querySelector('.pos-pct'), state: a.querySelector('.pos-state'), lo: lo - pad, hi: hi + pad, lastWin: null };
    });
  }

  function drawChart(c, k) {
    const { g, cv, p } = c, W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const yOf = (v) => 2 + Math.round((1 - (v - c.lo) / (c.hi - c.lo)) * (H - 5));
    const y0 = yOf(0);
    g.fillStyle = 'rgba(160,180,255,0.22)';                           // dotted start price
    for (let x = 0; x < W; x += 4) g.fillRect(x, y0, 2, 1);
    const last = Math.min(POINTS - 1, Math.floor(k));
    let prev = null;
    for (let i = 0; i <= last; i++) {
      const x = Math.round(i / (POINTS - 1) * (W - 2)), y = yOf(p.pct[i]), up = p.pct[i] >= 0;
      const a = prev === null ? y : Math.min(prev, y), b = prev === null ? y : Math.max(prev, y);
      g.fillStyle = up ? 'rgba(61,220,132,0.18)' : 'rgba(255,84,104,0.18)';
      g.fillRect(x, Math.min(y, y0), 1, Math.abs(y - y0));            // fill between the line and the start price
      g.fillStyle = up ? '#3ddc84' : '#ff5468';
      g.fillRect(x, a, 1, b - a + 2);
      prev = y;
    }
    const hx = Math.round(last / (POINTS - 1) * (W - 2)), hy = yOf(p.pct[last]);
    g.fillStyle = '#fff'; g.fillRect(Math.max(0, hx - 1), hy - 1, 3, 4);   // head marker
  }

  function paintCard(c, k) {
    const { p } = c, i = Math.min(POINTS - 1, Math.floor(k)), f = k - i;
    const pct = p.pct[i] + ((p.pct[Math.min(POINTS - 1, i + 1)] - p.pct[i]) * f);
    const price = p.start * (1 + pct / 100);
    c.price.textContent = '$' + price.toFixed(2);
    c.pctEl.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%';
    c.pctEl.className = 'pos-pct ' + (pct >= 0 ? 'up' : 'dn');
    const winning = (p.dir === 'long') === (pct >= 0);
    c.el.classList.toggle('win', winning); c.el.classList.toggle('lose', !winning);
    c.state.textContent = winning ? 'YOU ARE WINNING' : 'YOU ARE LOSING';
    c.lastWin = winning;
    drawChart(c, k);
    return winning;
  }

  function runTrade() {
    running = true;
    const id = ++runId;
    const positions = dealPositions();
    const cs = buildCards(positions);

    resultEl.className = 'result';
    resultEl.hidden = false;
    resultEl.scrollTop = 0;
    document.documentElement.classList.add('locked');
    $('resultFx').innerHTML = '';
    $('verdict').hidden = true;
    $('resultStatus').hidden = false;
    $('resultStatus').textContent = 'THE MARKET IS MOVING…';
    $('live').hidden = false;
    $('chant').classList.remove('flash');

    const setLive = (n) => { $('live').innerHTML = `WINNING <b>${n}</b> / ${MAX_PICKS}`; };
    const alive = () => id === runId;

    if (reduceMotion) {
      cs.forEach((c) => paintCard(c, POINTS - 1));
      setLive(cs.filter((c) => c.lastWin).length);
      setTimeout(() => finish(cs, id), 600);
      return;
    }

    const t0 = performance.now();
    let lastTick = -10;
    (function frame(now) {
      if (!alive()) return;
      const p = Math.min(1, (now - t0) / RUN_MS);
      const k = p * (POINTS - 1);
      let winning = 0, mid = 0;
      cs.forEach((c) => { if (paintCard(c, k)) winning++; mid += (c.p.pct[Math.floor(k)] + 12) / 24; });
      setLive(winning);
      if (k - lastTick >= 4) { lastTick = k; Music.sfx('tick', Math.max(0, Math.min(1, mid / cs.length))); }
      if (p < 1) requestAnimationFrame(frame);
      else setTimeout(() => finish(cs, id), 500);
    })(t0);
  }

  // stamp each position right/wrong one by one, then announce the market
  async function finish(cs, id) {
    const alive = () => id === runId;
    $('resultStatus').textContent = 'MARKET CLOSED — CHECKING YOUR PICKS…';
    let rights = 0;
    for (const c of cs) {
      if (!alive()) return;
      await Game.wait(Game.reduceMotion ? 0 : 420);
      if (!alive()) return;
      const ok = c.p.right;
      if (ok) rights++;
      const st = document.createElement('span');
      st.className = 'stamp' + (ok ? '' : ' bad');
      st.textContent = ok ? '✓' : '✗';
      c.el.appendChild(st);
      c.state.textContent = ok ? 'RIGHT!' : 'WRONG';
      c.el.classList.toggle('win', ok); c.el.classList.toggle('lose', !ok);
      Music.sfx('stamp');
      $('live').innerHTML = `RIGHT <b>${rights}</b> / ${MAX_PICKS}`;
    }
    await Game.wait(Game.reduceMotion ? 0 : 700);
    if (!alive()) return;
    running = false;
    reveal(rights, cs);
  }

  async function reveal(rights, cs) {
    const bull = rights >= NEED_RIGHT;
    const id = runId;
    const name = Game.state.char.name;
    resultEl.classList.add('is-' + (bull ? 'bull' : 'bear'));
    $('resultStatus').hidden = true;
    $('live').hidden = true;

    if (bull) record.wins++; else record.losses++;
    try { localStorage.setItem('bullmarket.record', JSON.stringify(record)); } catch (e) { /* ignore */ }

    Game.paintPlayer($('resultSprite'), { mood: bull ? 'yum' : undefined });
    // Kramer weighs in on the result
    let kv = $('verdictKramer');
    if (!kv) { kv = document.createElement('p'); kv.id = 'verdictKramer'; kv.className = 'verdict-kramer'; $('record').after(kv); }
    kv.textContent = bull
      ? `KRAMER: "GIDDYUP! I TOLD YOU, ${name}. I TOLD YOU IT WAS A LOCK!"`
      : `KRAMER: "...HUH. THAT'S NEVER HAPPENED BEFORE. (IT HAS, ACTUALLY.)"`;
    bull ? Sprites.drawBull($('beast')) : Sprites.drawBear($('beast'));
    $('resultTitle').textContent = bull ? 'BULL MARKET!' : 'BEAR MARKET…';
    $('resultSub').textContent = bull ? `YOU WIN, ${name}!  ${rights} / ${MAX_PICKS} RIGHT` : `${rights} / ${MAX_PICKS} RIGHT — YOU NEEDED ${NEED_RIGHT}.`;
    const payout = bull ? rights * PAY_PER_RIGHT + (rights === MAX_PICKS ? PERFECT_BONUS : 0) : 0;
    $('payout').textContent = bull
      ? `PROFIT ${Game.fmt(payout)}${rights === MAX_PICKS ? '  (PERFECT BONUS!)' : ''}`
      : 'NO PROFIT THIS TIME. TRY AGAIN!';
    $('record').textContent = `BULL MARKETS ${record.wins}  ·  BEAR MARKETS ${record.losses}`;

    const chant = $('chant');
    chant.innerHTML = '';
    $('verdict').hidden = false;
    $('verdict').scrollIntoView({ block: 'start', behavior: Game.reduceMotion ? 'auto' : 'smooth' });

    // confetti for a bull market, red rain for a bear
    const fx = $('resultFx');
    const colors = bull ? ['#3ddc84', '#ffd23f', '#ffffff', '#5cf0a0'] : ['#ff5468', '#b3243a', '#ff8090'];
    for (let i = 0; i < (bull ? 46 : 36); i++) {
      const b = document.createElement('span');
      const size = 5 + Math.floor(Math.random() * 3) * 3;
      b.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${bull ? size : size * 3}px;` +
        `background:${colors[i % colors.length]};animation-delay:${(Math.random() * 2.5).toFixed(2)}s;` +
        `animation-duration:${((bull ? 2.6 : 1.3) + Math.random() * 1.6).toFixed(2)}s`;
      fx.appendChild(b);
    }

    // "BULL! BULL! BULL! BULL!"  (or BEAR… x4)
    const word = bull ? 'BULL' : 'BEAR';
    for (let i = 0; i < 4; i++) {
      if (id !== runId) return;
      const s = document.createElement('span');
      s.textContent = word + (bull ? '' : '…');
      chant.appendChild(s);
      Music.sfx('chant', i % 2);
      await Game.wait(Game.reduceMotion ? 0 : (bull ? 300 : 520));
    }
    if (id !== runId) return;
    if (bull) chant.classList.add('flash');
    Music.sfx(bull ? 'win' : 'lose');
    if (bull) { await Game.wait(500); if (id === runId) Game.addMoney(payout); }
    $('again').focus({ preventScroll: true });
  }

  $('again').addEventListener('click', () => { Music.sfx('select'); runId++; resetPicks(); closeResult(); window.scrollTo(0, 0); });
  $('resultMap').addEventListener('click', () => { Music.sfx('drop'); Game.go('map'); });
})();
