# python scripts/tieng-phim.py → ban-nhap/tieng-<NHAC>.wav: tiếng cả phim "Bản khác". Mốc lấy từ src/loi.mjs để hình và tiếng luôn khớp.
# Giọng: giong/*.wav (Gemini TTS). Nhạc: "Fretless" Kevin MacLeod, CC BY 4.0 (bắt buộc ghi công khi đăng) ở cảnh 1, 2; Lyria 4 (Google, nhạc do AI tạo) ở các đoạn cao trào; sáo và vài tiếng động tự tổng hợp ở tập 4. Còn lại (xe, vó ngựa, giọt nước, suối, chim, dế, đuốc, còi hí, chuông) tự tổng hợp ở đây.
import json, os, subprocess, sys, numpy as np; sys.stdout.reconfigure(encoding='utf-8')
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; T4 = '../tap-4-dap-nhim/am-thanh/'; rng = np.random.default_rng(21)
D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./src/loi.mjs').then((m) => console.log(JSON.stringify({ LOI: m.LOI, MOC: m.MOC, DAI: m.DAI })))"], capture_output=True, check=True, encoding='utf8').stdout)
M, DAI = D['MOC'], D['DAI']; N = int(DAI * SR); t = np.arange(N) / SR
def doc(f, a=0, d=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
nhac, dong, nen, giong, vang = (np.zeros((N, 2)) for _ in range(5))  # vang: phần đi thêm qua tiếng vọng lòng hang
def dat(lop, x, a, v=1.0, pan=0.0, vao=0.002, ra=0.02, chuan=True):
    x = np.array(x, float); x = np.stack([x, x], 1) if x.ndim == 1 else x
    if chuan: x = x / (np.abs(x).max() + 1e-9)
    p, q = min(int(vao * SR), len(x) // 2), min(int(ra * SR), len(x) // 2)
    if p: x[:p] *= np.linspace(0, 1, p)[:, None]
    if q: x[-q:] *= np.linspace(1, 0, q)[:, None]
    x[:, 0] *= v * min(1, 1 - pan); x[:, 1] *= v * min(1, 1 + pan); i = int(round(a * SR)); j = min(N, i + len(x))
    if 0 <= i < N: lop[i:j] += x[:j - i]
def loc(x, lo=None, hi=None):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; f = f[:, None] if x.ndim == 2 else f
    if lo: X = X / np.sqrt(1 + (lo / f) ** 4)
    if hi: X = X / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x), axis=0)
tg = lambda d: np.arange(int(d * SR)) / SR
on = lambda d, lo=None, hi=None: loc(rng.standard_normal(int(d * SR)), lo, hi)
def quet(d, f0, f1): q = tg(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (q / d)) / SR), q / d
cua = lambda p: 2 * ((p / (2 * np.pi)) % 1) - 1
def go(ds, d=.22): q = tg(d); return sum(a * np.sin(2 * np.pi * f * q) * np.exp(-k * q) for f, a, k in ds)
def cop(f): q = tg(.13); return np.sin(2 * np.pi * f * q) * np.exp(-q * 46) + .6 * np.sin(2 * np.pi * f * 2.3 * q) * np.exp(-q * 75) + .5 * on(.13, 300, 2600) * np.exp(-q * 60)
def vut(d=.34): u = tg(d) / d; return (on(d, 300, 1500) * (1 - u) + on(d, 1200, 6000) * u) * np.sin(np.pi * u) ** 2
def phi(d=.45): q = tg(d); return on(d, 220, 1900) * (.55 + .45 * np.sin(2 * np.pi * (31 - 14 * q / d) * q)) * np.minimum(q / .03, 1) * np.exp(-q * 6.5)
def leng(d=1.1, fs=(1174.7, 1760, 2349.3, 2960)): q = tg(d); return sum(np.sin(2 * np.pi * f * q) * np.exp(-q * (2.6 + i)) for i, f in enumerate(fs))
def chim(f, k, l=.1): q = tg(l); return np.sin(2 * np.pi * (f * q + k * q * q / 2)) * np.hanning(len(q))
def giot(f): q = tg(.16); return np.sin(2 * np.pi * (f * q + 900 * q * q)) * np.exp(-q * 34)
def I(*m): return np.interp(t, [a for a, _ in m], [b for _, b in m])
def nh(a, tu, d, v, f='nhac-fretless', vao=.004, ra=.03): dat(nhac, doc(T4 + f + '.mp3', tu, d), a, v, vao=vao, ra=ra, chuan=False)
def sfx(ten, a, v, d=None, pan=0): dat(dong, doc(T4 + 'sfx-' + ten + '.mp3', 0, d), a, v, pan)
# ---------- máy xe: từng nhịp nổ theo tần số cho trước; m là phần đã hoá vó ngựa
def may(a, b, hz, to, ngua=lambda x: 0, lop=dong, vg=False):
    q = np.arange(a, b, 1 / SR); pha = np.cumsum(np.array(np.vectorize(hz)(q[::480])).repeat(480)[:len(q)]) / SR
    for k, i in enumerate(np.nonzero(np.diff(np.floor(pha)))[0]):
        s = q[i]; m = ngua(s); w = to(s) * (.9 + .2 * rng.random())
        if m < 1: z = tg(.09); dat(vang if vg else lop, np.sin(2 * np.pi * (78 * z + 1.2 * np.exp(-z * 60))) * np.exp(-z * 42) + .5 * on(.09, 120, 1400) * np.exp(-z * 70), s, .2 * w * (1 - m) ** .8)
        if m > 0: dat(vang if vg else lop, cop([560, 470, 620, 430][k % 4]), s, .3 * w * m)
