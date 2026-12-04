import { DataTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Texture, type WebGLRenderer } from 'three'
import { ktx2Loader } from '../loaders'

const BASE = import.meta.env.BASE_URL

/**
 * Model Cordoba belum punya UV (dibuat prosedural, T4.2–T4.5), jadi tekstur T4.7 dipasang tripalanar di runtime berdasarkan posisi dunia.
 * Bahan menurut nama di GLB; bahan lain (bata, emas, kayu, air) dipakai apa adanya. Tekstur KTX2 (ETC1S) di-cache seumur halaman.
 */
export interface TriSpec {
  tex: string
  scale: number
  /** Pengali kecerahan tekstur (bawaan 1,6); tekstur gelap seperti timah perlu lebih. */
  gain?: number
}
export type TriSet = 'cordoba' | 'istanbul' | 'makkah' | 'nusantara' | 'p7'

export const MAKKAH_TEXTURES: Record<string, TriSpec> = {
  MakRumah: { tex: 'adobe', scale: 0.5, gain: 1.8 },
  MakTanah: { tex: 'adobe', scale: 0.12, gain: 1.8 },
  NabLumpur: { tex: 'adobe', scale: 0.5, gain: 1.8 },
  NabPondasi: { tex: 'adobe', scale: 0.5, gain: 1.8 },
}

export const NUSANTARA_TEXTURES: Record<string, TriSpec> = {
  DemakJati: { tex: 'teak', scale: 0.8, gain: 2.2 },
  DemakSirap: { tex: 'shingle', scale: 0.6, gain: 2.4 },
  NusKayu: { tex: 'teak', scale: 0.8, gain: 2.2 },
  NusAtap: { tex: 'shingle', scale: 0.6, gain: 2.4 },
}

/** Fase 7 (Yerusalem, Damaskus, Kairo, Fez, Samarkand): memakai ulang tekstur Fase 4–6 (stuko, marmer, timah, adobe, kayu); bahan ubin/emas/air dibiarkan polos. */
export const P7_TEXTURES: Record<string, TriSpec> = {
  RockBatu: { tex: 'stucco', scale: 0.5 },
  RockBatuAlam: { tex: 'adobe', scale: 0.3, gain: 1.8 },
  RockLantai: { tex: 'marble', scale: 0.2 },
  UmayBatu: { tex: 'stucco', scale: 0.5 },
  UmayLantai: { tex: 'marble', scale: 0.2 },
  UmayTimah: { tex: 'lead', scale: 0.5, gain: 3.4 },
  AzharBatu: { tex: 'stucco', scale: 0.5 },
  AzharLantai: { tex: 'marble', scale: 0.2 },
  AzharAtap: { tex: 'adobe', scale: 0.4, gain: 1.8 },
  QarBatu: { tex: 'stucco', scale: 0.5 },
  QarLantai: { tex: 'marble', scale: 0.2 },
  QarKayu: { tex: 'wood', scale: 0.6, gain: 3 },
  MinStone: { tex: 'stucco', scale: 0.5 },
  SamBata: { tex: 'adobe', scale: 0.4, gain: 1.8 },
  SamLantai: { tex: 'adobe', scale: 0.2, gain: 1.8 },
  SamMarmer: { tex: 'marble', scale: 0.3 },
}

export const ISTANBUL_TEXTURES: Record<string, TriSpec> = {
  HagiaTimah: { tex: 'lead', scale: 0.5, gain: 3.4 },
  SulayTimah: { tex: 'lead', scale: 0.5, gain: 3.4 },
  HagiaBatu: { tex: 'marble', scale: 0.35 },
  HagiaDalam: { tex: 'marble', scale: 0.35 },
  HagiaLantai: { tex: 'marble', scale: 0.2 },
  HagiaTiang: { tex: 'marble', scale: 0.9 },
  SulayBatu: { tex: 'marble', scale: 0.35 },
  SulayDalam: { tex: 'marble', scale: 0.35 },
  SulayLantai: { tex: 'marble', scale: 0.2 },
  SulayTiang: { tex: 'marble', scale: 0.9 },
  SulayDinding: { tex: 'marble', scale: 0.3 },
  IstKayu: { tex: 'wood', scale: 0.6, gain: 3 },
  IstLambung: { tex: 'wood', scale: 0.6, gain: 3 },
}

export const TEXTURE_FOR: Record<string, TriSpec> = {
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
function getTexture(gl: WebGLRenderer, set: TriSet, name: string): { value: Texture } {
  const key = `${set}/${name}`
  let u = cache.get(key)
  if (!u) {
    const white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
    white.needsUpdate = true
    u = { value: white }
    const slot = u
    ktx2Loader(gl)
      .loadAsync(`${BASE}textures/${set}/${name}.ktx2`)
      .then((tx) => {
        tx.colorSpace = SRGBColorSpace
        tx.wrapS = tx.wrapT = RepeatWrapping
        slot.value = tx
      })
      .catch(() => {})
    cache.set(key, u)
  }
  return u
}

/** Pasang tripalanar pada bahan bila namanya terdaftar. Mengembalikan true bila dipasang. */
export function applyTriplanar(m: MeshStandardMaterial, gl: WebGLRenderer, set: TriSet = 'cordoba', table: Record<string, TriSpec> = TEXTURE_FOR): boolean {
  const spec = table[m.name]
  if (!spec || m.userData.triplanar) return false
  const tex = getTexture(gl, set, spec.tex)
  m.userData.triplanar = true
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTri = tex
    sh.uniforms.uTriScale = { value: spec.scale }
    sh.uniforms.uTriGain = { value: spec.gain ?? 1.6 }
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
      .replace('void main() {', 'uniform sampler2D uTri;\nuniform float uTriScale;\nuniform float uTriGain;\nvarying vec3 vTriPos;\nvarying vec3 vTriNor;\nvoid main() {')
      .replace(
        '#include <map_fragment>',
        `vec3 triW = pow(abs(normalize(vTriNor)), vec3(4.0));
        triW /= (triW.x + triW.y + triW.z);
        vec3 triC = texture2D(uTri, vTriPos.zy * uTriScale).rgb * triW.x + texture2D(uTri, vTriPos.xz * uTriScale).rgb * triW.y + texture2D(uTri, vTriPos.xy * uTriScale).rgb * triW.z;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * triC * uTriGain, 0.85);`,
      )
  }
  m.needsUpdate = true
  return true
}
