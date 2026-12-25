# python scripts/tron-tieng.py → ban-nhap/tieng.wav + ban-nhap/phu-de.srt
# Giọng: giong/*.wav (Gemini TTS). Nhạc và một ít tiếng động: am-thanh/. Gậy, gai, xe, phanh, máy đo tim, bếp lửa, hạt nổ, chim, dế: tự tổng hợp ở đây.
import re, subprocess, os, json, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SR = 48000; src = open('src/loi.mjs', encoding='utf8').read(); DAI = float(re.search(r'DAI = ([\d.]+)', src)[1])
# mốc lấy thẳng từ src/loi.mjs để hình và tiếng luôn khớp
D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./src/loi.mjs').then((m) => console.log(JSON.stringify({ LOI: m.LOI, DAP: m.DAP, MOC: m.MOC, NHANH: m.NHANH, DAI_DIEN: m.DAI_DIEN })))"], capture_output=True, check=True, encoding='utf8').stdout)
_K = np.array(D['NHANH']); G = lambda t: float(t if t <= _K[0, 0] else t + _K[-1, 1] - _K[-1, 0] if t >= _K[-1, 0] else np.interp(t, _K[:, 0], _K[:, 1])) # giờ diễn (giờ V4, dùng cho mọi mốc dưới đây) → giờ phim
LOI, DAP, MOC = [tuple(x) for x in D['LOI']], D['DAP'], D['MOC']; RA = 'ban-nhap/tieng.wav'; N = int(DAI * SR); rng = np.random.default_rng(11)
def doc(f, a=0, d=None):
    c = ['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
nhac, dong, nen, giong, cuoi = (np.zeros((N, 2)) for _ in range(5))
def dat(lop, x, t, v=1.0, pan=0.0, vao=0.002, ra=0.02):
    x = x.copy() if x.ndim == 2 else np.stack([x, x], 1); a, b = min(int(vao * SR), len(x) // 2), min(int(ra * SR), len(x) // 2)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    x[:, 0] *= v * min(1, 1 - pan); x[:, 1] *= v * min(1, 1 + pan); i = int(round(G(t) * SR)); j = min(N, i + len(x))
    if i < N: lop[i:j] += x[:j - i]
def loc(x, lo=None, hi=None): # lọc dải bậc 2 qua FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    if lo: X = X / np.sqrt(1 + (lo / f) ** 4)
    if hi: X = X / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))
def tg_(d): return np.arange(int(d * SR)) / SR
def on(d, lo, hi): return loc(rng.standard_normal(int(d * SR)), lo, hi)
def quet(d, f0, f1, dang=np.sin): t = tg_(d); return dang(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR), t / d
def cua(p): return 2 * ((p / (2 * np.pi)) % 1) - 1
def cong(y, x, t, v=1.0): # cộng x vào y tại giây t
    i = int(t * SR); j = min(len(y), i + len(x)); y[i:j] += x[:j - i] * v; return y
# ---- va đập
def go(ds, d=0.22): t = tg_(d); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-k * t) for f, a, k in ds) # thanh gỗ, tre: vài phách tắt dần
def gay(cao=1.0): # gậy tre nện đống quả gai: thịch, chát, rồi gai gãy rào rạo
    t = tg_(0.36); x, _ = quet(0.36, 172 * cao, 46 * cao); y = x * np.exp(-15 * t) * 0.95 + on(0.36, 900, 6000) * np.exp(-34 * t) * 0.5 + np.pad(go([(760 * cao, 0.3, 52), (1290 * cao, 0.16, 75)]), (0, len(t) - int(0.22 * SR)))
    for _ in range(11): m = rng.uniform(0.004, 0.013); cong(y, on(m, 1700, 8500) * np.exp(-np.linspace(0, 4, int(m * SR))), 0.008 + 0.17 * rng.random() ** 1.6, rng.uniform(0.12, 0.42))
    return loc(y, 45, 9000)
