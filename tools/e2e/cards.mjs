// Uji kartu tokoh/karya (T8.4) dan kartu bagikan (T8.5).
// Usage: node tools/e2e/cards.mjs [url]
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 780 }, acceptDownloads: true })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(`${base}/#/dunia/5`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
await page.waitForTimeout(2000)

// kartu
await page.getByRole('button', { name: 'Tokoh dan karya' }).click()
await page.waitForSelector('dialog.cards[open] .card', { timeout: 20000 })
const total = await page.locator('dialog.cards .card').count()
check(total === 12, `kartu total ${total} (12)`)
const first = await page.locator('dialog.cards .cards-grid').first().locator('.card h3').allTextContents()
check(first.includes('Az-Zahrawi') && first.includes('Ibnu Rusyd') && first.includes('At-Tasrif'), `kartu dunia ini (Cordoba): ${first.join(', ')}`)
check((await page.locator('dialog.cards img').count()) === 0, 'tanpa gambar potret (hanya lambang SVG)')
check((await page.locator('dialog.cards svg.card-emblem').count()) === total, 'tiap kartu punya lambang geometris')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)
check(await page.evaluate(() => window.__jp.state.dialog) === 'none', 'Escape menutup kartu')

// kartu bagikan
await page.evaluate(() => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((4 + 0.5) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) })
await page.waitForTimeout(3500)
const dl = page.waitForEvent('download', { timeout: 20000 })
await page.getByRole('button', { name: 'Bagikan' }).click()
const d = await dl
check(/^jejak-peradaban-cordoba-.*\.png$/.test(d.suggestedFilename()), `nama berkas ${d.suggestedFilename()}`)
const path = await d.path()
if (process.env.SAVE_SHARE) await d.saveAs(process.env.SAVE_SHARE)
const meta = await sharp(path).metadata()
check(meta.width === 1200 && meta.height === 630, `ukuran ${meta.width}×${meta.height}`)
const st = await sharp(path).stats()
check(st.channels.some((c) => c.stdev > 20), `gambar tidak kosong (stdev ${st.channels.map((c) => c.stdev.toFixed(0)).join('/')})`)
await page.waitForTimeout(500)
check((await page.locator('.stop-share-msg').textContent()).includes('diunduh'), 'status "diunduh" tampil')
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
