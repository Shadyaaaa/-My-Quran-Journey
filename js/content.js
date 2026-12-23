// What is taught, in order. Strokes are drawn in a 300×300 box, in writing order.
export const ALPHABET = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];

const DISH = y => `M246 ${y} C252 ${y + 62} 212 ${y + 82} 150 ${y + 82} C88 ${y + 82} 48 ${y + 62} 54 ${y}`;
const dot = (x, y) => ({ dot: true, x, y });

export const LETTERS = [
  { id: 'alif', char: 'أ', base: 'ا', name: 'الألِف', sound: 'أَ', word: 'أَسَد', pic: 'lion',
    strokes: [{ d: 'M150 134 L150 268' }, { d: 'M180 34 C152 14 116 32 126 58 C134 76 158 74 180 66 L112 100', thin: true }],
    ayah: { surah: 112, n: 1, box: [70.3, 52, 9, 21] } },
  { id: 'ba', char: 'ب', base: 'ب', name: 'الباء', sound: 'بَ', word: 'بَطّة', pic: 'duck',
    strokes: [{ d: DISH(100) }, dot(150, 240)],
    ayah: { surah: 1, n: 1, box: [61.5, 9, 13.5, 11] } },
  { id: 'ta', char: 'ت', base: 'ت', name: 'التاء', sound: 'تَ', word: 'تاج', pic: 'crown',
    strokes: [{ d: DISH(142) }, dot(180, 92), dot(120, 92)],
    ayah: { surah: 1, n: 5, box: [29.5, 45, 24, 11] } },
  { id: 'tha', char: 'ث', base: 'ث', name: 'الثاء', sound: 'ثَ', word: 'ثَعلَب', pic: 'fox',
    strokes: [{ d: DISH(156) }, dot(180, 112), dot(120, 112), dot(150, 62)],
    ayah: { surah: 113, n: 4, box: [26.5, 59.5, 18.5, 20] } },
  { id: 'jeem', char: 'ج', base: 'ج', name: 'الجيم', sound: 'جَ', word: 'جَمَل', pic: 'camel',
    strokes: [{ d: 'M76 92 C112 62 150 112 232 88 C140 104 82 142 86 196 C90 252 164 268 230 238' }, dot(166, 182)],
    ayah: { surah: 114, n: 6, box: [54, 83, 16, 14] } },
  { id: 'ha', char: 'ح', base: 'ح', name: 'الحاء', sound: 'حَ', word: 'حِصان', pic: 'horse',
    strokes: [{ d: 'M76 82 C112 52 150 102 232 78 C140 94 82 132 86 186 C90 242 164 258 230 228' }],
    ayah: { surah: 1, n: 2, box: [67.0, 21.1, 17.1, 10.9] } },
  { id: 'kha', char: 'خ', base: 'خ', name: 'الخاء', sound: 'خَ', word: 'خَروف', pic: 'ewe',
    strokes: [{ d: 'M76 112 C112 82 150 132 232 108 C140 124 82 158 86 206 C90 262 164 276 230 246' }, dot(150, 52)],
    ayah: { surah: 113, n: 2, box: [27.3, 39.8, 8.9, 18.6] } },
  { id: 'dal', char: 'د', base: 'د', name: 'الدال', sound: 'دَ', word: 'دُبّ', pic: 'bear',
    strokes: [{ d: 'M138 88 C188 108 216 160 204 202 C176 216 130 214 94 204' }],
    ayah: { surah: 112, n: 2, box: [41.4, 50.2, 14.9, 23.1] } },
  { id: 'dhal', char: 'ذ', base: 'ذ', name: 'الذال', sound: 'ذَ', word: 'ذِئب', pic: 'wolf',
    strokes: [{ d: 'M138 112 C188 130 216 178 204 218 C176 232 130 230 94 220' }, dot(142, 58)],
    ayah: { surah: 113, n: 1, box: [82.9, 39.8, 9.7, 18.6] } },
  { id: 'ra', char: 'ر', base: 'ر', name: 'الراء', sound: 'رَ', word: 'ريشة', pic: 'feather',
    strokes: [{ d: 'M188 108 C206 176 164 228 92 242' }],
    ayah: { surah: 1, n: 2, box: [46.1, 21.1, 13.7, 11.2] } },
  { id: 'zay', char: 'ز', base: 'ز', name: 'الزاي', sound: 'زَ', word: 'زَرافة', pic: 'giraffe',
    strokes: [{ d: 'M188 126 C206 190 164 240 92 254' }, dot(182, 68)],
    ayah: null },
  { id: 'seen', char: 'س', base: 'س', name: 'السين', sound: 'سَ', word: 'سَمَكة', pic: 'fish',
    strokes: [{ d: 'M268 112 C270 158 222 162 220 118 C222 162 174 162 172 114 C178 176 164 232 104 234 C48 236 30 194 42 148' }],
    ayah: { surah: 114, n: 1, box: [55.9, 32.7, 15.6, 15.2] } },
  { id: 'sheen', char: 'ش', base: 'ش', name: 'الشين', sound: 'شَ', word: 'شَمس', pic: 'sun',
    strokes: [{ d: 'M268 142 C270 186 222 190 220 148 C222 190 174 190 172 144 C178 204 164 256 104 258 C48 260 30 220 42 176' }, dot(242, 82), dot(192, 82), dot(217, 40)],
    ayah: { surah: 113, n: 2, box: [41.9, 39.8, 6.9, 18.6] } },
  { id: 'sad', char: 'ص', base: 'ص', name: 'الصاد', sound: 'صَ', word: 'صاروخ', pic: 'rocket',
    strokes: [{ d: 'M150 160 C178 104 246 90 262 126 C272 160 214 170 150 164 C150 140 148 130 146 122 C152 190 142 236 92 238 C42 240 26 200 38 158' }],
    ayah: { surah: 1, n: 6, box: [76.4, 56.4, 15.0, 10.5] } },
  { id: 'dad', char: 'ض', base: 'ض', name: 'الضاد', sound: 'ضَ', word: 'ضِفدَع', pic: 'frog',
    strokes: [{ d: 'M150 172 C178 116 246 102 262 138 C272 172 214 182 150 176 C150 152 148 142 146 134 C152 202 142 248 92 250 C42 252 26 212 38 170' }, dot(212, 62)],
    ayah: { surah: 1, n: 7, box: [37.4, 80.4, 24.7, 10.5] } },
  { id: 'tah', char: 'ط', base: 'ط', name: 'الطاء', sound: 'طَ', word: 'طائرة', pic: 'airplane',
    strokes: [{ d: 'M92 212 C128 148 214 124 234 166 C246 206 176 222 60 216' }, { d: 'M112 40 L112 206' }],
    ayah: { surah: 1, n: 7, box: [34.7, 56.4, 12.1, 10.5] } },
  { id: 'zah', char: 'ظ', base: 'ظ', name: 'الظاء', sound: 'ظَ', word: 'ظَرف', pic: 'envelope',
    strokes: [{ d: 'M92 212 C128 148 214 124 234 166 C246 206 176 222 60 216' }, { d: 'M112 40 L112 206' }, dot(190, 86)],
    ayah: null },
  { id: 'ayn', char: 'ع', base: 'ع', name: 'العين', sound: 'عَ', word: 'عِنَب', pic: 'grapes',
    strokes: [{ d: 'M192 66 C150 38 100 62 106 100 C112 130 156 134 194 120 C122 136 74 170 82 214 C92 262 170 270 226 238' }],
    ayah: { surah: 1, n: 5, box: [69.3, 45.3, 12.9, 10.2] } },
  { id: 'ghayn', char: 'غ', base: 'غ', name: 'الغين', sound: 'غَ', word: 'غَزال', pic: 'deer',
    strokes: [{ d: 'M192 98 C150 70 100 92 106 126 C112 152 156 156 194 142 C122 158 74 188 82 226 C92 272 170 280 226 250' }, dot(150, 40)],
    ayah: { surah: 113, n: 3, box: [84.9, 59.9, 13.3, 19.6] } },
  { id: 'fa', char: 'ف', base: 'ف', name: 'الفاء', sound: 'فَ', word: 'فيل', pic: 'elephant',
    strokes: [{ d: 'M228 136 C186 146 178 92 212 86 C250 86 250 150 238 176 C216 218 62 222 48 140' }, dot(212, 36)],
    ayah: { surah: 113, n: 1, box: [61.0, 39.8, 11.1, 18.6] } },
  { id: 'qaf', char: 'ق', base: 'ق', name: 'القاف', sound: 'قَ', word: 'قَمَر', pic: 'crescent_moon',
    strokes: [{ d: 'M204 128 C162 138 156 84 190 78 C230 78 226 150 218 186 C204 254 64 262 66 162' }, dot(214, 28), dot(164, 28)],
    ayah: { surah: 112, n: 1, box: [92.1, 50.2, 6.4, 23.1] } },
  { id: 'kaf', char: 'ك', base: 'ك', name: 'الكاف', sound: 'كَ', word: 'كِتاب', pic: 'green_book',
    strokes: [{ d: 'M232 48 L232 168 C230 222 64 226 54 146' }, { d: 'M170 104 C132 96 126 126 152 130 C174 136 158 160 124 154', thin: true }],
    ayah: { surah: 112, n: 4, box: [38.6, 74.6, 15.4, 21.1] } },
  { id: 'lam', char: 'ل', base: 'ل', name: 'اللام', sound: 'لَ', word: 'لَيمون', pic: 'lemon',
    strokes: [{ d: 'M204 42 L204 186 C200 262 72 264 76 166' }],
    ayah: { surah: 1, n: 2, box: [59.3, 21.1, 8.1, 10.9] } },
  { id: 'meem', char: 'م', base: 'م', name: 'الميم', sound: 'مَ', word: 'مِفتاح', pic: 'key',
    strokes: [{ d: 'M126 132 C140 84 210 84 208 130 C204 170 146 166 126 134 C96 132 88 166 90 262' }],
    ayah: { surah: 1, n: 4, box: [36.9, 32.7, 15.9, 11.3] } },
  { id: 'noon', char: 'ن', base: 'ن', name: 'النون', sound: 'نَ', word: 'نَحلة', pic: 'honeybee',
    strokes: [{ d: 'M234 104 C250 180 214 232 150 232 C86 232 50 180 66 104' }, dot(150, 104)],
    ayah: { surah: 114, n: 2, box: [17.9, 32.7, 17.7, 15.2] } },
  { id: 'heh', char: 'ه', base: 'ه', name: 'الهاء', sound: 'هَ', word: 'هَدِيّة', pic: 'wrapped_gift',
    strokes: [{ d: 'M156 62 C96 104 74 158 94 196 C120 236 200 230 212 182 C216 134 184 92 146 72' }],
    ayah: { surah: 112, n: 1, box: [86.1, 50.2, 6.0, 23.1] } },
  { id: 'waw', char: 'و', base: 'و', name: 'الواو', sound: 'وَ', word: 'وَردة', pic: 'rose',
    strokes: [{ d: 'M206 140 C160 152 152 88 190 84 C232 84 226 160 206 194 C184 228 138 244 88 246' }],
    ayah: { surah: 112, n: 3, box: [16.7, 50.2, 6.7, 23.1] } },
  { id: 'yeh', char: 'ي', base: 'ي', name: 'الياء', sound: 'يَ', word: 'يَد', pic: 'hand',
    strokes: [{ d: 'M232 92 C196 58 140 78 152 112 C164 138 222 128 220 164 C212 214 72 222 58 136' }, dot(166, 264), dot(116, 264)],
    ayah: { surah: 1, n: 4, box: [28.4, 32.7, 8.4, 11.3] } },
];
// English letters, explained in Arabic. Capital letters are traced.
const line = (...p) => ({ d: 'M' + p.join(' L') }), curve = d => ({ d });
export const ENGLISH = [
  ['A', 'Apple', 'تُفّاحة', 'red_apple', line('150 50', '72 250'), line('150 50', '228 250'), line('102 178', '198 178')],
  ['B', 'Bear', 'دُبّ', 'bear', line('92 50', '92 250'), curve('M92 50 C220 50 220 145 92 145 C240 145 240 250 92 250')],
  ['C', 'Cat', 'قِطّة', 'cat', curve('M226 92 C180 28 74 52 74 150 C74 250 182 272 226 208')],
  ['D', 'Duck', 'بَطّة', 'duck', line('92 50', '92 250'), curve('M92 50 C270 50 270 250 92 250')],
  ['E', 'Elephant', 'فيل', 'elephant', line('96 50', '96 250'), line('96 50', '216 50'), line('96 150', '196 150'), line('96 250', '216 250')],
  ['F', 'Fish', 'سَمَكة', 'fish', line('96 50', '96 250'), line('96 50', '216 50'), line('96 150', '196 150')],
  ['G', 'Grapes', 'عِنَب', 'grapes', curve('M226 92 C180 28 74 52 74 150 C74 262 226 272 226 162 L164 162')],
  ['H', 'Horse', 'حِصان', 'horse', line('82 50', '82 250'), line('218 50', '218 250'), line('82 150', '218 150')],
  ['I', 'Ice cream', 'مُثَلَّجات', 'ice_cream', line('150 50', '150 250')],
  ['J', 'Jeans', 'بِنطال', 'jeans', curve('M196 50 L196 190 C196 262 92 262 86 196')],
  ['K', 'Key', 'مِفتاح', 'key', line('92 50', '92 250'), line('216 50', '96 156'), line('130 128', '220 250')],
  ['L', 'Lion', 'أَسَد', 'lion', line('96 50', '96 250', '216 250')],
  ['M', 'Moon', 'قَمَر', 'crescent_moon', line('68 250', '68 50', '150 176', '232 50', '232 250')],
  ['N', 'Nut', 'فول', 'nut', line('80 250', '80 50', '220 250', '220 50')],
  ['O', 'Orange', 'بُرتُقالة', 'orange', curve('M150 50 C50 50 50 250 150 250 C250 250 250 50 156 50')],
  ['P', 'Panda', 'باندا', 'panda', line('92 50', '92 250'), curve('M92 50 C240 50 240 162 92 162')],
  ['Q', 'Queen', 'مَلِكة', 'crown', curve('M150 50 C50 50 50 250 150 250 C250 250 250 50 156 50'), line('172 196', '232 262')],
  ['R', 'Rabbit', 'أَرنَب', 'rabbit_face', line('92 50', '92 250'), curve('M92 50 C234 50 234 156 92 156'), line('136 156', '220 250')],
  ['S', 'Sun', 'شَمس', 'sun', curve('M216 92 C192 34 86 38 90 102 C94 156 216 140 216 200 C216 266 100 272 80 206')],
  ['T', 'Tree', 'شَجَرة', 'tree', line('72 50', '228 50'), line('150 50', '150 250')],
  ['U', 'Umbrella', 'مِظَلّة', 'umbrella', curve('M82 50 L82 170 C82 276 218 276 218 170 L218 50')],
  ['V', 'Violin', 'كَمان', 'violin', line('72 50', '150 250', '228 50')],
  ['W', 'Wolf', 'ذِئب', 'wolf', line('56 50', '104 250', '150 96', '196 250', '244 50')],
  ['X', 'Fox', 'ثَعلَب', 'fox', line('80 50', '220 250'), line('220 50', '80 250')],
  ['Y', 'Yo-yo', 'يويو', 'yoyo', line('76 50', '150 150'), line('224 50', '150 150', '150 250')],
  ['Z', 'Zebra', 'حِمار وَحشيّ', 'zebra', line('80 50', '220 50', '80 250', '220 250')],
].map(([char, word, ar, pic, ...strokes]) => ({ id: `en-${char.toLowerCase()}`, en: true, char, base: char, name: char, sound: char, word, ar, pic, strokes, ayah: null }));
/** The sound each English letter makes at the start of its word, spelled the way a voice reads it. */
const PHONICS = Object.fromEntries('A:ah B:buh C:kuh D:duh E:eh F:fuh G:guh H:huh I:eye J:juh K:kuh L:luh M:muh N:nuh O:oh P:puh Q:kwuh R:ruh S:suh T:tuh U:uh V:vuh W:wuh X:ks Y:yuh Z:zuh'.split(' ').map(x => x.split(':')));
/** A letter as the companion reads it: its sound, twice. English says the letter's name first. */
export const reads = l => l.en ? [l.char, PHONICS[l.char], PHONICS[l.char]] : [l.sound, l.sound];
/** How a letter is called: in Arabic with its name, in English just the letter, so the companion says it in English. */
export const called = l => l.en ? l.char : `حرف ${l.name}`;
export const letter = id => LETTERS.find(l => l.id === id) ?? ENGLISH.find(l => l.id === id);
/** What each picture is called in English, for the English and two-language versions. */
export const MEANING = Object.fromEntries('lion:lion duck:duck crown:crown fox:fox camel:camel horse:horse ewe:lamb bear:bear wolf:wolf feather:feather giraffe:giraffe fish:fish sun:sun rocket:rocket frog:frog airplane:airplane envelope:envelope grapes:grapes deer:gazelle elephant:elephant crescent_moon:moon green_book:book lemon:lemon key:key honeybee:bee wrapped_gift:gift rose:rose hand:hand door:door house:house pencil:pencil banana:banana tree:tree red_apple:apple'.split(' ').map(x => x.split(':')));
export const byChar = ch => LETTERS.find(l => l.char === ch || l.base === ch);
export const pic = name => `assets/pics/${({ rabbit: 'rabbit_face', cat_face: 'cat' })[name] ?? name}.webp`;

