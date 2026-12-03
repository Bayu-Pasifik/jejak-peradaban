// Uji tier kualitas: deteksi GPU, panel pengaturan, persistensi pilihan, LOD sadar anggaran.
// Usage: node tools/e2e/tier.mjs [url dasar]
import { chromium } from 'playwright-core'

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))

await page.goto(`${base}/`)
await page.waitForFunction(() => window.__jp?.ready && window.__gpu !== undefined, null, { timeout: 60000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 })
const gpu = await page.evaluate(() => window.__gpu)
let st = await page.evaluate(() => ({ mode: window.__jp.qualityMode, q: window.__jp.quality, c: window.__jp.ceiling }))
console.log(`GPU: ${gpu}`)
const expected = /rtx\s*(20|30|40|50)\d\d/i.test(gpu) ? 'ultra' : null
if (expected) check(st.q === expected && st.c === expected, `GPU kelas atas terdeteksi -> ${expected} (dapat ${st.q}, batas ${st.c})`)
check(st.mode === 'auto', 'mode awal Otomatis')

// panel pengaturan
await page.getByRole('button', { name: 'Kualitas', exact: true }).click()
await page.waitForSelector('dialog[open] input[name=quality]')
await page.check('input[name=quality][value=low]')
st = await page.evaluate(() => ({ mode: window.__jp.qualityMode, q: window.__jp.quality, hud: document.querySelector('.hud-meta').textContent }))
check(st.mode === 'low' && st.q === 'low' && /kualitas low/.test(st.hud), `pilihan manual Rendah berlaku (${st.q}; HUD: ${st.hud})`)
const saved = await page.evaluate(() => localStorage.getItem('jp.quality'))
check(saved === 'low', `pilihan disimpan (localStorage = ${saved})`)
await page.keyboard.press('Escape')
check(!(await page.evaluate(() => document.querySelector('dialog.credits[open]'))), 'dialog tertutup dengan Escape')

// muat ulang: pilihan bertahan dan tidak ditimpa deteksi GPU
await page.reload()
await page.waitForFunction(() => window.__jp?.ready && window.__gpu !== undefined, null, { timeout: 60000 })
st = await page.evaluate(() => ({ mode: window.__jp.qualityMode, q: window.__jp.quality }))
check(st.mode === 'low' && st.q === 'low', `setelah muat ulang tetap Rendah (${st.mode}/${st.q})`)

await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 })
// kembali ke Otomatis
await page.getByRole('button', { name: 'Kualitas', exact: true }).click()
await page.check('input[name=quality][value=auto]')
st = await page.evaluate(() => ({ mode: window.__jp.qualityMode, q: window.__jp.quality, c: window.__jp.ceiling }))
check(st.mode === 'auto' && st.q === st.c, `Otomatis kembali ke batas atas (${st.q}/${st.c})`)

// LOD sadar anggaran (landmark 1,5 juta): ultra LOD0, high LOD0, medium LOD1, low LOD2
await page.goto(`${base}/dev/load-test.html`)
await page.waitForFunction(() => window.__load?.frames > 5, null, { timeout: 60000 })
const lods = {}
for (const q of ['ultra', 'high', 'medium', 'low']) {
  const r = await page.evaluate(async (t) => {
    window.__load.setTier(t)
    const f = window.__load.frames
    while (window.__load.frames < f + 15) await new Promise((x) => setTimeout(x, 10))
    return { lod: window.__load.level, tris: window.__load.tris }
  }, q)
  lods[q] = r
}
console.log('LOD per tier:', JSON.stringify(lods))
check(lods.ultra.lod === 0 && lods.high.lod === 0, 'ultra dan high memakai LOD0 (1,5 juta)')
check(lods.medium.lod === 1 && lods.medium.tris === 375000, `medium turun ke LOD1 (${lods.medium.tris} segitiga, anggaran 1,2 juta × 0,6)`)
check(lods.low.lod === 2, `low memakai LOD2 (${lods.low.tris} segitiga)`)

check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
