import type { Material, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'

/**
 * Kain yang bergoyang tertiup angin (kain pasar, layar): simpul-simpul bahan digeser dengan gelombang yang merambat (arah tetap, agar tidak retak di tepi tajam).
 * Dipasang pada bahan yang sudah ada (berantai dengan triplanar bila ada), satu jam bersama. Tanpa tulang atau simulasi.
 */
const uCloth = { value: 0 }
const WIND = { value: 1 }

/** Nama bahan kain dan layar dalam berkas GLB. */
export const CLOTH_MATERIAL = /^(SqKain|IstLayar|NusLayar)/

/** Pasang gelombang kain pada bahan `m`. `amp` dan `freq` dalam satuan dunia (amp = simpangan, freq = gelombang per satuan). */
export function applyCloth(m: Material, amp = 0.05, freq = 3): boolean {
  const std = m as MeshStandardMaterial
  if (!std.isMeshStandardMaterial || std.userData.cloth) return false
  std.userData.cloth = true
  const prev = std.onBeforeCompile
  std.onBeforeCompile = (sh, r) => {
    prev?.call(std, sh, r)
    sh.uniforms.uCloth = uCloth
    sh.uniforms.uWind = WIND
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform float uCloth;\nuniform float uWind;\nvoid main() {').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      {
        // simpul GLB berkuantisasi (rentang -1..1, diskalakan oleh simpul akar): ukur dalam satuan dunia lewat skala matriks model
        float sc = max(1e-5, length(modelMatrix[0].xyz));
        vec3 wp = position * sc;
        float cp = wp.x * ${freq.toFixed(2)} + wp.z * ${(freq * 0.7).toFixed(2)} + wp.y * ${(freq * 0.5).toFixed(2)};
        float cw = sin(cp - uCloth * 1.8) + 0.5 * sin(cp * 2.3 - uCloth * 3.1 + 1.7);
        // arah tetap (bukan normal): simpul kembar di tepi tajam akan terbelah bila digeser ke arah normal yang berbeda
        float cw2 = sin(cp * 1.7 - uCloth * 2.3 + 0.6);
        transformed += vec3(cw, cw2 * 0.4, cw * 0.8) * ${amp.toFixed(4)} * uWind / sc;
      }`,
    )
  }
  const key = std.customProgramCacheKey
  std.customProgramCacheKey = () => `${key?.call(std) ?? ''}|cloth${amp}|${freq}`
  std.needsUpdate = true
  return true
}

/** Gerakkan jam kain; dipanggil sekali dari komponen yang selalu terpasang. Berhenti bila `still`. */
export function useClothClock(still: boolean) {
  useFrame(({ clock }) => {
    uCloth.value = still ? 0 : clock.elapsedTime
    WIND.value = still ? 0 : 1
  })
}
