// The reciters a family can choose from: real recordings only.
export const READERS = [['hosary', 'الحصري المعلّم'], ['menshawey', 'المنشاوي'], ['teacher', 'المنشاوي مع الأطفال'], ['sudais', 'السديس'], ['shuraym', 'الشريم'], ['maher', 'المعيقلي'], ['yasser', 'ياسر الدوسري'], ['afasy', 'العفاسي'], ['abdulbasit', 'عبد الباسط'],
  ['mustafa', 'مصطفى إسماعيل'], ['qatami', 'ناصر القطامي'], ['fares', 'فارس عباد'], ['ajamy', 'أحمد العجمي'], ['shatri', 'أبو بكر الشاطري'], ['jaber', 'علي جابر']];
/** These recite all of Juz Amma here; the others only the short surahs and Al-Fatiha. */
const WHOLE = new Set(['hosary', 'menshawey', 'sudais', 'maher', 'afasy', 'abdulbasit', 'yasser']);
export const readsSurah = (id, surah) => surah < 78 || surah > 105 || WHOLE.has(id);
