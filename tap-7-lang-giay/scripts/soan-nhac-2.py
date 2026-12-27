# python scripts/soan-nhac-2.py → am-thanh/nhac-moi/e-seo-phoi.wav, f-khau-so.wav: hai đoạn tự soạn cho kịch bản 4, dùng chung nhạc cụ với soan-nhac.py.
# e: seo, ép, phơi giấy (lon ton, gõ mõ, huýt sáo; khựng lại khi giấy thủng) · f: khâu sổ (nhẹ, chuông nhỏ, mỗi mũi kim một nốt)
import os
__file__ = os.path.abspath(__file__); ma = open(os.path.join(os.path.dirname(__file__), 'soan-nhac.py'), encoding='utf8').read(); exec(ma.split('# ---- a:')[0])
def sao(n, d): t = tg(d); f = m2f(n) * (1 - 0.05 * np.exp(-38 * t)); p = 2 * np.pi * np.cumsum(f * (1 + 0.007 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.2))) / SR; return (np.sin(p) + 0.12 * np.sin(2 * p) + 0.05 * on(d, 1500, 5000)) * np.minimum(1, t / 0.025) * np.minimum(1, (d - t) / 0.06)
# ---- e: 109 nhịp/phút; giây 1,0 giấy thủng nên nhạc khựng, giây 1,65 vào lại, giây 4,4 (nhấc được tờ giấy) thêm sáo
b = Ban(10.4); NH = 0.55; HOP = [[43, 59, 62, 67], [40, 59, 64, 67], [48, 60, 64, 67], [38, 57, 62, 66]]
for p, n in ((0, 67), (0.5, 71), (1, 74), (1.5, 71)): b(day(n, 0.3, 0.8, 0.985), p * NH, 0.8); b(go(1250, 0.05, 90), p * NH, 0.2, 0.3)
b(day(55, 0.9, 0.6, 0.99, 6.0), 1.02, 0.5)
for k in range(3, 19):
    t = k * NH; h = HOP[((k - 4) // 4) % 4]
    b(day(h[0] if k % 2 == 0 else h[0] + 7, 0.45, 0.45, 0.988), t, 0.75, -0.1); b(go(1500 if k % 2 else 1050, 0.06, 80), t, 0.26, 0.35); b(go(1700, 0.04, 110), t + NH / 2, 0.16, -0.35); b(go(1300, 0.04, 110), t + NH * 0.75, 0.08, -0.35)
    if k >= 4:
        for q, n in enumerate(h[1:]): b(day(n, 0.22, 0.75, 0.975), t + NH / 2 + 0.008 * q, 0.42, 0.25 * (q - 1))
    if k % 2 and k >= 5: b(vo(), t, 0.26, 0.1)
    if k % 4 == 0: b(trong(), t, 0.5)
    b(lac(), t + NH / 2, 0.14, -0.2)
GIAI = [(4, 67), (4.5, 69), (5, 71), (6, 74), (6.5, 71), (7, 69), (8, 79), (8.5, 76), (9, 74), (9.5, 76), (10, 79), (11, 83), (11.5, 81), (12, 79), (12.5, 76), (13, 79), (13.5, 81), (14, 76), (15, 74), (15.5, 71), (16, 74), (16.5, 76), (17, 79), (18, 83)]
for (p, n), q in zip(GIAI, [g[0] for g in GIAI[1:]] + [18.8]):
    b(day(n, 0.55, 0.85, 0.99, 1.5), p * NH, 0.62, -0.15)
    if p >= 8: b(sao(n + 12, (q - p) * NH * 0.92), p * NH, 0.34, 0.12)
b.vang(0.12, 0.7); b.ghi('e-seo-phoi', 0.3)
# ---- f: nhịp ba, 0,7 giây một phách; giây 2,45 trở đi mỗi mũi khâu cách nhau 0,35 giây
b = Ban(5.7); NH = 0.7
for a, ns in ((0, [55, 62, 67]), (2.1, [52, 59, 67]), (4.2, [55, 62, 67, 71])): b(dem(ns, 2.6), a, 0.4)
for p, n in ((0, 43), (3, 40), (6, 43)): b(day(n, 1.6, 0.35, 0.996), p * NH, 0.6, -0.1)
for p, n, v in ((0, 71, .8), (1, 74, .6), (1.5, 76, .55), (2, 74, .7), (3, 71, .5)): b(day(n, 1.5, 0.75, 0.9965, 1.8), p * NH, v, 0.1)
for k in (1, 2, 4, 5, 7): [b(day(n, 0.7, 0.6, 0.99), k * NH + 0.012 * i, 0.26, 0.25) for i, n in enumerate((59, 62, 67))]
for i, n in enumerate((79, 81, 83, 86, 88)): b(chuong(n, 0.9), 2.45 + 0.35 * i, 0.3, 0.3 * (-1) ** i); b(day(n - 12, 0.8, 0.85, 0.993), 2.45 + 0.35 * i, 0.5)
for i, n in enumerate((67, 71, 74, 79, 83, 91)): b(day(n, 1.4, 0.85, 0.996), 4.2 + 0.045 * i, 0.5); b(chuong(n + 12, 1.4), 4.2 + 0.045 * i, 0.12)
b.vang(0.24, 1.4); b.ghi('f-khau-so', 0.3)