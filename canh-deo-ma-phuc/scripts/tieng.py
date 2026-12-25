# python scripts/tieng.py → ban-nhap/tieng.wav. Tất cả tự tổng hợp: máy xe, gió, tiếng vút, chim, tưng.
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; N = 5 * SR; t = np.arange(N) / SR; rng = np.random.default_rng(5); I = lambda *m: np.interp(t, [a for a, _ in m], [b for _, b in m])
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
cua = lambda p: 2 * ((p / (2 * np.pi)) % 1) - 1
d = np.hypot(1.85, 11 * (t - 0.92)); v = 11 * 11 * (t - 0.92) / d # góc 1: xe lại gần rồi đi xa, cao độ đổi theo
f0 = np.where(t < 2.05, 92 / (1 + v / 340 * 3), np.where(t < 3.5, 84 + 5 * np.sin((t - 2.05) * 9.5), 88)) * (1 + 0.012 * np.sin(t * 23)); p = 2 * np.pi * np.cumsum(f0) / SR
may = loc(cua(p) + 0.6 * cua(p / 2 + 1) + 0.35 * np.sin(p * 3) + 0.22 * rng.standard_normal(N), 60, 1500) * np.where(t < 2.05, np.minimum(1, 2.6 / d), np.where(t < 3.5, 0.5, np.interp(t, [3.5, 5], [0.45, 0.14])))
gio = loc(rng.standard_normal(N), 250, 2200) * I((0, .05), (.6, .08), (.92, .75), (1.3, .12), (2.0, .06), (2.1, .2), (3.45, .2), (3.55, .14), (4.4, .26), (5, .12)) * (1 + 0.3 * loc(rng.standard_normal(N), 0.5, 4) / 0.02 * 0.02)
pan = np.where(t < 2.05, -np.clip((0.92 - t) * 0 + 0.0, -1, 1), 0)
chim = np.zeros(N)
for a, g in [(0.15, 3100), (0.3, 3500), (1.62, 3300), (1.76, 3000), (3.9, 3200), (4.05, 3650), (4.2, 3100)]:
    n = int(0.09 * SR); i = int(a * SR); q = np.arange(n) / SR; chim[i:i + n] += np.sin(2 * np.pi * (g * q + 4200 * q * q)) * np.hanning(n) * 0.1
tung = np.zeros(N); i = int(2.38 * SR); n = int(0.55 * SR); q = np.arange(n) / SR; tung[i:i + n] = np.sin(2 * np.pi * np.cumsum(190 + 170 * q / 0.55 + 22 * np.sin(q * 85)) / SR) * np.exp(-q * 5.5) * 0.55 # "tưng" lúc Nam há mồm
x = np.stack([0.5 * may + gio + chim * 1.2 + tung, 0.5 * may + np.roll(gio, 400) + chim * 0.7 + tung], 1); x[:480] *= np.linspace(0, 1, 480)[:, None]; x[-9600:] *= np.linspace(1, 0, 9600)[:, None] ** 1.5; x *= 0.7 / np.abs(x).max()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-2:LRA=9,aresample=192000,volume=2.2dB,alimiter=limit=0.8:level=disabled,aresample=48000', 'ban-nhap/tieng.wav'], input=x.astype(np.float32).tobytes(), check=True)