noi_ = lambda *m: (lambda x: float(np.interp(x, [a for a, _ in m], [b for _, b in m])))
def vo(a, b, buoc=.272, v=.24, lop=dong):
    for k, s in enumerate(np.arange(a, b, buoc)): dat(lop, cop([560, 470, 620, 430][k % 4]), s, v * (.85 + .3 * rng.random()))
# ==================== NHẠC (phách 0,604 giây, câu chính ở 111,965) ====================
C, P = 111.965, .604
nh(2.32, C, M['sap'] - 2.32, .62)                       # Nam bật dậy; đứt phựt khi laptop sập
nh(10.0, C, 4.25, .6, vao=.002); nh(14.25, C + 4.25, 3.35, .24, vao=.02, ra=.9)   # lên đường; vào hang thì nhỏ đi rồi tắt theo đèn
# Đoạn cao trào: nhạc Lyria 4 (scripts/tao-nhac.mjs). NHAC=a kỳ diệu, NHAC=b tinh nghịch. [chủ đề, hết đoạn phi ngựa, đoạn kín đáo, chủ đề kết, hợp âm cuối]: giờ trong bài, đo bằng scripts/do-nhac.py
KY = os.environ.get('NHAC', 'b'); CD, HET, KIN, KET, CUOI, NHIP = {'a': (10.80, 44.40, 46.18, 56.40, 64.80, .6), 'b': (10.84, 43.52, 44.57, 60.13, 67.09, .5357)}[KY]
def ly(a, tu, d, v, vao=.004, ra=.03, v0=None):
    x = doc(f'nhac/lyria-{KY}.wav', tu, d); dat(nhac, x * np.linspace(v if v0 is None else v0, v, len(x))[:, None], a, 1, vao=vao, ra=ra, chuan=False)
ly(19.85, 1.17 if KY == 'a' else 1.55, 3.12, .3, vao=.3, ra=.02)          # ra khỏi hang: sáo và đàn; đứt phựt khi Nam thấy cô bé
ly(27.6 - NHIP, CD - NHIP, 1.9 + NHIP, .27, vao=.01, ra=.12); ly(29.38, CD + 1.78, 7.67, .19, vao=.12, ra=.04)   # bản khác: chủ đề oà ra; nhỏ lại cho lời; ngắt ở tiếng chụp ảnh
ly(38.2, KIN, 3.3, .17, vao=.5, ra=.6)                                   # đuốc trong hang: đoạn kín đáo
ly(44.15 - 3.1, HET - 3.1, 3.1, .3, vao=.4, ra=.01, v0=.12); ly(44.15, KET, 3.45, .27, vao=.003, ra=.015)          # phi ngựa dồn dập, lao ra nắng đúng phách; im bặt trước "Tua ngược á?"
ly(M['tin'], CD, 57.4 - M['tin'], .23, vao=.004, ra=.02)                   # ảnh hiện
ly(61.8 - 2 * NHIP, CUOI - 2 * NHIP, DAI - 61.8 + 2 * NHIP, .34, vao=.012, ra=.25)   # hợp âm kết
# ==================== NỀN ====================
def nen_(x, v, *m): nen[:] += (np.stack([x, np.roll(x, 900)], 1) / np.abs(x).max()) * (v * I(*m))[:, None]
gio = loc(rng.standard_normal(N), 250, 2200) * (.55 + .45 * np.sin(2 * np.pi * .21 * t + 1)); suoi = loc(rng.standard_normal(N), 500, 3800) * (.8 + .2 * np.sin(2 * np.pi * .7 * t)); u_ = loc(rng.standard_normal(N), 60, 420)
nen_(gio, .05, (0, 1), (14.1, 1), (14.3, 0), (19.7, 0), (19.9, 1.3), (37.9, 1.3), (38.05, 0), (44, 0), (44.4, 1), (50.78, 1), (50.85, 0))
nen_(suoi, .1, (11.4, 0), (11.7, .7), (14.1, .7), (14.3, .1), (19.6, .1), (19.8, 0), (37.9, 0), (38.1, .28), (43.8, .3), (44.3, 1), (45.7, 1), (45.8, .5), (50.78, .5), (50.82, 0))
nen_(u_, .09, (14.1, 0), (14.3, 1), (19.6, 1), (19.8, 0), (37.95, 0), (38.1, .9), (43.9, .9), (44.3, 0))
def dan_chim(a, b):
    k = a + .3
    while k < b - .5:
        f, pan = rng.uniform(2700, 3800), rng.uniform(-.7, .7)
        for i in range(rng.integers(2, 5)): dat(nen, chim(f * rng.uniform(.93, 1.1), rng.uniform(-3500, 4800)), k + i * .13, .035, pan)
        k += rng.uniform(1.0, 2.3)
