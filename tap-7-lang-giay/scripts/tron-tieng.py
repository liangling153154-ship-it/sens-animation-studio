# python scripts/tron-tieng.py → ban-nhap/tieng.wav. Giọng: giong/*.wav (Gemini TTS). Nhạc và vài tiếng động: am-thanh/ (xem LICENSE.md). Xe, phanh, máy ảnh, thác, bút, chim: tự tổng hợp ở đây.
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
nh = lambda t, a, d, v, f='nhac-fretless.mp3', vao=0.004, ra=0.03: dat(nhac, doc(f'am-thanh/{f}', a, d), t, v, vao=vao, ra=ra)
LUC = {k: t for k, t, _ in LOI}
nem = lambda: quet(0.42, 95, 40)[0] * np.exp(-9 * tg(0.42)) + on(0.42, 180, 1400) * np.exp(-12 * tg(0.42)) * 0.5
lachtach = lambda: on(0.03, 2200, 7000) * np.exp(-110 * tg(0.03))
def coc(f=230): t = tg(0.2); return np.sin(2 * np.pi * f * t) * np.exp(-34 * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-60 * t) + on(0.2, 700, 5000) * np.exp(-75 * t) * 0.5 # dùi gỗ gõ ván
def dap(): x = nem() * 0.8; y = coc(165); x[:len(y)] += y * 1.1; return x # Nam nện hết sức
def vochu(): d = 0.5; t = tg(d); y = on(d, 1500, 9000) * np.exp(-11 * t) * 0.6; return y + sum(np.pad(go([(rng.uniform(1300, 3200), 0.25, 45)], 0.12), (int(k * SR), len(t) - int(k * SR) - int(0.12 * SR))) for k in rng.uniform(0, 0.35, 9))
def nuoc(d): t = tg(d); return on(d, 350, 3200) * np.maximum(0, np.sin(2 * np.pi * 5.4 * t)) ** 1.3
def gatay(): # gà con chiêm chiếp
    y = np.zeros(int(0.5 * SR))
    for k in (0, 0.14, 0.3): x, u = quet(0.08, 3600, 2700); i = int(k * SR); y[i:i + len(x)] += x * np.sin(np.pi * u) * 0.5
    return y
def gacuc(): # gà mái quang quác
    y = np.zeros(int(0.75 * SR))
    for k, d, f in ((0, 0.09, 520), (0.15, 0.09, 540), (0.3, 0.3, 860)): t = tg(d); x = loc(cua(2 * np.pi * np.cumsum(f * (1 + 0.25 * np.sin(np.pi * t / d))) / SR), 500, 3200) * np.sin(np.pi * t / d) ** 0.7; i = int(k * SR); y[i:i + len(x)] += x * 0.6
    return y
def chuong(): t = tg(0.9); return sum(np.sin(2 * np.pi * f * t) * ((t * 9 + q * 0.5) % 1 < 0.5) for q, f in enumerate((880, 1175))) * 0.35 * np.minimum(1, t / 0.01)
def xoe(d=0.26, n=13): # quạt giấy bật mở: nan gỗ lách tách, giấy sột soạt
    y = on(d, 1200, 7500) * np.sin(np.pi * tg(d) / d) ** 0.7 * 0.35; y = np.pad(y, (0, int(0.08 * SR)))
    for k in range(n): x = go([(rng.uniform(1500, 2300), 0.5, 120)], 0.05) + on(0.05, 2500, 9000) * np.exp(-90 * tg(0.05)) * 0.6; i = int(k * d / n * SR); y[i:i + len(x)] += x * (0.5 + 0.5 * k / n)
    return y
def lua(d): # củi cháy lách tách
    y = on(d, 60, 420) * 0.5
    for k in rng.uniform(0, d - 0.06, int(d * 15)): x = on(0.05, 1200, 9000) * np.exp(-rng.uniform(70, 160) * tg(0.05)) * rng.uniform(0.4, 1.3); i = int(k * SR); y[i:i + len(x)] += x
    return y