// Short vowels. In every round the first option is the answer.
const ALL_HARAKAT = [
  { id: 'fatha', name: 'الفتحة', sign: 'بَ', hint: 'الفتحة خطّ صغير فوق الحرف.', rounds: [['بَ', 'بِ', 'بُ'], ['سَ', 'سِ', 'سُ'], ['مَ', 'مِ', 'مُ'], ['كَ', 'كِ', 'كُ']] },
  { id: 'fatha-2', name: 'فتحات أكثر', sign: 'تَ', hint: 'الفتحة خطّ صغير فوق الحرف.', rounds: [['تَ', 'تِ', 'تُ'], ['دَ', 'دِ', 'دُ'], ['جَ', 'جِ', 'جُ'], ['شَ', 'شِ', 'شُ']] },
  { id: 'kasra', name: 'الكسرة', sign: 'بِ', hint: 'الكسرة خطّ صغير تحت الحرف.', rounds: [['بِ', 'بَ', 'بُ'], ['لِ', 'لَ', 'لُ'], ['نِ', 'نَ', 'نُ'], ['فِ', 'فَ', 'فُ']] },
  { id: 'kasra-2', name: 'كسرات أكثر', sign: 'زِ', hint: 'الكسرة خطّ صغير تحت الحرف.', rounds: [['زِ', 'زَ', 'زُ'], ['عِ', 'عَ', 'عُ'], ['حِ', 'حَ', 'حُ'], ['خِ', 'خَ', 'خُ']] },
  { id: 'damma', name: 'الضمّة', sign: 'بُ', hint: 'الضمّة واو صغيرة فوق الحرف.', rounds: [['بُ', 'بَ', 'بِ'], ['هُ', 'هَ', 'هِ'], ['رُ', 'رَ', 'رِ'], ['قُ', 'قَ', 'قِ']] },
  { id: 'damma-2', name: 'ضمّات أكثر', sign: 'تُ', hint: 'الضمّة واو صغيرة فوق الحرف.', rounds: [['تُ', 'تَ', 'تِ'], ['زُ', 'زَ', 'زِ'], ['شُ', 'شَ', 'شِ'], ['غُ', 'غَ', 'غِ']] },
  { id: 'mix', name: 'الحركات معًا', sign: 'بَتِ', hint: 'كل حرف مع حركته، واحدًا بعد الآخر.', rounds: [['بَتِ', 'بِتَ', 'بُتَ'], ['سَمِ', 'سُمَ', 'سِمُ'], ['لَكِ', 'لَكَ', 'لَكُ'], ['مَعَ', 'مِعَ', 'مُعِ']] },
  { id: 'sukoon', name: 'السكون', sign: 'بْ', hint: 'السكون دائرة صغيرة، والحرف معها يستريح.', rounds: [['مِنْ', 'مِنَ', 'مِنِ'], ['هَلْ', 'هَلَ', 'هَلُ'], ['كَمْ', 'كَمُ', 'كَمِ'], ['عَنْ', 'عَنَ', 'عَنُ']] },
  { id: 'madd', name: 'المدّ', sign: 'با', hint: 'مع المدّ يطول الصوت.', rounds: [['با', 'بو', 'بي'], ['نو', 'نا', 'ني'], ['مي', 'ما', 'مو'], ['سا', 'سو', 'سي']] },
  { id: 'madd-2', name: 'مدّ أكثر', sign: 'لا', hint: 'مع المدّ يطول الصوت.', rounds: [['لا', 'لو', 'لي'], ['في', 'فا', 'فو'], ['كو', 'كا', 'كي'], ['را', 'رو', 'ري']] },
  { id: 'shadda', name: 'الشدّة', sign: 'بَّ', hint: 'الشدّة تجعل الحرف قويًّا، كأنّه حرفان.', rounds: [['مَدَّ', 'مَدَ', 'مَدِ'], ['رَنَّ', 'رَنَ', 'رَنِ'], ['شَمَّ', 'شَمَ', 'شَمِ'], ['حَبَّ', 'حَبَ', 'حَبُ']] },
  { id: 'tanween', name: 'التنوين', sign: 'بٌ', hint: 'التنوين نون نسمعها في آخر الكلمة ولا نكتبها.', rounds: [['بٌ', 'بٍ', 'بًا'], ['تٍ', 'تٌ', 'تًا'], ['دًا', 'دٌ', 'دٍ'], ['مٌ', 'مٍ', 'مًا']] },
];
// These wait for a correct recording: a child never meets a lesson that cannot be heard.
const WAITING = new Set(['kasra-2', 'damma-2', 'mix', 'madd-2', 'shadda', 'tanween']);
export const HARAKAT = ALL_HARAKAT.filter(k => !WAITING.has(k.id));
export const WORDS = [
  { id: 'words-1', name: 'كلمات قصيرة', items: [['باب', 'door'], ['بَيْت', 'house'], ['قَلَم', 'pencil']] },
  { id: 'words-2', name: 'ثلاثة حروف', items: [['قَمَر', 'crescent_moon'], ['جَمَل', 'camel'], ['مَوْز', 'banana']] },
  { id: 'words-3', name: 'التاء المربوطة', items: [['سَمَكَة', 'fish'], ['شَجَرَة', 'tree'], ['وَرْدَة', 'rose']] },
  { id: 'words-4', name: 'كلمات طويلة', items: [['تُفّاحَة', 'red_apple'], ['مِفْتاح', 'key'], ['صاروخ', 'rocket']] },
  { id: 'words-5', name: 'حيوانات الغابة', items: [['أَسَد', 'lion'], ['دُبّ', 'bear'], ['فيل', 'elephant']] },
  { id: 'words-6', name: 'في المزرعة', items: [['حِصان', 'horse'], ['خَروف', 'ewe'], ['بَطَّة', 'duck']] },
  { id: 'words-7', name: 'في السماء', items: [['شَمْس', 'sun'], ['نَجْمَة', 'glowing_star'], ['طائِرَة', 'airplane']] },
  { id: 'words-8', name: 'فواكه لذيذة', items: [['عِنَب', 'grapes'], ['لَيْمون', 'lemon'], ['بُرْتُقالَة', 'orange']] },
  { id: 'words-9', name: 'حيوانات سريعة', items: [['غَزال', 'deer'], ['ثَعْلَب', 'fox'], ['أَرْنَب', 'rabbit_face']] },
  { id: 'words-10', name: 'أصدقاء صغار', items: [['قِطَّة', 'cat'], ['نَحْلَة', 'honeybee'], ['ضِفْدَع', 'frog']] },
  { id: 'words-11', name: 'في البيت', items: [['كِتاب', 'green_book'], ['هَدِيَّة', 'wrapped_gift'], ['مِظَلَّة', 'umbrella']] },
  { id: 'words-12', name: 'على المائدة', items: [['حَليب', 'milk'], ['بَيْضَة', 'egg'], ['فُطْر', 'mushroom']] },
  { id: 'words-13', name: 'في المدينة', items: [['سَيّارَة', 'car'], ['مَسْجِد', 'mosque'], ['بالون', 'balloon']] },
  { id: 'words-14', name: 'أشياء جميلة', items: [['تاج', 'crown'], ['ريشَة', 'feather'], ['رِسالَة', 'envelope']] },
];
/** Splits a word into letters, each keeping its own marks. */
export const pieces = w => w.match(/\p{L}\p{M}*/gu);

