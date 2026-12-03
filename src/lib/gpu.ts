import type { Quality } from './motion'

/**
 * Perkiraan tier dari string renderer WebGL (UNMASKED_RENDERER_WEBGL). Hanya tebakan awal;
 * PerformanceMonitor menyesuaikan sesudahnya dan pengguna bisa memilih manual.
 */
export function classifyGpu(renderer: string, mobile = false): Quality {
  const r = renderer.toLowerCase()
  if (/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/.test(r)) return 'low'
  // Penyaji dalam ponsel dan tablet
  if (mobile || /adreno|mali-|powervr|apple gpu/.test(r)) {
    if (/adreno \(tm\) (7|8)\d\d|adreno 7|adreno 8|mali-g(7[1-9]|[89])\d|apple gpu/.test(r)) return 'medium'
    return 'low'
  }
  // GPU diskrit dan Apple Silicon kelas atas
  if (/rtx\s*(20|30|40|50)\d\d|rx\s*(6[6-9]|7|9)\d{2}|radeon pro (5|6|7|w)\d|apple m[1-9]\b.*(pro|max|ultra)|arc\s*a[57]\d\d/.test(r)) return 'ultra'
  if (/apple m[1-9]|gtx\s*(16|10[5-8])\d|gtx\s*(9[5-9]\d|1[0-9]{3})|rtx\s*3050|rx\s*(5|6[0-5])\d{2}|radeon pro|quadro|arc/.test(r)) return 'high'
  // iGPU
  if (/iris(\(r\))?\s*(xe|plus)|radeon.*(vega|graphics)|ryzen/.test(r)) return 'medium'
  if (/intel|uhd|hd graphics|mesa|llvm/.test(r)) return 'low'
  if (/nvidia|geforce|radeon|amd/.test(r)) return 'high'
  return 'medium'
}

/** Baca renderer WebGL dari konteks yang sudah ada. */
export function rendererString(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
}
