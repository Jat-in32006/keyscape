export const COURSE_TITLE = 'Typing Jungle';
export const WEAK_KEY_LESSON_ID = 29;
export const SPEED_TEST_LESSON_ID = 30;

export const SECTIONS = [
  { id: 'home', title: 'Home row', range: [1, 7], blurb: 'Find your resting place' },
  { id: 'top', title: 'Top row', range: [8, 14], blurb: 'Reach up and return' },
  { id: 'bottom', title: 'Bottom row', range: [15, 20], blurb: 'Curl down with control' },
  { id: 'caps', title: 'Capitals & punctuation', range: [21, 25], blurb: 'Shift, marks and numbers' },
  { id: 'mastery', title: 'Mastery', range: [26, 30], blurb: 'Real words, real rhythm' },
  { id: 'real', title: 'Real text', range: [31, 34], blurb: 'Sentences and short passages' },
];

const DEFS = [
  // ---------- Home row (1-7) ----------
  {
    id: 1,
    section: 'home',
    title: 'Home row: f & j',
    focus: 'f · j',
    chunks: ['ff', 'jj', 'fff', 'jjj', 'fj', 'jf', 'ffj', 'jff', 'fjf', 'jfj', 'ffjj', 'jjff', 'fjfj', 'jfjf'],
  },
  {
    id: 2,
    section: 'home',
    title: 'Home row: d & k',
    focus: 'd · k',
    chunks: ['dd', 'kk', 'ddd', 'kkk', 'dk', 'kd', 'ddk', 'kdd', 'dkd', 'fdf', 'jkj', 'fj', 'jk', 'dfj', 'kfd', 'jdk'],
  },
  {
    id: 3,
    section: 'home',
    title: 'Home row: s & l',
    focus: 's · l',
    chunks: ['ss', 'll', 'sss', 'lll', 'sl', 'ls', 'ssl', 'lss', 'sls', 'fds', 'jkl', 'dsl', 'lfd', 'ksl', 'sfj', 'lkd', 'sdj', 'klf'],
  },
  {
    id: 4,
    section: 'home',
    title: 'Home row: a & ;',
    focus: 'a · ;',
    chunks: ['aa', ';;', 'aaa', ';;;', 'a;', ';a', 'aa;', ';aa', 'sas', 'l;l', 'dsa', 'kl;', 'asdf', 'jkl;', 'a;s', 'lka'],
    words: ['sad', 'lad', 'all', 'ask', 'fall', 'lass', 'salad', 'flask', 'add', 'dad', 'alas', 'asks', 'falls', 'salsa', 'alfalfa', 'alaska'],
    chunkTarget: 55,
    target: 175,
  },
  {
    id: 5,
    section: 'home',
    title: 'Home row: g & h',
    focus: 'g · h',
    chunks: ['fg', 'gf', 'gg', 'jh', 'hj', 'hh', 'fgf', 'jhj', 'ggh', 'hhg', 'gh', 'hg', 'fgh', 'jhg', 'ghf', 'hgh'],
    words: ['glad', 'flag', 'hall', 'half', 'dash', 'shall', 'slash', 'flash', 'gash', 'hash', 'gas', 'has', 'had', 'gala', 'flags', 'glass'],
    chunkTarget: 55,
    target: 185,
  },
  {
    id: 6,
    section: 'home',
    title: 'Home row words',
    focus: 'home keys',
    words: ['glad', 'flag', 'hall', 'half', 'dash', 'shall', 'slash', 'flash', 'salad', 'flask', 'alfalfa', 'glass', 'gash', 'hash', 'gas', 'has', 'had', 'ask', 'fall', 'lass', 'sad', 'lad', 'dad', 'salsa'],
    target: 205,
  },
  {
    id: 7,
    section: 'home',
    title: 'Home row review',
    focus: 'rhythm & spaces',
    lines: [
      'a glad lad had a flask; dad had a salad',
      'ask dad; add half a glass; dash; fall',
      'all lads shall slash; flash a flag; gas',
      'salad; flask; flag; glass; hall; dash; gas',
    ],
  },

  // ---------- Top row (8-14) ----------
  {
    id: 8,
    section: 'top',
    title: 'Top row: e & i',
    focus: 'e · i',
    chunks: ['ded', 'kik', 'ee', 'ii', 'eee', 'iii', 'ede', 'iki', 'eie', 'ied', 'kie', 'dei', 'ed', 'ik', 'ei', 'ie'],
    words: ['did', 'die', 'like', 'side', 'slide', 'field', 'shield', 'high', 'sigh', 'idea', 'hide', 'life', 'file', 'fill', 'held', 'hill', 'aid', 'aside', 'glide', 'ledge', 'fiddle'],
    chunkTarget: 55,
    target: 190,
  },
  {
    id: 9,
    section: 'top',
    title: 'Top row: r & u',
    focus: 'r · u',
    chunks: ['rr', 'uu', 'rrr', 'uuu', 'ru', 'ur', 'rru', 'uur', 'fr', 'ju', 'rfr', 'uju'],
    words: ['red', 'rid', 'fur', 'hurl', 'sure', 'rush', 'ruler', 'user', 'usual', 'rural', 'lurk', 'ride', 'dried', 'rise', 'girl', 'free', 'fire', 'guide', 'issue', 'radish', 'rider', 'huge', 'hue', 'urge'],
    chunkTarget: 45,
    target: 195,
  },
  {
    id: 10,
    section: 'top',
    title: 'Top row: t & y',
    focus: 't · y',
    chunks: ['tt', 'yy', 'ty', 'yt', 'ft', 'jy', 'tf', 'yj', 'tty', 'yyt', 'tyty'],
    words: ['the', 'that', 'this', 'they', 'tree', 'light', 'thirty', 'style', 'steady', 'dirty', 'yes', 'yet', 'fry', 'tight', 'eight', 'right', 'sight', 'fight', 'start', 'little', 'title', 'tidy', 'tired', 'test', 'state'],
    chunkTarget: 45,
    target: 200,
  },
  {
    id: 11,
    section: 'top',
    title: 'Top row: o & w',
    focus: 'o · w',
    chunks: ['ww', 'oo', 'wo', 'ow', 'sw', 'lo', 'wwo', 'oow', 'wowo', 'owow'],
    words: ['two', 'toy', 'out', 'our', 'your', 'water', 'write', 'word', 'world', 'would', 'should', 'other', 'these', 'those', 'three', 'four', 'toward', 'without', 'follow', 'flower', 'yellow', 'throw', 'grow', 'slow', 'how', 'who', 'whole', 'work', 'wrote', 'worth', 'forest', 'foot', 'good', 'look', 'door', 'floor', 'order', 'story'],
    chunkTarget: 40,
    target: 205,
  },
  {
    id: 12,
    section: 'top',
    title: 'Top row: q & p',
    focus: 'q · p',
    chunks: ['qq', 'pp', 'qp', 'pq', 'aq', ';p', 'qa', 'p;', 'qqp', 'ppq', 'qpq', 'pqp'],
    words: ['quit', 'quiet', 'quite', 'quote', 'quilt', 'equal', 'quest', 'square', 'quality', 'paper', 'pull', 'put', 'hope', 'people', 'apple', 'purple', 'pepper', 'proper', 'purpose', 'pop', 'pipe', 'help', 'pure', 'pile', 'pale', 'plate', 'please', 'sleep', 'spell', 'spoke'],
    chunkTarget: 40,
    target: 205,
  },
  {
    id: 13,
    section: 'top',
    title: 'Top row words',
    focus: 'top keys',
    words: ['the', 'quiet', 'water', 'write', 'world', 'people', 'little', 'letter', 'yellow', 'flower', 'forest', 'history', 'story', 'together', 'shoulder', 'regular', 'quality', 'quarter', 'already', 'through', 'thought', 'although', 'please', 'power', 'tower', 'lower', 'hollow', 'follow', 'really', 'field', 'shield', 'flight', 'right', 'light'],
    target: 220,
  },
  {
    id: 14,
    section: 'top',
    title: 'Home + top mixed',
    focus: 'home & top',
    words: ['great', 'large', 'early', 'ready', 'already', 'little', 'quality', 'quarter', 'thought', 'through', 'although', 'together', 'shoulder', 'quick', 'quiet', 'power', 'tower', 'lower', 'hollow', 'follow', 'yellow', 'history', 'story', 'real', 'really', 'usual', 'rural', 'field', 'shield', 'flight', 'right', 'light', 'night', 'the', 'that', 'they', 'your', 'water', 'people', 'please', 'world', 'write', 'letter'],
    target: 225,
  },

  // ---------- Bottom row (15-20) ----------
  {
    id: 15,
    section: 'bottom',
    title: 'Bottom row: v & n',
    focus: 'v · n',
    chunks: ['vv', 'nn', 'vf', 'nj', 'vn', 'nv', 'vvn', 'nnv', 'fv', 'jn', 'vnvn', 'nvnv'],
    words: ['van', 'fan', 'have', 'give', 'live', 'five', 'even', 'never', 'river', 'seven', 'visit', 'favorite', 'native', 'invent', 'invite', 'valve', 'save', 'safe', 'vine', 'vein', 'event', 'adventure', 'evening', 'oven', 'novel', 'haven', 'heaven'],
    chunkTarget: 45,
    target: 200,
  },
  {
    id: 16,
    section: 'bottom',
    title: 'Bottom row: b & m',
    focus: 'b · m',
    chunks: ['bb', 'mm', 'bf', 'mj', 'bm', 'mb', 'bbm', 'mmb', 'fb', 'jm', 'bmb', 'mbm'],
    words: ['ban', 'man', 'van', 'beam', 'boat', 'bomb', 'boom', 'room', 'moon', 'book', 'boot', 'broom', 'brain', 'bring', 'mobile', 'moment', 'number', 'problem', 'remember', 'umbrella', 'animal', 'banana', 'minimum', 'momentum', 'menu', 'summer', 'museum', 'member', 'marble', 'humble', 'bubble', 'rabbit', 'habit'],
    chunkTarget: 40,
    target: 205,
  },
  {
    id: 17,
    section: 'bottom',
    title: 'Bottom row: c & comma',
    focus: 'c · ,',
    chunks: ['dc', 'cd', 'ccc', 'k,', 'kk,', ',,,', 'c,c', 'dcd', 'cc,', ',cc'],
    words: ['can', 'cap', 'cup', 'cat', 'car', 'care', 'cure', 'city', 'coat', 'come', 'came', 'camp', 'cream', 'ocean', 'circle', 'cinema', 'panic', 'comic', 'cabin', 'vacuum', 'coconut', 'cucumber', 'pancake', 'bacon', 'picnic', 'camera', 'music', 'public', 'copy', 'cry', 'actor', 'doctor', 'correct', 'collect', 'can,', 'cap,', 'cup,', 'cat,'],
    chunkTarget: 40,
    target: 205,
  },
  {
    id: 18,
    section: 'bottom',
    title: 'Bottom row: x & period',
    focus: 'x · .',
    chunks: ['sx', 'xs', 'xxx', 'l.', 'll.', '...', 'x.x', 'sxs', 'x.', '.x'],
    words: ['box', 'fox', 'six', 'mix', 'fix', 'next', 'text', 'exam', 'exact', 'expert', 'exit', 'exercise', 'extra', 'taxi', 'vortex', 'index', 'box.', 'fox.', 'six.', 'mix.', 'fix.', 'taxi.', 'text.', 'exam.', 'exit.', 'Mix it.', 'Fix it.', 'Box it.', 'Next text.', 'Excellent.'],
    chunkTarget: 40,
    target: 205,
  },
  {
    id: 19,
    section: 'bottom',
    title: 'Bottom row: z & slash',
    focus: 'z · /',
    chunks: ['az', 'za', 'zzz', ';/', '//;', '///', 'z/z', 'aza', 'zz/', '/zz'],
    words: ['zoo', 'zoom', 'zone', 'zero', 'zest', 'zebra', 'lazy', 'crazy', 'quiz', 'buzz', 'fizz', 'size', 'prize', 'puzzle', 'freeze', 'breeze', 'citizen', 'and/or', 'he/she', 'yes/no', 'true/false', 'input/output', 'up/down', 'hot/cold', 'left/right', 'open/close', 'read/write', 'zoo/zone'],
    chunkTarget: 40,
    target: 205,
  },
  {
    id: 20,
    section: 'bottom',
    title: 'Bottom row review',
    focus: 'bottom keys',
    words: ['jump', 'quick', 'brown', 'lazy', 'zebra', 'dwarf', 'sphinx', 'rhythm', 'vivid', 'crazy', 'quartz', 'jinx', 'waltz', 'myth', 'fjord', 'glyph', 'boxer', 'lucky', 'number', 'bicycle', 'captain', 'maximum', 'village', 'cabin', 'excellent', 'comfortable', 'vocabulary', 'examination', 'zucchini', 'combination'],
    target: 220,
  },

  // ---------- Capitals & punctuation (21-25) ----------
  {
    id: 21,
    section: 'caps',
    title: 'Capitals: real names',
    focus: 'shift',
    words: ['Ana', 'Ben', 'Cara', 'Dan', 'Emma', 'Finn', 'Gail', 'Hana', 'Ivan', 'Jude', 'Kate', 'Lena', 'Mia', 'Nina', 'Omar', 'Pia', 'Quinn', 'Rita', 'Sam', 'Tara', 'Uma', 'Vera', 'Wyn', 'Xena', 'Yara', 'Zoe', 'Paris', 'Tokyo', 'Madrid', 'Cairo', 'Berlin', 'Vienna', 'Sydney', 'Monday', 'Friday', 'April', 'June', 'Hello', 'Thanks', 'Please', 'Welcome'],
    target: 205,
  },
  {
    id: 22,
    section: 'caps',
    title: 'Sentences with . and ,',
    focus: 'sentences',
    lines: [
      'The quick brown fox jumps over the lazy dog.',
      'Pack my box with five dozen liquor jugs.',
      'She sells seashells by the seashore.',
      'Keep calm, breathe, and type with steady rhythm.',
    ],
  },
  {
    id: 23,
    section: 'caps',
    title: "Apostrophe and ?",
    focus: "' · ?",
    lines: [
      "Don't stop. It's easy when you relax.",
      "Where is the key? Who can help? What's next?",
      "It's fine, isn't it? That's the right way.",
      "Can't you see? You're doing well, so keep going.",
    ],
  },
  {
    id: 24,
    section: 'caps',
    title: 'Numbers 1 to 5',
    focus: '1 2 3 4 5',
    chunks: ['1', '2', '3', '4', '5', '11', '22', '33', '44', '55', '12', '23', '34', '45', '51', '123', '234', '345', '12345', '54321', '15', '24', '35', 'a1', 's2', 'd3', 'f4', 'f5'],
    words: ['1, 2, 3.', '4, 5.', '12 15 24 35', '11 22 33 44 55', '123 345 512', 'a1 s2 d3 f4 f5', 'f5 4 3 2 1', 'Room 4.', 'Page 12.', 'Line 35.', '15 24 33 42', '5 4 3 2 1'],
    chunkTarget: 110,
    target: 180,
  },
  {
    id: 25,
    section: 'caps',
    title: 'Numbers 6 to 0',
    focus: '6 7 8 9 0',
    chunks: ['6', '7', '8', '9', '0', '66', '77', '88', '99', '00', '67', '78', '89', '90', '06', '678', '789', '890', '67890', '09876', 'j6', 'j7', 'k8', 'l9', ';0'],
    words: ['10 20 60 90', '100 250 365', '50 75 80 95', '12 34 56 78 90', '67 78 89 90 06', '67890 09876', 'k8 l9 ;0 j6 j7', 'Room 101.', 'Page 60, line 8.', 'Call 555 0199.', '9 8 7 6 0', '80 90 100'],
    chunkTarget: 100,
    target: 180,
  },

  // ---------- Mastery (26-30) ----------
  {
    id: 26,
    section: 'mastery',
    title: 'Common words',
    focus: 'common words',
    words: ['the', 'and', 'you', 'that', 'with', 'have', 'this', 'from', 'they', 'will', 'would', 'there', 'their', 'what', 'about', 'which', 'when', 'make', 'like', 'time', 'look', 'more', 'write', 'people', 'could', 'should', 'other', 'into', 'your', 'some', 'than', 'then', 'them', 'these', 'most', 'only', 'over', 'such', 'take', 'also', 'back', 'after', 'work', 'first', 'well', 'year', 'come', 'know', 'give', 'very', 'much', 'think', 'good', 'great', 'where', 'through', 'between', 'because', 'before', 'around', 'always', 'little', 'world', 'school', 'family', 'friend'],
    target: 250,
  },
  {
    id: 27,
    section: 'mastery',
    title: 'Pangram sentences',
    focus: 'every letter',
    lines: [
      'The quick brown fox jumps over the lazy dog.',
      'Pack my box with five dozen liquor jugs.',
      'How vexingly quick daft zebras jump!',
      'Sphinx of black quartz, judge my vow.',
      'Waltz, bad nymph, for quick jigs vex.',
      'Bright vixens jump; dozy fowl quack.',
    ],
  },
  {
    id: 28,
    section: 'mastery',
    title: 'A short paragraph',
    focus: 'steady rhythm',
    lines: [
      'Touch typing is a simple skill. Keep your',
      'eyes on the screen, not on your hands. Rest',
      'your fingers on the home row. Reach for each',
      'key with the right finger, then return to',
      'the home row. Slow down when you make a',
      'mistake. Speed comes with steady practice.',
    ],
  },
  {
    id: 29,
    section: 'mastery',
    title: 'Weak-key mix',
    focus: 'your weak keys',
    words: ['jump', 'quick', 'brown', 'fox', 'lazy', 'zebra', 'dwarf', 'sphinx', 'rhythm', 'vivid', 'crazy', 'quartz', 'jinx', 'waltz', 'myth', 'fjord', 'glyph', 'boxer', 'lucky', 'number', 'bicycle', 'captain', 'maximum', 'village', 'cabin', 'excellent', 'vocabulary', 'examination', 'zucchini', 'combination', 'jazz', 'fuzzy', 'puzzle', 'buzzer', 'vortex', 'quiz', 'equal', 'liquid'],
    target: 250,
  },
  {
    id: 30,
    section: 'mastery',
    title: 'One-minute speed test',
    focus: 'all keys',
    words: ['the', 'and', 'you', 'that', 'with', 'have', 'this', 'from', 'they', 'will', 'there', 'their', 'what', 'about', 'which', 'when', 'make', 'like', 'time', 'look', 'more', 'write', 'people', 'could', 'should', 'other', 'into', 'your', 'some', 'than', 'then', 'them', 'these', 'most', 'only', 'over', 'such', 'take', 'also', 'back', 'after', 'work', 'first', 'well', 'year', 'come', 'know', 'give', 'very', 'much', 'think', 'good', 'great', 'where', 'through', 'between', 'because', 'before', 'around', 'always', 'practice', 'steady', 'rhythm', 'relax', 'quiet', 'quick', 'brown', 'jump', 'keyboard', 'finger', 'home', 'row'],
    target: 330,
  },
  // ---------- Real text (31-34): original text and public-domain passages ----------
  {
    id: 31,
    section: 'real',
    title: 'Real sentences: punctuation',
    focus: 'marks and rhythm',
    lines: [
      'Hello, Sam! Did you read the note?',
      '"Yes," she said. "It\'s on the desk."',
      'Wait: the bus leaves at 8:15, not 8:50.',
      'Can you bring the map, the water, and a pen?',
      'We\'ll stop for lunch when the road turns west.',
      'Thanks for your help; it made the trip easy.',
    ],
  },
  {
    id: 32,
    section: 'real',
    title: 'A morning walk',
    focus: 'original passage',
    lines: [
      'The sun rose slowly over the quiet street.',
      'Mara pulled on her coat and stepped outside.',
      'The bakery on the corner was already open,',
      'and the warm smell of bread filled the air.',
      'She bought a roll, smiled at the baker, and',
      'walked to the park to watch the birds wake.',
    ],
  },
  {
    id: 33,
    section: 'real',
    title: 'The North Wind and the Sun',
    focus: 'Aesop, public domain',
    lines: [
      'The North Wind and the Sun argued about who',
      'was stronger. They saw a traveler in a warm',
      'coat and agreed to test their power on him.',
      'The Wind blew hard, but the traveler only held',
      'his coat tighter. Then the Sun shone warmly,',
      'and soon the traveler took the coat off.',
    ],
  },
  {
    id: 34,
    section: 'real',
    title: 'The lighthouse',
    focus: 'original passage',
    lines: [
      'Every evening, old Tomas climbed the stone stairs',
      'to the lamp room at the top of the lighthouse.',
      'He cleaned the glass, checked the oil, and lit',
      'the great light before the sky turned black.',
      'Ships far out at sea saw that steady beam and',
      'knew the safe way home. Tomas never missed a',
      'night, and the village slept better for it.',
    ],
  },
];

