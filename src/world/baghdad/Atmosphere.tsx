import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  Points,
  ShaderMaterial,
  SphereGeometry,
} from 'three'
import { useJejak } from '../../store/useJejak'
import type { Quality } from '../../lib/motion'
import { track } from '../resources'
import { RIVER_LENGTH, RIVER_WIDTH, buildLamps, buildSmokeSources, riverX, rng, toScene, type Lamp } from './geometry'

/** Jumlah elemen atmosfer per tier (Low tanpa asap dan kabut). */
export const ATMOSPHERE_BUDGET: Record<Quality, { lampGroups: Lamp['g'][]; smoke: number; mist: number }> = {
  ultra: { lampGroups: ['istana', 'gerbang', 'dermaga', 'jembatan', 'rumah'], smoke: 40, mist: 3 },
  high: { lampGroups: ['istana', 'gerbang', 'dermaga', 'jembatan', 'rumah'], smoke: 24, mist: 2 },
  medium: { lampGroups: ['istana', 'gerbang', 'dermaga', 'jembatan'], smoke: 8, mist: 1 },
  low: { lampGroups: ['istana', 'dermaga', 'jembatan'], smoke: 0, mist: 0 },
}

const dummy = new Object3D()

/** Lampu minyak: bola kecil berpijar (warna di atas 1, tanpa tone mapping) agar Bloom menangkapnya. Berkedip halus. */
function Lamps({ quality }: { quality: Quality }) {
  const mesh = useRef<InstancedMesh>(null)
  const lamps = useMemo(() => buildLamps().filter((l) => ATMOSPHERE_BUDGET[quality].lampGroups.includes(l.g)), [quality])
  const geo = useMemo(() => track(new SphereGeometry(1, 8, 6)), [])
  const mat = useMemo(() => {
    const m = track(new MeshBasicMaterial({ toneMapped: false }))
    m.color.setRGB(3.2, 1.2, 0.3)
    return m
  }, [])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  useEffect(() => {
    const m = mesh.current
    if (!m) return
    const r = rng(3)
    lamps.forEach((l, i) => {
      dummy.position.set(...l.p)
      const size = (l.g === 'rumah' ? 0.008 : 0.013) * (0.85 + r() * 0.3)
      dummy.scale.setScalar(size)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.count = lamps.length
    m.instanceMatrix.needsUpdate = true
  }, [lamps])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    mat.color.setRGB(3.2 + Math.sin(t * 7.1) * 0.3, 1.2 + Math.sin(t * 5.3 + 1) * 0.15, 0.3)
  })
  return <instancedMesh ref={mesh} args={[geo, mat, Math.max(1, lamps.length)]} frustumCulled={false} />
}

const SMOKE_VERT = /* glsl */ `
  uniform float uTime; uniform float uPx;
  attribute vec3 aOrigin; attribute float aSeed;
  varying float vLife;
  void main() {
    float life = fract(uTime * 0.045 + aSeed);
    vec3 p = aOrigin;
    p.y += life * 0.3;
    p.x += life * 0.09 + sin(life * 6.0 + aSeed * 40.0) * 0.012 * life;
    p.z += sin(life * 4.0 + aSeed * 17.0) * 0.012 * life;
    vLife = life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uPx * (0.04 + life * 0.16) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`
const SMOKE_FRAG = /* glsl */ `
  uniform vec3 uColor; varying float vLife;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d) * smoothstep(0.0, 0.12, vLife) * (1.0 - vLife) * 0.5;
    gl_FragColor = vec4(uColor, a);
  }
`

