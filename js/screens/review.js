// A short round with the letters this child found hard.
import { activity, choose } from './activity.js';
import { h } from '../ui.js';
import { letter, choicesFor, reads, called } from '../content.js';
import { toReview, patchChild, earn } from '../progress.js';
import { praise } from '../talk.js';
export const hardLetters = c => toReview(c).filter(id => letter(id) && !letter(id).en);
export default function review(root, app) {
  const ids = hardLetters(app.child).slice(0, 5), name = app.child.name; if (!ids.length) { app.go('map'); return; }
  const knew = new Set(ids);
  return activity(root, app, { id: 'review', theme: 'letters', steps: ids.map(id => c => { const l = letter(id); c.missed = () => knew.delete(id); return choose(c, { ask: `أين ${called(l)}؟`, spoken: ['أين؟', called(l), ...reads(l)], options: choicesFor(id, c.count), first: l.char }); }),
    practice: () => { app.set(earn(patchChild(app.state, app.child.id, { fixed: [...app.child.fixed, ...knew].slice(-60) }), app.child.id, 10)); return 10; },
    finish: () => ({ show: h('div', { class: 'big-letter' }, letter(ids[0]).char), say: `أحسنت يا ${name}! راجعنا الحروف.`, spoken: praise(name) }) });
}
