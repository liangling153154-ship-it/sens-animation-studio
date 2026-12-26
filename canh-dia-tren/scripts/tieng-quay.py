# python scripts/tieng-quay.py → ban-nhap/tieng-quay.wav: 8 giây, không lời, tự tổng hợp toàn bộ. Bà gõ cách đều, Nam nện mạnh dần dồn, dùi rơi, thở dốc, tay xoa. Mốc khung khớp NHIP_BA, NHIP_NAM, ROI trong src/quay-thu.mjs
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 8.0; N = int(D * SR); t = np.arange(N) / SR; rng = np.random.default_rng(12); x = np.zeros(N); F = 1 / 15
BA = [5 + 10 * i for i in range(12)]; NAM = [3, 10, 17, 23, 29, 34, 40, 44, 48, 52, 56, 60, 63]; ROI = 81
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
def tg(d): return np.arange(int(d * SR)) / SR
def dat(y, a, v):
    i = int(a * SR); n = min(len(y), N - i)
    if n > 0: x[i:i + n] += y[:n] / (np.abs(y).max() + 1e-9) * v
def go(f0, d, tram, xo): # tiếng gỗ đập lên vỏ cây trên ván: mấy hoạ âm gỗ tắt nhanh, thêm tiếng trầm và tiếng xơ sột soạt
    q = tg(.34); y = sum(g * np.sin(2 * np.pi * f0 * k * q + p) * np.exp(-q * d * (1 + .5 * i)) for i, (k, g, p) in enumerate([(1, 1, 0), (2.42, .6, 1), (4.1, .32, 2), (6.3, .16, .5)]))
    y += tram * np.sin(2 * np.pi * (72 * q + 60 * (1 - np.exp(-q * 30)) / 30)) * np.exp(-q * 17); z = loc(rng.standard_normal(len(q)), 1500, 7000); return y + xo * z / np.abs(z).max() * np.exp(-q * 34)
for b in BA: dat(go(430, 48, .25, .35), b * F, .30) # bà: cốc nhỏ, y hệt nhau từ đầu tới cuối
for i, b in enumerate(NAM): dat(go(235 + 9 * (i % 3), 27, 1.5, .9), b * F, .95 if i < 6 else .78) # Nam: nện nặng
def vut(d): n = int(d * SR); q = np.linspace(0, 1, n); return loc(rng.standard_normal(n), 380, 1700) * np.sin(np.pi * q ** 2.2) ** 2
for i, b in enumerate(NAM): dat(vut(.17 if i < 6 else .11), b * F - (.17 if i < 6 else .11), .15) # dùi vút xuống
q = tg(.62); dat(sum(np.sin(2 * np.pi * f * q) for f in (310, 467)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 15 * q))) * np.linspace(.3, 1, len(q)), 67 * F, .035) # dùi run lạch cạch
for a, v in [(ROI, .8), (ROI + 4, .34), (ROI + 5.6, .16)]: dat(go(330, 24, .8, .5), a * F, v) # dùi rơi, nảy
q = tg(.42); dat(np.sin(2 * np.pi * (620 * q - 560 * q * q)) * np.sin(np.pi * q / .42) ** .7, 76 * F - .02, .10) # tuột tay
def tho(d): n = int(d * SR); q = np.linspace(0, 1, n); return loc(rng.standard_normal(n), 450, 2300) * np.sin(np.pi * q ** .6) ** 2
for a in np.arange(5.55, 7.7, .5236): dat(tho(.27), a, .19); dat(tho(.2), a + .27, .10) # thở dốc, khớp nhịp sin(t*12)
for a in np.arange(6.75, 7.9, .209): dat(loc(rng.standard_normal(int(.13 * SR)), 1200, 5200) * np.hanning(int(.13 * SR)), a, .06) # xoa tay
def chim(f, k, l=.1): q = tg(l); return np.sin(2 * np.pi * (f * q + k * q * q / 2)) * np.hanning(len(q))
for a, f, k in [(.9, 3300, 4000), (1.02, 3700, -3000), (5.75, 2900, 5000), (6.3, 3400, 4200), (6.42, 3100, -3500), (7.45, 3500, 4000)]: dat(chim(f, k), a, .035)
nen = loc(rng.standard_normal(N), 300, 1500); x += nen / np.abs(nen).max() * .018; x *= np.interp(t, [0, .01, 7.8, 8], [0, 1, 1, 0])
tre = np.roll(x, int(.013 * SR)); tre[:int(.013 * SR)] = 0; rong = loc(tre, 400, 9000) * .22; y = np.tanh(np.stack([x + rong, x - rong], 1) * 1.15)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11,volume=3.4dB,alimiter=limit=0.8:level=false,aresample=48000', '-c:a', 'pcm_s16le', 'ban-nhap/tieng-quay.wav'], input=y.astype(np.float32).tobytes(), check=True)
