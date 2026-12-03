import { CatmullRomCurve3, Vector3 } from 'three'
import { WORLD_COUNT } from '../lib/worlds'

/**
 * Jalur kamera placeholder per dunia. Akhir dunia i = awal dunia i+1 (simpul dibagi), sehingga kamera
 * tidak melompat di batas dunia. Diganti jalur tangan per adegan di Fase 2 dan seterusnya.
 */
function knot(i: number): { pos: Vector3; target: Vector3 } {
  const a = i * 0.55
  const r = 17 - (i % 3) * 1.6
  const h = 3.5 + (i % 4) * 0.9
  return { pos: new Vector3(Math.sin(a) * r, h, Math.cos(a) * r), target: new Vector3(0, 3 + (i % 2) * 0.6, 0) }
}

function mid(i: number): { pos: Vector3; target: Vector3 } {
  const a0 = i * 0.55
  const a1 = (i + 1) * 0.55
  const r = 12 + (i % 3) * 1.2
  const h = 5.5 + (i % 5) * 0.7
  const a = (a0 + a1) / 2
  return { pos: new Vector3(Math.sin(a) * r, h, Math.cos(a) * r), target: new Vector3(0, 3.8, 0) }
}

interface Path {
  pos: CatmullRomCurve3
  target: CatmullRomCurve3
}

const paths: Path[] = Array.from({ length: WORLD_COUNT }, (_, i) => {
  const a = knot(i)
  const m = mid(i)
  const b = knot(i + 1)
  return {
    pos: new CatmullRomCurve3([a.pos, m.pos, b.pos], false, 'centripetal'),
    target: new CatmullRomCurve3([a.target, m.target, b.target], false, 'centripetal'),
  }
})

/** Ambil pose kamera dunia `world` pada posisi lokal `t` (0..1). */
export function sampleCamera(world: number, t: number, outPos: Vector3, outTarget: Vector3) {
  const p = paths[Math.min(WORLD_COUNT - 1, Math.max(0, world))]
  p.pos.getPoint(t, outPos)
  p.target.getPoint(t, outTarget)
}
