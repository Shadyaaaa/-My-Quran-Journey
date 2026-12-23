// The playground: games that are only for fun. Points from lessons open them.
import { h, button, icon, land, guide } from '../ui.js';
import { say, effect } from '../audio.js';
import { arabicDigits, pic } from '../content.js';
import { balance, PRICE, ROUNDS } from '../progress.js';
import { coin } from '../play.js';
export const FUN = [['fly', 'الهدهد الطيّار', 'hoopoe'], ['snake', 'الدودة المرحة', 'red_apple'], ['run', 'الجمل السريع', 'camel']];
export default function arcade(root, app) {
  const c = app.child, n = balance(c), g = guide(say);
  root.append(land('words'), h('header', { class: 'bar' }, button('round', 'خروج', icon.close, () => app.go('map')), h('h1', {}, 'ساحة المرح'), h('span', { class: 'gap' }), h('span', { class: 'purse', role: 'img', 'aria-label': `نقاطي: ${arabicDigits(n)}` }, h('span', { class: 'ico', svg: coin }), h('b', {}, arabicDigits(n)))),
    h('section', { class: 'stage arcade' }, FUN.map(([id, name, art]) => h('button', { type: 'button', class: `fun fun-${id}${n >= PRICE || c.rounds ? '' : ' short'}`, 'data-fun': id, onclick: () => { effect('tap'); app.go(id); } }, h('img', { src: pic(art), alt: '' }), h('span', {}, h('b', {}, name), h('small', {}, `أفضل نتيجة: ${arabicDigits(c.best?.[id] ?? 0)}`)), h('span', { class: 'price' }, c.rounds ? h('b', {}, `${arabicDigits(c.rounds)} ×`) : [h('span', { class: 'ico', svg: coin }), h('b', {}, arabicDigits(PRICE))]))),
      h('p', { class: 'how-points' }, h('span', { class: 'ico', svg: coin }), h('span', {}, `درس جديد: حتى ٣٠ نقطة. كل ${arabicDigits(PRICE)} نقاط تساوي ${arabicDigits(ROUNDS)} جولات.`))), g.el);
  g.tell(n >= PRICE || c.rounds ? `لدينا ${arabicDigits(n)} نقطة يا ${c.name}! أيّ لعبة نختار؟` : `كل درس يعطينا نقاطًا يا ${c.name}. هيّا نتعلّم ثم نلعب!`, n >= PRICE ? `ما شاء الله يا ${c.name}!` : undefined, 'wave');
}