const Q = [1, 112, 113, 114, 108, 110, 111, 106, 109, 107]; // the shortest and best known first
const LONGER = Array.from({ length: 28 }, (_, i) => 105 - i); // then the rest of Juz Amma, back to An-Naba
/** Al-Fatiha and Juz Amma in the order of the mushaf. */
export const INDEX = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];
import { MATH } from './math.js';
export const WORLDS = [
  { id: 'letters', name: 'الحروف', stops: LETTERS.map(l => ({ id: l.id, kind: 'letter' })) },
  { id: 'harakat', name: 'الحركات', stops: HARAKAT.map(h => ({ id: h.id, kind: 'haraka' })) },
  { id: 'words', name: 'الكلمات', stops: WORDS.map(w => ({ id: w.id, kind: 'words' })) },
  { id: 'quran', name: 'القرآن', stops: Q.flatMap(n => [{ id: `surah-${n}`, kind: 'surah', surah: n }, { id: `find-${n}`, kind: 'find', surah: n }]).concat(LONGER.map(n => ({ id: `surah-${n}`, kind: 'surah', surah: n }))) },
  { id: 'english', name: 'English', stops: ENGLISH.map(l => ({ id: l.id, kind: 'letter' })) },
  { id: 'math', name: 'الرياضيات', stops: MATH },
];
export const ALL_STOPS = WORLDS.flatMap(w => w.stops);

