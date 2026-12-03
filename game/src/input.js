// Keyboard and pointer input. Letter keys and rack clicks put letters on the
// anvil; ENTER forges, BACKSPACE takes the last letter off, buttons forge,
// shuffle or clear. One-shot key presses are queued as bit flags and taken
// once by the loop, so a press between two frames is never lost or counted
// twice. A tap never forges by itself: the loop routes it by where it landed.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const PAUSE = new Set(['KeyP', 'Escape']);
const CONFIRM = new Set(['Enter', 'NumpadEnter', 'Space']);

export function createInput(canvas, world) {
  let actions = 0;
  let pendingTap = null;

  window.addEventListener('keydown', (event) => {
    if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (event.code === 'Backspace') {
      world.removeAnvil(world.state.anvil.length - 1);
      event.preventDefault();
      return;
    }
    if (/^Key[A-Z]$/.test(event.code)) {
      world.placeLetter(event.code.slice(3));
      event.preventDefault();
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    pendingTap = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The last tap's logical point, once, or null. */
    takeTap() {
      const tap = pendingTap;
      pendingTap = null;
      return tap;
    },
  };
}

/** True when the logical point falls inside the rect. */
export function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}