const MAX_LINE_CHARS = 46;

// Vocabulary for generated weak-key drills. Every word is lowercase a-z.
const VOCAB = [
  'the', 'and', 'you', 'that', 'with', 'have', 'this', 'from', 'they', 'will', 'there', 'their', 'what', 'about', 'which',
  'when', 'make', 'like', 'time', 'look', 'more', 'write', 'people', 'could', 'should', 'other', 'into', 'your', 'some',
  'than', 'then', 'them', 'these', 'most', 'only', 'over', 'such', 'take', 'also', 'back', 'after', 'work', 'first',
  'well', 'year', 'come', 'know', 'give', 'very', 'much', 'think', 'good', 'great', 'where', 'through', 'between',
  'because', 'before', 'around', 'always', 'little', 'world', 'school', 'family', 'friend', 'quick', 'quiet', 'quite',
  'quote', 'quilt', 'equal', 'queen', 'quest', 'square', 'quality', 'paper', 'open', 'hope', 'apple', 'purple', 'purpose',
  'help', 'please', 'sleep', 'spell', 'jump', 'brown', 'lazy', 'zebra', 'dwarf', 'sphinx', 'rhythm', 'vivid', 'crazy',
  'quartz', 'jinx', 'waltz', 'myth', 'fjord', 'glyph', 'boxer', 'lucky', 'number', 'bicycle', 'captain', 'maximum',
  'village', 'cabin', 'excellent', 'vocabulary', 'examination', 'zucchini', 'combination', 'jazz', 'fuzzy', 'puzzle',
  'buzzer', 'vortex', 'quiz', 'liquid', 'glad', 'flag', 'hall', 'half', 'dash', 'shall', 'slash', 'flash', 'salad',
  'flask', 'glass', 'gash', 'hash', 'field', 'shield', 'high', 'idea', 'hide', 'life', 'file', 'fill', 'held', 'hill',
  'aside', 'glide', 'ledge', 'fiddle', 'hurl', 'sure', 'rush', 'ruler', 'user', 'usual', 'rural', 'lurk', 'ride', 'dried',
  'rise', 'girl', 'free', 'fire', 'guide', 'issue', 'radish', 'huge', 'tree', 'light', 'night', 'flight', 'thirty',
  'style', 'steady', 'dirty', 'tight', 'eight', 'right', 'sight', 'fight', 'start', 'title', 'tidy', 'tired', 'state',
  'water', 'word', 'world', 'would', 'those', 'three', 'four', 'toward', 'without', 'follow', 'flower', 'yellow', 'throw',
  'grow', 'slow', 'whole', 'wrote', 'worth', 'forest', 'foot', 'good', 'door', 'floor', 'order', 'story', 'together',
  'shoulder', 'regular', 'quarter', 'already', 'thought', 'although', 'power', 'tower', 'lower', 'hollow', 'really',
  'van', 'fan', 'give', 'live', 'five', 'even', 'never', 'river', 'seven', 'visit', 'favorite', 'native', 'invent',
  'invite', 'valve', 'save', 'safe', 'vine', 'vein', 'event', 'adventure', 'evening', 'oven', 'novel', 'haven', 'heaven',
  'beam', 'boat', 'bomb', 'boom', 'room', 'moon', 'book', 'boot', 'broom', 'brain', 'bring', 'mobile', 'moment', 'problem',
  'remember', 'umbrella', 'animal', 'banana', 'minimum', 'momentum', 'menu', 'summer', 'museum', 'member', 'marble',
  'humble', 'bubble', 'rabbit', 'habit', 'came', 'camp', 'cream', 'ocean', 'circle', 'cinema', 'panic', 'comic', 'vacuum',
  'coconut', 'cucumber', 'pancake', 'bacon', 'picnic', 'camera', 'music', 'public', 'copy', 'actor', 'doctor', 'correct',
  'collect', 'next', 'text', 'exam', 'exact', 'expert', 'exit', 'exercise', 'extra', 'taxi', 'index', 'zoo', 'zoom', 'zone',
  'zero', 'zest', 'size', 'prize', 'freeze', 'breeze', 'citizen', 'comfortable', 'Ana', 'Ben', 'Cara', 'Emma', 'Hello',
  'Thanks', 'Please', 'Welcome', 'Paris', 'Monday', 'April', 'June',
];