def boing(f0=170, f1=430, d=0.46): t = tg_(d); u = t / d; p = 2 * np.pi * np.cumsum((f0 + (f1 - f0) * u ** 0.6) * (1 + 0.17 * np.sin(2 * np.pi * (24 * t - 9 * t * t)))) / SR; return np.sin(p + 0.8 * np.sin(2 * p)) * np.exp(-4.2 * u) * 0.8 # lò xo
def rac(to=1.0): # vỏ gai nứt
    y = np.zeros(int(0.3 * SR)); t = tg_(0.3)
    for k, v in ((0, 0.8), (0.022, 0.5), (0.041, 1.0), (0.075, 0.45), (0.11, 0.25)): cong(y, on(0.03, 900, 8500) * np.exp(-np.linspace(0, 6, int(0.03 * SR))), k, v * 1.3)
    return (y + quet(0.3, 330, 120)[0] * np.exp(-30 * t) * 0.7) * to
def poc(f): x, u = quet(0.09, f * 0.55, f * 1.3); y = np.zeros(int(0.12 * SR)); cong(y, x * np.sin(np.pi * u ** 0.55) * 0.9, 0); return cong(y, on(0.006, 1500, 7000), 0, 0.3) # hạt bật ra
def sot(d=0.24): t = tg_(d); return on(d, 1300, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 15 * t))) * np.exp(-9 * t) * 0.8 + quet(d, 210, 120)[0] * np.exp(-18 * t) * 0.6 # quả rung bần bật
def cocmu(): return go([(610, 0.6, 26), (985, 0.42, 34), (1660, 0.25, 48), (190, 0.4, 30)], 0.3) + np.pad(on(0.01, 1500, 8000) * 0.5, (0, int(0.3 * SR) - int(0.01 * SR))) # hạt nổ trúng mũ bảo hiểm
def hatno(): t = tg_(0.16); return quet(0.16, 820, 170)[0] * np.exp(-34 * t) * 0.8 + on(0.16, 900, 6500) * np.exp(-48 * t) * 0.7 # hạt dẻ nổ trong chảo
# ---- xe
def mayxe(d, dung): t = tg_(d); f = np.interp(t, [0, 0.2, dung, d], [128, 122, 62, 50]); p = 2 * np.pi * np.cumsum(f) / SR; x = loc(cua(p) + 0.6 * cua(p / 2 + 1) + 0.25 * rng.standard_normal(len(t)), 55, 1300); return x * np.interp(t, [0, 0.12, dung, d], [0.55, 0.8, 0.42, 0]) * 0.55
def phanh(d=0.42): t = tg_(d); u = t / d; p = 2 * np.pi * np.cumsum(2250 - 620 * u + 45 * loc(rng.standard_normal(len(t)), None, 60) * 8) / SR; x = (np.sin(p) + 0.5 * np.sin(1.49 * p) + 0.22 * np.sin(2.02 * p)) * (0.72 + 0.28 * np.sin(2 * np.pi * 88 * t)); return (x * 0.34 + on(d, 1500, 6000) * 0.3) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.09)
# ---- lia, trượt, thổi
def vut(d=0.34): u = tg_(d) / d; return (on(d, 300, 1500) * (1 - u) + on(d, 1200, 6000) * u) * np.sin(np.pi * u) ** 2 * 0.9
def truot(d=0.42): u = tg_(d) / d; return (on(d, 220, 2600) + 0.4 * on(d, 2500, 7000)) * (1 - u) ** 0.8 * np.minimum(1, u * 14) * 0.8 # quỳ trượt trên lá khô
def phu(d=0.17): u = tg_(d) / d; return on(d, 500, 3600) * np.sin(np.pi * u ** 0.6) * 0.8
def vay(d=0.7): t = tg_(d); return on(d, 350, 2800) * np.abs(np.sin(np.pi * 11 * t)) ** 1.5 * np.sin(np.pi * t / d) ** 0.5 * 0.9 # vẩy tay
def tatbang(): x, u = quet(0.34, 720, 45, cua); return loc(x, 60, 2600) * 0.34 * (1 - u) ** 0.4
def choi(): t = tg_(0.55); return loc(sum(cua(2 * np.pi * f * t * (1 + 0.012 * np.sin(2 * np.pi * 9 * t))) for f in (988, 1047, 1480)), 500, 5200) * np.exp(-6.5 * t) * 0.24 + quet(0.55, 120, 38)[0] * np.exp(-7 * t) * 0.8 # giật mình vì đau
def phi(): t = tg_(0.62); return (on(0.62, 130, 1500) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (31 * t - 14 * t * t)))) * 1.5 + 0.35 * quet(0.62, 105, 62)[0]) * np.minimum(1, t / 0.03) * np.exp(-4.2 * t) # trâu phì mũi
def hup(): y = np.zeros(int(0.62 * SR)); u = tg_(0.3) / 0.3; cong(y, on(0.3, 900, 5200) * (0.45 + 0.55 * np.sin(2 * np.pi * 27 * u * 0.3) ** 2) * u ** 1.3 * 0.8, 0); x, w = quet(0.12, 300, 130); return cong(y, x * np.sin(np.pi * w) ** 0.7, 0.42, 0.7) # húp trà, ực
def votran(): t = tg_(0.14); return on(0.14, 700, 5200) * np.exp(-60 * t) * 1.1 + quet(0.14, 260, 120)[0] * np.exp(-38 * t) * 0.6 # vỗ trán cái bép
# ---- máy đo tim
def bip(d=0.1, f=1000): t = tg_(d); return (np.sin(2 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.minimum(1, np.minimum(t, d - t) / 0.006) * 0.5
def cang(d): t = tg_(d); u = t / d; p = 2 * np.pi * np.cumsum(82 * (1 + 0.5 * u)) / SR; return loc((cua(p) + cua(1.5 * p)) * (0.6 + 0.4 * np.sin(2 * np.pi * (7 + 7 * u) * t)), 60, 900) * (0.25 + 0.75 * u) * 0.5 # hồi hộp trước khi nứt
# ---- nền
def de(d): # dế: những quãng lặng ngượng ngùng
    t = tg_(d); x = np.zeros((len(t), 2))
    for f, nh, pha, pan in [(4300, 2.1, 0, -0.5), (4750, 1.7, 0.4, 0.6), (3900, 1.25, 0.7, 0.1)]:
        c = (t * nh + pha) % 1; e = np.sin(np.pi * np.clip(c / 0.34, 0, 1)) ** 0.7 * (c < 0.34) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t))); y = loc(np.sin(2 * np.pi * f * t) * e, 2500, 7000); x[:, 0] += y * (1 - pan) * 0.5; x[:, 1] += y * (1 + pan) * 0.5
    return x
