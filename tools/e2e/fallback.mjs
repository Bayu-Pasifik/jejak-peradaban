// Uji halaman statis tanpa WebGL (T9.2): 12 dunia, gambar termuat, seluruh teks perhentian, peringatan.
// Usage: node tools/e2e/fallback.mjs [url]
import { chromium } from 'playwright-core'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--disable-3d-apis', '--disable-gpu'] })
const page = await (await browser.newContext({ viewport: { width: 1000, height: 800 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(`${base}/#/dunia/1`)
await page.waitForSelector('main.static', { timeout: 30000 })
check((await page.locator('main.static section').count()) === 12, '12 dunia pada halaman statis')
check((await page.locator('main.static h3').count()) === 45, '45 perhentian lengkap dengan teks')
check((await page.locator('main.static [role=alert]').textContent()).includes('WebGL'), 'alasan fallback ditampilkan')
await page.evaluate(() => document.querySelectorAll('img.static-img').forEach((i) => (i.loading = 'eager')))
await page.waitForTimeout(2500)
const imgs = await page.evaluate(() => [...document.querySelectorAll('img.static-img')].map((i) => i.complete && i.naturalWidth === 1280))
check(imgs.length === 12 && imgs.every(Boolean), `gambar adegan termuat: ${imgs.filter(Boolean).length}/12`)
check((await page.locator('main.static img[alt=""]').count()) === 0, 'semua gambar beralt teks')
check(errors.length === 0, `galat halaman: ${errors.length}${errors.length ? ' ' + errors[0] : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
