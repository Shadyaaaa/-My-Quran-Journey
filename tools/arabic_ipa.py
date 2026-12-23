"""Reads vowelled Arabic exactly as written and gives the sounds (IPA). Nothing is guessed: a letter without a mark is silent-vowelled (sukoon),
unless a long letter follows it. The ta marbuta at the end of a word is said as in a pause: a."""
import re
C = dict(zip('بتثجحخدذرزسشصضطظعغفقكلمنهويءأإؤئ', ['b','t','θ','dʒ','ħ','x','d','ð','r','z','s','ʃ','sˤ','dˤ','tˤ','ðˤ','ʕ','ɣ','f','q','k','l','m','n','h','w','j','ʔ','ʔ','ʔ','ʔ','ʔ']))
V = {'\u064e': 'a', '\u0650': 'i', '\u064f': 'u', '\u064b': 'an', '\u064d': 'in', '\u064c': 'un'}; SH, SU = '\u0651', '\u0652'; SUN = 'تثدذرزسشصضطظلن'
def word(w):
    u = re.findall(r'[\u0621-\u064a][\u064b-\u0652]*', w); out = []; i = 0
    if len(u) > 2 and u[0][0] == 'ا' and u[1][0] == 'ل' and not set(u[1][1:]) & set(V):  # the article
        out.append(['ʔ', 'a']); sun = u[2][0] in SUN
        if not sun: out.append(['l', ''])
        i = 2
        if sun and SH not in u[2]: u[2] += SH
    while i < len(u):
        c, m = u[i][0], u[i][1:]; nx = u[i + 1] if i + 1 < len(u) else ''; last = i == len(u) - 1
        if c == 'ة': 
            if out and not out[-1][1]: out[-1][1] = 'a'
            i += 1; continue
        if c == 'آ': out.append(['ʔ', 'aː']); i += 1; continue
        if c in 'اى' and out and out[-1][1] == 'an': i += 1; continue
        if c in 'اى':
            if not out: out.append(['ʔ', V.get(m[:1], 'a')])
            else: out[-1][1] = 'aː'
            i += 1; continue
        v = next((V[x] for x in m if x in V), ''); 
        if not m and out and c == 'و' and out[-1][1] in ('', 'u') and not (nx and nx[0] in 'اى'): out[-1][1] = 'uː'; i += 1; continue
        if not m and out and c == 'ي' and out[-1][1] in ('', 'i') and not (nx and nx[0] in 'اى'): out[-1][1] = 'iː'; i += 1; continue
        s = C[c]; 
        if c == 'إ' and not v: v = 'i'
        if c == 'أ' and not v and not out: v = 'a'
        out.append([s + ('ː' if SH in m else ''), v]); i += 1
    # stress: the last heavy syllable of the last three, otherwise the third from the end
    syl = [k for k, x in enumerate(out) if x[1]]; pick = syl[0] if syl else 0
    for n, k in enumerate(reversed(syl)):
        coda = len([1 for x in out[k + 1:] [:2] if not x[1]]) if k + 1 < len(out) and not out[k + 1][1] else 0
        dbl = k + 1 < len(out) and 'ː' in out[k + 1][0]
        if n == 0 and (out[k][1].endswith('ː') and coda or coda == 2): pick = k; break
        if n == 1 and (out[k][1].endswith('ː') or coda or dbl): pick = k; break
        if n == 2 or n == len(syl) - 1: pick = k; break
    return ''.join(('ˈ' if k == pick else '') + x[0] + x[1] for k, x in enumerate(out))
def ipa(t): return ' '.join(word(w) for w in re.findall(r'[\u0621-\u0652]+', t))
if __name__ == '__main__':
    import sys
    for w in sys.argv[1:]: print(w, ipa(w))
