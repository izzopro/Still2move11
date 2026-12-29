"""align2.py TAKE END: gated DTW, both ends pinned to silence; saves pathTAKE.npy and a spectrogram picture with matching lines"""
import sys,cv2,numpy as np,python_speech_features as P
from dtw import au
t=sys.argv[1];T=float(sys.argv[2])
def feat(x):
  x=np.concatenate([x[:int(T*16000)],np.zeros(max(0,int(T*16000)-len(x)),np.int16)])
  fb,en=P.fbank(x,16000,winlen=.03,winstep=.01,nfft=512,nfilt=32);L=np.log(fb+1);e=10*np.log10(en+1);e-=np.percentile(e,97);g=np.clip((e+32)/12,0,1)
  m=P.mfcc(x,16000,winlen=.03,winstep=.01,numcep=13,nfft=512)[:,1:];v=g>.5;m=(m-m[v].mean(0))/(m[v].std(0)+1e-6)
  de=np.zeros_like(e);ce=np.clip(e,-32,0);de[2:-2]=(ce[4:]-ce[:-4])/12
  return np.hstack([m*g[:,None]*.45,g[:,None]*3,np.clip(e,-32,0)[:,None]/9,de[:,None]]),L,g
a,La,ga=feat(au(f'part{t}.mp4'));b,Lb,gb=feat(au(f'part{t[0]}.mp3'))
D=np.sqrt(((a[:,None]-b[None])**2).sum(2))+.05;n,m=D.shape;C=np.full((n,m),1e9);B=np.zeros((n,m),np.int8);C[0,0]=0
st=[(1,1,2),(1,2,3.3),(2,1,3.3),(1,3,4.8),(3,1,4.8)]
sil=(ga<.15)[:,None]&(gb<.15)[None]
for i in range(n):
  for j in range(m):
    if i==j==0: continue
    for s,(p,q,w) in enumerate(st+([(1,0,1),(0,1,1)] if sil[i,j] else [])):
      if i>=p and j>=q:
        c=C[i-p,j-q]+w*D[i,j]
        if c<C[i,j]: C[i,j]=c;B[i,j]=s+1
al=st+[(1,0,1),(0,1,1)];i,j=n-1,m-1;path=[(i,j)]
while B[i,j]: p,q,_=al[B[i,j]-1];i-=p;j-=q;path.append((i,j))
p=np.array(path[::-1])/100.;np.save(f'path{t}.npy',p)
W=1900;im=lambda L:cv2.applyColorMap(cv2.resize(cv2.normalize(L.T[::-1],None,0,255,cv2.NORM_MINMAX).astype(np.uint8),(W,150)),cv2.COLORMAP_INFERNO)
c=np.full((370,W,3),255,np.uint8);c[:150]=im(La);c[220:]=im(Lb)
for s in np.arange(0,T,.1):
  g=np.interp(s,p[:,1],p[:,0]);x=int(s/T*W);cv2.line(c,(int(g/T*W),150),(x,220),(0,0,200) if round(s*10)%5 else (200,0,0),1)
  if round(s*10)%5==0: cv2.putText(c,f'{s:.1f}',(x,235),0,.4,(255,255,255),1);cv2.putText(c,f'{s:.1f}',(x,12),0,.4,(255,255,255),1)
cv2.imwrite(f'a{t}.png',c);print(t,'cost',round(C[-1,-1]/(n+m),3))
