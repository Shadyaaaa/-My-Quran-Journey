// The Quran circle: a teacher and four children. Drawn for this app.
let n = 0;
const SKIN = { a: ['#ffe0c4', '#eeb48b'], b: ['#e9b98f', '#c98a5b'], c: ['#b77b52', '#8d5735'], d: ['#ffd3ad', '#e2a273'] };

function person({ skin = 'a', robe, wear, cloth = ['#ffffff', '#d9dcef'], beard, hair = '#3a2a28', teacher }) {
  const id = `p${++n}`, u = k => `url(#${id}${k})`;
  const g = (k, [a, b], cx = 38, cy = 25) => `<radialGradient id="${id}${k}" cx="${cx}%" cy="${cy}%" r="85%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const behind = wear === 'hijab' ? `<path d="M100 18C52 18 42 62 46 104c3 34 22 50 54 50s51-16 54-50c4-42-6-86-54-86z" fill="${u('c')}"/>`
    : wear === 'ghutra' ? `<path d="M100 14C50 14 40 56 36 146c18 14 32 14 42 6h44c10 8 24 8 42-6C160 56 150 14 100 14z" fill="${u('c')}"/>` : `<ellipse cx="54" cy="84" rx="9" ry="12" fill="${u('s')}"/><ellipse cx="146" cy="84" rx="9" ry="12" fill="${u('s')}"/>`;
  const front = wear === 'hijab' ? `<path d="M62 74c4-28 18-40 38-40s34 12 38 40c2-34-10-50-38-50S60 40 62 74z" fill="${u('c')}"/>`
    : wear === 'ghutra' ? `<path d="M52 74c4-30 22-40 48-40s44 10 48 40c4-40-14-56-48-56S48 34 52 74z" fill="${u('c')}"/><path d="M52 50c16-18 80-18 96 0M54 60c18-16 74-16 92 0" stroke="#2b2350" stroke-width="7" stroke-linecap="round" fill="none"/>`
    : `<path d="M56 74c0-10 4-18 8-22h72c4 4 8 12 8 22-2-6-6-10-10-12H66c-4 2-8 6-10 12z" fill="${hair}"/><path d="M58 58c0-28 18-40 42-40s42 12 42 40c-22-9-62-9-84 0z" fill="${u('c')}"/><path d="M58 58c22-9 62-9 84 0l-1-9c-22-8-60-8-82 0z" fill="#fff" opacity=".45"/>`;
  return `<svg viewBox="0 0 200 236" aria-hidden="true"><defs>${g('s', SKIN[skin])}${g('r', robe)}${g('c', cloth)}</defs>
<ellipse cx="100" cy="224" rx="88" ry="10" fill="#120d2c" opacity=".28"/>
<g class="sway"><path d="M22 214c-6-22 16-36 34-38C58 146 74 132 100 132s42 14 44 44c18 2 40 16 34 38-20 12-136 12-156 0z" fill="${u('r')}"/>
<g class="nod">${behind}<path d="M88 126h24v18c-8 8-16 8-24 0z" fill="${SKIN[skin][1]}"/><ellipse cx="100" cy="82" rx="${wear === 'hijab' ? 37 : 45}" ry="44" fill="${u('s')}"/>
${beard ? `<path d="M56 84c0 44 18 66 44 66s44-22 44-66c-6 16-16 22-26 22-6-6-30-6-36 0-10 0-20-6-26-22z" fill="${beard}"/>` : ''}${front}
<g class="eyes"><ellipse cx="83" cy="84" rx="7" ry="9" fill="#2b1d2e"/><ellipse cx="117" cy="84" rx="7" ry="9" fill="#2b1d2e"/><circle cx="80.500" cy="80.500" r="2.600" fill="#fff"/><circle cx="114.500" cy="80.500" r="2.600" fill="#fff"/></g>
<path d="M75 70q8-5 15-1M110 69q8-4 15 1" stroke="${beard || hair}" stroke-width="3.500" stroke-linecap="round" fill="none"/>${wear === 'hijab' ? '<path d="M75 80l-5-3M125 80l5-3" stroke="#2b1d2e" stroke-width="3" stroke-linecap="round"/>' : ''}
<ellipse cx="72" cy="98" rx="8" ry="5" fill="#ff6f7d" opacity=".38"/><ellipse cx="128" cy="98" rx="8" ry="5" fill="#ff6f7d" opacity=".38"/>
<path class="smile" d="M90 105q10 8 20 0" stroke="#8a2f3a" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse class="mouth" cx="100" cy="108" rx="9" ry="8" fill="#8a2f3a"/></g>
<g class="book"><path d="M100 206c-16-12-34-14-50-10v-30c16-4 34-2 50 10 16-12 34-14 50-10v30c-16-4-34-2-50 10z" fill="${teacher ? '#1f7a55' : '#2f9c78'}"/><path d="M100 199c-15-11-31-13-44-10v-25c13-3 29-1 44 10 15-11 31-13 44-10v25c-13-3-29-1-44 10z" fill="#fffaf0"/><path d="M100 174v25" stroke="#d9c79a" stroke-width="2.500"/><path d="M64 173q14-1 27 6M64 181q14-1 27 6M136 173q-14-1-27 6M136 181q-14-1-27 6" stroke="#8fc3a8" stroke-width="2.500" fill="none" stroke-linecap="round"/>
<ellipse cx="54" cy="186" rx="11" ry="9" fill="${u('s')}"/><ellipse cx="146" cy="186" rx="11" ry="9" fill="${u('s')}"/></g></g></svg>`.replace(/(\.\d)00/g, '$1');
}
export const teacher = () => person({ skin: 'b', robe: ['#ffffff', '#c9cfe6'], wear: 'ghutra', beard: '#4a3a3a', teacher: true });
export const pupils = () => [
  person({ skin: 'a', robe: ['#7fd0ef', '#2c86b4'], wear: 'cap' }), person({ skin: 'c', robe: ['#ffb3c9', '#d65c86'], wear: 'hijab', cloth: ['#ffd9e5', '#ef8fb0'] }),
  person({ skin: 'd', robe: ['#ffd27a', '#e39a26'], wear: 'cap', cloth: ['#fff3d6', '#e8c98d'], hair: '#5a3a22' }), person({ skin: 'b', robe: ['#b9a5f0', '#7a5fc8'], wear: 'hijab', cloth: ['#dcd0ff', '#a78fe6'] })];
