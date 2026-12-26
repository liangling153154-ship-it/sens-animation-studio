# python scripts/tieng-quay.py → ban-nhap/tieng-quay.wav: 8 giây, không lời. Gió, tay chân cào đất, vó ngựa, ngựa phì mũi, thở dốc, ngồi phịch, nền hoà âm: tự tổng hợp ở đây. nhac-sao, eye-sparkle: tự tổng hợp từ tập 4 (xem LICENSE tập 4). Mốc giờ khớp src/quay-thu.mjs
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 8; N = D * SR; t = np.arange(N) / SR; rng = np.random.default_rng(21); T4 = '../tap-4-dap-nhim/am-thanh/'; C2, C3 = 2.2, 3.6
doc = lambda f, a=0, d=None: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
I = lambda *m: np.interp(t, [a for a, _ in m], [b for _, b in m]); x = np.zeros(N); tg = lambda d: np.arange(int(d * SR)) / SR; on = lambda n: rng.standard_normal(n)
def dat(y, a, v):
    i = int(a * SR); n = min(len(y), N - i)
    if n > 0: x[i:i + n] += y[:n] / (np.abs(y).max() + 1e-9) * v
gio = loc(on(N), 170, 850); x += gio / np.abs(gio).max() * I((0, .05), (C3 - .1, .05), (C3 + .9, .13), (6.4, .16), (8, .1))
def cao(): q = tg(.14); return loc(on(len(q)), 1000, 4600) * np.sin(np.pi * q / .14) ** 2
def cop(f): q = tg(.12); return (np.sin(2 * np.pi * f * q) * np.exp(-q * 48) + .6 * np.sin(2 * np.pi * f * 2.3 * q) * np.exp(-q * 75) + .5 * loc(on(len(q)), 300, 2600) * np.exp(-q * 60))
def tho(d): n = int(d * SR); q = np.linspace(0, 1, n); return loc(on(n), 450, 2300) * np.sin(np.pi * q ** .6) ** 2
def phi(d=.42): q = tg(d); return (loc(on(len(q)), 220, 1900) * (.55 + .45 * np.sin(2 * np.pi * (31 - 14 * q / d) * q)) * np.minimum(q / .03, 1) * np.exp(-q * 6.5)) # ngựa phì mũi
for k, a in enumerate(np.arange(.06, C2 - .05, .187)): dat(cao(), a, .10 if k % 2 else .16) # bò: tay chân cào đất
for a in np.arange(.1, C2 - .1, .524): dat(tho(.24), a, .16); dat(tho(.18), a + .26, .08)
for k, a in enumerate(np.arange(.1, C2, .227)): dat(cop([620, 540, 660, 510][k % 4]), a, .15 + .13 * a / C2) # vó ngựa, gần dần
dat(phi(), .92, .34)
q = tg(.3); dat(np.sin(2 * np.pi * (330 * q + 260 * q * q)) * np.exp(-q * 11), 1.26, .17) # Nam giật mình liếc
q = tg(.24); dat(np.sin(2 * np.pi * (900 * q - 1300 * q * q)) * np.sin(np.pi * q / .24) ** .6, C2 - .02, .12) # tụt xuống
q = tg(.4); dat(np.sin(2 * np.pi * (64 * q + 70 * (1 - np.exp(-q * 26)) / 26)) * np.exp(-q * 13) + .5 * loc(on(len(q)), 250, 2400) * np.exp(-q * 16), C2 + .2, .62) # ngồi phịch
for a in [.02, .23, .44]: dat(cop(560), C2 + a, .13)
for a in np.arange(C2 + .45, C3 - .1, .419): dat(tho(.2), a, .2); dat(tho(.15), a + .2, .1)
dat(phi(.5), C2 + .8, .4)
q = tg(.9); dat(loc(on(len(q)), 260, 2200) * np.sin(np.pi * (q / .9) ** 1.6) ** 2, C3 - .5, .2) # gió ùa lên đỉnh
dat(doc(T4 + 'sfx-eye-sparkle.mp3'), C3 + .3, .17)
for a in [C3 + 1.1, C3 + 1.8]: dat(loc(on(int(.1 * SR)), 90, 1500) * np.exp(-tg(.1) * 45), a, .13) # nhún chân
hop = sum(np.sin(2 * np.pi * f * t + p) * g + .35 * np.sin(4 * np.pi * f * t + p) * g for f, g, p in [(146.83, 1, 0), (220, .8, 1), (293.66, .7, 2), (369.99, .55, 3), (440, .4, 4), (587.33, .25, 5)]); x += hop / np.abs(hop).max() * .17 * I((0, 0), (C3 - .15, 0), (C3 + .8, .7), (5.6, 1), (7.4, .9), (8, .2))
sao = doc(T4 + 'nhac-sao.mp3', float(os.environ.get('SAO', 0)), 3.6); m = np.minimum(1, np.arange(len(sao)) / 7200); dat(sao * m, 4.35, .36)
def chim(f, k, l=.1): q = tg(l); return np.sin(2 * np.pi * (f * q + k * q * q / 2)) * np.hanning(len(q))
for a, f, k in [(.5, 3300, 4000), (.62, 3700, -3000), (3.3, 2900, 5000), (6.1, 3400, 4200), (6.22, 3100, -3500), (7.2, 3500, 4000), (7.33, 3200, 3500)]: dat(chim(f, k), a, .04)
x *= I((0, 0), (.01, 1), (7.55, 1), (8, 0)); tre = np.roll(x, int(.015 * SR)); tre[:int(.015 * SR)] = 0; rong = loc(tre, 350, 9000) * .26; y = np.tanh(np.stack([x + rong, x - rong], 1) * 1.1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'pcm_s16le', 'ban-nhap/tieng-quay.wav'], input=y.astype(np.float32).tobytes(), check=True)
