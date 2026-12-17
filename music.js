/* Bull Market — SNES-era chiptune, synthesised live with Web Audio.
 *
 * No audio files. Five original 16-bar loops, one per place:
 *   title     E minor · 168 BPM · Mega Man stage-select drive
 *   map       G major · 150 BPM · bouncy TMNT/Sonic overworld march
 *   exchange  A minor · 176 BPM · frantic 16th-note bass, trading-floor panic
 *   llenroc   F major · 124 BPM · swung party groove, four-on-the-floor
 *   teahouse  D major ·  98 BPM · plucky pentatonic chill with a soft shaker
 * v1.1 adds:
 *   ithaca    A major · 132 BPM · sunny campus folk-chiptune (Ithaca map)
 *   becker    C major · 108 BPM · swung jazzy common room (Carl Becker House)
 *   closet    C major ·  92 BPM · bossa-nova elevator muzak (janitor closet)
 *   flush     D minor · 120 BPM · pizzicato card-game tension
 *   farmers   G major · 140 BPM · bluegrass banjo rolls (farmers market)
 *   wegmans   E minor · 112 BPM · slap-bass supermarket funk
 *   noyes     A minor · 138 BPM · driving gym/basketball rock
 *   libe      B minor→D · 126 BPM · bell-arp snow-day sledding
 *   kart      C→D major · 170 BPM · Rainbow-Road rush with a key change
 *   bathroom  G minor ·  70 BPM · woozy swaying lullaby
 *   morning   C major ·  80 BPM · sour, hungover, headache kick
 *
 * Each song is just data: chord per bar, a melody string per bar (16 sixteenth-
 * steps), a bass pattern, an arpeggio pattern and a drum function. Voices:
 * pulse-wave lead (12.5 / 25 / 50% duty), triangle bass, noise drums, slapback echo.
 *
 * Browsers only allow audio after a tap/click, so Music.start() is called from
 * the first user gesture (see main.js). Music.play('map') etc. switches songs
 * with a quick crossfade; it is remembered if audio hasn't started yet.
 *
 * API: start · unlock · play(name) · track() · toggle · setMuted · sfx(name, arg)
 */