for a, b in ((0, 10), (10, 14.2), (20, 38), (44.4, 50.8)): dan_chim(a, b)
for f, nhp, pha, pan in ((4300, 2.1, 0, -.5), (4750, 1.7, .4, .6), (3900, 1.25, .7, .1)):  # dế chập tối
    q = tg(DAI - 50.8); c = (q * nhp + pha) % 1; dat(nen, loc(np.sin(2 * np.pi * f * q) * np.sin(np.pi * np.clip(c / .34, 0, 1)) ** .7 * (c < .34) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 31 * q))), 2500, 7000), 50.8, .03, pan, .1, .4)
# ==================== TIẾNG ĐỘNG ====================
# 1. điện thoại rung, bật dậy, sập máy, úp mũ
for a in (0, .55, 1.1): q = tg(.38); dat(dong, loc(cua(2 * np.pi * 168 * q) * (.7 + .3 * np.sin(2 * np.pi * 27 * q)), 120, 2600) + .4 * go([(420, .5, 9)], .38), a, .12, .1, .01, .05)
dat(dong, vut(.26), 2.24, .4); dat(dong, quet(.3, 190, 430)[0] * np.exp(-9 * tg(.3)), 2.34, .16)
dat(dong, go([(180, 1, 30), (640, .5, 45), (1500, .3, 70)], .25) + np.pad(on(.02, 900, 7000) * .7, (0, int(.25 * SR) - int(.02 * SR))), M['sap'], .6); dat(dong, vut(.2), M['sap'] - .2, .2)
COC = go([(610, .6, 26), (985, .42, 34), (1660, .25, 48), (190, .4, 30)], .3); dat(dong, COC, M['up'], .55); dat(dong, vut(.18), M['up'] - .17, .25); q = tg(.05); dat(dong, go([(2300, .5, 90), (3400, .3, 120)], .06), M['up'] + .24, .16)
# 2. chạy, phanh, vào hang, tắt đèn, bình bịch hoá lộc cộc
may(9.95, 12.35, noi_((9.95, 27), (11.6, 25), (12.2, 15), (12.35, 12)), noi_((9.95, .9), (11.6, 1), (12.3, .7))); may(12.35, 14.2, lambda s: 11, lambda s: .4)
q = tg(.16); dat(dong, np.sin(2 * np.pi * (1500 - 900 * q) * q) * np.exp(-q * 14) + .5 * on(.16, 1500, 6000) * np.exp(-q * 20), 12.12, .14)
hoa = noi_((18.2, 0), (19.1, 1)); may(14.2, 19.62, noi_((14.2, 22), (18.0, 20), (18.6, 11), (19.1, 5.4), (19.6, 5.2)), noi_((14.2, .6), (14.7, .36), (17.9, .36), (18.2, .8), (19.6, 1)), hoa, vg=True)
for a, f in ((14.5, 1500), (15.3, 1850), (16.4, 1320), (17.3, 1700), (18.4, 1450), (18.9, 1600), (38.5, 1500), (39.7, 1800), (40.6, 1350), (42, 1650), (43.2, 1500)): dat(vang, giot(f), a, .09)
for a in (18.15, 18.36, 18.58): q = tg(.05); dat(vang, on(.05, 1400, 6000) * np.exp(-q * 120) + .6 * np.sin(2 * np.pi * 190 * q) * np.exp(-q * 60), a, .2)
q = tg(1.0); LOA = on(1.0, 260, 2600) * q ** 2.6 * np.minimum(1, (1 - q) / .05); dat(dong, LOA, 18.82, .3); dat(dong, leng(), 19.72, .2)
for i in range(5): x, w = quet(.13, 900 + 260 * i, 2100 + 300 * i); dat(dong, x * np.sin(np.pi * w), M['tua'] + .13 * i, .07)  # tiếng tua băng
# 3. vó ngựa, vặn tai, ngựa phì mũi
vo(19.85, 23.4); vo(27.65, 29.3); [dat(dong, np.sin(2 * np.pi * (700 * q + 2100 * q * q)) * np.sin(np.pi * q / .17) ** 1.2 * (.7 + .3 * np.sin(2 * np.pi * 62 * q)), a, .09) for q in (tg(.17),) for a in (19.95, 20.42, 20.9)]
dat(dong, phi(), 22.75, .3); sfx('v3-tinh', 26.8, .16)
# 3c, 3d: nhạc tắt; Nam chớp mắt; mõ trâu, trâu rống, vịt kêu, bước chân
for a in (24.22, 24.48): dat(dong, quet(.07, 900, 1500)[0] * np.hanning(int(.07 * SR)), a, .09)
def mo_(a, v): dat(dong, go([(520, .6, 22), (870, .35, 34), (1310, .15, 50)], .24), a, v, -.25)
for a, v in ((25.35, .1), (25.8, .13), (26.3, .1), (26.75, .12), (27.25, .08), (27.9, .06), (28.45, .07), (29.0, .05)): mo_(a, v)
q = tg(1.15); fz = 118 * np.interp(q, [0, .2, .7, 1.15], [.85, 1.12, 1.05, .8]) * (1 + .02 * np.sin(2 * np.pi * 6 * q)); RONG = loc(cua(2 * np.pi * np.cumsum(fz) / SR), 90, 900) * np.minimum(1, q / .15) * np.minimum(1, (1.15 - q) / .35); dat(dong, RONG, 28.05, .13, .3); dat(dong, RONG, 36.42, .2, .3)  # trâu rống: lúc đi ngang Nam, lúc chen vào ảnh
dat(dong, doc(T4 + 'nhac-sao.mp3', 2.3, 1.98), 25.28, .3, vao=.02, ra=.12)  # thằng bé trên lưng trâu thổi sáo
for k, a in enumerate((25.6, 25.78, 26.35, 26.5, 26.66, 27.2, 28.0, 28.16, 28.8)): q = tg(.13); fz = 330 * (1 + .1 * (k % 3)) * (1 - .9 * q); dat(dong, loc(cua(2 * np.pi * np.cumsum(fz) / SR), 600, 3200) * np.sin(np.pi * q / .13) ** .5, a, .075, .2)
# 4. gõ mũ, trỏ núi, chụp ảnh
for k, a in enumerate(M['coc']): dat(dong, COC * (1 if k < 2 else .9), a, .62)
dat(dong, vut(.2), 32.62, .16); dat(dong, vut(.2), 34.36, .2); dat(dong, on(.03, 1200, 8000) * np.exp(-tg(.03) * 90), M['chup'], .4); dat(dong, go([(1700, .5, 70), (900, .4, 60)], .1), M['chup'] + .07, .3)
# 5. đuốc cháy, vó ngựa trong hang, vảy lấp lánh, vẫy chào
for a, b, v in ((38, 42.8, .11),): x = on(b - a, 70, 420) * (.7 + .3 * np.sin(2 * np.pi * 1.3 * tg(b - a))); dat(dong, x, a, v, vao=.1, ra=.2); [dat(dong, on(.012, 1200, 7500) * np.exp(-np.linspace(0, 5, int(.012 * SR))), rng.uniform(a, b - .1), rng.uniform(.04, .12)) for _ in range(36)]
vo(38.08, 40.95, .3, .2, vang); dat(dong, phi(), 42.3, .16)
for a, v in ((41.6, .1),): dat(dong, leng(.9, (1568, 2093, 2637, 3136, 3951)), a, v, vao=.12, ra=.2)
# ra cửa hang: lộc cộc lại thành bình bịch
may(42.82, 45.95, noi_((42.82, 4.6), (43.5, 6), (44.2, 17), (45.6, 19), (45.95, 11)), noi_((42.82, .9), (44.2, .6), (45.7, .8), (45.95, .3)), noi_((43.3, 1), (44.15, 0)), vg=False); dat(dong, LOA, 43.2, .25); dat(dong, leng(), 44.12, .15)
q = tg(.14); dat(dong, on(.14, 700, 5200) * np.exp(-60 * q) + .6 * quet(.14, 260, 120)[0] * np.exp(-38 * q), 49.33, .24)
# 7. còi xe hí: vừa là còi vừa là ngựa
q = tg(1.12); f = 690 * np.interp(q, [0, .08, .3, .7, 1.12], [.8, 1.32, 1.2, .95, .62]) * (1 + .085 * np.sin(2 * np.pi * 11.5 * q)); p = 2 * np.pi * np.cumsum(f) / SR
hi = loc((cua(p) * .6 + np.sin(p) + .5 * np.sin(1.26 * p) + .25 * on(1.12, 900, 4000)) * (.62 + .38 * np.sin(2 * np.pi * 11.5 * q + 1)) * np.minimum(1, q / .02) * np.minimum(1, (1.12 - q) / .25), 380, 5200); dat(dong, hi, M['hi'], .42)
q = tg(.5); CH = np.sin(2 * np.pi * 880 * q) * (q % .25 < .12) + .5 * np.sin(2 * np.pi * 1320 * q) * (q % .25 >= .12); dat(dong, CH * np.minimum(1, q / .01), 52.38 - .12, .07)  # máy gọi tới
dat(dong, vut(.26), M['tin'] - .1, .3); dat(dong, leng(.5, (1318.5, 1975.5)), M['tin'] + .12, .22); sfx('eye-sparkle', 56.3, .16); dat(dong, go([(520, .5, 30), (1040, .3, 40)], .2), 60.6, .16)
# ==================== LỜI ====================
XA = {'s1', 's2', 's3'}; HANG = {'b2', 'n4', 'n7'}
for id_, f, a, *_ in D['LOI']:
    x = doc(f'giong/{f}.wav'); e = np.sqrt(np.convolve(x[:, 0] ** 2, np.ones(1440) / 1440, 'same')); x = x * (.125 * {'b4': 1.35, 's3': .72, 's1': 1.1}.get(id_, 1) / np.sqrt((e[e > .25 * e.max()] ** 2).mean()))
    if id_ in XA: x = np.tanh(loc(x, 380, 3600) * 2.4) / 1.7  # qua loa điện thoại
    if id_ in HANG: dat(vang, x * .5, a, 1, chuan=False)
    dat(giong, x, a, 1, chuan=False)
