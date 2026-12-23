"""Clone the creator's own voice for new lines (free, runs on CPU, about 10 s of work per second of speech).
Setup: uv venv -p 3.11 ve && . ve/bin/activate && uv pip install chatterbox-tts "setuptools<81"
Voice samples (cut from Mario_pulled_over1.m4a, video 34, 24 kHz mono, loudnorm I=-20):
  mario_ref.wav = 51.3-59.2 s + 47.9-50.0 s   |   cop_ref.wav = 30.2-42.05 s (his squeaky cop voice)
Run in the folder with the samples and an out/ folder: python clone_say.py lines.txt
Line format: name|M or C or D|exaggeration|cfg|text   (M Mario, C cop voice, D stock voice)
"""
import sys,json,torch,torchaudio,time,warnings,os
warnings.filterwarnings('ignore')
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(int(os.environ.get('NT','4')))
m=ChatterboxTTS.from_pretrained('cpu')
R={'M':'mario_ref.wav','C':'cop_ref.wav','D':None}
last=None
for l in open(sys.argv[1]):
  if not l.strip(): continue
  n,v,ex,cfg,txt=l.rstrip('\n').split('|')
  if os.path.exists(f'out/{n}.wav'): continue
  t=time.time();torch.manual_seed(sum(map(ord,n)))
  kw=dict(audio_prompt_path=R[v]) if R[v] else {}
  w=m.generate(txt,exaggeration=float(ex),cfg_weight=float(cfg),temperature=.8,**kw)
  torchaudio.save(f'out/{n}.wav',w,m.sr);print(n,round(w.shape[1]/m.sr,2),'s took',round(time.time()-t,1),flush=True)
