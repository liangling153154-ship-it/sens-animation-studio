/** Không khí Ngọc Côn: trời, nắng, lớp lam xa và sương vắt ngang chân núi. Phải nạp trước khi vẽ lần đầu.
 *  const SK = sanKhauNgocCon('som');  SK.doi('binhminh');  // 'som' nắng sớm, 'binhminh' mặt trời mọc, 'nang' trưa nắng xanh */
import { THREE, V3, sin, cos, PI } from '/tap-2-mac-kham/src/do-canh.mjs'; import { sanKhau } from '/canh-deo-ma-phuc/src/troi.mjs';
/** 7 vec4 dùng chung cho mọi vật liệu: 0 chân trời xa nắng + độ dày lam; 1 chân trời phía nắng + trần lam; 2 hướng nắng + độ đặc sương; 3 màu sương + bề dày; 4 màu lam + bắt đầu; 5 bật, vẽ vào gương, giờ, quầng nắng; 6 đỉnh trời + mây */
export const KHI = new Float32Array(28);
export const GLSL_KHI = `uniform vec4 uKhi[7];
float kB(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float kV(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(kB(i), kB(i + vec2(1, 0)), f.x), mix(kB(i + vec2(0, 1)), kB(i + vec2(1, 1)), f.x), f.y); }
float kF(vec2 p){ return kV(p) * .55 + kV(p * 2.03 + 7.1) * .3 + kV(p * 4.1 + 3.7) * .15; }
vec3 kChan(vec3 v){ float s = max(dot(normalize(v.xz + 1e-5), normalize(uKhi[2].xz)), 0.); return mix(uKhi[0].rgb, uKhi[1].rgb, s * s * s); }
vec3 kKhi(vec3 c, vec3 W, vec3 M){ vec3 t = W - M; float d = length(t); vec3 v = t / d; float a = 1. - exp(-max(d - uKhi[4].w, 0.) / uKhi[0].w); vec3 ch = kChan(v), lam = mix(uKhi[4].rgb, ch, smoothstep(.45, 1., a)), sg = mix(uKhi[3].rgb, ch, .45);
  float H = uKhi[3].w, y0 = M.y, y1 = max(W.y, -2.), dy = y0 - y1, I = abs(dy) < .5 ? exp(-y1 / H) : H * (exp(-y1 / H) - exp(-y0 / H)) / dy, n = kF(W.xz * .0021 + vec2(uKhi[5].z * .004, W.y * .006)); float m = 1. - exp(-I * max(d - 650., 0.) * uKhi[2].w * smoothstep(.34, .62, n));
  if (uKhi[5].y > .5) { lam = pow(lam, vec3(2.2)); sg = pow(sg, vec3(2.2)); } return mix(mix(c, lam, a * uKhi[1].w), sg, m * .92); }
`;
{ const K = THREE.ShaderChunk; K.fog_pars_vertex = '#ifdef USE_FOG\n\tvarying float vFogDepth; varying vec3 vKhi;\n#endif'; K.fog_vertex = '#ifdef USE_FOG\n\tvFogDepth = - mvPosition.z; vKhi = ( inverse( viewMatrix ) * mvPosition ).xyz;\n#endif';
  K.fog_pars_fragment = `#ifdef USE_FOG\n\tuniform vec3 fogColor; varying float vFogDepth; varying vec3 vKhi; uniform float fogNear; uniform float fogFar;\n${GLSL_KHI}\n#endif`;
  K.fog_fragment = '#ifdef USE_FOG\n\tif ( uKhi[5].x > .5 ) gl_FragColor.rgb = kKhi( gl_FragColor.rgb, vKhi, cameraPosition ); else gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( fogNear, fogFar, vFogDepth ) );\n#endif';
  for (const s of Object.values(THREE.ShaderLib)) if (s.uniforms?.fogColor) s.uniforms.uKhi = { value: KHI }; }
