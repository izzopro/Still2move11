import wave,numpy as np,subprocess,sys
S=44100
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(S),'-f','s16le','-'],capture_output=True).stdout,np.int16).reshape(-1,2).astype(float)/32768
def fade(x,d=.012):
  x=x.copy();n=int(d*S);r=np.linspace(0,1,n)[:,None];x[:n]*=r;x[-n:]*=r[::-1];return x
def add(a,x,t,g=1):
  i=int(t*S);x=x[:len(a)-i];a[i:i+len(x)]+=g*x
def bleep(a,t0,t1):
  i,j=int(t0*S),int(min(t1*S,len(a)));n=j-i;a[i:j]=0;t=np.arange(n)/S;env=np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/(.008*S),0,1)
  a[i:j]+=(.2*np.sin(2*np.pi*1000*t)*env)[:,None]
F=rd('/home/user/Still2move11/sfx/big_fart_2s.mp3');F*=.6/abs(F).max()
short=fade(F[:int(.9*S)],.05)
def build(d,parts,seg,out,fix,ov=None):
  A={p:rd(f'{d}/part{p}.mp4') for p in parts};fix(A)
  fc='';mix=[];t=0;inp=[]
  for p in parts: inp+=['-i',f'{d}/part{p}.mp4']
  n=len(parts)
  if ov: inp+=['-i',ov[1]]
  for k,(p,a,z) in enumerate(seg):
    f0,f1=round(a*24),round(z*24);i=parts.index(p)
    src=f"[{i}:v]fps=24[q{k}];[q{k}][{n}:v]overlay=enable='lt(t,3.2)'," if ov and p==ov[0] else f"[{i}:v]fps=24,"
    fc+=f"{src}trim=start_frame={f0}:end_frame={f1},setpts=PTS-STARTPTS[v{k}];"
    N=round((f1-f0)/24*S);x=A[p][int(f0/24*S):int(f0/24*S)+N];y=np.zeros((N,2));y[:len(x)]=fade(x);mix.append(y);print(out,p,a,z,'at',round(t,2));t+=N/S
  m=np.clip(np.concatenate(mix),-.99,.99);w=wave.open(f'{d}/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(S);w.writeframes((m*32767).astype(np.int16).tobytes());w.close()
  fc+=''.join(f'[v{k}]' for k in range(len(seg)))+f"concat=n={len(seg)}:v=1:a=0,fps=30,format=yuv420p[v];[{n+(1 if ov else 0)}:a]loudnorm=I=-15:TP=-1.5:LRA=11,aresample=44100[a]"
  subprocess.run(['ffmpeg','-v','error','-y',*inp,'-i',f'{d}/mix.wav','-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-crf','18','-preset','fast','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
def f36(A):
  bleep(A['A'],7.90,8.42)
  s=rd('v36/partF.mp3');x=fade(s[int(3.96*S):int(4.74*S)]);r=np.sqrt((A['F'][int(2.4*S):int(3.8*S)]**2).mean()/(x**2).mean());i,j=int(2.80*S),int(3.96*S);A['F'][i:j]*=.05;add(A['F'],x,2.92,r)
  bleep(A['F'],4.88,5.16)
  add(A['D'],short,13.15,.9)
  for t in((1.24,1.76),(3.38,3.82),(6.16,6.85)):bleep(A['H'],*t)
def f37(A):
  bleep(A['B'],4.04,4.68);bleep(A['B'],6.74,7.26);bleep(A['B'],11.53,11.92);bleep(A['C'],6.02,6.62)
  add(A['E'],short,8.0,.8)
if '36' in sys.argv: build('v36',list('ABEFHID'),[('A',0,28),('B',0,9.25),('B',13.5,18),('E',0,17.6),('F',0,14.8),('H',0,6.95),('I',0,7),('D',0,14)],'v36/final.mp4',f36,('D','v36/ham.png'))
if '37' in sys.argv: build('v37',list('AEBCD'),[('A',0,10.9167),('E',0,9.9),('B',0,29),('C',0,13),('D',0,22)],'v37/final.mp4',f37)
