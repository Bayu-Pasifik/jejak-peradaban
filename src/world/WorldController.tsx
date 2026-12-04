import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'
import { sampleCamera } from './cameraPaths'
import { damp, locate } from './locate'

const Y = new Vector3(0, 1, 0)
const pos = new Vector3()
const look = new Vector3()
const off = new Vector3()
/** Batas orbit mode Jelajah (radian) dan jarak (pengali). */
export const EXPLORE_LIMITS = { yaw: 0.9, pitch: [-0.25, 0.35], zoom: [0.6, 1.5] } as const
const view = { yaw: 0, pitch: 0, zoom: 1 }

/** Mengubah scroll menjadi dunia aktif dan posisi lokal `t`, lalu menggerakkan kamera sepanjang jalur dunia itu. */
export function WorldController() {
  const camera = useThree((s) => s.camera)
  const smooth = useRef(input.scroll)
  useFrame((_, dt) => {
    if (input.snapNext) {
      smooth.current = input.scroll
      input.snapNext = false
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
    camera.position.copy(pos)
    camera.lookAt(look)
    input.cam = [pos.x, pos.y, pos.z]
  })
  return null
}
