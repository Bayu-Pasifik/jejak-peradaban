import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial } from 'three'
import { WORLDS, WORLD_COUNT } from '../lib/worlds'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'
import { portalStrength } from './locate'

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0); // layar penuh, tanpa matriks
}`

const fragment = /* glsl */ `
uniform float uStrength;   // 0..1 kekuatan portal
uniform float uTime;
uniform float uAspect;
uniform vec3 uColorA;      // warna tepi (emas)
uniform vec3 uColorB;      // warna dunia tujuan
uniform float uSimple;     // 1 = hanya pudar (reduced motion)
uniform float uMotif;      // 0..10, menurut dunia tujuan (1..11)
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}
const float TAU = 6.28318530718;

// Tiap motif mengembalikan (rgb, cover). p = koordinat berpusat dengan rasio layar, s = kekuatan.
// 0: fajar berbintang (menuju Wahyu dan Madinah)
vec4 dawn(vec2 p, float s) {
  float y = vUv.y;
  float cover = smoothstep(0.0, 0.14, s * 1.35 - (1.0 - y) + (fbm(p * 3.0) - 0.5) * 0.12);
  vec3 col = mix(vec3(1.0, 0.62, 0.3), vec3(0.03, 0.05, 0.16), smoothstep(0.1, 0.85, y));
  float star = step(0.9965, hash(floor(vec2(vUv.x * uAspect, y) * 230.0))) * smoothstep(0.35, 0.9, y);
  return vec4(col + star * vec3(1.0, 0.95, 0.8), cover);
}
// 1: debu keemasan (menuju Khulafaur Rasyidin dan Umayyah)
vec4 dust(vec2 p, float s) {
  float n = fbm(p * 2.4 + vec2(uTime * 0.06, -uTime * 0.03));
  float cover = smoothstep(0.0, 0.2, s * 1.3 - n);
  return vec4(mix(vec3(0.79, 0.64, 0.36), vec3(0.93, 0.83, 0.62), n), cover);
}
// 2: kabut berlapis, senja (menuju Baghdad)
vec4 fogBands(vec2 p, float s) {
  float n = fbm(vec2(p.x * 1.3 + uTime * 0.04, p.y * 5.0));
  float cover = smoothstep(0.0, 0.2, s * 1.35 - n * 0.85 - abs(p.y) * 0.2);
  return vec4(mix(vec3(0.42, 0.3, 0.42), vec3(0.85, 0.6, 0.45), n), cover);
}
// 3: lengkung merah-putih (menuju Cordoba)
vec4 arches(vec2 p, float s) {
  float x = vUv.x * uAspect * 3.2;
  float local = fract(x) - 0.5;
  float h = 1.0 - 3.2 * local * local;                     // atap lengkung parabola
  float edgeLine = s * 1.25 * max(h, 0.0);
  float cover = smoothstep(0.0, 0.03, edgeLine - vUv.y);
  vec3 col = mod(floor(x) + floor(vUv.y * 9.0 * 0.0), 2.0) < 1.0 ? vec3(0.66, 0.27, 0.23) : vec3(0.93, 0.89, 0.8);
  col = mix(col, vec3(0.93, 0.89, 0.8), step(0.5, fract(vUv.y * 14.0)) * 0.12);
  return vec4(col, cover);
}
// 4: riak air (menuju Kairo dan Fez)
vec4 ripples(vec2 p, float s) {
  float d = length(p);
  float ring = sin(d * 42.0 - uTime * 3.0);
  float cover = smoothstep(0.0, 0.1, s * 1.5 - d + ring * 0.012 + (fbm(p * 4.0) - 0.5) * 0.08);
  vec3 col = mix(vec3(0.15, 0.36, 0.5), vec3(0.75, 0.9, 0.97), smoothstep(0.5, 1.0, ring * 0.5 + 0.5) * 0.45);
  return vec4(col, cover);
}
// 5: ubin turkuaz membesar (menuju Samarkand)
vec4 tiles(vec2 p, float s) {
  float zoom = 2.6 + (1.0 - s) * 3.0;
  vec2 q = p * zoom;
  float ang = atan(q.y, q.x), r = length(q);
  ang = abs(mod(ang, TAU / 8.0) - TAU / 16.0);
  vec2 k = r * vec2(cos(ang), sin(ang)) * 1.6;
  vec2 g = abs(fract(k) - 0.5);
  float line = smoothstep(0.045, 0.0, min(g.x, g.y));
  float chk = mod(floor(k.x) + floor(k.y), 2.0);
  vec3 col = mix(vec3(0.1, 0.55, 0.62), vec3(0.12, 0.23, 0.4), chk);
  col = mix(col, vec3(0.85, 0.7, 0.35), line);
  float cover = smoothstep(0.0, 0.1, s * 1.5 - length(p) + (noise(p * 5.0) - 0.5) * 0.12);
  return vec4(col, cover);
}
// 6: kabut selat pagi (menuju Istanbul)
vec4 mist(vec2 p, float s) {
  float cover = smoothstep(0.0, 0.3, s * 1.55 - (vUv.y * 0.7 + fbm(p * 2.2 + uTime * 0.03) * 0.55));
  return vec4(mix(vec3(0.55, 0.62, 0.7), vec3(0.82, 0.86, 0.9), vUv.y), cover);
}
// 7: mozaik geometris terisi acak (menuju Isfahan dan Agra)
vec4 mosaic(vec2 p, float s) {
  vec2 g = p * 7.0;
  vec2 id = floor(g), f = fract(g);
  float h = hash(id);
  float cover = step(h, s * 1.15);
  float bevel = smoothstep(0.0, 0.1, min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)));
  vec3 pal = h < 0.33 ? vec3(0.1, 0.4, 0.5) : (h < 0.66 ? vec3(0.85, 0.7, 0.35) : vec3(0.93, 0.92, 0.87));
  return vec4(pal * (0.55 + 0.45 * bevel), cover);
}
// 8: pita ombak laut (menuju Nusantara)
vec4 waves(vec2 p, float s) {
  float w = sin(vUv.x * uAspect * 6.0 + uTime * 0.8) * 0.04 + sin(vUv.x * uAspect * 13.0 - uTime * 0.5) * 0.02;
  float v = s * 1.25 - (vUv.y + w);
  float cover = smoothstep(0.0, 0.03, v);
  vec3 col = mix(vec3(0.12, 0.45, 0.5), vec3(0.2, 0.6, 0.55), vUv.y);
  col = mix(col, vec3(0.9, 0.95, 0.92), smoothstep(0.05, 0.0, abs(v)) * 0.8);
  return vec4(col, cover);
}
// 9: butiran sepia (menuju Pembaharuan dan Kemerdekaan)
vec4 grain(vec2 p, float s) {
  float h = hash(vUv * vec2(uAspect, 1.0) * 700.0 + floor(uTime * 12.0));
  float cover = step(h, smoothstep(0.0, 1.0, s * 1.1));
  return vec4(mix(vec3(0.23, 0.17, 0.11), vec3(0.62, 0.5, 0.36), hash(vUv * 90.0)), cover);
}
// 10: kisi digital (menuju Dunia Hari Ini)
vec4 digital(vec2 p, float s) {
  vec2 g = vec2(vUv.x * uAspect, vUv.y) * 26.0;
  float h = hash(floor(g));
  float t = s * 1.15;
  float cover = step(h, t);
  float edge = cover - step(h, t - 0.14);
  return vec4(mix(vec3(0.08, 0.13, 0.22), vec3(0.35, 0.65, 1.0), edge), cover);
}

