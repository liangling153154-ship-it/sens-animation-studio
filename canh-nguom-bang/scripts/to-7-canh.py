"""Xếp ảnh tĩnh 7 cảnh thành một tờ tổng và 7 dải theo cảnh → hinh-duyet/7-canh/."""
import os, shutil
from PIL import Image, ImageDraw, ImageFont
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = os.path.join(G, 'ban-nhap', 'chot'); R = os.path.join(G, 'hinh-duyet', '7-canh'); os.makedirs(R, exist_ok=True)
C = [('1', "Sen's, sáng sớm", 'sang-som-o-sens', 'abc'), ('2', 'Vào hang', 'vao-hang', 'abc'), ('3', 'Bản khác', 'ban-khac', 'ab'), ('4', 'Cái nồi lạ', 'cai-noi-la', 'ab'), ('5', 'Người quấn khăn cỏ', 'nguoi-quan-khan-co', 'abc'), ('6', 'À lối nỏ', 'a-loi-no', 'ab'), ('7', "Sen's, chập tối", 'chap-toi-o-sens', 'abc')]
font = lambda n: ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', n); NEN, MUC = '#f6f1e6', '#2a2320'
def mo(k, w): im = Image.open(os.path.join(V, k + '.jpg')); assert im.size == (1080, 1920), (k, im.size); return im.resize((w, w * 16 // 9), Image.LANCZOS)
for so, ten, tep, chu in C:
    w, h, le, dau = 720, 1280, 24, 96; T = Image.new('RGB', (len(chu) * (w + le) + le, h + dau + le), NEN); d = ImageDraw.Draw(T); d.text((le, 18), f'Cảnh {so}. {ten}', font=font(48), fill=MUC)
    for i, c in enumerate(chu): T.paste(mo(so + c, w), (le + i * (w + le), dau))
    T.save(os.path.join(R, f'canh-{so}-{tep}.jpg'), quality=92)
w, h, le, dau = 420, 746, 18, 52; ds = [(so, ten, c) for so, ten, _, chu in C for c in chu]; cot = 6; hang = -(-len(ds) // cot); T = Image.new('RGB', (cot * (w + le) + le, hang * (h + dau + le) + le), NEN); d = ImageDraw.Draw(T)
for i, (so, ten, c) in enumerate(ds): x, y = le + (i % cot) * (w + le), le + (i // cot) * (h + dau + le); d.text((x, y + 4), f'{so}{c}. {ten}', font=font(28), fill=MUC); T.paste(mo(so + c, w), (x, y + dau))
T.save(os.path.join(R, '0-ca-7-canh.jpg'), quality=92); print(T.size, len(ds), sorted(os.listdir(R)))