def soi(d): # nồi sôi lục bục
    y = np.zeros(int(d * SR))
    for k in rng.uniform(0, d - 0.12, int(d * 11)): x, u = quet(0.1, rng.uniform(170, 300), rng.uniform(380, 620)); i = int(k * SR); y[i:i + len(x)] += x * np.sin(np.pi * u) * 0.5
    return y
def suoi(d): t = tg(d); g = [on(d, 380, 2600) * (0.75 + 0.25 * loc(rng.standard_normal(len(t)), None, 5) * 60) for _ in (0, 1)]; return np.stack(g, 1) * 0.5
cao = lambda d=0.42: on(d, 900, 5200) * np.sin(np.pi * tg(d) / d) ** 0.6 * (0.75 + 0.25 * np.sin(2 * np.pi * 46 * tg(d))) # dao cạo vỏ
sotsoat = lambda d=0.3: on(d, 1600, 8500) * np.sin(np.pi * tg(d) / d) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 13 * tg(d)))) * 0.8 # giấy sột soạt
rung = lambda: loc(cua(2 * np.pi * 155 * tg(0.36)), 120, 900) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 24 * tg(0.36))))
# ---- nhạc: Fretless ở mở đầu, lúc đập và đoạn kết; sáu đoạn tự soạn (scripts/soan-nhac.py, soan-nhac-2.py) cho các cảnh còn lại
CHINH = 111.965; C = CAT; MOI = lambda ten, a, b, v, vao=0.01, ra=0.1, tu=0: nh(a, tu, b - a, v, f'nhac-moi/{ten}.wav', vao, ra)
HK, VAO = LUC['c4'] - 0.02, LUC['c7'] - 0.03 # nhạc tắt phụt để câu hook vang một mình, rồi bật lại ngay câu trêu
nh(0, CHINH, HK, 0.95, ra=0.03); nh(VAO, CHINH + VAO, C['deo'] - VAO, 0.95, vao=0.006, ra=0.12); MOI('b-qua-deo', C['deo'], C['gioi'], 1.15, 0.004, 0.25); MOI('c-lam-giay', C['gioi'], C['bam'], 1.0, 0.02, 0.2); nh(C['bam'], CHINH, C['met'] - C['bam'], 0.8, vao=0.02, ra=0.12)
MOI('e-seo-phoi', C['mang'], C['so'], 0.95, 0.01, 0.12); MOI('f-khau-so', C['so'], C['don'], 1.1, 0.02, 0.2); MOI('d-sep-goi', C['don'], MOC['gio'], 0.95, 0.01, 0.05)
nh(MOC['gio'], CHINH, MOC['im'] - MOC['gio'], 0.8, vao=0.02, ra=0.04); nh(LUC['d6'] + 0.7, CHINH, DAI - LUC['d6'] - 0.7, 0.85, vao=0.02, ra=1.2) # sếp hỏi "bao giờ xong" thì nhạc cũng im
# ---- nền: dế lúc rạng sáng và chập tối, gió đèo, chim ở làng, suối, nước máng seo
dat(nen, de(C['deo']), 0, 0.03, vao=0.05, ra=0.2); dat(nen, de(DAI - C['ket']), C['ket'], 0.02, vao=0.3, ra=0.5); dat(nen, on(C['cong'] - C['deo'], 200, 1500), C['deo'], 0.07, vao=0.1, ra=0.2); dat(nen, vuon(C['ket'] - C['cong']), C['cong'], 0.1, vao=0.2, ra=0.3); dat(nen, suoi(C['bam'] - C['suoi']), C['suoi'], 0.2, vao=0.05, ra=0.08); dat(nen, thac(C['ep'] - C['mang']), C['mang'], 0.035, vao=0.2, ra=0.2)
# ---- tiếng động: trước cửa Sen's
def xi(d=0.55): t = tg(d); return on(d, 1400, 9000) * np.minimum(1, t / 0.02) * np.exp(-5.5 * t) + on(d, 300, 1500) * np.exp(-14 * t) * 0.5 # phanh hơi xe khách, cửa mở
def roi_(d=0.3): x, u = quet(d, 1500, 420); return x * np.sin(np.pi * np.clip(u * 0.85 + 0.12, 0, 1)) * 0.5 # huýt rơi kiểu hoạt hình
def nay_(): d = 0.42; t = tg(d); p = 2 * np.pi * np.cumsum(190 + 120 * np.sin(2 * np.pi * 13 * t) * np.exp(-5 * t)) / SR; return (np.sin(p) + 0.4 * np.sin(2 * p)) * np.exp(-7 * t) * 0.6 # lò xo nhún
def cheng(d=0.7): t = tg(d); return on(d, 3500, 14000) * np.exp(-6 * t) * 0.8 + go([(410, 0.6, 26), (830, 0.4, 40)], d) # chũm choẹ chốt câu đùa
d = C['deo']; dat(dong, may(d, [(0, 38), (d, 36)], [(0, .5), (0.4, .5), (0.6, .22), (d, .2)]), 0, 0.3, -0.3, ra=0.15); dat(dong, xi(), 0.0, 0.7, -0.3); dat(dong, roi_(), 0.03, 0.4, -0.15)
dat(dong, huych(), MOC['dap'], 0.85, -0.1); dat(dong, nay_(), MOC['dap'] + 0.03, 0.4, -0.1); dat(dong, tatbang(), HK - 0.12, 0.5)
dat(dong, vut(0.16), LUC['d0'] + 0.72, 0.4, -0.2); dat(dong, go([(180, 0.9, 20), (90, 0.8, 14)], 0.4), LUC['d0'] + 1.5, 0.5); dat(dong, vut(0.24), MOC['giau'] - 0.02, 0.6, -0.1); dat(dong, pop(300), MOC['giau'] + 0.2, 0.4) # chìa máy ra hét; chốt chữ "nữa"; giấu laptop ra sau lưng
h = loc(doc('giong/c4.wav')[:, 0], 500, 5200) # tiếng hook dội nhẹ hai bên cho vang
for k, a, pan in ((0.19, 0.2, -0.7), (0.37, 0.1, 0.7)): dat(dong, h, LUC['c4'] + k, a, pan, ra=0.1)
CU = LUC['c7'] + 1.62; dat(dong, cheng(), CU - 0.16, 0.55, 0.1); sfx('v3-tung', CU - 0.14, 0.45) # chốt chữ "laptop"
dat(dong, vut(0.22), LUC['c7'] - 0.12, 0.5, 0.2); sfx('v3-shiver', MOC['tin8'] + 0.12, 0.3, 0.5, -0.2); sfx('eye-sparkle', LUC['c2'] + 0.02, 0.45)
DA = LUC['c2'] + len(doc('giong/c2.wav')) / SR - 0.3; dat(dong, dap(), DA, 0.7); dat(dong, coc(210), DA + 0.17, 0.4, 0.2) # "đập!" là nện dùi luôn
sfx('v3-veo', LUC['c7'] - 0.1, 0.22); sfx('v3-tinh', MOC['tin8'], 0.75); dat(dong, rung(), MOC['tin8'] + 0.02, 0.32, -0.2, ra=0.05); dat(dong, rung(), MOC['tin8'] + 0.9, 0.14, -0.2, ra=0.05)
dat(dong, vut(0.22), LUC['c2'] + 0.36, 0.35, 0.15); dat(dong, xoe(), LUC['c2'] + 1.03, 0.12, 0.15); dat(dong, xoe(0.34, 18), C['deo'] - 0.3, 0.4); dat(dong, xoe(0.3, 16)[::-1], C['deo'] + 0.02, 0.32)
# ---- qua đèo, vào làng
d = C['gioi'] - C['deo']; e = C['cong'] - C['deo']; dat(dong, may(d, [(0, 92), (1.0, 104), (1.1, 86), (e, 100), (e + 0.1, 70), (d, 84)], [(0, .5), (1.0, .32), (1.1, .4), (e, .5), (e + 0.1, .38), (d, .5)]), C['deo'], 0.32, ra=0.12)
v = loc(doc('giong/d1.wav', 0.68)[:, 0], 350, 2400); dat(dong, v, LUC['d1'] + 2.05, 0.4, -0.5, ra=0.3) # núi vọng lại
for t0, f in ((0.15, gacuc), (0.75, gatay), (1.25, gacuc), (1.45, gatay)): dat(dong, f(), C['ngo'] + t0, 0.36, rng.uniform(-.6, .6))
k = C['gioi']
while k > C['cong'] + 0.5: dat(dong, loc(coc(250), None, 900 + 2600 * (k - C['cong']) / (C['gioi'] - C['cong'])), k, 0.3 + 0.4 * (k - C['cong']) / (C['gioi'] - C['cong']), 0.2); k -= 10 / 15 # tiếng dùi nghe từ ngoài cổng, to dần
for t0, v in ((0.95, 0.4), (1.75, 0.45)): dat(dong, sotsoat(), LUC['b4'] + t0, v, -0.2 if v < 0.42 else 0.1)
sfx('eye-sparkle', LUC['b4'] + 2.05, 0.4)
for q in range(3): dat(dong, cao(0.42 if q < 2 else 0.2), C['cao'] + 0.02 + q / 1.55, 0.42, -0.25)
sfx('v3-veo', C['cao'] + 0.35, 0.18); d = C['suoi'] - C['nau']; dat(dong, lua(d), C['nau'], 0.32, ra=0.05); dat(dong, soi(d), C['nau'], 0.24, ra=0.05)
for t0 in np.arange(C['nau'] + 0.1, C['suoi'] - 0.1, 2 * np.pi / 17): dat(dong, vut(0.2), t0, 0.17, -0.3)
dat(dong, tho(1.4), C['suoi'] + 0.05, 0.1, 0.1)
for a in ('cao', 'nau', 'suoi', 'bam', 'mang', 'ep', 'phoi', 'so'): dat(dong, pop(520), C[a] + 0.05, 0.42)
for t0 in (C['cong'] + 0.1, C['gioi'] + 1.0, C['gioi'] + 1.55, C['gioi'] + 2.35): dat(dong, pop(560), t0, 0.45)
# ---- giã, mỏi tay
k = C['bam'] + 10 / 15
while k < C['mang'] - 0.05: dat(dong, coc(250), k, 0.34 if k < C['met'] else 0.5, -0.35); k += 10 / 15
for t0 in MOC['nhat']:
    vo = t0 in MOC['vo']; dat(dong, dap(), t0, 0.62 if vo else 0.42, 0.25)
    if vo: dat(dong, vochu(), t0, 0.6)
    dat(dong, vut(0.16), t0 - 0.17, 0.3, 0.3)
