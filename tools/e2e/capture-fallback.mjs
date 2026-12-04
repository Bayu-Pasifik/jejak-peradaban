// Ambil tangkapan adegan tiap dunia untuk halaman statis (T9.2) ke public/fallback/dunia-N.webp.
// Usage: node tools/e2e/capture-fallback.mjs [url]   (server dev harus jalan)
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import fs from 'node:fs'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5173').replace(/\/$/, '')
fs.mkdirSync('public/fallback', { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
await ctx.addInitScript(() => { localStorage.setItem('jp.quality', 'high'); localStorage.setItem('jp.motionAck', '1') })
const page = await ctx.newPage()
await page.goto(`${base}/#/dunia/1`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
// sembunyikan antarmuka agar tangkapan hanya adegan
await page.addStyleTag({ content: '.hud,.brand,.rail,.stop-panel,.footer,.sound-btn,.explore-btn,.cards-btn,.astro-open,.intro,.outro,.motion-notice,.skip-link{display:none!important}' })
for (let w = 0; w < 12; w++) {
  const t = [0, 2, 3, 4, 5, 6, 7, 9].includes(w) ? 0.35 : 0.5
  await page.evaluate(([ww, tt]) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((ww + tt) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, [w, t])
  await page.waitForFunction((x) => window.__jp.world === x, w, { timeout: 20000 }).catch(() => {})
  await page.waitForTimeout(4500)
  const buf = await page.screenshot()
  const out = `public/fallback/dunia-${w + 1}.webp`
  await sharp(buf).webp({ quality: 68 }).toFile(out)
  console.log(out, fs.statSync(out).size)
}
await browser.close()
