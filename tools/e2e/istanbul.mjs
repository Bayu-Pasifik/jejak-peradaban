// Uji dunia Istanbul (T5.10): dimuat, perhentian naskah, tombol interlude hanya di dunia ini, dialog peta/astrolab, tema pagi ke senja, Escape, tanpa galat.
// Usage: node tools/e2e/istanbul.mjs [url] [--shots]
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
const shots = process.argv.includes('--shots')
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
await page.goto(`${base}/#/dunia/1`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
await page.waitForSelector('.loader', { state: 'detached' })

const btn = () => page.evaluate(() => { const e = [...document.querySelectorAll('.surg-open')].find((x) => /peta dan astrolab/.test(x.textContent)); return { v: e.dataset.visible, tab: e.tabIndex } })
let b = await btn()
check(b.v === 'false' && b.tab === -1, 'tombol peta/astrolab tersembunyi dan tidak dapat difokus di dunia 1')

await page.goto(`${base}/#/dunia/8`)
await page.waitForFunction(() => window.__jp.world === 7, null, { timeout: 30000 })
await page.waitForTimeout(1500)
check(await page.evaluate(() => window.__jp.world === 7), 'rute #/dunia/8 membuka dunia Istanbul (indeks 7)')
b = await btn()
check(b.v === 'true' && b.tab === 0, 'tombol peta/astrolab tampil di dunia Istanbul')

// perhentian naskah pada t lokal 0,3 (Hagia Sophia) dan 0,6 (peta)
const stopAt = async (u) => {
  await page.evaluate((f) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((7 + f) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, u)
  await page.waitForTimeout(2500)
  return page.evaluate(() => document.querySelector('.stop-panel h2, .stop h2, [data-stop] h2')?.textContent ?? '')
}
check((await stopAt(0.3)) === 'Hagia Sophia', 'perhentian t=0,3: Hagia Sophia')
check((await stopAt(0.6)) === 'Peta dan astrolab', 'perhentian t=0,6: Peta dan astrolab')
if (shots) await page.screenshot({ path: '.scratch/ist-t06.png' })

// tema: warna langit (strip atas kanvas) pagi lebih terang dan kurang ungu daripada senja
const sky = async (u) => {
  await stopAt(u)
  const buf = await page.screenshot({ clip: { x: 560, y: 0, width: 160, height: 30 } })
  const st = await sharp(buf).stats()
  return st.channels.slice(0, 3).map((c) => c.mean)
}
const early = await sky(0.12)
const late = await sky(0.9)
check(early[0] + early[1] + early[2] > late[0] + late[1] + late[2] && late[2] > late[1], `langit pagi lebih terang (${early.map(Math.round)}) dari senja ungu (${late.map(Math.round)}, biru > hijau)`)
if (shots) await page.screenshot({ path: '.scratch/ist-t09.png' })

await page.getByRole('button', { name: 'Lihat peta dan astrolab' }).click()
await page.waitForSelector('dialog.astro[open] canvas', { timeout: 20000 })
check((await page.evaluate(() => window.__jp.state.dialog)) === 'piri', 'state dialog = piri')
check(await page.getByRole('button', { name: 'Peta Piri Reis (1513)' }).getAttribute('aria-pressed') === 'true', 'tab peta aktif bawaan')
await page.getByRole('button', { name: 'Astrolab', exact: true }).click()
await page.waitForTimeout(1500)
check(await page.getByRole('button', { name: 'Astrolab', exact: true }).getAttribute('aria-pressed') === 'true', 'tab astrolab dapat dipilih')
check(/domain publik/.test(await page.locator('dialog.astro[open]').innerText()), 'catatan lisensi domain publik tampil')
await page.keyboard.press('Escape')
await page.waitForTimeout(400)
check((await page.evaluate(() => window.__jp.state.dialog)) === 'none', 'Escape menutup dialog')

check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
