import { useEffect, useMemo } from 'react'
import { BoxGeometry, ConeGeometry, CylinderGeometry, DataTexture, MeshStandardMaterial, PlaneGeometry, RGBAFormat, RepeatWrapping, SphereGeometry, TorusGeometry, Color, type BufferGeometry } from 'three'
import { WORLDS } from '../lib/worlds'
import { LAYOUTS, type ShapeType } from '../world/layouts'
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

/** Satu geometri satuan per jenis bentuk; ukuran diatur lewat skala mesh. */
function unitGeometry(t: ShapeType): BufferGeometry {
  switch (t) {
    case 'box':
      return new BoxGeometry(1, 1, 1)
    case 'cyl':
      return new CylinderGeometry(0.5, 0.5, 1, 32)
    case 'cone':
      return new ConeGeometry(0.5, 1, 32)
    case 'dome':
      return new SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2)
    case 'ring':
      return new TorusGeometry(1, 0.06, 12, 96).rotateX(Math.PI / 2)
    case 'plane':
      return new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  }
}

/** Adegan placeholder satu dunia: lantai dan blok kasar dari LAYOUTS. Semua sumber daya dilacak dan dibuang saat dilepas. */
export function WorldPlaceholder({ id, active }: { id: number; active: boolean }) {
  const res = useMemo(() => {
    const w = WORLDS[id]
    const shapes = LAYOUTS[id] ?? []
    const tex = track(noiseTexture(id + 1))
    const geos = new Map<ShapeType, BufferGeometry>()
    const mats = new Map<string, MeshStandardMaterial>()
    for (const sh of shapes) {
      if (!geos.has(sh.t)) geos.set(sh.t, track(unitGeometry(sh.t)))
      const key = `${sh.c}|${sh.m ?? 0}|${sh.r ?? 0.8}`
      if (!mats.has(key)) mats.set(key, track(new MeshStandardMaterial({ color: sh.c, metalness: sh.m ?? 0, roughness: sh.r ?? 0.8 })))
    }
    return {
      shapes,
      geos,
      mats,
      tex,
      ground: track(new PlaneGeometry(240, 240)),
      groundMat: track(new MeshStandardMaterial({ color: new Color(w.ground), roughness: 1, map: tex })),
    }
  }, [id])

  useEffect(
    () => () => {
      res.ground.dispose()
      res.groundMat.dispose()
      res.tex.dispose()
      res.geos.forEach((g) => g.dispose())
      res.mats.forEach((m) => m.dispose())
    },
    [res],
  )

  return (
    <group visible={active}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow geometry={res.ground} material={res.groundMat} />
      {res.shapes.map((sh, i) => (
        <mesh
          key={i}
          position={sh.p}
          scale={sh.s}
          castShadow={sh.t !== 'plane' && sh.t !== 'ring'}
          receiveShadow
          geometry={res.geos.get(sh.t)!}
          material={res.mats.get(`${sh.c}|${sh.m ?? 0}|${sh.r ?? 0.8}`)!}
        />
      ))}
    </group>
  )
}
