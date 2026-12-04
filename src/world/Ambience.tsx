import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector3 } from 'three'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'
import type { Quality } from '../lib/motion'
import { track } from './resources'
import { useWaterClock } from './water'
import { useClothClock } from './cloth'

/**
 * Kehidupan di udara (immersi): debu, serbuk, kelopak, dan butir kabut melayang di sekitar kamera dan hanyut searah angin dunia itu.
 * Tanpa sosok manusia atau hewan (DESIGN: adab; audit-adab). Volume mengikuti kamera dan melingkar, sehingga cukup satu titik-titik untuk seluruh dunia.
 */
interface Flavor {
  color: string
  /** Hanyutan (satuan dunia per detik). Y negatif = jatuh pelan (kelopak), positif = naik (kabut hangat). */
  drift: [number, number, number]
  size: number
  alpha: number
  /** Pengali jumlah titik yang terlihat (0..1). */
  density: number
}

export const FLAVORS: Flavor[] = [
  { color: '#e3c79a', drift: [0.9, 0.05, 0.3], size: 1, alpha: 0.5, density: 1 }, // 0 Makkah: debu lembah diterpa angin
  { color: '#e3c79a', drift: [0.8, 0.05, 0.25], size: 1, alpha: 0.5, density: 0.9 }, // 1
  { color: '#f0dcae', drift: [0.5, 0.08, 0.2], size: 0.9, alpha: 0.45, density: 0.8 }, // 2
  { color: '#f2d9ae', drift: [0.3, 0.12, 0.1], size: 0.9, alpha: 0.45, density: 0.7 }, // 3 Baghdad: kabut hangat dari sungai
  { color: '#fff2c4', drift: [0.12, -0.1, 0.05], size: 0.8, alpha: 0.5, density: 0.35 }, // 4 Cordoba: serbuk sari (aula sudah punya debu cahaya)
  { color: '#e0c9a4', drift: [0.6, 0.04, 0.2], size: 0.9, alpha: 0.45, density: 0.8 }, // 5
  { color: '#ddcdb4', drift: [0.7, 0.04, 0.15], size: 0.9, alpha: 0.4, density: 0.8 }, // 6
  { color: '#e8eef5', drift: [0.5, 0.06, -0.2], size: 1.2, alpha: 0.4, density: 0.8 }, // 7 Istanbul: butir kabut dari selat
  { color: '#f6d4c6', drift: [0.25, -0.14, 0.1], size: 1, alpha: 0.55, density: 0.7 }, // 8 taman: kelopak jatuh
  { color: '#d8efc8', drift: [0.15, 0.1, 0.1], size: 1, alpha: 0.5, density: 0.8 }, // 9 Nusantara: kabut tropis dan serbuk
  { color: '#dcdcdc', drift: [0.4, 0.05, 0.1], size: 0.8, alpha: 0.3, density: 0.5 }, // 10
  { color: '#ffffff', drift: [0.3, 0.03, 0.1], size: 0.7, alpha: 0.25, density: 0.4 }, // 11
]

export const AMBIENCE_COUNT: Record<Quality, number> = { ultra: 700, high: 450, medium: 220, low: 0 }
const BOX: [number, number, number] = [44, 16, 44]

const VERT = /* glsl */ `
  uniform float uTime; uniform float uPx; uniform vec3 uDrift; uniform vec3 uCam; uniform vec3 uBox;
  uniform float uSize; uniform float uKeep;
  attribute vec3 aPos; attribute vec3 aRnd;
  varying float vA;
  void main() {
    vec3 p = aPos * uBox + uDrift * uTime;
    p.x += sin(uTime * 0.35 + aRnd.x * 40.0) * 0.5;
    p.z += cos(uTime * 0.3 + aRnd.y * 40.0) * 0.5;
    p.y += sin(uTime * 0.5 + aRnd.z * 40.0) * 0.25;
    vec3 rel = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5;
    vec3 w = uCam + rel;
    float d = length(rel);
    float edge = smoothstep(0.5, 0.3, d / (uBox.x * 0.5));
    float keep = step(aRnd.x, uKeep);
    float tw = 0.65 + 0.35 * sin(uTime * (0.8 + aRnd.y * 1.6) + aRnd.z * 90.0);
    vA = edge * keep * tw;
    vec4 mv = viewMatrix * vec4(w, 1.0);
    gl_PointSize = clamp(uPx * uSize * (0.6 + aRnd.z) * 0.012 / max(0.5, -mv.z), 1.0, 14.0);
    gl_Position = projectionMatrix * mv;
  }
`
const FRAG = /* glsl */ `
  uniform vec3 uColor; uniform float uAlpha;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.05, d) * vA * uAlpha);
  }
`

const target = new Color()
const driftT = new Vector3()

function Particles({ count }: { count: number }) {
  const { geo, mat } = useMemo(() => {
    let a = 987654
    const r = () => ((a = (a * 1664525 + 1013904223) | 0) >>> 0) / 4294967296
    const pos = new Float32Array(count * 3)
    const rnd = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos.set([r(), r(), r()], i * 3)
      rnd.set([r(), r(), r()], i * 3)
    }
    const g = track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aPos', new BufferAttribute(pos, 3))
    g.setAttribute('aRnd', new BufferAttribute(rnd, 3))
    const m = track(
      new ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPx: { value: 900 },
          uDrift: { value: new Vector3(...FLAVORS[0].drift) },
          uCam: { value: new Vector3() },
          uBox: { value: new Vector3(...BOX) },
          uSize: { value: 1 },
          uKeep: { value: 1 },
          uColor: { value: new Color(FLAVORS[0].color) },
          uAlpha: { value: 0.5 },
        },
      }),
    )
    return { geo: g, mat: m }
  }, [count])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  useFrame(({ camera, clock, size, gl }, dt) => {
    const f = FLAVORS[input.world] ?? FLAVORS[0]
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 1.2) // pergantian dunia melebur sekitar tiga detik
    const u = mat.uniforms
    u.uTime.value = clock.elapsedTime
    u.uPx.value = size.height * gl.getPixelRatio() * 0.5
    u.uCam.value.copy(camera.position)
    u.uColor.value.lerp(target.set(f.color), k)
    u.uDrift.value.lerp(driftT.set(...f.drift), k)
    u.uSize.value += (f.size - u.uSize.value) * k
    u.uAlpha.value += (f.alpha - u.uAlpha.value) * k
    u.uKeep.value += (f.density - u.uKeep.value) * k
  })
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />
}

export function Ambience() {
  const quality = useJejak((s) => s.quality)
  const reduced = useJejak((s) => s.reducedMotion)
  const count = AMBIENCE_COUNT[quality]
  // jam bersama gerak non-hidup: riak air dan kain; selalu terpasang karena Ambience tidak bergantung dunia
  useWaterClock(reduced)
  useClothClock(reduced)
  if (reduced || count === 0) return null
  return <Particles count={count} />
}
