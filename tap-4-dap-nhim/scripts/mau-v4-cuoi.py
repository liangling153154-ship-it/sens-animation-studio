# python scripts/mau-v4-cuoi.py → 3 mẫu tiếng cười của hai ông bà (đoạn kết V4): cắt từ giọng thu, chỉ cắt mép và chỉnh to nhỏ, không đổi cao độ, không đổi tốc độ
import os, re, subprocess, numpy as np
R = 48000; T = 'giong/chon/v4'; N = 'giong/chon/nghe-thu/v4'
MAU = { # mẫu: ((ai, bản thu, từ giây, tới giây, vào giây, hệ số to, giây bắt đầu nhỏ dần hoặc None), …)
 'A': (('ba', 'ba_c2x', 5.60, 7.18, 0.00, 1.0, None), ('ong', 'ong_c8', 5.61, 6.86, 0.42, 1.05, None)), # bà bật cười trước, ông cười theo
 'B': (('ong', 'ong_c7', 4.03, 5.58, 0.00, 1.05, None), ('ba', 'ba_c4x', 3.60, 5.36, 0.38, 1.0, None)), # ông bật cười trước, bà cười theo
 'C': (('ba', 'ba_c1x', 0.00, 1.90, 0.00, 1.0, None), ('ong', 'ong_c8', 12.12, 13.20, 0.20, 1.1, None)), # hai người cùng phá lên
}
BEN = {'ong': -.32, 'ba': .32} # ông ngồi bên trái khung hình, bà bên phải
def doc(f, a, b):
    s = subprocess.run(['ffmpeg','-v','error','-i',f'giong/tho/{f}.wav','-af',f'atrim={a}:{b},asetpts=N/SR/TB,highpass=f=80,aresample={R}','-f','f32le','-ac','1','-ar',str(R),'-'], capture_output=True, check=True).stdout
    x = np.frombuffer(s, '<f4').astype(float).copy(); i, o = int(.006*R), int(.09*R); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**2; return x
def to(x): # độ to trung bình của các nhịp cười (bỏ quãng lặng giữa hai nhịp)
    e = np.array([np.sqrt((x[i:i+960]**2).mean()) for i in range(0, len(x)-960, 480)]); return np.sqrt((e[e > e.max()*.25]**2).mean())
def ghi(ten, x):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','pcm_s16le',ten], input=x.astype('<f4').tobytes(), check=True)
def dung(m):
    """→ [(ai, sóng, vào giây)], đã cân to nhỏ."""
    L = []
    for ai, f, a, b, vao, he, nho in MAU[m]:
        x = doc(f, a, b); x *= .13*he/to(x)
        if nho is not None: u = np.clip((np.arange(len(x))/R-nho)/(len(x)/R-nho), 0, 1); x *= 10**(-16*u/20)
        L.append((ai, x, vao))
    return L
if __name__ == '__main__':
    os.makedirs(T, exist_ok=True); os.makedirs(N, exist_ok=True)
    for m in MAU:
        L = dung(m); n = max(int(v*R)+len(x) for _, x, v in L); t = np.zeros((n, 2))
        for ai, x, v in L:
            ghi(f'{T}/v4-cuoi-{m}-{ai}.wav', x); g = (BEN[ai]+1)*np.pi/4; t[int(v*R):int(v*R)+len(x)] += x[:, None]*np.array([np.cos(g), np.sin(g)])*2**.5
        d = np.abs(t).max(); g = min(1, .82/d); w = f'{T}/v4-cuoi-{m}.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','pcm_s16le',w], input=(t*g).astype('<f4').tobytes(), check=True)
        subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af','adelay=250:all=1,apad=pad_dur=0.4,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000','-ac','2','-b:a','192k',f'{N}/Tieng-cuoi_mau-{m}.mp3'], check=True)
        print(m, f'dài {n/R:.2f} giây, đỉnh {d:.2f}, hạ {g:.2f}', [(ai, f'{v:.2f}–{v+len(x)/R:.2f}') for ai, x, v in L])
