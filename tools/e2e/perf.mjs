// Uji performa Baghdad per tier (T3.11): frame time rata-rata dan p95, jumlah draw call dan segitiga, tanpa galat.
// Usage: node tools/e2e/perf.mjs [url dasar]
// Catatan: dijalankan di GPU desktop (headless, d3d11); angka tier rendah di sini bukan angka perangkat seluler.
import { chromium } from 'playwright-core'

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const errors = []
for (const [world, wname] of [[3, 'Baghdad'], [4, 'Cordoba'], [7, 'Istanbul'], [0, 'Makkah'], [9, 'Nusantara'], [2, 'Yerusalem dan Damaskus'], [5, 'Kairo dan Fez'], [6, 'Samarkand'], [8, 'Isfahan dan Agra']])
for (const tier of ['ultra', 'high', 'medium', 'low']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
  await ctx.addInitScript((t) => localStorage.setItem('jp.quality', t), tier)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`${tier}: ${e}`))
  page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(`${tier}: ${m.text()}`))
  await page.goto(`${base}/#/dunia/${world + 1}`)
  await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
  await page.waitForSelector('.loader', { state: 'detached', timeout: 30000 })
  const q = await page.evaluate(() => window.__jp.quality)
  await page.waitForTimeout(2500)
  // gerak perlahan di sepanjang dunia sambil mengukur frame
  const r = await page.evaluate(
      (wi) => new Promise((resolve) => {
        const el = document.querySelector('.scroll-layer')
        const w = el.scrollHeight - el.clientHeight
        const times = []
        let last = performance.now()
        const t0 = last
        const tick = (now) => {
          times.push(now - last)
          last = now
          const u = Math.min(1, (now - t0) / 6000)
          el.scrollTo({ top: ((wi + 0.05 + 0.9 * u) / 12) * w, behavior: 'instant' })
          if (now - t0 < 6000) requestAnimationFrame(tick)
          else {
            const s = [...times].sort((a, b) => a - b)
            resolve({ n: times.length, avg: times.reduce((a, b) => a + b, 0) / times.length, p95: s[Math.floor(s.length * 0.95)], max: s.at(-1), world: window.__jp.world })
          }
        }
        requestAnimationFrame(tick)
      }),
    world,
  )
  const info = await page.evaluate(() => window.__jp.state.quality)
  console.log(`${wname} ${tier.padEnd(6)} dipakai=${q} frame rata-rata ${r.avg.toFixed(1)} ms (${(1000 / r.avg).toFixed(0)} fps), p95 ${r.p95.toFixed(1)} ms, maks ${r.max.toFixed(0)} ms, ${r.n} frame, dunia akhir ${r.world}, state=${info}`)
  check(q === tier, `${wname} tier ${tier} dipakai (dapat ${q})`)
  check(r.p95 < 50, `${wname} tier ${tier}: p95 frame ${r.p95.toFixed(1)} ms < 50 ms`)
  check(r.world === world, `${wname} tier ${tier}: tetap di dunianya`)
  await ctx.close()
}
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