export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const FAMILIES = ['بتثني', 'جحخ', 'دذرز', 'سشصض', 'طظ', 'عغ', 'فقو', 'كلأ', 'مه'];
const alike = ch => [...FAMILIES.find(f => f.includes(ch))].filter(c => c !== ch);
const LIKE_EN = ['EFLT', 'OQCG', 'MNWV', 'BPRD', 'IJL', 'KXYZ', 'SZ', 'UV', 'AHV'];
const near = l => l.en ? [...new Set(LIKE_EN.filter(f => f.includes(l.char)).join(''))].filter(c => c !== l.char) : alike(l.char);
const family = l => (l.en ? ENGLISH : LETTERS).map(x => x.char);
/** The answer, one look-alike, and clearly different letters. */
export function choicesFor(id, count = 3) {
  const l = letter(id), like = near(l), far = shuffle(family(l).filter(c => c !== l.char && !like.includes(c)));
  return shuffle([l.char, shuffle(like)[0], ...far.slice(0, count - 2)]);
}
/** Letters to float beside the target in the balloon game. */
export function distractorsFor(id) {
  const l = letter(id), like = near(l);
  return [...like, ...shuffle(family(l).filter(c => c !== l.char && !like.includes(c))).slice(0, 4)];
}

// The skill test: six questions for each stage. The first option is the answer.
const ask = (q, options, more = {}) => ({ q, options, ...more });
const VOWEL = [['الفتحة', 'َ'], ['الكسرة', 'ِ'], ['الضمّة', 'ُ']];
const SENTENCES = [['السَّمَكَةُ تَسْبَحُ في الماء', 'fish', 'lion', 'camel'], ['أَكَلَ الوَلَدُ مَوْزَةً صَفْراء', 'banana', 'red_apple', 'grapes'], ['ظَهَرَ القَمَرُ في اللَّيْل', 'crescent_moon', 'sun', 'rose'], ['في الحَديقَةِ وَرْدَةٌ حَمْراء', 'rose', 'tree', 'lemon'],
  ['تَأْكُلُ الزَّرافَةُ مِنَ الشَّجَرِ العالي', 'giraffe', 'duck', 'frog'], ['كَتَبَتْ سارَةُ بِالقَلَم', 'pencil', 'key', 'door'], ['طارَتِ الطّائِرَةُ فَوْقَ البُيوت', 'airplane', 'horse', 'fish']];