def vuon(d): # vườn ban ngày: gió nhẹ trong lá, chim thưa
    t = tg_(d); g = on(d, 250, 2400) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.21 * t + 1)) * 0.5; x = np.stack([g, np.roll(g, 900)], 1); k = 0.35
    while k < d - 0.7:
        f, pan, n = rng.uniform(2500, 3900), rng.uniform(-0.7, 0.7), rng.integers(2, 5)
        for i in range(n): L = rng.uniform(0.05, 0.11); y, u = quet(L, f * rng.uniform(0.9, 1.1), f * rng.uniform(1.05, 1.35)); y = y * np.sin(np.pi * u) ** 1.2 * 0.5; a = int((k + i * 0.13) * SR); x[a:a + len(y), 0] += y * (1 - pan) * 0.5; x[a:a + len(y), 1] += y * (1 + pan) * 0.5
        k += rng.uniform(0.9, 2.2)
    return x
def bep(d): # lửa cháy và hạt lăn trong chảo gang
    t = tg_(d); y = on(d, 70, 420) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * t)) * 0.7
    for _ in range(int(11 * d)): cong(y, on(0.012, 1200, 7500) * np.exp(-np.linspace(0, 5, int(0.012 * SR))), rng.uniform(0, d - 0.05), rng.uniform(0.15, 0.7)) # củi tí tách
    for _ in range(int(34 * d)): f = rng.uniform(1500, 3900); cong(y, go([(f, 0.5, 75), (f * 0.41, 0.5, 60)], 0.06), rng.uniform(0, d - 0.08), rng.uniform(0.05, 0.3)) # hạt va lòng chảo
    return y
