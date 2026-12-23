import * as P from './progress.js';
import { configure, setChildName, stopReciting } from './audio.js';
import { startHelper } from './helper.js';
import * as accounts from './accounts.js';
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
import account from './screens/account.js';
import voices from './screens/voices.js';
import memory from './screens/memory.js';
import album from './screens/album.js';
import { setLanguage, setNameInEnglish } from './i18n.js';
import { arabicName } from './names.js';
import { setCompanion } from './ui.js';
import board from './screens/board.js';
import parents from './screens/parents.js';

const screens = { map, welcome, lesson, talk, pretest, haraka, words, find, surah, balloons, colour, board, parents, account, voices, memory, album };
const ACTIVITY = new Set(['lesson', 'haraka', 'words', 'find']);
const root = document.getElementById('app');
startHelper(root);

let state = P.empty(), saved = true;
try { state = P.parse(localStorage.getItem(P.KEY)); } catch { saved = false; }

const dress = () => { configure(state.settings); document.documentElement.dataset.look = state.settings.look; const c = P.child(state); setLanguage(state.settings.lang, c?.gender === 'girl'); setCompanion(c?.gender); const n = c ? shownName(c.name) : ''; setChildName(n); setNameInEnglish(n, c?.name); };
const shownName = n => state.settings.lang === 'en' ? n : arabicName(n);
export const app = {
  get state() { return state; },
  /** The active child, with the name written for the chosen language. */
  get child() { const c = P.child(state); return c && { ...c, name: shownName(c.name) }; },
  get canSave() { return saved; },
  set(next) {
    app.keep(next); accounts.changed();
  },
  /** Saves on this device without sending it to the account. */
  keep(next) {
    state = next; dress();
    try { localStorage.setItem(P.KEY, JSON.stringify(state)); saved = true; } catch { saved = false; }
  },
  finish(stop, stars) { app.set(P.complete(state, state.active, stop, stars, P.dayKey())); },
  go(name, params = {}) {
    stopReciting(); leave?.(); leave = null;
    if (!state.owner && accounts.wanted() && !['account', 'welcome'].includes(name)) name = 'account';
    if (!app.child && !['welcome', 'account'].includes(name)) name = 'welcome';
    dress(); root.replaceChildren(); root.className = `screen-${name}${ACTIVITY.has(name) ? ' activity' : ''}`; scrollTo(0, 0);
    leave = screens[name](root, app, params) || null;
    root.querySelector('[data-focus]')?.focus({ preventScroll: true });
  },
};
let leave = null;
dress();
document.addEventListener('visibilitychange', () => { if (document.hidden) stopReciting(); });
accounts.start(app).then(to => app.go(...to));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