void main() {
  if (uStrength <= 0.001) discard;
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  if (uSimple > 0.5) {
    gl_FragColor = vec4(mix(uColorB, uColorA, 0.35), uStrength);
    return;
  }
  int m = int(uMotif + 0.5);
  vec4 r;
  if (m == 0) r = dawn(p, uStrength);
  else if (m == 1) r = dust(p, uStrength);
  else if (m == 2) r = fogBands(p, uStrength);
  else if (m == 3) r = arches(p, uStrength);
  else if (m == 4) r = ripples(p, uStrength);
  else if (m == 5) r = tiles(p, uStrength);
  else if (m == 6) r = mist(p, uStrength);
  else if (m == 7) r = mosaic(p, uStrength);
  else if (m == 8) r = waves(p, uStrength);
  else if (m == 9) r = grain(p, uStrength);
  else r = digital(p, uStrength);
  float rim = r.a * (1.0 - r.a) * 4.0;               // tepi lembut menyala
  vec3 col = mix(r.rgb, uColorB, 0.18) + rim * 0.25 * uColorA;
  gl_FragColor = vec4(col, r.a);
}`

/** Overlay portal: menutup tepat di batas dunia (saat dunia aktif berganti) lalu membuka ke dunia berikutnya. */
export function PortalTransition() {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uStrength: { value: 0 },
          uTime: { value: 0 },
          uAspect: { value: 1 },
          uColorA: { value: new Color('#c9a45c') },
          uColorB: { value: new Color('#0e0b08') },
          uSimple: { value: useJejak.getState().reducedMotion ? 1 : 0 },
          uMotif: { value: 0 },
        },
      }),
    [],
  )
  useFrame(({ size, clock }) => {
    const s = portalStrength(input.smooth)
    input.portal = s
    mat.uniforms.uStrength.value = s
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uSimple.value = useJejak.getState().reducedMotion ? 1 : 0
    mat.uniforms.uAspect.value = size.width / size.height
    // warna tujuan = langit dunia yang akan/baru dimasuki
    const k = Math.min(WORLD_COUNT - 1, Math.round(input.smooth * WORLD_COUNT))
    mat.uniforms.uColorB.value.set(WORLDS[k].sky)
    mat.uniforms.uMotif.value = Math.max(0, k - 1) // transisi menuju dunia k memakai motif k-1
  })
  return (
    <mesh frustumCulled={false} renderOrder={999} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
