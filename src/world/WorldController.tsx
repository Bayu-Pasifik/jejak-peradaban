import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { input } from '../lib/input'
import { reducedMotion } from '../lib/motion'
import { useJejak } from '../store/useJejak'
import { sampleCamera } from './cameraPaths'
import { damp, locate } from './locate'

const pos = new Vector3()
const look = new Vector3()

/** Mengubah scroll menjadi dunia aktif dan posisi lokal `t`, lalu menggerakkan kamera sepanjang jalur dunia itu. */
export function WorldController() {
  const camera = useThree((s) => s.camera)
  const smooth = useRef(input.scroll)
  useFrame((_, dt) => {
    if (input.snapNext) {
      smooth.current = input.scroll
      input.snapNext = false
    }
    smooth.current = reducedMotion ? input.scroll : damp(smooth.current, input.scroll, 6, Math.min(dt, 0.1))
    const { world, t } = locate(smooth.current)
    input.smooth = smooth.current
    input.world = world
    input.t = t
    useJejak.getState().setWorld(world)
    sampleCamera(world, t, pos, look)
    camera.position.copy(pos)
    camera.lookAt(look)
    input.cam = [pos.x, pos.y, pos.z]
  })
  return null
}
