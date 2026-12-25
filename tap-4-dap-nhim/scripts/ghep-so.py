# python scripts/ghep-so.py ra.wav tep:từ:tới ... → nối các đoạn, cách nhau 1,2 giây lặng, để so sánh bằng tai hoặc bằng chep-loi.mjs
import subprocess, sys
ra, D = sys.argv[1], [z.rsplit(':', 2) for z in sys.argv[2:]]; I = []; F = ''
for i, (f, a, b) in enumerate(D):
    a, b = float(a), float(b); I += ['-i', f]; F += f"[{i}:a]aresample=24000,atrim={a}:{b},asetpts=N/SR/TB,loudnorm=I=-18:TP=-2,aresample=24000,afade=t=in:d=0.015,afade=t=out:st={b-a-.03:.3f}:d=0.03,apad=pad_dur=1.2[x{i}];"
subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-filter_complex', F + ''.join(f'[x{i}]' for i in range(len(D))) + f'concat=n={len(D)}:v=0:a=1[o]', '-map', '[o]', '-ar', '24000', ra], check=True, timeout=40)
