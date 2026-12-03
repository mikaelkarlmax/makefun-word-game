// A small seeded random number generator (xorshift32): the same seed gives the
// same rack and the same orders, which is what makes the screenshot scenes
// repeatable and the determinism check meaningful.

export function createRandom(seed) {
  let a = (seed | 0) || 0x9e3779b9;
  return function random() {
    a ^= a << 13;
    a ^= a >>> 17;
    a ^= a << 5;
    a >>>= 0;
    return a / 4294967296;
  };
}

/** Pick an integer in [0, n) from the generator. */
export function randomInt(random, n) {
  return Math.floor(random() * n);
}

/** A fresh shuffled copy of an array, drawn from the generator. */
export function shuffled(random, values) {
  const copy = values.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = randomInt(random, index + 1);
    const held = copy[index];
    copy[index] = copy[other];
    copy[other] = held;
  }
  return copy;
}
