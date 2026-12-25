# python scripts/tieng-quay.py → ban-nhap/tieng-quay.wav: 8 giây tiếng nền, không lời. Xe, phanh, bước chân trên tre, nước vỗ, dế, hoà âm: tự tổng hợp ở đây. nhac-sao, veo, tung, tinh, eye-sparkle: tự tổng hợp từ các tập trước (xem LICENSE tập 4).
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 8; N = D * SR; t = np.arange(N) / SR; rng = np.random.default_rng(23); T4 = '../tap-4-dap-nhim/am-thanh/'
doc = lambda f, a=0, d=None: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
I = lambda *m: np.interp(t, [a for a, _ in m], [b for _, b in m]); x = np.zeros(N); C1, C2, C3 = 1.45, 2.6, 5.3
def dat(y, a, v):
    i = int(a * SR); n = min(len(y), N - i); x[i:i + n] += y[:n] / (np.abs(y).max() + 1e-9) * v
def tg(d): return np.arange(int(d * SR)) / SR
cua = lambda p: 2 * ((p / (2 * np.pi)) % 1) - 1
nuoc = loc(rng.standard_normal(N), 250, 1500) * (.6 + .4 * np.sin(2 * np.pi * .7 * t)) ; x += nuoc / np.abs(nuoc).max() * .07 * I((0, .4), (C2, .6), (C3, 1), (8, 1)) # nước vỗ nhẹ
q = tg(1.35); f = np.interp(q, [0, .12, .92, 1.35], [150, 142, 62, 52]); p = 2 * np.pi * np.cumsum(f) / SR; dat(loc(cua(p) + .6 * cua(p / 2 + 1) + .25 * rng.standard_normal(len(q)), 55, 1300) * np.interp(q, [0, .1, .9, 1.25, 1.35], [.9, 1, .5, .3, 0]), 0, .34) # máy xe
q = tg(.5); u = q / .5; p = 2 * np.pi * np.cumsum(2250 - 620 * u + 45 * loc(rng.standard_normal(len(q)), 1, 60) * 8) / SR; dat((np.sin(p) + .5 * np.sin(1.49 * p)) * (.72 + .28 * np.sin(2 * np.pi * 88 * q)) * np.minimum(1, q / .03) * np.minimum(1, (.5 - q) / .12), .42, .13) # phanh kít
dat(doc(T4 + 'sfx-eye-sparkle.mp3'), C1 + .2, .3); dat(doc(T4 + 'sfx-v3-tinh.mp3'), C1 + .24, .16) # mắt sáng sao
def toc(f): q = tg(.12); return np.sin(2 * np.pi * f * q) * np.exp(-q * 48) + .5 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 80) + .25 * loc(rng.standard_normal(len(q)), 300, 2500) * np.exp(-q * 70) # bước chân trên ống tre
for k, a in enumerate(np.arange(C2 + .1, C2 + 1.0, .196)): dat(toc(330 if k % 2 else 390), a, .3)
q = tg(.3); dat(loc(rng.standard_normal(len(q)), 500, 3000) * np.exp(-q * 9) * (.6 + .4 * np.sign(np.sin(q * 200))), C2 + 1.02, .2) # trượt chân
for a in [C2 + 1.2, C2 + 1.45, C2 + 1.7]: dat(doc(T4 + 'sfx-v3-veo.mp3'), a, .17) # khua tay
dat(doc(T4 + 'sfx-v3-tung.mp3'), C2 + 2.05, .28); dat(toc(300), C2 + 2.26, .22); dat(toc(350), C2 + 2.36, .2)
de = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 31 * t) > 0) * ((t * 1.9) % 1 < .42); x += loc(de, 3000, 6000) * .016 * I((0, .2), (C2, .5), (C3, 1), (8, 1)) # dế chiều
hop = sum(np.sin(2 * np.pi * f * t + p) * g + .35 * np.sin(4 * np.pi * f * t + p) * g for f, g, p in [(130.81, 1, 0), (196, .8, 1), (261.63, .7, 2), (329.63, .55, 3), (392, .4, 4), (523.25, .22, 5)]); x += hop / np.abs(hop).max() * .16 * I((0, 0), (C1 + .15, 0), (C1 + .6, .55), (C2 + .2, .4), (C3 - .5, .35), (C3 + .4, 1), (7.3, .9), (8, .3))
sao = doc(T4 + 'nhac-sao.mp3', float(os.environ.get('SAO', 0)), 2.95); m = np.ones(len(sao)); m[:7200] = np.linspace(0, 1, 7200); dat(sao * m, C3 - .15, .34)
x *= I((0, 0), (.01, 1), (7.6, 1), (8, 0)); tre = np.roll(x, int(.017 * SR)); tre[:int(.017 * SR)] = 0; rong = loc(tre, 300, 9000) * .3; y = np.stack([x + rong, x - rong], 1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15.4:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'pcm_s16le', 'ban-nhap/tieng-quay.wav'], input=y.astype(np.float32).tobytes(), check=True)
