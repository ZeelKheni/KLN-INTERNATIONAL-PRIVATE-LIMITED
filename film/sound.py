import subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;G='/tmp/snd/g/game-sound-effects-0.2.6.tgz/package/public/sounds/';F='/tmp/snd/g/fastmotion-sfx-0.7.0.tgz/package/sounds/'
def rd(p,rate=1,a=0,b=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-af',f'aresample={SR},asetrate={int(SR*rate)},aresample={SR}','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    x=x[int(a*SR):int(b*SR) if b else None];return x/np.abs(x).max()
def filt(x,k,f): return sosfilt(butter(3,f,k,fs=SR,output='sos'),x)
def onset(x): e=np.abs(x);return np.argmax(e>.25*e.max())
N=int(6.4*SR);m=np.zeros(N)
def hit(x,t,g):      # the attack of the sound falls exactly on t
    s=int(t*SR)-onset(x);x=x[max(0,-s):];s=max(0,s);n=min(len(x),N-s);m[s:s+n]+=g*x[:n]
def bed(x,t0,t1,g,env):
    n=int((t1-t0)*SR);x=np.resize(x,n)*env(np.linspace(0,1,n));m[int(t0*SR):int(t0*SR)+n]+=g*x
T=dict(release=1,hit=1.45,knock=1.86,bolts=2.75,doors=3.05,zoom=3.35,end=5.15)
O=G+'opengameart/';I=G+'impact-sounds/'
# crane: motor and chain
bed(filt(rd(G+'freesound/generator-1.mp3',.7),'low',500),0,1.05,.10,lambda k:np.minimum(1,k*5)*np.minimum(1,(1-k)*12))
bed(rd(O+'chain-1.mp3',.8),.05,1.0,.13,lambda k:np.minimum(1,(1-k)*8))
hit(rd(F+'mechanical/mechanical-latch-heavy.flac',.55),T['release'],.2)
w=filt(rd(O+'whoosh-4.mp3',.8),'low',1800);bed(w,1.02,1.45,.16,lambda k:k**2)
# the fall
for p,r,g in ((F+'cinematic-hits/cinematic-metal-massive.flac',.8,.85),(F+'impacts/impact-deep-hard.flac',.75,.9),(O+'ground_slam-1.mp3',.7,.6),(I+'impactPlate_heavy_000.mp3',.5,.45),(I+'impactMetal_heavy_001.mp3',.45,.5)):
    x=rd(p,r);hit(x*np.exp(-1.3*np.arange(len(x))/SR),T['hit'],g)
t=np.arange(int(1.1*SR))/SR;m[int(1.45*SR):int(1.45*SR)+len(t)]+=.6*np.sin(2*np.pi*(44*t+7*(1-np.exp(-10*t))))*np.exp(-5*t)*np.minimum(1,t*300)
hit(rd(F+'impacts/impact-deep-hard.flac',.85),T['knock'],.42);hit(rd(I+'impactPlate_heavy_004.mp3',.55),T['knock'],.33)
# bolts: two dull steel clacks while the handles turn
hit(rd(F+'mechanical/mechanical-lock-heavy.flac',.6,.47),T['bolts']+.2,.5);hit(rd(I+'impactMetal_medium_002.mp3',.6),T['bolts']+.03,.26);hit(rd(I+'impactMetal_medium_000.mp3',.55),T['bolts']+.3,.36)
# doors: heavy hinge groan, only as long and as loud as the doors move
speed=lambda k:np.sin(np.pi*np.clip(k,0,1))**1.2
groan=filt(rd(G+'freesound/gate-4.mp3',.5,2.2,5.0),'low',1500);bed(groan,3.12,4.28,.17,speed)
low=filt(rd(G+'freesound/gate-3.mp3',.55),'low',380);bed(low,3.08,4.3,.34,speed)
hit(rd(I+'impactPlate_heavy_002.mp3',.5),T['doors']+1.17,.30);hit(rd(I+'impactMetal_heavy_003.mp3',.45),T['doors']+1.25,.22)
# the flight through the doors
air=filt(rd(O+'whoosh-1.mp3',.7),'low',1400);bed(air,3.7,5.5,.15,lambda k:np.interp(k,[0,.72,1],[0,1,0])**1.5)
# open yard: short echo
ir=np.zeros(int(.9*SR));rg=np.random.default_rng(3);q=np.arange(len(ir))/SR;ir+=rg.normal(size=len(ir))*np.exp(-6.5*q)*.012
for d,g in ((.071,.22),(.128,.16),(.213,.1)): ir[int(d*SR)]+=g
wet=filt(filt(fftconvolve(m,ir)[:N],'high',120),'low',3500)
L=m+wet;R=m+np.roll(wet,int(.011*SR))
y=np.stack([L,R],1);y=np.tanh(y*1.15);y*=.92/np.abs(y).max();y[int(4.85*SR):int(5.4*SR)]*=np.linspace(1,0,int(5.4*SR)-int(4.85*SR))[:,None];y=y[:int(5.4*SR)]
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','/tmp/film-sound.wav'],stdin=subprocess.PIPE);p.communicate(y.astype(np.float32).tobytes())
e=np.sqrt((y**2).mean(1));b=int(.05*SR);print([round(float(e[i:i+b].mean()),2) for i in range(0,len(e)-b,b)])
z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/tmp/film-sound.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32);print('slam in the mp3 at',np.argmax(np.abs(z)>.5)/SR)
