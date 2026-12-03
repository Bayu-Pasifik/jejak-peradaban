// Hasilkan kandidat tekstur bahan Baghdad (T3.7). Prompt dan seed dicatat di docs/prompts.md.
import { spawnSync } from 'node:child_process'
const STYLE = 'seamless tileable material texture, flat orthographic top-down view, even diffuse lighting, no shadows, no perspective, no text, no writing, no people, photorealistic, high detail'
const mats = {
  'brick': 'weathered fired clay bricks laid in a running bond with pale lime mortar, early medieval Mesopotamian style, warm ochre and brown tones',
  'plaster': 'aged lime plaster wall, sandy cream colour, subtle cracks and soft patches of wear, matte',
  'wood': 'old dark walnut wooden planks with visible grain and nail holes, dry sun-weathered, horizontal boards',
  'linen': 'coarse natural undyed linen cloth weave, slight irregular threads, warm off-white',
  'parchment': 'aged vellum parchment sheet surface, warm yellowish tone, faint fibres and stains, blank with no marks',
}
const seeds = [3701, 3702]
for (const [name, desc] of Object.entries(mats)) {
  for (const seed of seeds) {
    const r = spawnSync(process.execPath, ['comfy/run.mjs', `t37-${name}-${seed}`, String(seed), '1024', '1024', `${STYLE}, ${desc}`], { encoding: 'utf8' })
    console.log(name, seed, r.status === 0 ? 'ok' : 'GAGAL ' + (r.stderr || r.stdout).slice(-200))
  }
}
