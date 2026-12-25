# python scripts/cham-aloi.py giong/tho/x.wav ... → tách từng tiếng "à lối", chấm theo mẫu: "à" ngắn và thấp, "lối" cao gấp 1,4–1,85 lần, ngân đều 0,55–1,5 giây, kết thúc gọn
import sys, wave, numpy as np, importlib.util
sp=importlib.util.spec_from_file_location('dg','scripts/duong-giong.py'); sys_argv,sys.argv=sys.argv,['x']; dg=importlib.util.module_from_spec(sp); sp.loader.exec_module(dg); sys.argv=sys_argv; ra=[]
for f in sys.argv[1:]:
    w=wave.open(f); r=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float); H=int(r*.02); on=np.array([np.sqrt((a[i:i+H]**2).mean()) for i in range(0,len(a)-H,H)])>260; i=0; cau=[]
    while i<len(on):
        if on[i]:
            j=k=i
            while k<len(on) and k-j<18: j=k if on[k] else j; k+=1
            cau.append((max(0,i*.02-.04),(j+1)*.02+.04)); i=k
        else: i+=1
    for s,t in cau:
        if t-s<.45: continue
        o=dg.f0(f,s,t); P=np.array([p for _,p,_ in o]); T=np.array([x for x,_,_ in o]); v=P>0
        if v.sum()<8: continue
        p=P.copy(); m=np.median(P[v]); p[(p>1.75*m)|(p<.42*m)]=0; v=p>0; cao=np.percentile(p[v],75); ng=(p>.92*cao)&(p<1.08*cao); ds=T[ng]; dau=p[v][:5]; thap=np.median(dau); vao=ds[0]-T[v][0] if len(ds) else 9; sau=T[v][-1]-ds[-1] if len(ds) else 9; lech=p[ng].std()/cao; ra.append((abs(cao/thap-1.6)*2+max(0,.75-len(ds)*.03)*2+lech*8+max(0,vao-.3)*2+max(0,sau-.12)*2,f.split('/')[-1],s,t,thap,cao,cao/thap,len(ds)*.03,vao,sau,lech))
for x in sorted(ra)[:12]: print('%.2f %s %.2f-%.2f  à %.0f → lối %.0f Hz (gấp %.2f), ngân %.2f s, lấy đà %.2f s, đuôi %.2f s, lệch %.3f'%x)
