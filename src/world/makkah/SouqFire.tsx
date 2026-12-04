import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial } from 'three'
import { useJejak } from '../../store/useJejak'
import type { Quality } from '../../lib/motion'
import { track } from '../resources'
import { MAKKAH_SCALE, SOUQ_AT, toGltf } from './geometry'

/**
 * Api unggun di tempat singgah kafilah: asap naik, melebar, memudar, dan hanyut searah angin lembah, ditambah bara dan cahaya api yang berkedip.
 * Letak diambil dari lahan abu `SqAbu` di souq_LOD0.glb (pusat kira-kira (-1,0,-7,5) m dalam koordinat lokal berkas). Tanpa manusia atau hewan.
 */
const ASH = [-1.0, 0.04, -7.5] as const
const p = toGltf(SOUQ_AT.x, SOUQ_AT.y, SOUQ_AT.z)
export const FIRE_POS: [number, number, number] = [(p[0] + ASH[0]) * MAKKAH_SCALE, (p[1] + ASH[1]) * MAKKAH_SCALE, (p[2] + ASH[2]) * MAKKAH_SCALE]

const COUNT: Record<Quality, { smoke: number; embers: number }> = {
  ultra: { smoke: 56, embers: 14 },
  high: { smoke: 40, embers: 10 },
  medium: { smoke: 24, embers: 6 },
  low: { smoke: 12, embers: 0 },
}

const SMOKE_VERT = /* glsl */ `
  uniform float uTime; uniform float uPx;
  attribute float aSeed; attribute vec2 aRnd;
  varying float vLife;
  void main() {
    float life = fract(aSeed + uTime * 0.085);
    vLife = life;
    vec3 p = vec3(0.0);
    p.y = life * 4.6;
    float spread = 0.08 + life * 0.7;
    p.x = aRnd.x * spread + life * life * 3.2 + sin(uTime * 0.7 + aSeed * 40.0 + life * 5.0) * 0.18 * life;
    p.z = aRnd.y * spread + sin(uTime * 0.5 + aSeed * 23.0 + life * 4.0) * 0.14 * life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(uPx * (0.35 + life * 1.9) / max(0.4, -mv.z), 1.0, 160.0);
    gl_Position = projectionMatrix * mv;
  }
`
const SMOKE_FRAG = /* glsl */ `
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * smoothstep(0.0, 0.08, vLife) * pow(1.0 - vLife, 1.6) * 0.3;
    vec3 c = mix(vec3(0.34, 0.31, 0.28), vec3(0.72, 0.68, 0.62), vLife);
    gl_FragColor = vec4(c, a);
  }
`
const EMBER_VERT = /* glsl */ `
  uniform float uTime; uniform float uPx;
  attribute float aSeed; attribute vec2 aRnd;
  varying float vA;
  void main() {
    float life = fract(aSeed + uTime * 0.28);
    vec3 p = vec3(aRnd.x * 0.25 + life * 1.6, life * 1.9, aRnd.y * 0.25 + sin(uTime * 3.0 + aSeed * 70.0) * 0.06);
    vA = smoothstep(0.0, 0.1, life) * (1.0 - life) * (0.6 + 0.4 * sin(uTime * 9.0 + aSeed * 90.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(uPx * 0.06 / max(0.4, -mv.z), 1.5, 8.0);
    gl_Position = projectionMatrix * mv;
  }
`
const EMBER_FRAG = /* glsl */ `
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vec3(3.0, 1.2, 0.35), smoothstep(0.5, 0.1, d) * vA);
  }
`
const GLOW_VERT = /* glsl */ `
  uniform float uPx; uniform float uTime;
  void main() {
    vec4 mv = modelViewMatrix * vec4(0.0, 0.12, 0.0, 1.0);
    float f = 0.85 + 0.15 * sin(uTime * 11.0) * sin(uTime * 7.3 + 1.0);
    gl_PointSize = clamp(uPx * 1.6 * f / max(0.4, -mv.z), 2.0, 120.0);
    gl_Position = projectionMatrix * mv;
  }
`
const GLOW_FRAG = /* glsl */ `
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vec3(2.2, 0.9, 0.3), pow(smoothstep(0.5, 0.0, d), 2.0) * 0.55);
  }
`

function attrs(count: number, seed0: number) {
  let a = seed0
  const r = () => ((a = (a * 1664525 + 1013904223) | 0) >>> 0) / 4294967296
  const g = track(new BufferGeometry())
  const s = new Float32Array(count)
  const rn = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    s[i] = (i + r() * 0.5) / count
    rn[i * 2] = r() * 2 - 1
    rn[i * 2 + 1] = r() * 2 - 1
  }
  g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
  g.setAttribute('aSeed', new BufferAttribute(s, 1))
  g.setAttribute('aRnd', new BufferAttribute(rn, 2))
  return g
}

export function SouqFire() {
  const quality = useJejak((s) => s.quality)
  const reduced = useJejak((s) => s.reducedMotion)
  const c = COUNT[quality]
  const parts = useMemo(() => {
    const u = () => ({ uTime: { value: 0 }, uPx: { value: 900 } })
    const smoke = { geo: attrs(c.smoke, 4242), mat: track(new ShaderMaterial({ vertexShader: SMOKE_VERT, fragmentShader: SMOKE_FRAG, transparent: true, depthWrite: false, uniforms: u() })) }
    const embers = c.embers > 0 ? { geo: attrs(c.embers, 777), mat: track(new ShaderMaterial({ vertexShader: EMBER_VERT, fragmentShader: EMBER_FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u() })) } : null
    const glowGeo = track(new BufferGeometry())
    glowGeo.setAttribute('position', new BufferAttribute(new Float32Array(3), 3))
    const glow = { geo: glowGeo, mat: track(new ShaderMaterial({ vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u() })) }
    return { smoke, embers, glow }
  }, [c.smoke, c.embers])
  useEffect(
    () => () => {
      for (const x of [parts.smoke, parts.embers, parts.glow]) if (x) { x.geo.dispose(); x.mat.dispose() }
    },
    [parts],
  )
  useFrame(({ clock, size, gl }) => {
    const t = reduced ? 0 : clock.elapsedTime
    const px = size.height * gl.getPixelRatio() // diameter piksel = px * diameter dunia / jarak
    for (const x of [parts.smoke, parts.embers, parts.glow]) {
      if (!x) continue
      x.mat.uniforms.uTime.value = t
      x.mat.uniforms.uPx.value = px
    }
  })
  return (
    <group position={FIRE_POS}>
      <points geometry={parts.glow.geo} material={parts.glow.mat} frustumCulled={false} renderOrder={7} />
      <points geometry={parts.smoke.geo} material={parts.smoke.mat} frustumCulled={false} renderOrder={6} />
      {parts.embers && <points geometry={parts.embers.geo} material={parts.embers.mat} frustumCulled={false} renderOrder={8} />}
    </group>
  )
}
