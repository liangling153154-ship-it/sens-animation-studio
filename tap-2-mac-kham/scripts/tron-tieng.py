# python scripts/tron-tieng.py → ban-nhap/tieng.wav + ban-nhap/phu-de.srt
# Giọng: giong/*.wav (Gemini TTS). Tiếng động: am-thanh/. Tiếng đổ nước, tõm, dế, bước vịt: tự tổng hợp ở đây.
import re, subprocess, os, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SR = 48000; src = open('src/loi.mjs', encoding='utf8').read(); DAI = float(re.search(r'DAI = ([\d.]+)', src)[1])
DOI = float(re.search(r'DOI = ([\d.]+)', src)[1]); _doc = lambda k: [(a, float(b), c) for a, b, c in re.findall(r"\['(\w+)', ([\d.]+), '([^']+)'\]", src.split(f'const {k} = ')[1].split('];')[0])]
LOI = _doc('DAU') + [(a, round(t + DOI, 3), c) for a, t, c in _doc('THAN')]; LECH = 0.0 # LECH: độ lệch cộng vào mọi mốc tiếng động, nhạc, nền
RA = 'ban-nhap/tieng.wav'; N = int(DAI * SR); rng = np.random.default_rng(7)
def doc(f, a=0, d=None): 
    c = ['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
nhac, dong, nen, giong = (np.zeros((N, 2)) for _ in range(4))
def dat(lop, x, t, v=1.0, pan=0.0, vao=0.003, ra=0.02):
    x = x.copy() if x.ndim == 2 else np.stack([x, x], 1); a, b = int(vao * SR), int(ra * SR); a, b = min(a, len(x) // 2), min(b, len(x) // 2)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    x[:, 0] *= v * min(1, 1 - pan); x[:, 1] *= v * min(1, 1 + pan); i = int((t + LECH) * SR); j = min(N, i + len(x))
    if i < N: lop[i:j] += x[:j - i]
def loc(x, lo=None, hi=None): # lọc dải bậc 2 qua FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    if lo: X = X / np.sqrt(1 + (lo / f) ** 4)
    if hi: X = X / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))
def do_nuoc(d, trung=1.0): # dòng chảy: ồn lọc dải + bọt "ọc ọc" (sin quét lên)
    n = int(d * SR); t = np.arange(n) / SR; x = loc(rng.standard_normal(n), 500, 3800) * 0.16 * (0.75 + 0.25 * np.sin(2 * np.pi * 7.3 * t + np.sin(9 * t)))
    k = 0.0
    while k < d - 0.12:
        L = rng.uniform(0.03, 0.09); m = int(L * SR); u = np.arange(m) / SR; f0 = rng.uniform(330, 820) * trung; x[int(k * SR):int(k * SR) + m] += np.sin(2 * np.pi * (f0 * u + f0 * 3.5 * u * u)) * np.sin(np.pi * u / L) ** 1.5 * rng.uniform(0.12, 0.4); k += rng.uniform(0.025, 0.08)
    return x
def tom(d=0.75, to=1.0): # tõm: trầm + toé nước
    n = int(d * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * (150 * t - 70 * t * t)) * np.exp(-14 * t) * 0.8 + loc(rng.standard_normal(n), 700, 6500) * np.exp(-6.5 * t) * (1 - np.exp(-90 * t)) * 0.75
    for _ in range(14): 
        k = rng.uniform(0.12, d - 0.1); L = 0.05; m = int(L * SR); u = np.arange(m) / SR; f = rng.uniform(700, 1700); x[int(k * SR):int(k * SR) + m] += np.sin(2 * np.pi * (f * u + f * 4 * u * u)) * np.sin(np.pi * u / L) * 0.14
    return x * to
def de(d): # dế đêm
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros((n, 2))
    for f, nh, pha, pan in [(4300, 2.1, 0, -0.5), (4750, 1.7, 0.4, 0.6), (3900, 1.25, 0.7, 0.1)]:
        c = (t * nh + pha) % 1; e = np.where(c < 0.34, np.sin(np.pi * c / 0.34) ** 0.7, 0) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t))); y = loc(np.sin(2 * np.pi * f * t) * e, 2500, 7000); x[:, 0] += y * (1 - pan) * 0.5; x[:, 1] += y * (1 + pan) * 0.5
    return x
