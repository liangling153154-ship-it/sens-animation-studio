# python scripts/tron-tieng.py → ban-nhap/tieng.wav. Giọng: giong/*.wav (Gemini TTS). Nhạc lo-fi và tiếng động tự tổng hợp ở đây, trừ tiếng "tinh" trong am-thanh/.
import re, subprocess, os, json, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./src/loi.mjs').then((m) => console.log(JSON.stringify(m)))"], capture_output=True, check=True, encoding='utf8').stdout)
SR, DAI, LOI, CAT, MOC = 48000, D['DAI'], D['LOI'], D['CAT'], D['MOC']; N = int(DAI * SR); rng = np.random.default_rng(5)
def doc(f, a=0, d=None):
    c = ['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
nhac, dong, nen, giong = (np.zeros((N, 2)) for _ in range(4))
def dat(lop, x, t, v=1.0, pan=0.0, vao=0.002, ra=0.02):
    x = x.copy() if x.ndim == 2 else np.stack([x, x], 1); a, b = min(int(vao * SR), len(x) // 2), min(int(ra * SR), len(x) // 2)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    x[:, 0] *= v * min(1, 1 - pan); x[:, 1] *= v * min(1, 1 + pan); i = int(round(t * SR)); j = min(N, i + len(x))
    if i < N: lop[i:j] += x[:j - i]
def loc(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    if lo: X = X / np.sqrt(1 + (lo / f) ** 4)
    if hi: X = X / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))
tg = lambda d: np.arange(int(d * SR)) / SR
on = lambda d, lo, hi: loc(rng.standard_normal(int(d * SR)), lo, hi)
cua = lambda p: 2 * ((p / (2 * np.pi)) % 1) - 1
def quet(d, f0, f1): t = tg(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR), t / d
def go(ds, d=0.22): t = tg(d); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-k * t) for f, a, k in ds)
def may(d, f, v): # tiếng máy: f, v là các mốc (giây, tần số), (giây, độ to)
    t = tg(d); p = 2 * np.pi * np.cumsum(np.interp(t, *zip(*f))) / SR; return loc(cua(p) + 0.6 * cua(p / 2 + 1) + 0.25 * rng.standard_normal(len(t)), 55, 1300) * np.interp(t, *zip(*v)) * 0.5
def phanh(d=0.34): t = tg(d); u = t / d; p = 2 * np.pi * np.cumsum(2250 - 620 * u + 45 * loc(rng.standard_normal(len(t)), None, 60) * 8) / SR; return ((np.sin(p) + 0.5 * np.sin(1.49 * p)) * 0.34 + on(d, 1500, 6000) * 0.3) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.09)
def tach(): y = np.zeros(int(0.16 * SR)); a = on(0.022, 1800, 9000) * np.exp(-np.linspace(0, 5, int(0.022 * SR))); y[:len(a)] += a * 1.6; i = int(0.075 * SR); y[i:i + len(a)] += a * 1.1; return y
def vut(d=0.3): u = tg(d) / d; return (on(d, 300, 1500) * (1 - u) + on(d, 1200, 6000) * u) * np.sin(np.pi * u) ** 2 * 0.9
def bup(): return go([(310, 0.5, 40), (620, 0.25, 60)], 0.16) + np.pad(on(0.02, 800, 6000) * 0.5, (0, int(0.16 * SR) - int(0.02 * SR)))
def but(): d = 0.18; u = tg(d) / d; return on(d, 1800, 7000) * np.sin(np.pi * u) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 38 * u * d)) * 0.7
def pop(f): x, u = quet(0.09, f * 0.55, f * 1.3); return x * np.sin(np.pi * u ** 0.55) * 0.9
def huych(): t = tg(0.5); return quet(0.5, 120, 38)[0] * np.exp(-9 * t) + on(0.5, 200, 2200) * np.exp(-16 * t) * 0.7
def tatbang(): d = 0.34; t = tg(d); return loc(cua(2 * np.pi * np.cumsum(720 * (45 / 720) ** (t / d)) / SR), 60, 2600) * 0.34 * (1 - t / d) ** 0.4
def tho(d): t = tg(d); return on(d, 500, 2600) * np.maximum(0, np.sin(2 * np.pi * 3.3 * t)) ** 1.4 * 0.7 # trâu thở dốc
def thac(d): a, b = on(d, 180, 3800), on(d, 180, 3800); return np.stack([a, b], 1) * 0.5
def chan(d, nh): # chân trâu chạy lộp cộp
    y = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.12: x = go([(190, 0.8, 45), (420, 0.35, 70)], 0.1) * rng.uniform(0.7, 1); i = int(k * SR); y[i:i + len(x)] += x; k += nh * rng.uniform(0.85, 1.15)
    return y
