How the open voices were made (working scripts; paths point at a scratch folder and must be changed before running again).
- English: `kok.py`, `gk.py`, `cut.py`, `gs2.py` (Kokoro-82M, Apache-2.0).
- Arabic sentences and words: `chat.py`, `gc2.py`, `gz.py` (Chatterbox Multilingual, MIT), each line checked by Whisper small.
- Arabic vowels and names: `ar1.py`, `pick.py`, `gsy2.py`, `gsy3.py`, `gnm.py` (Piper Zayd0, MIT) from exact sounds in `../arabic_ipa.py`.
- `merge2.py` collects the checks; `../pack-open.py` keeps only what passed.
Not good enough yet: closed syllables, shadda and tanween (an extra sound at the start).
