# python scripts/tieng-quay.py → ban-nhap/tieng-quay.wav: 8 giây, không lời. Tiếng máy xe, vang trong hang, giọt nước, vó ngựa, ngựa phì mũi, gió, chim, suối, nền hoà âm: tự tổng hợp ở đây. nhac-sao, eye-sparkle: tự tổng hợp từ tập 4 (xem LICENSE tập 4). Mốc giờ khớp src/quay-thu.mjs
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 8; N = D * SR; t = np.arange(N) / SR; rng = np.random.default_rng(12); T4 = '../tap-4-dap-nhim/am-thanh/'; C1, C2, C3, C4, C5 = 1.8, 56 / 15, 70 / 15, 6.0, 8
doc = lambda f, a=0, d=None: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
I = lambda *m: np.interp(t, [a for a, _ in m], [b for _, b in m]); tg = lambda d: np.arange(int(d * SR)) / SR; on = lambda n: rng.standard_normal(n); kho, vang = np.zeros(N), np.zeros(N)  # vang: phần đi qua tiếng vọng của hang
def dat(y, a, v, x=None):
    x = kho if x is None else x; i = int(a * SR); n = min(len(y), N - i)
    if n > 0: x[i:i + n] += y[:n] / (np.abs(y).max() + 1e-9) * v
def cop(f): q = tg(.13); return np.sin(2 * np.pi * f * q) * np.exp(-q * 46) + .6 * np.sin(2 * np.pi * f * 2.3 * q) * np.exp(-q * 75) + .5 * loc(on(len(q)), 300, 2600) * np.exp(-q * 60)
def phi(d=.45): q = tg(d); return (loc(on(len(q)), 220, 1900) * (.55 + .45 * np.sin(2 * np.pi * (31 - 14 * q / d) * q)) * np.minimum(q / .03, 1) * np.exp(-q * 6.5))
# máy xe: từng nhịp nổ, chậm dần từ bình bịch đều sang lộc cộc
hz = I((0, 24), (C1, 23), (2.9, 20), (3.7, 11), (4.5, 5.2)); pha = np.cumsum(hz) / SR; moc = np.nonzero(np.diff(np.floor(pha)))[0] / SR
for k, a in enumerate(moc):
    if a > 4.55: break
    m = np.clip((a - 2.75) / 1.1, 0, 1); q = tg(.09); no = np.sin(2 * np.pi * (78 * q + 1.2 * np.exp(-q * 60))) * np.exp(-q * 42) + .5 * loc(on(len(q)), 120, 1400) * np.exp(-q * 70); w = 1 if a < C1 else .8
    if m < 1: dat(no, a, .23 * w * (1 - m) ** .8 * (.9 + .2 * rng.random()), kho if a < 1.3 else vang)
    if m > 0: dat(cop([560, 470, 620, 430][k % 4]), a, .34 * m, vang)
tr = loc(np.sin(2 * np.pi * np.cumsum(hz * 5.1) / SR) + .4 * on(N), 90, 900); vang += tr / np.abs(tr).max() * I((0, .09), (C1, .1), (2.8, .08), (3.6, 0), (8, 0))
# suối và chim ngoài cửa bản Thuộc
s = loc(on(N), 500, 3800); kho += s / np.abs(s).max() * I((0, .09), (1.3, .08), (2.0, .02), (C3 - .1, .01), (C3 + .2, .035), (8, .05))
def chim(f, k, l=.1): q = tg(l); return np.sin(2 * np.pi * (f * q + k * q * q / 2)) * np.hanning(len(q))
for a, f, k in [(.25, 3300, 4000), (.38, 3700, -3000), (C3 + .5, 3100, 4200), (C3 + .63, 3500, -3500), (6.2, 2900, 5000), (6.75, 3400, 4200), (6.87, 3100, -3500), (7.45, 3500, 4000)]: dat(chim(f, k), a, .05)
# trong hang: giọt nước, đèn tắt từng tiếng tạch
for a, f in [(2.15, 1500), (2.62, 1850), (3.2, 1320), (3.86, 1700), (4.12, 1450)]: q = tg(.16); dat(np.sin(2 * np.pi * (f * q + 900 * q * q)) * np.exp(-q * 34), a, .12, vang)
for a in (2.75, 3.02, 3.26): q = tg(.05); dat(loc(on(len(q)), 1400, 6000) * np.exp(-q * 120) + .6 * np.sin(2 * np.pi * 190 * q) * np.exp(-q * 60), a, .13, vang)
q = tg(1.0); dat(loc(on(len(q)), 260, 2600) * (q / 1.0) ** 2.6 * np.minimum(1, (1.0 - q) / .05), C3 - .98, .3)  # ánh sáng ùa tới
q = tg(1.1); dat(sum(np.sin(2 * np.pi * f * q) * np.exp(-q * (2.6 + i)) for i, f in enumerate((1174.7, 1760, 2349.3, 2960))), C3 - .02, .2)  # leng keng lúc biến
# ra nắng: vó ngựa thong thả, vặn tai ngựa kêu kít, ngựa phì mũi
for k, a in enumerate(np.arange(C3 + .08, C4 - .05, .272)): dat(cop([560, 470, 620, 430][k % 4]), a, .27)
for k, a in enumerate(np.arange(C4 + .06, 7.8, .272)): dat(cop([560, 470, 620, 430][k % 4]), a, .15)
for a in (C3 + .1, C3 + .5): q = tg(.17); dat(np.sin(2 * np.pi * (700 * q + 2100 * q * q)) * np.sin(np.pi * q / .17) ** 1.2 * (.7 + .3 * np.sin(2 * np.pi * 62 * q)), a, .11)
q = tg(.3); dat(np.sin(2 * np.pi * (330 * q + 300 * q * q)) * np.exp(-q * 10), C3 + .82, .2); dat(phi(), C3 + 1.0, .36)
gio = loc(on(N), 170, 850); kho += gio / np.abs(gio).max() * I((0, .02), (C4 - .2, .02), (C4 + .8, .1), (7.6, .1), (8, .05))
hop = sum(np.sin(2 * np.pi * f * t + p) * g + .35 * np.sin(4 * np.pi * f * t + p) * g for f, g, p in [(146.83, 1, 0), (220, .8, 1), (293.66, .7, 2), (369.99, .55, 3), (440, .4, 4), (587.33, .25, 5)]); kho += hop / np.abs(hop).max() * .16 * I((0, 0), (C4 - .3, 0), (C4 + .5, .8), (7.2, 1), (7.7, .8), (8, .2))
sao = doc(T4 + 'nhac-sao.mp3', 0, 2.1); dat(sao * np.minimum(1, np.arange(len(sao)) / 4800), C4 - .02, .36)
n = int(1.3 * SR); ir = loc(on(n), 200, 3200) * np.exp(-np.arange(n) / SR * 4.6); ir[:int(.012 * SR)] = 0; L = N + n; w = np.fft.irfft(np.fft.rfft(vang, L) * np.fft.rfft(ir, L), L)[:N]; w = w / (np.abs(w).max() + 1e-9) * .3 * I((0, .3), (C1 - .3, .5), (C1, 1), (C3, 1), (C3 + .5, .1), (8, 0))
x = (kho + vang + w) * I((0, 0), (.01, 1), (7.6, 1), (8, 0)); tre = np.roll(x, int(.015 * SR)); tre[:int(.015 * SR)] = 0; rong = loc(tre, 350, 9000) * .26; y = np.tanh(np.stack([x + rong, x - rong], 1) * 1.15)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'pcm_s16le', 'ban-nhap/tieng-quay.wav'], input=y.astype(np.float32).tobytes(), check=True)