def quet(d, f0, f1, dang=np.sin): # nốt trượt cao độ
    t = np.arange(int(d * SR)) / SR; return dang(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR), t / d
def on(d, lo, hi): return loc(rng.standard_normal(int(d * SR)), lo, hi)
def _phi(): # trâu phì mũi: hơi thở trầm, môi rung
    n = int(0.62 * SR); t = np.arange(n) / SR; x = on(0.62, 130, 1500)[:n] * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (31 * t - 14 * t * t)))); y, _ = quet(0.62, 105, 62); return (x * 1.5 + 0.35 * y[:n]) * np.minimum(1, t / 0.03) * np.exp(-4.2 * t)
def _uych(): x, u = quet(0.4, 170, 42); return x * np.exp(-6 * u) + on(0.4, 200, 2400) * np.exp(-26 * u) * 0.5
def _chay():
    x = np.zeros(int(0.6 * SR))
    for k in range(7): m = int(0.06 * SR); y, u = quet(0.06, 210, 80); i = int(k * 0.075 * SR); x[i:i + m] += (y * 0.7 + on(0.06, 300, 3000) * 0.4) * np.exp(-6 * u)
    return x
def _ting(): t = np.arange(int(0.4 * SR)) / SR; return sum(v * np.sin(2 * np.pi * f * t) * np.exp(-k * t) for f, v, k in ((2093, 0.4, 13), (4186, 0.2, 19), (5588, 0.1, 26)))
def _vut(): n = int(0.36 * SR); u = np.arange(n) / n; e = np.sin(np.pi * u) ** 2; return (on(0.36, 300, 1500)[:n] * (1 - u) + on(0.36, 1200, 6000)[:n] * u) * e * 0.9
def _tatbang(): x, u = quet(0.34, 720, 45, lambda p: 2 * ((p / (2 * np.pi)) % 1) - 1); return loc(x, 60, 2600) * 0.34 * (1 - u) ** 0.4
def _sai(): return np.concatenate([loc(np.sign(quet(0.17, f, f * 0.97)[0]), 90, 1500) * 0.28 * np.linspace(1, 0.5, int(0.17 * SR)) for f in (196, 139)])
TU_LAM = {'buffalo-snort': _phi, 'pothole-thud': _uych, 'paws-run': _chay, 'ting': _ting, 'card-whoosh': _vut, 'tape-stop': _tatbang, 'buzz-wrong': _sai}
def sfx(ten, t, v=0.5, d=None, a=0, pan=0.0):
    x = TU_LAM[ten]() if ten in TU_LAM else doc(f'am-thanh/sfx-{ten}.mp3', a, d); dat(dong, x[:int(d * SR)] if d else x, t, v, pan)
def nh(t, a, d, v=0.62, f='nhac-fretless', vao=0.01, ra=0.03): dat(nhac, doc(f'am-thanh/{f}.mp3', a, d), t, v, vao=vao, ra=ra)

def uc(t, v=0.6, cao=1.0): # ực: họng nuốt nước, tự tổng hợp
    x, u = quet(0.13, 300 * cao, 115 * cao); y, w = quet(0.07, 420 * cao, 780 * cao); z = np.zeros(int(0.24 * SR)); z[:len(x)] += x * np.sin(np.pi * u) ** 0.7; i = int(0.1 * SR); z[i:i + len(y)] += y * np.sin(np.pi * w) * 0.45; dat(dong, loc(z, 90, 2600), t, v)
# ==== ĐOẠN ĐẦU V5 (giây của phim) ====
nh(0.5, 111.99, 2.62, 0.5); nh(3.3, 117.38, 2.62, 0.55); nh(5.98, 0.0, 6.0, 0.24, 'nhac-sao', 0.2, 0.5); nh(12.0, 110.18, 4.05, 0.2, vao=0.2, ra=0.05)
for a, b in [(0.0, 3.3), (5.95, 16.1)]: dat(nen, de(b - a), a, 0.05, vao=0.02, ra=0.08)
dat(nen, loc(rng.standard_normal(int(0.86 * SR)), 180, 5200), 3.28, 0.085, vao=0.03, ra=0.05); dat(nen, doc('am-thanh/sfx-stream-bed.mp3', 1, 0.86), 4.1, 0.34, vao=0.03, ra=0.05)
for t in (0.0, 0.2, 0.36): uc(t, 0.95, 1 + t * 0.2)
sfx('v3-chep', 0.44, 0.35, 0.16); sfx('v3-tung', 1.56, 0.25); sfx('v3-tung', 3.06, 0.45)
for i, t in enumerate((3.3, 4.12, 4.94)):
    sfx('card-whoosh', t - 0.06, 0.34); uc(t + 0.06, 0.8, 1 + 0.1 * i); sfx('v3-stamp-cop', t + 0.42, 0.5); sfx('pothole-thud', t + 0.42, 0.2, 0.25)
