# python scripts/tieng-mo.py → ban-nhap/tieng-mo.wav (3 giây mở đầu) và ban-nhap/tieng-v6.wav (mở đầu + tiếng V5 giữ nguyên từng mẫu)
# Nhạc: "Fretless", Kevin MacLeod, CC BY 4.0 (đã ghi trong LICENSE tập Đập nhím), lấy đúng 3 giây ngay trước chỗ V5 bắt đầu nên chạy liền mạch. Xe, gió, chim, tưng: tự tổng hợp.
import numpy as np, subprocess, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SR = 48000; D = 3; N = D * SR; t = np.arange(N) / SR; rng = np.random.default_rng(5); T4 = '../tap-4-dap-nhim/'
doc = lambda f, a=0, d=None: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-i', f] + (['-t', str(d)] if d else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def loc(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
cua = lambda p: 2 * ((p / (2 * np.pi)) % 1) - 1; dinh = lambda x, v: x * v / np.abs(x).max(); I = lambda *m: np.interp(t, [a for a, _ in m], [b for _, b in m])
p = 2 * np.pi * np.cumsum(I((0, 88), (1.2, 92), (3, 100))) / SR
may = dinh(loc(cua(p) + 0.6 * cua(p / 2 + 1) + 0.35 * np.sin(p * 3) + 0.12 * rng.standard_normal(N), 60, 1100), 0.3) * I((0, .75), (1.15, .75), (1.25, .5), (2.6, .5), (3, .8))
gio = dinh(loc(rng.standard_normal(N), 250, 1600), 0.09) * I((0, .8), (1.2, .8), (2.2, 1), (3, .8))
chim = np.zeros(N); tung = np.zeros(N)
for a, g in [(1.45, 3200), (1.6, 3650), (1.75, 3100), (2.35, 3400)]: n = int(0.09 * SR); i = int(a * SR); q = np.arange(n) / SR; chim[i:i + n] += np.sin(2 * np.pi * (g * q + 4200 * q * q)) * np.hanning(n) * 0.06
i = int(0.5 * SR); n = int(0.5 * SR); q = np.arange(n) / SR; tung[i:i + n] = np.sin(2 * np.pi * np.cumsum(190 + 170 * q / 0.5 + 22 * np.sin(q * 85)) / SR) * np.exp(-q * 5.5) * 0.3
nhac = doc(T4 + 'am-thanh/nhac-fretless.mp3', 111.965 - D, D)[:N]; x = (may + gio + chim + tung)[:, None] + nhac * 0.75; x[:240] *= np.linspace(0, 1, 240)[:, None]
v5 = doc(T4 + 'ban-nhap/tieng.wav')
def ghi(x, f, loc_='anull'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', loc_, '-c:a', 'pcm_s16le', f], input=x.astype(np.float32).tobytes(), check=True)
muc = lambda x: 10 * np.log10((np.stack([loc(x[:, k], 150, 9000) for k in (0, 1)], 1) ** 2).mean())
x *= 10 ** ((muc(v5[:3 * SR]) - 2 - muc(x)) / 20) # nhỏ hơn 3 giây đầu V5 chừng 2 dB để cú đập nhím vẫn nổi
ghi(x, 'ban-nhap/tieng-mo.wav', 'aresample=192000,alimiter=limit=0.72:attack=3:release=60:level=0,aresample=48000'); m = doc('ban-nhap/tieng-mo.wav')[:N]; m = np.pad(m, ((0, N - len(m)), (0, 0)))
ghi(np.concatenate([m, v5]), 'ban-nhap/tieng-v6.wav'); print('mo', round(muc(m), 1), 'v5 3s dau', round(muc(v5[:3 * SR]), 1), 'dinh', np.abs(m).max().round(3), 'dai', (N + len(v5)) / SR)
