// Uji mixer audio (T8.1): mulai senyap, tombol menyalakan, level lapisan berganti per dunia, bisu mengembalikan master 0, tanpa galat.
// Usage: node tools/e2e/audio.mjs [url]
import { chromium } from 'playwright-core'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 780 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(`${base}/#/dunia/1`)
await page.waitForFunction(() => window.__jp?.ready && window.__audio, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
const dbg = () => page.evaluate(() => window.__audio())

let d = await dbg()
check(d.state === 'none' && d.muted === true, `mulai senyap, tanpa audio (${d.state})`)
const btn = page.getByRole('button', { name: 'Nyalakan suara ambient' })
check(await btn.getAttribute('aria-pressed') === 'false', 'tombol suara: aria-pressed false')
await btn.click()
await page.waitForTimeout(1500)
d = await dbg()
check(d.state === 'running' && d.muted === false, `suara menyala: ${d.state}`)

await page.waitForTimeout(3500)
d = await dbg()
check(d.music?.some((m) => m.name === 'makkah' && m.level > 0.05 && !m.paused), `backsound dunia 0 terdengar: ${JSON.stringify(d.music)}`)

const go = async (w) => {
  await page.evaluate((x) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((x + 0.5) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, w)
  await page.waitForFunction((x) => window.__jp.world === x, w, { timeout: 20000 })
}
await go(3)
await page.waitForTimeout(500)
await page.waitForTimeout(4500)
d = await dbg()
check(d.music?.some((m) => m.name === 'baghdad' && m.level > 0.05) && !d.music?.some((m) => m.name === 'makkah' && m.level > 0.01), `backsound berganti ke Baghdad: ${JSON.stringify(d.music)}`)
await go(7)
await page.waitForTimeout(4500)
d = await dbg()

await page.getByRole('button', { name: 'Matikan suara ambient' }).click()
await page.waitForTimeout(2500)
d = await dbg()
check(d.muted === true, "bisu: muted true")
check(d.music?.every((m) => m.level < 0.01), `bisu: musik senyap ${JSON.stringify(d.music)}`)
check(!d.layers, "tidak ada lapisan sintesis peramban (hanya trek generate)")
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