def vuon(d):
    g = on(d, 250, 2400) * 0.4; x = np.stack([g, np.roll(g, 900)], 1); k = 0.3
    while k < d - 0.7:
        f, pan = rng.uniform(2500, 3900), rng.uniform(-0.7, 0.7)
        for i in range(rng.integers(2, 5)): y, u = quet(rng.uniform(0.05, 0.11), f, f * rng.uniform(1.05, 1.35)); y = y * np.sin(np.pi * u) ** 1.2 * 0.5; a = int((k + i * 0.13) * SR); m = min(len(y), len(x) - a); x[a:a + m, 0] += y[:m] * (1 - pan) * 0.5; x[a:a + m, 1] += y[:m] * (1 + pan) * 0.5
        k += rng.uniform(0.9, 2.0)
    return x
def de(d):
    t = tg(d); y = 0
    for f, nh, pha in [(4300, 2.1, 0), (4750, 1.7, 0.4)]: c = (t * nh + pha) % 1; y = y + loc(np.sin(2 * np.pi * f * t) * np.sin(np.pi * np.clip(c / 0.34, 0, 1)) ** 0.7 * (c < 0.34) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t))), 2500, 7000)
    return y
sfx = lambda ten, t, v=0.5, d=None, pan=0.0: dat(dong, doc(f'am-thanh/sfx-{ten}.mp3', 0, d), t, v, pan)
nh = lambda t, a, d, v, f='nhac-fretless', vao=0.004, ra=0.03: dat(nhac, doc(f'am-thanh/{f}.mp3', a, d), t, v, vao=vao, ra=ra)
# ---- nhạc lo-fi tự tổng hợp: đàn phím mềm, trầm, trống nhẹ, tiếng đĩa than
NH = 60 / 70; O = NH * 4; m2f = lambda n: 440 * 2 ** ((n - 69) / 12)
def phim(n, d, v): t = tg(d); f = m2f(n); return v * (np.sin(2 * np.pi * f * t + 1.1 * np.exp(-6 * t) * np.sin(2 * np.pi * f * 2 * t)) + 0.25 * np.sin(2 * np.pi * f * 2.003 * t) * np.exp(-3 * t)) * np.exp(-1.15 * t) * (1 + 0.12 * np.sin(2 * np.pi * 4.6 * t)) * np.minimum(1, t / 0.008)
def tram(n, d, v): t = tg(d); return v * np.tanh(1.4 * np.sin(2 * np.pi * m2f(n) * t)) * np.exp(-1.6 * t) * np.minimum(1, t / 0.01)
def kich(): t = tg(0.32); return quet(0.32, 105, 42)[0] * np.exp(-11 * t)
def sna(): t = tg(0.2); return on(0.2, 900, 5200) * np.exp(-20 * t) * 0.8 + np.sin(2 * np.pi * 190 * t) * np.exp(-28 * t) * 0.5
def hat_(): return on(0.05, 6000, 11000) * np.exp(-70 * tg(0.05))
HOP = [([53, 57, 60, 65], 38), ([53, 55, 59, 64], 43), ([52, 55, 59, 60], 36), ([52, 55, 57, 60], 33)]; GIAI = [69, 72, 77, 76, 74, 71, 67, 71, 76, 74, 71, 67, 72, 69, 64, 67]
o = 0
while o * O < DAI:
    a = o * O; h, tr = HOP[o % 4]
    for q, n in enumerate(h): dat(nhac, phim(n, 3.0, 0.16), a + 0.018 * q, 1, 0.25 * (q - 1.5) / 1.5); dat(nhac, phim(n, 1.4, 0.09), a + NH * 2.5 + 0.014 * q, 1, -0.2 * (q - 1.5) / 1.5)
    dat(nhac, tram(tr, 1.3, 0.34), a); dat(nhac, tram(tr, 0.8, 0.24), a + NH * 2.5)
    if o:
        for b_ in (0, 2.5): dat(nhac, kich(), a + NH * b_, 0.5)
        for b_ in (1, 3): dat(nhac, sna(), a + NH * b_, 0.2)
        for q in range(8): dat(nhac, hat_(), a + NH * (q * 0.5 + (0.09 if q % 2 else 0)), 0.1 if q % 2 else 0.15, 0.2)
        for q in range(4):
            if (o * 4 + q) % 5 != 3: dat(nhac, phim(GIAI[(o % 4) * 4 + q], 1.3, 0.1), a + NH * (q + (0.5 if q % 2 else 0)), 1, 0.3)
    o += 1
