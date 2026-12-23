import { companionName } from './ui.js';
// What the companion says. Gentle, short, always "we". `n` is the child's name.
let last = -1;
const pick = list => { let i; do i = Math.floor(Math.random() * list.length); while (list.length > 1 && i === last); last = i; return list[i]; };

export const PRAISE = n => [`أحسنت يا ${n}! إجابة صحيحة.`, `رائع يا ${n}! هذا صحيح.`, `ما شاء الله يا ${n}!`, `ممتاز يا ${n}! عينان ذكيّتان.`, `نعم يا ${n}! عرفناها.`];
export const praise = n => pick(PRAISE(n));
export const COMFORT = n => [`لا بأس يا ${n}، هيّا نحاول مرة أخرى.`, `قريب جدًّا يا ${n}! هيّا ننظر جيدًا.`, `كل محاولة تجعلنا أقوى يا ${n}.`, `خطوة خطوة يا ${n}، أنا هنا.`];
export const comfort = n => pick(COMFORT(n));
export const WROTE = n => [`خطّ جميل يا ${n}!`, `ما أجمل ما كتبنا يا ${n}!`, `يد ماهرة يا ${n}!`];
export const wrote = n => pick(WROTE(n));

const hello = () => { const t = new Date().getHours(); return t < 12 ? 'صباح الخير' : 'مساء الخير'; };
const CAN = { text: 'أنا أستطيع!', big: true };

/** Conversations. Each part: what the companion says, and the answers the child can tap (`to` = next part). */
export const TALKS = {
  first: n => ({
    start: { say: `السلام عليكم يا ${n}! أنا ${companionName()}، صديق الرحلة.`, answers: [{ text: 'وعليكم السلام!', to: 'plan' }] },
    plan: { say: 'سنتعلّم خطوة صغيرة كل يوم، حتى نقرأ القرآن بأنفسنا.', answers: [{ text: 'وإن أخطأت؟', to: 'wrong' }, { text: 'هيّا بنا!', to: 'can' }] },
    wrong: { say: 'الخطأ صديقنا! كل من تعلّم القراءة أخطأ ثم حاول من جديد.', answers: [{ text: 'فهمت!', to: 'can' }] },
    can: { say: `هيّا نقولها بصوت قويّ يا ${n}: أنا أستطيع!`, answers: [CAN] },
  }),
  daily: n => ({
    start: { say: `${hello()} يا ${n}! كيف نشعر اليوم؟`, answers: [{ text: 'بفرح', pic: 'happy', to: 'happy' }, { text: 'بهدوء', pic: 'calm', to: 'calm' }, { text: 'بالنعاس', pic: 'sleepy', to: 'sleepy' }] },
    happy: { say: 'ما أجمل هذا! الفرح يجعل التعلّم أسهل.', answers: [{ text: 'هيّا!', to: 'can' }] },
    calm: { say: 'الهدوء رائع، نسمع به الحروف جيدًا.', answers: [{ text: 'هيّا!', to: 'can' }] },
    sleepy: { say: 'لا بأس. هيّا نتنفّس معًا ببطء: شهيق… زفير. درس واحد قصير يكفي.', answers: [{ text: 'أشعر بنشاط!', to: 'can' }] },
    can: { say: `أنا فخور بك يا ${n}. هيّا نقولها معًا: أنا أستطيع!`, answers: [CAN] },
  }),
  brave: n => ({
    start: { say: `كان هذا الدرس صعبًا يا ${n}، ومع ذلك أكملناه!`, answers: [{ text: 'نعم، أكملته', to: 'grow' }] },
    grow: { say: 'هذه هي الشجاعة. الدرس الصعب اليوم يصير سهلًا غدًا.', answers: [{ text: 'سأحاول من جديد', big: true }] },
  }),
  milestone: (n, count) => ({
    start: { say: `انظر كم مشينا يا ${n}! أتممنا ${count}.`, voice: `ما شاء الله يا ${n}!`, pic: 'trophy', answers: [{ text: 'ما شاء الله!', to: 'home' }] },
    home: { say: 'هيّا نخبر أحدًا نحبّه في البيت بما تعلّمناه اليوم.', answers: [{ text: 'سأخبرهم', big: true }] },
  }),
  chat: n => pick([
    { start: { say: `هل تعلم يا ${n}؟ الهدهد مذكور في القرآن الكريم، في سورة النمل.`, answers: [{ text: 'حقًّا؟', to: 'b' }] }, b: { say: 'نعم! في قصة النبي سليمان عليه السلام. سنقرؤها يومًا بأنفسنا.', answers: [{ text: 'إن شاء الله', big: true }] } },
    { start: { say: `ما أصعب شيء الآن يا ${n}؟`, answers: [{ text: 'الكتابة', pic: 'pencil', to: 'w' }, { text: 'القراءة', pic: 'green_book', to: 'r' }] }, w: { say: 'نكتب ببطء، واليد تتعلّم وحدها. ثلاث مرات كل يوم تكفي.', answers: [{ text: 'سأجرّب', big: true }] }, r: { say: 'نقرأ حرفًا ثم حرفًا، ثم نجمعها. لا داعي للسرعة.', answers: [{ text: 'سأجرّب', big: true }] } },
    { start: { say: `أخبرني يا ${n}، ماذا نفعل عندما نخطئ؟`, answers: [{ text: 'نحاول من جديد', to: 'y' }, { text: 'نطلب المساعدة', to: 'y' }] }, y: { say: 'إجابة حكيمة! هكذا يتعلّم الأبطال.', answers: [{ text: 'أنا بطل الرحلة', big: true }] } },
  ]),
};
