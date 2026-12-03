// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title (how to play), play, paused and shift over.
//
// ?seed=N fixes the rack and the orders. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
//
// Sound is synthesised with WebAudio (no assets): a tap for placing a tile,
// a rising strike for a forge, a low buzz for a refused word, a chime when an
// order is settled. The audio context starts on the first gesture.
import { BEST_KEY, FIELD, LAYOUT, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { WORDS } from './words.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput, inside } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

/** Debug and test handle: the world, the word book and the rack, read-only use. */
window.__wordForge = { world, words: WORDS, seed };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

// ---- sound: small WebAudio synth, no assets, no network ----

let audio = null;
function ensureAudio() {
  if (audio) return audio;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    audio = new Context();
  } catch {
    audio = null;
  }
  return audio;
}

function tone(when, freq, dur, type, gainValue) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur);
  } catch {
    // Sound is garnish: a failure here must never stop the game.
  }
}

function playSound(name) {
  if (name === 'place') tone(0, 620, 0.07, 'square', 0.05);
  else if (name === 'forge') {
    tone(0, 220, 0.12, 'triangle', 0.12);
    tone(0.09, 330, 0.12, 'triangle', 0.12);
    tone(0.18, 440, 0.2, 'triangle', 0.12);
  } else if (name === 'bad') tone(0, 140, 0.22, 'sawtooth', 0.08);
  else if (name === 'order') {
    tone(0, 660, 0.1, 'sine', 0.1);
    tone(0.1, 880, 0.18, 'sine', 0.1);
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each forge.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Forge words for 120 seconds.');
  }

  function endGame() {
    world.state.ratingValue = world.rating();
    screen = SCREEN_OVER;
    if (world.state.coins > best) {
      best = world.state.coins;
      saveBest(best);
    }
    announce(`Shift over. ${world.state.coins} coins, ${world.state.forged.length} words forged, rating ${world.state.ratingValue}.`);
  }

  /** Route one tap by where it landed on the play screen. */
  function handleTap(point) {
    if (!point) return;
    const state = world.state;
    if (inside(point, LAYOUT.buttons.forge)) {
      const result = world.forge();
      playSound(result.status === 'ok' ? 'forge' : 'bad');
      if (result.status === 'ok' && result.orders.length > 0) playSound('order');
      if (result.status === 'ok') announce(world.state.feedback.text);
      return;
    }
    if (inside(point, LAYOUT.buttons.shuffle)) {
      world.shuffleRack();
      return;
    }
    if (inside(point, LAYOUT.buttons.clear)) {
      world.clearAnvil();
      return;
    }
    for (let index = 0; index < state.rack.length; index += 1) {
      if (inside(point, renderer.rackTileRect(index))) {
        if (world.placeTile(index)) playSound('place');
        return;
      }
    }
    for (let index = 0; index < state.anvil.length; index += 1) {
      if (inside(point, renderer.anvilSlotRect(index))) {
        world.removeAnvil(index);
        return;
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const tap = input.takeTap();
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if ((actions & ACTION_CONFIRM) || tap) startGame();
      return;
    }
    if (screen === SCREEN_PLAY) {
      if (actions & ACTION_CONFIRM) {
        const result = world.forge();
        playSound(result.status === 'ok' ? 'forge' : 'bad');
        if (result.status === 'ok' && result.orders.length > 0) playSound('order');
        if (result.status === 'ok') announce(world.state.feedback.text);
        else announce(world.state.feedback.text);
      }
      handleTap(tap);
    }
  }

  function step() {
    if (screen !== SCREEN_PLAY) return;
    world.tick(STEP);
    if (world.state.over) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the shift run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Word Forge. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
