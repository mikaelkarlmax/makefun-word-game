// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world — forging real words from the rack, settling
// real orders — so the frame is what a short game really looks like and the
// same seed always gives the same frame. No scene is drawn by hand.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Forge one word from the rack if any word of 4+ letters can be spelled. */
function forgeOneWord(world) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const found = world.findWord(4);
    if (found && world.placeWord(found.word)) {
      world.forge();
      return true;
    }
    world.shuffleRack();
  }
  return false;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best shift to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Three forged words on the board, a fourth laid on the anvil mid-forge.
    forgeOneWord(world);
    forgeOneWord(world);
    forgeOneWord(world);
    const fourth = world.findWord(3);
    if (fourth) world.placeWord(fourth.word);
    world.state.timeLeft = 74;
    return { screen: SCREEN_PLAY, best: world.state.coins };
  }
  // End: forge word after word until the 120-second shift runs out.
  let guard = 0;
  while (!world.state.over && guard < 60) {
    guard += 1;
    if (!forgeOneWord(world)) world.shuffleRack();
    world.tick(7);
  }
  world.state.ratingValue = world.rating();
  return { screen: SCREEN_OVER, best: world.state.coins };
}