dat(dong, pop(620), C['bam'] + 2.2, 0.5); dat(dong, coc(140), C['met'] + 1.0, 0.6, 0.3); dat(dong, coc(190), C['met'] + 1.2, 0.3, 0.3); dat(dong, tho(2.0), C['met'] + 1.4, 0.16, 0.3); sfx('v3-veo', C['met'] + 0.55, 0.3)
# ---- seo, ép, phơi
dat(dong, nuoc(MOC['thung'] - C['mang']), C['mang'], 0.55); dat(dong, on(0.35, 1200, 8000) * np.exp(-9 * tg(0.35)), MOC['thung'], 0.6); sfx('v3-tung', MOC['thung'] + 0.05, 0.4)
dat(dong, nuoc(0.8), MOC['nhung'][0] - 0.1, 0.4); dat(dong, nuoc(1.0), MOC['nhung'][1], 0.3); sfx('eye-sparkle', MOC['nhung'][2] + 0.05, 0.55)
dat(dong, coc(200), MOC['dat'], 0.4); dat(dong, nem(), MOC['ngoi'], 0.8); dat(dong, on(0.5, 700, 5000) * np.exp(-8 * tg(0.5)), MOC['ngoi'], 0.4); dat(dong, vut(0.4), MOC['dan'] - 0.5, 0.45, 0.2)
for q in range(4): dat(dong, on(0.16, 1500, 6500) * np.sin(np.pi * tg(0.16) / 0.16), MOC['dan'] + 0.05 + 0.2 * q, 0.35 * 0.85 ** q, 0.2)
# ---- khâu sổ
dat(dong, sotsoat(0.6), MOC['gap'] + 0.2, 0.5); dat(dong, coc(330), MOC['gap'] + 0.86, 0.2)
for t0 in MOC['dui']: dat(dong, coc(290), t0, 0.5, 0.1); dat(dong, lachtach(), t0, 0.6, 0.1)
for t0 in MOC['khau']: dat(dong, but(), t0 - 0.1, 0.36, -0.1)
dat(dong, vut(0.25), MOC['xong'], 0.4); sfx('eye-sparkle', MOC['xong'] + 0.18, 0.5)
# ---- sếp gọi
dat(dong, chuong()[:int(0.68 * SR)], MOC['reo'], 0.4, ra=0.05); dat(dong, vut(0.25), MOC['gio'] - 0.12, 0.5); sfx('eye-sparkle', MOC['gio'] + 0.2, 0.4); dat(dong, xoe(0.2, 12), MOC['quat'] - 0.05, 0.85, 0.1)
for t0 in np.arange(MOC['quat'] + 0.2, MOC['im'] - 0.1, 0.27): dat(dong, on(0.05, 700, 4500) * np.exp(-60 * tg(0.05)), t0, 0.45, 0.5) # bà vỗ tay
for t0 in np.arange(LUC['d6'] + 0.9, C['ket'] - 0.1, 2 * np.pi / 14): dat(dong, vut(0.3), t0, 0.16, 0.2)
# ---- kết
dat(dong, pop(420), MOC['nhan'], 0.6); dat(dong, pop(640), MOC['nhan'] + 0.4, 0.6)
# ---- giọng và trộn
for k, t, _ in LOI:
    v = doc(f'giong/{k}.wav')
    if k[0] == 's': q = np.tanh(3.0 * loc(v[:, 0], 420, 3000)); v = np.stack([q, q], 1) * 0.55 # sếp nói qua loa điện thoại
    dat(giong, v, t, dict(d0=1.7, c4=1.6, c7=1.45, s6=1.3, n3=1.35, c2=1.45, n9=1.25, d1=1.15, s4=1.3, s5=1.3, n4=1.5, b3=1.25, n5=1.15).get(k, 1.0), vao=0.002, ra=0.02)