const LOOKALIKE_WORDS = [[['قَمَر', 'قَلَم', 'جَمَل'], 'crescent_moon'], [['باب', 'بَيْت', 'تاج'], 'door'], [['سَمَكَة', 'شَجَرَة', 'سَمَاء'], 'fish'], [['مِفْتاح', 'مِصْباح', 'تُفّاح'], 'key'], [['جَمَل', 'جَبَل', 'قَمَر'], 'camel'], [['تاج', 'باب', 'دَجاج'], 'crown'], [['شَجَرَة', 'سَمَكَة', 'شَعْرَة'], 'tree'], [['شَمْس', 'شَمْع', 'مَسْجِد'], 'sun'], [['بَطَّة', 'بَيْضَة', 'قِطَّة'], 'duck'], [['سَيّارَة', 'طائِرَة', 'سِتارَة'], 'car'], [['كِتاب', 'باب', 'كَلْب'], 'green_book']];
export function questionsFor(stage) {
  if (stage === 1) { // from every shape family, so the result covers the alphabet
    const one = shuffle(FAMILIES).slice(0, 6).map(f => byChar(shuffle([...f])[0]));
    return one.map(l => ask(`أين حرف ${l.name}؟`, [l.char, ...choicesFor(l.id, 4).filter(c => c !== l.char)], { tests: l.id, say: ['أين؟', `حرف ${l.name}`, l.sound] }));
  }
  if (stage === 2) return shuffle(['ba', 'seen', 'meem', 'lam', 'noon', 'fa', 'kaf']).slice(0, 6).map((id, i) => {
    const l = letter(id), v = VOWEL[i % 3]; return ask(`أين ${l.name} مع ${v[0]}؟`, [v, ...VOWEL.filter(x => x !== v)].map(x => l.char + x[1]), { tests: v[0], say: ['أين؟', l.char + v[1]] });
  });
  if (stage === 3) return shuffle(LOOKALIKE_WORDS).slice(0, 6).map(([o, p]) => ask('هيّا نقرأ: أيّ كلمة تناسب الصورة؟', o, { picture: p }));
  return shuffle(SENTENCES).slice(0, 6).map(([text, ...pics]) => ask('هيّا نقرأ الجملة، ثم نختار صورتها.', pics, { text }));
}
export const SKILLS = ['معرفة الحروف', 'قراءة الحركات', 'قراءة الكلمات', 'فهم الجمل'];

export const AVATARS = ['rabbit_face', 'cat', 'lion', 'panda', 'fox', 'bear', 'frog', 'elephant'];
export const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const arabicDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
