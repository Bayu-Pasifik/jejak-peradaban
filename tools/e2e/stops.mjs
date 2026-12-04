// Uji magnet perhentian dan panel naratif (dunia 0 punya 6 perhentian: t = 0,2 / 0,32 / 0,44 / 0,56 / 0,68 / 0,8).
// Usage: node tools/e2e/stops.mjs [url] [--shots]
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

const scrollToT = (world, t) =>
  page.evaluate(([w, tt]) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: ((w + tt) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, [world, t])
const state = () => page.evaluate(() => ({ p: window.__jp.progress, panel: document.querySelector('.stop-panel')?.dataset.active, heading: document.querySelector('.stop-heading')?.textContent ?? '' }))
const tOf = (p) => p * 12 - Math.floor(p * 12)

// 1. dekat perhentian ke-4 (t=0,56): ditarik ke t=0,56
await scrollToT(0, 0.59)
await page.waitForTimeout(2200)
let s = await state()
check(Math.abs(tOf(s.p) - 0.56) < 0.004, `magnet menarik 0,59 -> 0,56 (dapat ${tOf(s.p).toFixed(4)})`)
check(s.panel === 'true' && s.heading === 'Iqra, bacalah', `panel tampil di perhentian: "${s.heading}"`)
if (shots) await page.screenshot({ path: '.scratch/t17-stop.png' })

// 1b. tombol Rujukan, status, dan dialog
const refs = await page.evaluate(() => ({ status: document.querySelector('.stop-status')?.textContent, btn: !!document.querySelector('.stop-refs-btn'), inert: document.querySelector('.stop-panel').inert }))
check(refs.btn && !refs.inert && /Draf/.test(refs.status ?? ''), `tombol Rujukan aktif, status: "${refs.status}"`)
await page.getByRole('button', { name: 'Rujukan', exact: true }).click()
await page.waitForSelector('dialog[open] .refs-list')
const list = await page.evaluate(() => [...document.querySelectorAll('.refs-list li')].map((li) => li.textContent))
check(list.length === 2 && list[0].startsWith('R2') && list[1].startsWith('Q1') && list.every((x) => x.length > 8), `dialog memuat R2 dan Q1: ${JSON.stringify(list).slice(0, 140)}`)
if (shots) await page.screenshot({ path: '.scratch/t24-refs.png' })
await page.keyboard.press('Escape')
check(!(await page.evaluate(() => document.querySelector('dialog[open]'))), 'Escape menutup dialog rujukan')

// 2. jauh dari perhentian (t=0,06, jarak 0,14 > 0,07): tidak ditarik
await scrollToT(0, 0.06)
await page.waitForTimeout(1500)
s = await state()
check(Math.abs(tOf(s.p) - 0.06) < 0.004, `tidak ditarik di luar radius (t=${tOf(s.p).toFixed(4)})`)
check(s.panel === 'false', 'panel tersembunyi di luar jendela panel')
check(await page.evaluate(() => document.querySelector('.stop-panel').inert), 'panel nonaktif tidak dapat difokus (inert)')

// 3. perhentian pertama dan ketiga
for (const [t0, name] of [[0.17, 'Lembah di jalur dagang'], [0.84, 'Masjid pertama di Madinah']]) {
  await scrollToT(0, t0)
  await page.waitForTimeout(2200)
  s = await state()
  const want = t0 < 0.5 ? 0.2 : 0.8
  check(Math.abs(tOf(s.p) - want) < 0.004 && s.heading === name, `perhentian ${want}: ${s.heading}`)
}

// 4. dunia tanpa perhentian: tidak ada magnet dan tidak ada panel
await scrollToT(5, 0.5)
await page.waitForTimeout(1500)
s = await state()
check(Math.abs(tOf(s.p) - 0.5) < 0.004 && s.panel === 'false', 'dunia tanpa perhentian: tidak ada magnet/panel')

check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