e = np.abs(giong).max(1); w = int(0.02 * SR); e = np.convolve(e, np.ones(w) / w, 'same')[::480]; g = np.zeros(len(e)); c = 0.0
for i, v in enumerate(np.clip(e / 0.05, 0, 1)): c += (v - c) * (0.35 if v > c else 0.035); g[i] = c
g = np.interp(np.arange(N), np.arange(len(g)) * 480, g)[:, None]; lop = dict(giong=giong, dong=dong * 0.58 * (1 - 0.45 * g), nhac=nhac * (1 - 0.7 * g) * 0.8, nen=nen * (1 - 0.4 * g)); mix = sum(lop.values())
os.makedirs('ban-nhap', exist_ok=True); RA = 'ban-nhap/tieng.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', 'ban-nhap/tho.wav'], input=mix.astype(np.float32).tobytes(), check=True)
do = lambda f: subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8').stderr.split('Summary:')[-1]
so = lambda s, k: float(re.search(k + r':\s+(-?[\d.]+)', s)[1]); db = -14 - so(do('ban-nhap/tho.wav'), 'I')
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'ban-nhap/tho.wav', '-af', f'volume={db}dB,aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=0,aresample={SR}', '-c:a', 'pcm_s16le', RA], check=True); s = do(RA); db += -14 - so(s, 'I')
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('LUFS', so(s, 'I'), 'dinh', so(s, 'Peak'), 'dai', DAI)
for k, t, _ in LOI: a, b = int(t * SR), int(t * SR) + len(doc(f'giong/{k}.wav')); print(k, round(rms(giong[a:b]) - rms((mix - giong)[a:b]), 1), end='  ')
