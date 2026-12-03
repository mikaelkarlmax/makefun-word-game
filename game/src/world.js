// The game's rules and state, with no drawing and no browser in it: the
// letter rack, the anvil, the customer orders, forging, scoring and the
// shift clock. forge() checks a word against the forge book and the rack,
// pays coins for it, and settles any order it completes. Nothing here knows
// about screens or sound; the caller reacts to what forge() returns.
import { BAG_COUNTS, FORGED_ITEM, LENGTH_BONUS, LETTER_VALUES, ORDER_COUNT, ORDER_KINDS, RACK_SIZE, RATING, SHIFT_SECONDS } from './config.js';
import { randomInt, shuffled } from './random.js';
import { LETTER_VALUES as BOOK_VALUES, WORD_SET } from './words.js';

export const FORGE_OK = 'ok';
export const FORGE_SHORT = 'short';
export const FORGE_UNKNOWN = 'unknown';

const RARE_LETTERS = ['J', 'Q', 'X', 'Z', 'K'];
const START_LETTERS = ['S', 'T', 'C', 'B', 'P', 'F', 'M', 'W'];
const END_LETTERS = ['E', 'S', 'T', 'D', 'N', 'R'];
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** A full letter bag, shuffled, as the rack draws from it. */
function freshBag(random) {
  const tiles = [];
  for (const [letter, count] of Object.entries(BAG_COUNTS)) {
    for (let n = 0; n < count; n += 1) tiles.push(letter);
  }
  return shuffled(random, tiles);
}

function drawLetter(state) {
  if (state.bag.length === 0) state.bag = freshBag(state.random);
  return state.bag.pop();
}

function makeTile(state, letter) {
  return { letter, value: LETTER_VALUES[letter], id: state.nextTileId };
}

/** One customer order, drawn from the generator. */
function makeOrder(state) {
  const kind = ORDER_KINDS[randomInt(state.random, ORDER_KINDS.length)];
  if (kind === 'len') {
    const n = 4 + randomInt(state.random, 3);
    return { id: state.nextOrderId, kind, text: `Forge a word of ${n}+ letters`, need: n, reward: 8 + n * 3 };
  }
  if (kind === 'rare') {
    const letter = RARE_LETTERS[randomInt(state.random, RARE_LETTERS.length)];
    return { id: state.nextOrderId, kind, text: `Forge a word with ${letter}`, need: letter, reward: 18 };
  }
  if (kind === 'start') {
    const letter = START_LETTERS[randomInt(state.random, START_LETTERS.length)];
    return { id: state.nextOrderId, kind, text: `Forge a word starting with ${letter}`, need: letter, reward: 12 };
  }
  if (kind === 'points') {
    const n = 25 + randomInt(state.random, 3) * 10;
    return { id: state.nextOrderId, kind, text: `Forge a ${n}+ point word`, need: n, reward: 10 + n / 5 };
  }
  if (kind === 'end') {
    const letter = END_LETTERS[randomInt(state.random, END_LETTERS.length)];
    return { id: state.nextOrderId, kind, text: `Forge a word ending in ${letter}`, need: letter, reward: 12 };
  }
  return { id: state.nextOrderId, kind, text: 'Forge a word with 3+ vowels', need: 3, reward: 14 };
}

/** Does this forged word settle the order? */
function orderMatches(order, word, points) {
  if (order.kind === 'len') return word.length >= order.need;
  if (order.kind === 'rare') return word.includes(order.need);
  if (order.kind === 'start') return word.startsWith(order.need);
  if (order.kind === 'points') return points >= order.need;
  if (order.kind === 'end') return word.endsWith(order.need);
  if (order.kind === 'vowels') {
    let count = 0;
    for (const letter of word) if (VOWELS.has(letter)) count += 1;
    return count >= order.need;
  }
  return false;
}

/** Points for a word: its letters' values plus the length bonus. */
export function scoreWord(word) {
  let points = 0;
  for (const letter of word) points += BOOK_VALUES[letter] ?? 1;
  points += LENGTH_BONUS[Math.min(word.length, 8)] ?? 0;
  return points;
}

