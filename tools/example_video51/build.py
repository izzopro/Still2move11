import subprocess,numpy as np
from scipy.io import wavfile
SR=48000;F=24
rd=lambda t:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def fr(t): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t,'-vf','scale=90:160','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,160,90,3).astype(int)
def cut(t,near):
  v=fr(t);d=abs(v[1:]-v[:-1]).mean((1,2,3));a,b=int((near-.5)*F),int((near+.5)*F);return a+int(np.argmax(d[a:b]))+1
c1=cut('t1b.mp4',5.0);c2=cut('t1a.mp4',5.25);m1=cut('t7a.mp4',2.2);m2=cut('t7a.mp4',4.15);n1=cut('t7b.mp4',2.3);n2=cut('t7b.mp4',4.05)
print('cuts',c1,c2,m1,m2,n1,n2)
# clip, first frame, end frame, speech range (s) for level, end of the voice gain (s)
S=[('t1b',5,c1,(1.1,4.8),99),('t1a',c2,354,(5.9,14),99),('t2a',0,359,(.4,14),99),('t3a',6,216,(2.2,7.9),7.95),('t4c',2,122,(.5,4.8),4.8),('t4c',137,190,(.5,4.8),4.8),('t5a',0,238,(.9,9),99),('t7a',0,m1,(.2,2.1),99),('t7b',n1,n2,(2.4,4),99),('t7a',m2,164,(4.3,6),99),('t8b',6,190,(1.8,4.9),99)]
V=[];A=[];T=0
for i,(t,a,b,(p,q),ge) in enumerate(S):
  x=rd(t+'.mp4');s=x[int(p*SR):int(q*SR)].mean(1);n=len(s)//960;r=np.sqrt((s[:n*960].reshape(n,960)**2).mean(1));r=r[r>10**(-40/20)]
  g=np.clip(-17-20*np.log10(np.sqrt((r**2).mean())),-6,12);k=np.full(len(x),10**(g/20))
  if ge<99:
    j=int(ge*SR);w=int(.15*SR);k[j:]=10**(min(g,3)/20);k[j:j+w]=np.linspace(10**(g/20),10**(min(g,3)/20),w)
  y=(x*k[:,None]);y=np.pad(y,((0,SR),(0,0)))
  o=int((a/F+.04)*SR);y=y[o:o+(b-a)*2000].copy();h=480;y[:h]*=np.linspace(0,1,h)[:,None];y[-h:]*=np.linspace(1,0,h)[:,None]
  if (t,a)==('t4c',137):
    w=int(.12*SR);y[:w]*=np.linspace(0,1,w)[:,None]**3
    for j,f0 in enumerate((1047,1319,1568,2093,1568,2093,2637)):
      n0=int(j*.085*SR);tt=np.arange(int(.55*SR))/SR;b0=(np.sin(2*np.pi*f0*tt)+.35*np.sin(4*np.pi*f0*tt)+.15*np.sin(2*np.pi*f0*3.01*tt))*np.exp(-tt*8)*np.minimum(tt/.003,1)*.11
      e0=min(len(y),n0+len(b0));y[n0:e0]+=b0[:e0-n0,None]
  A.append(y);print(f'{t} {a}-{b} starts {T/F:.2f} gain {g:.1f} dB');T+=b-a
  V.append(f"[{i}:v]scale=720:1280:flags=lanczos,setsar=1,fps=24,trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]")
wavfile.write('mix.wav',SR,np.concatenate(A).astype(np.float32));print('length',T/F)
cmd=['ffmpeg','-v','error','-y']
for s in S: cmd+=['-i',s[0]+'.mp4']
cmd+=['-i','mix.wav','-filter_complex',';'.join(V)+';'+''.join(f'[v{i}]' for i in range(len(S)))+f'concat=n={len(S)}:v=1:a=0[v];[{len(S)}:a]acompressor=threshold=-20dB:ratio=2:attack=15:release=250:knee=6,volume=4dB,alimiter=limit=0.89:level=0:attack=4:release=60[a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','final.mp4']
subprocess.run(cmd,check=True)
