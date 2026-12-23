import numpy as np, librosa; from faster_whisper import WhisperModel
_W=None
def hear(x,sr,threads=1):
    global _W
    if _W is None: _W=WhisperModel('fws',device='cpu',compute_type='int8',cpu_threads=threads)
    a=np.pad(librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000),4000); s,_=_W.transcribe(a,language='ar',beam_size=1,without_timestamps=True,condition_on_previous_text=False,max_new_tokens=40); return ''.join(z.text for z in s)
