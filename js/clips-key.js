// Which recorded line of Zaid or Layla belongs to a sentence: spoken to a boy or a girl, without the name, and without counts.
import { arabic } from './i18n.js';
export function bare(line, name) {
  let t = arabic(line);
if (name) { t = t.replace(` يا ${name}`, ''); if (t.startsWith(`يا ${name}، `)) t = t.slice(`يا ${name}، `.length); }
  return t.replace(/^جمعنا .+ ملصقًا! /, '').replace(/^الحروف المضيئة: .+? هيّا/, 'هيّا').replace(/^قرأنا .+ من ٣٨ سورة\. /, '').replace(/^لدينا .+ نقطة! /, '').trim();
}
/** How the recorded greeting of each companion starts. */
export const GREETING = 'السلام عليكم! أنا ';
