import * as P from './progress.js';
import { configure, stopReciting } from './audio.js';
import map from './screens/map.js';
import welcome from './screens/welcome.js';
import lesson from './screens/lesson.js';
import surah from './screens/surah.js';
import balloons from './screens/balloons.js';
import colour from './screens/colour.js';
import talk from './screens/talk.js';
import pretest from './screens/pretest.js';
import haraka from './screens/haraka.js';
import words from './screens/words.js';
import find from './screens/find.js';
import board from './screens/board.js';
import parents from './screens/parents.js';

const screens = { map, welcome, lesson, talk, pretest, haraka, words, find, surah, balloons, colour, board, parents };
const ACTIVITY = new Set(['lesson', 'haraka', 'words', 'find']);
const root = document.getElementById('app');

let state = P.empty(), saved = true;
try { state = P.parse(localStorage.getItem(P.KEY)); } catch { saved = false; }

export const app = {
  get state() { return state; },
  get child() { return P.child(state); },
  get canSave() { return saved; },
  set(next) {
    state = next; configure(state.settings);
    try { localStorage.setItem(P.KEY, JSON.stringify(state)); saved = true; } catch { saved = false; }
  },
  finish(stop, stars) { app.set(P.complete(state, state.active, stop, stars, P.dayKey())); },
  go(name, params = {}) {
    stopReciting(); leave?.(); leave = null;
    if (!app.child && name !== 'welcome') name = 'welcome';
    root.replaceChildren(); root.className = `screen-${name}${ACTIVITY.has(name) ? ' activity' : ''}`; scrollTo(0, 0);
    leave = screens[name](root, app, params) || null;
    root.querySelector('[data-focus]')?.focus({ preventScroll: true });
  },
};
let leave = null;
configure(state.settings);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopReciting(); });
app.go('map');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