for t0 in rng.uniform(0, DAI, 150): dat(nhac, on(0.004, 1500, 8000), t0, rng.uniform(0.01, 0.045), rng.uniform(-.6, .6))
nhac[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None]
# ---- nền: dế ngoài ban công, quạt máy chiếu
dat(nen, de(DAI), 0, 0.022, vao=0.1, ra=0.4); dat(nen, on(DAI, 150, 700), 0, 0.012, vao=0.1, ra=0.4)
# ---- tiếng động
nem = lambda: quet(0.42, 95, 40)[0] * np.exp(-9 * tg(0.42)) + on(0.42, 180, 1400) * np.exp(-12 * tg(0.42)) * 0.5
nhai = lambda: on(0.07, 1100, 6000) * np.exp(-45 * tg(0.07)); lachtach = lambda: on(0.03, 2200, 7000) * np.exp(-110 * tg(0.03))
dat(dong, nem(), MOC['roi'] - 0.02, 0.3); dat(dong, vut(0.25), 0.0, 0.3)
dat(dong, nem(), MOC['trau'] - 0.02, 0.3, 0.3); dat(dong, vut(0.3), MOC['trau'] - 0.34, 0.25, 0.3)
def chuong(): t = tg(0.7); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-k * t) for f, a, k in [(1870, .5, 7), (2960, .3, 9), (4410, .16, 13)]) # chuông đồng ở cổ nghé
def nghekeu(d=0.74): # nghé kêu "ụm bò"
    t = tg(d); u = t / d; f0 = np.interp(u, [0, .2, .45, .8, 1], [215, 235, 330, 300, 235]) * (1 + 0.012 * np.sin(2 * np.pi * 6.5 * t)); g = cua(2 * np.pi * np.cumsum(f0) / SR); mo = np.clip((u - .22) / .12, 0, 1)
    return (loc(g, 120, 520) * (1 - mo) * 0.9 + (loc(g, 350, 900) + 0.45 * loc(g, 1000, 1900)) * mo) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.16)
for m in MOC['um']: dat(dong, nghekeu(), m, 0.85, 0.2); dat(dong, chuong(), m + 0.05, 0.12, 0.3)
dat(dong, chuong(), MOC['trau'], 0.2, 0.3); dat(dong, chuong(), MOC['trau'] + 0.21, 0.1, 0.3)
for m in MOC['anTrau']:
    for q in range(5): dat(dong, nhai(), m + 0.05 + 0.17 * q + rng.uniform(0, .03), 0.36 * rng.uniform(.6, 1), 0.35)
