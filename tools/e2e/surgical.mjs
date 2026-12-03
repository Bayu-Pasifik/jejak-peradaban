// Uji interlude alat bedah az-Zahrawi: tombol hanya di dunia Cordoba, dialog, simpul bernama, anotasi, tanpa Ibnu Firnas, Escape.
// Usage: node tools/e2e/surgical.mjs [url] [--shots]
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const url = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201/'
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
await page.goto(url)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
await page.waitForSelector('.loader', { state: 'detached' })

const vis = () => page.evaluate(() => { const e = document.querySelector('.surg-open'); return { v: e.dataset.visible, tab: e.tabIndex } })
let b = await vis()
check(b.v === 'false' && b.tab === -1, 'tombol alat bedah tersembunyi dan tidak dapat difokus di dunia 1')

await page.keyboard.press('5')
await page.waitForFunction(() => window.__jp.world === 4, null, { timeout: 20000 })
await page.waitForTimeout(600)
b = await vis()
check(b.v === 'true' && b.tab === 0, 'tombol alat bedah tampil di dunia Cordoba')

await page.getByRole('button', { name: 'Lihat alat bedah 3D' }).click()
await page.waitForSelector('dialog.astro[open] canvas', { timeout: 20000 })
await page.waitForFunction(() => window.__surg?.nodes?.length >= 6, null, { timeout: 20000 })
const nodes = await page.evaluate(() => window.__surg.nodes)
check(['Tray', 'Scalpel', 'Forceps', 'Cautery', 'Probe', 'Hook'].every((n) => nodes.includes(n)), `simpul model bernama: ${nodes.join(', ')}`)
check((await page.evaluate(() => window.__jp.state.dialog)) === 'surgical', 'state dialog = surgical')

await page.getByRole('button', { name: 'Besi kauter' }).click()
await page.waitForTimeout(300)
let d = await page.evaluate(() => ({ desc: document.querySelector('.astro-desc').textContent, tool: window.__surg.tool }))
check(/kauterisasi/.test(d.desc) && d.tool === 'cautery', 'anotasi besi kauter tampil dan alat ditandai')
await page.getByRole('button', { name: 'Besi kauter' }).click()
d = await page.evaluate(() => document.querySelector('.astro-desc').textContent)
check(/sekitar 200 alat/.test(d), 'tanpa alat terpilih: teks umum az-Zahrawi (sekitar 200 alat)')
const text = await page.evaluate(() => document.querySelector('dialog.astro').textContent)
check(/bukan salinan/.test(text) && /belum ditinjau ahli/.test(text), 'catatan "bukan salinan" dan "belum ditinjau ahli" tampil')
check(!/Firnas/i.test(text), 'tidak menyebut Ibnu Firnas (VERIFICATION V-42)')

if (shots) {
  await page.waitForTimeout(600)
  await page.screenshot({ path: '.scratch/t49-surg.png' })
}
const shot = await page.locator('.astro-view').screenshot()
const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true })
let lit = 0
for (let i = 0; i < data.length; i += info.channels) if (data[i] > 90 && data[i] > data[i + 2] + 30) lit++
check(lit > 3000, `area model memuat nampan dan logam (${lit} piksel hangat)`)

await page.keyboard.press('Escape')
await page.waitForTimeout(500)
check(!(await page.evaluate(() => document.querySelector('dialog.astro[open]'))), 'Escape menutup dialog')
check((await page.evaluate(() => window.__jp.state.dialog)) === 'none', 'state dialog kembali none')
check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
