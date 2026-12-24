// node scripts/so-nui.mjs <tên> [--w=540] [--moi] [--do] t1 t2 ...  → ban-nhap/nui-moi/<tên>.jpg: hàng trên núi cũ, hàng dưới núi mới, cùng khung phim
// --moi: chỉ chụp núi mới; --do: đo khoảng trời trong lỗ (cỡ, tâm, phần bị che); --sach: không chữ; --to: giữ cỡ khung gốc, không thu còn 420
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, anh, proj } from './may-chup.mjs';
const a = process.argv.slice(2), W = +(a.find((x) => x.startsWith('--w='))?.slice(4) ?? 540), [ten, ...ts] = a.filter((x) => !x.startsWith('--')), ra = path.join(proj, 'ban-nhap', 'nui-moi');
fs.mkdirSync(ra, { recursive: true });
let loi = false; const kq = {};
for (const nui of a.includes('--moi') ? ['moi'] : ['cu', 'moi']) loi = (await moTrang(`phim.html?w=${W}&home=1&nui=${nui}`, async (page) => {
  kq[nui] = await page.evaluate(async (ds, W, co, sach, to) => {
    const THREE = await import('three'), H = (W * 16) / 9, c = document.createElement('canvas'), x = c.getContext('2d'), P = window.phim, k = (to ? W : 420) / W; c.width = W * k * ds.length; c.height = H * k; x.imageSmoothingQuality = 'high';
    const nui = P.s02.getObjectByName('NuiMatThanMoi') ?? P.s02.getObjectByName('MatThanPeak'), do_ = [], rc = new THREE.Raycaster();
    for (const [i, t] of ds.entries()) {
      const im = new Image(); im.src = window.khung(t, 0.97, sach); await im.decode(); x.drawImage(im, i * W * k, 0, W * k, H * k);
      if (!co) continue;
      P.scene.updateMatrixWorld(true); const khoi = [], khac = []; nui.traverse((m) => m.isMesh && !/suong/.test(m.name) && khoi.push(m));
      P.scene.traverseVisible((m) => m.isMesh && m !== P.sky && !khoi.includes(m) && !/suong|mist/i.test(m.name) && !m.material.transparent && khac.push(m));
      let n = 0, sx = 0, sy = 0, che = 0; const b = 0.2;
      for (let u = -3.6; u < 4; u += b) for (let v = 6.8; v < 13.2; v += b) {
        const q = new THREE.Vector3(u, v, -59); rc.set(P.cam.position, q.sub(P.cam.position).normalize()); rc.far = 400;
        if (rc.intersectObjects(khoi, false).length) continue;
        n++; sx += u; sy += v; if (rc.intersectObjects(khac, false).length) che++;
      }
      // thẻ chữ có lấn vào khung chiếu của khoảng trời không (toạ độ 1080x1920)
      const the = P.vungTranh().filter((k) => k[0] === 'the'), g = [[-2.4, 8.4], [2.7, 8.4], [-2.4, 11.8], [2.7, 11.8]].map(([u, v]) => new THREE.Vector3(u, v, -59).project(P.cam)), X = g.map((q) => (q.x + 1) * 540), Y = g.map((q) => (1 - q.y) * 960), lan = the.some(([, l, tr, ph, d]) => l < Math.max(...X) && ph > Math.min(...X) && tr < Math.max(...Y) && d > Math.min(...Y));
      do_.push({ t, theDe: lan, loTren: Math.round(Math.min(...Y)), theDuoi: Math.round(Math.max(0, ...the.map((k) => k[4]))), dienTich: +(n * b * b).toFixed(2), x: +(sx / n).toFixed(2), y: +(sy / n).toFixed(2), che: +(che / n).toFixed(2) });
    }
    return { url: c.toDataURL('image/jpeg', 0.93), do_, so: nui.userData };
  }, ts.map(Number), W, a.includes('--do'), a.includes('--sach'), a.includes('--to'));
})) || loi;
for (const [k, v] of Object.entries(kq)) { console.log(k, JSON.stringify(v.so)); for (const d of v.do_) console.log('  ', JSON.stringify(d)); fs.writeFileSync(path.join(ra, `${ten}-${k}.jpg`), anh(v.url)); }
process.exit(loi ? 1 : 0);
