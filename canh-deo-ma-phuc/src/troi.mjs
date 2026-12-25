/** Trời xanh mây trắng, nắng, sương xa và bóng đổ hai tầng (gần thì nét, xa thì rộng). 1 đơn vị = 1 mét. */
import { THREE, C, V3 } from '/tap-2-mac-kham/src/do-canh.mjs';

const L2 = new V3(0.72, 0.62, 0.30).normalize(); // hướng nắng: từ bên phải, hơi sau lưng người nhìn về đèo, rọi thẳng vào vách đá
export const NANG = L2;

// ==================== BÓNG ĐỔ HAI TẦNG ====================
// Đèn thứ nhất chỉ chiếu vùng quanh chỗ diễn (bóng nét), đèn thứ hai chiếu phần còn lại của thung lũng.
{ const k = 'lights_fragment_begin', s = THREE.ShaderChunk[k], moc = 'directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;'; if (!s.includes(moc)) throw new Error('bản three khác, không chèn được bóng hai tầng');
  THREE.ShaderChunk[k] = s.replace(moc, `${moc}
		#if UNROLLED_LOOP_INDEX < 2 && NUM_DIR_LIGHT_SHADOWS > 1
		{ vec3 bc = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; vec2 bm2 = abs( bc.xy - 0.5 ); float bg = ( 1.0 - smoothstep( 0.43, 0.49, max( bm2.x, bm2.y ) ) ) * step( 0.0, bc.z ) * step( bc.z, 1.0 ); directLight.color *= ( UNROLLED_LOOP_INDEX == 0 ) ? bg : 1.0 - bg; }
		#endif`); }

// ==================== TRỜI ====================
/** Các cụm mây: [phương vị, độ cao, nửa rộng, nửa cao] tính bằng độ; phương vị 0 là hướng đèo, dương là bên phải. */
const MAY = [[-9, 30, 15, 8.5], [-1, 25.5, 9, 6], [-16, 24.5, 7, 4], [19, 32, 13, 10.5], [28, 25, 12, 8], [9, 17.5, 12, 3.6], [24, 16, 13, 4], [-4, 15.5, 7, 2.6], [3, 48, 9, 3.6], [-24, 45, 11, 5], [33, 46, 12, 5], [47, 30, 14, 9], [66, 24, 15, 7], [88, 34, 16, 9], [108, 22, 14, 6], [128, 31, 15, 9], [151, 23, 14, 7], [172, 33, 15, 8], [193, 24, 13, 6], [214, 34, 15, 9], [236, 22, 14, 6], [-45, 36, 14, 8], [-66, 26, 15, 7], [-88, 38, 15, 9]];
export const GLSL_TROI = `
uniform vec3 tA, tB, tC, tBong; uniform vec4 tMay[${MAY.length}]; uniform float tGio;
float tb(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float tv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(tb(i), tb(i + vec2(1, 0)), f.x), mix(tb(i + vec2(0, 1)), tb(i + vec2(1, 1)), f.x), f.y); }
float tf(vec2 p){ float s = 0., k = .5; for (int i = 0; i < 6; i++) { s += k * abs(2. * tv(p) - 1.); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; k *= .52; } return s; }
float tDay(vec2 q){ float m = 0.; for (int i = 0; i < ${MAY.length}; i++) { vec4 b = tMay[i]; vec2 d = q - b.xy; d.x = (mod(d.x + 180., 360.) - 180.) * cos(radians(q.y)); d /= b.zw; if (d.y < 0.) d.y *= 1.9; m = max(m, 1. - dot(d, d)); } vec2 p = vec2((mod(q.x + 180., 360.) - 180.) * cos(radians(q.y)), q.y) * .105; p += .45 * vec2(tv(p * 1.2 + 4.), tv(p * 1.2 + 19.)); return m * .8 + (tf(p) - .36) * 1.5; }
vec3 mauTroi(vec3 d){ float h = d.y; vec3 m = mix(tC, tB, smoothstep(-.02, .30, h)); m = mix(m, tA, smoothstep(.22, .86, h));
  vec2 q = vec2(degrees(atan(d.x, -d.z)) + tGio, degrees(asin(clamp(d.y, -1., 1.)))); float n = tDay(q), a = smoothstep(.03, .30, n); if (a <= 0.) return m;
  float tren = tDay(q + vec2(2.2, 3.4)), day = clamp(.60 + (n - tren) * .95 - .30 * smoothstep(.35, 1.1, n), 0., 1.); vec3 c = mix(tBong, vec3(1.), day); c = mix(c, m, .30 * (1. - smoothstep(.10, .34, h)));
  return mix(m, c, a * .97); }
`;
export const U_TROI = { tA: { value: C('#2f86d6') }, tB: { value: C('#86c2f1') }, tC: { value: C('#eaf4f4') }, tBong: { value: C('#b9d3e6') }, tMay: { value: MAY.map((m) => new THREE.Vector4(...m)) }, tGio: { value: 0 } };

/** Sân khấu ngoài trời: vòm trời đi theo máy quay, sương xa, nắng hai tầng bóng, ánh trời và ánh đất. */
export function sanKhau() {
  const S = new THREE.Scene(); S.fog = new THREE.Fog(0xcfe3ee, 90, 1500);
  const vom = new THREE.Mesh(new THREE.SphereGeometry(1000, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, uniforms: U_TROI, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 v; ${GLSL_TROI} void main(){ gl_FragColor = vec4(mauTroi(normalize(v)), 1.);
#include <colorspace_fragment>
}` })); vom.renderOrder = -10; vom.frustumCulled = false; S.add(vom);
  const den = (co, r, xa, nb, b) => { const d = new THREE.DirectionalLight(0xfff0d2, 2.85), c = d.shadow.camera; d.castShadow = true; d.shadow.mapSize.set(co, co); d.shadow.normalBias = nb; d.shadow.bias = b; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: xa }); S.add(d, d.target); return d; };
  const gan = den(4096, 17, 120, 0.008, -0.00012), xa = den(4096, 215, 760, 0.35, -0.0006), bu = new THREE.DirectionalLight(0xbcd9f4, 0.55); bu.position.set(-6, 5, 7); S.add(bu, bu.target, new THREE.HemisphereLight(0xd6e8fb, 0x9a8350, 1.6));
  xa.shadow.autoUpdate = false;
  return { S, vom, gan, xa, bu,
    /** Bóng nét quanh điểm p (nửa bề r mét). */
    ganQuanh(p, r = 17) { gan.target.position.set(...p); gan.position.copy(gan.target.position).addScaledVector(L2, 60); Object.assign(gan.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); gan.shadow.camera.updateProjectionMatrix(); gan.target.updateMatrixWorld(); },
    xaQuanh(p, r = 215) { xa.target.position.set(...p); xa.position.copy(xa.target.position).addScaledVector(L2, 420); Object.assign(xa.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); xa.shadow.camera.updateProjectionMatrix(); xa.target.updateMatrixWorld(); xa.shadow.needsUpdate = true; } };
}
