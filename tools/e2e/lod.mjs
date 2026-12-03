// Uji LOD langsung di peramban headless dengan GPU nyata: sapuan jarak, histeresis, tier low.
// Usage: node tools/e2e/lod.mjs [url dasar, bawaan http://127.0.0.1:5201]
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://127.0.0.1:5201'
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] })
const page = await (await browser.newContext({ viewport: { width: 960, height: 600 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(`${base}/dev/lod-test.html`)
await page.waitForFunction(() => window.__lod?.frames > 5, null, { timeout: 60000 })

const unit = await page.evaluate(() => window.__lodUnit)
for (const [k, v] of Object.entries(unit)) check(v, `unit: ${k}`)

const at = (d, n = 8) =>
  page.evaluate(
    async ([dist, frames]) => {
      const s = window.__lod
      window.__setDist(dist)
      const f = s.frames
      while (s.frames < f + frames) await new Promise((r) => setTimeout(r, 10))
      return { d: dist, lod: s.level, tris: s.tris }
    },
    [d, n],
  )
const expectLod = async (d, lod, tris) => {
  const r = await at(d)
  check(r.lod === lod && (tris === undefined || r.tris === tris), `d=${d} -> LOD${lod} (dapat LOD${r.lod}, ${r.tris} segitiga digambar)`)
}
// tier high: ambang [5, 11, 24] dengan pita ±12%
await expectLod(4, 0, 65024)
await expectLod(5.4, 0) // di dalam pita, belum turun
await expectLod(5.7, 1, 9024)
await expectLod(10, 1)
await expectLod(12.5, 2, 960)
await expectLod(28, 3, 120)
await expectLod(22, 3) // di dalam pita (24*0.88=21,1 sampai 24*1,12=26,9), tetap LOD3
await expectLod(20, 2) // di bawah pita, naik ke LOD2
await expectLod(12.5, 2)
await expectLod(5.2, 1)
await expectLod(4.8, 1) // di dalam pita naik, belum naik
await expectLod(4.3, 0, 65024)

await page.evaluate(() => window.__setQuality('low'))
await expectLod(1.5, 1)
await expectLod(3, 1)
await page.evaluate(() => window.__setQuality('ultra'))
await expectLod(6, 0) // ambang ultra 7
await expectLod(9, 1)

check(errors.length === 0, `galat halaman: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
