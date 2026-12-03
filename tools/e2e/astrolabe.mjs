// Uji interlude astrolab: tombol hanya di dunia Baghdad, dialog, model bernama, pegangan memutar bagian, anotasi, Escape.
// Usage: node tools/e2e/astrolabe.mjs [url] [--shots]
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

let b = await page.evaluate(() => { const e = document.querySelector('.astro-open'); return { v: e.dataset.visible, tab: e.tabIndex } })
check(b.v === 'false' && b.tab === -1, 'tombol astrolab tersembunyi dan tidak dapat difokus di dunia 1')

await page.keyboard.press('4')
await page.waitForFunction(() => window.__jp.world === 3, null, { timeout: 15000 })
await page.waitForTimeout(600)
b = await page.evaluate(() => { const e = document.querySelector('.astro-open'); return { v: e.dataset.visible, tab: e.tabIndex } })
check(b.v === 'true' && b.tab === 0, 'tombol astrolab tampil di dunia Baghdad')

await page.getByRole('button', { name: 'Lihat astrolab 3D' }).click()
await page.waitForSelector('dialog.astro[open] canvas', { timeout: 20000 })
await page.waitForFunction(() => window.__astro?.nodes?.length >= 6, null, { timeout: 20000 })
const nodes = await page.evaluate(() => window.__astro.nodes)
check(['Mater', 'Tympan', 'Rete', 'Rule', 'Pin', 'Throne'].every((n) => nodes.includes(n)), `simpul model bernama: ${nodes.join(', ')}`)
check((await page.evaluate(() => window.__jp.state.dialog)) === 'astrolabe', 'state dialog = astrolabe')

// pegangan memutar bagian
const sliders = page.locator('dialog.astro input[type=range]')
await sliders.nth(0).fill('90')
await page.waitForTimeout(400)
let a = await page.evaluate(() => window.__astro)
check(Math.abs(a.rete + Math.PI / 2) < 0.02, `rete diputar 90 derajat (rotasi ${a.rete.toFixed(3)})`)
await sliders.nth(1).fill('180')
await page.waitForTimeout(400)
a = await page.evaluate(() => window.__astro)
check(Math.abs(a.rule + Math.PI) < 0.02, `penunjuk diputar 180 derajat (rotasi ${a.rule.toFixed(3)})`)

// anotasi
await page.getByRole('button', { name: 'Pelat (tympan)' }).click()
await page.waitForTimeout(300)
let d = await page.evaluate(() => ({ desc: document.querySelector('.astro-desc').textContent, part: window.__astro.part }))
check(/33,3 derajat LU/.test(d.desc) && d.part === 'tympan', 'anotasi pelat tampil dan bagian ditandai')
await page.getByRole('button', { name: 'Pelat (tympan)' }).click()
d = await page.evaluate(() => document.querySelector('.astro-desc').textContent)
check(/menentukan waktu, arah kiblat/.test(d), 'tanpa bagian terpilih: teks kegunaan umum')
check(await page.evaluate(() => /tanpa tulisan/i.test(document.querySelector('dialog.astro').textContent)), 'catatan "tanpa tulisan" dan "belum ditinjau ahli" tampil')

// otomatis
await page.getByLabel('Putar otomatis').check()
const r1 = await page.evaluate(() => window.__astro.rete)
await page.waitForTimeout(1200)
const r2 = await page.evaluate(() => window.__astro.rete)
check(Math.abs(r2 - r1) > 0.05, `putar otomatis menggerakkan rete (${r1.toFixed(2)} -> ${r2.toFixed(2)})`)
await page.getByLabel('Putar otomatis').uncheck()

if (shots) {
  await page.waitForTimeout(600)
  await page.screenshot({ path: '.scratch/t39-astro.png' })
}
// tangkapan area model tidak kosong: ada piksel kuning-emas terang
const shot = await page.locator('.astro-view').screenshot()
const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true })
let gold = 0
for (let i = 0; i < data.length; i += info.channels) if (data[i] > 150 && data[i + 1] > 100 && data[i + 2] < 120 && data[i] > data[i + 2] + 50) gold++
check(gold > 2000, `area model memuat logam keemasan (${gold} piksel)`)

await page.keyboard.press('Escape')
await page.waitForTimeout(500)
check(!(await page.evaluate(() => document.querySelector('dialog.astro[open]'))), 'Escape menutup dialog')
check((await page.evaluate(() => window.__jp.state.dialog)) === 'none', 'state dialog kembali none')
check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
