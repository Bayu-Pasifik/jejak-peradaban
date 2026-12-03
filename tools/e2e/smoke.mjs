// Uji asap: halaman termuat, kanvas ada, scroll memetakan ke dunia, tanpa galat konsol.
// Usage: node tools/e2e/smoke.mjs [url]
import { chromium } from 'playwright-core'

const url = process.argv[2] ?? 'http://127.0.0.1:5201/'
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))

await page.goto(url)
await page.waitForSelector('canvas')
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
check(true, 'kanvas dan state siap')

const expected = [
  [0, 0],
  [0.3, 3],
  [0.55, 6],
  [0.99, 11],
]
for (const [f, world] of expected) {
  await page.evaluate((frac) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: frac * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, f)
  await page.waitForFunction((w) => window.__jp.world === w, world, { timeout: 5000 }).catch(() => {})
  const got = await page.evaluate(() => window.__jp.world)
  check(got === world, `scroll ${f} -> dunia ${world} (dapat ${got})`)
}

// Kamera tidak melompat di batas dunia (jalur bersambung) dan t berada di 0..1.
const pose = async (f) => {
  await page.evaluate((frac) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: frac * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, f)
  await page.waitForTimeout(1800)
  return page.evaluate(() => ({ t: window.__jp.t, w: window.__jp.world, cam: [...window.__jp.cam] }))
}
const before = await pose(4 / 12 - 0.0015)
const after = await pose(4 / 12 + 0.0015)
const jump = Math.hypot(...before.cam.map((v, i) => v - after.cam[i]))
check(before.w === 3 && after.w === 4, `batas dunia 3 -> 4 (dapat ${before.w} -> ${after.w})`)
check(jump < 1, `kamera kontinu di batas dunia (lompatan ${jump.toFixed(3)})`)
check(before.t > 0.9 && after.t < 0.1, `t di batas: ${before.t.toFixed(3)} -> ${after.t.toFixed(3)}`)

check(errors.length === 0, `galat konsol/halaman: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
