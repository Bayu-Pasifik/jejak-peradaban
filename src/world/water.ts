import { Color, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { track } from './resources'

/**
 * Air bersama semua dunia: pantulan peta lingkungan dengan riak pada normal (BUKAN pantulan bidang nyata). Satu bahan dipakai bersama;
 * `useWaterClock` menggerakkan riaknya dan dipanggil oleh atmosfer dunia yang memakai air.
 */
const waters = new Map<string, MeshStandardMaterial>()
const uTime = { value: 0 }

/** `color` memilih ragam air (laut hijau-biru, sungai keruh, kolam jernih); bahan dan jamnya dipakai bersama per warna. */
export function getWater(color = '#3d6f78'): MeshStandardMaterial {
  const have = waters.get(color)
  if (have) return have
  const m = track(new MeshStandardMaterial({ color: new Color(color), roughness: 0.04, metalness: 0.55, envMapIntensity: 2.4 }))
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform float uTime;\nvoid main() {')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        normal = normalize(normal + vec3(sin(vViewPosition.x * 7.0 + uTime) * 0.025 + sin(vViewPosition.z * 13.0 - uTime * 1.4) * 0.015, sin(vViewPosition.z * 9.0 - uTime * 1.1) * 0.025, 0.0));`,
      )
  }
  waters.set(color, m)
  m.addEventListener('dispose', () => { if (waters.get(color) === m) waters.delete(color) })
  return m
}

/** Gerakkan riak air. Berhenti bila `still` (reduced-motion). */
export function useWaterClock(still: boolean) {
  useFrame(({ clock }) => {
    uTime.value = still ? 0 : clock.elapsedTime
  })
}
