import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial } from 'three'
import { WORLDS, WORLD_COUNT } from '../lib/worlds'
import { input } from '../lib/input'
import { reducedMotion } from '../lib/motion'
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

void main() {
  if (uStrength <= 0.001) discard;
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float r = length(p);
  if (uSimple > 0.5) {
    gl_FragColor = vec4(mix(uColorB, uColorA, 0.35), uStrength);
    return;
  }
  float n = fbm(p * 3.2 + vec2(uTime * 0.08, -uTime * 0.05));
  // lubang lingkaran yang menutup ke tepi lalu membuka; tepi digoyang noise
  float reach = uStrength * 1.35;                 // jari-jari penutupan dari tepi menuju pusat
  float edgeDist = 0.95 - r + (n - 0.5) * 0.45;   // >0 di dekat pusat
  float cover = smoothstep(-0.05, 0.12, reach - edgeDist - 0.1);
  float rim = smoothstep(0.0, 0.18, cover) * (1.0 - smoothstep(0.55, 1.0, cover));
  vec3 col = mix(uColorB, uColorA, rim * 0.9 + (1.0 - uStrength) * 0.1);
  col += rim * 0.35 * vec3(1.0, 0.85, 0.5);       // cahaya tepi (memicu bloom)
  gl_FragColor = vec4(col, cover);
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
          uSimple: { value: reducedMotion ? 1 : 0 },
        },
      }),
    [],
  )
  useFrame(({ size, clock }) => {
    const s = portalStrength(input.smooth)
    input.portal = s
    mat.uniforms.uStrength.value = s
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uAspect.value = size.width / size.height
    // warna tujuan = langit dunia yang akan/baru dimasuki
    const k = Math.min(WORLD_COUNT - 1, Math.round(input.smooth * WORLD_COUNT))
    mat.uniforms.uColorB.value.set(WORLDS[k].sky)
  })
  return (
    <mesh frustumCulled={false} renderOrder={999} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
