# python scripts/duong-giong.py tep.wav:từ:tới ... → đường cao độ mỗi 30 ms của một tiếng "à lối": mức chữ "à", mức chữ "lối", tỉ lệ, độ dài đoạn ngân
import sys, wave, numpy as np
def f0(f,s,t):
    w=wave.open(f); r=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float); o=[]
    for x0 in np.arange(s,t-.05,.03):
        x=a[int(x0*r):int((x0+.045)*r)]; x=(x-x.mean())*np.hanning(len(x)); L=np.sqrt((x*x).mean())
        if L<260: o.append((x0,0,L)); continue
        F=np.fft.rfft(x,8192); c=np.fft.irfft(np.abs(F)**2); n=np.hanning(int(.045*r)); q=np.fft.irfft(np.abs(np.fft.rfft(n,8192))**2); c=c[:3000]/np.maximum(q[:3000],q[0]*.02); lo,hi=int(r/650),int(r/110); d=c[lo:hi]; m=d.max(); k=next(i for i in range(1,len(d)-1) if d[i]>.86*m and d[i]>=d[i-1] and d[i]>=d[i+1]) if m>.35*c[0] and any(d[i]>.86*m and d[i]>=d[i-1] and d[i]>=d[i+1] for i in range(1,len(d)-1)) else None
        o.append((x0,r/(lo+k) if k is not None else -1,L))
    return o
for z in sys.argv[1:]:
    f,s,t=z.rsplit(':',2); o=f0(f,float(s),float(t)); v=[p for _,p,_ in o if p>0]
    if len(v)<6: print(z,'không đo được'); continue
    cao=np.percentile(v,80); thap=np.median(v[:4]); ng=[x for x,p,_ in o if p>.9*cao]; print(f"{f.split('/')[-1]} {s}-{t}: à {thap:.0f} Hz → lối {cao:.0f} Hz, gấp {cao/thap:.2f}; ngân {len(ng)*.03:.2f} giây\n   "+' '.join('.' if p==0 else '~' if p<0 else str(int(p)) for _,p,_ in o))
