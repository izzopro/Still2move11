"""Mouth opening per frame, with the voice level under it. lips.py VIDEO MP3 OUT.png [X Y W H]
Prints correlation/offset of the mouth with the generated voice and with the real recording."""
import sys,subprocess,cv2,numpy as np
v,ref,out=sys.argv[1:4];X,Y,W,H=map(int,sys.argv[4:8]) if len(sys.argv)>4 else (168,436,108,84);FPS=24
ts=float(sys.argv[8]) if len(sys.argv)>8 else 0; te=float(sys.argv[9]) if len(sys.argv)>9 else 99
fs=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vf','scale=720:1280,fps=24','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,1280,720,3)
def env(f):
  s=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','24000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768.;n=len(fs);s=np.pad(s,(0,max(0,n*1000-len(s))))[:n*1000]
  return np.clip(20*np.log10(np.sqrt((s.reshape(n,1000)**2).mean(1))+1e-4),-45,-8)
# track eyes+nose at several head tilts, always against the first frame
g0=cv2.cvtColor(fs[0],cv2.COLOR_BGR2GRAY);cx,cy=X+W/2,Y+14.;hw,ht,hb=62,115,14;px,py,ang=cx,cy,0.;op=[];cr=[]
def patch(g,x,y,a,w,t,b):
  M=cv2.getRotationMatrix2D((float(x),float(y)),float(a),1);M[0,2]+=w-x;M[1,2]+=t-y;return cv2.warpAffine(g,M,(2*w,t+b),borderMode=cv2.BORDER_REPLICATE)
T=patch(g0,cx,cy,0,hw,ht,-6);sc=[]
for f in fs:
  g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY);best=(-2,)
  for da in (-6,-3,0,3,6):
    a=ang+da;q=patch(g,px,py,a,hw+34,ht+34,-6+34);r=cv2.matchTemplate(q,T,cv2.TM_CCOEFF_NORMED);_,m,_,(u,v_)=cv2.minMaxLoc(r)
    if m>best[0]: best=(m,a,u-34,v_-34)
  m,a,u,v_=best;th=np.deg2rad(a);px+=np.cos(th)*u-np.sin(th)*v_*1.;py+=np.sin(th)*u+np.cos(th)*v_;ang=a;sc.append(m)
  c=patch(f,px,py,a,W//2,14,H-14);cr.append(c);h=cv2.cvtColor(c,cv2.COLOR_BGR2HSV)
  op.append(float(((h[...,2]<70)|((h[...,1]<75)&(h[...,2]>110))).mean()))
print('tracking min',round(min(sc),2))
op=np.array(op);G,R=env(v),env(ref);i,j=int(ts*FPS),min(len(op),int(te*FPS))
z=lambda q:(q-q.mean())/(q.std()+1e-9)
def cc(e):
  r=[]
  for k in range(-14,15):
    a=op[max(i,i+k):min(j,j+k)] if 0 else op[i+max(0,k):j+min(0,k)];b=e[i+max(0,-k):j+min(0,-k)];r.append((float((z(a)*z(b)).mean()),k*1000//FPS))
  return max(r),[q for q in r if q[1]==0][0][0]
for n,e in (('own voice',G),('real voice',R)):
  (c,k),c0=cc(e);print(f'{v} vs {n}: mouth {k:+d} ms, match {c:.2f}, at zero {c0:.2f}')
cells=[]
for q in range(i,j):
  t=np.zeros((116,80,3),np.uint8);t[:62]=cv2.resize(cr[q],(80,62));b=lambda e:int(np.interp(e[q],[-42,-10],[0,24]))
  t[88-b(G):88,:]=(0,200,0);t[114-b(R):114,:]=(0,140,255);cv2.putText(t,f'{q/FPS:.2f}',(2,10),0,.33,(0,255,255),1);cells.append(t)
while len(cells)%24: cells.append(np.zeros_like(cells[0]))
cv2.imwrite(out,np.vstack([np.hstack(cells[q:q+24]) for q in range(0,len(cells),24)]))
np.save(out+'.npy',np.array([op,G,R]))
