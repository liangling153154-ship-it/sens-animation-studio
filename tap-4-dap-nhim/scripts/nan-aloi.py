# python scripts/nan-aloi.py → giong/tho/aloi-nan.wav và giong/tho/aloi-nhe.wav (bản nhẹ tay hơn): nắn bản thu "À lốiiii" (ba_g1, dòng 3) theo dáng câu mẫu: "à" thấp, ngắn; "lối" vút lên rồi ngân đều; ngắt gọn.
# PSOLA tự viết: cắt từng chu kỳ rung của giọng rồi xếp lại theo cao độ và độ dài mới, giữ nguyên âm sắc.
import wave, numpy as np
w = wave.open('giong/tho/ba_g1.wav'); R = w.getframerate(); X = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
S0, S1 = 3.855, 5.43; x = X[int(S0 * R):int(S1 * R)]
# đường cao độ gốc (đo ở scripts/duong-giong.py), giây tính từ S0
G = np.array([[0, 244], [.03, 250], [.06, 280], [.09, 296], [.12, 311], [.18, 326], [.24, 330], [.33, 322], [.42, 328], [.48, 345], [.54, 366], [.6, 392], [.66, 401], [1.4, 401], [1.47, 390], [1.53, 345], [1.575, 263]])
fg = lambda t: np.interp(t, G[:, 0], G[:, 1])
# dấu chu kỳ: đi từ giữa đoạn ngân ra hai phía, mỗi bước dò đúng một chu kỳ bằng tương quan
def buoc(p, d):
    T = R / fg(p / R); L = int(T * 1.1); a = x[max(0, int(p - L)):int(p + L)]; best = (-9, p + d * T)
    for q in np.arange(p + d * T * .82, p + d * T * 1.18, 1.0):
        i = int(q - L); b = x[max(0, i):max(0, i) + len(a)]
        if i < 0 or len(b) < len(a): continue
        c = (a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-12) - .15 * abs(q - p - d * T) / T
        if c > best[0]: best = (c, q)
    return best[1]
g = int(1.0 * R); g = g + int(np.argmax(x[g:g + int(R / 400)])); D = [g]
while D[-1] + R / 200 < len(x): D.append(buoc(D[-1], 1))
Q = [g]
while Q[0] > R / 200: Q.insert(0, buoc(Q[0], -1))
M = np.array(sorted(set(Q[1:-1] + D)))
# khớp thời gian: [giây mới, giây gốc]; "à" 0,19 giây, chữ l, rồi ngân
# cao độ mới: như mẫu 1 của người dùng (210 → 387 Hz, gấp 1,8), dịch lên cho hợp giọng bà
KIEU = {'aloi-nan': ([[0, .05], [.17, .29], [.24, .37], [.40, .60], [1.36, 1.44], [1.44, 1.52]], [[0, 232], [.10, 232], [.17, 246], [.24, 282], [.30, 345], [.36, 390], [.42, 404], [.9, 408], [1.3, 412], [1.39, 408], [1.44, 380]]),
        'aloi-nhe': ([[0, .04], [.18, .29], [.25, .37], [.42, .61], [1.46, 1.44], [1.54, 1.52]], [[0, 250], [.10, 250], [.17, 262], [.24, 300], [.30, 352], [.36, 388], [.42, 398], [.9, 404], [1.4, 414], [1.49, 410], [1.54, 385]])}
for V, (KT, CD) in KIEU.items():
    KT, CD = np.array(KT), np.array(CD)
    U = KT[-1, 0]; y = np.zeros(int((U + .03) * R)); u = 0.004
    while u < U:
        s = np.interp(u, KT[:, 0], KT[:, 1]) * R; j = int(np.argmin(np.abs(M - s))); m = M[j]; T0 = int(round(R / fg(m / R))); T1 = R / np.interp(u, CD[:, 0], CD[:, 1])
        a, b = int(m) - T0, int(m) + T0; c = int(round(u * R))
        if a >= 0 and b < len(x):
            h = x[a:b] * np.hanning(2 * T0) * (T1 / T0) ** .5; i0 = c - T0; k0 = max(0, -i0); k1 = min(2 * T0, len(y) - i0); y[i0 + k0:i0 + k1] += h[k0:k1]
        u += T1 / R
    n = int(.012 * R); y[:n] *= np.linspace(0, 1, n); n = int(.045 * R); e = int((U + .01) * R); y[e - n:e] *= np.linspace(1, 0, n) ** 1.5; y = y[:e]; y *= .8 / np.abs(y).max()
    o = wave.open(f'giong/tho/{V}.wav', 'wb'); o.setparams((1, 2, R, 0, 'NONE', '')); o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close(); print(V, round(len(y) / R, 2), 'giây,', len(M), 'chu kỳ')
