import { DataTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Texture, type WebGLRenderer } from 'three'
import { ktx2Loader } from '../loaders'

const BASE = import.meta.env.BASE_URL

/**
 * Model Cordoba belum punya UV (dibuat prosedural, T4.2–T4.5), jadi tekstur T4.7 dipasang tripalanar di runtime berdasarkan posisi dunia.
 * Bahan menurut nama di GLB; bahan lain (bata, emas, kayu, air) dipakai apa adanya. Tekstur KTX2 (ETC1S) di-cache seumur halaman.
 */
export const TEXTURE_FOR: Record<string, { tex: 'stucco' | 'tile'; scale: number }> = {
  CourtPualam: { tex: 'stucco', scale: 0.55 },
  CourtStuko: { tex: 'stucco', scale: 0.55 },
  CourtLantai: { tex: 'tile', scale: 0.3 },
  MihrabStuko: { tex: 'stucco', scale: 0.7 },
  MihrabMarmer: { tex: 'stucco', scale: 0.9 },
  MezquitaMarmer: { tex: 'stucco', scale: 0.9 },
  MezquitaBatu: { tex: 'stucco', scale: 1.2 },
  GardenBatu: { tex: 'stucco', scale: 0.6 },
  GardenJalan: { tex: 'tile', scale: 0.3 },
}

/** Uniform bersama tiap tekstur: berisi piksel putih sampai KTX2 selesai dimuat, lalu diganti tanpa membangun ulang bahan. */
const cache = new Map<string, { value: Texture }>()
function getTexture(gl: WebGLRenderer, name: string): { value: Texture } {
  let u = cache.get(name)
  if (!u) {
    const white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
    white.needsUpdate = true
    u = { value: white }
    const slot = u
    ktx2Loader(gl)
      .loadAsync(`${BASE}textures/cordoba/${name}.ktx2`)
      .then((tx) => {
        tx.colorSpace = SRGBColorSpace
        tx.wrapS = tx.wrapT = RepeatWrapping
        slot.value = tx
      })
      .catch(() => {})
    cache.set(name, u)
  }
  return u
}

/** Pasang tripalanar pada bahan bila namanya terdaftar. Mengembalikan true bila dipasang. */
export function applyTriplanar(m: MeshStandardMaterial, gl: WebGLRenderer): boolean {
  const spec = TEXTURE_FOR[m.name]
  if (!spec || m.userData.triplanar) return false
  const tex = getTexture(gl, spec.tex)
  m.userData.triplanar = true
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTri = tex
    sh.uniforms.uTriScale = { value: spec.scale }
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying vec3 vTriPos;\nvarying vec3 vTriNor;\nvoid main() {')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 triP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          triP = instanceMatrix * triP;
        #endif
        vTriPos = (modelMatrix * triP).xyz;
        vTriNor = normalize(mat3(modelMatrix) * objectNormal);`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform sampler2D uTri;\nuniform float uTriScale;\nvarying vec3 vTriPos;\nvarying vec3 vTriNor;\nvoid main() {')
      .replace(
        '#include <map_fragment>',
        `vec3 triW = pow(abs(normalize(vTriNor)), vec3(4.0));
        triW /= (triW.x + triW.y + triW.z);
        vec3 triC = texture2D(uTri, vTriPos.zy * uTriScale).rgb * triW.x + texture2D(uTri, vTriPos.xz * uTriScale).rgb * triW.y + texture2D(uTri, vTriPos.xy * uTriScale).rgb * triW.z;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * triC * 1.6, 0.85);`,
      )
  }
  m.needsUpdate = true
  return true
}
