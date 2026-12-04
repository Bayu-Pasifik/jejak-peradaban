// Uji dunia 0 (Makkah) dan 9 (Nusantara) pada T6.11: dimuat, perhentian naskah, bintang malam yang memudar saat fajar, tema, tanpa galat.
// Usage: node tools/e2e/phase6.mjs [url]
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 780 } })
await ctx.addInitScript(() => localStorage.setItem('jp.quality', 'ultra'))
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(`${base}/#/dunia/1`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })

const at = async (w, t, wait = 3500) => {
  await page.evaluate(([ww, tt]) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((ww + tt) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, [w, t])
  await page.waitForTimeout(wait)
}
const heading = () => page.evaluate(() => document.querySelector('.stop-heading')?.textContent ?? '')
const mounted = () => page.evaluate(() => [...window.__jp.mounted ?? []])
// strip langit di bagian atas kanvas: kecerahan maksimum dan rata-rata
const sky = async () => {
  const buf = await page.screenshot({ clip: { x: 300, y: 0, width: 680, height: 120 } })
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true })
  let max = 0
  let sum = 0
  for (let i = 0; i < data.length; i += info.channels) {
    const l = (data[i] + data[i + 1] + data[i + 2]) / 3
    max = Math.max(max, l)
    sum += l
  }
  return { max, mean: sum / (data.length / info.channels) }
}

// Makkah (dunia 0)
await at(0, 0.2)
check(await page.evaluate(() => window.__jp.world === 0), 'dunia 0 aktif di rute #/dunia/1')
check((await heading()) === 'Lembah di jalur dagang', `perhentian t=0,2: ${await heading()}`)
await at(0, 0.5)
check((await heading()) === 'Tahun Gajah', `perhentian t=0,5: ${await heading()}`)
const early = await sky()
await at(0, 0.8)
check((await heading()) === 'Al-Amin', `perhentian t=0,8: ${await heading()}`)
await at(0, 0.97)
const late = await sky()
check(late.mean > early.mean + 20, `langit fajar lebih terang daripada malam (rata-rata ${early.mean.toFixed(0)} -> ${late.mean.toFixed(0)})`)

// Wahyu dan Madinah (dunia 1): tujuh perhentian, adegan Makkah yang sama
for (const [t, h] of [[0.2, 'Iqra, bacalah'], [0.3, 'Hijrah ke Madinah'], [0.4, 'Masjid pertama di Madinah'], [0.5, 'Piagam Madinah'], [0.6, 'Perjanjian Hudaibiyah'], [0.7, 'Fathu Makkah'], [0.8, 'Haji perpisahan dan wafat']]) {
  await at(1, t)
  check((await heading()) === h, `dunia 1 t=${t}: ${await heading()}`)
}

// Nusantara (dunia 9)
await at(9, 0.2, 5000)
check(await page.evaluate(() => window.__jp.world === 9), 'dunia 9 aktif')
check((await heading()) === 'Islam tiba lewat jalur laut', `perhentian t=0,2: ${await heading()}`)
await at(9, 0.5)
check((await heading()) === 'Masjid Agung Demak', `perhentian t=0,5: ${await heading()}`)
await at(9, 0.8)
check((await heading()) === 'Warisan untuk hari ini', `perhentian t=0,8: ${await heading()}`)
check((await mounted()).includes(9), 'dunia 9 dimuat oleh Streamer')

check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
