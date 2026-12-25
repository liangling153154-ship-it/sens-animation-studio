# python scripts/nhan-loi.py → giong/tho/nhan-1.wav, nhan-2.wav, nhan-3.wav: "À LỐI nỏ, hạt dẻ đấy!" dồn trọng âm vào chữ "lối" (bản thu ba_k1, ba lần nói).
# PSOLA: xếp lại từng chu kỳ rung theo độ dài, cao độ, độ to mới của từng âm; âm sắc giữ nguyên. Ranh giới âm đọc từ phổ (ban-nhap/pho.png).
import wave, sys, importlib.util, numpy as np
sys.argv = ['x']; sp = importlib.util.spec_from_file_location('dg', 'scripts/duong-giong.py'); dg = importlib.util.module_from_spec(sp); sp.loader.exec_module(dg)
NGUON = 'giong/tho/ba_k1.wav'; w = wave.open(NGUON); R = w.getframerate(); X = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
# mỗi bản: đầu đoạn; ranh giới gốc của à | l | ố | i | n | ỏ | hết; độ dài mới của sáu âm; cao độ mới (Hz) và độ to thêm (dB) tại bảy ranh giới, thêm đỉnh giữa âm i và chỗ trũng của dấu hỏi trong âm ỏ; lặng trước "hạt"; đoạn "hạt dẻ đấy"
BAN = {
    'nhan-1': dict(s0=0.0, moc=[.0, .09, .20, .38, .60, .68, .88], dai=[.085, .09, .25, .20, .07, .19], cd=[180, 176, 188, 262, 296, 264, 215, 143, 158], to=[-3, -2, 3, 4, 4, -1, -4, -4, -5], nghi=.26, hat=(1.215, 2.27)),
    'nhan-2': dict(s0=6.06, moc=[.04, .13, .25, .43, .59, .68, .90], dai=[.085, .09, .27, .20, .07, .19], cd=[205, 196, 212, 300, 335, 292, 228, 152, 168], to=[-4, -2, 4, 5, 5, -1, -4, -5, -6], nghi=.26, hat=(7.235, 8.28)),
    'nhan-3': dict(s0=3.04, moc=[.04, .15, .25, .43, .565, .635, .85], dai=[.08, .08, .35, .21, .065, .19], cd=[205, 198, 215, 285, 316, 280, 220, 148, 164], to=[-4, -2, 4, 5, 5, -1, -5, -6, -7], nghi=.24, hat=(4.285, 5.24))}
for ten, B in BAN.items():
    S0 = B['s0']; x = X[int(S0 * R):int((S0 + B['moc'][-1] + .06) * R)]
    G = np.array([(t - S0 if t >= S0 else t, p) for t, p, _ in dg.f0(NGUON, S0, S0 + B['moc'][-1] + .06) if 120 < p < 420]); med = np.array([np.median(G[max(0, i - 2):i + 3, 1]) for i in range(len(G))]); fg = lambda t: np.interp(t, G[:, 0], med)
    def buoc(p, d): # đi đúng một chu kỳ, dò bằng tương quan
        T = R / fg(p / R); L = int(T * 1.05); a = x[max(0, int(p - L)):int(p + L)]; best = (-9, p + d * T)
        for q in np.arange(p + d * T * .84, p + d * T * 1.16, 1.0):
            i = int(q - L); b = x[max(0, i):max(0, i) + len(a)]
            if i < 0 or len(b) < len(a): continue
            c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-12) - .15 * abs(q - p - d * T) / T
            if c > best[0]: best = (c, q)
        return best[1]
    g = int((B['moc'][2] + .08) * R); g += int(np.argmax(x[g:g + int(R / 180)])); D, Q = [g], [g]
    while D[-1] + R / 120 < len(x): D.append(buoc(D[-1], 1))
    while Q[0] > R / 150: Q.insert(0, buoc(Q[0], -1))
    M = np.array(sorted(set(Q[1:-1] + D))); U = np.concatenate([[0], np.cumsum(B['dai'])]); goc = np.array(B['moc']); dinh = U[3] + .6 * (U[4] - U[3])
    moc8 = np.insert(np.insert(U, 6, U[5] + .66 * (U[6] - U[5])), 4, dinh); min_ = np.linspace(0, U[-1], 400); lam = np.hanning(25); lam /= lam.sum()
    muot = lambda v: np.convolve(np.pad(np.interp(min_, moc8, v), 12, 'edge'), lam, 'valid'); CD, TO = muot(B['cd']), muot(B['to'])
    y = np.zeros(int((U[-1] + .06) * R)); u = .004
    while u < U[-1]:
        s = np.interp(u, U, goc) * R; m = M[int(np.argmin(np.abs(M - s)))]; T0 = int(round(R / fg(m / R))); T1 = R / np.interp(u, min_, CD); a, b, c = int(m) - T0, int(m) + T0, int(round(u * R))
        if a >= 0 and b < len(x): h = x[a:b] * np.hanning(2 * T0) * (T1 / T0) ** .5 * 10 ** (np.interp(u, min_, TO) / 20); i0 = c - T0; k0, k1 = max(0, -i0), min(2 * T0, len(y) - i0); y[i0 + k0:i0 + k1] += h[k0:k1]
        u += T1 / R
    n = int(.01 * R); y[:n] *= np.linspace(0, 1, n); n = int(.05 * R); e = int((U[-1] + .02) * R); y[e - n:e] *= np.linspace(1, 0, n) ** 1.3; y = y[:e]
    sau = X[int(B['hat'][0] * R):int(B['hat'][1] * R)].copy(); n = int(.01 * R); sau[:n] *= np.linspace(0, 1, n); sau[-n:] *= np.linspace(1, 0, n); z = np.concatenate([y, np.zeros(int(B['nghi'] * R)), sau]); z *= min(1, .89 / np.abs(z).max())
    o = wave.open(f'giong/tho/{ten}.wav', 'wb'); o.setparams((1, 2, R, 0, 'NONE', '')); o.writeframes((z * 32767).astype(np.int16).tobytes()); o.close(); print(ten, 'dài', round(len(z) / R, 2), '| "à lối nỏ"', round(U[-1], 2), 'giây, riêng "lối"', round(U[4] - U[1], 2), '| "hạt" vào ở', round(U[-1] + .02 + B['nghi'], 2))
