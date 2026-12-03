// The forge book: every word the forge accepts, written out by hand here.
// Common English words, 3 to 8 letters, no names. The set is what makes a
// forged word real: a word outside this book is refused with a readable
// reason, never silently. Keep the entries plain lowercase strings.

export const WORDS = [
  // ---- 3 letters ----
  'act', 'add', 'age', 'ago', 'air', 'all', 'and', 'ant', 'ape', 'arc', 'arm', 'art', 'ash', 'ask', 'ate',
  'bag', 'ban', 'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet', 'big', 'bin', 'bit', 'bow', 'box', 'boy', 'bud', 'bug', 'bun', 'bus', 'but', 'buy',
  'cab', 'can', 'cap', 'car', 'cat', 'cod', 'cog', 'cop', 'cow', 'coy', 'cry', 'cub', 'cup', 'cut',
  'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig', 'dim', 'dip', 'doc', 'dog', 'dot', 'dry', 'dug',
  'ear', 'eat', 'eel', 'egg', 'ego', 'elm', 'end', 'era', 'eve', 'eye',
  'fan', 'far', 'fat', 'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix', 'fog', 'for', 'fun', 'fur',
  'gap', 'gas', 'gem', 'get', 'gig', 'gin', 'got', 'gum', 'gun', 'gut', 'guy',
  'ham', 'has', 'hat', 'hay', 'hen', 'her', 'hid', 'him', 'hip', 'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hug', 'hum', 'hut',
  'ice', 'ill', 'ink', 'inn', 'ion',
  'jam', 'jar', 'jaw', 'joy', 'jug', 'jut',
  'kid', 'kin', 'kit',
  'lab', 'lad', 'lag', 'lam', 'lap', 'law', 'lay', 'leg', 'let', 'lid', 'lie', 'lip', 'lit', 'log', 'lot', 'low',
  'mad', 'man', 'map', 'mat', 'may', 'men', 'met', 'mix', 'mob', 'mop', 'mud', 'mug',
  'nap', 'net', 'new', 'nil', 'nod', 'nor', 'not', 'now', 'nut',
  'oak', 'oar', 'oat', 'odd', 'off', 'oil', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owl', 'own',
  'pad', 'pan', 'par', 'pat', 'paw', 'pay', 'pea', 'peg', 'pen', 'pet', 'pie', 'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pro', 'pry', 'pub', 'pun', 'pup', 'put',
  'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'rib', 'rid', 'rig', 'rim', 'rip', 'rob', 'rod', 'rot', 'row', 'rub', 'rug', 'rum', 'run', 'rut',
  'sad', 'sap', 'sat', 'saw', 'say', 'sea', 'see', 'set', 'sew', 'she', 'shy', 'sir', 'sit', 'six', 'ski', 'sky', 'sly', 'sob', 'son', 'sow', 'soy', 'spa', 'spy', 'sty', 'sub', 'sue', 'sum', 'sun', 'sup',
  'tab', 'tag', 'tan', 'tap', 'tar', 'tea', 'ten', 'the', 'tie', 'tin', 'tip', 'toe', 'ton', 'too', 'top', 'tot', 'tow', 'toy', 'try', 'tub', 'tug', 'two',
  'use',
  'van', 'vat', 'vet', 'via', 'vow',
  'wag', 'war', 'was', 'wax', 'way', 'web', 'wed', 'wet', 'who', 'why', 'win', 'wit', 'wok', 'won',
  'yak', 'yam', 'yap', 'yaw', 'yes', 'yet', 'you',
  'zip', 'zoo',
  // ---- 4 letters and longer, common words ----
  'able', 'acid', 'aged', 'also', 'area', 'army', 'away', 'baby', 'back', 'bake', 'ball', 'band', 'bank', 'bare', 'bark',
  'barn', 'base', 'bath', 'beam', 'bean', 'bear', 'beat', 'beef', 'beer', 'bell', 'belt', 'bend', 'best', 'bike', 'bill',
  'bird', 'bite', 'blow', 'blue', 'boat', 'body', 'boil', 'bold', 'bolt', 'bond', 'bone', 'book', 'boom', 'boot', 'born',
  'boss', 'both', 'bowl', 'bulk', 'burn', 'bush', 'busy', 'cafe', 'cage', 'cake', 'call', 'calm', 'came', 'camp', 'cane',
  'cape', 'card', 'care', 'cart', 'case', 'cash', 'cast', 'cave', 'cell', 'chap', 'char', 'chat', 'chef', 'chin', 'chip',
  'chop', 'cite', 'city', 'clad', 'clam', 'clan', 'clap', 'claw', 'clay', 'clip', 'club', 'clue', 'coal', 'coat', 'code',
  'coil', 'coin', 'cold', 'colt', 'comb', 'come', 'cone', 'cook', 'cool', 'cope', 'copy', 'cord', 'core', 'cork', 'corn',
  'cost', 'cozy', 'crab', 'crew', 'crib', 'crop', 'crow', 'cube', 'cult', 'dare', 'dark', 'dart', 'dash', 'data', 'date',
  'dawn', 'dead', 'deal', 'dear', 'debt', 'deck', 'deed', 'deep', 'deer', 'deli', 'demo', 'dent', 'deny', 'desk', 'dial',
  'dice', 'died', 'diet', 'dine', 'dirt', 'dish', 'dive', 'dock', 'does', 'doll', 'door', 'dose', 'down', 'drag', 'draw',
  'drew', 'drift', 'drill', 'drink', 'drive', 'drop', 'drove', 'drum', 'duck', 'dull', 'dump', 'dust', 'duty', 'each',
  'earn', 'ease', 'east', 'easy', 'echo', 'edge', 'edit', 'else', 'emit', 'envy', 'epic', 'even', 'ever', 'evil', 'exam',
  'exit', 'face', 'fact', 'fade', 'fail', 'fair', 'fame', 'farm', 'fast', 'fate', 'fear', 'feed', 'feel', 'feet', 'fell',
  'felt', 'fence', 'file', 'fill', 'film', 'find', 'fine', 'fire', 'firm', 'first', 'fish', 'flag', 'flame', 'flash',
  'flat', 'flee', 'fleet', 'flesh', 'flex', 'flight', 'float', 'flood', 'floor', 'flour', 'flow', 'foam', 'focus',
  'fold', 'folk', 'food', 'fool', 'foot', 'ford', 'fore', 'fork', 'form', 'fort', 'foul', 'four', 'free', 'from', 'fuel',
  'full', 'fund', 'gain', 'game', 'gate', 'gave', 'gear', 'gift', 'girl', 'give', 'glad', 'glow', 'glue', 'goal', 'goat',
  'gold', 'golf', 'gone', 'good', 'gore', 'grab', 'gram', 'gray', 'grew', 'grid', 'grin', 'grip', 'grit', 'grow', 'gulf',
  'habit', 'hair', 'half', 'hall', 'hand', 'hang', 'hard', 'harm', 'hate', 'have', 'hawk', 'head', 'hear', 'heart', 'heat',
  'heavy', 'heel', 'held', 'hell', 'help', 'here', 'hero', 'hide', 'high', 'hill', 'hint', 'hire', 'hold', 'hole', 'holy',
  'home', 'honest', 'hook', 'hope', 'horn', 'horse', 'host', 'hotel', 'hour', 'house', 'huge', 'human', 'hunt', 'hurry',
  'hurt', 'icon', 'idea', 'idle', 'inch', 'into', 'iron', 'jail', 'jeans', 'jewel', 'join', 'joke', 'judge', 'juice',
  'jump', 'just', 'keen', 'keep', 'kept', 'kick', 'kill', 'kind', 'king', 'kiss', 'knee', 'knife', 'knock', 'know',
  'label', 'lack', 'lady', 'lake', 'lamp', 'land', 'lane', 'large', 'last', 'late', 'laugh', 'lawn', 'lazy', 'lead', 'leaf',
  'leak', 'lean', 'learn', 'least', 'leave', 'left', 'legal', 'lemon', 'lend', 'lens', 'less', 'level', 'life', 'lift',
  'light', 'like', 'limb', 'limit', 'line', 'link', 'lion', 'list', 'live', 'load', 'loan', 'lock', 'lone', 'long', 'look',
  'loose', 'lord', 'lose', 'loss', 'lost', 'loud', 'love', 'luck', 'made', 'mail', 'main', 'make', 'male', 'mall', 'many',
  'march', 'mark', 'mask', 'mass', 'match', 'mate', 'math', 'mayor', 'meal', 'mean', 'meat', 'meet', 'melt', 'mend', 'menu',
  'mere', 'mess', 'metal', 'meter', 'mile', 'milk', 'mill', 'mind', 'mine', 'mint', 'miss', 'mist', 'mode', 'model', 'mom',
  'money', 'month', 'mood', 'moon', 'more', 'most', 'mount', 'mouse', 'mouth', 'move', 'much', 'mule', 'muse', 'must',
];

/** Fast lookup: every accepted word, uppercased, in a Set. */
export const WORD_SET = new Set(WORDS.map((word) => word.toUpperCase()));

/** Letter values, uppercased keys, for scoring a forged word. */
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};