export function createWorld(random) {
  const state = {
    random,
    bag: [],
    rack: [],
    anvil: [],
    coins: 0,
    forged: [],
    best: { word: '', points: 0 },
    orders: [],
    ordersDone: 0,
    timeLeft: SHIFT_SECONDS,
    over: false,
    feedback: { kind: 'info', text: 'Pick letters from the rack, then press ENTER to forge.' },
    nextTileId: 1,
    nextOrderId: 1,
  };

  function refillRack() {
    while (state.rack.length < RACK_SIZE) {
      state.rack.push(makeTile(state, drawLetter(state)));
      state.nextTileId += 1;
    }
  }

  function reset() {
    state.bag = freshBag(random);
    state.rack = [];
    state.anvil = [];
    state.coins = 0;
    state.forged = [];
    state.best = { word: '', points: 0 };
    state.orders = [];
    state.ordersDone = 0;
    state.timeLeft = SHIFT_SECONDS;
    state.over = false;
    state.feedback = { kind: 'info', text: 'Pick letters from the rack, then press ENTER to forge.' };
    refillRack();
    for (let n = 0; n < ORDER_COUNT; n += 1) {
      state.nextOrderId += 1;
      state.orders.push(makeOrder(state));
    }
  }

  /** The word on the anvil, as a string. */
  function anvilWord() {
    return state.anvil.map((tile) => tile.letter).join('');
  }

  /** Put a rack tile on the anvil; returns false when the tile is already used. */
  function placeTile(rackIndex) {
    const tile = state.rack[rackIndex];
    if (!tile || state.anvil.includes(tile)) return false;
    state.anvil.push(tile);
    return true;
  }

  /** Put the first unused rack tile with this letter on the anvil. */
  function placeLetter(letter) {
    for (let index = 0; index < state.rack.length; index += 1) {
      const tile = state.rack[index];
      if (tile.letter === letter && !state.anvil.includes(tile)) return placeTile(index);
    }
    return false;
  }

  /** Take a letter off the anvil, back to the rack. */
  function removeAnvil(anvilIndex) {
    if (anvilIndex < 0 || anvilIndex >= state.anvil.length) return false;
    state.anvil.splice(anvilIndex, 1);
    return true;
  }

  function clearAnvil() {
    state.anvil = [];
  }

  function shuffleRack() {
    // Swap the whole rack for fresh letters: every tile (rack and anvil)
    // goes back in the bag, the bag is shuffled, seven new tiles are drawn.
    // A rack that spells no word is never a dead end.
    const returning = state.rack.map((tile) => tile.letter);
    state.anvil = [];
    state.bag.push(...returning);
    state.bag = shuffled(random, state.bag);
    state.rack = [];
    refillRack();
  }

  /**
   * Forge the word on the anvil. Returns { status, word, points, item, coins,
   * orders } — status ok, short (under 3 letters) or unknown (not in the
   * forge book). A forged word pays its points in coins, settles every order
   * it matches, and its tiles are replaced with fresh letters.
   */
  function forge() {
    const word = anvilWord();
    if (word.length < 3) {
      state.feedback = { kind: 'bad', text: `"${word || '—'}" is too short — forge 3+ letters.` };
      return { status: FORGE_SHORT, word, points: 0, item: '', coins: 0, orders: [] };
    }
    if (!WORD_SET.has(word)) {
      state.feedback = { kind: 'bad', text: `"${word}" is not in the forge book — try another word.` };
      return { status: FORGE_UNKNOWN, word, points: 0, item: '', coins: 0, orders: [] };
    }
    const points = scoreWord(word);
    const item = FORGED_ITEM[Math.min(word.length, 8)];
    const used = new Set(state.anvil);
    state.rack = state.rack.filter((tile) => !used.has(tile));
    refillRack();
    state.anvil = [];
    state.coins += points;
    const forged = { word, item, points };
    state.forged.push(forged);
    if (points > state.best.points) state.best = { word, points };
    const settled = [];
    for (let index = 0; index < state.orders.length; index += 1) {
      const order = state.orders[index];
      if (orderMatches(order, word, points)) {
        state.coins += order.reward;
        state.ordersDone += 1;
        settled.push(order);
        state.nextOrderId += 1;
        state.orders[index] = makeOrder(state);
      }
    }
    const orderText = settled.length > 0 ? ` Order done: +${settled[0].reward} coins!` : '';
    state.feedback = { kind: 'good', text: `Forged ${item} "${word}" — +${points} coins.${orderText}` };
    return { status: FORGE_OK, word, points, item, coins: points, orders: settled };
  }

  /** The longest, highest-scoring word the current rack can spell (autopilot). */
  function findWord(minLength) {
    let best = null;
    const counts = new Map();
    for (const tile of state.rack) counts.set(tile.letter, (counts.get(tile.letter) ?? 0) + 1);
    for (const entry of WORD_SET) {
      if (entry.length < minLength || entry.length > RACK_SIZE) continue;
      const need = new Map();
      let possible = true;
      for (const letter of entry) {
        const wanted = (need.get(letter) ?? 0) + 1;
        if (wanted > (counts.get(letter) ?? 0)) {
          possible = false;
          break;
        }
        need.set(letter, wanted);
      }
      if (!possible) continue;
      const points = scoreWord(entry);
      if (best === null || entry.length > best.word.length || (entry.length === best.word.length && points > best.points)) {
        best = { word: entry, points };
      }
    }
    return best;
  }

  /** Place a whole word from the rack onto the anvil; false when it cannot be spelled. */
  function placeWord(word) {
    const placed = [];
    for (const letter of word) {
      if (!placeLetter(letter)) {
        for (const tile of placed) removeAnvil(state.anvil.indexOf(tile));
        return false;
      }
      placed.push(state.anvil[state.anvil.length - 1]);
    }
    return true;
  }

  /** Count the shift clock down; when it hits zero the shift is over. */
  function tick(dt) {
    if (state.over) return;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) state.over = true;
  }

  function rating() {
    if (state.coins >= RATING.S) return 'S';
    if (state.coins >= RATING.A) return 'A';
    if (state.coins >= RATING.B) return 'B';
    return 'C';
  }

  reset();
  return {
    state, reset, anvilWord, placeTile, placeLetter, removeAnvil, clearAnvil,
    shuffleRack, forge, findWord, placeWord, tick, rating,
  };
}
