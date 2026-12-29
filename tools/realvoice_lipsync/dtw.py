import sys,subprocess,numpy as np,python_speech_features as P
def au(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16)
def feat(x):
  m=P.mfcc(x,16000,winlen=.03,winstep=.01,numcep=13,nfft=512);e=np.log(P.fbank(x,16000,winlen=.03,winstep=.01,nfft=512)[1]+1)
  m=m[:,1:];m=(m-m.mean(0))/(m.std(0)+1e-6);e=(e-np.percentile(e,95))/3
  return np.hstack([m*.5,np.clip(e,-2,.3)[:,None]*2.2])
def align(gen,real,T):
  a,b=feat(au(gen))[:int(T*100)],feat(au(real))[:int(T*100)]
  D=np.sqrt(((a[:,None]-b[None])**2).sum(2));n,m=D.shape;C=np.full((n,m),1e9);B=np.zeros((n,m),int);st=[(1,1,1),(1,2,1.25),(2,1,1.25),(1,3,1.9),(3,1,1.9)]
  C[0,:40]=D[0,:40];C[:40,0]=D[:40,0]
  for i in range(1,n):
    for j in range(1,m):
      for s,(p,q,w) in enumerate(st):
        if i>=p and j>=q:
          c=C[i-p,j-q]+w*D[i,j]
          if c<C[i,j]: C[i,j]=c;B[i,j]=s+1
  j=m-1-int(np.argmin(C[-1,::-1][:60]));i=n-1;i2=n-1-int(np.argmin(C[::-1,-1][:60]))
  if C[i2,m-1]<C[n-1,j]: i,j=i2,m-1
  tot=C[i,j]/(i+j);path=[(i,j)]
  while B[i,j]: p,q,_=st[B[i,j]-1];i-=p;j-=q;path.append((i,j))
  return np.array(path[::-1])/100.,tot
if __name__=='__main__':
  for t in sys.argv[1:]:
    T={'P':6.7,'Q':5.6,'R':4.0}[t[0]];p,c=align(f'part{t}.mp4',f'part{t[0]}.mp3',T);np.save(f'path{t}.npy',p)
    r=np.arange(.3,T,.3);g=np.interp(r,p[:,1],p[:,0]);print(t,'cost',round(c,3),'real>gen',' '.join(f'{a:.1f}>{b:.2f}' for a,b in zip(r,g)))
