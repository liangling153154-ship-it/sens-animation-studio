# python scripts/tieng-leo.py → ban-nhap/tieng-leo.wav: 10 giây tiếng nền, không lời. Gió, chim, bước chân đá, trượt, nền hoà âm: tự tổng hợp ở đây. nhac-sao, veo, tung, eye-sparkle: tự tổng hợp từ các tập trước (xem LICENSE tập 4).
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 10; N = D * SR; t = np.arange(N) / SR; rng = np.random.default_rng(11); T4 = '../tap-4-dap-nhim/am-thanh/'
doc = lambda f, a=0, d=None: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
I = lambda *m: np.interp(t, [a for a, _ in m], [b for _, b in m]); x = np.zeros(N)
def dat(y, a, v):
    i = int(a * SR); n = min(len(y), N - i); x[i:i + n] += y[:n] / (np.abs(y).max() + 1e-9) * v
gio = loc(rng.standard_normal(N), 180, 900); x += gio / np.abs(gio).max() * 0.10 * I((0, .6), (5.9, .6), (7.1, .9), (10, .7))
def buoc(v=1): # bước lạo xạo trên đá
    n = int(.11 * SR); q = np.arange(n) / SR; return (loc(rng.standard_normal(n), 900, 5200) * np.exp(-q * 42) + 1.6 * loc(rng.standard_normal(n), 90, 330) * np.exp(-q * 55))
for a in np.arange(.05, 1.6, .34): dat(buoc(), a, .30) # phút 1: bước đều, nhanh
def tac(f): n = int(.06 * SR); q = np.arange(n) / SR; return np.sin(2 * np.pi * f * q) * np.exp(-q * 90) + .4 * np.sin(2 * np.pi * f * 2.7 * q) * np.exp(-q * 140)
for c in [1.6, 4.1]: # đồng hồ quét ở mỗi lần nhảy phút
    for k in range(4): dat(tac(1500 if k % 2 else 1150), c + .02 + k * .1, .2)
def tho(d, v): n = int(d * SR); q = np.linspace(0, 1, n); return loc(rng.standard_normal(n), 450, 2300) * np.sin(np.pi * q ** .6) ** 2 * v # hơi thở hổn hển
for a in [1.72, 2.05, 3.2, 3.5, 3.8]: dat(tho(.24, 1), a, .11)
for a in [4.2, 4.46, 4.72, 4.98, 5.24, 5.5, 5.74, 5.98, 6.2]: dat(tho(.2, 1), a, .13)
for a in [1.95, 3.42, 3.95]: dat(buoc(), a, .28) # phút 8: bước nặng, thưa
n = int(.55 * SR); q = np.arange(n) / SR; dat(loc(rng.standard_normal(n), 700, 4200) * np.exp(-q * 5) * (0.55 + 0.45 * np.sign(np.sin(q * 160))), 2.32, .34) # trượt sỏi
dat(doc(T4 + 'sfx-v3-veo.mp3'), 2.32, .26); dat(doc(T4 + 'sfx-v3-tung.mp3'), 2.95, .26)
for a in [2.5, 2.62, 2.78, 3.02]: dat(buoc(), a, .11) # sỏi lăn
for k, a in enumerate(np.arange(4.15, 5.9, .187)): # phút 15: tay chân cào trên đá
    n = int(.13 * SR); q = np.arange(n) / SR; dat(loc(rng.standard_normal(n), 1100, 4800) * np.sin(np.pi * np.minimum(q / .13, 1)) ** 2, a, .10 if k % 2 else .15); dat(buoc(), a + .1, .13)
def chim(f, k, l): n = int(l * SR); q = np.arange(n) / SR; return np.sin(2 * np.pi * (f * q + k * q * q / 2 + 40 * np.sin(2 * np.pi * 28 * q) / 28)) * np.hanning(n)
for a, f, k in [(.62, 3300, 4000), (.74, 3700, -3000), (3.3, 2900, 5200), (3.42, 3400, 4200), (3.56, 3100, -3500), (7.5, 3400, 4000), (7.62, 3800, -3000), (7.74, 3300, 4600), (8.9, 2900, 5000), (9.03, 3350, 3500)]: dat(chim(f, k, .1), a, .055)
dat(doc(T4 + 'sfx-eye-sparkle.mp3'), 6.42, .22); dat(doc(T4 + 'sfx-v3-tinh.mp3'), .5, .16)
hop = sum(np.sin(2 * np.pi * f * t + p) * g + .35 * np.sin(4 * np.pi * f * t + p) * g for f, g, p in [(146.83, 1, 0), (220, .8, 1), (293.66, .7, 2), (369.99, .55, 3), (440, .4, 4), (587.33, .25, 5)]); x += hop / np.abs(hop).max() * .17 * I((0, 0), (6.15, 0), (7.2, .8), (8.4, 1), (9.4, .9), (10, .35))
for a in [8.68, 9.42]: dat(buoc(), a, .2) # đáp xuống đá sau cú nhảy
sao = doc(T4 + 'nhac-sao.mp3', float(os.environ.get('SAO', 0)), 3.2); m = np.ones(len(sao)); m[:9600] = np.linspace(0, 1, 9600); dat(sao * m, 6.85, .34)
x *= I((0, 0), (.01, 1), (9.5, 1), (10, 0)); tre = np.roll(x, int(.017 * SR)); tre[:int(.017 * SR)] = 0; rong = loc(tre, 300, 9000) * .3; y = np.stack([x + rong, x - rong], 1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15.4:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'pcm_s16le', 'ban-nhap/tieng-leo.wav'], input=y.astype(np.float32).tobytes(), check=True)
