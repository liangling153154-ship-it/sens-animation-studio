# so màu lá, trời, mặt đường giữa V5 và cảnh đèo
import subprocess,numpy as np,glob
def f(v,t=0): return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*(['-ss',str(t)] if t else []),'-i',v,'-frames:v','1','-vf','scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(480,270,3)
v='../../exported-videos/Dap-Nhim/Dap-Nhim_V5_VN_9x16_53s_15fps_draft.mp4'; d=sorted(glob.glob('ban-nhap/thu/*.jpg'))
for n,x in (('V5 vườn',f(v,0.2)),('V5 cận',f(v,1.8)),('đèo cận',f(d[4])),('đèo sau',f(d[-1]))):
    R,G,B=[x[...,i].astype(int) for i in range(3)]; q=lambda m:' '.join('#%02x%02x%02x'%tuple(np.percentile(x[m],p,axis=0).astype(int)) for p in (15,50,85))
    print(n,'| lá',q((G>R+12)&(G>B+25)),'| trời',q((B>R+25)&(B>G)&(np.arange(480)[:,None]<200)),'| tb',x.mean((0,1)).round())