(function (global) {
  'use strict';

  const LOOKAHEAD = 0.3;             // seconds scheduled ahead
  const MASTER_VOL = 0.5;

  // ---------- music theory helpers ----------
  const MIN = [0, 3, 7, 12], MAJ = [0, 4, 7, 12], MAJ7 = [0, 4, 7, 11], DOM7 = [0, 4, 7, 10];
  // chord -> [bass root (midi), intervals for arpeggio / stabs]
  const CH = {
    Em: [40, MIN], C: [36, MAJ], D: [38, MAJ], B: [35, MAJ], Am: [45, MIN], G: [43, MAJ],
    F: [41, MAJ], Dm: [38, MIN], E: [40, MAJ], Bb: [46, MAJ], Gm: [43, MIN], Bm: [47, MIN],
    // v1.1
    A: [45, MAJ], 'F#m': [42, MIN], Cm: [36, MIN], Eb: [39, MAJ],
    Cmaj7: [36, MAJ7], Fmaj7: [41, MAJ7], G7: [43, DOM7], A7: [45, DOM7],
  };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (name) => {
    const m = /^([A-G])(#|b)?(\d)$/.exec(name);
    return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const N = null;

  // ---------- the songs ----------
  const SONGS = {
    // ---- title / character select (the original Mega Man-style theme) ----
    title: {
      bpm: 168, gain: 1,
      prog: ['Em', 'C', 'D', 'Em', 'Em', 'C', 'D', 'B', 'Am', 'G', 'D', 'Em', 'Am', 'G', 'B', 'B'],
      melody: [
        'E5 - - G5 - - B5 - E6 - - D6 - B5 - -',
        'C6 - - B5 - - G5 - E5 - G5 - C6 - - .',
        'D6 - - C6 - - A5 - F#5 - A5 - D6 - - .',
        'E6 - D6 - B5 - G5 - B5 - E6 - - - - .',
        'G6 - - F#6 - - E6 - D6 - E6 - B5 - - .',
        'C6 - E6 - G6 - - - E6 - C6 - G5 - - .',
        'A5 - D6 - F#6 - - - A6 - F#6 - D6 - - .',
        'D#6 - F#6 - B6 - - - A6 - F#6 - D#6 - - .',
        'A5 - C6 - E6 - - E6 D6 - C6 - A5 - - .',
        'B5 - D6 - G6 - - G6 F#6 - D6 - B5 - - .',
        'A5 - D6 - F#6 - - F#6 E6 - D6 - A5 - - .',
        'G5 - B5 - E6 - - - D6 - B5 - G5 - E5 -',
        'C6 C6 - E6 - A6 - - G6 - E6 - C6 - - .',
        'D6 D6 - G6 - B6 - - A6 - G6 - D6 - - .',
        'F#6 - D#6 - B5 - F#5 - B5 - D#6 - F#6 - - .',
        'B5 B5 . B5 . B5 D#6 F#6 B6 - - - - - . .',
      ],
      lead: { wave: '25', vol: 0.16, sustain: 0.75, decay: 0.08, rel: 0.05, lp: 6500, vib: true },
      bass: { pat: [0, N, 0, N, 12, N, 0, N, 0, N, 0, N, 12, N, 7, N], len: 1.7, vol: 0.4 },
      arp:  { pat: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3], wave: '125', vol: 0.04, len: 0.85, oct: 24, lp: 4500 },
      echo: { steps: 3, gain: 0.2, fb: 0.3 },
      drums(bar, e, t) {
        const second = bar >= 8, fill = bar % 8 === 7;
        if ((second ? [0, 4, 8, 12, 14] : [0, 8, 10]).includes(e)) kick(t);
        if (e === 4 || (e === 12 && !fill)) snare(t);
        if (fill && e >= 12) snare(t);
        if (fill && bar === 15 && e >= 8 && e < 12 && e % 2 === 0) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        if (e % 2 === 0) hat(t, e === 14 && !fill); else if (second) hat(t, false);
      },
    },

    // ---- the New York State map: a bouncy overworld march ----
    map: {
      bpm: 150, gain: 1,
      prog: ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'C', 'G', 'Am', 'D', 'C', 'G', 'D', 'G'],
      melody: [
        'D5 - G5 - B5 - - D6 - - B5 - G5 - - .',
        'A5 - - F#5 - A5 - D6 - - C#6 - A5 - - .',
        'G5 - B5 - E6 - - D6 - B5 - G5 - - - .',
        'C6 - - B5 - A5 - G5 - - E5 - G5 - - .',
        'D5 - G5 - B5 - - D6 - - E6 - D6 - B5 -',
        'A5 - - D6 - - F#6 - E6 - D6 - A5 - - .',
        'E6 - - D6 - C6 - - G5 - C6 - E6 - - .',
        'D6 - C#6 - D6 - A5 - F#5 - A5 - D6 - - .',
        'E6 - - G6 - - E6 - C6 - - E6 - G6 - -',
        'B5 - D6 - G6 - - F#6 - D6 - B5 - - - .',
        'A5 - C6 - E6 - - A6 - - G6 - E6 - C6 -',
        'F#6 - - A6 - - F#6 - D6 - - A5 - F#5 - .',
        'G6 - E6 - C6 - - E6 - G6 - E6 - - - .',
        'D6 - G6 - B6 - - A6 - G6 - D6 - B5 - .',
        'A5 A5 - D6 - F#6 - - A6 - F#6 - D6 - - .',
        'G5 - B5 - D6 - G6 - - - - - - - . .',
      ],
      lead: { wave: '25', vol: 0.15, sustain: 0.7, decay: 0.08, rel: 0.05, lp: 6500, vib: true },
      bass: { pat: [0, N, 7, N, 12, N, 7, N, 0, N, 7, N, 12, N, 7, N], len: 1.5, vol: 0.38 },
      arp:  { pat: [N, N, 1, N, N, N, 2, N, N, N, 1, N, N, N, 2, N], wave: '125', vol: 0.055, len: 0.6, oct: 24, lp: 5000 },
      echo: { steps: 3, gain: 0.18, fb: 0.28 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if (e === 0 || e === 8 || (e === 6 && bar % 2)) kick(t);
        if (e === 4 || (e === 12 && !fill)) snare(t);
        if (fill && e >= 12) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        if (e % 4 === 2) hat(t, false);
        if (e % 4 === 0 && e) hat(t, e === 8 && bar % 4 === 3);
      },
    },

    // ---- New York Stock Exchange: frantic, driving ----
    exchange: {
      bpm: 176, gain: 0.95,
      prog: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'E', 'Dm', 'Dm', 'Am', 'Am', 'F', 'G', 'E', 'E'],
      melody: [
        'A5 . A5 C6 . E6 - - D6 - C6 - A5 - - .',
        'A5 . A5 C6 . E6 - - G6 - E6 - C6 - - .',
        'F5 . F5 A5 . C6 - - A5 - F5 - A5 - - .',
        'G5 . G5 B5 . D6 - - G6 - D6 - B5 - - .',
        'E6 - - E6 . D6 C6 - D6 - E6 - A6 - - .',
        'A6 - G6 - E6 - - C6 - E6 - A5 - - - .',
        'C6 - A5 - F5 - A5 - C6 - F6 - - E6 D6 -',
        'B5 - G#5 - E5 - G#5 - B5 - E6 - - - - .',
        'D6 . D6 F6 . A6 - - G6 - F6 - D6 - - .',
        'F6 - E6 - D6 - - A5 - D6 - F6 - A6 - -',
        'E6 . E6 A6 . G6 - - E6 - C6 - A5 - - .',
        'C6 - E6 - A6 - - E6 - C6 - A5 - - - .',
        'F6 - E6 - C6 - A5 - C6 - F6 - A6 - - .',
        'G6 - F6 - D6 - B5 - D6 - G6 - B6 - - .',
        'G#5 - B5 - E6 - G#6 - E6 - B5 - G#5 - - .',
        'B5 B5 . B5 . B5 G#5 B5 E6 - - - - - . .',
      ],
      lead: { wave: '25', vol: 0.15, sustain: 0.7, decay: 0.06, rel: 0.04, lp: 7000, vib: true },
      bass: { pat: [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 7, 7, 12, 7], len: 0.8, vol: 0.36 },
      arp:  { pat: [0, N, 1, N, 2, N, 3, N, 2, N, 1, N, 2, N, 3, N], wave: '125', vol: 0.04, len: 0.7, oct: 24, lp: 4500 },
      echo: { steps: 3, gain: 0.15, fb: 0.25 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if ([0, 4, 8, 12].includes(e) || (e === 14 && bar % 2)) kick(t);
        if (e === 4 || e === 12) snare(t);
        if (fill && e >= 8) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        hat(t, e === 14 && !fill);
      },
    },

    // ---- Llenroc: swung party groove ----
    llenroc: {
      bpm: 124, gain: 1, swing: 0.55,
      prog: ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Gm', 'C', 'Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'F'],
      melody: [
        'C6 - . C6 A5 - F5 - A5 - C6 - F6 - - .',
        'D6 - . D6 A5 - F5 - A5 - D6 - F6 - E6 D6',
        'D6 - . D6 F6 - D6 - Bb5 - D6 - F6 - - .',
        'E6 - D6 - C6 - G5 - C6 - E6 - G6 - - .',
        'A6 - . A6 G6 - F6 - C6 - A5 - C6 - - .',
        'F6 - E6 - D6 - A5 - D6 - F6 - A6 - - .',
        'G6 - . F6 D6 - Bb5 - G5 - Bb5 - D6 - - .',
        'G5 G5 . G5 C6 - E6 - G6 - E6 - C6 - - .',
        'F6 - . F6 D6 - Bb5 - D6 - F6 - Bb6 - - .',
        'G6 - . G6 E6 - C6 - E6 - G6 - C6 - - .',
        'E6 - C6 - A5 - C6 - E6 - A6 - E6 - - .',
        'D6 - F6 - A6 - . A6 G6 - F6 - D6 - - .',
        'D6 - F6 - Bb6 - . Bb6 A6 - F6 - D6 - - .',
        'E6 - G6 - C6 - E6 - G6 - E6 - D6 - C6 .',
        'A5 - C6 - F6 - A6 - . A6 G6 - F6 - - .',
        'C6 C6 . C6 . A5 C6 F6 - - - - - - . .',
      ],
      lead: { wave: '50', vol: 0.12, sustain: 0.6, decay: 0.1, rel: 0.05, lp: 5200, vib: false },
      bass: { pat: [0, N, 12, N, 0, N, 7, N, 0, N, 12, N, 0, 12, 7, N], len: 1.2, vol: 0.4 },
      arp:  { pat: [N, N, 1, N, N, N, 2, N, N, N, 1, N, N, N, 3, N], wave: '25', vol: 0.06, len: 0.5, oct: 24, lp: 4200 },
      echo: { steps: 3, gain: 0.2, fb: 0.3 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if (e % 4 === 0) kick(t);
        if (e === 4 || (e === 12 && !fill)) snare(t);
        if (fill && e >= 12) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        if (e % 4 === 2) hat(t, true);
        else if (e % 4 === 0 && e) hat(t, false);
        if (bar >= 8 && e % 4 === 1) shaker(t, 0.8);
      },
    },

    // ---- The Old Teahouse: plucky pentatonic chill ----
    teahouse: {
      bpm: 98, gain: 1.1,
      prog: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'A', 'G', 'D', 'Em', 'A', 'G', 'A', 'D', 'D'],
      melody: [
        'A5 - - F#5 - - A5 - D6 - - - - - . .',
        'B5 - - D6 - - F#6 - D6 - - B5 - - - .',
        'B5 - - G5 - - B5 - D6 - - B5 - A5 - .',
        'A5 - - C#6 - - E6 - - - C#6 - A5 - - .',
        'F#6 - - E6 - - D6 - A5 - - F#5 - - - .',
        'D6 - - B5 - - F#5 - B5 - - D6 - - - .',
        'E6 - - D6 - - B5 - G5 - - B5 - D6 - .',
        'C#6 - - A5 - E5 - A5 - - C#6 - E6 - . .',
        'D6 - - B5 - - D6 - G6 - - - D6 - - .',
        'A6 - - F#6 - - D6 - F#6 - - A6 - - - .',
        'G6 - - E6 - - B5 - E6 - - G6 - F#6 E6 -',
        'E6 - - C#6 - - A5 - C#6 - - E6 - - - .',
        'D6 - B5 - G5 - B5 - D6 - G6 - B6 - - .',
        'A5 - C#6 - E6 - A6 - E6 - C#6 - A5 - - .',
        'F#6 - - D6 - - A5 - D6 - - F#6 - - - .',
        'D6 - - - - - - - . . . . . . . .',
      ],
      lead: { wave: '25', vol: 0.15, sustain: 0.18, decay: 0.32, rel: 0.12, lp: 5000, vib: false },
      bass: { pat: [0, N, N, N, 7, N, N, N, 0, N, N, N, 7, N, 12, N], len: 3, vol: 0.42 },
      arp:  { pat: [0, N, 2, N, 1, N, 3, N, 0, N, 2, N, 1, N, 3, N], wave: '125', vol: 0.032, len: 1.4, oct: 24, lp: 3800 },
      echo: { steps: 3, gain: 0.26, fb: 0.36 },
      drums(bar, e, t) {
        if (e === 0 || (e === 8 && bar % 2)) kick(t, 0.5);
        if (e === 4 || e === 12) rim(t);
        if (e % 2 === 0) shaker(t, e % 4 === 0 ? 1 : 0.6);
      },
    },

    // =====================================================================
    //  v1.1 — Ithaca, Cornell and friends
    // =====================================================================

    // ---- Ithaca map: bright, walkable campus-quad folk-chiptune (A major) ----
    ithaca: {
      bpm: 132, gain: 1,
      prog: ['A', 'D', 'A', 'E', 'A', 'D', 'F#m', 'E', 'D', 'A', 'E', 'A', 'D', 'E', 'A', 'E'],
      melody: [
        'E6 - . C#6 - . A5 - C#6 - E6 - A6 - - .',
        'F#6 - . D6 - . A5 - D6 - F#6 - A6 - E6 D6',
        'C#6 - E6 - A6 - - . A6 - G#6 - E6 - C#6 -',
        'B5 - D6 - E6 - - . D6 - C#6 - B5 - - .',
        'E6 - . C#6 - . A5 - C#6 - E6 - A6 - B6 -',
        'A6 - F#6 - D6 - . F#6 - A6 - D6 - F#6 - -',
        'C#6 - . F#6 - A6 - . A6 - G#6 - F#6 - C#6 -',
        'B5 - . D6 - E6 - G#6 - E6 - D6 - B5 - -',
        'A5 - D6 - F#6 - A6 - F#6 - D6 - A5 - . .',
        'A5 - C#6 - E6 - A6 - E6 - C#6 - A5 - . .',
        'G#5 - B5 - E6 - G#6 - E6 - B5 - G#5 - . .',
        'A5 . A5 C#6 . E6 - - A6 - - . E6 - C#6 -',
        'F#6 - - D6 F#6 - A6 - - . F#6 - D6 - A5 -',
        'G#6 - - E6 G#6 - B6 - - . G#6 - E6 - B5 -',
        'A6 - E6 - C#6 - E6 - A6 - - - E6 - C#6 -',
        'B5 - D6 - E6 - - . B5 - D6 - E6 - - .',
      ],
      lead: { wave: '25', vol: 0.15, sustain: 0.7, decay: 0.08, rel: 0.05, lp: 6500, vib: true },
      bass: { pat: [0, N, 7, N, 0, N, 7, N, 0, N, 7, N, 12, N, 7, N], len: 1.3, vol: 0.38 },
      arp:  { pat: [N, N, 1, N, 2, N, 1, N, N, N, 1, N, 2, N, 1, N], wave: '125', vol: 0.05, len: 0.5, oct: 24, lp: 5000 },
      echo: { steps: 3, gain: 0.18, fb: 0.28 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if (e === 0 || e === 8 || (e === 10 && bar % 2)) kick(t);
        if (e === 4 || (e === 12 && !fill)) snare(t);
        if (fill && e >= 12) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        if (e % 4 === 2) hat(t, false);
        if (e % 4 === 1) shaker(t, 0.6);
        if (e === 12 && bar % 4 === 3) hat(t, true);
      },
    },

    // ---- Carl Becker House: cozy common-room, swung jazzy C major ----
    becker: {
      bpm: 108, gain: 1.05, swing: 0.5,
      prog: ['Cmaj7', 'Am', 'Dm', 'G7', 'Cmaj7', 'Am', 'Fmaj7', 'G7', 'Em', 'A7', 'Dm', 'G7', 'Fmaj7', 'Em', 'Dm', 'Cmaj7'],
      melody: [
        'E6 - . D6 C6 - . G5 - . E5 - G5 - - .',
        'A5 - . C6 - E6 - . D6 - C6 - A5 - - .',
        'D6 - . F6 - A6 - . G6 - F6 - D6 - - .',
        'G5 - B5 - D6 - F6 - E6 - D6 - B5 - - .',
        'E6 - . G6 - E6 - . D6 - B5 - C6 - - .',
        'C6 - . E6 - A6 - . G6 - E6 - C6 - - .',
        'A5 - . C6 - F6 - . E6 - C6 - A5 - - .',
        'B5 - D6 - G6 - . F6 - D6 - B5 - G5 - -',
        'G5 - B5 - E6 - . D6 - B5 - G5 - - - .',
        'A5 - C#6 - E6 - G6 - E6 - C#6 - A5 - - .',
        'F6 - . A6 - F6 - . D6 - F6 - A5 - D6 -',
        'G6 - F6 - D6 - B5 - D6 - F6 - G6 - - .',
        'C6 - A5 - F5 - A5 - C6 - E6 - F6 - - .',
        'E6 - D6 - B5 - G5 - B5 - D6 - E6 - - .',
        'D6 - F6 - A6 - . G6 - F6 - E6 - D6 - -',
        'C6 - . E6 - G6 - E6 - C6 - G5 - E5 - -',
      ],
      lead: { wave: '50', vol: 0.12, sustain: 0.65, decay: 0.15, rel: 0.08, lp: 4600, vib: true },
      bass: { pat: [0, N, N, N, 7, N, N, N, 12, N, N, N, 7, N, N, N], len: 2.4, vol: 0.4 },
      arp:  { pat: [N, N, 1, N, N, N, 2, N, N, N, 1, N, N, N, 3, N], wave: '25', vol: 0.04, len: 1.2, oct: 24, lp: 3600 },
      echo: { steps: 3, gain: 0.24, fb: 0.33 },
      drums(bar, e, t) {
        if (e === 0 || (e === 8 && bar % 2)) kick(t, 0.5);
        if (e === 4 || e === 12) rim(t);
        if (e % 2 === 0) shaker(t, e % 4 === 0 ? 0.9 : 0.5);
      },
    },

    // ---- Janitor closet: gloriously bland bossa-nova muzak ----
    closet: {
      bpm: 92, gain: 1.1,
      prog: ['Cmaj7', 'A7', 'Dm', 'G7', 'Em', 'Fmaj7', 'G7', 'Cmaj7'],
      melody: [
        'E5 - - G5 - - B5 - - A5 - - G5 - . .',
        'E5 - - A5 - - C#6 - - B5 - - A5 - . .',
        'D6 - - C6 - - A5 - - F5 - - A5 - . .',
        'B5 - - D6 - - F6 - - E6 - - D6 - . .',
        'G5 - - B5 - - E6 - - D6 - - B5 - . .',
        'A5 - - C6 - - E6 - - F6 - - E6 - . .',
        'D6 - - B5 - - G5 - - A5 - - B5 - . .',
        'C6 - - E6 - - G6 - - E6 - - C6 - - -',
      ],
      lead: { wave: '50', vol: 0.1, sustain: 0.8, decay: 0.2, rel: 0.15, lp: 3200, vib: true },
      bass: { pat: [0, N, N, N, N, N, 7, N, 0, N, N, N, N, N, 7, N], len: 2.5, vol: 0.42 },
      arp:  { pat: [1, N, N, 2, N, N, 1, N, N, N, 2, N, 1, N, N, N], wave: '125', vol: 0.04, len: 0.9, oct: 24, lp: 3400 },
      echo: { steps: 3, gain: 0.22, fb: 0.3 },
      drums(bar, e, t) {
        if (e === 0 || e === 6 || e === 8 || e === 14) kick(t, 0.35);
        if (e === 0 || e === 3 || e === 6 || e === 10 || e === 12) rim(t);
        if (e % 2 === 0) shaker(t, 0.5);
      },
    },

    // ---- Flush (cards at Becker): pizzicato, D minor, tense but playful ----
    flush: {
      bpm: 120, gain: 1,
      prog: ['Dm', 'Dm', 'Gm', 'A', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'Dm', 'A', 'Dm', 'Bb', 'Gm', 'A', 'A'],
      melody: [
        'D5 . F5 . A5 . F5 . D5 . F5 . A5 . D6 .',
        'F6 . E6 . D6 . A5 . C6 . D6 . . . . .',
        'G5 . Bb5 . D6 . Bb5 . G5 . Bb5 . D6 . G6 .',
        'E6 . C#6 . A5 . C#6 . E6 . A6 . . . E6 .',
        'D6 . D6 . F6 . D6 . A5 . D6 . F6 . A6 .',
        'Bb5 . D6 . F6 . D6 . Bb5 . D6 . F6 . Bb6 .',
        'A5 . C#6 . E6 . C#6 . A5 . C#6 . E6 . G6 .',
        'F6 . E6 . D6 . . . D6 . D6 . . . . .',
        'G5 . G5 Bb5 . D6 . Bb5 . G5 . . . D5 . .',
        'A5 . D6 . F6 . A6 . F6 . D6 . A5 . F5 .',
        'C#6 . E6 . A6 . E6 . C#6 . E6 . A5 . . .',
        'D6 . . A5 D6 . . A5 D6 . F6 . A6 . . .',
        'D6 . F6 . Bb6 . F6 . D6 . F6 . Bb5 . D6 .',
        'Bb5 . D6 . G6 . D6 . Bb5 . D6 . G5 . Bb5 .',
        'E6 . A6 . E6 . C#6 . A5 . C#6 . E6 . . .',
        'A5 . C#6 . E6 . A6 . E6 . C#6 . A5 . . .',
      ],
      lead: { wave: '25', vol: 0.15, sustain: 0.08, decay: 0.1, rel: 0.03, lp: 6000, vib: false },
      bass: { pat: [0, N, N, 0, N, N, 7, N, 0, N, N, 0, N, N, 7, N], len: 0.8, vol: 0.36 },
      arp:  { pat: [N, 1, N, N, N, 2, N, N, N, 1, N, N, N, 3, N, N], wave: '125', vol: 0.035, len: 0.5, oct: 24, lp: 4200 },
      echo: { steps: 3, gain: 0.16, fb: 0.26 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if (e === 0 || e === 8) kick(t, 0.45);
        if (e === 4 || e === 12) rim(t);
        if (e % 4 === 2) hat(t, false);
        if (fill && e >= 12 && e % 2 === 0) snare(t);
      },
    },

    // ---- Farmers market: hoedown banjo rolls, G major ----
    farmers: {
      bpm: 140, gain: 1,
      prog: ['G', 'G', 'C', 'D', 'G', 'Em', 'C', 'D', 'C', 'G', 'D', 'G', 'C', 'Em', 'D', 'D'],
      melody: [
        'G5 B5 D6 B5 G5 B5 D6 B5 G5 B5 D6 G6 D6 B5 G5 .',
        'D6 G6 B6 G6 D6 G6 B6 G6 A6 G6 E6 D6 B5 A5 G5 .',
        'E6 C6 G5 C6 E6 C6 G5 C6 E6 G6 E6 C6 G5 C6 E6 .',
        'D6 A5 F#5 A5 D6 A5 F#5 A5 C6 B5 A5 F#5 D5 F#5 A5 .',
        'G5 B5 D6 B5 G5 B5 D6 B5 G6 D6 B5 D6 G6 - - .',
        'E6 B5 G5 B5 E6 B5 G5 B5 E6 G6 B6 G6 E6 B5 G5 .',
        'C6 E6 G6 E6 C6 E6 G6 E6 A6 G6 E6 C6 G5 E5 G5 .',
        'A5 D6 F#6 D6 A5 D6 F#6 D6 A6 F#6 D6 A5 F#5 A5 D6 .',
        'G6 E6 C6 E6 G6 E6 C6 E6 G6 - E6 - C6 - E6 .',
        'B5 D6 G6 D6 B5 D6 G6 D6 B6 - G6 - D6 - B5 .',
        'A5 D6 F#6 D6 A5 D6 F#6 D6 A6 - F#6 - D6 - A5 .',
        'G6 - - D6 B5 D6 G6 - - B5 D6 G6 - - - .',
        'E6 G6 C7 G6 E6 G6 C7 G6 B6 G6 E6 C6 G5 C6 E6 .',
        'B5 E6 G6 E6 B5 E6 G6 E6 B6 G6 E6 B5 G5 B5 E6 .',
        'A5 D6 F#6 A6 F#6 D6 A5 D6 F#6 A6 F#6 D6 C6 A5 F#5 .',
        'D6 - - A5 D6 - - A5 D6 - F#5 A5 D6 - - .',
      ],
      lead: { wave: '25', vol: 0.14, sustain: 0.08, decay: 0.09, rel: 0.03, lp: 6500, vib: false },
      bass: { pat: [0, N, N, N, 7, N, N, 7, 0, N, N, N, 7, N, 12, N], len: 1.0, vol: 0.38 },
      arp:  { pat: [N, N, N, N, 1, N, N, N, N, N, N, N, 2, N, N, N], wave: '25', vol: 0.05, len: 0.45, oct: 24, lp: 5000 },
      echo: { steps: 2, gain: 0.12, fb: 0.2 },
      drums(bar, e, t) {
        if (e === 0 || e === 8) kick(t, 0.8);
        if (e === 4 || e === 12) snare(t);
        if (e % 2 === 0) hat(t, false);
        if (bar % 8 === 7 && e >= 12) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
      },
    },

    // ---- Wegmans: supermarket funk, E minor with a major-lift chorus ----
    wegmans: {
      bpm: 112, gain: 1,
      prog: ['Em', 'Em', 'Am', 'Am', 'Em', 'Em', 'D', 'B', 'C', 'G', 'D', 'Em', 'C', 'G', 'Am', 'B'],
      melody: [
        'E5 . . G5 . A5 . . B5 . A5 G5 . E5 . .',
        'G5 . . B5 . D6 . . B5 . A5 . G5 . E5 .',
        'A5 . . C6 . E6 . . C6 . B5 A5 . E5 . .',
        'C6 . B5 . A5 . . . E5 . A5 . C6 . . .',
        'E5 . . G5 . A5 . . B5 . D6 E6 . D6 . .',
        'E6 . D6 . B5 . . G5 . B5 . D6 . E6 . .',
        'D6 . . F#6 . A6 . . F#6 . D6 . A5 . F#5 .',
        'B5 . D#6 . F#6 . . D#6 . B5 . . F#5 . . .',
        'G5 - E6 - D6 - C6 - D6 - E6 - G6 - - .',
        'B5 - D6 - G6 - F#6 - D6 - B5 - D6 - - .',
        'A5 - D6 - F#6 - A6 - F#6 - D6 - A5 - - .',
        'G5 - B5 - E6 - G6 - E6 - B5 - G5 - - .',
        'E6 - G6 - C7 - B6 - G6 - E6 - C6 - - .',
        'D6 - G6 - B6 - A6 - G6 - D6 - B5 - - .',
        'C6 - E6 - A6 - G6 - E6 - C6 - A5 - - .',
        'B5 . D#6 . F#6 . B6 - - . F#6 . D#6 . B5 .',
      ],
      lead: { wave: '25', vol: 0.13, sustain: 0.4, decay: 0.08, rel: 0.04, lp: 5200, vib: false },
      bass: { pat: [0, N, N, 0, N, 12, N, N, 0, N, 7, N, N, 0, 5, N], len: 0.55, vol: 0.42 },
      arp:  { pat: [N, N, 1, N, N, N, N, 2, N, N, 1, N, N, N, N, N], wave: '125', vol: 0.05, len: 0.4, oct: 24, lp: 4500 },
      echo: { steps: 3, gain: 0.15, fb: 0.25 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if (e === 0 || e === 6 || e === 8 || e === 11) kick(t);
        if (e === 4 || (e === 12 && !fill)) snare(t);
        if (fill && e >= 12) snare(t);
        if (e % 2 === 0) hat(t, e === 14); else if (bar >= 8) shaker(t, 0.7);
        if (e === 0 && bar % 8 === 0) crash(t);
      },
    },

    // ---- Noyes: gym / basketball, driving A-minor rock with a triumphant chorus ----
    noyes: {
      bpm: 138, gain: 1,
      prog: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'E', 'C', 'G', 'Am', 'F', 'C', 'G', 'F', 'E'],
      melody: [
        'A5 - A5 C6 - E6 - . D6 - C6 - A5 - . .',
        'A5 - A5 C6 - E6 - . A6 - G6 - E6 - . .',
        'F5 - F5 A5 - C6 - . F6 - E6 - C6 - . .',
        'G5 - G5 B5 - D6 - . G6 - F6 - D6 - B5 .',
        'E6 - - C6 E6 - A6 - . G6 - E6 - C6 - .',
        'A6 - - E6 A6 - C7 - . B6 - A6 - E6 - .',
        'A6 - - F6 A6 - C7 - . A6 - F6 - C6 - .',
        'B5 - - G#5 B5 - E6 - . D6 - B5 - G#5 - .',
        'G5 - C6 - E6 - G6 - - - E6 - C6 - - .',
        'B5 - D6 - G6 - B6 - - - G6 - D6 - - .',
        'C6 - E6 - A6 - C7 - - - A6 - E6 - - .',
        'A5 - C6 - F6 - A6 - - - F6 - C6 - - .',
        'G6 - - E6 G6 - C7 - - - G6 - E6 - - .',
        'D6 - - B5 D6 - G6 - - - D6 - B5 - - .',
        'F6 - A6 - C7 - A6 - F6 - E6 - C6 - - .',
        'G#5 - B5 - E6 - G#6 - B6 - G#6 - E6 - - .',
      ],
      lead: { wave: '25', vol: 0.15, sustain: 0.7, decay: 0.08, rel: 0.05, lp: 6500, vib: true },
      bass: { pat: [0, N, 0, N, 0, N, 0, N, 0, N, 0, N, 0, N, 12, N], len: 0.9, vol: 0.38 },
      arp:  { pat: [N, N, 2, N, N, N, 2, N, N, N, 2, N, N, N, 3, N], wave: '50', vol: 0.05, len: 0.7, oct: 12, lp: 3800 },
      echo: { steps: 3, gain: 0.15, fb: 0.25 },
      drums(bar, e, t) {
        const fill = bar % 4 === 3;
        if (e === 0 || e === 8 || e === 10 || (e === 6 && bar % 2)) kick(t);
        if (e === 4 || e === 12) snare(t);
        if (fill && e >= 13) tom(t, 230 - (e - 13) * 45);
        if (e === 0 && bar % 4 === 0) crash(t);
        if (e % 2 === 0) hat(t, e === 14 && !fill);
      },
    },

    // ---- Libe Slope: snowy sledding, bell arpeggios, B minor -> D major lift ----
    libe: {
      bpm: 126, gain: 1,
      prog: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'F#m', 'A', 'D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A'],
      melody: [
        'F#6 - - D6 - B5 - . D6 - F#6 - B6 - A6 F#6',
        'G6 - - D6 - B5 - . D6 - G6 - B6 - A6 G6',
        'A6 - F#6 - D6 - . A5 - D6 - F#6 - A6 - .',
        'E6 - C#6 - A5 - . C#6 - E6 - A6 - E6 - .',
        'B5 - D6 - F#6 - B6 - - - A6 - F#6 - D6 .',
        'B5 - D6 - G6 - B6 - - - A6 - G6 - D6 .',
        'C#6 - F#6 - A6 - C#7 - - - A6 - F#6 - C#6 .',
        'E6 - A6 - E6 - C#6 - E6 - A6 - . A6 B6 C#7',
        'A6 - - F#6 A6 - D6 - F#6 - A6 - - - . .',
        'E6 - - C#6 E6 - A5 - C#6 - E6 - - - . .',
        'F#6 - - D6 F#6 - B5 - D6 - F#6 - - - . .',
        'D6 - - B5 D6 - G5 - B5 - D6 - - - . .',
        'F#6 - A6 - D6 - F#6 - A6 - F#6 - D6 - A5 -',
        'E6 - A6 - C#6 - E6 - A6 - E6 - C#6 - A5 -',
        'D6 - G6 - B6 - G6 - D6 - B5 - G5 - B5 -',
        'E6 - A6 - C#7 - A6 - E6 - C#6 - A5 - - .',
      ],
      lead: { wave: '25', vol: 0.13, sustain: 0.5, decay: 0.12, rel: 0.05, lp: 6000, vib: true },
      bass: { pat: [0, N, 0, N, 7, N, 0, N, 0, N, 0, N, 7, N, 12, N], len: 1.2, vol: 0.36 },
      arp:  { pat: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3], wave: '125', vol: 0.035, len: 0.55, oct: 36, lp: 7500 },
      echo: { steps: 3, gain: 0.24, fb: 0.35 },
      drums(bar, e, t) {
        const fill = bar % 8 === 7;
        if (e === 0 || e === 8 || (e === 6 && bar % 2)) kick(t);
        if (e === 4 || (e === 12 && !fill)) snare(t);
        if (fill && e >= 12) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        shaker(t, e % 4 === 0 ? 0.9 : 0.55);          // sleigh bells
        if (e === 14) hat(t, true);
      },
    },

    // ---- Drunk Kart: Rainbow-Road rush. C major, then a key change up to D ----
    kart: {
      bpm: 170, gain: 0.95,
      prog: ['C', 'F', 'G', 'Am', 'C', 'F', 'G', 'G', 'D', 'G', 'A', 'Bm', 'D', 'G', 'A', 'G'],
      melody: [
        'E6 G6 C7 G6 E6 G6 C7 G6 E6 G6 C7 - - E6 G6 .',
        'F6 A6 C7 A6 F6 A6 C7 A6 F6 A6 - E6 - D6 C6 .',
        'D6 G6 B6 G6 D6 G6 B6 G6 D6 G6 B6 - - A6 G6 .',
        'E6 A6 C7 A6 E6 A6 C7 B6 A6 - G6 - E6 - . .',
        'G6 - - E6 G6 - - C7 - - B6 - G6 - E6 .',
        'A6 - - F6 A6 - - C7 - - A6 - F6 - C6 .',
        'B6 - - G6 B6 - - D6 - - G6 - B6 - A6 .',
        'G6 A6 B6 C7 B6 A6 G6 F6 E6 D6 E6 F6 G6 - - .',
        'F#6 A6 D6 A6 F#6 A6 D6 A6 F#6 A6 D6 - - F#6 A6 .',
        'G6 B6 D6 B6 G6 B6 D6 B6 G6 B6 D6 - - B6 A6 .',
        'A6 C#7 E6 C#7 A6 C#7 E6 C#7 A6 C#7 E6 - - C#7 B6 .',
        'B6 - A6 - F#6 - D6 - F#6 A6 B6 - A6 - F#6 .',
        'A6 - - F#6 A6 - - D6 - - F#6 - A6 - B6 .',
        'B6 - - G6 B6 - - D6 - - G6 - B6 - A6 .',
        'C#7 - - A6 C#7 - - E6 - - A6 - C#7 - B6 .',
        'G6 - B6 - D6 - G6 - B6 - A6 - G6 - - .',
      ],
      lead: { wave: '25', vol: 0.13, sustain: 0.6, decay: 0.05, rel: 0.03, lp: 7500, vib: false },
      bass: { pat: [0, 12, 0, 12, 0, 12, 0, 12, 0, 12, 0, 12, 7, 12, 7, 12], len: 0.6, vol: 0.34 },
      arp:  { pat: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3], wave: '125', vol: 0.035, len: 0.6, oct: 36, lp: 6000 },
      echo: { steps: 3, gain: 0.12, fb: 0.25 },
      drums(bar, e, t) {
        const fill = bar % 4 === 3;
        if (e % 4 === 0) kick(t);
        if (e === 4 || e === 12) snare(t);
        if (fill && e >= 13) snare(t);
        if (e === 0 && bar % 8 === 0) crash(t);
        if (e % 2 === 0) hat(t, e === 14 && !fill);
      },
    },

    // ---- Bathroom: a woozy, swaying lullaby in G minor ----
    bathroom: {
      bpm: 70, gain: 1.05, swing: 0.75,
      prog: ['Gm', 'Eb', 'Cm', 'D', 'Gm', 'Bb', 'Cm', 'D'],
      melody: [
        'D6 - - - Bb5 - - G5 - - A5 - Bb5 - - -',
        'G5 - - - Bb5 - - Eb6 - - D6 - Bb5 - - -',
        'C6 - - - Eb6 - - D6 - - C6 - G5 - - -',
        'F#5 - - - A5 - - D6 - - C6 - A5 - F#5 -',
        'D6 - - - G6 - - F6 - - D6 - Bb5 - - -',
        'Bb5 - - - D6 - - F6 - - D6 - Bb5 - - -',
        'Eb6 - - - C6 - - G5 - - Eb5 - G5 - - -',
        'A5 - - - F#5 - - D5 - - F#5 - A5 - - .',
      ],
      lead: { wave: '25', vol: 0.14, sustain: 0.7, decay: 0.2, rel: 0.1, lp: 3000, vib: true },
      bass: { pat: [0, N, N, N, N, N, N, N, 7, N, N, N, N, N, N, N], len: 4, vol: 0.4 },
      arp:  { pat: [N, N, N, N, 1, N, N, N, N, N, N, N, 2, N, N, N], wave: '50', vol: 0.03, len: 2, oct: 24, lp: 2600 },
      echo: { steps: 3, gain: 0.3, fb: 0.45 },
      drums(bar, e, t) {
        if (e === 0) kick(t, 0.5);
        if (e === 8 && bar % 2) rim(t);
        if (e === 12) shaker(t, 0.6);
      },
    },

    // ---- The morning after: soft, slightly sour, a headache pounding every two beats ----
    morning: {
      bpm: 80, gain: 1.1,
      prog: ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G'],
      melody: [
        'E6 - - - D6 - C6 - B5 - - - C#6 - D6 -',
        'C6 - - - A5 - - - Bb5 - A5 - E5 - - -',
        'F5 - A5 - C6 - - - B5 - - - A5 - - .',
        'G5 - B5 - D6 - - - C#6 - - - D6 - - .',
        'E6 - - - G6 - - - F#6 - - - E6 - - .',
        'E6 - - - B5 - G5 - Ab5 - - - B5 - - .',
        'A5 - - - C6 - F6 - E6 - - - Eb6 - D6 -',
        'D6 - - - B5 - - - G5 - - - - - - -',
      ],
      lead: { wave: '50', vol: 0.1, sustain: 0.6, decay: 0.2, rel: 0.1, lp: 2800, vib: true },
      bass: { pat: [0, N, N, N, N, N, N, N, 7, N, N, N, N, N, N, N], len: 4, vol: 0.38 },
      arp:  { pat: [N, N, N, N, N, N, N, N, N, N, 1, N, N, N, N, N], wave: '50', vol: 0.03, len: 1.5, oct: 24, lp: 2800 },
      echo: { steps: 3, gain: 0.26, fb: 0.4 },
      drums(bar, e, t) {
        if (e === 0 || e === 8) kick(t, 1);
        if (e === 4 && bar % 2) shaker(t, 0.4);
        if (e === 12) hat(t, false);
      },
    },
  };

  // expand melody strings into { step: { midi, len } } and sanity-check them
  function expand(name, S) {
    if (S.melodyAt) return S.melodyAt;
    const at = {};
    S.melody.forEach((bar, b) => {
      const toks = bar.split(' ');
      if (toks.length !== 16) console.warn('[music]', name, 'bar', b + 1, 'has', toks.length, 'steps');
      let last = null;
      toks.forEach((tok, i) => {
        const s = b * 16 + i;
        if (tok === '-') { if (last) last.len++; }
        else if (tok === '.') { last = null; }
        else { last = { midi: midi(tok), len: 1 }; at[s] = last; }
      });
    });
    S.melodyAt = at;
    return at;
  }

  // ---------- audio graph ----------
  let ctx = null, master = null, comp = null, noiseBuf = null;
  const waves = {};
  let timer = null, cur = null;
  let want = 'title';
  let started = false, muted = false, hidden = false;

  try { muted = localStorage.getItem('bullmarket.muted') === '1'; } catch (e) { /* ignore */ }

  function pulseWave(duty) {          // Fourier series of a pulse wave
    const n = 48, re = new Float32Array(n + 1), im = new Float32Array(n + 1);
    for (let k = 1; k <= n; k++) {
      re[k] = Math.sin(2 * Math.PI * k * duty) / (Math.PI * k);
      im[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (Math.PI * k);
    }
    return ctx.createPeriodicWave(re, im);
  }

  function build() {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    ctx.onstatechange = () => document.dispatchEvent(new Event('musicstate'));
    waves['125'] = pulseWave(0.125); waves['25'] = pulseWave(0.25); waves['50'] = pulseWave(0.5);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  // Start (or switch to) a song: fresh mixer channel, old one fades out.
  function setTrack(name) {
    const S = SONGS[name];
    if (!ctx || !S) return;
    const now = ctx.currentTime;
    if (cur) {
      const old = cur;
      old.out.gain.cancelScheduledValues(now);
      old.out.gain.setTargetAtTime(0, now, 0.05);
      setTimeout(() => { try { old.out.disconnect(); } catch (e) { /* ignore */ } }, 800);
    }
    const step = 60 / S.bpm / 4;
    const out = ctx.createGain(); out.gain.value = 0; out.connect(master);
    out.gain.setTargetAtTime(S.gain || 1, now + 0.06, 0.08);
    const bus = ctx.createGain(); bus.connect(out);
    const drums = ctx.createGain(); drums.connect(out);
    if (S.echo) {
      const echoIn = ctx.createGain(); echoIn.gain.value = S.echo.gain;
      const delay = ctx.createDelay(1); delay.delayTime.value = step * S.echo.steps;
      const fb = ctx.createGain(); fb.gain.value = S.echo.fb;
      const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3200;
      bus.connect(echoIn); echoIn.connect(delay);
      delay.connect(tone); tone.connect(fb); fb.connect(delay);
      tone.connect(out);
    }
    cur = { name, S, out, bus, drums, step, pos: 0, next: now + 0.12, melodyAt: expand(name, S), total: S.prog.length * 16 };
  }

  // ---------- voices ----------
  function osc(dest, t, dur, o) {
    const g = ctx.createGain();
    const a = o.atk || 0.004, rel = o.rel || 0.04;
    const end = t + Math.max(dur, a + 0.02);
    const decayEnd = t + a + (o.decay || 0.1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol, t + a);
    if (o.sustain != null && decayEnd < end) {
      g.gain.linearRampToValueAtTime(o.vol * o.sustain, decayEnd);
      g.gain.setValueAtTime(o.vol * o.sustain, end);
    } else {
      g.gain.setValueAtTime(o.vol, end);
    }
    g.gain.linearRampToValueAtTime(0.0001, end + rel);

    const v = ctx.createOscillator();
    if (o.wave) v.setPeriodicWave(o.wave); else v.type = o.type;
    v.frequency.setValueAtTime(o.freq, t);
    if (o.slideTo) v.frequency.exponentialRampToValueAtTime(o.slideTo, end);
    let node = v;
    if (o.lp) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp;
      v.connect(f); node = f;
    }
    node.connect(g); g.connect(dest);
    if (o.vib && dur > 0.25) {          // quick vibrato that kicks in on long notes
      const l = ctx.createOscillator(); l.frequency.value = 6.5;
      const lg = ctx.createGain();
      lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(18, t + 0.25);
      l.connect(lg); lg.connect(v.detune);
      l.start(t); l.stop(end + rel);
    }
    v.start(t); v.stop(end + rel + 0.02);
  }

  function noiseHit(t, dur, type, freq, vol, dest) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest || (cur ? cur.drums : master));
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }
  function kick(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(), k = v || 1;
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.1);
    g.gain.setValueAtTime(0.65 * k, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(cur.drums); o.start(t); o.stop(t + 0.23);
  }
  function snare(t) {
    noiseHit(t, 0.12, 'bandpass', 2400, 0.3);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(130, t + 0.06);
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g); g.connect(cur.drums); o.start(t); o.stop(t + 0.1);
  }
  const hat = (t, open) => noiseHit(t, open ? 0.1 : 0.03, 'highpass', 8000, open ? 0.08 : 0.055);
  const crash = (t) => noiseHit(t, 0.7, 'highpass', 5500, 0.12);
  const shaker = (t, v) => noiseHit(t, 0.045, 'highpass', 6500, 0.05 * (v || 1));
  function rim(t) {
    noiseHit(t, 0.03, 'bandpass', 3800, 0.14);
    osc(cur.drums, t, 0.03, { type: 'triangle', freq: 880, vol: 0.08, rel: 0.02 });
  }
  function tom(t, f) {                                 // pitched tom: f = starting Hz
    const o = ctx.createOscillator(), g = ctx.createGain(), fr = f || 180;
    o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, fr * 0.45), t + 0.14);
    g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(cur.drums); o.start(t); o.stop(t + 0.2);
  }
  function clap(t) {
    noiseHit(t, 0.03, 'bandpass', 1800, 0.22); noiseHit(t + 0.012, 0.03, 'bandpass', 1800, 0.2); noiseHit(t + 0.026, 0.1, 'bandpass', 1500, 0.2);
  }
  // filtered-noise sweep (whooshes, engines, glass): the band glides f0 -> f1 over dur
  function noiseSweep(t, dur, type, f0, f1, vol, dest, q) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; if (q) f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.03, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest || (cur ? cur.drums : master));
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }

  // ---------- sequencer ----------
  function playStep(T, s, t0) {
    const S = T.S, bar = (s / 16) | 0, e = s % 16;
    const t = (S.swing && (e % 4 === 2 || e % 4 === 3)) ? t0 + S.swing * T.step : t0;
    const [root, tones] = CH[S.prog[bar]];

    const n = T.melodyAt[s];
    if (n) {
      const L = S.lead;
      osc(T.bus, t, n.len * T.step * 0.95, { wave: waves[L.wave], freq: hz(n.midi), vol: L.vol, sustain: L.sustain, decay: L.decay, rel: L.rel, lp: L.lp, vib: L.vib });
    }
    const b = S.bass.pat[e];
    if (b !== N) osc(T.bus, t, T.step * S.bass.len, { type: 'triangle', freq: hz(root + b), vol: S.bass.vol, sustain: 0.7, decay: 0.1, rel: 0.02 });
    const a = S.arp.pat[e];
    if (a !== N) osc(T.bus, t, T.step * S.arp.len, { wave: waves[S.arp.wave], freq: hz(root + S.arp.oct + tones[a]), vol: S.arp.vol, rel: 0.02, lp: S.arp.lp });
    S.drums(bar, e, t);
  }

  function tick() {
    if (!ctx || !cur) return;
    while (cur.next < ctx.currentTime + LOOKAHEAD) {
      playStep(cur, cur.pos, cur.next);
      cur.next += cur.step;
      cur.pos = (cur.pos + 1) % cur.total;
    }
  }

  function applyRunState() {
    if (!ctx) return;
    const shouldRun = started && !muted && !hidden;
    if (shouldRun) {
      ctx.resume().catch(() => {});
      if (!cur) setTrack(want);
      if (!timer) {
        cur.next = Math.max(cur.next, ctx.currentTime + 0.08);
        timer = setInterval(tick, 40);
      }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(MASTER_VOL, ctx.currentTime, 0.3);     // fade in
    } else {
      if (timer) { clearInterval(timer); timer = null; }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      setTimeout(() => { if (ctx && !(started && !muted && !hidden)) ctx.suspend(); }, 400);
    }
  }

  document.addEventListener('visibilitychange', () => { hidden = document.hidden; applyRunState(); });

  // ---------- little UI sounds ----------
  function sfx(name, arg) {
    if (!ctx || muted || !started) return;
    ctx.resume().catch(() => {});
    const t = ctx.currentTime + 0.01;
    const blip = (m, at, len, vol, wave, extra) => osc(master, t + at, len, Object.assign({ wave: wave || waves['50'], freq: hz(m), vol: vol || 0.12, rel: 0.05, lp: 4000 }, extra));
    const tri = (m, at, len, vol) => osc(master, t + at, len, { type: 'triangle', freq: hz(m), vol: vol || 0.2, rel: 0.04 });
    const p25 = waves['25'];
    if (name === 'select') { blip(88, 0, 0.05); blip(93, 0.06, 0.09); }
    else if (name === 'confirm') { [72, 76, 79, 84, 88].forEach((m, i) => blip(m, i * 0.07, 0.1, 0.14)); blip(91, 0.4, 0.4, 0.14); }
    else if (name === 'pick') { blip(84, 0, 0.04); blip(91, 0.05, 0.05); blip(96, 0.1, 0.1); }
    else if (name === 'drop') { blip(79, 0, 0.05); blip(72, 0.06, 0.1); }
    else if (name === 'tick') { blip(60 + Math.round((arg || 0.5) * 24), 0, 0.04, 0.05); }
    else if (name === 'win') {
      [67, 72, 76, 79, 84, 88, 91, 96].forEach((m, i) => blip(m, i * 0.075, 0.1, 0.15, p25));
      [72, 76, 79, 84].forEach((m) => blip(m, 0.7, 0.7, 0.1, p25)); blip(96, 0.7, 0.7, 0.12, p25);
    } else if (name === 'lose') {
      [[67, 0], [66, 0.32], [65, 0.64], [60, 0.96]].forEach(([m, at], i) => blip(m, at, i === 3 ? 0.9 : 0.28, 0.16, p25));
    }
    else if (name === 'cash') {                       // ka-ching, ka-ching, ka-ching
      for (let i = 0; i < 6; i++) { blip(88 + (i % 2) * 2, i * 0.09, 0.04, 0.1); blip(95 + (i % 3), i * 0.09 + 0.05, 0.12, 0.1); }
    }
    else if (name === 'chant') {                      // one "BULL!": a low brassy stab
      blip(arg ? 55 : 50, 0, 0.22, 0.2, p25, { slideTo: hz(arg ? 62 : 46), lp: 1800 }); tri(arg ? 43 : 38, 0, 0.22, 0.3);
    }
    else if (name === 'sour') {                       // SOUR!!! — a nasty buzzer
      [[72, 0], [68, 0.09], [64, 0.18], [58, 0.3]].forEach(([m, at]) => blip(m, at, 0.16, 0.18, p25));
      noiseHit(t, 0.5, 'bandpass', 900, 0.28, master);
      tri(40, 0, 0.5, 0.3);
    }
    else if (name === 'gulp') { [50, 47, 45].forEach((m, i) => tri(m, i * 0.09, 0.08, 0.22)); noiseHit(t, 0.1, 'bandpass', 700, 0.08, master); }
    else if (name === 'sip') { tri(55, 0, 0.06, 0.12); tri(52, 0.08, 0.08, 0.12); }
    else if (name === 'throw') { blip(60, 0, 0.12, 0.08, waves['50'], { slideTo: hz(80) }); }
    else if (name === 'splash') { noiseHit(t, 0.3, 'bandpass', 1500, 0.22, master); blip(96, 0, 0.05, 0.1); blip(103, 0.06, 0.12, 0.1); }
    else if (name === 'miss') { tri(48, 0, 0.1, 0.18); tri(43, 0.1, 0.18, 0.18); }
    else if (name === 'bounce') { blip(72, 0, 0.03, 0.05); blip(76, 0.07, 0.03, 0.04); blip(79, 0.13, 0.03, 0.03); }
    else if (name === 'step') { blip(70 + Math.floor(Math.random() * 3) * 2, 0, 0.03, 0.04); }
    else if (name === 'door') { blip(60, 0, 0.06, 0.12); blip(67, 0.07, 0.14, 0.12); }
    else if (name === 'arrive') { [72, 76, 79, 84].forEach((m, i) => blip(m, i * 0.06, 0.1, 0.12)); }
    else if (name === 'talk') { blip(68 + Math.round((arg || 0) * 8), 0, 0.022, 0.035); }
    else if (name === 'stamp') { tri(45, 0, 0.1, 0.3); noiseHit(t, 0.08, 'bandpass', 600, 0.2, master); }

    // ---------------- v1.1 ----------------
    else if (name === 'squeal') {                     // Robert's stomach: a high pig-like squeal
      blip(96, 0, 0.12, 0.14, p25, { slideTo: hz(108), lp: 6000, vib: true });
      blip(108, 0.12, 0.1, 0.14, p25, { slideTo: hz(98), lp: 6000 });
      blip(101, 0.22, 0.16, 0.12, p25, { slideTo: hz(111), lp: 6000, vib: true });
      blip(111, 0.38, 0.12, 0.1, p25, { slideTo: hz(93), lp: 6000 });
    }
    else if (name === 'angel') { [84, 88, 91, 96, 100, 103].forEach((m, i) => blip(m, i * 0.1, 0.35, 0.07, waves['50'], { lp: 6000, vib: true })); }
    else if (name === 'glass') {                      // window smash + tinkling shards
      noiseHit(t, 0.35, 'highpass', 3500, 0.3, master); noiseHit(t, 0.08, 'bandpass', 1200, 0.25, master);
      for (let i = 0; i < 7; i++) blip(100 + Math.floor(Math.random() * 14), 0.05 + i * 0.06 + Math.random() * 0.04, 0.05, 0.06, p25);
    }
    else if (name === 'card') { noiseHit(t, 0.05, 'bandpass', 4200, 0.18, master); noiseHit(t + 0.05, 0.03, 'highpass', 6000, 0.1, master); }
    else if (name === 'swish') { noiseSweep(t, 0.3, 'bandpass', 1500, 4200, 0.16, master, 1.5); blip(98, 0.18, 0.08, 0.05); }
    else if (name === 'dribble') { tri(43, 0, 0.07, 0.3); noiseHit(t, 0.04, 'lowpass', 500, 0.14, master); }
    else if (name === 'clang') {                      // rim of the hoop: ringing metal
      [[96, 0.16], [103.4, 0.1], [111, 0.07]].forEach(([m, v]) => blip(m, 0, 0.35, v, waves['50'], { lp: 9000 }));
      noiseHit(t, 0.05, 'bandpass', 3000, 0.15, master);
    }
    else if (name === 'thud') { tri(36, 0, 0.14, 0.4); noiseHit(t, 0.1, 'lowpass', 300, 0.3, master); }
    else if (name === 'lift') { tri(40, 0, 0.18, 0.3); noiseSweep(t, 0.22, 'lowpass', 500, 180, 0.12, master); blip(52, 0.04, 0.1, 0.06, waves['25'], { slideTo: hz(58) }); }
    else if (name === 'grunt') { blip(40, 0, 0.18, 0.2, p25, { slideTo: hz(34), lp: 700 }); tri(34, 0, 0.2, 0.3); noiseHit(t, 0.14, 'lowpass', 400, 0.12, master); }
    else if (name === 'whoosh') { noiseSweep(t, 0.4, 'bandpass', 500, 3000, 0.2, master, 0.8); }
    else if (name === 'bump') { tri(38, 0, 0.09, 0.35); noiseHit(t, 0.05, 'lowpass', 600, 0.2, master); }
    else if (name === 'ding') { blip(96, 0, 0.4, 0.12, waves['50'], { lp: 9000 }); blip(108, 0, 0.3, 0.06, waves['50'], { lp: 9000 }); }
    else if (name === 'beep') { blip(84, 0, 0.09, 0.12, waves['50']); }
    else if (name === 'coin') { blip(83, 0, 0.06, 0.12); blip(95, 0.06, 0.28, 0.12); }
    else if (name === 'mass') {                       // weight gain: a heavy, comical rising rumble
      tri(33, 0, 0.35, 0.34); tri(40, 0.12, 0.3, 0.28);
      blip(45, 0.06, 0.4, 0.09, p25, { slideTo: hz(57), lp: 900, vib: true });
      noiseHit(t, 0.12, 'lowpass', 250, 0.18, master);
    }
    else if (name === 'lean') { blip(84, 0, 0.1, 0.1); blip(88, 0.08, 0.1, 0.1); blip(93, 0.16, 0.1, 0.1); blip(100, 0.24, 0.25, 0.1); }
    else if (name === 'kramer') {                     // slidey "giddyup" — Seinfeld-ish slap bass stinger
      [[40, 0], [43, 0.11], [45, 0.22], [46, 0.33], [47, 0.44]].forEach(([m, at]) => tri(m, at, 0.1, 0.34));
      noiseHit(t + 0.55, 0.06, 'bandpass', 2000, 0.2, master);
      blip(76, 0.55, 0.22, 0.12, p25);
    }
    else if (name === 'engine') {                     // call repeatedly; pitch follows arg (0..1)
      const a = Math.min(1, Math.max(0, arg || 0));
      osc(master, t, 0.07, { type: 'sawtooth', freq: 55 + a * 90, vol: 0.05 + a * 0.03, rel: 0.02, lp: 500 + a * 900 });
    }
    else if (name === 'boost') { noiseSweep(t, 0.5, 'bandpass', 600, 5000, 0.2, master, 1.2); blip(64, 0, 0.45, 0.08, p25, { slideTo: hz(88) }); }
    else if (name === 'lap') { [76, 80, 83, 88].forEach((m, i) => blip(m, i * 0.07, 0.1, 0.13, p25)); blip(95, 0.3, 0.3, 0.13, p25); }
    else if (name === 'countdown') {
      if (arg === 0) { blip(96, 0, 0.5, 0.14, waves['50'], { lp: 7000 }); blip(100, 0, 0.5, 0.07); }
      else { blip(84, 0, 0.2, 0.14, waves['50']); }
    }
    else if (name === 'go') { [84, 88, 91, 96].forEach((m, i) => blip(m, i * 0.06, 0.12, 0.14, p25)); blip(100, 0.26, 0.45, 0.14, p25); }
    else if (name === 'wake') {                       // slow groggy rise, then a sour wobble
      [57, 60, 64, 67].forEach((m, i) => blip(m, i * 0.2, 0.28, 0.1, waves['50'], { lp: 2000, vib: true }));
      blip(60, 0.9, 0.5, 0.09, p25, { slideTo: hz(58), lp: 1800 });
    }
    else if (name === 'hurt') { blip(64, 0, 0.12, 0.16, p25, { slideTo: hz(52) }); blip(52, 0.1, 0.18, 0.16, p25, { slideTo: hz(44) }); noiseHit(t, 0.1, 'bandpass', 900, 0.12, master); }
    else if (name === 'chug') {                       // chug-chug-chug!
      for (let i = 0; i < 5; i++) { tri(52 - (i % 2) * 3, i * 0.1, 0.08, 0.22); noiseHit(t + i * 0.1, 0.07, 'bandpass', 700, 0.07, master); }
    }
    else if (name === 'chew') { for (let i = 0; i < 3; i++) { noiseHit(t + i * 0.09, 0.05, 'bandpass', 1100, 0.14, master); tri(47 + (i % 2) * 2, i * 0.09, 0.05, 0.14); } }
    else if (name === 'fanfare') {
      [[72, 0], [72, 0.12], [72, 0.24], [76, 0.36], [79, 0.52], [84, 0.72]].forEach(([m, at], i) => blip(m, at, i === 5 ? 0.6 : 0.1, 0.15, p25));
      [60, 64, 67].forEach((m) => blip(m, 0.72, 0.6, 0.09, p25)); tri(48, 0.72, 0.6, 0.25);
    }
    else if (name === 'bag') { blip(72, 0, 0.08, 0.14, p25); blip(79, 0.1, 0.08, 0.14, p25); blip(91, 0.2, 0.3, 0.14, p25, { slideTo: hz(88), vib: true }); }
    else if (name === 'flushsfx') {                   // toilet flush: gurgle, then a draining whirl
      noiseSweep(t, 0.9, 'bandpass', 1800, 300, 0.24, master, 0.9);
      noiseSweep(t + 0.5, 0.8, 'lowpass', 900, 150, 0.14, master);
      blip(55, 0.1, 0.6, 0.05, p25, { slideTo: hz(38), lp: 800, vib: true });
    }
    else if (name === 'knock') { for (let i = 0; i < 3; i++) { tri(46, i * 0.13, 0.06, 0.3); noiseHit(t + i * 0.13, 0.04, 'bandpass', 900, 0.2, master); } }
    else if (name === 'mooo') { blip(40, 0, 0.55, 0.2, p25, { slideTo: hz(34), lp: 900, vib: true }); tri(34, 0, 0.55, 0.3); }
    else if (name === 'bounce2') { tri(41, 0, 0.1, 0.3); noiseHit(t, 0.05, 'lowpass', 400, 0.16, master); tri(48, 0.14, 0.06, 0.15); }
  }

  // iPhones silence Web Audio when the ringer switch is on silent, unless an
  // HTML <audio> element is "playing" — so loop a silent one on iOS only.
  let iosHack = false;
  function iosUnmute() {
    if (iosHack) return;
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) ||
                (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios) return;
    iosHack = true;
    try {
      const n = 800, bytes = new Uint8Array(44 + n * 2), dv = new DataView(bytes.buffer);
      const str = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      str(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt ');
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true); dv.setUint32(28, 16000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
      str(36, 'data'); dv.setUint32(40, n * 2, true);
      const a = new Audio(URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' })));
      a.loop = true;
      a.play().catch(() => {});
    } catch (e) { /* not fatal */ }
  }

  global.Music = {
    start() {
      iosUnmute();
      if (started) { this.unlock(); return; }
      if (!ctx && !build()) return;
      started = true;
      applyRunState();
    },
    // Call on any later tap/click/key: if the browser left the audio context
    // suspended, a real gesture is allowed to wake it.
    unlock() {
      if (!ctx || !started || muted) return;
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    // Switch song (remembered even if audio hasn't been unlocked yet).
    play(name) {
      if (!SONGS[name]) return;
      want = name;
      if (ctx && started && cur && cur.name !== name) {
        setTrack(name);
        if (timer) tick();
      }
    },
    track: () => want,
    songs: SONGS,
    isPlaying: () => !!ctx && started && !muted && ctx.state === 'running',
    isStarted: () => started,
    isMuted: () => muted,
    setMuted(v) {
      muted = !!v;
      try { localStorage.setItem('bullmarket.muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      applyRunState();
    },
    toggle() { this.setMuted(!muted); return muted; },
    sfx,
  };
})(window);
