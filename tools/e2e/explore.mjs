// Uji mode Jelajah (T8.3): tombol, hotspot per perhentian, klik membuka kartu, seret memutar kamera dalam batas, kembali ke Perjalanan.
// Usage: node tools/e2e/explore.mjs [url]
import { chromium } from 'playwright-core'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 780 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(`${base}/#/dunia/5`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
await page.waitForTimeout(2500)

check((await page.locator('.hotspot').count()) === 0, 'mode Perjalanan: tanpa hotspot')
await page.getByRole('button', { name: 'Mode Jelajah' }).click()
await page.waitForTimeout(1500)
check(await page.evaluate(() => window.__jp.state.mode) === 'explore', 'mode berganti ke Jelajah')
const n = await page.locator('.hotspot').count()
check(n === 7, `hotspot Cordoba: ${n} (7 perhentian)`)
check(await page.evaluate(() => getComputedStyle(document.querySelector('.scroll-layer')).pointerEvents) === 'none', 'layer scroll tidak menangkap pointer')

await page.locator('.hotspot').nth(2).click()
await page.waitForTimeout(3500)
check((await page.locator('.stop-heading').textContent()) === 'At-Tasrif dan alat bedah', `kartu perhentian ke-3: ${await page.locator('.stop-heading').textContent()}`)
check(await page.locator('.hotspot[data-active="true"]').count() === 1, 'hotspot aktif ditandai')

// titik awal seret: cari titik kanvas yang bebas dari hotspot dan panel
const [sx, sy] = await page.evaluate(() => { for (let y = 120; y < 700; y += 40) for (let x = 200; x < 800; x += 40) if (document.elementFromPoint(x, y) instanceof HTMLCanvasElement) return [x, y]; return [300, 150] })
const cam0 = await page.evaluate(() => [...window.__jp.cam])
await page.mouse.move(sx, sy)
await page.mouse.down()
await page.mouse.move(1000, 330, { steps: 12 })
await page.mouse.up()
await page.waitForTimeout(1500)
const cam1 = await page.evaluate(() => [...window.__jp.cam])
const d = Math.hypot(...cam1.map((v, i) => v - cam0[i]))
check(d > 0.3, `seret memutar kamera (geser ${d.toFixed(2)})`)
await page.mouse.move(sx, sy)
await page.mouse.down()
await page.mouse.move(-5000, 400, { steps: 30 })
await page.mouse.up()
await page.waitForTimeout(1500)
const cam2 = await page.evaluate(() => [...window.__jp.cam])
check(cam2.every(Number.isFinite) && Math.hypot(...cam2.map((v, i) => v - cam0[i])) < 40, 'orbit dibatasi (kamera tidak lari)')

await page.keyboard.press('Escape')
await page.waitForTimeout(1500)
check(await page.evaluate(() => window.__jp.state.mode) === 'journey', 'Escape kembali ke Perjalanan')
check((await page.locator('.hotspot').count()) === 0, 'hotspot hilang')
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
