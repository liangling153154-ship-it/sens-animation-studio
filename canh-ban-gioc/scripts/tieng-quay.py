# python scripts/tieng-quay.py → ban-nhap/tieng-quay.wav: 15 giây tiếng nền, không lời. Thác, suối nhỏ, chim, bước chân đá, hơi thở, hoà âm: tự tổng hợp ở đây. nhac-sao, veo, tung, tinh, eye-sparkle: tự tổng hợp từ các tập trước (xem LICENSE tập 4).
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 15.0; N = int(D * SR); t = np.arange(N) / SR; rng = np.random.default_rng(31); T4 = '../tap-4-dap-nhim/am-thanh/'; S = lambda a: a if a < 1.95 else a + 2.4 # cảnh cột mốc 2,4 giây chèn sau cảnh bè; các mốc dưới đây tính theo bản chưa chèn
doc = lambda f, a=0, d=None: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
I = lambda *m: np.interp(t, [S(a) for a, _ in m], [b for _, b in m]); x = np.zeros(N)
def dat(y, a, v, that=False):
    i = int((a if that else S(a)) * SR); n = min(len(y), N - i); x[i:i + n] += y[:n] / (np.abs(y).max() + 1e-9) * v
def tg(d): return np.arange(int(d * SR)) / SR
tram = loc(rng.standard_normal(N), 60, 420); sang = loc(rng.standard_normal(N), 500, 5200) # tiếng thác: ầm trầm và xì trắng, nhỏ hẳn khi vào rừng
x += tram / np.abs(tram).max() * .34 * I((0, .8), (1.9, 1), (2.05, .16), (6.8, .12), (8.2, .25), (9.5, .7), (9.75, 1), (12.6, .9)); x += sang / np.abs(sang).max() * .20 * I((0, .7), (1.9, 1), (2.05, .07), (6.8, .05), (8.2, .16), (9.5, .6), (9.75, 1), (12.6, .85))
suoi = loc(rng.standard_normal(N), 900, 3800) * (.55 + .45 * np.sin(2 * np.pi * 5.3 * t + 3 * np.sin(2 * np.pi * 1.7 * t))); x += suoi / np.abs(suoi).max() * .16 * I((6.7, 0), (6.85, 1), (8.1, 1), (8.3, .1), (8.6, 0)) # dòng nước nhỏ
def buoc(d=.1): q = tg(d); return loc(rng.standard_normal(len(q)), 900, 5000) * np.exp(-q * 46) + 1.7 * loc(rng.standard_normal(len(q)), 90, 330) * np.exp(-q * 55)
def chamDat(s0, v, a, b): # lúc bàn chân chạm bậc, khớp với chanBac trong quay-thu.mjs (mỗi 0,4 m một chân)
    k = np.arange(np.ceil((s0) / .4), np.floor((s0 + v * (b - a)) / .4) + 1) * .4; return a + (k - s0) / v
for s in chamDat(10.4, 1.55, 2, 4): dat(buoc(), s, .30)
for s in chamDat(50.75, .62, 4, 5.55): dat(buoc(.14), s, .30)
for s in chamDat(75.7, 1.2, 6.8, 8.2): dat(buoc(), s, .17)
for s in np.arange(8.3, 9.95, .2): dat(buoc(), s, .28)
for s in np.arange(3.2, 4.4, .192): dat(buoc(), s, .24, True) # chạy trên sân đá
dat(doc(T4 + 'sfx-v3-tinh.mp3'), 2.2, .18, True); dat(doc(T4 + 'sfx-v3-veo.mp3'), 3.02, .16, True)
def tho(d): n = int(d * SR); q = np.linspace(0, 1, n); return loc(rng.standard_normal(n), 450, 2300) * np.sin(np.pi * q ** .6) ** 2
for a in np.arange(4.1, 6.75, .483): dat(tho(.25), a, .16); dat(tho(.19), a + .25, .09) # thở dốc
def chim(f, k, l=.1): q = tg(l); return np.sin(2 * np.pi * (f * q + k * q * q / 2 + 40 * np.sin(2 * np.pi * 28 * q) / 28)) * np.hanning(len(q))
for a, f, k in [(2.5, 3300, 4000), (2.62, 3700, -3000), (3.5, 2900, 5000), (4.6, 3400, 4200), (4.72, 3100, -3500), (5.7, 2900, 5200), (5.83, 3350, 3500), (7.2, 3500, 4000), (7.33, 3800, -3000), (8.5, 3200, 4600)]: dat(chim(f, k), a, .06)
dat(doc(T4 + 'sfx-v3-tinh.mp3'), 2.62, .17); dat(doc(T4 + 'sfx-v3-tung.mp3'), 5.9, .26); dat(doc(T4 + 'sfx-eye-sparkle.mp3'), 7.05, .20); dat(doc(T4 + 'sfx-v3-veo.mp3'), 8.22, .20)
for a in [.52, 1.21, 1.9]: dat(loc(rng.standard_normal(4800), 80, 500) * np.exp(-tg(.1) * 40), a, .2) # nhảy trên bè
hop = sum(np.sin(2 * np.pi * f * t + p) * g + .35 * np.sin(4 * np.pi * f * t + p) * g for f, g, p in [(146.83, 1, 0), (220, .8, 1), (293.66, .7, 2), (369.99, .55, 3), (440, .4, 4), (587.33, .25, 5)]); x += hop / np.abs(hop).max() * .20 * I((0, .5), (1.8, .5), (2.2, .15), (6.6, .1), (8.2, .3), (9.5, .7), (10.1, 1), (11.9, .9), (12.6, .3))
sao = doc(T4 + 'nhac-sao.mp3', float(os.environ.get('SAO', 0)), 3.3); m = np.ones(len(sao)); m[:9600] = np.linspace(0, 1, 9600); dat(sao * m, 9.3, .40)
x *= I((0, 0), (.01, 1), (12.1, 1), (12.6, 0)); tre = np.roll(x, int(.017 * SR)); tre[:int(.017 * SR)] = 0; rong = loc(tre, 300, 9000) * .3; y = np.stack([x + rong, x - rong], 1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15.4:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'pcm_s16le', 'ban-nhap/tieng-quay.wav'], input=y.astype(np.float32).tobytes(), check=True)
