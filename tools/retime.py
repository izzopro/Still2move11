"""Anchor-guided alignment: refine a hand-set anchor map (orig time -> render time)
with band-constrained DTW, then write the source time for every output frame.
usage: retime.py ORIG RENDER ANCHORS.txt OUT_TIMES.txt [fps] [band_s]
ANCHORS.txt: lines 'orig_time render_time'
"""
import sys, subprocess, math
import numpy as np
orig_path, render_path, anchors_path, out_path = sys.argv[1:5]
fps = float(sys.argv[5]) if len(sys.argv) > 5 else 24.0
BAND = float(sys.argv[6]) if len(sys.argv) > 6 else 0.18
SR, HOP, WIN, NMEL = 16000, 160, 400, 40
def pcm(path):
    d = subprocess.run(['ffmpeg','-v','error','-i',path,'-vn','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(d, np.int16).astype(np.float64) / 32768.0
def melfb():
    hz2mel=lambda f:2595*np.log10(1+f/700.0); mel2hz=lambda m:700*(10**(m/2595.0)-1)
    nfft=512; pts=mel2hz(np.linspace(hz2mel(250),hz2mel(7600),NMEL+2)); bins=np.floor((nfft+1)*pts/SR).astype(int)
    fb=np.zeros((NMEL,nfft//2+1))
    for m in range(1,NMEL+1):
        a,b,c=bins[m-1],bins[m],bins[m+1]
        for k in range(a,b): fb[m-1,k]=(k-a)/max(1,b-a)
        for k in range(b,c): fb[m-1,k]=(c-k)/max(1,c-b)
    return fb
def feats(x):
    n=1+(len(x)-WIN)//HOP
    idx=np.arange(WIN)[None,:]+HOP*np.arange(n)[:,None]
    sp=np.abs(np.fft.rfft(x[idx]*np.hanning(WIN)[None,:],512,axis=1))**2
    mel=np.log(sp@melfb().T+1e-8); e=mel.mean(1)
    shape=mel-e[:,None]; shape=(shape-shape.mean(0))/(shape.std(0)+1e-9)
    ez=(e-e.mean())/(e.std()+1e-9)
    de=np.concatenate([[0],np.diff(ez)])
    return np.hstack([shape,2.5*ez[:,None],6.0*de[:,None]])
o=pcm(orig_path); r=pcm(render_path); fo=feats(o); fr=feats(r); N,M=len(fo),len(fr)
A=np.loadtxt(anchors_path); to=np.arange(N)*HOP/SR
guide=np.interp(to,A[:,0],A[:,1])            # render time for each orig frame
gj=guide*SR/HOP; band=BAND*SR/HOP
C=np.sqrt(np.maximum((fo**2).sum(1)[:,None]+(fr**2).sum(1)[None,:]-2*fo@fr.T,0)); C/=C.mean()
J=np.arange(M)[None,:]
C=C+0.6*(np.abs(J-gj[:,None])/band)**2       # stay near the guide
C[np.abs(J-gj[:,None])>band]=1e6
PEN=0.08
D=np.full((N,M),np.inf); B=np.zeros((N,M),np.int8); D[0,:]=C[0,:]
for i in range(1,N):
    prev=D[i-1]; row=D[i]; ci=C[i]
    lo=max(1,int(gj[i]-band)-2); hi=min(M,int(gj[i]+band)+3)
    row[0]=prev[0]+PEN+ci[0]; B[i,0]=1
    for j in range(lo,hi):
        d0=prev[j-1]; d1=prev[j]+PEN; d2=row[j-1]+PEN
        if d0<=d1 and d0<=d2: row[j]=d0+ci[j]; B[i,j]=0
        elif d1<=d2: row[j]=d1+ci[j]; B[i,j]=1
        else: row[j]=d2+ci[j]; B[i,j]=2
i=N-1; j=int(np.argmin(D[N-1])); path=[(i,j)]
while i>0:
    b=B[i,j]
    if b==0: i-=1; j-=1
    elif b==1: i-=1
    else: j-=1
    if j<0: j=0
    path.append((i,j))
path=np.array(path[::-1]); src=np.zeros(N); cnt=np.zeros(N)
for i,j in path: src[i]+=j; cnt[i]+=1
src/=np.maximum(cnt,1)
k=7; src_s=np.convolve(np.pad(src,(k//2,k//2),mode='edge'),np.ones(k)/k,mode='valid'); src_s=np.maximum.accumulate(src_s)
ts=src_s*HOP/SR
nout=int(math.ceil(len(o)/SR*fps))
times=[float(np.interp(kf/fps,to,ts)) for kf in range(nout)]
open(out_path,'w').write('\n'.join('%.4f'%t for t in times)+'\n')
print('refined-minus-guide (s): mean %+.3f  min %+.3f  max %+.3f'%((ts-guide).mean(),(ts-guide).min(),(ts-guide).max()))
for a0,a1 in A: 
    ii=min(N-1,int(a0*SR/HOP)); print('anchor orig %5.2f -> guide %5.2f, refined %5.2f'%(a0,a1,ts[ii]))
sp=np.diff(times)*fps
print('per-frame speed: min %.2f max %.2f ; frames slower than 0.6x: %d, faster than 2x: %d of %d'%(sp.min(),sp.max(),(sp<0.6).sum(),(sp>2).sum(),len(sp)))
