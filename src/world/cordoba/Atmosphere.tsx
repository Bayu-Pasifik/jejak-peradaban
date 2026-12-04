import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from 'three'
import { useJejak } from '../../store/useJejak'
import type { Quality } from '../../lib/motion'
import { WORLDS } from '../../lib/worlds'
import { track } from '../resources'
import { useWaterClock } from '../water'
import { CORDOBA_SCALE, HALL_POS, beamStarts } from './geometry'

/** Jumlah elemen atmosfer per tier (Low tanpa berkas cahaya dan debu). */
export const CORDOBA_ATMOSPHERE: Record<Quality, { beams: number; motes: number }> = {
  ultra: { beams: 8, motes: 520 },
  high: { beams: 6, motes: 300 },
  medium: { beams: 3, motes: 120 },
  low: { beams: 0, motes: 0 },
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Arah sinar (dari matahari ke tanah) sama dengan arah cahaya direksional adegan. */
export function sunRay(): Vector3 {
  return new Vector3(...WORLDS[4].sunPos).normalize().negate()
}

const BEAM_LEN = 9
const BEAM_W = 0.7

const BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const BEAM_FRAG = /* glsl */ `
  uniform float uTime; uniform float uSeed; uniform vec3 uColor; uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    float across = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
    float along = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
    float flick = 0.85 + 0.15 * sin(uTime * 0.6 + uSeed * 6.2831 + vUv.y * 3.0);
    gl_FragColor = vec4(uColor, across * along * flick * uAlpha);
  }
`

/** Berkas cahaya sore: dua bidang bersilang tiap berkas, mengikuti arah matahari, aditif dan lembut di tepi. */
function Beams({ count }: { count: number }) {
  const parts = useMemo(() => {
    const geo = track(new PlaneGeometry(BEAM_W, BEAM_LEN))
    const dir = sunRay()
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir)
    const starts = beamStarts(count)
    const mats = starts.map((_, i) =>
      track(
        new ShaderMaterial({
          vertexShader: BEAM_VERT,
          fragmentShader: BEAM_FRAG,
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
          side: 2,
          uniforms: { uTime: { value: 0 }, uSeed: { value: i / Math.max(1, count) }, uColor: { value: new Color('#ffd9a0') }, uAlpha: { value: 0.13 } },
        }),
      ),
    )
    return { geo, dir, q, starts, mats }
  }, [count])
  useEffect(() => () => { parts.geo.dispose(); parts.mats.forEach((m) => m.dispose()) }, [parts])
  const still = useMemo(reduced, [])
  useFrame(({ clock }) => parts.mats.forEach((m) => (m.uniforms.uTime.value = still ? 0 : clock.elapsedTime)))
  const S = CORDOBA_SCALE
  return (
    <group position={HALL_POS} scale={S}>
      {parts.starts.map((p, i) => {
        // pusat bidang = awal + setengah panjang sepanjang arah sinar
        const c = new Vector3(...p).addScaledVector(parts.dir, BEAM_LEN / 2 / S)
        return (
          <group key={i} position={c} quaternion={parts.q} scale={1 / S}>
            <mesh geometry={parts.geo} material={parts.mats[i]} frustumCulled={false} renderOrder={4} />
            <mesh geometry={parts.geo} material={parts.mats[i]} rotation={[0, Math.PI / 2, 0]} frustumCulled={false} renderOrder={4} />
          </group>
        )
      })}
    </group>
  )
}

const MOTE_VERT = /* glsl */ `
  uniform float uTime; uniform float uPx; uniform vec3 uDir; uniform float uLen;
  attribute vec3 aStart; attribute float aSeed; attribute vec2 aOff;
  varying float vA;
  void main() {
    float s = fract(aSeed + uTime * 0.012);
    vec3 p = aStart + uDir * (s * uLen);
    p.x += aOff.x + sin(uTime * 0.3 + aSeed * 50.0) * 0.05;
    p.z += aOff.y + cos(uTime * 0.25 + aSeed * 31.0) * 0.05;
    p.y += sin(uTime * 0.4 + aSeed * 20.0) * 0.04;
    vA = smoothstep(0.0, 0.15, s) * smoothstep(1.0, 0.7, s) * (0.6 + 0.4 * sin(uTime * 1.3 + aSeed * 90.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uPx * 0.012 / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`
const MOTE_FRAG = /* glsl */ `
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(1.0, 0.86, 0.6, smoothstep(0.5, 0.1, d) * vA * 0.9);
  }
`

/** Debu melayang di dalam berkas cahaya: titik kecil yang menyusuri arah sinar, berkelip dan hanyut pelan. */
function Motes({ count, beams }: { count: number; beams: number }) {
  const { geo, mat } = useMemo(() => {
    const starts = beamStarts(Math.max(1, beams))
    const dir = sunRay()
    const start = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    const off = new Float32Array(count * 2)
    let a = 12345
    const r = () => ((a = (a * 1664525 + 1013904223) | 0) >>> 0) / 4294967296
    for (let i = 0; i < count; i++) {
      const s = starts[i % starts.length]
      start.set(s, i * 3)
      seed[i] = r()
      off[i * 2] = (r() - 0.5) * 1.1
      off[i * 2 + 1] = (r() - 0.5) * 1.1
    }
    const g = track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aStart', new BufferAttribute(start, 3))
    g.setAttribute('aSeed', new BufferAttribute(seed, 1))
    g.setAttribute('aOff', new BufferAttribute(off, 2))
    const m = track(
      new ShaderMaterial({
        vertexShader: MOTE_VERT,
        fragmentShader: MOTE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPx: { value: 900 }, uDir: { value: dir }, uLen: { value: BEAM_LEN / CORDOBA_SCALE } },
      }),
    )
    return { geo: g, mat: m }
  }, [count, beams])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  const still = useMemo(reduced, [])
  useFrame(({ clock, size, gl }) => {
    mat.uniforms.uTime.value = still ? 0 : clock.elapsedTime
    mat.uniforms.uPx.value = size.height * gl.getPixelRatio() * 0.5
  })
  return (
    <group position={HALL_POS} scale={CORDOBA_SCALE}>
      <points geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />
    </group>
  )
}

/** Atmosfer sore Cordoba: berkas cahaya dan debu. Jumlah menurut tier. */
export function CordobaAtmosphere() {
  const quality = useJejak((s) => s.quality)
  const b = CORDOBA_ATMOSPHERE[quality]
  const reducedMotion = useJejak((s) => s.reducedMotion)
  useWaterClock(reducedMotion)
  return (
    <>
      {b.beams > 0 && <Beams count={b.beams} />}
      {b.motes > 0 && b.beams > 0 && <Motes count={b.motes} beams={b.beams} />}
    </>
  )
}