# ==================== TRỘN ====================
n = int(1.4 * SR); ir = np.stack([loc(rng.standard_normal(n), 200, 3000) * np.exp(-np.arange(n) / SR * 4.4) for _ in range(2)], 1); ir[:int(.014 * SR)] = 0; L = N + n; w = np.fft.irfft(np.fft.rfft(vang, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]; w *= .55 * np.sqrt((vang ** 2).mean() / ((w ** 2).mean() + 1e-12))
e = np.abs(giong).max(1); k = int(.12 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); ne = 1 - .5 * np.clip(e / .05, 0, 1); ne = np.convolve(ne, np.ones(k) / k, 'same')[:, None]
nhac *= 1.75; dong *= 1.25; nen *= 1.2
x = (nhac * ne + (dong + vang) * (.45 + .55 * ne) + w * (.5 + .5 * ne) + nen + giong * 1.25) * I((0, 1), (DAI - .35, 1), (DAI, 0))[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', f'ban-nhap/tho-{KY}.wav'], input=(np.tanh(x * 1.2) / 1.2).astype(np.float32).tobytes(), check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'ban-nhap/tho-{KY}.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, encoding='utf8').stderr; j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'ban-nhap/tho-{KY}.wav', '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000", '-c:a', 'pcm_s16le', f'ban-nhap/tieng-{KY}.wav'], check=True); os.remove(f'ban-nhap/tho-{KY}.wav')
# độ to từng lớp quanh mỗi câu, để biết lời có bị lấp không
db = lambda z: 20 * np.log10(np.sqrt((z ** 2).mean()) + 1e-9); rest = nhac * ne + (dong + vang) * (.45 + .55 * ne) + w * (.5 + .5 * ne) + nen
print('LUFS thô', j['input_i'], 'đỉnh', j['input_tp']); print('  '.join(f"{l[0]}:{db(giong[int(l[2] * SR):int((l[2] + .8) * SR)] * 1.25) - db(rest[int(l[2] * SR):int((l[2] + .8) * SR)]):+.0f}" for l in D['LOI']))
