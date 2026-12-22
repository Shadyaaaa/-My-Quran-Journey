import { h, button, icon, guide, land } from '../ui.js';
import { say, effect } from '../audio.js';
import { WORLDS, questionsFor, shuffle, pic } from '../content.js';
import { firstStage, nextStage, levelFrom, patchChild } from '../progress.js';

const WHY = ['سنبدأ من الحروف: نسمعها، ونكتبها، ونلعب بها.', 'الحروف معروفة! سنبدأ من الحركات: الفتحة والكسرة والضمّة.', 'الحروف والحركات معروفة! سنبدأ من قراءة الكلمات.', 'القراءة ممتازة! سنبدأ من المصحف مباشرة.'];

/** Finds the starting level. Never says "wrong": the child only sees friendly thanks. */
export default function pretest(root, app) {
  const c = app.child, g = guide(say), box = h('section', { class: 'stage' }), dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const results = {}; let stage = firstStage(c.age), left = [], right = 0, count = 0;
  root.append(land('harakat'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), dots), box, g.el);

  function intro() {
    box.replaceChildren(h('div', { class: 'panel' }, h('h1', {}, 'لعبة البداية'), h('p', {}, 'للأهل: أسئلة قصيرة تحدّد المستوى المناسب. يمكنكم قراءة السؤال بصوت عالٍ، ولندع الطفل يختار وحده.'),
      button('primary wide', '', icon.next, begin, 'هيّا نلعب'), button('quiet', '', null, () => place(1), 'نبدأ من الحروف دون أسئلة')));
    g.tell(`يا ${c.name}، هيّا نلعب لعبة الأسئلة! لا توجد إجابات خاطئة، نريد فقط أن نعرف من أين نبدأ.`);
  }
  function begin() { left = questionsFor(stage); right = 0; ask(); }
  function ask() {
    const q = left.shift(); count++;
    dots.append(h('i'));
    const reply = ok => {
      if (ok) right++; effect('tap');
      if (left.length) return ask();
      results[stage] = right >= 2; const n = nextStage(stage, results);
      if (n) { stage = n; begin(); } else place(levelFrom(results));
    };
    const words = stage === 3;
    box.replaceChildren(h('div', { class: `choose${words ? ' wide-cards' : ''}` }, h('div', { class: 'prompt' }, q.picture && h('img', { class: 'show', src: pic(q.picture), alt: '' }), button('listen', 'لنستمع مرة أخرى', icon.sound, () => g.tell(q.q))),
      h('div', { class: 'cards', style: `--n:${q.options.length}` }, shuffle(q.options).map(o => h('button', { type: 'button', class: 'card', 'data-answer': o === q.options[0] ? 'yes' : null, onclick: () => reply(o === q.options[0]) }, o))),
      button('', '', null, () => reply(false), 'لم نتعلّمه بعد')));
    g.tell(q.q);
  }
  function place(level) {
    app.set(patchChild(app.state, c.id, { level }));
    dots.replaceChildren(); effect('win');
    box.replaceChildren(h('div', { class: 'panel' }, h('img', { class: 'prize', src: pic('glowing_star'), alt: '' }), h('h1', {}, `نبدأ من: ${WORLDS[level - 1].name}`), h('p', {}, WHY[level - 1]),
      button('primary wide', '', icon.next, () => app.go('talk', { kind: 'first' }), 'هيّا نبدأ الرحلة')));
    g.tell(`شكرًا يا ${c.name}! وجدنا نقطة البداية.`);
  }
  intro();
}
