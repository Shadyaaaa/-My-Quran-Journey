import { h, button, icon, guide, land, wait } from '../ui.js';
import { say, effect } from '../audio.js';
import { WORLDS, questionsFor, shuffle, pic } from '../content.js';
import { firstStage, nextStage, levelFrom, stageOver, patchChild, dayKey, PASS, support, earn } from '../progress.js';
import { skillReport } from './report.js';

const WHY = ['سنبدأ من الحروف: نسمعها، ونكتبها، ونلعب بها.', 'الحروف معروفة! سنبدأ من الحركات: الفتحة والكسرة والضمّة.', 'الحروف والحركات معروفة! سنبدأ من قراءة الكلمات.', 'القراءة ممتازة! سنبدأ من المصحف مباشرة.'];

/** Measures four skills, starting by age and moving up or down. The child only ever sees friendly thanks. */
const PLAN = { more: 'سنساعد أكثر في البداية: تلميحات أسرع وخيارات أقلّ.', usual: 'سنساعد عند الحاجة.', less: 'الأداء ممتاز! سنترك فرصة أكبر للتفكير وحده.' };
export default function pretest(root, app) {
  const c = app.child, g = guide(say), box = h('section', { class: 'stage' }), dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const results = {}, scores = {}, missed = []; let stage = firstStage(c.age), left = [], right = 0, asked = 0, alive = true;
  root.append(land('harakat'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), dots), box, g.el);

  function intro() {
    box.replaceChildren(h('div', { class: 'panel' }, h('h1', {}, 'لعبة البداية'), h('p', {}, 'للأهل: أسئلة قصيرة تقيس الحروف والحركات والكلمات والجمل. يمكنكم قراءة السؤال بصوت عالٍ، ولندع الطفل يختار وحده.'),
      button('primary wide', '', icon.next, begin, 'هيّا نلعب'), button('quiet', '', null, () => { app.set(patchChild(app.state, c.id, { level: 1 })); app.go('talk', { kind: 'first' }); }, 'نبدأ من الحروف دون أسئلة')));
    g.tell(`يا ${c.name}، هيّا نلعب لعبة الأسئلة! لا توجد إجابات خاطئة، نريد فقط أن نعرف من أين نبدأ.`, undefined, 'wave');
  }
  function begin() { left = questionsFor(stage); right = asked = 0; ask(); }
  function ask() {
    const q = left.shift(); let answered = false; dots.append(h('i'));
    const reply = ok => {
      if (answered) return; answered = true; // a double tap counts once
      asked++; if (ok) right++; else if (q.tests) missed.push(q.tests); effect('tap');
      if (!stageOver(right, asked)) return ask();
      results[stage] = right >= PASS; scores[stage] = [right, asked]; const n = nextStage(stage, results);
      if (n) { stage = n; begin(); } else place(levelFrom(results));
    };
    const pictures = stage === 4;
    box.replaceChildren(h('div', { class: `choose${stage === 3 ? ' wide-cards' : ''}` }, h('div', { class: 'prompt' }, q.picture && h('img', { class: 'show', src: pic(q.picture), alt: '' }), q.text && h('div', { class: 'read sentence' }, q.text), button('listen', 'لنستمع مرة أخرى', icon.sound, () => g.tell(q.q, q.say ?? q.q, 'point'))),
      h('div', { class: 'cards', style: `--n:${q.options.length}` }, shuffle(q.options).map(o => h('button', { type: 'button', class: 'card', 'data-answer': o === q.options[0] ? 'yes' : null, onclick: () => reply(o === q.options[0]) }, pictures ? h('img', { src: pic(o), alt: '' }) : o))),
      button('', '', null, () => reply(false), 'لم نتعلّمه بعد')));
    g.tell(q.q, q.say ?? q.q, 'point');
  }
  async function place(level) {
    const tests = [...c.tests, { day: dayKey(), level, scores, missed: [...new Set(missed)] }].slice(-6);
    app.set(earn(patchChild(app.state, c.id, { level, tests, recent: [], fixed: [] }), c.id, 20)); effect('win'); await wait(150); if (!alive) return;
    box.replaceChildren(h('div', { class: 'panel' }, h('h1', {}, `نبدأ من: ${WORLDS[level - 1].name}`), h('p', {}, WHY[level - 1]), skillReport(app.child), h('p', { class: 'help' }, PLAN[support(app.child)]), button('primary wide', '', icon.next, () => app.go('talk', { kind: 'first' }), 'هيّا نبدأ الرحلة')));
    g.tell(`شكرًا يا ${c.name}! وجدنا نقطة البداية.`, undefined, 'cheer');
  }
  intro();
  return () => { alive = false; };
}
