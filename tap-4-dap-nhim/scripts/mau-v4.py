# python scripts/mau-v4.py → ba mẫu ông nói "Con này cứng đầu vớ!": giong/chon/v4/v4-ong-A|B|C.wav, kèm bản nghe thử mp3 (đọc hai lần).
# Tiếng thu để nguyên cao độ và tốc độ: chỉ cắt mép, bớt quãng lặng, chỉnh độ to từng chữ. Lọc và cân độ to như mọi câu khác của ông trong phim.
import os, wave, subprocess, importlib.util, numpy as np
sp = importlib.util.spec_from_file_location('dn', 'scripts/do-nhan.py'); dn = importlib.util.module_from_spec(sp); sp.loader.exec_module(dn)
ONG = { # tep: bản thô; tu, den: giây cắt; bo: quãng lặng bỏ đi; nut: (giây, dB) chỉnh độ to
    'A': dict(tep='ong_v2', tu=8.765, den=10.42, bo=(10.03, 10.112), nut=[(8.765, 0), (10.42, 0)]), # gần giọng trong phim nhất; bớt quãng lặng để chữ "vớ" liền với "đầu"
    'B': dict(tep='ong_w4', tu=10.125, den=11.625, bo=None, nut=[(10.125, -2), (10.6, -2), (10.72, 0), (11.625, 0)]), # trầm, lầu bầu, nói liền một hơi
    'C': dict(tep='ong_w3', tu=6.75, den=8.535, bo=None, nut=[(6.75, -1), (7.5, -1), (7.57, 0), (7.88, 0), (7.95, 2), (8.24, 2), (8.33, -2), (8.535, -2)])} # nhấn "cứng" mạnh nhất, có nhịp lấy hơi
def dung(tep, tu, den, bo, nut):
    X, R = dn.doc(f'giong/tho/{tep}.wav'); t = np.arange(int(tu * R), int(den * R)); x = X[t] * 10 ** (np.interp(t / R, [q for q, _ in nut], [d for _, d in nut]) / 20); vao, tat = int(.006 * R), int(.05 * R); x[:vao] *= np.linspace(0, 1, vao); x[-tat:] *= np.linspace(1, 0, tat) ** 1.2
    if bo: i, j, n = int((bo[0] - tu) * R), int((bo[1] - tu) * R), int(.012 * R); g = np.linspace(0, 1, n); x = np.concatenate([x[:i - n], x[i - n:i] * np.sqrt(1 - g) + x[j - n:j] * np.sqrt(g), x[j:]])
    return x * min(1, .89 / np.abs(x).max()), R
if __name__ == '__main__':
    os.makedirs('giong/chon/v4', exist_ok=True); os.makedirs('giong/chon/nghe-thu/v4', exist_ok=True); im = lambda s: bytes(2 * int(s * 48000))
    for k, o in ONG.items():
        y, R = dung(**o); ten = f'v4-ong-{k}'; w = wave.open(f'giong/tho/{ten}.wav', 'wb'); w.setparams((1, 2, R, 0, 'NONE', '')); w.writeframes((np.concatenate([np.zeros(int(.03 * R)), y, np.zeros(int(.03 * R))]) * 32767).astype(np.int16).tobytes()); w.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'giong/tho/{ten}.wav', '-af', 'aresample=48000,highpass=f=80,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000', '-ac', '1', '-ar', '48000', f'giong/chon/v4/{ten}.wav'], check=True)
        w = wave.open(f'giong/chon/v4/{ten}.wav'); q = w.readframes(w.getnframes()); w.close(); print(ten, 'dài', round(len(q) / 96000, 2), 'giây')
        w = wave.open('giong/chon/v4/_ghep.wav', 'wb'); w.setparams((1, 2, 48000, 0, 'NONE', '')); w.writeframes(im(.35) + q + im(.9) + q + im(.5)); w.close(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'giong/chon/v4/_ghep.wav', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '192k', f'giong/chon/nghe-thu/v4/ong_con-nay-cung-dau-vo_{k}.mp3'], check=True)
    os.remove('giong/chon/v4/_ghep.wav')