def sfx(ten, t, v=0.5, d=None, a=0, pan=0.0): dat(dong, doc(f'am-thanh/sfx-{ten}.mp3', a, d), t, v, pan)
def nh(t, a, d, v=0.5, f='nhac-fretless', vao=0.004, ra=0.03): dat(nhac, doc(f'am-thanh/{f}.mp3', a, d), t, v, vao=vao, ra=ra)
co = lambda: rng.uniform(0.93, 1.08) # mỗi nhát gậy lệch giọng một chút

# ==================== NHẠC: phách bản nhạc 0,604 giây; câu chính vào ở 111,97 ====================
CHINH = 111.965
nh(0, CHINH, 7.36, 1.1, vao=0.001)                              # đập nhím, đứt phựt khi hai gậy khựng
nh(11.0, 0.0, G(12.98) - G(11.0), 0.4, 'nhac-sao', 0.15, 0.03)                # ôm vào lòng, sáo tủi thân
nh(23.05, 117.355, MOC['nin'] - 23.05, 0.85)                                  # đẻ ba!
nh(31.5, 2.0, 4.5, 0.4, 'nhac-sao', 0.2, 0.25)                 # bếp rang ấm cúng
nh(37.62, CHINH - 3.38, 7.73, 1.0)                             # ngon: dạo nhạc, rồi câu chính rơi đúng cảnh Nam vung gậy
nh(45.59, CHINH - 4.41, MOC['lui'] + 0.03 - 45.59, 1.1, vao=0.01)   # dạo lại từ đầu, đứt phựt khi máy lùi về chỗ Nam: lặng cho câu chốt
P, K = 0.604, MOC['nhac3'] # ông bà bật cười: ban nhạc vào lại, đi hết câu fa - sol rồi về đúng nốt kết thật của bài (la trưởng), ngân tắt hẳn trước khung cuối
nh(K, CHINH + 11 * P, 5 * P + 0.012, 1.1, vao=0.003, ra=0.02)      # hai phách fa, ba phách sol
nh(K + 5 * P, CHINH + 22 * P, 1.2, 1.15, vao=0.012, ra=0.06)        # câu chạy và hợp âm kết của bài
i0 = int((G(MOC['den']) - 0.03) * SR); m = np.interp(np.arange(int(0.55 * SR)) / SR, [0, 0.03, 0.3, 0.55], [1, 0.62, 0.7, 1])[:, None]; nhac[i0:i0 + len(m)] *= m # nhường chỗ cho tiếng "tinh"
# ==================== NỀN ====================
v0 = vuon(50.0); rng, r0 = np.random.default_rng(29), rng; v1 = vuon(51.4 - 50 + 0.3); rng = np.random.default_rng(31); v2 = vuon(MOC['nha'] - 51.4 + 0.4); rng = r0; k = int(0.3 * SR); m = np.linspace(0, 1, k)[:, None] # 51,4 giây đầu giữ y như V3, phần dài thêm nối vào sau
for a, b in ((v0, v1), (v1, v2)): a[-k:] = a[-k:] * (1 - m) + b[:k] * m
V = np.concatenate([v0, v1[k:], v2[k:]]); a, L = int(9.4 * SR), int(round((G(20) - 20) * -SR)); V[a:a + k] = V[a:a + k] * (1 - m) + V[a + L:a + L + k] * m # V5: đoạn rút ngắn bớt 2,267 giây nền, nối êm dưới tiếng dế
dat(nen, np.concatenate([V[:a + k], V[a + L + k:]]), 0, 0.075, vao=0.05, ra=0.12)
dat(nen, de(D['DAI_DIEN'] - MOC['nha']), MOC['nha'], 0.06, vao=0.12, ra=0.25) # chập tối ở nhà: dế
for a, b in [(9.05, 10.95), (25.98, 26.84), (49.42, 50.04)]: dat(nen, de(G(b) - G(a)), a, 0.085, vao=0.06, ra=0.05)
dat(nen, bep(4.62), 31.45, 0.3, vao=0.08, ra=0.12)
# ==================== TIẾNG ĐỘNG ====================
# ---- 0–3: đập nhím, phanh kít
dat(dong, mayxe(0.8, MOC['dung']), 0, 0.75, -0.25); dat(dong, phanh(), MOC['phanh'], 0.62, -0.05); dat(dong, truot(0.3), 0.42, 0.25)
for t in DAP['ong1']: dat(dong, gay(co()), t, 0.8 if t < 1 else 0.42, -0.15)
for t in DAP['ba1']: dat(dong, gay(1.14 * co()), t, 0.7 if t < 1 else 0.36, 0.15)
dat(dong, vut(), 0.82, 0.55); sfx('v3-tung', 1.08, 0.3)
# ---- 3–7: con cứng đầu
for t in DAP['ong2']: dat(dong, gay(co()), t, 0.85 if t < 3.1 else 0.5, -0.2)
for t in DAP['ba2']: dat(dong, gay(1.14 * co()), t, 0.46, 0.15)
for i, t in enumerate((3.02, 3.55, 4.08)): dat(dong, boing(190 + 25 * i, 430 + 40 * i, 0.36), t, 0.2)
for i, t in enumerate(DAP['ong3']): dat(dong, gay(0.92), t, (0.8, 0.45, 0.5)[i]); dat(dong, boing(160 + 40 * i, 420 + 110 * i), t + 0.03, (0.34, 0.2, 0.26)[i])
for t in (4.67, 5.2, 5.73, 6.27, 6.8): dat(dong, gay(1.16 * co()), t, 0.12, 0.4)
sfx('v3-veo', 6.29, 0.2, 0.45); dat(dong, poc(300), 6.767, 0.8); dat(dong, boing(150, 260, 0.4), 6.78, 0.4)
# ---- 7–11: dừng tay!
dat(dong, truot(), 7.0, 0.75); dat(dong, tatbang(), 7.34, 0.9); dat(dong, go([(720, 0.5, 40), (1240, 0.3, 60), (300, 0.4, 35)]), 7.4, 0.9)
sfx('v3-veo', MOC['rotMu'] - 0.05, 0.16, 0.4); dat(dong, gay(1.3), 10.8, 0.3); dat(dong, boing(210, 330, 0.3), 10.82, 0.22)
# ---- 11–16: thương, rồi đau
dat(dong, tatbang(), 12.95, 0.8); sfx('v3-shiver', 13.3, 0.35, 0.46); dat(dong, choi(), MOC['gai'], 0.75); dat(dong, vay()[:int((G(15.42) - G(14.62)) * SR)], 14.62, 0.55, ra=0.06); sfx('v3-veo', MOC['vut'], 0.5)
for t in (15.58, 15.76): dat(dong, phu(), t, 0.4)
sfx('v3-stamp-cop', MOC['roiThot'], 0.55)
# ---- 16–21: nghe tim
for t in MOC['tim']: dat(dong, bip(), t, 0.62)
dat(dong, bip(G(MOC['phang'] + 1.68) - G(MOC['phang']), 1000), MOC['phang'], 0.2); dat(dong, vut(0.26), 18.8, 0.4)
# ---- 21–26: nứt vỏ, đẻ ba
dat(dong, cang(1.13), 21.0, 0.5, vao=0.1)
for i, t in enumerate(MOC['rung']): dat(dong, sot(), t, 0.55 + 0.2 * i)
dat(dong, rac(), MOC['nut'], 1.0); sfx('eye-sparkle', MOC['nut'] + 0.06, 0.3)
for t, f in zip(MOC['poc'], (420, 530, 700)): dat(dong, poc(f), t, 1.0)
sfx('eye-sparkle', 23.32, 0.35)
# ---- 26–30,4: lặng ngắt; bà vỗ trán "À LỐI NỎ!", nghỉ một nhịp
dat(dong, tatbang(), MOC['nin'] - 0.02, 0.7); dat(dong, phi(), 26.12, 0.3); dat(dong, votran(), MOC['bop'], 0.75, 0.1); sfx('v3-dan-nhi-sad', MOC['que'], 0.3, 0.85)
# ---- 30,4–36: tách vỏ, rang
for t in MOC['tach']:
    dat(dong, rac(), t, 0.8)
    for i in range(3): dat(dong, go([(900 + 130 * i, 0.5, 60), (2300, 0.2, 90)], 0.08), t + 0.34 + 0.06 * i, 0.4)
