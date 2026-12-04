// Kandidat tekstur bahan Istanbul (T5.6). Prompt dan seed dicatat di docs/prompts.md.
import { spawnSync } from 'node:child_process'
const STYLE = 'seamless tileable material texture, flat orthographic top-down view, even diffuse lighting, no shadows, no perspective, no text, no writing, no letters, no calligraphy, no people, photorealistic, high detail'
const mats = {
  lead: 'weathered grey lead sheet roofing with overlapping panels and subtle oxidation, matte metal',
  marble: 'pale cream marble with soft grey veining, polished but aged, no pattern',
  iznik: 'handmade glazed ceramic tiles, plain cobalt blue and turquoise and white, small irregular glaze, fine grout, no pattern, no lettering',
  wood: 'old weathered dark timber planks, horizontal boards, sun-bleached with nail holes, rough grain',
}
for (const [name, desc] of Object.entries(mats)) {
  for (const seed of [5601, 5602]) {
    const r = spawnSync(process.execPath, ['comfy/run.mjs', `t56-${name}-${seed}`, String(seed), '1024', '1024', `${STYLE}, ${desc}`], { encoding: 'utf8' })
    console.log(name, seed, r.status === 0 ? 'ok' : 'GAGAL ' + (r.stderr || r.stdout).slice(-200))
  }
}
