# python scripts/do-cao-do.py tep.wav ... → cao độ giữa, thấp, cao (Hz) của từng câu, để giữ giọng một nhân vật đều nhau
import sys, wave, numpy as np
for f in sys.argv[1:]:
    w=wave.open(f); r=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float); a=a[::max(1,r//12000)]; r=r//max(1,r//12000); N=int(r*.04); F=[]
    for i in range(0,len(a)-N,N//2):
        x=a[i:i+N]; x=x-x.mean()
        if np.sqrt((x*x).mean())<900: continue
        c=np.correlate(x,x,'full')[N-1:]; lo,hi=int(r/480),int(r/70); k=lo+int(np.argmax(c[lo:hi]))
        if c[k]>0.45*c[0]: F.append(r/k)
    F=np.array(F); print(f.split('/')[-3]+'/'+f.split('/')[-1], 'giữa %.0f  thấp %.0f  cao %.0f  (%d khung)'%(np.median(F),np.percentile(F,10),np.percentile(F,90),len(F)) if len(F) else 'không đo được')