sfx('buffalo-snort', 5.5, 0.4, 0.42); sfx('tape-stop', 5.86, 0.8)
sfx('v3-munch', 8.4, 0.2); sfx('tape-stop', 10.34, 0.8); sfx('v3-stamp-cop', 10.55, 0.6); sfx('v3-stamp-cop', 11.3, 0.8); sfx('v3-tinh', 12.6, 0.35); sfx('eye-sparkle', 12.7, 0.3); sfx('v3-tung', 14.15, 0.25); sfx('v3-veo', 15.98, 0.35)
# ==== PHẦN CHUYỆN V4 (giây gốc, cộng DOI) ====
LECH = DOI
nh(7.62, 76.34, 2.06, 0.55); nh(16.6, 117.38, 3.3); nh(21.3, 72.31, 3.15, 0.5); nh(32.5, 110.18, 2.35, 0.34, vao=0.3); nh(34.85, 112.58, 4.15, 0.6); nh(46.55, 38.13, 0.8, 0.55)
for a, b in [(19.92, 21.3), (39.0, 50.1)]: dat(nen, de(b - a), a, 0.055, vao=0.1, ra=0.02)
dat(nen, doc('am-thanh/sfx-stream-bed.mp3', 0, 6.3), 13.62, 0.24, vao=0.05, ra=0.1); dat(nen, doc('am-thanh/sfx-market-murmur.mp3', 0, 6.5), 21.32, 0.2, vao=0.2, ra=0.08); dat(nen, doc('am-thanh/sfx-market-murmur.mp3', 2, 5.4), 29.8, 0.1, vao=0.2, ra=0.1); dat(nen, doc('am-thanh/sfx-market-murmur.mp3', 5, 3.3), 35.7, 0.12, vao=0.1, ra=0.05)
# ---- S3
sfx('v3-tung', 7.86, 0.4); sfx('v3-crunch-loud', 8.58, 1.0); sfx('v3-munch', 8.92, 0.6); sfx('v3-tung', 9.62, 0.55)
for t in (10.05, 11.28, 12.2): sfx('v3-stamp-cop', t, 0.95); sfx('pothole-thud', t, 0.28, 0.25)
sfx('v3-shiver', 12.55, 0.5); sfx('v3-veo', 13.1, 0.8); sfx('paws-run', 13.1, 0.35, 0.5)
# ---- S4
dat(dong, tom(0.85), 13.68, 0.85); sfx('gulp', 13.85, 0.6, 0.65); dat(dong, tom(0.6, 0.7), 14.53, 0.5); sfx('water-drop', 14.98, 0.35); sfx('water-drop', 15.22, 0.25)
sfx('eye-sparkle', 15.72, 0.5); sfx('v3-stamp-cop', 15.85, 0.95); sfx('coin-sparkle', 16.55, 0.55); sfx('v3-tinh', 16.62, 0.4)
# ---- S5
dat(dong, do_nuoc(1.75, 0.8), 18.05, 0.6)
for i in range(9): sfx('ting', 18.2 + i * 0.16, 0.5, 0.15)
sfx('buzz-wrong', 19.6, 0.5); sfx('tape-stop', 19.86, 1.1); sfx('water-drop', 20.72, 0.5)
# ---- S6
sfx('jar-bong', 21.3, 0.4); sfx('gulp-single', 23.38, 0.75); sfx('gulp-single', 23.72, 0.6); sfx('v3-chep', 24.12, 0.7); sfx('tape-stop', 24.42, 1.0); sfx('duck-quack', 26.22, 0.85)
sfx('gulp-single', 27.15, 0.75); sfx('gulp-single', 27.42, 0.6); sfx('v3-dan-nhi-sad', 27.82, 0.42)
# ---- S7
sfx('v3-tung', 31.36, 0.55); sfx('v3-veo', 32.2, 0.4); sfx('pothole-thud', 32.4, 0.6); sfx('v3-stamp-cop', 32.4, 0.6); sfx('coin-sparkle', 35.12, 0.7); sfx('v3-tinh', 35.14, 0.4)
# ---- S8
for i, p in enumerate((-0.3, 0.0, 0.3)):
    s = 35.7 + i * 0.42; sfx('v3-crunch-loud', s + 0.32, 0.6, pan=p); sfx('gulp-single', s + 1.18, 0.38, pan=p); sfx('eye-sparkle', s + 1.76, 0.12, pan=p)
