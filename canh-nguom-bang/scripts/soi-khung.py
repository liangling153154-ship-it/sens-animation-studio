# python scripts/soi-khung.py → tìm khung đen, khung nhảy ngoài chỗ cắt cảnh, khung đứng im trong ban-nhap/khung-phim
import subprocess, numpy as np, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
r = subprocess.run(['ffmpeg', '-v', 'error', '-framerate', '15', '-i', 'ban-nhap/khung-phim/%05d.jpg', '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
x = np.frombuffer(r, np.uint8).reshape(-1, 96, 54).astype(float); m = x.mean((1, 2)); d = np.abs(np.diff(x, axis=0)).mean((1, 2))
C = [round(c * 15) for c in json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./src/loi.mjs').then(m=>console.log(JSON.stringify(m.CANH.map(c=>c[2]))))"], capture_output=True, encoding='utf8').stdout)]
print('khung', len(x), 'tối nhất', m.min().round(1), 'ở khung', m.argmin()); print('nhảy ngoài chỗ cắt:', [(i + 1, round((i + 1) / 15, 2), round(d[i], 1)) for i in range(len(d)) if d[i] > 12 and i + 1 not in C]); print('đứng im:', [i + 1 for i in range(len(d)) if d[i] < .02])
