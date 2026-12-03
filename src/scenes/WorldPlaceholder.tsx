import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CylinderGeometry, DataTexture, MeshStandardMaterial, PlaneGeometry, RGBAFormat, RepeatWrapping, SphereGeometry, type Group, Color } from 'three'
import { WORLDS } from '../lib/worlds'
import { track } from '../world/resources'

function noiseTexture(seed: number) {
  const size = 256
  const data = new Uint8Array(size * size * 4)
  let s = seed * 9301 + 49297
  for (let i = 0; i < size * size; i++) {
    s = (s * 9301 + 49297) % 233280
    const v = 190 + Math.floor((s / 233280) * 65)
    data.set([v, v, v, 255], i * 4)
  }
  const tex = new DataTexture(data, size, size, RGBAFormat)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(24, 24)
  tex.needsUpdate = true
  return tex
}

/** Adegan placeholder satu dunia: lantai, kubah, silinder. Semua sumber dayanya dilacak dan dibuang saat dilepas. */
export function WorldPlaceholder({ id, active }: { id: number; active: boolean }) {
  const group = useRef<Group>(null)
  const res = useMemo(() => {
    const w = WORLDS[id]
    const tex = track(noiseTexture(id + 1))
    return {
      ground: track(new PlaneGeometry(200, 200)),
      dome: track(new SphereGeometry(3, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2)),
      body: track(new CylinderGeometry(3, 3, 3, 64)),
      groundMat: track(new MeshStandardMaterial({ color: new Color(w.ground), roughness: 1, map: tex })),
      domeMat: track(new MeshStandardMaterial({ color: '#c9a45c', metalness: 0.6, roughness: 0.35 })),
      bodyMat: track(new MeshStandardMaterial({ color: '#efe6d2', roughness: 0.8 })),
      tex,
    }
  }, [id])

  useEffect(
    () => () => {
      res.ground.dispose()
      res.dome.dispose()
      res.body.dispose()
      res.groundMat.dispose()
      res.domeMat.dispose()
      res.bodyMat.dispose()
      res.tex.dispose()
    },
    [res],
  )

  useFrame((_, dt) => {
    if (active && group.current) group.current.rotation.y += dt * 0.1
  })

  return (
    <group visible={active}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow geometry={res.ground} material={res.groundMat} />
      <group ref={group}>
        <mesh position={[0, 3, 0]} castShadow geometry={res.dome} material={res.domeMat} />
        <mesh position={[0, 1.5, 0]} castShadow geometry={res.body} material={res.bodyMat} />
      </group>
    </group>
  )
}
