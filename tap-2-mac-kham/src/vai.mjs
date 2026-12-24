/** Bảng nhân vật tập 2. */
const DAU_VUONG = [[-0.186, 0.082, 0.02, 0.052], [-0.174, 0.103, -0.014, 0.084], [-0.146, 0.114, -0.05, 0.106], [-0.1, 0.1185, -0.08, 0.117], [-0.05, 0.119, -0.106, 0.121], [0.012, 0.119, -0.12, 0.122], [0.058, 0.1165, -0.126, 0.1195], [0.098, 0.105, -0.119, 0.107], [0.13, 0.076, -0.092, 0.079], [0.148, 0.032, -0.048, 0.038]];
const DAU_TRON = [[-0.166, 0.074, 0.02, 0.036], [-0.156, 0.1, -0.014, 0.068], [-0.13, 0.115, -0.05, 0.098], [-0.092, 0.1205, -0.08, 0.116], [-0.045, 0.1205, -0.106, 0.1225], [0.012, 0.119, -0.12, 0.122], [0.058, 0.1165, -0.126, 0.1195], [0.098, 0.105, -0.119, 0.107], [0.13, 0.076, -0.092, 0.079], [0.148, 0.032, -0.048, 0.038]];
const XUA = { balo: false, dongHo: false };
export const VAI = {
  nam: { ten: 'Nam' },
  mam: { ...XUA, ten: 'AnhMam', da: '#d2935f', daToi: 0xa9683f, mui: 0xc9724e, coMui: [1.12, 1.02, 1.32], mi: 0xc78655, toc: 0x1b1614, toc2: 0x241c19, may: 1.55, coMat: 1.03, dau: DAU_VUONG, ria: 0x1d1613, rauLun: 1, sut: 1, lechChop: 1.1,
    ao: 0x8f5a34, vien: 0x6e4226, dai: 0xb03a2a, quan: 0x3b322c, gau: 0x4d423a, kieuAo: 'nau', tay: 'xan', quanLung: true, chanTran: true, khan: 'riu', mauKhan: 0x5b3a78, mauKhan2: 0x4a2f63, va: 0xb07a4a },
  ba: { ...XUA, ten: 'BaCu', cao: 0.86, da: '#d9a37c', daToi: 0xb27a56, mui: 0xcf8763, coMui: [0.86, 0.8, 1], mi: 0xcb946d, toc: 0xe9e6e0, toc2: 0xd8d4cc, mauMay: 0xdedad2, may: 0.85, coMat: 0.92, dau: DAU_TRON, nhan: 1, lechChop: 2.2, hong: 0.8,
    ao: 0x2c3a6b, vien: 0x4a64b0, dai: 0x8f2f49, quan: 0x20253a, gau: 0x2c3350, kieuAo: 'cham', tay: 'dai', khan: 'cham', mauKhan: 0x26315c, mauKhan2: 0x33417a, vongBac: 1, hoaTai: 1, giayVai: 0x2b2f45 },
  k1: { ...XUA, ten: 'Khach1', cao: 0.96, da: '#e0a77c', mi: 0xd49a70, mui: 0xd98d68, coMui: [1, 1.1, 0.9], dau: DAU_TRON, may: 1.2, lechChop: 0.4, ao: 0x5b7f5a, vien: 0x42613f, dai: 0x3a2f28, quan: 0x4b4038, gau: 0x5a4d43, kieuAo: 'nau', tay: 'dai', chanTran: true, quanLung: true, khan: 'non', mauKhan: 0xe2c98c, mauKhan2: 0xb9975a, ria: 0x2a211d },
  k2: { ...XUA, ten: 'Khach2', cao: 0.9, da: '#f0c09a', mi: 0xe4b08a, mui: 0xe8a488, coMui: [0.8, 0.75, 0.9], may: 0.7, coMat: 1.05, dau: DAU_TRON, lechChop: 1.7, hong: 1.5, ao: 0xb8566a, vien: 0x8d3c50, dai: 0x3d5a80, quan: 0x2d2a33, gau: 0x3a3641, kieuAo: 'cham', tay: 'dai', chanTran: true, hoaTai: 1, khan: 'cham', mauKhan: 0x6b2f45, mauKhan2: 0x823b55, toc: 0x1c1716 },
  k3: { ...XUA, ten: 'Khach3', cao: 1.02, da: '#c98a5c', mi: 0xbb7d52, mui: 0xc07050, coMui: [1.25, 1, 1.5], may: 1.7, coMat: 0.92, dau: DAU_VUONG, rauLun: 1, lechChop: 2.9, ao: 0x4d6d94, vien: 0x35506f, dai: 0xc98b3a, quan: 0x463c33, gau: 0x54493f, kieuAo: 'nau', tay: 'xan', quanLung: true, chanTran: true, khan: 'riu', mauKhan: 0xa8482f, mauKhan2: 0x8c3a25 },
  k4: { ...XUA, ten: 'Khach4', cao: 0.94, da: '#e5b088', mi: 0xd9a27a, dau: DAU_TRON, lechChop: 0.9, ao: 0x3a4680, vien: 0x5870b8, dai: null, quan: 0x22273c, gau: 0x2c3350, kieuAo: 'cham', tay: 'dai', chanTran: true, hoaTai: 1, khan: 'cham', mauKhan: 0x2a3563, mauKhan2: 0x35437a, toc: 0x1c1716, vongBac: 1 },
};
for (const v of Object.values(VAI)) if (v.dai === undefined && v.kieuAo) v.dai = null;
