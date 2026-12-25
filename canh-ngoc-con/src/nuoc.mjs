/** Mặt nước soi gương: vẽ cảnh lật ngược một lần rồi dùng cho cả sông, suối và ruộng ngập nước. */
import { THREE, V3 } from '/tap-2-mac-kham/src/do-canh.mjs'; import { KHI } from './khi-troi.mjs';
export function guong(y) {
  const rt = new THREE.WebGLRenderTarget(960, 960, { type: THREE.HalfFloatType }), vc = new THREE.PerspectiveCamera(), Mp = new THREE.Matrix4(), cat = [new THREE.Plane(new V3(0, 1, 0), -y - 0.05)], h = new V3(), len = new V3(), cu = new THREE.Vector2();
  const u = { fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 2 }, uKhi: { value: KHI }, tP: { value: rt.texture }, Mp: { value: Mp } };
  const vl = new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, toneMapped: false, uniforms: u, vertexShader: `uniform mat4 Mp; varying vec3 vW; varying vec4 vR;
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vR = Mp * w; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform sampler2D tP; varying vec3 vW; varying vec4 vR;
#include <common>
#include <fog_pars_fragment>
float cao(vec2 q, float t){ return kV(q * vec2(.32, .5) + t * vec2(.3, .5)) * .6 + kV(q * vec2(.9, 1.4) - t * vec2(.4, .8)) * .4; }
void main(){ float t = uKhi[5].z, d = distance(cameraPosition, vW), e = .25 + d * .003, gM = 1. / (1. + d * .0022), c0 = cao(vW.xz, t); vec2 g = vec2(cao(vW.xz + vec2(e, 0.), t) - c0, cao(vW.xz + vec2(0., e), t) - c0) / e * gM; vec3 V = normalize(cameraPosition - vW), N = normalize(vec3(-g.x * .16, 1., -g.y * .16));
  vec2 uv = vR.xy / vR.w + N.xz * vec2(.05, .16); vec3 R = vec3(0.); for (int i = 0; i < 5; i++) R += texture2D(tP, clamp(uv + vec2(0., (float(i) - 2. + kB(gl_FragCoord.xy) - .5) * .004), .002, .998)).rgb; R /= 5.;
  float F = .34 + .62 * pow(1. - max(dot(N, V), 0.), 1.6); vec3 sau = mix(vec3(.035, .20, .17), vec3(.10, .34, .27), kF(vW.xz * .03)); vec3 c = mix(sau, R, F);
  vec3 Hn = normalize(uKhi[2].xyz + V); float lap = kV(vW.xz * 1.1 + t * 1.3) * kV(vW.xz * 2.3 - t * 1.7); c += pow(uKhi[1].rgb, vec3(2.2)) * pow(max(dot(normalize(vec3(-g.x * .5, 1., -g.y * .5)), Hn), 0.), 60.) * smoothstep(.22, .55, lap) * 1.5 / (1. + d * .0006) * step(vW.y, 0.);
  gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
#include <fog_fragment>
}` });
  return { vl, /** Gọi ngay trước mỗi lần vẽ. */ ve(r, S, cam, giau) { r.getDrawingBufferSize(cu); const k = Math.min(1, 1100 / Math.max(cu.x, cu.y)); rt.setSize(Math.round(cu.x * k), Math.round(cu.y * k)); cam.updateMatrixWorld(); vc.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); cam.getWorldDirection(h); h.y *= -1; len.set(0, 1, 0).applyQuaternion(cam.quaternion); vc.up.set(len.x, -len.y, len.z); vc.lookAt(h.add(vc.position)); vc.near = cam.near; vc.far = cam.far; vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); vc.updateMatrixWorld(); Mp.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    const an = giau.filter((o) => o.visible); an.forEach((o) => { o.visible = false; }); const c = r.clippingPlanes; r.clippingPlanes = cat; KHI[21] = 1; r.setRenderTarget(rt); r.clear(); r.render(S, vc); r.setRenderTarget(null); KHI[21] = 0; r.clippingPlanes = c; an.forEach((o) => { o.visible = true; }); } };
}