/** hướng nắng (độ), cao (độ), màu; mọi màu trời và sương ghi theo màu nhìn thấy trên màn hình. */
export const TROI = {
  som: { huong: 58, cao: 33, nang: 0xffe2b0, manh: 3.7, mayMau: 0xfff6e6, mayBong: 0xe6f0fa, xaNang: 0xc4ddf3, gan: 0xfff0d6, dinh: 0x62aeee, lam: 0x5f9dd4, day: 2050, tu: 380, tran: 0.95, suong: 0xfbf8f0, dac: 0.0046, Hs: 30, quang: 0.6, may: 0.0, hTren: 0xcfe4fb, hDuoi: 0x7f9a58, hManh: 1.75, bu: 0xffe9d2, buManh: 0.8, phoi: 1.08 },
  binhminh: { mayMau: 0xffb878, mayBong: 0xf6a994, huong: 108.5, cao: 7, nang: 0xffa04a, manh: 3.9, xaNang: 0xf0b98e, gan: 0xffae45, dinh: 0x86a6d6, lam: 0x7a78a0, day: 1700, tu: 220, tran: 0.95, suong: 0xffdcb0, dac: 0.0060, Hs: 32, quang: 1, may: 0.0, hTren: 0xf0c6b4, hDuoi: 0x6f7350, hManh: 1.55, bu: 0xffc9a0, buManh: 0.65, phoi: 1.05 },
  nang: { mayMau: 0xffffff, mayBong: 0xcfe0f0, huong: 230, cao: 48, nang: 0xfff0d2, manh: 3.0, xaNang: 0xd9ebf6, gan: 0xf3f7f6, dinh: 0x3f97e0, lam: 0x93c0e0, day: 4200, tu: 600, tran: 0.88, suong: 0xffffff, dac: 0.0005, Hs: 24, quang: 0.2, may: 0, hTren: 0xd6e8fb, hDuoi: 0x8f9a58, hManh: 1.6, bu: 0xbcd9f4, buManh: 0.5, phoi: 1.05 },
};
/** Vật liệu mây, đổi màu theo trời. */
export const VL_MAY = new THREE.MeshLambertMaterial({ fog: false, emissiveIntensity: 1 });
const ghi = (i, h, w) => { KHI[i * 4] = ((h >> 16) & 255) / 255; KHI[i * 4 + 1] = ((h >> 8) & 255) / 255; KHI[i * 4 + 2] = (h & 255) / 255; KHI[i * 4 + 3] = w; };
export function sanKhauNgocCon(ten = 'som') {
  const SK = sanKhau(), { S } = SK; S.remove(SK.vom); const hemi = S.children.find((o) => o.isHemisphereLight), nang = new V3(); S.fog = new THREE.Fog(0xdfe9ee, 420, 4700);
  const vom = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, uniforms: { uKhi: { value: KHI } }, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }', fragmentShader: `varying vec3 v; ${GLSL_KHI}
void main(){ vec3 d = normalize(v), L = uKhi[2].xyz; float h = max(d.y, 0.), g = max(dot(d, L), 0.); vec3 c = mix(kChan(d), uKhi[6].rgb, smoothstep(.02, .78, pow(h, .8)));
  float az = atan(d.x, -d.z); vec2 q = vec2(az * 2.6 + uKhi[5].z * .003, h * 8.5); float n = kF(q + .5 * vec2(kV(q * 1.7), kV(q * 1.7 + 9.))), n2 = kF(q + vec2(.10, .22) + .5 * vec2(kV(q * 1.7), kV(q * 1.7 + 9.))), a = smoothstep(.53, .66, n) * smoothstep(.05, .16, h) * (1. - smoothstep(.45, .85, h)) * uKhi[6].w;
  vec3 may = mix(mix(uKhi[4].rgb, vec3(1.), .62), mix(vec3(1.), uKhi[1].rgb, .35), clamp(.55 + (n - n2) * 5., 0., 1.)); c = mix(c, may, a * .85);
  c = mix(c, uKhi[1].rgb * .6 + .4, uKhi[5].w * pow(g, 14.) * .5); c = mix(c, vec3(1., .95, .80), uKhi[5].w * clamp(pow(g, 130.) * .8, 0., 1.)); c = mix(c, vec3(1., .97, .86), smoothstep(.99962, .99972, g) * step(.9, uKhi[5].w));
  gl_FragColor = vec4(pow(min(c, 1.), vec3(2.2)), 1.);
#include <colorspace_fragment>
}` })); vom.renderOrder = -10; vom.frustumCulled = false; vom.name = 'vom-troi'; S.add(vom);
  const kq = { ...SK, vom, hemi, nang, phoi: 1, doi(t) { const o = typeof t === 'string' ? TROI[t] : t, b = (o.huong * PI) / 180, e = (o.cao * PI) / 180; nang.set(sin(b) * cos(e), sin(e), -cos(b) * cos(e)); ghi(0, o.xaNang, o.day); ghi(1, o.gan, o.tran); ghi(3, o.suong, o.Hs); ghi(4, o.lam, o.tu); ghi(6, o.dinh, o.may); KHI.set([nang.x, nang.y, nang.z, o.dac], 8); KHI[20] = 1; KHI[23] = o.quang; for (const d of [SK.gan, SK.xa]) { d.color.set(o.nang); d.intensity = o.manh; } hemi.color.set(o.hTren); hemi.groundColor.set(o.hDuoi); hemi.intensity = o.hManh; SK.bu.color.set(o.bu); SK.bu.intensity = o.buManh; kq.phoi = o.phoi; VL_MAY.emissive.set(o.mayBong); VL_MAY.color.set(o.mayMau).multiplyScalar(0.42); return kq; },
    gio(t) { KHI[22] = t; } };
  return kq.doi(ten);
}
