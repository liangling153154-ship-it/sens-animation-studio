/** Kéo giãn chiều sâu lòng hang lúc vẽ hình, để hang trông hun hút (ý người dùng 27/12/2026: "cho cảm giác hang sâu hơn mới đc").
 *  Mọi thứ phía đông GIAN.x0 bị đẩy xa thêm k0 lần, phía tây GIAN.x1 thêm k1 lần; đoạn giữa (chỗ nhân vật) giữ nguyên. Mô hình không đổi, k0 = k1 = 0 là như cũ.
 *  Nạp file này TRƯỚC lần vẽ đầu tiên. */
import * as THREE from 'three'; import '/canh-ngoc-con/src/khi-troi.mjs';
export const GIAN = { x0: 0, k0: 0, x1: 0, k1: 0 };
export const gianX = (x) => x + GIAN.k0 * Math.max(0, x - GIAN.x0) - GIAN.k1 * Math.max(0, GIAN.x1 - x);
const K = THREE.ShaderChunk; K.fog_pars_vertex += '\n#ifdef USE_FOG\n\tstruct Gian { float x0; float k0; float x1; float k1; }; uniform Gian uGian;\n#endif';
K.project_vertex += '\n#ifdef USE_FOG\n\t{ float gx = ( inverse( viewMatrix ) * mvPosition ).x, gd = uGian.k0 * max( 0., gx - uGian.x0 ) - uGian.k1 * max( 0., uGian.x1 - gx ); mvPosition.xyz += viewMatrix[ 0 ].xyz * gd; gl_Position = projectionMatrix * mvPosition; }\n#endif';
for (const s of Object.values(THREE.ShaderLib)) if (s.uniforms?.fogColor) s.uniforms.uGian = { value: GIAN };
