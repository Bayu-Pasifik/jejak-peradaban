import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'
import { sampleCamera } from './cameraPaths'
import { damp, locate } from './locate'
import { ROAM, roam, settle, stepRoam } from './roam'

const Y = new Vector3(0, 1, 0)
const pos = new Vector3()
const look = new Vector3()
const off = new Vector3()
const fwd = new Vector3()
const right = new Vector3()
const up = new Vector3()
const par = { x: 0, y: 0 }
/** Pose kamera yang sudah diredam. Jalur punya belokan tajam di tiap titik; dua tahap redaman (gulir lalu pose) membulatkannya. */
const sPos = new Vector3()
const sLook = new Vector3()
let primed = false
/** Laju redaman pose (per detik): posisi lebih cepat, arah pandang lebih lambat agar kepala tidak tersentak. */
const POS_RATE = 7
const LOOK_RATE = 4.5
/** Batas orbit mode Jelajah (radian) dan jarak (pengali). */
export const EXPLORE_LIMITS = { yaw: 0.9, pitch: [-0.25, 0.35], zoom: [0.6, 1.5] } as const
const view = { yaw: 0, pitch: 0, zoom: 1 }

/** Mengubah scroll menjadi dunia aktif dan posisi lokal `t`, lalu menggerakkan kamera sepanjang jalur dunia itu. */
export function WorldController() {
  const camera = useThree((s) => s.camera)
  const smooth = useRef(input.scroll)
  useFrame((_, dt) => {
    let snapped = false
    if (input.snapNext) {
      smooth.current = input.scroll
      input.snapNext = false
      snapped = true
    }
    smooth.current = useJejak.getState().reducedMotion ? input.scroll : damp(smooth.current, input.scroll, 6, Math.min(dt, 0.1))
    const { world, t } = locate(smooth.current)
    input.smooth = smooth.current
    input.world = world
    input.t = t
    useJejak.getState().setWorld(world)
    sampleCamera(world, t, pos, look)
    if (useJejak.getState().mode === 'explore') {
      const k = 1 - Math.exp(-Math.min(dt, 0.1) * 8)
      view.yaw += (input.yaw - view.yaw) * k
      view.pitch += (input.pitch - view.pitch) * k
      view.zoom += (input.zoom - view.zoom) * k
      off.copy(pos).sub(look)
      off.multiplyScalar(view.zoom).applyAxisAngle(Y, view.yaw)
      const horiz = Math.hypot(off.x, off.z)
      const ang = MathUtils.clamp(Math.atan2(off.y, horiz) + view.pitch, -0.2, 1.3)
      const len = off.length()
      const az = Math.atan2(off.x, off.z)
      pos.set(look.x + Math.sin(az) * Math.cos(ang) * len, look.y + Math.sin(ang) * len, look.z + Math.cos(az) * Math.cos(ang) * len)
    } else {
      view.yaw = view.pitch = 0
      view.zoom = 1
    }
    const rc = useJejak.getState().mode === 'roam' ? ROAM[world] : undefined
    if (rc) {
      if (!roam.active) {
        // masuk dari pose kamera saat ini: mulai di titik itu (didorong keluar dari penghalang) menghadap arah pandang tur
        ;[roam.x, roam.z] = settle(rc, sPos.x || pos.x, sPos.z || pos.z)
        roam.yaw = Math.atan2(-(look.x - pos.x), -(look.z - pos.z))
        roam.pitch = 0
        roam.active = true
      }
      stepRoam(rc, Math.min(dt, 0.1))
      const cp = Math.cos(roam.pitch)
      pos.set(roam.x, rc.eye, roam.z)
      look.set(roam.x - Math.sin(roam.yaw) * cp * 10, rc.eye + Math.sin(roam.pitch) * 10, roam.z - Math.cos(roam.yaw) * cp * 10)
    } else roam.active = false
    const reduced = useJejak.getState().reducedMotion
    if (!primed || reduced || snapped) {
      sPos.copy(pos)
      sLook.copy(look)
      primed = true
    } else {
      const d = Math.min(dt, 0.1)
      sPos.lerp(pos, 1 - Math.exp(-d * (rc ? 12 : POS_RATE)))
      sLook.lerp(look, 1 - Math.exp(-d * (rc ? 16 : LOOK_RATE)))
    }
    pos.copy(sPos)
    look.copy(sLook)
    input.cam = [pos.x, pos.y, pos.z]
    camera.position.copy(pos)
    camera.lookAt(look)
    // Parallax: kamera bergeser sedikit mengikuti penunjuk dan bernapas pelan, titik pandang tetap. Mati pada mode Jelajah dan gerak berkurang.
    const kp = 1 - Math.exp(-Math.min(dt, 0.1) * 3)
    const on = !useJejak.getState().reducedMotion && useJejak.getState().mode !== 'explore' && !rc
    par.x += ((on ? input.pointerX : 0) - par.x) * kp
    par.y += ((on ? input.pointerY : 0) - par.y) * kp
    if (on) {
      const time = performance.now() / 1000
      const amp = MathUtils.clamp(pos.distanceTo(look) * 0.03, 0.12, 1.1)
      fwd.subVectors(look, pos).normalize()
      right.crossVectors(fwd, Y).normalize()
      up.crossVectors(right, fwd)
      camera.position
        .addScaledVector(right, par.x * amp + Math.sin(time * 0.37) * amp * 0.12)
        .addScaledVector(up, par.y * amp * 0.6 + Math.sin(time * 0.53 + 1.3) * amp * 0.08)
      camera.lookAt(look)
    }
  })
  return null
}
