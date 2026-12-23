import torch,time,sys,soundfile as sf,warnings,logging; warnings.filterwarnings('ignore'); torch.set_num_threads(2)
import perth
if getattr(perth,'PerthImplicitWatermarker',None) is None: perth.PerthImplicitWatermarker=perth.DummyWatermarker
import chatterbox.mtl_tts as m
def load():
    return m.ChatterboxMultilingualTTS.from_local('chat','cpu')
