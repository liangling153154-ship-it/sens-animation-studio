# python scripts/mau-v3.py → giong/tho/v3-ba-A|B|C.wav ("À lôi…" nói khẽ) và giong/tho/v3-nam-A|B|C.wav ("À lối nỏ!"), kèm bản nghe thử mp3.
# PSOLA như scripts/nhan-loi.py: xếp lại từng chu kỳ rung theo độ dài, cao độ, độ to mới của từng âm; âm sắc giữ nguyên.
import sys, os, wave, subprocess, importlib.util, numpy as np
sp = importlib.util.spec_from_file_location('dn', 'scripts/do-nhan.py'); dn = importlib.util.module_from_spec(sp); sp.loader.exec_module(dn)
def f0_lien(x, R, a, b, lo, hi): # cao độ liền mạch: quy hoạch động trên tự tương quan, không nhảy quãng tám
    W = int(.045 * R); n = np.hanning(W); q = np.fft.irfft(np.abs(np.fft.rfft(n, 8192)) ** 2); k0, k1 = int(R / hi), int(R / lo); lag = np.arange(k0, k1); T = np.arange(a, b, .01); C = []
    for t in T:
        i = int(t * R) - W // 2; s = x[max(0, i):max(0, i) + W]; s = np.pad(s, (0, W - len(s))); s = (s - s.mean()) * n; c = np.fft.irfft(np.abs(np.fft.rfft(s, 8192)) ** 2); c = c[:k1 + 1] / np.maximum(q[:k1 + 1], q[0] * .03); C.append(c[k0:k1] / (c[0] + 1e-9) - .12 * np.log2(lag / k0))
    C = np.array(C); L = np.log2(lag); P = 6 * np.abs(L[:, None] - L[None]); S = C[0].copy(); B = []
    for c in C[1:]: M = S[None] - P; j = M.argmax(1); B.append(j); S = M[np.arange(len(lag)), j] + c
    k = int(S.argmax()); o = [k]
    for j in B[::-1]: k = int(j[k]); o.append(k)
    f = R / lag[np.array(o[::-1])]; f = np.array([np.median(f[max(0, i - 2):i + 3]) for i in range(len(f))]); return T, f
def nan(tep, moc, dai, to, lo, hi, nen=1.0, san=None, neo=2, truoc=None, he=None, cd=None): # nen: ép khoảng cao độ phía trên `san` còn bao nhiêu phần; to: dB tại từng ranh giới; truoc: đoạn giữ nguyên đặt trước câu
    X, R = dn.doc(f'giong/tho/{tep}.wav'); s0 = moc[0] - .05; x = X[int(s0 * R):int((moc[-1] + .08) * R)]; T, F = f0_lien(x, R, 0, len(x) / R, lo, hi); fg = lambda t: np.interp(t, T, F)
    def buoc(p, d):
        T0 = R / fg(p / R); L = int(T0 * 1.05); a = x[max(0, int(p - L)):int(p + L)]; best = (-9, p + d * T0)
        for q in np.arange(p + d * T0 * .84, p + d * T0 * 1.16, 1.0):
            i = int(q - L); b = x[max(0, i):max(0, i) + len(a)]
            if i < 0 or len(b) < len(a): continue
            c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-12) - .15 * abs(q - p - d * T0) / T0
            if c > best[0]: best = (c, q)
        return best[1]
    goc = np.array(moc) - s0; g = int((goc[neo] + .06) * R); g += int(np.argmax(x[g:g + int(R / lo)])); D, Q = [g], [g]
    while D[-1] + R / lo < len(x): D.append(buoc(D[-1], 1))
    while Q[0] > R / lo * 1.2: Q.insert(0, buoc(Q[0], -1))
    M = np.array(sorted(set(Q[1:-1] + D))); U = np.concatenate([[0], np.cumsum(dai)]); luoi = np.linspace(0, U[-1], 400); lam = np.hanning(25); lam /= lam.sum()
    muot = lambda v: np.convolve(np.pad(v, 12, 'edge'), lam, 'valid'); f = fg(np.interp(luoi, U, goc)); san = san or np.percentile(f, 20); CD = muot(np.where(f > san, san * (f / san) ** nen, f) * (np.interp(luoi, U, he) if he else 1)) if not cd else muot(np.interp(luoi, np.interp([i for i, _ in cd], np.arange(len(U)), U), [h for _, h in cd])); # he: nhân cao độ tại từng ranh giới; cd: đặt hẳn cao độ (chỉ số ranh giới, Hz)
    TO = muot(np.interp(luoi, U, to))
    y = np.zeros(int((U[-1] + .08) * R)); u = .004
    while u < U[-1]:
        s = np.interp(u, U, goc) * R; m = M[int(np.argmin(np.abs(M - s)))]; T0 = int(round(R / fg(m / R))); T1 = R / np.interp(u, luoi, CD); a, b, c = int(m) - T0, int(m) + T0, int(round(u * R))
        if a >= 0 and b < len(x): h = x[a:b] * np.hanning(2 * T0) * (T1 / T0) ** .5 * 10 ** (np.interp(u, luoi, TO) / 20); i0 = c - T0; k0, k1 = max(0, -i0), min(2 * T0, len(y) - i0); y[i0 + k0:i0 + k1] += h[k0:k1]
        u += T1 / R
    n = int(.012 * R); y[:n] *= np.linspace(0, 1, n); n = int(.07 * R); e = int((U[-1] + .015) * R); y[e - n:e] *= np.linspace(1, 0, n) ** 1.3; y = y[:e]
    if truoc: z = X[int(truoc[0] * R):int(truoc[1] * R)].copy() * 10 ** (truoc[2] / 20); n = int(.008 * R); z[:n] *= np.linspace(0, 1, n); z[-n:] *= np.linspace(1, 0, n); k = int(-truoc[3] * R); o = np.zeros(len(z) + len(y) - k); o[:len(z)] += z; o[len(z) - k:] += y; y = o # chồng mép cho liền hơi
    return y * min(1, .89 / np.abs(y).max()), R, U, (luoi, CD)
