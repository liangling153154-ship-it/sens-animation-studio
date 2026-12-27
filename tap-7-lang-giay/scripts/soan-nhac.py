# python scripts/soan-nhac.py → am-thanh/nhac-moi/*.wav: bốn đoạn nhạc nền tự soạn cho tập làng giấy, tổng hợp hoàn toàn bằng máy nên không vướng bản quyền.
# a: Nam sửa bài cả ngày (rón rén, đồng hồ chạy nhanh dần) · b: qua đèo (tươi, gảy dây, vỗ tay) · c: làm giấy (đàn tính chậm, ấm) · d: sếp gọi (rình rập)
import os, subprocess, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('am-thanh/nhac-moi', exist_ok=True)
SR = 48000; rng = np.random.default_rng(11); tg = lambda d: np.arange(int(d * SR)) / SR; m2f = lambda n: 440 * 2 ** ((n - 69) / 12)
def loc(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    if lo: X = X / np.sqrt(1 + (lo / f) ** 4)
    if hi: X = X / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))
on = lambda d, lo, hi: loc(rng.standard_normal(int(d * SR)), lo, hi)
def day(n, d, sang=0.6, tat=0.996, cham=0.0): # dây gảy Karplus-Strong; sang: độ sáng lúc gảy, tat: ngân lâu hay tắt nhanh
    f = m2f(n); N = max(8, int(np.ceil(SR / f - 0.5))); b = rng.uniform(-1, 1, N); k = int(1 + (1 - sang) * 8); b = np.convolve(np.r_[b, b[:k]], np.ones(k) / k, 'same')[:N]; b -= b.mean(); m = int(d * f) + 3; ra = np.empty((m, N)); ra[0] = b
    for i in range(1, m): c = ra[i - 1]; ra[i] = tat * (0.5 * c + 0.5 * np.r_[ra[i - 2][-1] if i > 1 else c[-1], c[:-1]])
    y = ra.ravel(); r = f * (N + 0.5) / SR; t = np.arange(int(d * SR)) * r
    if cham: t = t + cham * np.sin(2 * np.pi * 5.2 * np.arange(len(t)) / SR) * np.minimum(1, np.arange(len(t)) / (0.35 * SR))
    y = np.interp(np.minimum(t, len(y) - 1), np.arange(len(y)), y); y /= np.abs(y).max() + 1e-9; q = int(0.03 * SR); y[-q:] *= np.linspace(1, 0, q); return y
def go(f, d=0.12, k=40): t = tg(d); return np.sin(2 * np.pi * f * t) * np.exp(-k * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-1.7 * k * t)
def trong(): t = tg(0.28); return np.sin(2 * np.pi * np.cumsum(45 + 80 * np.exp(-28 * t)) / SR) * np.exp(-12 * t)
def vo(): d = 0.16; t = tg(d); return on(d, 900, 4200) * (np.exp(-34 * t) + 0.6 * np.exp(-90 * np.abs(t - 0.012)))
lac = lambda: on(0.06, 5000, 12000) * np.exp(-60 * tg(0.06))
def chuong(n, d=1.2): t = tg(d); f = m2f(n); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-6 * t) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-14 * t)) * np.exp(-4 * t) * np.minimum(1, t / 0.003)
def dem(ns, d, v=1): # đệm mềm, ấm
    t = tg(d); y = sum(np.sin(2 * np.pi * m2f(n) * q * t + p) for n in ns for q, p in ((1, 0), (1.003, 1), (0.997, 2))) + 0.25 * sum(np.sin(2 * np.pi * m2f(n) * 2 * t) for n in ns); return v * y / (3 * len(ns)) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)
