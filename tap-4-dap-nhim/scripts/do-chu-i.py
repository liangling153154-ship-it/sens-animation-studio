# python scripts/do-chu-i.py <wav>:<từ>:<tới> … → chữ "ô" và chữ "i" trong "lôi" dài bao nhiêu (nhìn năng lượng vùng 1900–3400 Hz so với 350–1100 Hz)
import sys, wave, numpy as np
for q in sys.argv[1:]:
    f, a, b = q.rsplit(':', 2); w = wave.open(f); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)[int(float(a) * r):int(float(b) * r)]; L = int(.03 * r); H = int(.02 * r); o = []
    for i in range(0, len(x) - L, H):
        s = x[i:i + L] * np.hanning(L); S = np.abs(np.fft.rfft(s, 2048)) ** 2; F = np.fft.rfftfreq(2048, 1 / r); e = 10 * np.log10(S.sum() + 1); d = 10 * np.log10(S[(F > 1900) & (F < 3400)].sum() / S[(F > 350) & (F < 1100)].sum()); o.append((i / r, e, d))
    m = max(e for _, e, _ in o); print(f.split('/')[-1], a, b); print('   ' + ' '.join('.' if e < m - 28 else f'{d:.0f}' for _, e, d in o))
