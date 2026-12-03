// WORD FORGE — every tuning number, colour and layout rect in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size. 1280x800 matches
// the screenshot size exactly, so the frame fills the picture edge to edge.

export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One work shift: seconds of forging before the results screen. */
export const SHIFT_SECONDS = 120;

/** Letters on the rack at once. */
export const RACK_SIZE = 7;

/** How many customer orders are visible at once. */
export const ORDER_COUNT = 3;

/** Letter values: common letters are cheap, rare letters pay. */
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

/** How many of each letter the forge bag holds (98 tiles). */
export const BAG_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1,
  K: 1, L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6,
  U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

/** Length bonus on top of the letters' values when a word is forged. */
export const LENGTH_BONUS = { 3: 0, 4: 2, 5: 5, 6: 9, 7: 14, 8: 14 };

/** What a forged word becomes, by its length. */
export const FORGED_ITEM = { 3: 'NAIL', 4: 'HOOK', 5: 'BLADE', 6: 'SWORD', 7: 'RELIC', 8: 'RELIC' };

/** Coins for the end-of-shift rating. */
export const RATING = { S: 140, A: 100, B: 60 };

/** Order templates: kind, reward coins, and the text the card shows. */
export const ORDER_KINDS = ['len', 'rare', 'start', 'points', 'end', 'vowels'];

export const PALETTE = {
  backdrop: '#171310',
  sky: '#241c17',
  anvil: '#3a2f28',
  anvilEdge: '#6b543d',
  steel: '#c8ccd4',
  steelDark: '#8a8f99',
  tile: '#e8e2d4',
  tileUsed: '#4a4238',
  gold: '#f2c94c',
  ember: '#ff7a2f',
  emberSoft: '#ff9d5c',
  leaf: '#7bc96f',
  bad: '#e5534b',
  panel: '#2b211a',
  panelEdge: '#57432e',
  text: '#f5efe4',
  muted: '#b3a58f',
  faint: '#7d7264',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best shift is kept between visits (this browser only). */
export const BEST_KEY = 'word-forge.best';

/** Fixed layout rects, shared by the renderer and the pointer input. */
export const LAYOUT = {
  hud: { height: 64 },
  orders: { x: 972, y: 96, w: 284, h: 86, gap: 12 },
  anvil: { x: 40, y: 116, w: 900, h: 196 },
  feedback: { x: 40, y: 328, w: 900, h: 58 },
  forged: { x: 40, y: 402, w: 900, h: 128 },
  rack: { y: 620, size: 84, gap: 10 },
  buttons: {
    forge: { x: 40, y: 620, w: 240, h: 84 },
    shuffle: { x: 1000, y: 620, w: 120, h: 84 },
    clear: { x: 1136, y: 620, w: 120, h: 84 },
  },
  howto: { x: 190, y: 70, w: 900, h: 660 },
  over: { x: 290, y: 110, w: 700, h: 580 },
};
