// Uji kelas perangkat seluler (T9.6) secara emulasi: viewport ponsel, sentuh, tier awal, memori heap JS, sumber daya GPU, dan perjalanan 12 dunia.
// BUKAN pengganti uji di Safari iOS atau Android nyata (GPU dan batas memori berbeda); lihat catatan di docs/TASKS.md.
// Usage: node tools/e2e/mobile.mjs [url]
import { chromium } from 'playwright-core'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] })
const errors = []
for (const [name, ctxOpts, mem] of [
  ['ponsel kelas menengah (390x844, DPR 2, memori 4 GB)', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, 4],
  ['ponsel kelas bawah (360x740, DPR 2, memori 2 GB)', { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, 2],
]) {
  const ctx = await browser.newContext(ctxOpts)
  await ctx.addInitScript((m) => {
    Object.defineProperty(navigator, 'deviceMemory', { get: () => m })
    localStorage.setItem('jp.motionAck', '1')
  }, mem)
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`))
  page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(`${name}: ${m.text()}`))
  await page.goto(`${base}/#/dunia/1`)
  await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
  await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
  const tier = await page.evaluate(() => window.__jp.quality)
  check(tier === 'low' || tier === 'medium', `${name}: tier awal ${tier} (bukan ultra/high)`)
  let peakHeap = 0
  let peakMounted = 0
  let peakRes = 0
  for (let w = 0; w < 12; w++) {
    await page.evaluate((x) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((x + 0.5) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, w)
    await page.waitForFunction((x) => window.__jp.world === x, w, { timeout: 20000 }).catch(() => {})
    await page.waitForTimeout(2500)
    const m = await page.evaluate(() => ({ heap: performance.memory?.usedJSHeapSize ?? 0, mounted: window.__jp.mounted.length, res: window.__jp.resources, world: window.__jp.world }))
    peakHeap = Math.max(peakHeap, m.heap)
    peakMounted = Math.max(peakMounted, m.mounted)
    peakRes = Math.max(peakRes, typeof m.res === 'number' ? m.res : (m.res?.total ?? 0))
    if (m.world !== w) check(false, `${name}: dunia ${w} tidak tercapai (dapat ${m.world})`)
  }
  console.log(`      heap JS puncak ${(peakHeap / 1048576).toFixed(0)} MB, dunia termuat puncak ${peakMounted}, sumber daya GPU puncak ${peakRes}, tier akhir ${await page.evaluate(() => window.__jp.quality)}`)
  check(peakHeap < 400 * 1048576, `${name}: heap JS puncak < 400 MB`)
  check(peakMounted <= 3, `${name}: paling banyak 3 dunia termuat`)
  await ctx.close()
}
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
