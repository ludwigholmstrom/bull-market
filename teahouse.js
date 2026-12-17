/* Bull Market — The Old Teahouse (bubble tea at Cornell)
 *
 * JOHN, a half-Asian man in a green apron, lets you pick a bubble tea:
 * mango milk black tea, green tea blizzard, or starfruit. Pick the starfruit
 * and he yells "SOUR!!!".
 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const wait = Game.wait;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const State = Game.state;

  const dialog = Game.makeDialog($('teaDialog'));
  const john = $('teaJohn'), player = $('teaPlayer'), served = $('teaServed'), shout = $('teaShout'), menu = $('teaMenu');
  Game.fitScene($('sceneTea'), 192);

  const DRINKS = [
    { id: 'mango', name: 'MANGO MILK BLACK TEA', blurb: 'SWEET · CREAMY · EXTRA PEARLS', lbs: 3, price: 4.25,
      line: 'ONE MANGO MILK BLACK TEA, COMING RIGHT UP!',
      after: ["NICE CHOICE! THAT'S MY PERSONAL FAVORITE.", 'THE PEARLS ARE FRESH. I COOKED THEM THIS MORNING.', 'MANGO AND BLACK TEA. TRUST ME, IT WORKS.'] },
    { id: 'blizzard', name: 'GREEN TEA BLIZZARD', blurb: 'ICY · MATCHA · WHIPPED CREAM', lbs: 4, price: 5.75,
      line: 'ONE GREEN TEA BLIZZARD! HOLD ON TO YOUR BRAIN.',
      after: ['COLD, CREAMY, VERY MATCHA. PERFECT FOR ITHACA.', 'WATCH OUT FOR THE BRAIN FREEZE!', 'THAT ONE IS BASICALLY DESSERT. NO REGRETS.'] },
    { id: 'starfruit', name: 'STARFRUIT', blurb: 'FRESH · TANGY · ???', lbs: 1, price: 4.25,
      line: 'STARFRUIT! BOLD. ONE COMING UP.', after: [] },
  ];

  let scene = null, blinkTimer = null, busy = false, epoch = 0, visited = false;

  const drawJohn = (mood, blink) => Sprites.drawCharacter(john, 'john', !!blink, mood);
  const drawPlayer = (mood, blink) => Game.paintPlayer(player, { mood, blink });
  function startBlink() {
    stopBlink();
    if (Game.reduceMotion) return;
    blinkTimer = setInterval(() => {
      if (busy) return;
      drawJohn(undefined, true); drawPlayer(undefined, true);
      setTimeout(() => { if (!busy) { drawJohn(); drawPlayer(); } }, 140);
    }, 3300);
  }
  const stopBlink = () => { clearInterval(blinkTimer); blinkTimer = null; };

  function showMenu() {
    menu.innerHTML = '';
    DRINKS.forEach((d) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tea-opt'; b.dataset.id = d.id;
      b.innerHTML = '<canvas aria-hidden="true"></canvas><span class="tea-t"><b></b><small></small></span><span class="tea-price"></span>';
      b.querySelector('b').textContent = d.name;
      b.querySelector('small').textContent = d.blurb;
      b.querySelector('.tea-price').textContent = Game.fmt2(d.price);
      Art.drawDrink(b.querySelector('canvas'), d.id);
      b.addEventListener('click', () => order(d));
      menu.appendChild(b);
    });
    const leave = document.createElement('button');
    leave.type = 'button'; leave.className = 'ghost tea-leave'; leave.dataset.go = 'ithaca';
    leave.innerHTML = '&#9664; LEAVE THE TEAHOUSE';
    menu.appendChild(leave);
    menu.hidden = false;
  }

  Game.register('teahouse', {
    enter() {
      epoch++; busy = false;
      scene = Art.runScene($('teaBg'), $('teaFg'), 'teahouse');
      drawJohn(); drawPlayer();
      served.hidden = true; shout.hidden = true; menu.hidden = true;
      john.classList.remove('shake'); player.classList.remove('shake');
      startBlink();
      greet();
    },
    leave() { epoch++; if (scene) scene.stop(); stopBlink(); dialog.cancel(); busy = false; },
  });

  async function greet() {
    const me = epoch;
    if (!visited) {
      visited = true;
      await dialog.say('JOHN', "HEY HEY! WELCOME TO THE OLD TEAHOUSE. I'M JOHN."); if (me !== epoch) return;
      await dialog.say('JOHN', 'WHAT CAN I GET YOU? WE HAVE MANGO MILK BLACK TEA, GREEN TEA BLIZZARD... OR STARFRUIT.', { wait: false });
    } else {
      await dialog.say('JOHN', pick(['BACK AGAIN! WHAT WILL IT BE?', 'HEY, MY FAVORITE CUSTOMER! THE USUAL?', 'WELCOME BACK! WHAT CAN I GET YOU?']), { wait: false });
    }
    if (me !== epoch) return;
    showMenu();
  }

  async function order(d) {
    if (busy) return;
    busy = true; menu.hidden = true;
    const me = epoch;
    if (!Game.spend(d.price)) {                                // bubble tea is not free
      await dialog.say('JOHN', `THAT'S ${Game.fmt2(d.price)}. ...YOU ONLY HAVE ${Game.fmt2(State.money)}. GO TRADE SOMETHING AND COME BACK!`, { wait: false }); if (me !== epoch) return;
      busy = false; showMenu(); return;
    }
    Music.sfx('select');
    await dialog.say('JOHN', d.line, { wait: false }); if (me !== epoch) return;
    await wait(Game.reduceMotion ? 0 : 600); if (me !== epoch) return;

    Art.drawDrink(served, d.id);
    served.hidden = false; served.classList.remove('pop'); void served.offsetWidth; served.classList.add('pop');
    Music.sfx('pick');
    await wait(Game.reduceMotion ? 0 : 950); if (me !== epoch) return;

    Music.sfx('sip');
    await wait(Game.reduceMotion ? 0 : 550); if (me !== epoch) return;
    Game.addWeight(d.lbs);                                   // everything you eat or drink adds mass

    if (Game.isRobert()) {
      // Robert's stomach cannot take ANY drink, not even bubble tea
      if (d.id === 'starfruit') { drawJohn('shout'); shout.hidden = false; Music.sfx('sour'); await wait(Game.reduceMotion ? 300 : 900); shout.hidden = true; drawJohn(); }
      await Game.squeal($('sceneTea'), player); if (me !== epoch) return;
      await dialog.say('JOHN', pick(['WHOA! ARE YOU OKAY?! IT WAS JUST TEA!', 'OH NO. IS THAT NORMAL? SHOULD I CALL SOMEONE?', 'MAN, YOUR STOMACH REALLY HATES BUBBLE TEA.'])); if (me !== epoch) return;
    } else if (d.id === 'starfruit') {
      // THE SOUR MOMENT
      drawPlayer('sour'); drawJohn('shout');
      shout.hidden = false; john.classList.add('shake'); player.classList.add('shake');
      Music.sfx('sour');
      await wait(Game.reduceMotion ? 600 : 1800); if (me !== epoch) return;
      shout.hidden = true; john.classList.remove('shake'); player.classList.remove('shake');
      drawJohn();
      await dialog.say('JOHN', "...OOPS. I SHOULD'VE WARNED YOU. STARFRUIT IS VERY SOUR."); if (me !== epoch) return;
    } else {
      drawPlayer('yum'); Music.sfx('arrive');
      await dialog.say('JOHN', pick(d.after)); if (me !== epoch) return;
    }
    drawPlayer();
    served.hidden = true;
    await dialog.say('JOHN', 'ANYTHING ELSE?', { wait: false }); if (me !== epoch) return;
    busy = false;
    showMenu();
  }
})();