for t in MOC['no']: dat(dong, hatno(), t, 0.8, rng.uniform(-0.3, 0.3))
dat(dong, cocmu(), MOC['coc'] + 0.2, 0.95, 0.25)
# ---- 36–41: bùi!
sfx('v3-crunch-loud', MOC['can'], 0.4); sfx('v3-munch', 36.86, 0.4, 0.45); sfx('eye-sparkle', 37.64, 0.5); sfx('v3-tinh', 37.64, 0.25)
for t in MOC['dau']: sfx('v3-stamp-cop', t, 0.9); dat(dong, quet(0.25, 150, 45)[0] * np.exp(-14 * tg_(0.25)), t, 0.4)
sfx('v3-shiver', 40.05, 0.25, 0.5)
# ---- 41–51,4: Nam đập hăng nhất, lại một tay lái phanh kít, Nam ngừng tay lắc đầu
for i, t in enumerate(DAP['nam1']):
    dat(dong, gay(co()), t, 0.17 if 42.9 < t < 44.8 else 0.85, -0.12)
    if i % 4 == 1 and not 42.9 < t < 44.8: dat(dong, boing(180 + 9 * i, 440, 0.3), t + 0.03, 0.16)
for i in range(12): # 12 nhát như V2 để các tiếng sau không đổi; chỉ đặt những nhát còn lại trong DAP
    x = gay(co())
    if i < len(DAP['nam2']): t = DAP['nam2'][i]; dat(dong, x, t, 0.75 if t < 46.9 else 0.38, -0.12)
