import { Color, MeshStandardMaterial, type Material } from 'three'
import { track } from './resources'

/**
 * Bahan tanah berdetail: variasi warna bertingkat (petak besar, bercak, butiran) dan tonjolan halus pada normal, dihitung per piksel dari
 * posisi dunia. Menggantikan warna rata pada bidang tanah dan cincin medan agar tanah tidak tampak seperti selembar kertas.
 * Detail memudar dengan jarak (tanpa kilau jauh). Bekerja bersama warna vertex bila dipakai pada medan.
 */
const VERT_DECL = 'varying vec3 vGWP;\nvoid main() {'
const VERT_HOOK = `#include <begin_vertex>
  vGWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`

const FRAG_DECL = /* glsl */ `varying vec3 vGWP;
  float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }
  float gfbm(vec2 p) { return gn(p) * 0.5 + gn(p * 2.03) * 0.25 + gn(p * 4.01) * 0.125 + gn(p * 8.07) * 0.0625; }
  float gbump(vec2 p) { return gn(p * 5.0) * 0.5 + gn(p * 13.0) * 0.3 + gn(p * 31.0) * 0.2; }
void main() {`

const FRAG_COLOR = /* glsl */ `#include <color_fragment>
  {
    vec2 q = vGWP.xz;
    float big = gfbm(q * 0.045);
    float mid = gfbm(q * 0.31 + 7.0);
    float fine = gn(q * 4.7);
    float grit = gn(q * 11.0);
    // suku halus memudar dengan jarak agar tidak berkilat (aliasing) di kejauhan
    float dd = length(vViewPosition);
    float nf = 1.0 - smoothstep(20.0, 100.0, dd);
    float nm = 1.0 - smoothstep(70.0, 260.0, dd);
    float tone = 0.78 + 0.5 * big;
    float dapple = gfbm(q * 1.15 + 17.0);
    tone *= 1.0 + (mid - 0.5) * 0.55 * nm;
    tone *= 1.0 + (dapple - 0.5) * 0.5 * nm;
    tone *= 1.0 + (fine - 0.5) * 0.38 * nf;
    tone *= 1.0 + (grit - 0.5) * 0.08 * nf;
    // kerikil gelap dan terang yang jarang
    float peb = gn(q * 9.0);
    tone *= 1.0 - nf * (0.22 * smoothstep(0.82, 0.95, peb) - 0.12 * smoothstep(0.9, 0.98, gn(q * 7.0 + 3.0)));
    diffuseColor.rgb *= tone;
  }`

const FRAG_NORMAL = /* glsl */ `#include <normal_fragment_maps>
  {
    float d = length(vViewPosition);
    float fade = 1.0 - smoothstep(14.0, 70.0, d);
    if (fade > 0.001) {
      // gradien tinggi dengan selisih hingga (bukan dFdx, yang membuat normal berkotak 2x2 piksel)
      float e = 0.07;
      vec2 q = vGWP.xz;
      float h0 = gbump(q);
      float gx = (gbump(q + vec2(e, 0.0)) - h0) / e;
      float gz = (gbump(q + vec2(0.0, e)) - h0) / e;
      vec3 wn = vec3(-gx, 0.0, -gz);
      normal = normalize(normal + mat3(viewMatrix) * wn * 0.12 * fade);
    }
  }`

/** Nama bahan tanah dalam berkas GLB dunia berlanskap (Makkah, Istanbul, Nusantara). */
export const GROUND_MATERIAL = /^(MakTanah|MakJalan|MakBatu|IstTanah|IstPasir|NusTanah|NusPasir)$/

/** Pasang detail tanah pada bahan yang sudah ada; berantai dengan onBeforeCompile sebelumnya (mis. triplanar). */
export function applyGroundDetail(mat: Material): boolean {
  const m = mat as MeshStandardMaterial
  if (!m.isMeshStandardMaterial || m.userData.groundDetail) return false
  m.userData.groundDetail = true
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r)
    sh.vertexShader = sh.vertexShader.replace('void main() {', VERT_DECL).replace('#include <begin_vertex>', VERT_HOOK)
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', FRAG_DECL).replace('#include <color_fragment>', FRAG_COLOR).replace('#include <normal_fragment_maps>', FRAG_NORMAL)
  }
  const key = m.customProgramCacheKey
  m.customProgramCacheKey = () => `${key?.call(m) ?? ''}|ground${m.vertexColors ? 'V' : ''}`
  m.needsUpdate = true
  return true
}

/** Bahan tanah berdetail dengan warna dasar `color` (atau warna vertex bila `vertexColors`). Terdaftar untuk dibuang lewat `track`. */
export function groundMaterial(color: string, vertexColors = false): MeshStandardMaterial {
  const m = track(new MeshStandardMaterial({ color: new Color(color), roughness: 1, metalness: 0, vertexColors }))
  applyGroundDetail(m)
  return m
}