dat(dong, tach(), MOC['tat'] - 0.03, 0.5); dat(dong, tach(), MOC['bat'] - 0.05, 0.4); dat(dong, pop(760), MOC['bam'], 0.45); sfx('v3-tinh', MOC['bam'] + 0.03, 0.25)
def quat(d): t = tg(d); return (on(d, 220, 1100) * 0.6 + 0.12 * np.sin(2 * np.pi * 118 * t)) * np.minimum(1, t / 0.8)
dat(nen, quat(DAI - MOC['bat']), MOC['bat'], 0.02, ra=0.6) # quạt máy chiếu
def song(d): # nước hồ vỗ mạn thuyền, vọng từ loa máy chiếu
    t = tg(d); return on(d, 250, 1500) * (0.3 + 0.7 * np.sin(np.pi * ((t / 2.3) % 1)) ** 3) * np.minimum(1, t / 0.6)
dat(dong, song(DAI - MOC['bam']), MOC['bam'], 0.06, 0.15, ra=1.2)
for m in MOC['an']:
    for q in range(3): dat(dong, lachtach(), m - 0.42 + 0.05 * q, 0.3)
    for q in range(4): dat(dong, nhai(), m + 0.14 + 0.19 * q + rng.uniform(0, .03), 0.4 * rng.uniform(.6, 1))
for t0 in (MOC['tin'], MOC['tin'] + 0.15): dat(dong, np.sin(2 * np.pi * 880 * tg(0.12)) * 0.5 + np.sin(2 * np.pi * 1108 * tg(0.12)) * 0.4, t0, 0.25, vao=0.01, ra=0.04)
def ngayt(): d = 1.1; t = tg(d); return on(d, 130, 750) * (0.55 + 0.45 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * t / d) ** 1.5 + np.pad(on(0.5, 700, 2600) * np.sin(np.pi * tg(0.5) / 0.5) ** 2 * 0.25, (int(0.6 * SR), 0))[:len(t)]
for t in (CAT['ngu'] + 0.15,): dat(dong, ngayt(), t, 0.5, -0.1)
dat(dong, pop(420), MOC['ket'], 0.5); dat(dong, pop(520), MOC['nhan'], 0.5); dat(dong, pop(640), MOC['nhan'] + 0.5, 0.5)
# ---- giọng và trộn
for k, t, _ in LOI: dat(giong, doc(f'giong/{k}.wav'), t, dict(n0=1.35, n2=1.3, n3=1.45).get(k, 1.0), vao=0.002, ra=0.02)
e = np.abs(giong).max(1); w = int(0.02 * SR); e = np.convolve(e, np.ones(w) / w, 'same')[::480]; g = np.zeros(len(e)); c = 0.0
for i, v in enumerate(np.clip(e / 0.05, 0, 1)): c += (v - c) * (0.35 if v > c else 0.035); g[i] = c
g = np.interp(np.arange(N), np.arange(len(g)) * 480, g)[:, None]; lop = dict(giong=giong, dong=dong * 0.58 * (1 - 0.6 * g), nhac=nhac * (1 - 0.7 * g) * 0.8, nen=nen * (1 - 0.4 * g)); mix = sum(lop.values())
os.makedirs('ban-nhap', exist_ok=True); RA = 'ban-nhap/tieng.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', 'ban-nhap/tho.wav'], input=mix.astype(np.float32).tobytes(), check=True)
do = lambda f: subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr.split('Summary:')[-1]
so = lambda s, k: float(re.search(k + r':\s+(-?[\d.]+)', s)[1]); db = -14 - so(do('ban-nhap/tho.wav'), 'I')
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'ban-nhap/tho.wav', '-af', f'volume={db}dB,aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=0,aresample={SR}', '-c:a', 'pcm_s16le', RA], check=True); s = do(RA); db += -14 - so(s, 'I')
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('LUFS', so(s, 'I'), 'dinh', so(s, 'Peak'), 'dai', DAI)
for k, t, _ in LOI: a, b = int(t * SR), int(t * SR) + len(doc(f'giong/{k}.wav')); print(k, round(rms(giong[a:b]) - rms((mix - giong)[a:b]), 1), end='  ')
