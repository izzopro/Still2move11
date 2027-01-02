import subprocess,numpy as np
from scipy.io import wavfile
SR=48000;F=24
rd=lambda t:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def boing(d=1.3):
  t=np.arange(int(d*SR))/SR;f=190*(1+.28*np.sin(2*np.pi*(11-3*t)*t)*np.exp(-t*1.6))*np.exp(-t*.25);ph=2*np.pi*np.cumsum(f)/SR
  y=sum(np.sin(k*ph)/k**.9 for k in range(1,9))*np.exp(-t*2.6);y[:240]*=np.linspace(0,1,240)
  c=np.random.default_rng(1).normal(size=len(t))*np.exp(-t*120);return (.13*y+.25*c)
def plop():
  t=np.arange(int(.18*SR))/SR;f=110+260*np.exp(-t*35);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*24)*.4
def toot(d=.8):
  t=np.arange(int(d*SR))/SR;f=330*np.exp(-t*.55)*(1+.03*np.sin(2*np.pi*17*t));ph=2*np.pi*np.cumsum(f)/SR
  y=sum(np.sin(k*ph)/k**.6 for k in range(1,11));e=np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12);return y*e*.075
def pop():
  t=np.arange(int(.07*SR))/SR;f=500+900*t/.07;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*50)*.4
def ess(a=3.49,d=.1):
  z=rd('t3a.mp4').mean(1)[int(a*SR):int((a+d)*SR)].copy();F_=np.fft.rfft(z);F_[np.fft.rfftfreq(len(z),1/SR)<2500]=0;z=np.fft.irfft(F_,len(z))
  z*=np.minimum(1,np.minimum(np.arange(len(z)),np.arange(len(z))[::-1])/(.018*SR));return z*10**(-19/20)/np.sqrt((z**2).mean())
S=[('t1b',4,246,[(.3,9.2)],[(9.4,10.3,5)],[]),('t2b',3,311,[(.2,1.5),(2.4,3.1),(5.2,7.7),(9.7,12.7)],[(3.3,5.05,9)],[]),('t3b',4,171,[(1.8,4.7)],[],[]),('t3a',172,300,[(7.1,8.9)],[(7.0,7.265,-9),(10.9,11.5,4)],[(7.262,ess())])]
A=[];V=[];T=0
for i,(t,a,b,sp,boost,fx) in enumerate(S):
  x=rd(t+'.mp4');s=np.concatenate([x[int(p*SR):int(r*SR)] for p,r in sp]).mean(1);n=len(s)//960;r=np.sqrt((s[:n*960].reshape(n,960)**2).mean(1));r=r[r>.02]
  g=np.clip(-17-20*np.log10(np.sqrt((r**2).mean())),-6,12);d=np.full(len(x),g)
  for p0,p1,k in boost: d[int(p0*SR):int(p1*SR)]+=k
  w=2400;d=np.convolve(np.pad(d,(w//2,w//2),'edge'),np.ones(w)/w,'same')[w//2:w//2+len(x)];y=x*10**(d[:,None]/20)
  for at,z in fx: j=int(at*SR)+int(.04*SR);y[j:j+len(z)]+=z[:len(y)-j,None]
  y=np.pad(y,((0,SR),(0,0)));o=int((a/F+.04)*SR);y=y[o:o+(b-a)*2000].copy();h=480;y[:h]*=np.linspace(0,1,h)[:,None];y[-h:]*=np.linspace(1,0,h)[:,None]
  A.append(y);print(t,'starts',round(T/F,2),'gain',round(float(g),1));T+=b-a
  V.append(f"[{i}:v]scale=720:1280:flags=lanczos,setsar=1,fps=24,trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]")
wavfile.write('mix.wav',SR,np.concatenate(A).astype(np.float32));print('length',T/F)
c=['ffmpeg','-v','error','-y']
for s in S: c+=['-i',s[0]+'.mp4']
subprocess.run(c+['-i','mix.wav','-filter_complex',';'.join(V)+';'+''.join(f'[v{i}]' for i in range(len(S)))+f'concat=n={len(S)}:v=1:a=0[v];[{len(S)}:a]acompressor=threshold=-20dB:ratio=2:attack=15:release=250:knee=6,volume=4dB,alimiter=limit=0.89:level=0:attack=4:release=60[a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','final.mp4'],check=True)
