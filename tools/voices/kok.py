import json,re,numpy as np,onnxruntime as ort,soundfile as sf
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer.backend import EspeakBackend
B=EspeakBackend('en-us',preserve_punctuation=True,with_stress=True); V=json.load(open('kok/tokenizer.json'))['model']['vocab']
o=ort.SessionOptions(); o.intra_op_num_threads=1; o.inter_op_num_threads=1; M=ort.InferenceSession('kok/onnx/model.onnx',o,providers=['CPUExecutionProvider'])
load=lambda v:np.fromfile(f'kok/voices/{v}.bin',np.float32).reshape(-1,1,256)
VOICE={'girl':.65*load('af_jessica')+.35*load('af_bella'),'boy':.28*load('am_puck')+.72*load('af_jessica')}
def ph(t):
    p=B.phonemize([t],strip=True)[0]; return p.replace('ʲ','j').replace('r','ɹ').replace('x','k').replace('ɬ','l')
def say(who,t,speed=1.0,raw=None,voice=None):
    p=raw or ph(t); ids=[V[c] for c in p if c in V]; st=(voice if voice is not None else VOICE[who])[min(len(ids),509)]
    a=M.run(None,{'input_ids':np.array([[0,*ids,0]],np.int64),'style':st.astype(np.float32),'speed':np.array([speed],np.float32)})[0].reshape(-1); return a
