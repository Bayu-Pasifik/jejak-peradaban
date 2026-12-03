// Uji beban T1.5: landmark ~1,5 juta segitiga pada tiap tier; mencatat LOD terpilih, segitiga digambar, fps.
// Usage: node tools/e2e/perf.mjs [url dasar] [lebar] [tinggi] [deviceScale]
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://127.0.0.1:5201'
const [w, h, dsf] = [Number(process.argv[3] ?? 1920), Number(process.argv[4] ?? 1080), Number(process.argv[5] ?? 2)]

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] })
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(`${base}/dev/load-test.html`)
await page.waitForFunction(() => window.__load?.frames > 5, null, { timeout: 120000 })
const gpu = await page.evaluate(() => {
  const g = document.createElement('canvas').getContext('webgl2')
  const e = g.getExtension('WEBGL_debug_renderer_info')
  return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'
})
console.log(`GPU: ${gpu}\nViewport ${w}x${h}, deviceScaleFactor ${dsf}`)
const rows = []
for (const tier of ['ultra', 'high', 'medium', 'low']) rows.push(await page.evaluate((t) => window.__load.run(t, 4000), tier))
console.log('tier    dpr         LOD  segitiga/frame  anggaran    fps(vsync)  ms/frame  fps maks')
for (const r of rows) console.log(`${r.tier.padEnd(7)} ${String(r.dpr).padEnd(11)} ${String(r.level).padEnd(4)} ${String(r.trisPerFrame).padStart(14)}  ${String(r.budget).padStart(9)}  ${String(r.fps).padStart(10)}  ${String(r.msPerFrame).padStart(8)}  ${String(r.maxFps).padStart(8)}`)
if (errors.length) console.log('GALAT', errors.join(' | '))
await browser.close()
