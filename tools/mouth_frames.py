"""ls.py OUT TAKE start:end:x,y,w,h ... : every 24 fps frame of the mouth over the voice level"""
import sys,subprocess,cv2,numpy as np
out,t=sys.argv[1:3]
fs=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t,'-vf','scale=720:1280,fps=24','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,1280,720,3)
s=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t,'-vn','-ac','1','-ar','24000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768.
s=np.pad(s,(0,max(0,len(fs)*1000-len(s))))[:len(fs)*1000];e=20*np.log10(np.sqrt((s.reshape(-1,1000)**2).mean(1))+1e-4);C=[]
for a in sys.argv[3:]:
  p,q,b=a.split(':');x,y,w,h=map(int,b.split(','))
  for i in range(int(float(p)*24),min(len(fs),int(float(q)*24))):
    c=np.zeros((74,64,3),np.uint8);c[:54]=cv2.resize(fs[i][y:y+h,x:x+w],(64,54),interpolation=cv2.INTER_AREA);v=int(np.interp(e[i],[-46,-12],[0,19]));c[73-v:73]=(0,200,0)
    if i%4==0: cv2.putText(c,f'{i/24:.2f}',(1,9),0,.3,(0,255,255),1)
    C.append(c)
  while len(C)%30: C.append(np.zeros((74,64,3),np.uint8))
cv2.imwrite(out,np.vstack([np.hstack(C[i:i+30]) for i in range(0,len(C),30)]))
