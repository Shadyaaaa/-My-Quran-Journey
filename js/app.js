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
import slice from './screens/slice.js';
import rest from './screens/rest.js';
import arcade from './screens/arcade.js';
import fly from './screens/fly.js';
import snake from './screens/snake.js';
import run from './screens/run.js';
import review from './screens/review.js';
import surahs from './screens/surahs.js';
import lessons from './screens/lessons.js';
import math from './screens/math.js';
import { lock } from './screens/gate.js';
import { forgetCode } from './pin.js';
import { startClock, timeUp } from './clock.js';
import album from './screens/album.js';
import { setLanguage, setNameInEnglish, setDigits } from './i18n.js';
import { arabicName } from './names.js';
import { setCompanion, h, button } from './ui.js';
import board from './screens/board.js';
import parents from './screens/parents.js';

const screens = { map, welcome, lesson, talk, pretest, haraka, words, find, surah, balloons, colour, board, parents, account, voices, memory, album, slice, rest, arcade, fly, snake, run, review, surahs, lessons, math };
const PLAY = new Set(['map', 'lesson', 'haraka', 'words', 'find', 'surah', 'talk', 'balloons', 'memory', 'colour', 'album', 'board', 'slice', 'arcade', 'fly', 'snake', 'run', 'review', 'surahs', 'lessons', 'math']); // a limit is checked between screens, so nothing is cut short
const ACTIVITY = new Set(['lesson', 'haraka', 'words', 'find', 'review']);
const STILL = new Set(['slice', 'balloons', 'colour', 'fly', 'snake', 'run', 'memory']);
const root = document.getElementById('app');

let state = P.empty(), saved = true;
try { state = P.parse(localStorage.getItem(P.KEY)); } catch { saved = false; }

const dress = () => { configure(state.settings); document.documentElement.dataset.look = state.settings.look; const c = P.child(state); setLanguage(state.settings.lang, c?.gender === 'girl'); setDigits(state.settings.digits); setCompanion(c?.gender); const n = c ? shownName(c.name) : ''; setChildName(n); setNameInEnglish(n, c?.name); };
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
    if (PLAY.has(name) && app.child && !app.child.tests.length) name = 'pretest'; // every child is placed first
    if (PLAY.has(name) && timeUp(state.active, state.settings.limit)) name = 'rest';
    if (['arcade', 'fly', 'snake', 'run'].includes(name) && !state.settings.fun) name = 'map';
    if (PLAY.has(name)) lock(); // leaving the parents' area closes its door
    document.documentElement.classList.toggle('still', STILL.has(name));
    dress(); root.replaceChildren(); root.className = `screen-${name}${ACTIVITY.has(name) ? ' activity' : ''}`; scrollTo(0, 0);
    leave = screens[name](root, app, params) || null;
    root.querySelector('[data-focus]')?.focus({ preventScroll: true });
  },
};
let leave = null;
dress(); startHelper(root, () => state.settings.hints ? { more: .65, usual: 1, less: 2.6 }[app.child ? P.support(app.child) : 'usual'] : 0); startClock(() => ['welcome', 'account', 'parents', 'voices', 'rest'].some(n => root.classList.contains(`screen-${n}`)) ? null : state.active);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopReciting(); });
accounts.start(app).then(to => { if (sessionStorage.getItem('fresh-login') && accounts.status() === 'in') { sessionStorage.removeItem('fresh-login'); forgetCode(); } app.go(...to); }); // a new login with Google may choose a new parents' code
// If something unexpected breaks, the child sees a friendly way back instead of a frozen page.
let broke = 0;
const trouble = e => { if (!(e.error || e.reason) || /AbortError|NotAllowedError/.test(`${(e.error ?? e.reason)?.name}`) || Date.now() - broke < 4000) return; broke = Date.now(); if (document.querySelector('.oops')) return;
  document.body.append(h('div', { class: 'oops', role: 'alertdialog' }, h('p', {}, 'حدث خطأ صغير. التقدّم محفوظ.'), button('primary', '', null, () => location.reload(), 'نبدأ من جديد'))); };
addEventListener('error', trouble); addEventListener('unhandledrejection', trouble);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