for t in (36.6, 37.2, 37.6, 38.0, 38.3, 38.6): sfx('ting', t, 0.6)
sfx('coin-sparkle', 38.6, 0.4, 0.4)
# ---- S9
sfx('tape-stop', 38.93, 0.9); sfx('buffalo-snort', 41.02, 0.75); sfx('v3-tung', 41.42, 0.3)
# ---- S10
sfx('v3-crunch-loud', 44.4, 0.95); sfx('v3-tung', 44.64, 0.5); sfx('v3-shiver', 45.0, 0.4, 0.4); sfx('gulp', 45.42, 0.65, 0.7); sfx('eye-sparkle', 46.55, 0.5); sfx('v3-stamp-cop', 46.45, 0.6); sfx('tape-stop', 47.3, 1.1)
for i in range(8): uc(48.5 + i * 0.2, 0.7 + 0.03 * i, 1 + 0.015 * i) # tu ừng ực, nối vào tiếng ực đầu phim
sfx('v3-munch', 48.6, 0.12)
LECH = 0.0
# ---- giọng
srt = []; tg = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, s % 60, round(s % 1 * 1000) % 1000)
for i, (k, t, chu) in enumerate(LOI):
    x = doc(f'giong/{k}.wav'); dat(giong, x, t, {'m': 1.0, 'b': 1.05, 'n': 1.0}[k[0]] * (1.25 if k in ('m3', 'n6', 'n7', 'n8') else 1)); het = min(max(t + len(x) / SR + 0.1, t + 0.75), LOI[i + 1][1] - 0.01 if i + 1 < len(LOI) else DAI); srt.append(f'{i + 1}\n{tg(t)} --> {tg(het)}\n{chu}\n')
open('ban-nhap/phu-de.srt', 'w', encoding='utf8').write('\n'.join(srt))
# nhạc và nền tự hạ khi có lời
e = np.abs(giong).max(1); w = int(0.02 * SR); e = np.convolve(e, np.ones(w) / w, 'same')[::480]; g = np.zeros(len(e)); c = 0.0
for i, v in enumerate(np.clip(e / 0.05, 0, 1)): c += (v - c) * (0.35 if v > c else 0.035); g[i] = c
g = np.interp(np.arange(N), np.arange(len(g)) * 480, g)[:, None]
mix = giong * 1.0 + dong * 0.62 * (1 - 0.3 * g) + nhac * (1 - 0.72 * g) * 0.85 + nen * (1 - 0.45 * g)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', 'ban-nhap/tho.wav'], input=mix.astype(np.float32).tobytes(), check=True)
do = lambda f: subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr.split('Summary:')[-1]
so = lambda s, k: float(re.search(k + r':\s+(-?[\d.]+)', s)[1])
db = -14 - so(do('ban-nhap/tho.wav'), 'I')
for _ in range(3): # chỉnh đúng -14 LUFS sau khi chặn đỉnh
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'ban-nhap/tho.wav', '-af', f'volume={db}dB,aresample=192000,alimiter=limit=0.8:attack=3:release=60:level=0,aresample={SR}', '-c:a', 'pcm_s16le', RA], check=True); s = do(RA); db += -14 - so(s, 'I')
print('LUFS', so(s, 'I'), 'dinh', so(s, 'Peak'), 'LRA', so(s, 'LRA'), 'dai', DAI, 'cau', len(LOI))
for k, t, _ in LOI: # lời so với phần còn lại
    a, b = int(t * SR), int(t * SR) + int(len(doc(f'giong/{k}.wav'))); v = giong[a:b]; o = (mix - giong)[a:b]; print(k, round(20 * np.log10(np.sqrt((v ** 2).mean()) / (np.sqrt((o ** 2).mean()) + 1e-9)), 1), end='  ')
