// Lembar kontak 11 portal pada kekuatan sebagian (offset -0,03 dari batas). Usage: node tools/e2e/portals-sheet.mjs [url] [keluaran.png]
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const url = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201/'
const out = process.argv[3] ?? '.scratch/portals-sheet.png'
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(url)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 })
const tiles = []
for (let k = 1; k <= 11; k++) {
  await page.evaluate((kk) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: ((kk - 0.035) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, k)
  await page.waitForTimeout(2200)
  tiles.push(await page.screenshot())
}
await browser.close()
const W = 640, H = 360
const composites = await Promise.all(tiles.map(async (b, i) => ({ input: await sharp(b).resize(W, H).toBuffer(), left: (i % 3) * W, top: Math.floor(i / 3) * H })))
await sharp({ create: { width: W * 3, height: H * 4, channels: 3, background: '#000' } }).composite(composites).png().toFile(out)
console.log('ditulis', out, errors.length ? 'GALAT: ' + errors.join(' | ') : 'tanpa galat')
