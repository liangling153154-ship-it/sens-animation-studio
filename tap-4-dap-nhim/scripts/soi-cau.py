# python scripts/soi-cau.py giong/tho/x.wav ... → chia câu theo quãng lặng; in giây bắt đầu, kết thúc và đường cao độ (Hz) mỗi 60 ms
import sys, wave, numpy as np
for f in sys.argv[1:]:
    w=wave.open(f); r=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float); H=int(r*.02); e=np.array([np.sqrt((a[i:i+H]**2).mean()) for i in range(0,len(a)-H,H)]); on=e>220; cau=[]; i=0
    while i<len(on):
        if on[i]:
            j=i; k=i
            while k<len(on) and k-j<30: j=k if on[k] else j; k+=1
            cau.append((i*.02,(j+1)*.02)); i=k
        else: i+=1
    print('==',f,round(len(a)/r,2),'giây')
    for s,t in cau:
        if t-s<.15: continue
        o=[]
        for x0 in np.arange(s,t-.05,.06):
            x=a[int(x0*r):int((x0+.05)*r)]; x=x-x.mean(); L=np.sqrt((x*x).mean())
            if L<300: o.append('.'); continue
            n=4096; F=np.fft.rfft(x,n); c=np.fft.irfft(np.abs(F)**2)[:n//2]; lo,hi=int(r/520),int(r/90); k=lo+int(np.argmax(c[lo:hi])); o.append(str(int(r/k)) if c[k]>.4*c[0] else '~')
        print(f'  {s:.2f}-{t:.2f} ({t-s:.2f})',' '.join(o))
