import numpy as np,subprocess,sys
sys.argv=['x'];exec(open('build2.py').read().split("def build(")[0])
y=np.load('y.npy');L=len(y);v=y[:int(15.25*S)];pk=np.percentile(abs(v),99.5);y=np.tanh(y/pk*1.9)*.8
g=rd('partR2.mp4');at=lambda t:t+11.73-.25+.04
def put(a,b,lvl):
  x=fade(g[int(a*S):int(b*S)].copy(),.02);x*=lvl/abs(x).max();add(y,x,at(a))
put(3.5,4.85,.22);put(4.85,5.3,.6)
t=np.arange(int(.9*S))/S;d=sum(a*np.exp(-t*k)*np.sin(2*np.pi*f*t) for f,a,k in((1568,.16,5),(3136,.07,8),(4704,.03,11)));add(y,np.repeat(d[:,None],2,1),at(5.55))
y[-int(.25*S):]*=np.linspace(1,0,int(.25*S))[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(S),'-ac','2','-i','-','mix.wav'],input=(np.clip(y,-1,1)*32767).astype(np.int16).tobytes(),check=True)
