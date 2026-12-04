// Uji interlude 3D generik (T7.4): tombol hanya di dunianya, dialog, simpul bernama, bagian terpilih, Escape, tanpa galat.
// Usage: node tools/e2e/interludes.mjs [url] [--shots]
import { chromium } from 'playwright-core'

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
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })

const vis = (id) => page.evaluate((i) => { const e = document.querySelector(`[data-interlude="${i}"]`); return { v: e.dataset.visible, tab: e.tabIndex } }, id)
const cases = [
  ['obscura', 5, 'Lihat kamera obscura 3D', ['ObsRuang', 'ObsLubang', 'ObsLayar', 'ObsBenda', 'ObsBayangan', 'ObsSinar'], 'Lubang jarum'],
  ['jazari', 3, 'Lihat jam air 3D', ['JzMenara', 'JzTangki', 'JzMangkuk', 'JzPelampung', 'JzKatrol'], 'Mangkuk berlubang'],
  ['paper', 8, 'Lihat lembar naskah berhias 3D', ['PpTumpukan', 'PpBingkai', 'PpPanel', 'PpPena'], 'Qalam dan tinta'],
  ['compass', 9, 'Lihat kompas laut 3D', ['KpKotak', 'KpMawar', 'KpJarum', 'KpKaca'], 'Jarum magnet'],
]
for (const [id, world, label, nodes, partName] of cases) {
  let b = await vis(id)
  check(b.v === 'false' && b.tab === -1, `${id}: tombol tersembunyi di dunia 1`)
  await page.evaluate((w) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((w + 0.5) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, world)
  await page.waitForFunction((w) => window.__jp.world === w, world, { timeout: 20000 })
  await page.waitForTimeout(1200)
  b = await vis(id)
  check(b.v === 'true' && b.tab === 0, `${id}: tombol tampil di dunia ${world}`)
  await page.getByRole('button', { name: label }).click()
  await page.waitForSelector('dialog.astro[open] canvas', { timeout: 20000 })
  await page.waitForFunction((n) => window.__interlude?.nodes && n.every((x) => window.__interlude.nodes.includes(x)), nodes, { timeout: 20000 })
  check((await page.evaluate(() => window.__jp.state.dialog)) === id, `${id}: state dialog`)
  await page.getByRole('button', { name: partName, exact: true }).click()
  await page.waitForTimeout(400)
  check(await page.getByRole('button', { name: partName, exact: true }).getAttribute('aria-pressed') === 'true', `${id}: bagian "${partName}" terpilih`)
  if (shots) await page.screenshot({ path: `.scratch/int-${id}.png` })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  check((await page.evaluate(() => window.__jp.state.dialog)) === 'none', `${id}: Escape menutup`)
}
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
