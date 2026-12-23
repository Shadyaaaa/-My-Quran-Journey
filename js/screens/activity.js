// The shared frame of every lesson: progress bar, guide, steps, stars at the end.
import { h, button, icon, guide, stars, confetti, land, wait } from '../ui.js';
import { say, effect, stopReciting, canSay } from '../audio.js';
import { shuffle, arabicDigits } from '../content.js';
import { starsFor, balance, support } from '../progress.js';
import { coin } from '../play.js';
import { live } from '../friends.js';
import { praise, comfort } from '../talk.js';

const WORLD = ['letters', 'harakat', 'words', 'quran', 'english', 'math'];
const HINT_AFTER = { more: 1, usual: 2, less: 3 };
export function activity(root, app, { id, theme, steps, finish, practice }) {
  const help = support(app.child);
  const home = ['map', { world: WORLD.indexOf(theme) }];
  const g = guide(say), fill = h('i'), stage = h('section', { class: 'stage' });
  let step = 0, mistakes = 0, alive = true, tidy = null;
  const next = button('primary next', '', icon.next, () => ctx.advance(), 'التالي'); next.hidden = true;
  const ctx = {
    root, stage, g, name: app.child.name, age: app.child.age ?? 6, help, count: help === 'more' ? 3 : help === 'less' || (app.child.age ?? 6) >= 7 ? 4 : 3,
    get alive() { return alive; }, get step() { return step; },
    ready() { next.hidden = false; }, miss() { mistakes++; ctx.missed?.(); },
    advance() { if (!alive || step >= steps.length) return; stopReciting(); step++; run(); },
  };
  root.append(land(theme), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go(...home)),
    h('div', { class: 'progress', role: 'img', 'aria-label': 'تقدّم الدرس' }, fill)), stage, g.el, next);
  function run() {
    tidy?.(); tidy = null; next.hidden = true; stage.replaceChildren(); delete stage.dataset.step;
    fill.style.transform = `translateX(${(1 - (step + .12) / (steps.length + .12)) * 100}%)`;
    const r = step < steps.length ? steps[step](ctx) : done(); tidy = typeof r === 'function' ? r : null;
  }
  function done() {
    const before = Object.keys(app.child.done).length, n = starsFor(mistakes), had = balance(app.child); if (practice) practice(n); else app.finish(id, n); const won = balance(app.child) - had;
    const after = Object.keys(app.child.done).length, f = finish(ctx);
    const onward = n === 1 ? ['talk', { kind: 'brave', then: home }] : after > before && after % 5 === 0 ? ['talk', { kind: 'milestone', then: home, count: `${arabicDigits(after)} ${after <= 10 ? 'دروس' : 'درسًا'}` }] : home;
    effect('win'); if (!f.quiet) confetti(root);
    stage.append(h('div', { class: 'done' }, h('div', { class: 'party' }, f.show, !f.quiet && live(app.child.avatar, 'dance')), stars(n), won > 0 && app.state.settings.fun && h('p', { class: 'won', role: 'status' }, h('span', { class: 'ico', svg: coin }), h('b', { dir: 'ltr' }, `+${arabicDigits(won)}`)), button('primary wide', '', icon.next, () => app.go(...onward), 'نُكمل الرحلة')));
    g.tell(f.say, f.spoken, 'cheer');
  }
  run();
  return () => { alive = false; tidy?.(); };
}

/** One question with big cards. `first` is the answer. */
export function choose(ctx, { ask, spoken = ask, options, first = options[0], show, picture, face, names = o => o, wide, yes, on = () => ctx.advance() }) {
  let tries = 0, solved = false;
  // A sound that is not recorded yet is shown instead, so the question is always clear.
  const cue = Array.isArray(spoken) && !picture && !face && !show && !canSay(spoken.at(-1)) ? h('div', { class: 'read target' }, first) : '';
  const again = () => ctx.g.tell(ask, spoken, 'point');
  const cards = shuffle(options).map(o => {
    const b = h('button', { type: 'button', class: 'card', 'aria-label': picture ? o : `الإجابة ${names(o)}`, 'data-answer': o === first ? 'yes' : null, onclick: async () => {
      if (solved) return;
      if (o === first) {
        solved = true; effect('good'); b.classList.add('yes'); if (tries) ctx.miss();
        await Promise.all([yes ? ctx.g.tell(yes.show, yes.spoken, 'cheer') : ctx.g.tell(praise(ctx.name), undefined, 'cheer'), wait(1100)]); if (ctx.alive) on();
      } else {
        tries++; effect('soft'); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400);
        if (tries >= HINT_AFTER[ctx.help ?? 'usual']) cards.find(c => c.dataset.answer).classList.add('hint');
        if (ctx.help === 'more') b.disabled = true; // one wrong choice fewer
        ctx.g.tell(comfort(ctx.name), undefined, 'think');
      }
    } }, picture ? h('img', { src: picture(o), alt: '' }) : face ? face(o) : o);
    return b;
  });
  ctx.stage.append(h('div', { class: `choose${wide ? ' wide-cards' : ''}` }, h('div', { class: 'prompt' }, show ?? cue, button('listen', 'لنستمع مرة أخرى', icon.sound, again)), h('div', { class: 'cards', style: `--n:${options.length}` }, cards)));
  again();
}
