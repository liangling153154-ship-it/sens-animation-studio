# python scripts/do-nhan.py tep.wav ... → tách từng lần nói "à lối nỏ", tìm ranh giới à | lối | nỏ, đo cao độ, độ to, độ dài từng chữ; vẽ phổ ra ban-nhap/pho-<tên>.png
import sys, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
def doc(f): w=wave.open(f); R=w.getframerate(); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768, R
def doan(x,R,nguong=-38,ho=.32): # các lần nói, ngăn nhau bằng quãng lặng dài hơn `ho` giây
    H=int(.01*R); e=np.array([np.sqrt((x[i:i+H*2]**2).mean()+1e-12) for i in range(0,len(x)-H*2,H)]); d=20*np.log10(e/e.max()); on=d>nguong; o=[]; i=0
    while i<len(on):
        if on[i]:
            j=i; im=0
            while j<len(on) and im<ho/.01: im=0 if on[j] else im+1; j+=1
            o.append((i*.01,(j-im)*.01)); i=j
        else: i+=1
    return [(a,b) for a,b in o if b-a>.2]
def f0(x,R,a,b,lo=75,hi=480):
    o=[]; W=int(.042*R); n=np.hanning(W); q=np.fft.irfft(np.abs(np.fft.rfft(n,8192))**2)
    for t in np.arange(a,b-.03,.01):
        i=int(t*R)-W//2; s=x[max(0,i):max(0,i)+W]
        if len(s)<W: break
        s=(s-s.mean())*n; c=np.fft.irfft(np.abs(np.fft.rfft(s,8192))**2); c=c[:4000]/np.maximum(q[:4000],q[0]*.03); k0,k1=int(R/hi),min(int(R/lo),int(W*.8)); d=c[k0:k1]; m=d.max(); p=0
        if m>.45*c[0] and np.sqrt((s*s).mean())>.002:
            for i2 in range(1,len(d)-1):
                if d[i2]>.88*m and d[i2]>=d[i2-1] and d[i2]>=d[i2+1]: p=R/(k0+i2); break
        o.append((t,p))
    return np.array(o)
def bang(x,R,a,b,f1,f2): # năng lượng (dB) một dải tần, mỗi 5 ms
    o=[]; W=int(.024*R)
    for t in np.arange(a,b,.005):
        i=int(t*R)-W//2; s=x[max(0,i):max(0,i)+W]
        if len(s)<W: s=np.pad(s,(0,W-len(s)))
        S=np.abs(np.fft.rfft(s*np.hanning(W),2048))**2; F=np.fft.rfftfreq(2048,1/R); o.append(10*np.log10(S[(F>=f1)&(F<f2)].sum()+1e-9))
    return np.array(o)
def tach(x,R,a,b): # ranh giới l và n: hai chỗ trũng sâu nhất của dải 700–3600 Hz ở phần đầu và phần sau
    v=bang(x,R,a,b,700,3600); v=np.convolve(np.pad(v,3,'edge'),np.ones(7)/7,'valid'); n=len(v); tr=[]
    for i in range(6,n-6):
        w=v[max(0,i-24):i+25]
        if v[i]<=v[max(0,i-6):i+7].min(): tr.append((min(v[max(0,i-26):i+1].max(),v[i:i+27].max())-v[i],i))
    dau=[t for t in tr if .04<t[1]*.005<(b-a)*.45]; sau=[t for t in tr if (b-a)*.45<=t[1]*.005<(b-a)-.06]
    l=max(dau,default=(0,int(n*.15)))[1]; nn=max(sau,default=(0,int(n*.7)))[1]; return a+l*.005,a+nn*.005
if __name__=='__main__':
    ch=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',15)
    for f in sys.argv[1:]:
        x,R=doc(f); ds=doan(x,R); ten=f.replace('\\','/').split('/')[-1][:-4]; print(f'== {ten} ({len(x)/R:.1f} giây, {len(ds)} lần nói)'); hinh=[]
        for k,(a,b) in enumerate(ds):
            l,n=tach(x,R,a,b); p=f0(x,R,a,b); M=lambda u,v,q=50: (lambda z: np.percentile(z,q) if len(z) else 0)(p[(p[:,0]>=u)&(p[:,0]<v)&(p[:,1]>0)][:,1]); E=lambda u,v: 20*np.log10(np.sqrt((x[int(u*R):int(v*R)]**2).mean()+1e-12)); E0=E(l,n)
            print(f'  {k}: {a:.2f}–{b:.2f} dài {b-a:.2f} | à {l-a:.2f}s {M(a,l):.0f}Hz {E(a,l)-E0:+.1f}dB | lối {n-l:.2f}s {M(l,n):.0f}Hz đỉnh {M(l,n,95):.0f} {E0:.1f}dB | nỏ {b-n:.2f}s {M(n,b):.0f}Hz {E(n,b)-E0:+.1f}dB')
            W=int(.03*R); c=[]
            for t in np.arange(a-.05,b+.08,.004):
                i=int(t*R)-W//2; s=x[max(0,i):max(0,i)+W]; s=np.pad(s,(0,W-len(s))); S=20*np.log10(np.abs(np.fft.rfft(s*np.hanning(W),2048))[:int(4200/(R/2048))]+1e-6); c.append(S[::-1])
            c=np.array(c).T; c=np.clip((c-c.max()+62)/62,0,1); im=Image.fromarray((255-c*255).astype(np.uint8)).resize((c.shape[1]*3,300)).convert('RGB'); d=ImageDraw.Draw(im); X=lambda t:(t-a+.05)/.004*3
            for t,m in ((a,'blue'),(l,'red'),(n,'red'),(b,'blue')): d.line((X(t),0,X(t),300),fill=m,width=2)
            for t,q in p:
                if q>0: d.ellipse((X(t)-2,300-q*.6-2,X(t)+2,300-q*.6+2),fill=(0,150,60))
            d.text((4,2),f'{ten}#{k} {a:.2f}',fill='red',font=ch); hinh.append(im)
        w=max(sum(i.width+6 for i in hinh[j:j+4]) for j in range(0,len(hinh),4)); g=Image.new('RGB',(w,306*((len(hinh)+3)//4)),'black')
        for j,im in enumerate(hinh): g.paste(im,(sum(i.width+6 for i in hinh[j//4*4:j]),j//4*306))
        g.save(f'ban-nhap/pho-{ten}.png')