/** Asap dari cerobong rumah terpilih: partikel naik, melebar, memudar, tertiup sedikit ke timur. */
function Smoke({ count }: { count: number }) {
  const sources = useMemo(() => buildSmokeSources(count), [count])
  const PER = 14
  const { geo, mat } = useMemo(() => {
    const n = sources.length * PER
    const origin = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    const pos = new Float32Array(n * 3)
    const r = rng(21)
    sources.forEach((s, i) => {
      for (let k = 0; k < PER; k++) {
        const j = i * PER + k
        origin.set(s, j * 3)
        seed[j] = k / PER + r() * 0.02
      }
    })
    const g = track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aOrigin', new BufferAttribute(origin, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 1))
    const m = track(
      new ShaderMaterial({
        vertexShader: SMOKE_VERT,
        fragmentShader: SMOKE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uPx: { value: 900 }, uColor: { value: new Color('#b9a99a') } },
      }),
    )
    return { geo: g, mat: m }
  }, [sources])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  const ref = useRef<Points>(null)
  useFrame(({ clock, size, gl }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uPx.value = size.height * gl.getPixelRatio() * 0.5
  })
  if (!sources.length) return null
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />
}

const MIST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const MIST_FRAG = /* glsl */ `
  uniform float uTime; uniform float uSpeed; uniform float uAlpha; uniform vec3 uColor;
  varying vec2 vUv;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    vec2 p = vec2(vUv.x * 5.0, vUv.y * 90.0 - uTime * uSpeed);
    float f = n(p) * 0.55 + n(p * 2.1 + 7.0) * 0.3 + n(p * 4.3 + 3.0) * 0.15;
    float edge = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
    float ends = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    float a = smoothstep(0.35, 0.85, f) * edge * ends * uAlpha;
    gl_FragColor = vec4(uColor, a);
  }
`

/** Kabut sungai: pita tipis mengikuti alur Tigris, berpilin pelan. */
function RiverMist({ layers }: { layers: number }) {
  const geo = useMemo(() => {
    const ny = 120
    const pos: number[] = []
    const uv: number[] = []
    const idx: number[] = []
    const w = RIVER_WIDTH * 1.5
    for (let j = 0; j <= ny; j++) {
      const y = -RIVER_LENGTH / 2 + (RIVER_LENGTH * j) / ny
      const c = riverX(y)
      for (const [i, dx] of [[0, -w / 2], [1, w / 2]] as const) {
        const [sx, , sz] = toScene(c + dx, y, 0)
        pos.push(sx, 0, sz)
        uv.push(i, j / ny)
      }
      if (j < ny) {
        const a = j * 2
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    const g = track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
    g.setIndex(idx)
    return g
  }, [])
  const mats = useMemo(
    () =>
      Array.from({ length: layers }, (_, i) =>
        track(
          new ShaderMaterial({
            vertexShader: MIST_VERT,
            fragmentShader: MIST_FRAG,
            transparent: true,
            depthWrite: false,
            side: 2,
            uniforms: { uTime: { value: 0 }, uSpeed: { value: 0.16 + i * 0.07 }, uAlpha: { value: 0.26 - i * 0.05 }, uColor: { value: new Color('#cdb9c0') } },
          }),
        ),
      ),
    [layers],
  )
  useEffect(() => () => { geo.dispose(); mats.forEach((m) => m.dispose()) }, [geo, mats])
  useFrame(({ clock }) => mats.forEach((m) => (m.uniforms.uTime.value = clock.elapsedTime)))
  return (
    <>
      {mats.map((m, i) => (
        <mesh key={i} geometry={geo} material={m} position={[0, 0.03 + i * 0.045, 0]} frustumCulled={false} renderOrder={2 + i} />
      ))}
    </>
  )
}

/** Atmosfer senja Baghdad: lampu minyak, asap, kabut sungai. Jumlah menurut tier. */
export function BaghdadAtmosphere() {
  const quality = useJejak((s) => s.quality)
  const b = ATMOSPHERE_BUDGET[quality]
  return (
    <>
      <Lamps quality={quality} />
      {b.smoke > 0 && <Smoke count={b.smoke} />}
      {b.mist > 0 && <RiverMist layers={b.mist} />}
    </>
  )
}