class Ban:
    def __init__(s, d): s.x = np.zeros((int(d * SR) + SR, 2)); s.d = d
    def __call__(s, y, t, v=1.0, pan=0.0):
        i = int(t * SR); j = min(len(s.x), i + len(y))
        if 0 <= i < len(s.x): s.x[i:j, 0] += y[:j - i] * v * min(1, 1 - pan); s.x[i:j, 1] += y[:j - i] * v * min(1, 1 + pan)
    def vang(s, v=0.18, dai=1.1): # vang phòng nhẹ
        k = int(dai * SR); g = np.exp(-5.5 * np.arange(k) / k); n = len(s.x) + k; ra = np.stack([np.fft.irfft(np.fft.rfft(s.x[:, c], n) * np.fft.rfft(loc(rng.standard_normal(k), 250, 5200) * g, n), n)[:len(s.x)] for c in (0, 1)], 1); s.x += v * ra / (np.sqrt((ra ** 2).mean()) + 1e-9) * np.sqrt((s.x ** 2).mean())
    def ghi(s, ten, ra=0.08):
        x = s.x[:int(s.d * SR)].copy(); q = int(ra * SR); x[-q:] *= np.linspace(1, 0, q)[:, None]; x = np.tanh(1.1 * x / np.abs(x).max()) * 0.8; f = f'am-thanh/nhac-moi/{ten}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-18:TP=-2', '-ar', str(SR), f], input=x.astype(np.float32).tobytes(), check=True); print(ten, s.d)

