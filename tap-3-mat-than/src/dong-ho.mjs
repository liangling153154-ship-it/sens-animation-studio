/** Thẻ đồng hồ đếm phút, theo kiểu thẻ tối bo tròn của tập 1. */
const F = '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/fonts/';
const VN = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215';

export async function napPhong() {
  const list = [[600, 3, VN], [600, 5, LA], [800, 9, VN], [800, 11, LA]];
  await Promise.all(list.map(async ([w, i, r]) => {
    const f = new FontFace('Be Vietnam Pro', `url(${F}be-vietnam-pro-${w}-${i}.woff2)`, { weight: String(w), unicodeRange: r });
    document.fonts.add(await f.load());
  }));
}

export function taoDongHo(parent) {
  const el = document.createElement('div');
  el.style.cssText = "position:absolute;top:250px;left:60px;display:none;align-items:center;gap:26px;padding:20px 38px 20px 26px;border-radius:26px;background:rgba(9,13,22,.95);border:2px solid rgba(253,230,138,.4);border-left:12px solid #f59e0b;box-shadow:0 18px 42px rgba(0,0,0,.55);font-family:'Be Vietnam Pro',sans-serif;color:#fff";
  el.innerHTML = `<svg width="124" height="124" viewBox="0 0 124 124"><circle cx="62" cy="62" r="54" fill="#14120b" stroke="#fbbf24" stroke-width="8"/><g id="v" stroke="#fde68a" stroke-width="5" stroke-linecap="round"></g><path id="q" fill="#f59e0b" opacity=".45"/><line id="k" x1="62" y1="62" x2="62" y2="24" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="62" cy="62" r="7" fill="#fff"/></svg><div style="display:flex;align-items:baseline;gap:20px;font-weight:800;line-height:1"><span id="s" style="font-size:132px;letter-spacing:-.02em;font-variant-numeric:tabular-nums"></span><span style="font-size:66px;color:#fde047">PHÚT</span></div>`;
  parent.append(el);
  const $ = (s) => el.querySelector(s);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    for (const [k, v] of Object.entries({ x1: 62 + Math.sin(a) * 42, y1: 62 - Math.cos(a) * 42, x2: 62 + Math.sin(a) * 47, y2: 62 - Math.cos(a) * 47 })) l.setAttribute(k, v);
    $('#v').append(l);
  }
  return {
    el,
    an() { el.style.display = 'none'; },
    hien(phut) {
      el.style.display = 'flex';
      const n = Math.max(0, Math.min(59, phut)), a = (n / 60) * Math.PI * 2;
      $('#s').textContent = String(Math.floor(n + 1e-6)).padStart(2, '0');
      $('#k').setAttribute('x2', 62 + Math.sin(a) * 38);
      $('#k').setAttribute('y2', 62 - Math.cos(a) * 38);
      $('#q').setAttribute('d', n < 0.01 ? '' : `M62 62V24A38 38 0 ${n > 30 ? 1 : 0} 1 ${62 + Math.sin(a) * 38} ${62 - Math.cos(a) * 38}Z`);
    },
  };
}
