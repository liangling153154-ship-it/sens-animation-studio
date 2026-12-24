import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
const T = {
  nguoi: [[...['mam', 'ba', 'nam', 'k1', 'k2', 'k3', 'k4'].map((k) => [k, { mat: false, goc: 15 }]), ['mam', { mat: false, goc: 180 }]], 8, 240, 480],
  mat: [[...['toe', 'chua', 'chat', 'dang', 'sung', 'ngan', 'buon'].map((e) => ['mam', { expression: e, goc: 12, xanh: e === 'dang' ? 0.8 : 0, xu: e === 'sung' ? 1 : 0 }]), ...['tinhBo', 'liec', 'smiling', 'ngan'].map((e) => ['ba', { expression: e, goc: -12 }]), ['ba', { expression: 'tinhBo', mieng: 'noi', ha: 0.8 }], ['mam', { goc: 80 }], ['ba', { goc: 80 }]], 7, 300, 330],
  nam: [[...['chua', 'chat', 'dang', 'sung', 'ngan', 'toe', 'happy'].map((e) => ['nam', { expression: e, goc: 12, sao: e === 'sung' ? 1 : 0 }]), ...['k1', 'k2', 'k3', 'k4'].map((k) => [k, { expression: 'smiling' }]), ['k1', { expression: 'chua' }], ['k2', { expression: 'sung' }], ['k3', { expression: 'dang' }]], 7, 300, 330],
  dc: [[['dc', {}]], 1, 1500, 420],
};
const ds = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(T);
process.exit(await moTrang('soi.html', async (p) => { for (const k of ds) fs.writeFileSync(`${proj}/ban-nhap/soi-${k}.jpg`, anh(await p.evaluate((a) => window.tam(...a), T[k]))); }, { w: 400, h: 400 }) ? 1 : 0);
