// Uji dunia Fase 7 (T7.6): Yerusalem dan Damaskus (id 2), Kairo dan Fez (id 5), Samarkand (id 6): dimuat, model LOD terunduh, perhentian naskah, tanpa galat.
// Usage: node tools/e2e/phase7.mjs [url]
import { chromium } from 'playwright-core'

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
const models = new Map()
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
page.on('response', (r) => /\/models\/(levant|cairo|samarkand|isfahan|modern)\//.test(r.url()) && models.set(r.url().split('/models/')[1], r.status()))
await page.goto(`${base}/#/dunia/1`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })

const at = async (w, t, wait = 3500) => {
  await page.evaluate(([ww, tt]) => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: ((ww + tt) / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) }, [w, t])
  await page.waitForTimeout(wait)
}
const heading = () => page.evaluate(() => document.querySelector('.stop-heading')?.textContent ?? '')

const plan = [
  [2, 'levant', [[0.2, 'Para khalifah pertama'], [0.4, 'Penyatuan mushaf'], [0.6, 'Kubah Shakhrah di Yerusalem'], [0.8, 'Masjid Umayyah Damaskus']], ['dome_LOD0.glb', 'umayyad_LOD0.glb']],
  [8, 'isfahan', [[0.2, 'Dua kekaisaran'], [0.5, 'Masjid Imam di Naqsh-e Jahan'], [0.8, 'Taj Mahal di Agra']], ['taj_LOD0.glb', 'imam_LOD0.glb']],
  [10, 'modern', [[0.2, 'Percetakan dan naskah baru'], [0.5, 'Organisasi dan kemerdekaan'], [0.8, 'Masjid Istiqlal']], ['press_LOD0.glb', 'national_LOD0.glb']],
  [11, 'modern', [[0.2, 'Masjid masa kini'], [0.5, 'Ilmu pengetahuan hari ini'], [0.8, 'Umat yang beragam']], ['national11_LOD0.glb']],
  [5, 'cairo', [[0.2, 'Al-Azhar di Kairo'], [0.5, 'Al-Qarawiyyin di Fez'], [0.8, 'Ibnu al-Haitham dan ruang gelap']], ['azhar_LOD0.glb', 'qarawiyyin_LOD0.glb', 'minaret_LOD0.glb']],
  [6, 'samarkand', [[0.2, 'Madrasah Ulugh Beg di Registan'], [0.5, 'Observatorium Ulugh Beg'], [0.8, 'Gur-e-Amir']], ['registan_LOD0.glb', 'observatory_LOD0.glb', 'guremir_LOD0.glb']],
]
for (const [w, dir, stops, files] of plan) {
  await at(w, 0.1, 5000)
  await page.waitForFunction((x) => window.__jp.world === x, w, { timeout: 20000 }).catch(() => {})
  check(await page.evaluate((x) => window.__jp.world === x, w), `dunia ${w} aktif`)
  for (const [t, name] of stops) {
    await at(w, t)
    check((await heading()) === name, `dunia ${w} t=${t}: ${await heading()}`)
  }
  for (const f of files) check(models.get(`${dir}/${f}`) === 200, `dunia ${w}: ${f} terunduh (${models.get(`${dir}/${f}`)})`)
}
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
