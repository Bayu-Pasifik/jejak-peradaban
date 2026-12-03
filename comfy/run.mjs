// Usage: node comfy/run.mjs <prefix> <seed> <width> <height> "<prompt>"
import fs from 'node:fs'
import path from 'node:path'

const [prefix, seed, width, height, ...rest] = process.argv.slice(2)
const prompt = rest.join(' ')
const host = process.env.COMFY_HOST ?? 'http://127.0.0.1:8188'
const wf = JSON.parse(fs.readFileSync(new URL('./workflows/zimage-txt2img.json', import.meta.url)))
wf['5'].inputs.text = prompt
wf['7'].inputs.width = Number(width)
wf['7'].inputs.height = Number(height)
wf['8'].inputs.seed = Number(seed)
wf['10'].inputs.filename_prefix = prefix

const res = await fetch(`${host}/prompt`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt: wf }),
})
if (!res.ok) throw new Error(`queue failed: ${res.status} ${await res.text()}`)
const { prompt_id } = await res.json()

for (;;) {
  await new Promise((r) => setTimeout(r, 1500))
  const h = await (await fetch(`${host}/history/${prompt_id}`)).json()
  const entry = h[prompt_id]
  if (!entry) continue
  if (entry.status?.status_str === 'error') throw new Error(JSON.stringify(entry.status.messages.slice(-2)))
  const imgs = entry.outputs?.['10']?.images
  if (!imgs) continue
  const outDir = new URL('./output/', import.meta.url)
  for (const im of imgs) {
    const q = new URLSearchParams({ filename: im.filename, subfolder: im.subfolder, type: im.type })
    const buf = Buffer.from(await (await fetch(`${host}/view?${q}`)).arrayBuffer())
    const dest = path.join(outDir.pathname.replace(/^\/(\w:)/, '$1'), im.filename)
    fs.writeFileSync(dest, buf)
    console.log(dest, buf.length)
  }
  break
}
