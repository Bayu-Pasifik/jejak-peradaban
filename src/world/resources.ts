import { type BufferGeometry, type Material, type Object3D, type Texture, Mesh } from 'three'

type Disposable = BufferGeometry | Material | Texture

const live = new Set<Disposable>()

/** Daftarkan sumber daya GPU agar jumlahnya yang masih hidup bisa diuji. Mengembalikan objek yang sama. */
export function track<T extends Disposable>(res: T): T {
  live.add(res)
  res.addEventListener('dispose', () => live.delete(res))
  return res
}

export function liveResourceCount(): number {
  return live.size
}

/** Lepas semua geometri, material, dan tekstur milik sebuah pohon objek. Aman dipanggil dua kali. */
export function disposeObject(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    o.geometry.dispose()
    const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) {
      for (const v of Object.values(m)) if (v && (v as Texture).isTexture) (v as Texture).dispose()
      m.dispose()
    }
  })
}
