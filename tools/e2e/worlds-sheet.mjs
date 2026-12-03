// Lembar kontak 12 dunia pada t=0,5 (untuk tinjauan visual). Usage: node tools/e2e/worlds-sheet.mjs [url] [keluaran.png]
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const url = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201/'
const out = process.argv[3] ?? '.scratch/worlds-sheet.png'
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage()
await page.goto(url)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 })
const tiles = []
for (let w = 0; w < 12; w++) {
  await page.evaluate((world) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: ((world + 0.5) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, w)
  await page.waitForTimeout(2600)
  tiles.push(await page.screenshot())
}
await browser.close()
const W = 640, H = 360
const composites = await Promise.all(tiles.map(async (b, i) => ({ input: await sharp(b).resize(W, H).toBuffer(), left: (i % 3) * W, top: Math.floor(i / 3) * H })))
await sharp({ create: { width: W * 3, height: H * 4, channels: 3, background: '#000' } }).composite(composites).png().toFile(out)
console.log('ditulis', out)
