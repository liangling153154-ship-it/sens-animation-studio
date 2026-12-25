# python scripts/keo-i.py → giong/tho/aloi-i1.wav, -i2, -i3: từ bản thu "À lôiiiii" (ba_a1), rút gọn chữ "ô", kéo chữ "i" dài thêm một chút, giữ nguyên cao độ và âm sắc.
# PSOLA: cắt từng chu kỳ rung của giọng rồi xếp lại theo độ dài mới. Cao độ gốc đo bằng scripts/duong-giong.py.
import wave, sys, importlib.util, numpy as np
sys.argv = ['x']; sp = importlib.util.spec_from_file_location('dg', 'scripts/duong-giong.py'); dg = importlib.util.module_from_spec(sp); sp.loader.exec_module(dg)
w = wave.open('giong/tho/ba_a1.wav'); R = w.getframerate(); X = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
# tên: (đầu, cuối, [[giây mới, giây gốc], …])
BAN = {'aloi-i1': (3.12, 4.16, [[0, .015], [.19, .25], [.27, .36], [.47, .70], [.80, .96], [.86, 1.02]]),
       'aloi-i2': (0.0, 0.98, [[0, .0], [.18, .20], [.24, .26], [.44, .70], [.75, .90], [.80, .95]]),
       'aloi-i3': (6.02, 7.1, [[0, .015], [.19, .24], [.27, .36], [.47, .74], [.80, 1.0], [.86, 1.06]])}
for ten, (S0, S1, KT) in BAN.items():
    x = X[int(S0 * R):int(S1 * R)]; G = np.array([(t, p) for t, p, _ in dg.f0('giong/tho/ba_a1.wav', S0, S1) if 140 < p < 290]); G[:, 0] -= G[0, 0] if G[0, 0] > S0 - .01 and S0 > 0 else 0
    med = np.array([np.median(G[max(0, i - 2):i + 3, 1]) for i in range(len(G))]); fg = lambda t: np.interp(t, G[:, 0], med)
    def buoc(p, d): # đi đúng một chu kỳ, dò bằng tương quan
        T = R / fg(p / R); L = int(T * 1.05); a = x[max(0, int(p - L)):int(p + L)]; best = (-9, p + d * T)
        for q in np.arange(p + d * T * .84, p + d * T * 1.16, 1.0):
            i = int(q - L); b = x[max(0, i):max(0, i) + len(a)]
            if i < 0 or len(b) < len(a): continue
            c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-12) - .15 * abs(q - p - d * T) / T
            if c > best[0]: best = (c, q)
        return best[1]
    g = int(.5 * R); g += int(np.argmax(x[g:g + int(R / 200)])); D, Q = [g], [g]
    while D[-1] + R / 150 < len(x): D.append(buoc(D[-1], 1))
    while Q[0] > R / 140: Q.insert(0, buoc(Q[0], -1))
    M = np.array(sorted(set(Q[1:-1] + D))); KT = np.array(KT); U = KT[-1, 0]; y = np.zeros(int((U + .05) * R)); u = .004
    while u < U:
        s = np.interp(u, KT[:, 0], KT[:, 1]) * R; m = M[int(np.argmin(np.abs(M - s)))]; T0 = int(round(R / fg(m / R))); a, b = int(m) - T0, int(m) + T0; c = int(round(u * R))
        if a >= 0 and b < len(x): h = x[a:b] * np.hanning(2 * T0); i0 = c - T0; k0, k1 = max(0, -i0), min(2 * T0, len(y) - i0); y[i0 + k0:i0 + k1] += h[k0:k1]
        u += T0 / R
    n = int(.012 * R); y[:n] *= np.linspace(0, 1, n); n = int(.06 * R); e = int((U + .02) * R); y[e - n:e] *= np.linspace(1, 0, n) ** 1.4; y = y[:e]
    o = wave.open(f'giong/tho/{ten}.wav', 'wb'); o.setparams((1, 2, R, 0, 'NONE', '')); o.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); o.close(); print(ten, round(len(y) / R, 2), 'giây,', len(M), 'chu kỳ, chữ "i" khoảng', round(KT[4, 0] - KT[3, 0], 2), 'giây')