def tu_nhien(tep, tu, den, nut, nhanh=1.0, tat=.06): # giữ nguyên tiếng thu, chỉ cắt mép, chỉnh độ to theo các nút (giây gốc, dB)
    X, R = dn.doc(f'giong/tho/{tep}.wav'); x = X[int(tu * R):int(den * R)].copy(); t = tu + np.arange(len(x)) / R; x *= 10 ** (np.interp(t, [q for q, _ in nut], [d for _, d in nut]) / 20)
    n = int(.012 * R); x[:n] *= np.linspace(0, 1, n); n = int(tat * R); x[-n:] *= np.linspace(1, 0, n) ** 1.2; return x * min(1, .89 / np.abs(x).max()), R, nhanh
BA = { # "À lôi…" nói khẽ: tiếng thu nguyên bản, chữ "à" nhỏ bớt, cắt tiếng chép miệng ở mép
    'A': dict(tep='ba_q3', tu=2.085, den=2.815, nut=[(2.085, -4), (2.19, -3), (2.30, 0), (2.8, 0)]),
    'B': dict(tep='ba_q3', moc=[3.81, 3.94, 4.025, 4.535], dai=[.12, .085, .51], to=[-7, -5, 0, 0], he=[.88, .91, 1.04, 1.05]), # chữ "à" bản thô cao bằng chữ "lôi", hạ xuống cho ra thanh huyền
    'C': dict(tep='ba_q3', tu=.075, den=1.10, nut=[(.075, -3), (.22, -2), (.33, 0), (1.1, 0)], nhanh=1.12, tat=.15)}
NAM = { # "À lối nỏ!": à | l | ố | i | n | ỏ. Bản thô nam_r* nói tự nhiên; chỉ xếp lại độ dài và độ to cho trọng âm rơi vào "lối". Đừng bẻ cao độ: nghe như máy
    'A': dict(tep='nam_r4', moc=[7.35, 7.468, 7.56, 7.673, 7.75, 7.777, 7.96], dai=[.10, .08, .23, .10, .032, .17], to=[-7, -5, 3, 3, 1, -3, -5], nen=.9),
    'B': dict(tep='nam_r2', moc=[6.47, 6.605, 6.747, 6.90, 7.035, 7.078, 7.20], dai=[.10, .09, .24, .12, .043, .15], to=[-3, -3, 2, 2, 0, -6, -8], nen=.75),
    'C': dict(tep='nam_r3', moc=[11.42, 11.555, 11.665, 11.787, 11.875, 11.935, 12.17], dai=[.09, .09, .25, .11, .05, .20], to=[-9, -7, 2, 2, 1, -4, -6], nen=.9, he=[.88, .91, 1, 1, 1, 1, 1])}
def loc(vai): # đúng dây lọc của phim: giọng Nam hạ cao độ còn 0,89 như mọi câu khác của Nam
    p = .89 if vai == 'nam' else 1; return f"asetrate={int(24000 * p)},aresample=48000,atempo={1 / p:.4f}," * (vai == 'nam') + f"highpass=f=80,loudnorm=I={-16 if vai == 'nam' else -19}:TP=-2:LRA=11,aresample=48000"
if __name__ == '__main__':
    os.makedirs('giong/chon/v3', exist_ok=True); os.makedirs('giong/chon/nghe-thu/v3', exist_ok=True)
    for vai, bo in (('ba', BA), ('nam', NAM)):
        for k, o in bo.items():
            if 'tu' in o: y, R, nhanh = tu_nhien(**o)
            else: y, R, U, (l, cd) = nan(**o, lo=120 if vai == 'ba' else 85, hi=330); nhanh = 1
            ten = f'v3-{vai}-{k}'; w = wave.open(f'giong/tho/{ten}.wav', 'wb'); w.setparams((1, 2, R, 0, 'NONE', '')); w.writeframes((np.concatenate([np.zeros(int(.03 * R)), y, np.zeros(int(.05 * R))]) * 32767).astype(np.int16).tobytes()); w.close()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'giong/tho/{ten}.wav', '-af', f'atempo={nhanh},' * (nhanh != 1) + loc(vai), '-ac', '1', '-ar', '48000', f'giong/chon/v3/{ten}.wav'], check=True)
            print(ten, 'dài', round(len(y) / R / nhanh, 2), 'giây', '' if 'tu' in o else '| "lối/lôi" ' + str(round(U[min(4, len(U) - 1)] - U[1], 2)) + ' | cao độ thô ' + ' '.join(str(int(v)) for v in cd[::36]))
            nen_ = f'giong/chon/v3/{ten}.wav'; ra = f"giong/chon/nghe-thu/v3/{'cau-1_ba-noi-khe' if vai == 'ba' else 'cau-2_anh-nam'}_{k}.mp3"; w = wave.open(nen_); q = w.readframes(w.getnframes()); w.close(); im = lambda t: bytes(2 * int(t * 48000)) # mỗi tệp đọc hai lần cho dễ nghe
            w = wave.open('giong/chon/v3/_ghep.wav', 'wb'); w.setparams((1, 2, 48000, 0, 'NONE', '')); w.writeframes(im(.35) + q + im(.9) + q + im(.5)); w.close(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'giong/chon/v3/_ghep.wav', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '192k', ra], check=True)
    os.remove('giong/chon/v3/_ghep.wav')