for t, p in ((42.0, 0.35), (43.3, 0.6), (44.6, 0.35), (45.9, 0.6), (48.5, 0.6)): dat(dong, hup(), t, 0.3, p)
dat(dong, mayxe(0.8, 0.53), 46.0, 0.75, -0.25); dat(dong, phanh(), MOC['phanh2'], 0.62, -0.05); dat(dong, vut(), 46.82, 0.55); sfx('v3-tung', 47.08, 0.25); sfx('v3-tinh', MOC['sen2'], 0.3); dat(dong, poc(420), MOC['sen2'], 0.35) # bảng Sen's Homestay hiện lại
dat(dong, vut(0.36), MOC['lui'], 0.5) # máy lùi về chỗ Nam
# ---- 51–55,6: ông bà nhìn nhau (chỉ nghe trâu nhai), cười phá lên, bà vỗ đùi; về nhà, "tinh" một tiếng, đèn sáng
sfx('v3-munch', 51.03, 0.3, 0.4)
for i, t in enumerate(MOC['vo']): dat(dong, votran(), t, (0.62, 0.5, 0.62)[i], 0.25)
sfx('v3-tinh', MOC['den'], 0.75)

# ==================== GIỌNG, PHỤ ĐỀ ====================
srt = []; tg = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, s % 60, round(s % 1 * 1000) % 1000); chu_ = [x for x in LOI if x[2]]
VAO = {k: t for k, t, _ in LOI}; noi = lambda k, t: G(t + 0.02) - 0.02 # lời nằm trong đoạn chạy tốc độ thường, neo theo tiếng đầu câu
def dat_phim(x, T, v, **o): i = int(round(T * SR)); y = np.zeros((N, 2)); y[i:i + len(x)] = x[:N - i]; a, b = (int(o.get(q, z) * SR) for q, z in (('vao', 0.004), ('ra', 0.012))); y[i:i + a] *= np.linspace(0, 1, a)[:, None]; y[i + len(x) - b:i + len(x)] *= np.linspace(1, 0, b)[:, None]; giong[:] += y * v
x = doc('giong/n4.wav') # "Á á á!": giữ nguyên ba tiếng hét, chỉ bớt quãng lặng ở giữa
for c, d, moc in ((0, 0.2, 0), (0.48, 0.82, 0.5), (1.06, len(x) / SR, 1.08)): dat_phim(x[int(c * SR):int(d * SR)], G(VAO['n4'] + moc) - (moc - c), 1.1)
x = doc('giong/n5a.wav'); a = noi('n5a', VAO['n5a']); dat_phim(x[:int((noi('n5', VAO['n5']) - a - 0.01) * SR)], a, 0.8, ra=0.1) # tiếng thút thít: nhỏ dần rồi dứt trước câu "Nó không thở nữa!"
for k, t, _ in LOI: k in ('cg', 'cb', 'n4', 'n5a') or dat_phim(doc(f'giong/{k}.wav'), noi(k, t), {'b1': 1.1, 'o1': 1.25, 'n8': 1.35, 'n9': 1.12}.get(k, 1.0), vao=0.002, ra=0.02)
dat(cuoi, doc('giong/chon/v4/v4-cuoi-B.wav'), dict((k, t) for k, t, _ in LOI)['cg'], 1.0) # tiếng cười: đúng tệp mẫu B đã duyệt, ông bên trái, bà bên phải
for i, (k, t, c) in enumerate(chu_): d = len(doc(f'giong/{k}.wav')) / SR; het = min(max(t + d + 0.12, t + 0.8), chu_[i + 1][1] - 0.01 if i + 1 < len(chu_) else MOC['cuoi']); srt.append(f'{i + 1}\n{tg(G(t))} --> {tg(G(het))}\n{c}\n')
open('ban-nhap/phu-de.srt', 'w', encoding='utf8').write('\n'.join(srt))
# ==================== TRỘN: nhạc, nền, tiếng động tự hạ khi có lời ====================
e = np.abs(giong).max(1); w = int(0.02 * SR); e = np.convolve(e, np.ones(w) / w, 'same')[::480]; g = np.zeros(len(e)); c = 0.0
for i, v in enumerate(np.clip(e / 0.05, 0, 1)): c += (v - c) * (0.35 if v > c else 0.035); g[i] = c
g = np.interp(np.arange(N), np.arange(len(g)) * 480, g)[:, None]; tc = np.arange(N) / SR; g = np.maximum(g, 0.42 * np.interp(tc, [G(MOC['nhac3']), G(MOC['nhac3']) + 0.12, G(52.9), G(53.3)], [0, 1, 1, 0])[:, None]) # dưới tiếng cười nhạc chỉ lùi nhẹ
lop = dict(giong=giong + cuoi, dong=dong * 0.6 * (1 - 0.34 * g), nhac=nhac * (1 - 0.68 * g) * 0.85, nen=nen * (1 - 0.4 * g)); mix = sum(lop.values())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', 'ban-nhap/tho.wav'], input=mix.astype(np.float32).tobytes(), check=True)
do = lambda f: subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr.split('Summary:')[-1]
so = lambda s, k: float(re.search(k + r':\s+(-?[\d.]+)', s)[1])
db = -14 - so(do('ban-nhap/tho.wav'), 'I')
for _ in range(3): # chỉnh đúng -14 LUFS sau khi chặn đỉnh
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'ban-nhap/tho.wav', '-af', f'volume={db}dB,aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=0,aresample={SR}', '-c:a', 'pcm_s16le', RA], check=True); s = do(RA); db += -14 - so(s, 'I')
print('LUFS', so(s, 'I'), 'dinh', so(s, 'Peak'), 'LRA', so(s, 'LRA'), 'dai', DAI, 'cau', len(chu_))
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for k, t, _ in LOI: a, b = int(G(t) * SR), int(G(t) * SR) + len(doc(f'giong/{k}.wav')); print(k, round(rms(lop['giong'][a:b]) - rms((mix - lop['giong'])[a:b]), 1), end='  ')
print('\ntung giay (giong/dong/nhac/nen):'); print(' '.join(f'{s}:' + '/'.join('--' if rms(x[s * SR:(s + 1) * SR]) < -70 else f'{rms(x[s * SR:(s + 1) * SR]):.0f}' for x in lop.values()) for s in range(int(DAI))))
