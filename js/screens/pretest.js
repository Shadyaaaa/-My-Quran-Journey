import { h, button, icon, guide, land, wait, confetti } from '../ui.js';
import { live } from '../friends.js';
import { coin } from '../play.js';
import { shape, COLORS } from './round.js';
import { say, effect } from '../audio.js';
import { WORLDS, questionsFor, shuffle, pic, arabicDigits } from '../content.js';
import { firstStage, nextStage, levelFrom, stageOver, patchChild, dayKey, PASS, support, earn } from '../progress.js';
import { skillReport } from './report.js';

const WHY = ['سنبدأ من الحروف: نسمعها، ونكتبها، ونلعب بها.', 'الحروف معروفة! سنبدأ من الحركات: الفتحة والكسرة والضمّة.', 'الحروف والحركات معروفة! سنبدأ من قراءة الكلمات.', 'القراءة ممتازة! سنبدأ من المصحف مباشرة.'];

/** Measures four skills, starting by age and moving up or down. The child only ever sees friendly thanks. */
const PLAN = { more: 'سنساعد أكثر في البداية: تلميحات أسرع وخيارات أقلّ.', usual: 'سنساعد عند الحاجة.', less: 'الأداء ممتاز! سنترك فرصة أكبر للتفكير وحده.' };
export default function pretest(root, app) {
  const c = app.child, g = guide(say), box = h('section', { class: 'stage' }), dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const results = {}, scores = {}, missed = []; let stage = firstStage(c.age), left = [], right = 0, asked = 0, alive = true;
  const first = !c.tests.length, FRIENDS = ['duck', 'cat', 'elephant', 'giraffe'];
  // The trail: the child's friend hops towards the treasure with every answer, right or wrong. Finished stages bring a new friend along.
  const hero = h('img', { class: 'hero', src: pic(c.avatar), alt: '' }), team = h('span', { class: 'team' }), chest = h('img', { class: 'treasure', src: pic('wrapped_gift'), alt: '' }), trail = h('div', { class: 'trail', role: 'img', 'aria-label': 'الطريق إلى الكنز' }, h('i'), h('span', { class: 'walkers' }, team, hero), chest);
  let steps = 0, friends = 0;
  const walk = () => { trail.style.setProperty('--at', (steps ? .06 + .8 * (1 - .87 ** steps) : 0).toFixed(3)); hero.animate([{ transform: 'none' }, { transform: 'translateY(-22px) rotate(8deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
  root.append(land('harakat'), h('header', { class: 'bar quest-bar' }, first ? '' : button('round', 'خروج', icon.close, () => app.go('map')), trail, dots), box, g.el);

  function intro() {
    box.replaceChildren(h('div', { class: 'panel' }, live(c.avatar, 'dance quest-friend'), h('h1', {}, 'رحلة الكنز'), h('p', {}, 'نجيب عن أسئلة قصيرة، فنصل إلى الكنز ونعرف من أين نبدأ. كل إجابة خطوة!'),
      h('p', { class: 'help' }, 'للأهل: ندع الطفل يختار وحده، لنعرف مستواه الحقيقي.'), button('primary wide', '', icon.next, begin, 'هيّا إلى الكنز!')));
    g.tell(`يا ${c.name}، هيّا نلعب لعبة الأسئلة! لا توجد إجابات خاطئة، نريد فقط أن نعرف من أين نبدأ.`, undefined, 'wave');
  }
  function begin() { left = questionsFor(stage); right = asked = 0; ask(); }
  function ask() {
    const q = left.shift(); let answered = false; dots.append(h('i'));
    const reply = async (ok, card) => {
      if (answered) return; answered = true; // a double tap counts once
      asked++; steps++; if (ok) right++; else if (q.tests) missed.push(q.tests); effect('pop'); card?.classList.add('picked'); walk();
      await wait(480); if (!alive) return;
      if (!stageOver(right, asked)) return ask();
      results[stage] = right >= PASS; scores[stage] = [right, asked]; const n = nextStage(stage, results);
      if (n) { stage = n; await joined(); if (alive) begin(); } else place(levelFrom(results));
    };
    const skin = (o, i) => stage === 1 ? [h('span', { class: 'skin', svg: shape(COLORS[(asked + i) % 5]) }), h('b', {}, o)] : stage === 4 ? h('img', { src: pic(o), alt: '' }) : h('b', {}, o);
    box.replaceChildren(h('div', { class: `choose quest q${stage}` }, h('div', { class: 'prompt' }, q.picture && live(q.picture, 'show'), q.text && h('button', { type: 'button', class: 'read sentence', onclick: () => g.tell(q.q, q.say ?? q.q, 'point') }, q.text), button('listen', 'لنستمع مرة أخرى', icon.sound, () => g.tell(q.q, q.say ?? q.q, 'point'))),
      h('div', { class: 'cards', 'data-q': steps, style: `--n:${q.options.length}` }, shuffle(q.options).map((o, i) => h('button', { type: 'button', class: 'card', style: `--i:${i}`, 'data-answer': o === q.options[0] ? 'yes' : null, onclick: e => reply(o === q.options[0], e.currentTarget) }, skin(o, i)))),
      button('', '', null, () => reply(false), 'لم نتعلّمه بعد')));
    g.tell(q.q, q.say ?? q.q, 'point');
  }
  /** Between stages: a new friend joins the walk. It comes whatever the answers were. */
  async function joined() {
    const f = FRIENDS[friends++ % FRIENDS.length]; effect('win'); box.replaceChildren(h('div', { class: 'panel joined' }, live(f, 'dance'), h('h1', {}, 'صديق جديد معنا!'))); team.append(h('img', { src: pic(f), alt: '' }));
    g.tell(`كل محاولة تجعلنا أقوى يا ${c.name}.`, undefined, 'cheer'); await wait(1900);
  }
  async function place(level) {
    const tests = [...c.tests, { day: dayKey(), level, scores, missed: [...new Set(missed)] }].slice(-6);
    app.set(earn(patchChild(app.state, c.id, { level, tests, recent: [], fixed: [] }), c.id, 20)); effect('win'); trail.style.setProperty('--at', 1); confetti(root); await wait(700); if (!alive) return;
    box.replaceChildren(h('div', { class: 'panel' }, h('p', { class: 'won' }, h('span', { class: 'ico', svg: coin }), h('b', { dir: 'ltr' }, `+${arabicDigits(20)}`)), h('h1', {}, `نبدأ من: ${WORLDS[level - 1].name}`), h('p', {}, WHY[level - 1]), skillReport(app.child), h('p', { class: 'help' }, PLAN[support(app.child)]), button('primary wide', '', icon.next, () => app.go('talk', { kind: 'first' }), 'هيّا نبدأ الرحلة')));
    g.tell(`شكرًا يا ${c.name}! وجدنا نقطة البداية.`, undefined, 'cheer');
  }
  intro();
  return () => { alive = false; };
}
