import type { Material, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'

/**
 * Kain yang bergoyang tertiup angin (kain pasar, layar): simpul-simpul bahan digeser di sepanjang normal dengan gelombang yang merambat.
 * Dipasang pada bahan yang sudah ada (berantai dengan triplanar bila ada), satu jam bersama. Tanpa tulang atau simulasi.
 */
const uCloth = { value: 0 }
const WIND = { value: 1 }

/** Nama bahan kain dan layar dalam berkas GLB. */
export const CLOTH_MATERIAL = /^(SqKain|IstLayar|NusLayar)/

/** Pasang gelombang kain pada bahan `m`. `amp` dalam satuan model (meter); `freq` rapatnya gelombang. */
export function applyCloth(m: Material, amp = 0.05, freq = 2.2): boolean {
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
        float cp = position.x * ${freq.toFixed(2)} + position.z * ${(freq * 0.7).toFixed(2)} + position.y * ${(freq * 0.5).toFixed(2)};
        float cw = sin(cp - uCloth * 1.8) + 0.5 * sin(cp * 2.3 - uCloth * 3.1 + 1.7);
        transformed += normal * cw * ${amp.toFixed(3)} * uWind;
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
