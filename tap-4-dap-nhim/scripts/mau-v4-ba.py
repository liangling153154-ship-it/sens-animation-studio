# python scripts/mau-v4-ba.py → ba giọng mới cho bà, mỗi giọng đọc đủ các chỗ bà nói trong phim: giong/chon/v4/v4-ba-<A|B|C>-<câu>.wav, kèm bản nghe thử mp3.
# Tiếng thu để nguyên cao độ và tốc độ: chỉ cắt mép và chỉnh độ to từng chữ (chữ "lối" to nhất, "à" và "nỏ" nhỏ bớt).
import os, wave, subprocess, importlib.util, numpy as np
sp = importlib.util.spec_from_file_location('m4', 'scripts/mau-v4.py'); m4 = importlib.util.module_from_spec(sp); sp.loader.exec_module(m4)
P = lambda a, b: [(a, 0), (b, 0)]
BA = { # câu: (bản thô, từ, tới, nút độ to)
    'A': dict(b1=('ba_v5', 1.66, 2.52, None), b2=('ba_u5', 10.0, 10.72, None), b3a=('ba_u5', 5.06, 6.09, [(5.06, -4), (5.22, -3), (5.34, 2), (5.72, 2), (5.83, -3), (6.09, -4)]), b3b=('ba_u5', 11.71, 12.78, None)), # Achernar: giọng đang có, nhưng già và trầm hơn
    'B': dict(b1=('ba_t1', 1.97, 3.09, None), b2=('ba_t1', 4.17, 5.22, None, (4.30, 4.4959)), b3a=('ba_t1', 11.21, 12.10, [(11.21, -4), (11.38, -3), (11.48, 2), (11.82, 2), (11.90, -2), (12.10, -3)]), b3b=('ba_t1', 15.22, 16.13, None)), # Gacrux: già nhất, trầm, khàn
    'C': dict(b1=('ba_t7', 2.36, 3.76, None), b2=('ba_t7', 4.80, 5.77, None), b3a=('ba_t7', 13.25, 14.37, [(13.25, -4), (13.56, -3), (13.67, 1.5), (14.01, 1.5), (14.09, -4), (14.37, -5)]), b3b=('ba_t7', 17.90, 19.11, None))} # Callirrhoe: khoẻ, nhấn chữ "lối" rõ nhất
TO = {'b1': -16, 'b2': -19, 'b3a': -16, 'b3b': -16}
if __name__ == '__main__':
    os.makedirs('giong/chon/v4', exist_ok=True); os.makedirs('giong/chon/nghe-thu/v4', exist_ok=True); im = lambda s: bytes(2 * int(s * 48000))
    for k, cau in BA.items():
        q = {}
        for c, (tep, tu, den, nut, *bo) in cau.items(): # bo: đoạn giữa chữ "à" bỏ bớt cho gọn, nối đúng nhịp rung
            _w = wave.open(f'giong/tho/{tep}.wav'); den = min(den, _w.getnframes() / _w.getframerate() - .002); _w.close() # câu cuối của lượt thu có thể sát mép tệp
            y, R = m4.dung(tep, tu, den, bo[0] if bo else None, nut or P(tu, den)); ten = f'v4-ba-{k}-{c}'; w = wave.open(f'giong/tho/{ten}.wav', 'wb'); w.setparams((1, 2, R, 0, 'NONE', '')); w.writeframes((np.concatenate([np.zeros(int(.03 * R)), y, np.zeros(int(.03 * R))]) * 32767).astype(np.int16).tobytes()); w.close()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'giong/tho/{ten}.wav', '-af', f'aresample=48000,highpass=f=80,loudnorm=I={TO[c]}:TP=-2:LRA=11,aresample=48000', '-ac', '1', '-ar', '48000', f'giong/chon/v4/{ten}.wav'], check=True)
            w = wave.open(f'giong/chon/v4/{ten}.wav'); q[c] = w.readframes(w.getnframes()); w.close()
        print(k, ' '.join(f'{c} {len(v) / 96000:.2f}s' for c, v in q.items())); g = f'giong/chon/v4/_{k}.wav'
        w = wave.open(g, 'wb'); w.setparams((1, 2, 48000, 0, 'NONE', '')); w.writeframes(im(.35) + q['b1'] + im(.9) + q['b2'] + im(.9) + q['b3a'] + im(.5) + q['b3b'] + im(.5)); w.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', g, '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '192k', f'giong/chon/nghe-thu/v4/ba-noi_giong-moi_{k}.mp3'], check=True)
