# python scripts/cat-giong.py → cắt giong/tho/*.wav thành giong/<câu>.wav (48 kHz), rồi đo độ to để khớp miệng (giong/bien-do.json).
# Không tăng tốc lời nói: chỉ bỏ mép lặng và rút bớt quãng nghỉ dài ở giữa câu. Giọng Nam hạ cao độ 0,89 như tập hạt dẻ; giọng bà để nguyên.
import subprocess, wave, json, os, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CAU = { 'd0': ('nam10', 5.6, 7.95, .89, .12), 'c7': ('linh9', 2.55, 4.85, 1, .16), 's6': ('sep4', 0, .95, 1, .2), # bản 9: nghỉ việc
 # câu: (bản thô, từ giây, tới giây, hệ số cao độ, quãng nghỉ dài nhất giữa câu)
 'n1': ('nam1', 0, 1.6, .89, .2), 'n2': ('nam1', 1.8, 3.5, .89, .3), 'n3': ('nam8', 13.66, 15.5, .89, .15), 'n4': ('nam1', 5.6, 8.3, .89, .2), 'n5': ('nam1', 8.4, 10.6, .89, .2), 'n6': ('nam1', 10.75, 12.4, .89, .2), 'n7': ('nam2', 0, 1.95, .89, .25),
 'c1': ('linh2', 8.7, 99, 1, .2), 'c2': ('linh7', 4.3, 7.05, 1, .16), 'c3': ('linh1', 5.1, 99, 1, .3), 'b1': ('ba3', 0, 3.9, 1, .22), 'b2': ('ba4', 8.5, 12.1, 1, .2), 'b3': ('ba4', 4.4, 7.2, 1, .2),
 'd4': ('nam5', 2.4, 99, .89, .2), 'd1': ('nam3', 0, 2.4, .89, .2), 'd2': ('nam4', 2.5, 5.3, .89, .2), 'd3': ('nam4', 5.6, 99, .89, .2), 's2': ('sep2', 0, 1.0, 1, .2), 's3': ('sep2', 1.35, 2.7, 1, .2), 's1': ('sep1', 0, 1.8, 1, .3),
 'c4': ('linh8', 5.72, 7.1, 1, .2), 'c5': ('linh6', 1.85, 3.78, 1, .2), 'c6': ('linh4', 9.3, 14.2, 1, .2), 'n8': ('nam6', 0, 1.7, .89, .2), 'n9': ('nam6', 2.1, 3.9, .89, .2), 'd5': ('nam7', 7.9, 11.4, .89, .16), 'd6': ('nam6', 7.45, 8.9, .89, .2),
 'b4': ('ba5', 10.5, 14.6, 1, .2), 'b5': ('ba5', 5.2, 6.8, 1, .2), 'b6': ('ba5', 7.2, 9.9, 1, .2), 's4': ('sep3', 0, .85, 1, .2), 's5': ('sep3', 1.1, 2.2, 1, .2)}
R = 48000
NHANH = {}
for k, (f, a, b, p, nghi) in CAU.items():
    w = wave.open(f'giong/tho/{f}.wav'); r0 = w.getframerate(); d = w.getnframes() / r0; w.close(); b = min(b, d)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'giong/tho/{f}.wav', '-af', f'atrim={a}:{b},asetpts=N/SR/TB,asetrate={int(r0 * p)},aresample={R},atempo={1 / p:.5f},highpass=f=80', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    y = np.frombuffer(raw, np.float32).astype(float); h = 480; n = len(y) // h; e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1)); im = e < 0.016 * (e.max() / 0.25)
    v = np.where(~im)[0]; dau, cuoi = max(0, v[0] - 3), min(n, v[-1] + 8); ra = []; i = dau # giữ 0,03 giây trước và 0,08 giây sau lời
    while i < cuoi:
        j = i
        while j < cuoi and im[j] == im[i]: j += 1
        x = y[i * h:j * h]; g = int(nghi * R)
        if im[i] and len(x) > g and i > dau and j < cuoi: # rút quãng nghỉ: giữ hai mép, nối chồng mờ
            c = g // 2; m = 480; q = np.linspace(0, 1, m); dau_, sau_ = x[:c + m].copy(), x[-c:].copy(); dau_[-m:] = dau_[-m:] * (1 - q) + sau_[:m] * q; x = np.concatenate([dau_, sau_[m:]])
        ra.append(x); i = j
    y = np.concatenate(ra); y[:240] *= np.linspace(0, 1, 240); y[-960:] *= np.linspace(1, 0, 960)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', f'atempo={NHANH.get(k, 1)},loudnorm=I=-16:TP=-2:LRA=11,aresample={R}', '-ac', '1', '-ar', str(R), f'giong/{k}.wav'], input=y.astype(np.float32).tobytes(), check=True)
o = {}
for k in [*CAU, 'n0']: # n0: "À lối nỏ" chép từ tập hạt dẻ
    w = wave.open(f'giong/{k}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float); W = w.getframerate() // 30
    e = np.array([np.sqrt((x[i:i + W] ** 2).mean()) for i in range(0, len(x), W)]); m = np.sort(e)[int(len(e) * .92)]; o[k] = {'d': round(len(x) / w.getframerate(), 3), 'e': [round(float(min(1, v / m)), 2) for v in e]}
json.dump(o, open('giong/bien-do.json', 'w')); print({k: v['d'] for k, v in o.items()})