function mulberry32(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(pool, rng) {
  const list = [...pool];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Draws tokens from shuffled bags until the target character count is met.
// No token appears more than `cap` times, so drills do not repeat one word.
function collectTokens(pool, targetChars, cap, rng, state) {
  const tokens = [];
  let length = 0;
  let bag = [];
  let guard = 0;
  while (length < targetChars && guard < 3000) {
    guard += 1;
    if (!bag.length) {
      const available = pool.filter((token) => (state.counts.get(token) || 0) < cap);
      if (!available.length) break;
      bag = shuffled(available, rng);
      if (bag.length > 1 && bag[0] === state.prev) [bag[0], bag[1]] = [bag[1], bag[0]];
    }
    let token = bag.shift();
    if (token === state.prev) {
      const other = bag.findIndex((item) => item !== state.prev);
      if (other >= 0) {
        [bag[other], token] = [token, bag[other]];
      }
    }
    state.counts.set(token, (state.counts.get(token) || 0) + 1);
    state.prev = token;
    tokens.push(token);
    length += token.length + 1;
  }
  return tokens;
}

function wrapTokens(tokens, maxChars = MAX_LINE_CHARS) {
  const lines = [];
  let line = '';
  tokens.forEach((token) => {
    if (!line) line = token;
    else if (line.length + 1 + token.length <= maxChars) line += ` ${token}`;
    else {
      lines.push(line);
      line = token;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function buildLines(def) {
  if (def.lines) return def.lines;
  const rng = mulberry32(def.id * 7919 + 101);
  const state = { counts: new Map(), prev: '' };
  const target = def.target || (def.words ? 205 : 150);
  let tokens = [];
  if (def.chunks) {
    const chunkCap = def.words ? 3 : 4;
    const chunkTarget = def.chunkTarget || target;
    tokens = tokens.concat(collectTokens(def.chunks, chunkTarget, chunkCap, rng, state));
  }
  if (def.words) {
    const wordTarget = Math.max(60, target - (def.chunkTarget || 0));
    tokens = tokens.concat(collectTokens(def.words, wordTarget, 2, rng, state));
  }
  return wrapTokens(tokens, target >= 300 ? 56 : MAX_LINE_CHARS);
}

function makeLesson(def) {
  const lines = buildLines(def);
  const text = lines.join(' ');
  const section = SECTIONS.find((item) => item.id === def.section);
  return {
    ...def,
    lines,
    text,
    length: text.length,
    minutes: Math.max(1, Math.round(text.length / 180)),
    sectionTitle: section ? section.title : '',
  };
}

export const LESSONS = DEFS.map(makeLesson);

export function getLesson(id) {
  return LESSONS.find((lesson) => lesson.id === Number(id)) || LESSONS[0];
}

export function getNextLesson(id) {
  const index = LESSONS.findIndex((lesson) => lesson.id === Number(id));
  return index >= 0 && index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
}

// The next lesson the learner should open: the first one without a star.
export function getFirstIncompleteLesson(progress) {
  const safe = progress && typeof progress === 'object' ? progress : {};
  const open = LESSONS.find((lesson) => !(safe[lesson.id]?.stars > 0));
  return open ? open.id : 1;
}

const HOME_KEY = {
  q: 'a', w: 's', e: 'd', r: 'f', t: 'f', y: 'j', u: 'j', i: 'k', o: 'l', p: ';',
  a: 'a', s: 's', d: 'd', f: 'f', g: 'f', h: 'j', j: 'j', k: 'k', l: 'l', ';': ';', "'": ';',
  z: 'a', x: 's', c: 'd', v: 'f', b: 'f', n: 'j', m: 'j', ',': 'k', '.': 'l', '/': ';',
  1: 'a', 2: 's', 3: 'd', 4: 'f', 5: 'f', 6: 'j', 7: 'j', 8: 'k', 9: 'l', 0: ';',
};

// Ranks keys from saved errors and average press times (slowest and most missed first).
export function getWeakKeys(keyStats, limit = 4) {
  const source = keyStats && typeof keyStats === 'object' ? keyStats : {};
  const entries = Object.entries(source)
    .filter(([ch, value]) => value && Object.prototype.hasOwnProperty.call(HOME_KEY, ch))
    .map(([ch, value]) => {
      const errors = Math.max(0, Number(value.errors) || 0);
      const count = Math.max(0, Number(value.count) || 0);
      const totalMs = Math.max(0, Number(value.totalMs) || 0);
      return { ch, errors, count, avgMs: count > 0 ? totalMs / count : 0 };
    })
    .filter((entry) => entry.errors > 0 || entry.count > 0);
  if (!entries.length) return [];
  const totalCount = entries.reduce((sum, entry) => sum + entry.count, 0);
  const totalMs = entries.reduce((sum, entry) => sum + entry.avgMs * entry.count, 0);
  const overall = totalCount > 0 ? totalMs / totalCount : 0;
  return entries
    .map((entry) => {
      const slow = overall > 0 && entry.count > 0 && entry.avgMs > overall ? (entry.avgMs - overall) / overall : 0;
      // A slow key must have a clear margin over the average to count.
      const slowScore = entry.count >= 2 ? slow * 2 : slow > 0.15 ? slow : 0;
      return { ...entry, score: entry.errors * 3 + slowScore };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.errors - a.errors || b.avgMs - a.avgMs)
    .slice(0, limit)
    .map(({ ch, errors, count, avgMs, score }) => ({ ch, errors, count, avgMs: Math.round(avgMs), score }));
}

// Builds lesson 29 from the stored weak keys. It is a short text of real words
// in which the weakest key appears in most words. No word appears more than twice.
export function makeWeakKeyLesson(keyStats) {
  const base = getLesson(WEAK_KEY_LESSON_ID);
  const weak = getWeakKeys(keyStats, 4).map((entry) => entry.ch);
  if (!weak.length) return base;
  const primary = weak[0];
  const rng = mulberry32(WEAK_KEY_LESSON_ID * 7919 + weak.join('').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0));
  const state = { counts: new Map(), prev: '' };
  const extraVocab = ['just', 'join', 'joke', 'joy', 'job', 'major', 'enjoy', 'object', 'project', 'subject', 'adjust', 'jar', 'jam', 'jet', 'jog', 'jelly', 'juggle', 'july', 'june', 'jungle', 'junior', 'journey', 'judge', 'juice'];
  const vocab = Array.from(new Set([...VOCAB, ...extraVocab])).filter((word) => /^[a-z]+$/.test(word));
  const primaryWords = vocab.filter((word) => word.includes(primary));
  const otherWords = vocab.filter((word) => !primaryWords.includes(word) && weak.slice(1).some((ch) => word.includes(ch)));
  const lengthOf = (list) => list.reduce((sum, token) => sum + token.length + 1, 0);
  let tokens = [];
  if (primaryWords.length >= 4) {
    tokens = collectTokens(primaryWords, 190, 2, rng, state);
    // The weakest key must be in most words, so other weak keys only fill a short tail.
    if (otherWords.length && lengthOf(tokens) < 170) {
      const maxExtraChars = Math.floor(tokens.length * 0.3) * 6;
      const budget = Math.min(205 - lengthOf(tokens), maxExtraChars);
      if (budget > 12) tokens = tokens.concat(collectTokens(otherWords, budget, 2, rng, state));
    }
  } else {
    const anyWeak = vocab.filter((word) => weak.some((ch) => word.includes(ch)));
    tokens = collectTokens(anyWeak.length ? anyWeak : vocab, 190, 2, rng, state);
  }
  const lines = wrapTokens(tokens);
  const text = lines.join(' ');
  const focus = weak.map((ch) => (ch === ' ' ? 'space' : ch)).join(' · ');
  return {
    ...base,
    title: 'Weak-key mix',
    focus,
    weakKeys: weak,
    lines,
    text,
    length: text.length,
    minutes: Math.max(1, Math.round(text.length / 180)),
  };
}

/* ------------------------------------------------------------------ */
/* Practice area: timed tests and your own text                        */
/* ------------------------------------------------------------------ */

// Plain common words for the timed tests. Real words only, lowercase a-z.
const EXTRA_TEST_WORDS = [
  'about', 'above', 'across', 'after', 'again', 'against', 'along', 'already', 'although', 'always', 'among', 'another',
  'answer', 'around', 'because', 'before', 'begin', 'behind', 'believe', 'below', 'better', 'between', 'beyond', 'bright',
  'bring', 'build', 'carry', 'catch', 'cause', 'center', 'certain', 'change', 'check', 'choose', 'clear', 'close', 'common',
  'complete', 'continue', 'could', 'course', 'cover', 'create', 'decide', 'develop', 'different', 'during', 'early', 'earth',
  'enough', 'evening', 'every', 'example', 'except', 'expect', 'explain', 'family', 'famous', 'father', 'follow', 'forest',
  'forget', 'friend', 'future', 'garden', 'gather', 'general', 'gentle', 'grow', 'happy', 'health', 'heavy', 'history',
  'house', 'however', 'human', 'hundred', 'important', 'include', 'inside', 'instead', 'island', 'journey', 'knowledge',
  'language', 'large', 'later', 'laugh', 'learn', 'leave', 'letter', 'level', 'light', 'listen', 'little', 'living',
  'local', 'long', 'machine', 'manner', 'many', 'matter', 'maybe', 'meaning', 'measure', 'middle', 'might', 'minute',
  'modern', 'moment', 'money', 'month', 'morning', 'mother', 'mountain', 'move', 'music', 'nature', 'near', 'necessary',
  'never', 'night', 'north', 'notice', 'number', 'often', 'order', 'other', 'outside', 'paper', 'parent', 'party', 'peace',
  'people', 'perfect', 'perhaps', 'person', 'picture', 'place', 'planet', 'plant', 'pleasant', 'point', 'possible', 'power',
  'practice', 'prepare', 'present', 'pretty', 'problem', 'produce', 'public', 'question', 'quiet', 'quite', 'rather',
  'reach', 'ready', 'reason', 'record', 'remember', 'report', 'result', 'return', 'river', 'road', 'school', 'season',
  'second', 'secret', 'seem', 'sense', 'sentence', 'several', 'shadow', 'should', 'shoulder', 'simple', 'since', 'single',
  'sister', 'situation', 'small', 'smile', 'society', 'some', 'something', 'sometimes', 'soon', 'sound', 'south', 'space',
  'speak', 'special', 'speed', 'spend', 'spring', 'stand', 'start', 'state', 'station', 'stay', 'step', 'still', 'story',
  'straight', 'strange', 'street', 'strong', 'student', 'study', 'subject', 'sudden', 'summer', 'support', 'sure', 'surface',
  'table', 'teach', 'tell', 'though', 'thought', 'through', 'throw', 'today', 'together', 'tomorrow', 'toward', 'travel',
  'tree', 'true', 'under', 'understand', 'until', 'usual', 'value', 'village', 'visit', 'voice', 'wait', 'warm', 'watch',
  'water', 'weather', 'week', 'weight', 'welcome', 'whether', 'which', 'while', 'white', 'whole', 'window', 'winter',
  'wonder', 'wood', 'word', 'world', 'would', 'write', 'wrong', 'young',
];
const TEST_POOL = Array.from(new Set([...VOCAB, ...EXTRA_TEST_WORDS])).filter((word) => /^[a-z]+$/.test(word));

export const PRACTICE_TEST_MINUTES = [1, 3];
export const CUSTOM_PRACTICE_ID = 'practice-custom';
export const MIN_CUSTOM_PRACTICE_CHARS = 20;
export const MAX_CUSTOM_PRACTICE_CHARS = 2000;

export function buildTimedTest(minutes) {
  const m = Number(minutes) === 3 ? 3 : 1;
  const rng = mulberry32(m * 7919 + (Date.now() % 100003));
  const state = { counts: new Map(), prev: '' };
  const tokens = collectTokens(TEST_POOL, m === 1 ? 1500 : 4500, 4, rng, state);
  const lines = wrapTokens(tokens, 56);
  const text = lines.join(' ');
  const section = SECTIONS.find((item) => item.id === 'mastery');
  return {
    id: `practice-${m * 60}`,
    title: `${m}-minute test`,
    focus: 'speed test',
    practice: true,
    section: 'mastery',
    sectionTitle: section ? section.title : '',
    timeLimitMs: m * 60000,
    lines,
    text,
    length: text.length,
    minutes: m,
  };
}

// Cleans pasted text: printable ASCII only, single spaces, max 2000 characters.
export function sanitizePracticeText(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim()
    .slice(0, MAX_CUSTOM_PRACTICE_CHARS)
    .trim();
}

function wrapParagraph(text, maxChars) {
  const lines = [];
  let line = '';
  text.split(' ').forEach((word) => {
    let rest = word;
    while (rest.length > maxChars) {
      if (line) {
        lines.push(line);
        line = '';
      }
      lines.push(rest.slice(0, maxChars));
      rest = rest.slice(maxChars);
    }
    if (!rest) return;
    if (!line) line = rest;
    else if (line.length + 1 + rest.length <= maxChars) line += ` ${rest}`;
    else {
      lines.push(line);
      line = rest;
    }
  });
  if (line) lines.push(line);
  return lines;
}

export function buildCustomLesson(rawText) {
  const text = sanitizePracticeText(rawText);
  if (text.length < MIN_CUSTOM_PRACTICE_CHARS) return null;
  const lines = wrapParagraph(text, 52);
  return {
    id: CUSTOM_PRACTICE_ID,
    title: 'Your own text',
    focus: 'your text',
    practice: true,
    section: 'mastery',
    sectionTitle: 'Mastery',
    timeLimitMs: 0,
    lines,
    text,
    length: text.length,
    minutes: Math.max(1, Math.round(text.length / 180)),
  };
}
