// Every surah of Juz Amma in the order of the mushaf. Listening to the Quran is never locked.
import { h, button, icon, stars, land, guide } from '../ui.js';
import { say, effect } from '../audio.js';
import { SURAHS } from '../quran-data.js';
import { INDEX, arabicDigits } from '../content.js';
export default function surahs(root, app) {
  const c = app.child, g = guide(say), done = INDEX.filter(n => c.done[`surah-${n}`]).length;
  root.append(land('quran'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map', { world: 3 })), h('h1', {}, 'جزء عمّ')),
    h('ol', { class: 'surahs' }, INDEX.map(n => { const s = SURAHS[n], at = c.place?.[n], star = c.done[`surah-${n}`]; return h('li', {}, h('button', { type: 'button', class: star ? 'done' : '', 'data-surah': n, onclick: () => { effect('tap'); app.go('surah', { id: `surah-${n}`, surah: n }); } },
      h('span', { class: 'num' }, arabicDigits(n)), h('span', {}, h('b', {}, s.name), h('small', {}, at ? `نُكمل من الآية ${arabicDigits(at)}` : `الآيات: ${arabicDigits(s.ayahs.length)}`)), star ? stars(star) : '')); })), g.el);
  g.tell(`قرأنا ${arabicDigits(done)} من ٣٨ سورة. أيّ سورة نختار؟`, undefined, 'wave');
  const away = setTimeout(() => g.el.classList.add('hush'), 6000); return () => clearTimeout(away); // then the list has the screen to itself
}
