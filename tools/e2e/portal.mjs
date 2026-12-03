// Uji portal: kekuatan 0 di luar zona, 1 di batas dunia, dunia berganti di puncak; tangkapan layar tiap tahap.
// Usage: node tools/e2e/portal.mjs [url] [--shots]
import { chromium } from 'playwright-core'

const url = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201/'
const shots = process.argv.includes('--shots')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(url)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })

const K = 4 // batas antara dunia 3 dan 4
const at = async (offset) => {
  await page.evaluate(([k, off]) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: ((k + off) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, [K, offset])
  await page.waitForTimeout(1600) // redaman scroll menetap
  return page.evaluate(() => ({ portal: window.__jp.portal, world: window.__jp.world }))
}
const rows = []
for (const off of [-0.2, -0.1, -0.05, -0.02, 0, 0.02, 0.05, 0.1, 0.2]) {
  const r = await at(off)
  rows.push([off, r])
  if (shots) await page.screenshot({ path: `.scratch/t16-${off < 0 ? 'm' : 'p'}${String(Math.abs(off)).replace('.', '_')}.png` })
}
const val = (o) => rows.find(([x]) => x === o)[1]
check(val(-0.2).portal === 0 && val(0.2).portal === 0, 'portal mati jauh dari batas')
check(val(-0.1).portal === 0 && val(0.1).portal === 0, 'portal mati di luar zona (lebar 0,08)')
check(val(0).portal > 0.99, `portal penuh di batas (${val(0).portal.toFixed(3)})`)
check(val(-0.05).portal > 0 && val(-0.05).portal < val(-0.02).portal, 'kekuatan naik mendekati batas')
check(val(0.05).portal > 0 && val(0.05).portal < val(0.02).portal, 'kekuatan turun menjauhi batas')
check(val(-0.02).world === 3 && val(0.02).world === 4, `dunia berganti di batas (${val(-0.02).world} -> ${val(0.02).world})`)
const edge = await Promise.all([0, 1].map(async (p) => {
  await page.evaluate((frac) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: frac * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, p)
  await page.waitForTimeout(1500)
  return page.evaluate(() => window.__jp.portal)
}))
check(edge[0] === 0 && edge[1] === 0, 'tidak ada portal di awal dan akhir perjalanan')
check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
