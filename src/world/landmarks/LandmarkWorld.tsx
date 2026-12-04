import { Suspense, useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Color, Mesh, MeshStandardMaterial, PlaneGeometry, type Material, type WebGLRenderer } from 'three'
import { LodModel } from '../LodModel'
import { useDisposableModel } from '../loaders'
import { track } from '../resources'
import { applyTriplanar, P7_TEXTURES } from '../cordoba/triplanar'
import { WORLDS } from '../../lib/worlds'
import { getWater } from '../water'

const BASE = import.meta.env.BASE_URL

interface Piece {
  /** nama dasar berkas: `<base>_LOD0..2.glb` */
  base: string
  tris: number[]
  /** posisi dalam satuan dunia (sumbu x, z; tanah di y = 0) */
  at: [number, number]
  /** putaran sekeliling sumbu vertikal (radian) */
  rot?: number
  /** setengah lebar kira-kira dalam satuan dunia, untuk ambang LOD */
  radius: number
  /** pengali skala tambahan untuk benda kecil (diorama) */
  mul?: number
}

interface Cfg {
  dir: string
  /** model dibuat dalam meter; diskalakan ke satuan dunia */
  scale: number
  pieces: Piece[]
}

/**
 * Dunia Fase 7 (rekonstruksi interpretatif): Yerusalem dan Damaskus (id 2), Kairo dan Fez (id 5), Samarkand (id 6).
 * Tiap dunia berisi beberapa bangunan terpisah di atas lantai bersama; bangunan membawa lantainya sendiri.
 */
export const LANDMARKS: Record<number, Cfg> = {
  2: {
    dir: 'levant',
    scale: 0.2,
    pieces: [
      { base: 'dome', tris: [6054, 2114, 530], at: [0, 0], radius: 8 },
      { base: 'umayyad', tris: [6300, 2187, 498], at: [32, 0], radius: 12 },
    ],
  },
  5: {
    dir: 'cairo',
    scale: 0.2,
    pieces: [
      { base: 'azhar', tris: [3918, 1348, 305], at: [-9, -4], rot: Math.PI, radius: 8 },
      { base: 'qarawiyyin', tris: [2144, 744, 192], at: [8, -3], rot: Math.PI, radius: 5 },
      { base: 'minaret', tris: [668, 223, 58], at: [0, -22], radius: 4 },
    ],
  },
  8: {
    dir: 'isfahan',
    scale: 0.2,
    pieces: [
      { base: 'taj', tris: [4148, 1351, 334], at: [0, 0], radius: 25 },
      { base: 'imam', tris: [2452, 710, 143], at: [90, 0], radius: 20 },
    ],
  },
  10: {
    dir: 'modern',
    scale: 0.2,
    pieces: [
      { base: 'press', tris: [196, 49, 13], at: [-40, 0], radius: 4, mul: 10 },
      { base: 'national', tris: [2020, 612, 126], at: [30, 0], radius: 25 },
    ],
  },
  11: {
    dir: 'modern',
    scale: 0.2,
    // salinan berkas terpisah: dunia 10 dan 11 dapat termuat bersamaan dan satu adegan glTF tidak boleh punya dua induk
    pieces: [{ base: 'national11', tris: [2020, 612, 126], at: [0, 0], radius: 25 }],
  },
  6: {
    dir: 'samarkand',
    scale: 0.2,
    pieces: [
      { base: 'registan', tris: [4756, 1592, 434], at: [0, 0], radius: 12 },
      { base: 'observatory', tris: [3272, 984, 188], at: [34, 0], radius: 10 },
      { base: 'guremir', tris: [3312, 1157, 324], at: [-26, 0], radius: 8 },
    ],
  },
}

/** Bahan air dan kolam dalam berkas GLB dunia landmark. */
const WATER_MATERIAL = /^(QarAir|IsKolam|MdKolam)$/

function prepare(root: { traverse: (f: (o: unknown) => void) => void }, gl: WebGLRenderer) {
  root.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const mats: Material[] = Array.isArray(m.material) ? m.material : [m.material]
    if (!Array.isArray(m.material) && WATER_MATERIAL.test(m.material.name)) {
      m.material = getWater('#4f8a90')
      m.castShadow = false
      m.receiveShadow = true
      return
    }
    for (const x of mats) if ((x as MeshStandardMaterial).isMeshStandardMaterial) applyTriplanar(x as MeshStandardMaterial, gl, 'p7', P7_TEXTURES)
    m.castShadow = true
    m.receiveShadow = true
  })
}

function Part({ file }: { file: string }) {
  const gltf = useDisposableModel(`${BASE}models/${file}`)
  const gl = useThree((s) => s.gl)
  const scene = useMemo(() => {
    prepare(gltf.scene, gl)
    return gltf.scene
  }, [gltf, gl])
  return <primitive object={scene} />
}

export function LandmarkWorld({ id, active }: { id: number; active: boolean }) {
  const cfg = LANDMARKS[id]
  const ground = useMemo(() => {
    const geo = track(new PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2))
    const mat = track(new MeshStandardMaterial({ color: new Color(WORLDS[id].ground), roughness: 1 }))
    return { geo, mat }
  }, [id])
  useEffect(() => () => { ground.geo.dispose(); ground.mat.dispose() }, [ground])
  return (
    <group visible={active}>
      <mesh geometry={ground.geo} material={ground.mat} position={[0, -0.05, 0]} receiveShadow />
      {cfg.pieces.map((p) => (
        <group key={p.base} position={[p.at[0], 0, p.at[1]]} rotation={[0, p.rot ?? 0, 0]} scale={cfg.scale * (p.mul ?? 1)}>
          <Suspense fallback={null}>
            <LodModel levels={p.tris.map((_, i) => () => <Part file={`${cfg.dir}/${p.base}_LOD${i}.glb`} />)} triangles={p.tris} radius={p.radius} />
          </Suspense>
        </group>
      ))}
    </group>
  )
}
