# python scripts/cat-giong.py → cắt giong/tho/*.wav thành giong/<câu>.wav (48 kHz) và đo độ to để khớp miệng
import subprocess, wave, array, math, json, os, shutil
from concurrent.futures import ThreadPoolExecutor
CAU = { # câu: (bản thô, từ giây, tới giây, hệ số cao độ, hệ số nhanh); danh sách [đoạn, quãng lặng, đoạn] thì cắt từng đoạn rồi nối
 'n1':('nam1',0,1.86,.89,1.0),'n2':('nam1',2.56,4.36,.89,1.0),'n3':('nam2',5.36,6.84,.89,.96),'n4':('nam3',2.72,4.5,.92,1.0),'n5a':('nam2',8.95,10.2,.89,1.0),'n5':('nam1',8.28,9.5,.89,.92),
 'n6':('nam1',10.38,13.1,.89,1.04),'n7':('nam2',15.54,16.72,.89,.95),'n8':('nam1',16.84,18.7,.89,1.0),
 'o2':('ong6',2.94,4.6,.96,1.0),'o3':('ong6',5.48,7.2,.96,1.0),'k1':('khach1',0.03,2.24,1,1.06)}
SAN = {'o1': 'giong/chon/v4/v4-ong-B.wav', 'n9': 'giong/chon/v3/v3-nam-C.wav', **{k: f'giong/chon/v4/v4-ba-B-{k}.wav' for k in ('b1', 'b2', 'b3a', 'b3b')}, 'cg': 'giong/chon/v4/v4-cuoi-B-ong.wav', 'cb': 'giong/chon/v4/v4-cuoi-B-ba.wav'} # mẫu người dùng đã nghe và duyệt (V3: n9; V4: o1 và mọi câu của bà): chép nguyên, không lọc lại
def cat(kv):
    k,x=kv
    if isinstance(x,list): return noi(k,x)
    f,a,b,p,v=x
    loc=f"atrim={a}:{b},asetpts=N/SR/TB,"+f"asetrate={int(24000*p)},aresample=48000,atempo={v/p:.4f},"+"highpass=f=80,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,afade=t=in:d=0.05,areverse,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000"
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'giong/tho/{f}.wav','-af',loc,'-ac','1','-ar','48000',f'giong/{k}.wav'],check=True)
def noi(k,ds): # cắt từng đoạn thành giong/chon/<câu>-<số>.wav, nối lại, in giây bắt đầu của từng đoạn
    os.makedirs('giong/chon',exist_ok=True); ra=b''; moc=[]
    for i,x in enumerate(ds):
        if isinstance(x,(int,float)): ra+=bytes(2*int(x*48000)); continue
        cat((f'chon/{k}-{i}',x)); w=wave.open(f'giong/chon/{k}-{i}.wav'); moc.append(round(len(ra)/96000,3)); ra+=w.readframes(w.getnframes())
    w=wave.open(f'giong/{k}.wav','wb'); w.setparams((1,2,48000,0,'NONE','')); w.writeframes(ra); w.close(); print(k,'các đoạn bắt đầu ở',moc,'dài',round(len(ra)/96000,3))
with ThreadPoolExecutor(3) as ex: list(ex.map(cat,CAU.items()))
for k,f in SAN.items(): shutil.copyfile(f,f'giong/{k}.wav')
o={}
for k in [*CAU,*SAN]:
    w=wave.open(f'giong/{k}.wav'); r=w.getframerate(); a=array.array('h',w.readframes(w.getnframes())); W=r//30
    e=[math.sqrt(sum(x*x for x in a[i:i+W:4])/len(a[i:i+W:4])) for i in range(0,len(a),W)]; m=sorted(e)[int(len(e)*.92)]
    o[k]={'d':round(len(a)/r,3),'e':[round(min(1,x/m),2) for x in e]}
json.dump(o,open('giong/bien-do.json','w')); print({k:v['d'] for k,v in o.items()})
