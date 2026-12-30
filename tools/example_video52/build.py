import subprocess,numpy as np
from scipy.io import wavfile
SR=48000;F=24
rd=lambda t:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
# shirt of 1b is navy, the other takes are black: take the blue out of the dark cloth only
W,H=720,1280
p=subprocess.Popen(['ffmpeg','-v','error','-i','t1b.mp4','-vf',f'scale={W}:{H}:flags=lanczos,fps=24','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p','t1b_fix.mp4'],stdin=subprocess.PIPE)
yy=np.arange(H)[:,None];band=(np.clip((yy-370)/30,0,1)*np.clip((880-yy)/40,0,1)).astype(np.float32)
while True:
  b=p.stdout.read(W*H*3)
  if len(b)<W*H*3: break
  f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32);m=f.mean(2);w=np.clip((f[...,0]-f[...,2]-2)/10,0,1)*np.clip((95-m)/25,0,1)*band
  t=np.stack([m*.80,m*.80,m*.82],2);f+= (t-f)*w[...,None];q.stdin.write(np.clip(f,0,255).astype(np.uint8).tobytes())
q.stdin.close();q.wait()
S=[('t1b','t1b_fix',0,386,[(.3,15.8)],[]),('t2b','t2b',0,286,[(2.7,9.9),(11,11.6)],[(0,2.6,6)]),('t3b','t3b',0,334,[(.1,8.2),(8.6,10.35)],[(10.45,13.9,8)])]
A=[];V=[];T=0
for i,(t,v,a,b,sp,boost) in enumerate(S):
  x=rd(t+'.mp4');s=np.concatenate([x[int(p*SR):int(r*SR)] for p,r in sp]).mean(1);n=len(s)//960;r=np.sqrt((s[:n*960].reshape(n,960)**2).mean(1));r=r[r>.01]
  g=np.clip(-17-20*np.log10(np.sqrt((r**2).mean())),-6,12);d=np.full(len(x),g)
  for p0,p1,k in boost: d[int(p0*SR):int(p1*SR)]+=k
  w=2400;d=np.convolve(np.pad(d,(w//2,w//2),'edge'),np.ones(w)/w,'same')[w//2:w//2+len(x)]
  y=np.pad(x*10**(d[:,None]/20),((0,SR),(0,0)));o=int((a/F+.04)*SR);y=y[o:o+(b-a)*2000].copy();h=480;y[:h]*=np.linspace(0,1,h)[:,None];y[-h:]*=np.linspace(1,0,h)[:,None]
  A.append(y);print(t,'starts',round(T/F,2),'gain',round(float(g),1));T+=b-a
  V.append(f"[{i}:v]scale=720:1280:flags=lanczos,setsar=1,fps=24,trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]")
wavfile.write('mix.wav',SR,np.concatenate(A).astype(np.float32));print('length',T/F)
c=['ffmpeg','-v','error','-y']
for s in S: c+=['-i',s[1]+'.mp4']
subprocess.run(c+['-i','mix.wav','-filter_complex',';'.join(V)+';[v0][v1][v2]concat=n=3:v=1:a=0[v];[3:a]acompressor=threshold=-20dB:ratio=2:attack=15:release=250:knee=6,volume=4dB,alimiter=limit=0.89:level=0:attack=4:release=60[a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','final.mp4'],check=True)
