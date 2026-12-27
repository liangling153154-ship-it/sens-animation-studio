# python scripts/do-nhac.py → độ to từng giây, chỗ im lặng, đầu nốt của nhạc Lyria, để chọn điểm cắt
import numpy as np, subprocess
SR=48000
for k in 'ab':
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'nhac/lyria-{k}.wav','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    h=480; e=20*np.log10(np.sqrt(np.add.reduceat(x**2,np.arange(0,len(x),h))/h)+1e-6)
    print(k,'dB/s',' '.join(f'{a}:{20*np.log10(np.sqrt((x[a*SR:(a+1)*SR]**2).mean())+1e-6):.0f}' for a in range(68)))
    print('  im:',[(a/100) for a in range(1,len(e)) if e[a]<-45<=e[a-1]],'vao lai:',[(a/100) for a in range(1,len(e)) if e[a]>=-45>e[a-1]])
    w=2048; y=np.pad(x,w//2); X=np.log1p(30*np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y,w)[::h]*np.hanning(w)))); fl=np.maximum(0,np.diff(X,axis=0)).sum(1); fl/=np.percentile(fl,99.8)
    for a,b in ((0,3),(9,13),(28,31),(38,46),(55,59),(63,68.5)):
        i=[j for j in range(max(3,int(a*100)),min(len(fl)-3,int(b*100))) if fl[j]==fl[j-3:j+4].max() and fl[j]>.35]; print(f'  {a}-{b}:',' '.join(f'{j/100+.01:.2f}({fl[j]:.1f})' for j in i))
