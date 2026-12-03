import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Color, type Mesh } from 'three'
import { WORLDS, WORLD_COUNT } from '../lib/worlds'
import { input } from '../lib/input'
import { useJejak } from '../store/useJejak'

const sky = new Color()
const target = new Color()

/** Adegan placeholder T0.4: lantai, kubah sederhana, warna langit per dunia, kamera mengikuti scroll. */
function Placeholder() {
  const dome = useRef<Mesh>(null)
  const { scene, camera } = useThree()
  useFrame((_, dt) => {
    const p = input.scroll * WORLD_COUNT
    const i = Math.min(WORLD_COUNT - 1, Math.floor(p))
    target.set(WORLDS[i].sky)
    sky.lerp(target, 1 - Math.exp(-dt * 3))
    scene.background = sky
    if (dome.current) dome.current.rotation.y += dt * 0.1
    camera.position.set(Math.sin(input.scroll * Math.PI * 2) * 12, 4 + input.scroll * 6, 22 - input.scroll * 8)
    camera.lookAt(0, 3, 0)
  })
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 12, 6]} intensity={2} castShadow />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#6b5a40" roughness={1} />
      </mesh>
      <mesh ref={dome} position={[0, 3, 0]} castShadow>
        <sphereGeometry args={[3, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[3, 3, 3, 48]} />
        <meshStandardMaterial color="#efe6d2" roughness={0.8} />
      </mesh>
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
  return (
    <>
      {ready && <PerformanceMonitor flipflops={2} onDecline={lowerQuality} />}
      <Placeholder />
      <PostFx />
    </>
  )
}
