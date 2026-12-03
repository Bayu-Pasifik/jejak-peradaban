// Uji rel garis waktu: konversi Hijriah, tombol per dunia, klik, pintasan papan ketik, dialog menahan pintasan.
// Usage: node tools/e2e/rail.mjs [url] [--shots]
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
await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 })

// 1. konversi Hijriah terhadap tahun yang dikenal
const hj = await page.evaluate(async () => {
  const m = await import('/src/lib/hijri.ts')
  return { y632: m.formatHijri(632), y750: m.formatHijri(750), y1258: m.formatHijri(1258), y1453: m.formatHijri(1453), y1492: m.formatHijri(1492), y570: m.formatHijri(570), y622: m.formatHijri(622), y2026: m.formatHijri(2026),
    era0: m.formatEraHijri({ from: 570, to: 610, approx: true }), era1: m.formatEraHijri({ from: 610, to: 632, approx: false }), era3: m.formatEraHijri({ from: 750, to: 1258, approx: false }) }
})
check(hj.y632 === '11 H', `632 M = ${hj.y632} (benar: 11 H)`)
check(hj.y750 === '132 H', `750 M = ${hj.y750} (benar: 132 H)`)
check(hj.y1258 === '656 H', `1258 M = ${hj.y1258} (benar: 656 H)`)
check(hj.y1453 === '857 H', `1453 M = ${hj.y1453} (benar: 857 H)`)
check(hj.y1492 === '897 H', `1492 M = ${hj.y1492} (benar: 897 H)`)
check(/SH$/.test(hj.y570) && /^\d+ H$/.test(hj.y622) && hj.y2026 === '1448 H', `570 M = ${hj.y570}, 622 M = ${hj.y622}, 2026 M = ${hj.y2026}`)
check(hj.era0 === '≈ 54–12 SH' || /SH$/.test(hj.era0), `era dunia 0: ${hj.era0}`)
check(hj.era1.includes('SH') && hj.era1.includes('H'), `era dunia 1 melintasi Hijrah: ${hj.era1}`)
check(hj.era3 === '≈ 132–656 H', `era Baghdad: ${hj.era3}`)

// 2. struktur rel
const info = await page.evaluate(() => ({ ticks: document.querySelectorAll('.rail-tick').length, labels: [...document.querySelectorAll('.rail-tick')].map((b) => b.getAttribute('aria-label')), active: [...document.querySelectorAll('.rail-tick')].findIndex((b) => b.dataset.active === 'true') }))
check(info.ticks === 12, `12 tombol dunia (dapat ${info.ticks})`)
check(info.labels[3] === 'Dunia 4: Baghdad, 750–1258 M', `label aksesibel: "${info.labels[3]}"`)
check(info.active === 0, 'dunia 1 aktif di awal')

const waitWorld = (w) => page.waitForFunction((ww) => window.__jp.world === ww, w, { timeout: 12000 }).then(() => true, () => false)

// 3. klik
await page.locator('.rail-tick').nth(6).click()
check(await waitWorld(6), 'klik titik 7 melompat ke dunia 7 (Samarkand)')
await page.waitForTimeout(800)
const eraText = await page.evaluate(() => document.querySelector('.rail-era').textContent)
check(/1370–1500 M/.test(eraText) && /H/.test(eraText), `era aktif di rel: "${eraText}"`)
if (shots) await page.screenshot({ path: '.scratch/t23-rail.png' })

// 4. papan ketik
for (const [key, want] of [['3', 2], ['0', 9], ['-', 10], ['=', 11], ['[', 10], [']', 11], ['Home', 0], ['End', 11], ['5', 4]]) {
  await page.keyboard.press(key)
  check(await waitWorld(want), `tombol "${key}" -> dunia ${want + 1}`)
}

// 5. dialog menahan pintasan
await page.getByRole('button', { name: 'Kredit', exact: true }).click()
await page.keyboard.press('2')
await page.waitForTimeout(1200)
check((await page.evaluate(() => window.__jp.world)) === 4, 'pintasan diabaikan saat dialog terbuka')
await page.keyboard.press('Escape')

check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
