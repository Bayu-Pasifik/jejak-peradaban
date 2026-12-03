import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { classifyGpu, rendererString } from '../lib/gpu'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Color } from 'three'
import { WORLDS } from '../lib/worlds'
import { WorldController } from '../world/WorldController'
import { Streamer } from '../world/Streamer'
import { PortalTransition } from '../world/PortalTransition'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'

const sky = new Color()
const target = new Color()

/** Lingkungan bersama: cahaya dan warna langit per dunia aktif. Isi tiap dunia dimuat oleh Streamer. */
function Environment() {
  const { scene } = useThree()
  useFrame((_, dt) => {
    target.set(WORLDS[input.world].sky)
    sky.lerp(target, 1 - Math.exp(-dt * 3))
    scene.background = sky
  })
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 12, 6]} intensity={2} castShadow />
    </>
  )
}

function PostFx() {
  const quality = useJejak((s) => s.quality)
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.3} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette eskil={false} offset={0.3} darkness={0.5} />
    </EffectComposer>
  )
}

export function Experience() {
  const ready = useJejak((s) => s.ready)
  const lowerQuality = useJejak((s) => s.lowerQuality)
  const raiseQuality = useJejak((s) => s.raiseQuality)
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const name = rendererString(gl.getContext())
    const mobile = window.matchMedia('(pointer: coarse)').matches
    useJejak.getState().applyGpuTier(classifyGpu(name, mobile))
    ;(window as unknown as { __gpu?: string }).__gpu = name
  }, [gl])
  return (
    <>
      {ready && <PerformanceMonitor flipflops={3} onDecline={lowerQuality} onIncline={raiseQuality} />}
      <WorldController />
      <Environment />
      <Streamer />
      <PortalTransition />
      <PostFx />
    </>
  )
}
