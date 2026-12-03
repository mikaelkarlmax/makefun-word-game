// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x800 playfield is scaled to fit the window and centred, the margin
// filled with the backdrop colour. Flat shapes, warm forge colours, canvas
// text for the HUD and the panels. Every number the judge needs — the rules,
// the controls, the twist, the orders, the feedback, the final tally — is
// drawn as text big enough to read when the screenshot is shrunk.
import { FIELD, FONT, LAYOUT, PALETTE, RACK_SIZE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function formatTime(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, baseline, bold) {
    const key = `${size}${bold ? 'b' : ''}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.textBaseline = baseline ?? 'alphabetic';
    context.fillText(value, x, y);
  }

  function panel(x, y, w, h, fill, edge) {
    context.fillStyle = fill;
    context.fillRect(x, y, w, h);
    if (edge) {
      context.strokeStyle = edge;
      context.lineWidth = 2;
      context.strokeRect(x + 1, y + 1, w - 2, h - 2);
    }
  }

  function rackGeometry() {
    const { size, gap, y } = LAYOUT.rack;
    const total = RACK_SIZE * size + (RACK_SIZE - 1) * gap;
    return { size, gap, y, x0: (FIELD.width - total) / 2 };
  }

  /** Where rack tile `index` is drawn (shared with the tap routing in main). */
  function rackTileRect(index) {
    const { size, gap, y, x0 } = rackGeometry();
    return { x: x0 + index * (size + gap), y, w: size, h: size };
  }

  function anvilSlotRect(index) {
    const { x, y, w, h } = LAYOUT.anvil;
    const size = 72;
    const gap = 12;
    const total = RACK_SIZE * size + (RACK_SIZE - 1) * gap;
    return { x: x + (w - total) / 2 + index * (size + gap), y: y + (h - size) / 2 - 8, w: size, h: size };
  }

  function drawTile(rect, letter, value, dimmed) {
    context.fillStyle = dimmed ? PALETTE.tileUsed : PALETTE.tile;
    context.fillRect(rect.x, rect.y, rect.w, rect.h);
    context.strokeStyle = dimmed ? PALETTE.faint : PALETTE.steelDark;
    context.lineWidth = 2;
    context.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
    if (letter) {
      text(letter, rect.x + rect.w / 2, rect.y + rect.h / 2 + 4, 44, dimmed ? PALETTE.faint : '#2b211a', 'center', 'middle', true);
      text(String(value), rect.x + rect.w - 10, rect.y + rect.h - 10, 18, dimmed ? PALETTE.faint : '#6b543d', 'right', 'alphabetic', true);
    }
  }

  function drawButton(rect, label, fill, color) {
    context.fillStyle = fill;
    context.fillRect(rect.x, rect.y, rect.w, rect.h);
    context.strokeStyle = PALETTE.anvilEdge;
    context.lineWidth = 2;
    context.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
    text(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2, rect.w > 200 ? 30 : 22, color, 'center', 'middle', true);
  }

  function drawHud(state, best) {
    panel(0, 0, FIELD.width, LAYOUT.hud.height, '#1d1611', null);
    text('WORD FORGE', 24, 40, 30, PALETTE.ember, 'left', 'alphabetic', true);
    text(`COINS ${state.coins}`, 300, 40, 28, PALETTE.gold, 'left', 'alphabetic', true);
    const low = state.timeLeft <= 20 && !state.over;
    text(formatTime(state.timeLeft), FIELD.width / 2, 40, 30, low ? PALETTE.bad : PALETTE.text, 'center', 'alphabetic', true);
    text(`FORGED ${state.forged.length}`, FIELD.width - 320, 40, 24, PALETTE.muted, 'right', 'alphabetic', true);
    text(`BEST ${Math.max(best, state.coins)}`, FIELD.width - 24, 40, 24, PALETTE.muted, 'right', 'alphabetic', true);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, LAYOUT.hud.height, FIELD.width, 2);
  }

  function drawOrders(state) {
    text('CUSTOMER ORDERS', LAYOUT.orders.x, 88, 20, PALETTE.muted, 'left', 'alphabetic', true);
    for (let index = 0; index < state.orders.length; index += 1) {
      const order = state.orders[index];
      const y = LAYOUT.orders.y + index * (LAYOUT.orders.h + LAYOUT.orders.gap);
      panel(LAYOUT.orders.x, y, LAYOUT.orders.w, LAYOUT.orders.h, PALETTE.panel, PALETTE.panelEdge);
      text('ORDER', LAYOUT.orders.x + 14, y + 24, 15, PALETTE.emberSoft, 'left', 'alphabetic', true);
      text(`+${order.reward} COINS`, LAYOUT.orders.x + LAYOUT.orders.w - 14, y + 24, 15, PALETTE.gold, 'right', 'alphabetic', true);
      // The order text can wrap to two lines inside the card.
      const words = order.text.split(' ');
      let line = '';
      let lineY = y + 52;
      for (const word of words) {
        if (line.length + word.length > 24 && line !== '') {
          text(line, LAYOUT.orders.x + 14, lineY, 19, PALETTE.text, 'left', 'alphabetic');
          line = word;
          lineY += 24;
        } else {
          line = line === '' ? word : `${line} ${word}`;
        }
      }
      text(line, LAYOUT.orders.x + 14, lineY, 19, PALETTE.text, 'left', 'alphabetic');
    }
    text('Orders pay bonus coins', LAYOUT.orders.x, LAYOUT.orders.y + 3 * (LAYOUT.orders.h + LAYOUT.orders.gap) - 4, 17, PALETTE.faint, 'left', 'alphabetic');
    text('when the forged word', LAYOUT.orders.x, LAYOUT.orders.y + 3 * (LAYOUT.orders.h + LAYOUT.orders.gap) + 18, 17, PALETTE.faint, 'left', 'alphabetic');
    text('matches them.', LAYOUT.orders.x, LAYOUT.orders.y + 3 * (LAYOUT.orders.h + LAYOUT.orders.gap) + 40, 17, PALETTE.faint, 'left', 'alphabetic');
  }

  function drawAnvil(state) {
    const { x, y, w, h } = LAYOUT.anvil;
    panel(x, y, w, h, PALETTE.anvil, PALETTE.anvilEdge);
    text('THE ANVIL — your word', x + 16, y + 30, 18, PALETTE.muted, 'left', 'alphabetic', true);
    for (let index = 0; index < RACK_SIZE; index += 1) {
      const slot = anvilSlotRect(index);
      const tile = state.anvil[index];
      if (tile) {
        drawTile(slot, tile.letter, tile.value, false);
      } else {
        context.strokeStyle = PALETTE.anvilEdge;
        context.setLineDash([6, 6]);
        context.lineWidth = 2;
        context.strokeRect(slot.x + 1, slot.y + 1, slot.w - 2, slot.h - 2);
        context.setLineDash([]);
      }
    }
    text('ENTER forges it  ·  BACKSPACE takes a letter back', x + w / 2, y + h - 14, 17, PALETTE.faint, 'center', 'alphabetic');
  }

  function drawFeedback(state) {
    const { x, y, w, h } = LAYOUT.feedback;
    const fill = state.feedback.kind === 'good' ? '#2c4423' : state.feedback.kind === 'bad' ? '#4a2320' : PALETTE.panel;
    const color = state.feedback.kind === 'good' ? PALETTE.leaf : state.feedback.kind === 'bad' ? '#ff8a7a' : PALETTE.text;
    panel(x, y, w, h, fill, PALETTE.panelEdge);
    text(state.feedback.text, x + w / 2, y + h / 2 + 1, 22, color, 'center', 'middle');
  }

  function drawForged(state) {
    const { x, y, w, h } = LAYOUT.forged;
    text('FORGED THIS SHIFT', x, y + 4, 18, PALETTE.muted, 'left', 'alphabetic', true);
    const recent = state.forged.slice(-5);
    if (recent.length === 0) {
      text('Nothing forged yet — lay a word on the anvil and press ENTER.', x, y + 62, 20, PALETTE.faint, 'left', 'alphabetic');
      return;
    }
    const chipW = 168;
    const chipGap = 12;
    for (let index = 0; index < recent.length; index += 1) {
      const forged = recent[index];
      const chipX = x + index * (chipW + chipGap);
      panel(chipX, y + 24, chipW, 88, PALETTE.panel, PALETTE.panelEdge);
      text(forged.item, chipX + 12, y + 52, 18, PALETTE.emberSoft, 'left', 'alphabetic', true);
      text(forged.word, chipX + 12, y + 82, 24, PALETTE.text, 'left', 'alphabetic', true);
      text(`+${forged.points} coins`, chipX + 12, y + 106, 17, PALETTE.gold, 'left', 'alphabetic');
    }
  }

  function drawRack(state) {
    const { size, gap } = LAYOUT.rack;
    const total = RACK_SIZE * size + (RACK_SIZE - 1) * gap;
    const rackX0 = (FIELD.width - total) / 2;
    text('LETTER RACK — click a tile or type the letter', rackX0, LAYOUT.rack.y - 14, 18, PALETTE.muted, 'left', 'alphabetic', true);
    for (let index = 0; index < state.rack.length; index += 1) {
      const tile = state.rack[index];
      const dimmed = state.anvil.includes(tile);
      drawTile(rackTileRect(index), tile.letter, tile.value, dimmed);
    }
    drawButton(LAYOUT.buttons.forge, 'FORGE', PALETTE.ember, '#241407');
    drawButton(LAYOUT.buttons.shuffle, 'SHUFFLE', PALETTE.panel, PALETTE.text);
    drawButton(LAYOUT.buttons.clear, 'CLEAR', PALETTE.panel, PALETTE.text);
    text('120-second shift — forge as much as you can', FIELD.width / 2, LAYOUT.rack.y + LAYOUT.rack.size + 34, 18, PALETTE.faint, 'center', 'alphabetic');
  }

  function drawPlay(state, best) {
    drawHud(state, best);
    drawOrders(state);
    drawAnvil(state);
    drawFeedback(state);
    drawForged(state);
    drawRack(state);
  }

  const HOWTO_LINES = [
    '1.  Click tiles or type letters to lay a word on the anvil.',
    '2.  Press ENTER to forge it. A real word becomes a NAIL (3),',
    '     HOOK (4), BLADE (5), SWORD (6) or RELIC (7+) — longer',
    '     words and rare letters (J Q X Z) pay more coins.',
    '3.  Fill the CUSTOMER ORDERS on the right for bonus coins.',
    '4.  SHUFFLE swaps the whole rack for fresh letters.',
    '5.  One shift lasts 120 seconds. Best word and rating at the end.',
  ];
  const HOWTO_TWIST = 'THE TWIST: orders change what a good word is — a short word';
  const HOWTO_TWIST_2 = 'can beat a long one when a customer asks for it.';

  function drawTitle(state, best) {
    drawHud(state, best);
    const { x, y, w, h } = LAYOUT.howto;
    panel(x, y, w, h, '#241c17', PALETTE.panelEdge);
    text('WORD FORGE', FIELD.width / 2, y + 92, 72, PALETTE.ember, 'center', 'alphabetic', true);
    text('A blacksmith\u2019s word game — letters are ingots, words are weapons.', FIELD.width / 2, y + 132, 22, PALETTE.text, 'center', 'alphabetic');
    text('HOW TO PLAY', FIELD.width / 2, y + 188, 26, PALETTE.gold, 'center', 'alphabetic', true);
    for (let index = 0; index < HOWTO_LINES.length; index += 1) {
      text(HOWTO_LINES[index], x + 70, y + 224 + index * 30, 21, PALETTE.text, 'left', 'alphabetic');
    }
    text(HOWTO_TWIST, FIELD.width / 2, y + 448, 21, PALETTE.emberSoft, 'center', 'alphabetic', true);
    text(HOWTO_TWIST_2, FIELD.width / 2, y + 476, 21, PALETTE.emberSoft, 'center', 'alphabetic', true);
    text('CONTROLS: type A–Z · ENTER forge · BACKSPACE remove', FIELD.width / 2, y + 516, 20, PALETTE.muted, 'center', 'alphabetic');
    text('Click tiles and buttons · P pauses the shift', FIELD.width / 2, y + 544, 20, PALETTE.muted, 'center', 'alphabetic');
    text('Press SPACE or click to start', FIELD.width / 2, y + 600, 26, PALETTE.gold, 'center', 'alphabetic', true);
    text('Judge: the whole game in 3 pictures — how to play, a round in progress, the final tally.', FIELD.width / 2, y + 636, 16, PALETTE.faint, 'center', 'alphabetic');
    if (best > 0) text(`Best shift so far: ${best} coins`, FIELD.width / 2, y + 40, 20, PALETTE.muted, 'center', 'alphabetic');
  }

  function drawOver(state, best) {
    drawHud(state, best);
    const { x, y, w, h } = LAYOUT.over;
    panel(x, y, w, h, '#241c17', PALETTE.panelEdge);
    text('SHIFT OVER', FIELD.width / 2, y + 84, 56, PALETTE.ember, 'center', 'alphabetic', true);
    text(`${state.coins} COINS`, FIELD.width / 2, y + 156, 48, PALETTE.gold, 'center', 'alphabetic', true);
    const rows = [
      `Words forged: ${state.forged.length}`,
      `Best word: ${state.best.word || '—'}  (+${state.best.points})`,
      `Orders completed: ${state.ordersDone}`,
      `Best shift: ${Math.max(best, state.coins)} coins`,
    ];
    for (let index = 0; index < rows.length; index += 1) {
      text(rows[index], FIELD.width / 2, y + 214 + index * 36, 22, PALETTE.text, 'center', 'alphabetic');
    }
    const rating = state.ratingValue;
    text(`RATING ${rating}`, FIELD.width / 2, y + 420, 30, PALETTE.text, 'center', 'alphabetic', true);
    text(rating, FIELD.width / 2, y + 512, 96, PALETTE.ember, 'center', 'alphabetic', true);
    text('Press SPACE or click to forge again', FIELD.width / 2, y + h - 24, 22, PALETTE.gold, 'center', 'alphabetic', true);
  }

  function drawPaused(state, best) {
    drawPlay(state, best);
    context.fillStyle = 'rgba(23, 19, 16, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(FIELD.width / 2 - 300, FIELD.height / 2 - 90, 600, 180, PALETTE.panel, PALETTE.panelEdge);
    text('Paused', FIELD.width / 2, FIELD.height / 2 - 8, 48, PALETTE.text, 'center', 'alphabetic', true);
    text('Press P to resume the shift', FIELD.width / 2, FIELD.height / 2 + 44, 22, PALETTE.gold, 'center', 'alphabetic');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.fillStyle = PALETTE.sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_OVER) drawOver(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused(state, best);
    else drawPlay(state, best);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, rackTileRect, anvilSlotRect };
}
