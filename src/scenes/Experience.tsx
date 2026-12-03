import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, Environment as DreiEnvironment, Lightformer } from '@react-three/drei'
import { classifyGpu, rendererString } from '../lib/gpu'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Color, Fog, Vector3, type DirectionalLight } from 'three'
import { WORLDS } from '../lib/worlds'
import { WorldController } from '../world/WorldController'
import { Streamer } from '../world/Streamer'
import { PortalTransition } from '../world/PortalTransition'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'

const sky = new Color()
const skyTarget = new Color()
const sunColor = new Color()
const sunTarget = new Color()
const sunDir = new Vector3()
const sunDirTarget = new Vector3()

/** Lingkungan bersama: langit, kabut, dan matahari yang berubah halus mengikuti dunia aktif. Isi dunia dimuat oleh Streamer. */
function Environment() {
  const { scene } = useThree()
  const light = useRef<DirectionalLight>(null)
  useEffect(() => {
    scene.fog = new Fog('#000000', 40, 140)
    sunDir.set(...WORLDS[0].sunPos)
    sky.set(WORLDS[0].sky)
    sunColor.set(WORLDS[0].sun)
  }, [scene])
  useFrame((_, dt) => {
    const w = WORLDS[input.world]
    const k = 1 - Math.exp(-dt * 3)
    skyTarget.set(w.sky)
    sky.lerp(skyTarget, k)
    scene.background = sky
    ;(scene.fog as Fog).color.copy(sky)
    const l = light.current
    if (l) {
      sunTarget.set(w.sun)
      sunColor.lerp(sunTarget, k)
      sunDirTarget.set(...w.sunPos)
      sunDir.lerp(sunDirTarget, k)
      l.color.copy(sunColor)
      l.intensity += (w.sunI - l.intensity) * k
      l.position.copy(sunDir)
    }
  })
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight ref={light} position={[8, 12, 6]} intensity={2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={60} shadow-bias={-0.0004} shadow-normalBias={0.04} />
      {/* Peta lingkungan prosedural untuk pantulan logam dan kaca; tanpa unduhan HDRI */}
      <DreiEnvironment resolution={256} frames={1} environmentIntensity={0.5}>
        <Lightformer form="rect" intensity={2.5} position={[0, 6, -10]} scale={[24, 6, 1]} color="#fff2d8" />
        <Lightformer form="rect" intensity={1.2} position={[-10, 3, 4]} scale={[6, 8, 1]} color="#ffd9a0" />
        <Lightformer form="rect" intensity={0.8} position={[10, 3, 4]} scale={[6, 8, 1]} color="#cfe0ff" />
      </DreiEnvironment>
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
