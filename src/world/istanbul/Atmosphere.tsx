import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial } from 'three'
import { useJejak } from '../../store/useJejak'
import type { Quality } from '../../lib/motion'
import { track } from '../resources'
import { useWaterClock } from '../water'
import { rng } from './geometry'

/** Jumlah elemen atmosfer per tier (Low tanpa kabut dan camar). */
export const ISTANBUL_ATMOSPHERE: Record<Quality, { gulls: number; mist: number }> = {
  ultra: { gulls: 40, mist: 3 },
  high: { gulls: 24, mist: 2 },
  medium: { gulls: 10, mist: 1 },
  low: { gulls: 0, mist: 0 },
}

const MIST_FRAG = /* glsl */ `
  uniform float uTime; uniform float uSpeed; uniform float uAlpha; uniform vec3 uColor;
  varying vec2 vUv;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    vec2 p = vUv * vec2(18.0, 14.0) + vec2(uTime * uSpeed, uTime * uSpeed * 0.4);
    float f = n(p) * 0.55 + n(p * 2.1 + 7.0) * 0.3 + n(p * 4.3 + 3.0) * 0.15;
    float edge = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.8, vUv.y);
    gl_FragColor = vec4(uColor, smoothstep(0.3, 0.85, f) * edge * uAlpha);
  }
`
const MIST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

/** Kabut pagi: lapisan datar rendah di atas air, bergeser pelan. Pekat di awal dunia, menipis menjelang senja (uMist dari input.t lewat uAlpha). */
function Mist({ layers }: { layers: number }) {
  const geo = useMemo(() => track(new PlaneGeometry(150, 130).rotateX(-Math.PI / 2)), [])
  const mats = useMemo(
    () =>
      Array.from({ length: layers }, (_, i) =>
        track(
          new ShaderMaterial({
            vertexShader: MIST_VERT,
            fragmentShader: MIST_FRAG,
            transparent: true,
            depthWrite: false,
            side: DoubleSide,
            uniforms: { uTime: { value: 0 }, uSpeed: { value: 0.03 + i * 0.015 }, uAlpha: { value: 0.2 - i * 0.05 }, uColor: { value: new Color('#dfe6ee') } },
          }),
        ),
      ),
    [layers],
  )
  useEffect(() => () => { geo.dispose(); mats.forEach((m) => m.dispose()) }, [geo, mats])
  const still = useJejak((s) => s.reducedMotion)
  useFrame(({ clock }) => mats.forEach((m) => (m.uniforms.uTime.value = still ? 0 : clock.elapsedTime)))
  return (
    <>
      {mats.map((m, i) => (
        <mesh key={i} geometry={geo} material={m} position={[-5, 0.18 + i * 0.32, 8]} frustumCulled={false} renderOrder={2 + i} />
      ))}
    </>
  )
}

const dummy = new Object3D()

/** Camar: bentuk V sederhana (dua segitiga) yang berputar melingkar di atas air dan kepakannya diatur lewat skala sayap. */
function Gulls({ count }: { count: number }) {
  const mesh = useRef<InstancedMesh>(null)
  const geo = useMemo(() => {
    const g = track(new BufferGeometry())
    // dua sayap: titik tubuh (0,0,0), ujung sayap kiri/kanan sedikit ke atas dan ke belakang
    g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0.08, -0.5, 0.06, -0.12, 0, 0, -0.1, 0, 0, 0.08, 0, 0, -0.1, 0.5, 0.06, -0.12]), 3))
    g.computeVertexNormals()
    return g
  }, [])
  const mat = useMemo(() => track(new MeshBasicMaterial({ color: '#f4f1ea', side: DoubleSide })), [])
  const seeds = useMemo(() => {
    const r = rng(77)
    return Array.from({ length: count }, () => ({ rad: 3 + r() * 14, h: 3 + r() * 6, sp: 0.15 + r() * 0.2, ph: r() * 6.28, cx: -4 + (r() - 0.5) * 14, cz: 6 + (r() - 0.5) * 12, size: 0.5 + r() * 0.35, fl: 5 + r() * 3 }))
  }, [count])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  const still = useJejak((s) => s.reducedMotion)
  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const t = still ? 0 : clock.elapsedTime
    seeds.forEach((s, i) => {
      const a = s.ph + t * s.sp
      dummy.position.set(s.cx + Math.cos(a) * s.rad, s.h + Math.sin(t * 0.4 + s.ph) * 0.4, s.cz + Math.sin(a) * s.rad)
      dummy.rotation.set(0, -a, Math.sin(t * s.fl + s.ph) * 0.35)
      dummy.scale.set(s.size, s.size * (0.6 + 0.4 * Math.sin(t * s.fl + s.ph)), s.size)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[geo, mat, Math.max(1, count)]} frustumCulled={false} />
}

/** Atmosfer Istanbul: kabut pagi di atas air, camar, dan riak air. Jumlah menurut tier. */
export function IstanbulAtmosphere() {
  const quality = useJejak((s) => s.quality)
  const b = ISTANBUL_ATMOSPHERE[quality]
  const reduced = useJejak((s) => s.reducedMotion)
  useWaterClock(reduced)
  return (
    <>
      {b.mist > 0 && <Mist layers={b.mist} />}
      {b.gulls > 0 && <Gulls count={b.gulls} />}
    </>
  )
}
