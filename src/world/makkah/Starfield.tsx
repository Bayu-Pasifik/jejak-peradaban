import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Matrix4, ShaderMaterial, AdditiveBlending, type Group } from 'three'
import { input } from '../../lib/input'
import { track } from '../resources'

const BASE = import.meta.env.BASE_URL
/** Lintang Makkah (derajat utara), dipakai untuk memutar bola langit ke cakrawala setempat. */
export const MAKKAH_LAT = 21.4
const R = 900

/** Waktu bintang lokal (radian) pada t dunia: langit berputar pelan seiring gulir. Nilai awal sembarang (ILUSTRATIF, bukan jam sejarah). */
export const siderealAt = (t: number) => 1.1 + t * 0.9

/** Matriks dari koordinat ekuator (x ke RA 0, z ke kutub langit) ke adegan (x timur, y atas, z selatan). */
export function equatorialToScene(theta: number, latDeg = MAKKAH_LAT): Matrix4 {
  const p = (latDeg * Math.PI) / 180
  const [sp, cp, st, ct] = [Math.sin(p), Math.cos(p), Math.sin(theta), Math.cos(theta)]
  const east = [-st, ct, 0]
  const up = [cp * ct, cp * st, sp]
  const north = [-sp * ct, -sp * st, cp]
  return new Matrix4().set(east[0], east[1], east[2], 0, up[0], up[1], up[2], 0, -north[0], -north[1], -north[2], 0, 0, 0, 0, 1)
}

/** Fraksi malam (1 = gelap penuh, 0 = siang) menurut t lokal dunia 0: bintang memudar saat fajar menyala. */
/** Waktu langit: dunia 0 malam menuju fajar (t); dunia 1 malam (Iqra) lalu cepat pagi. */
const skyT = () => (input.world === 0 ? input.t : input.world === 1 ? 0.75 + Math.min(1, input.t / 0.4) * 0.35 : 0)

export const nightAt = (t: number) => {
  const k = Math.min(1, Math.max(0, (t - 0.72) / 0.4))
  return 1 - k * k * (3 - 2 * k)
}

const VERT = /* glsl */ `
  attribute float aMag; attribute float aBV;
  uniform float uPx; uniform float uNight;
  varying vec3 vCol; varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float b = pow(10.0, -0.4 * (aMag - 1.0)); // terang relatif bintang magnitudo 1
    gl_PointSize = clamp((1.3 + 2.4 * pow(b, 0.35)) * uPx, 1.0, 7.0);
    vA = clamp(0.25 + 0.75 * pow(b, 0.3), 0.0, 1.0) * uNight * smoothstep(-0.02, 0.06, (modelMatrix * vec4(position, 1.0)).y / ${R}.0);
    vCol = mix(vec3(0.62, 0.74, 1.0), mix(vec3(1.0), vec3(1.0, 0.72, 0.45), smoothstep(0.5, 1.6, aBV)), smoothstep(-0.2, 0.6, aBV));
  }
`
const FRAG = /* glsl */ `
  varying vec3 vCol; varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d) * vA;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vCol, a);
  }
`

/** Langit berbintang nyata untuk dunia 0: katalog Hipparcos (V ≤ 6,5) pada epos 600 M, diputar ke cakrawala Makkah; memudar saat fajar. */
export function Starfield({ count = Infinity }: { count?: number }) {
  const [data, setData] = useState<Float32Array | null>(null)
  const gl = useThree((s) => s.gl)
  const grp = useRef<Group>(null)
  useEffect(() => {
    let live = true
    fetch(`${BASE}data/sky-600.bin`)
      .then((r) => r.arrayBuffer())
      .then((b) => live && setData(new Float32Array(b)))
      .catch(() => {})
    return () => { live = false }
  }, [])
  const geo = useMemo(() => {
    if (!data) return null
    const n = Math.min(Math.floor(data.length / 5), count)
    const pos = new Float32Array(n * 3)
    const mag = new Float32Array(n)
    const bv = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = data[i * 5] * R
      pos[i * 3 + 1] = data[i * 5 + 1] * R
      pos[i * 3 + 2] = data[i * 5 + 2] * R
      mag[i] = data[i * 5 + 3]
      bv[i] = data[i * 5 + 4]
    }
    const g = track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aMag', new BufferAttribute(mag, 1))
    g.setAttribute('aBV', new BufferAttribute(bv, 1))
    g.boundingSphere = null
    return g
  }, [data, count])
  const mat = useMemo(
    () => track(new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, fog: false, uniforms: { uPx: { value: 1 }, uNight: { value: 1 } } })),
    [],
  )
  useEffect(() => () => { geo?.dispose(); mat.dispose() }, [geo, mat])
  useFrame(({ camera }) => {
    const g = grp.current
    if (!g) return
    g.matrix.copy(equatorialToScene(siderealAt(skyT()))).setPosition(camera.position)
    g.matrixAutoUpdate = false
    mat.uniforms.uPx.value = gl.getPixelRatio()
    mat.uniforms.uNight.value = nightAt(skyT())
  })
  if (!geo) return null
  return (
    <group ref={grp} renderOrder={-10}>
      <points geometry={geo} material={mat} frustumCulled={false} renderOrder={-10} />
    </group>
  )
}
