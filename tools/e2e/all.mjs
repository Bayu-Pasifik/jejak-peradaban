// Jalankan seluruh rangkaian e2e berurutan dan ringkas hasilnya. Exit 1 bila ada yang gagal.
// Usage: node tools/e2e/all.mjs [url]   (server dev/preview harus sudah jalan)
import { spawnSync } from 'node:child_process'

const url = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201/').replace(/\/$/, '')
// smoke: pemetaan scroll -> dunia, kontinuitas kamera, streaming, galat konsol. route: deep link, pembuka, penutup.
const suites = ['smoke', 'route', 'stops', 'rail', 'portal', 'store', 'astrolabe', 'surgical', 'istanbul', 'phase6', 'phase7', 'audio', 'explore', 'cards', 'motion', 'a11y', 'fallback', 'mobile', 'interludes', 'lod', 'tier', 'perf']
const results = []
for (const name of suites) {
  const t0 = Date.now()
  const r = spawnSync(process.execPath, [new URL(`./${name}.mjs`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), url], { encoding: 'utf8' })
  const out = (r.stdout ?? '') + (r.stderr ?? '')
  const fails = out.split('\n').filter((l) => l.startsWith('GAGAL'))
  const ok = r.status === 0 && fails.length === 0
  results.push({ name, ok, secs: ((Date.now() - t0) / 1000).toFixed(1) })
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name} (${results.at(-1).secs} dtk)`)
  if (!ok) console.log((fails.length ? fails.join('\n') : out.slice(-600)) + '\n')
}
const bad = results.filter((r) => !r.ok).length
console.log(`\n${results.length - bad}/${results.length} rangkaian lulus`)
process.exit(bad ? 1 : 0)
