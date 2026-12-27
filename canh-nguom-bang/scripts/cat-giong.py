# python scripts/cat-giong.py → giong/<câu>.wav (48 kHz, một kênh): cắt từng câu khỏi bản thu thô, chỉ cắt mép, rút quãng lặng và chỉnh độ to; không bẻ cao độ, không đổi tốc độ
import subprocess, os, json, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); R = 48000
C = { # câu: [(bản thô, từ, tới), ...] nối liền nhau, cách nhau `nghi` giây
 's1': [('sep1', 0, 1.50)], 's2': [('sep1', 2.58, 4.00)], 's3': [('sep1', 5.10, 5.91)],
 'n1': [('nam1', 0, 1.64)], 'n2': [('nam1', 2.29, 3.92)], 'n3': [('nam1', 4.54, 4.74), ('nam1', 5.43, 6.04)], 'n4': [('nam1', 6.51, 8.72)], 'n5': [('nam1', 9.15, 10.35)], 'n6': [('nam3', 0, 1.95)], 'n6x': [('nam3', 5.79, 7.03), ('nam3', 7.41, 8.21)],
 'n6c': [('nam5', 0, 2.42)], 'n6c2': [('nam5', 3.05, 5.62)], 'n6c3': [('nam5', 6.05, 8.43)],
 'n7': [('nam4', 0, 0.99)], 'n7x': [('nam4', 3.88, 4.94)],
 'l1': [('linh1', 0, 2.78)], 'l2': [('linh1', 5.14, 6.19)],
 'b1': [('ba3', 0, 1.99)], 'b2': [('ba3', 2.93, 5.47)], 'b3': [('ba3', 6.21, 7.08)], 'b3x': [('ba3', 7.94, 8.76)], 'b4': [('@../tap-4-dap-nhim/giong/chon/v4/v4-ba-B-b3a.wav', 0, 9)],
 'g1': [('gia2', 0, 1.77)], 'g2': [('gia2', 2.42, 3.94)], 'g3': [('gia2', 4.60, 6.31)], 'g3x': [('gia2', 7.24, 9.06)] }
NGHI = {'n3': .32, 'n6x': .16}; DB = {'s': -17, 'n': -16, 'l': -16.5, 'b': -16, 'g': -16}
def doc(f, a, b):
    f = f[1:] if f[0] == '@' else f'giong/tho/{f}.wav'; af = f'atrim={a}:{b},asetpts=N/SR/TB,highpass=f=80,aresample={R}'
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float).copy(); e = np.abs(x); k = np.where(e > .012 * max(e.max(), .2))[0]; x = x[max(0, k[0] - int(.02 * R)):min(len(x), k[-1] + int(.05 * R))]; i, o = int(.004 * R), int(.03 * R); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o); return x
D = {}
for c, ds in C.items():
    q = [doc(*d) for d in ds]; x = q[0]
    for y in q[1:]: x = np.concatenate([x, np.zeros(int(NGHI.get(c, .1) * R)), y])
    e = np.array([np.sqrt((x[i:i + 960] ** 2).mean()) for i in range(0, len(x) - 960, 480)]); x *= 10 ** (DB[c[0]] / 20) / np.sqrt((e[e > e.max() * .2] ** 2).mean()); x = np.tanh(x * 1.1) / 1.1; D[c] = round(len(x) / R, 3)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', f'giong/{c}.wav'], input=x.astype('<f4').tobytes(), check=True)
    E = [float(np.sqrt((x[i:i + R // 30] ** 2).mean())) for i in range(0, len(x), R // 30)]; m = sorted(E)[int(len(E) * .92)]; D[c] = {'dai': D[c], 'to': [round(min(1, v / m), 3) for v in E]} # độ to theo 1/30 giây, để nhép miệng
json.dump(D, open('giong/do-to.json', 'w')); print({c: v['dai'] for c, v in D.items()})
