# python scripts/tieng-v7.py [A|B|C...] → ban-nhap/tieng-v7.wav = tiếng V5 giữ nguyên + 4 giây chốt (người dẫn chuyện giọng Nam, nhạc, tiếng nứt vỏ)
import numpy as np, subprocess, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; N = 4 * SR; P = 0.604; CHINH = 111.965; rng = np.random.default_rng(7); ban = sys.argv[1] if len(sys.argv) > 1 else 'A'
def doc(f, a=0, d=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def dat(y, x, t, v=1, vao=.003, ra=.03):
    x = x.copy() if x.ndim == 2 else np.stack([x, x], 1); a, b = int(vao * SR), int(ra * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; i = int(t * SR); j = min(N, i + len(x)); y[i:j] += v * x[:j - i]
giong, nhac, dong = (np.zeros((N, 2)) for _ in range(3)); F = 'am-thanh/nhac-fretless.mp3'
dat(giong, doc(f'giong/chon/v7/dan-{ban}.wav'), .25)
dat(nhac, doc(F, CHINH + 12 * P, 4 * P + .012), 0, 1, .003, .02); dat(nhac, doc(F, CHINH + 22 * P, 1.55), 4 * P, 1.05, .012, .25) # cùng câu nhạc kết của phim: một phách fa, ba phách sol, hợp âm kết
def poc(f, d=.12): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * t * (1 + .5 * np.exp(-t * 60))) * np.exp(-t * 38)
def rac(d=.16): n = int(d * SR); return rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 30) * (rng.random(n) > .75)
dat(dong, rac(), .53, .22); dat(dong, poc(300), .57, .5)
for t, f in [(.25, 520), (1.35, 620), (2.32, 700)]: dat(dong, poc(f, .08), t, .13) # chữ bật ra
for t, f in [(2.97, 420), (3.05, 500)]: dat(dong, poc(f), t, .28)                 # hai chú nhím nhún
e = np.convolve(np.abs(giong[:, 0]), np.ones(4800) / 4800, 'same'); g = np.clip(e / .03, 0, 1)[:, None]
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); a, b = int(.25 * SR), int(3.1 * SR)
nhac *= 10 ** ((r(giong[a:b]) - 6 - r(nhac[a:b])) / 20) * (1 - .55 * g); x = giong + nhac + dong; print('giong/nhac', round(r(giong[a:b]) - r(nhac[a:b]), 1))
v5 = doc(next(f for f in ('phien-ban/v5/tieng.wav', 'ban-nhap/tieng.wav') if os.path.exists(f))); x *= 10 ** ((-15.5 - r(x[a:b])) / 20); x[-2400:] *= np.linspace(1, 0, 2400)[:, None]
def ghi(x, f, l='anull'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', l, '-c:a', 'pcm_s16le', f], input=x.astype(np.float32).tobytes(), check=True)
ghi(x, 'ban-nhap/chot.wav', 'aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=0,aresample=48000'); c = doc('ban-nhap/chot.wav')[:N]; c = np.pad(c, ((0, N - len(c)), (0, 0))); n5 = round(53 * SR + SR / 3); v5 = v5[:n5]; v5 = np.pad(v5, ((0, n5 - len(v5)), (0, 0))); ghi(np.concatenate([v5, c]), 'ban-nhap/tieng-v7.wav')