# ---- a: rón rén rồi cuống cuồng. 0-2,5 giây: ngã giường, tin nhắn; sau đó đồng hồ chạy nhanh dần
b = Ban(4.7); NH = 60 / 132; BAS = [38, 45, 41, 45, 38, 45, 43, 42]; t, i = 0.15, 0
while t < 4.6:
    nhanh = 1 if t < 2.45 else 1 + 1.1 * min(1, (t - 2.45) / 1.7); q = NH / nhanh; b(day(BAS[i % 8] + (12 if i % 8 in (3, 7) else 0), 0.34, 0.45, 0.985), t, 0.9); b(go(1750 if i % 2 else 1320, 0.05, 90), t, 0.2, 0.3); b(go(1500, 0.04, 110), t + q / 2, 0.1, -0.3)
    if i % 2: b(day(62 + [0, 3, 5, 6][(i // 2) % 4], 0.18, 0.7, 0.97), t, 0.35, 0.2); b(day(65 + [0, 3, 5, 6][(i // 2) % 4], 0.18, 0.7, 0.97), t, 0.3, -0.2)
    if t > 2.45:
        for k in range(2): b(chuong([74, 77, 80, 79, 74, 81, 80, 77][(i * 2 + k) % 8], 0.35), t + k * q / 2, 0.16, 0.4 * (-1) ** k)
        b(trong(), t, 0.35)
    t += q; i += 1
b(chuong(62, 0.8), 4.62, 0.1); b.vang(0.1, 0.5); b.ghi('a-sua-bai-ca-ngay')

# ---- b: qua đèo, 126 nhịp/phút, sol trưởng
b = Ban(8.9); NH = 60 / 126; HOP = [[43, 55, 59, 62, 67], [38, 54, 57, 62, 66], [40, 55, 59, 64, 67], [36, 55, 60, 64, 67]]; GIAI = [(0, 74), (1, 79), (1.5, 78), (2, 74), (3, 71), (3.5, 74), (4, 76), (5, 78), (5.5, 79), (6, 81), (7, 78), (7.5, 74), (8, 79), (9, 83), (9.5, 81), (10, 79), (11, 76), (11.5, 79), (12, 81), (13, 79), (13.5, 76), (14, 79), (15, 74), (16, 79), (17, 83), (17.5, 81), (18, 79)]
for o in range(5):
    h = HOP[o % 4]; a = o * 4 * NH
    for p, v, xuong in ((0, 1, 1), (1, .55, 1), (1.5, .75, 0), (2.5, .7, 0), (3, .85, 1), (3.5, .6, 0)):
        for k, n in enumerate(h[1:] if xuong else h[:0:-1]): b(day(n, 0.6, 0.75, 0.99), a + p * NH + 0.011 * k, 0.6 * v, 0.35 * (k - 1.5) / 1.5)
    for p in (0, 1.5, 2, 3.5): b(day(h[0], 0.8, 0.5, 0.995), a + p * NH, 0.6)
    for p in (0, 2, 2.5): b(trong(), a + p * NH, 0.55)
    for p in (1, 3): b(vo(), a + p * NH, 0.3, 0.1)
    b(dem(h[1:], 4 * NH + 0.4), a, 0.5)
    for p in range(8): b(lac(), a + p * NH / 2, 0.2 if p % 2 else 0.12, -0.35)
def sao(n, d): t = tg(d); f = m2f(n) * (1 - 0.05 * np.exp(-38 * t)); p = 2 * np.pi * np.cumsum(f * (1 + 0.007 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.2))) / SR; return (np.sin(p) + 0.12 * np.sin(2 * p) + 0.05 * on(d, 1500, 5000)) * np.minimum(1, t / 0.025) * np.minimum(1, (d - t) / 0.06) # huýt sáo
for (p, n), q in zip(GIAI, [g[0] for g in GIAI[1:]] + [19.5]): b(sao(n + 12, (q - p) * NH * 0.95), p * NH, 0.42, 0.1); b(day(n, 0.9, 0.95, 0.994, 1.5), p * NH, 0.5, -0.15)
b.vang(0.12, 0.9); b.ghi('b-qua-deo', 0.4)

# ---- c: làm giấy, 76 nhịp/phút, ngũ cung; giây 4 trở đi (bà bảo làm lại) mở ấm hơn
b = Ban(9.6); NH = 60 / 76
for k, (a, ns) in enumerate([(0, [55, 62, 67]), (3.16, [52, 59, 67]), (6.32, [48, 55, 64, 67])]): b(dem(ns, 3.8, 1), a, 0.2 if k == 0 else 0.42)
for p, n, v in [(0, 67, .8), (0.5, 69, .5), (1, 71, .7), (2, 69, .6), (2.5, 67, .5), (3, 64, .7), (4, 62, .8), (4.5, 64, .5), (5, 67, .75), (6, 71, .7), (6.5, 69, .5), (7, 74, .8), (8, 76, .8), (8.5, 74, .55), (9, 71, .7), (9.5, 69, .5), (10, 71, .7), (11, 67, .85)]: b(day(n, 1.7, 0.7, 0.9965, 2.0), p * NH, v, 0.12)
for p, n in [(0, 43), (2, 50), (4, 40), (6, 47), (8, 36), (10, 43), (11, 43)]: b(day(n, 1.6, 0.3, 0.996), p * NH, 0.55, -0.1)
for p in np.arange(4, 11.5, 1): b(lac(), p * NH + NH / 2, 0.06, 0.3)
for p, n in [(5, 83), (7, 86), (9, 83), (11, 91)]: b(chuong(n, 1.6), p * NH + 0.01, 0.07, -0.35)
b.vang(0.24, 1.6); b.ghi('c-lam-giay', 0.35)

# ---- d: sếp gọi, rón rén trong tường giấy
b = Ban(4.0); NH = 60 / 100; i = 0
for t in np.arange(0, 3.7, NH / 2): b(day([33, 34, 33, 36, 33, 34, 33, 31][i % 8], 0.3, 0.4, 0.985), t, 0.8 if i % 2 == 0 else 0.45); b(go(980, 0.05, 80), t, 0.12, 0.35 * (-1) ** i); i += 1
t = tg(3.8); y = sum(np.sin(2 * np.pi * m2f(n) * t + 0.3 * np.sin(2 * np.pi * 6 * t)) for n in (57, 58, 63)) / 3 * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * (0.25 + 0.75 * t / 3.8) * np.minimum(1, (3.8 - t) / 0.1); b(loc(y, None, 1800), 0, 0.3)
b.vang(0.12, 0.6); b.ghi('d-sep-goi')
