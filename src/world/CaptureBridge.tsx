import { useEffect } from 'react'
import { addAfterEffect, useThree } from '@react-three/fiber'
import { takePending } from '../lib/capture'

/** Menyalin frame terakhir ke kanvas 2D segera setelah render, tanpa `preserveDrawingBuffer` (T8.5). */
export function CaptureBridge() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    return addAfterEffect(() => {
      const done = takePending()
      if (!done) return
      const src = gl.domElement
      const c = document.createElement('canvas')
      c.width = src.width
      c.height = src.height
      c.getContext('2d')!.drawImage(src, 0, 0)
      done(c)
    })
  }, [gl])
  return null
}
