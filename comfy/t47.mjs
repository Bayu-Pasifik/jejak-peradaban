// Kandidat tekstur bahan Cordoba/Granada (T4.7). Prompt dan seed dicatat di docs/prompts.md.
import { spawnSync } from 'node:child_process'
const STYLE = 'seamless tileable material texture, flat orthographic top-down view, even diffuse lighting, no shadows, no perspective, no text, no writing, no letters, no people, photorealistic, high detail'
const mats = {
  stucco: 'carved lime stucco plaster, pale cream, fine hand-worked surface with shallow undulations and small chips, matte, no pattern',
  stripestone: 'alternating bands of pale limestone blocks and red fired brick, horizontal courses, hand-cut, slightly weathered',
  tile: 'handmade glazed ceramic tiles in plain deep blue, green and white, small square tiles with irregular glaze and fine grout lines, no pattern, no lettering',
  copper: 'old hammered copper sheet with green verdigris patina patches, brown and teal, small dents, matte metal',
}
for (const [name, desc] of Object.entries(mats)) {
  for (const seed of [4701, 4702]) {
    const r = spawnSync(process.execPath, ['comfy/run.mjs', `t47-${name}-${seed}`, String(seed), '1024', '1024', `${STYLE}, ${desc}`], { encoding: 'utf8' })
    console.log(name, seed, r.status === 0 ? 'ok' : 'GAGAL ' + (r.stderr || r.stdout).slice(-200))
  }
}
