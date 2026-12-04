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
const pose = async (f, expectWorld) => {
  await page.evaluate((frac) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: frac * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, f)
  // tunggu sampai redaman scroll konvergen (pose kamera tidak berubah antar dua pembacaan), maksimal 12 detik;
  // adegan berat (dunia dengan model besar) membuat frame lambat sehingga waktu tetap tidak cukup
  // adegan berat (Baghdad, Cordoba) membuat frame tersendat: pose dianggap konvergen hanya bila dunia sudah yang diharapkan dan
  // pose diam pada tiga pembacaan berturut-turut, bukan satu pembacaan saat main thread macet
  let last = null
  let still = 0
  for (let i = 0; i < 80; i++) {
    await page.waitForTimeout(300)
    const cur = await page.evaluate(() => ({ t: window.__jp.t, w: window.__jp.world, cam: [...window.__jp.cam] }))
    const calm = last && Math.hypot(...cur.cam.map((v, k) => v - last.cam[k])) < 1e-3
    still = calm && cur.w === expectWorld ? still + 1 : 0
    if (still >= 3) return cur
    last = cur
  }
  return last
}
const before = await pose(4 / 12 - 0.0003, 3)
const after = await pose(4 / 12 + 0.0003, 4)
const jump = Math.hypot(...before.cam.map((v, i) => v - after.cam[i]))
check(before.w === 3 && after.w === 4, `batas dunia 3 -> 4 (dapat ${before.w} -> ${after.w})`)
check(jump < 0.5, `kamera kontinu di batas dunia (lompatan ${jump.toFixed(3)})`)
check(before.t > 0.99 && after.t < 0.01, `t di batas: ${before.t.toFixed(3)} -> ${after.t.toFixed(3)}`)

// Streaming: hanya dunia aktif ±1 dimuat dan tidak ada kebocoran sumber daya setelah bolak-balik.
const stream = await page.evaluate(async () => {
  const el = document.querySelector('.scroll-layer')
  const max = el.scrollHeight - el.clientHeight
  const go = async (w) => {
    el.scrollTo({ top: ((w + 0.5) / 12) * max, behavior: 'instant' })
    await new Promise((r) => setTimeout(r, 700))
    // tunggu dunia terpasang sesuai jendela aktif ±1 (pelepasan dunia lama bisa lambat di adegan berat)
    for (let i = 0; i < 40 && !(window.__jp.world === w && window.__jp.mounted.length === Math.min(w + 1, 11) - Math.max(w - 1, 0) + 1); i++) await new Promise((r) => setTimeout(r, 200))
    return { w: window.__jp.world, m: window.__jp.mounted, res: window.__jp.resources }
  }
  const base = await go(0)
  let peak = 0
  let badMounts = 0
  for (let lap = 0; lap < 2; lap++) {
    for (let w = 0; w < 12; w++) {
      const s = await go(w)
      peak = Math.max(peak, s.res)
      if (s.m.length > 3 || !s.m.includes(w)) badMounts++
    }
    for (let w = 11; w >= 0; w--) await go(w)
  }
  return { base: base.res, peak, end: (await go(0)).res, badMounts }
})
check(stream.badMounts === 0, 'streaming: dunia aktif selalu dimuat, maksimal 3 dimuat')
check(stream.end === stream.base, `tanpa kebocoran sumber daya (awal ${stream.base}, puncak ${stream.peak}, akhir ${stream.end})`)

check(errors.length === 0, `galat konsol/halaman: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
