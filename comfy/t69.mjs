// Kandidat tekstur bahan dunia 0 dan Nusantara (T6.9). Prompt dan seed dicatat di docs/prompts.md.
import { spawnSync } from 'node:child_process'
const STYLE = 'seamless tileable material texture, flat orthographic top-down view, even diffuse lighting, no shadows, no perspective, no text, no writing, no letters, no calligraphy, no people, no animals, no pattern motif, photorealistic, high detail'
const mats = {
  teak: 'aged dark teak wood with straight grain, subtle carved surface, warm brown, matte',
  shingle: 'weathered ironwood shingle roof tiles in overlapping rows, brown grey, rough',
  cloth: 'plain hand-woven cotton cloth with natural fibers, dyed deep indigo blue, visible weave, no motif, no stripes, no pattern',
  adobe: 'sun-dried mud brick and packed earth wall, tan and ochre, rough, cracks',
}
for (const [name, desc] of Object.entries(mats)) {
  for (const seed of [6901, 6902]) {
    const r = spawnSync(process.execPath, ['comfy/run.mjs', `t69-${name}-${seed}`, String(seed), '1024', '1024', `${STYLE}, ${desc}`], { encoding: 'utf8' })
    console.log(name, seed, r.status === 0 ? 'ok' : 'GAGAL ' + (r.stderr || r.stdout).slice(-200))
  }
}
