[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mikaelkarlmax/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mikaelkarlmax/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORD FORGE — a blacksmith's word game

Letters are ingots, words are weapons. Lay letters from your rack on the
anvil, press ENTER to forge a real word into a NAIL, HOOK, BLADE, SWORD or
RELIC, and fill the customers' orders for bonus coins before the 120-second
shift ends. Longer words and rare letters pay more — and the orders change
what a good word is, so a short word can beat a long one when a customer
asks for it.

## Play

Serve `game/` with any static server (for example `node serve.ts`, then open
http://localhost:8080) and play with keyboard and mouse, fully offline.

- **Type A–Z** or **click tiles** to lay letters on the anvil
- **ENTER** forges the word · **BACKSPACE** takes a letter back
- **FORGE / SHUFFLE / CLEAR** buttons on screen · **P** pauses

## The game

- 7-letter rack, seeded (`?seed=N` fixes the rack and the orders)
- ~800-word forge book, written by hand in `game/src/words.js`
- 3 customer orders at a time: word length, rare letters, starting letter,
  word value, ending letter, vowel count
- 120-second shift, coins, best word, orders completed, S/A/B/C rating
- Synthesised WebAudio sounds, no assets, no network, no copyrighted art

## Files

- `game/index.html` — the page
- `game/src/config.js` — tuning, colours, layout
- `game/src/random.js` — seeded random
- `game/src/words.js` — the forge book
- `game/src/input.js` — keyboard and pointer input
- `game/src/world.js` — rack, anvil, orders, forging, scoring
- `game/src/render.js` — canvas drawing, all four screens
- `game/src/shots.js` — the three screenshot scenes
- `game/src/main.js` — boot, loop, sound
- `main.ts` — hands `game/` + `screenshots/` in as `/output/dossier.json`
