# python scripts/cat-giong.py → cắt giong/tho/*.wav thành giong/<câu>.wav (48 kHz), hạ nhẹ cao độ giọng nam cho đúng tuổi
import subprocess
CAU = { # câu: (bản thô, từ giây, tới giây, hệ số cao độ)
 'm1':('mam3',0,2.72,.93),'m2':('mam3',3.38,4.75,.93),'m3':('mam3',5.66,6.2,.93),'m4':('mam3',7.14,7.98,.93),'m5':('mam3',8.86,10.2,.93),'m6':('mam3',10.78,12.12,.93),'m7':('mam3',12.55,14.35,.93),'m8':('mam3',15.04,16.22,.93),
 'n1':('nam2',0,2.2,.89),'n2':('nam2',3.02,4.7,.89),'n3':('nam2',5.84,9.21,.89),
 'b1':('ba',0,1.3,1),'b2':('ba',1.95,3.2,1),'b3':('ba',4.02,5.4,1),'b4':('ba',6.26,7.86,1),'b5':('ba',8.54,9.6,1),'b6':('ba',10.24,12.56,1),'b7':('ba',13.24,15.14,1),'b8':('ba2',0,2.74,1),'b9':('ba',17.74,18.77,1),
 # V5, đoạn đầu mới; số cuối là hệ số đọc nhanh
 'n4':('nam5b',0,1.2,.89,1.04),'n5':('nam5b',1.7,3.6,.89,1.06),'n6':('nam5b',4.27,4.75,.89,1),'n7':('nam5b',5.4,5.9,.89,1),'n8':('nam5b',6.43,7.25,.89,1),'n9':('nam5b',7.8,9.56,.89,1.06),
 'b10':('ba5f',0,2.45,1,1.12),'b11':('ba5f',2.7,5.27,1,1.06),'b12':('ba5a',9.5,11.6,1,1.12),'b13':('ba5a',12.08,14.66,1,1.1)}
for k,(f,a,b,p,*nhanh) in CAU.items():
    v=nhanh[0] if nhanh else 1
    loc=f"atrim={a}:{b},asetpts=N/SR/TB,"+(f"asetrate={int(24000*p)},aresample=48000,atempo={v/p:.4f}," if p!=1 else f"aresample=48000,atempo={v:.4f},")+"highpass=f=80,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,afade=t=in:d=0.05,areverse,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000"
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'giong/tho/{f}.wav','-af',loc,'-ac','1','-ar','48000',f'giong/{k}.wav'],check=True)
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'giong/{k}.wav'],capture_output=True,text=True).stdout.strip()
    print(k,d,end='  ')

# câu n3 (V5 chỉ còn "Ơ, ngọt thật!"): rút khoảng lặng giữa hai vế
subprocess.run(['ffmpeg','-v','error','-y','-i','giong/tho/nam2.wav','-filter_complex','[0:a]asplit=2[a][b];[a]atrim=5.9:6.24,asetpts=N/SR/TB,afade=t=out:st=0.3:d=0.04[a1];[b]atrim=6.5:7.32,asetpts=N/SR/TB,afade=t=out:st=0.76:d=0.06[b1];[a1][b1]concat=n=2:v=0:a=1,asetrate=21360,aresample=48000,atempo=1.1236,highpass=f=80,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000','-ac','1','giong/n3.wav'],check=True)
# độ to theo thời gian (30 mốc/giây) để khớp miệng
import wave,array,math,json,glob,os
o={}
for f in sorted(glob.glob('giong/*.wav')):
    w=wave.open(f); r=w.getframerate(); a=array.array('h',w.readframes(w.getnframes())); W=r//30
    e=[math.sqrt(sum(x*x for x in a[i:i+W:4])/len(a[i:i+W:4])) for i in range(0,len(a),W)]; m=sorted(e)[int(len(e)*.92)]
    o[os.path.basename(f)[:-4]]={'d':round(len(a)/r,3),'e':[round(min(1,x/m),2) for x in e]}
json.dump(o,open('giong/bien-do.json','w')); print({k:v['d'] for k,v in o.items()})
