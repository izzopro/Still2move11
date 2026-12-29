import numpy as np,subprocess,sys,cv2
sys.argv=['x'];exec(open('build2.py').read().split("def build(")[0])
o=rd('o.wav')
# time maps: [time in take, time in the real recording]
def m(t,off): p=np.load(f'path{t}.npy').copy();p[:,1]+=off;return p
M={'P1':(m('P1',.15),.04),
 'S1':(np.array([[.30,6.70],[.42,6.84],[.52,6.92],[.68,7.09],[.75,7.15],[1.2,7.62],[2.0,8.38],[3.0,9.27],[3.10,9.43],[3.17,9.50],[3.40,9.70],[3.46,9.76]]),0),
 'T1':(np.array([[.17,9.68],[.25,9.77],[.60,10.18],[.90,10.60],[1.00,10.66],[1.12,10.75],[2.08,11.63],[2.13,11.72],[2.18,11.79],[2.86,12.17],[2.92,12.24]]),.04),
 'R2':(m('R2',11.73),.04)}
SEG=[('P1',.25,6.80,(0,0,720)),('S1',6.80,9.74,(85,150,540)),('T1',9.74,12.22,(50,90,620)),('R2',12.22,18.55,(0,0,720))]
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','720x1280','-r','24','-i','-','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','v.mp4'],stdin=subprocess.PIPE)
T0=.25;k=0;N=int((18.55-T0)*24);cur=None;tail=None
for k in range(N):
  t=T0+(k+.5)/24;n,a,b,(cx,cy,cw)=[s for s in SEG if s[1]<=t<s[2]][0]
  if n!=cur:
    fs=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'part{n}.mp4','-vf','scale=720:1280,fps=24','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,1280,720,3)
    p,l=M[n];r=np.arange(p[0,1],p[-1,1],.01);g=np.interp(r,p[:,1],p[:,0]);h=np.hanning(7);h/=h.sum();g=np.convolve(np.pad(g,3,'edge'),h,'valid');cur=n;print(n,'at',round(t-T0,2))
  if n=='P1' and t-T0<.6: t=T0+np.interp(t-T0,[0,.22,.42,.60],[0,.04,.36,.60])  # first 'A' opened too early
  s=np.interp(t,r,g) if t<=r[-1] else g[-1]+t-r[-1]
  f=fs[min(len(fs)-1,max(0,int((s-l)*24)))]
  if cw!=720: ch=cw*16//9;f=cv2.resize(f[cy:cy+ch,cx:cx+cw],(720,1280),interpolation=cv2.INTER_LANCZOS4);f=cv2.addWeighted(f,1.25,cv2.GaussianBlur(f,(0,0),1.6),-.25,0)
  out.stdin.write(np.ascontiguousarray(f).tobytes())
out.stdin.close();out.wait()
L=int(N/24*S);y=np.zeros((L,2));v=o[int(T0*S):int(15.5*S)].copy();y[:len(v)]=fade(v,.02)
np.save('y.npy',y);R=M['R2'][0];print('R2 end map',R[-1], 'length',round(N/24,2))
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(S),'-ac','2','-i','-','mix.wav'],input=(np.clip(y,-1,1)*32767).astype(np.int16).tobytes(),check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','v.mp4','-i','mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','draft.mp4'],check=True)
