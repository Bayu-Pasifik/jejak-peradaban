// Uji gerak berkurang dan peringatan sensitivitas gerak (T9.1).
// Usage: node tools/e2e/motion.mjs [url]
import { chromium } from 'playwright-core'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const errors = []
const open = async (ctxOpts = {}, hash = '#/dunia/1') => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 780 }, ...ctxOpts })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
  await page.goto(`${base}/${hash}`)
  await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
  await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
  await page.waitForTimeout(800)
  return { ctx, page }
}
const attr = (page) => page.evaluate(() => [document.documentElement.dataset.motion, window.__jp.state.reducedMotion])

// 1. kunjungan pertama: peringatan tampil, gerak penuh
let { ctx, page } = await open()
check((await page.locator('.motion-notice').count()) === 1, 'peringatan gerak tampil di kunjungan pertama')
check(JSON.stringify(await attr(page)) === '["full",false]', `gerak penuh awal: ${await attr(page)}`)
await page.getByRole('button', { name: 'Kurangi gerak' }).click()
await page.waitForTimeout(400)
check(JSON.stringify(await attr(page)) === '["reduce",true]', `setelah memilih kurangi: ${await attr(page)}`)
check((await page.locator('.motion-notice').count()) === 0, 'peringatan hilang')
// animasi CSS dimatikan
const dur = await page.evaluate(() => getComputedStyle(document.querySelector('.intro-cue')).animationDuration)
check(parseFloat(dur) < 0.01, `animasi petunjuk dimatikan (${dur})`)
// 2. pilihan tersimpan setelah muat ulang, tanpa peringatan
await page.reload()
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForTimeout(800)
check(JSON.stringify(await attr(page)) === '["reduce",true]', 'pilihan tersimpan setelah muat ulang')
check((await page.locator('.motion-notice').count()) === 0, 'tanpa peringatan ulang')
// 3. pengaturan: ubah ke gerak penuh
await page.getByRole('button', { name: 'Kualitas' }).click()
await page.getByLabel('Gerak penuh').check()
await page.waitForTimeout(300)
check(JSON.stringify(await attr(page)) === '["full",false]', `Gerak penuh dari pengaturan: ${await attr(page)}`)
await ctx.close()

// 4. pengaturan sistem prefers-reduced-motion diikuti pada mode otomatis
;({ ctx, page } = await open({ reducedMotion: 'reduce' }))
check(JSON.stringify(await attr(page)) === '["reduce",true]', `ikuti pengaturan sistem: ${await attr(page)}`)
check((await page.locator('.motion-notice').count()) === 0, 'tanpa peringatan bila sistem sudah meminta gerak berkurang')
await ctx.close()

// 5. mode berkurang: portal hanya memudar (uSimple) dan gulir tanpa redaman
;({ ctx, page } = await open({ reducedMotion: 'reduce' }, '#/dunia/4'))
await page.evaluate(() => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: (4.3 / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) })
await page.waitForTimeout(500)
const d = await page.evaluate(() => Math.abs(window.__jp.progress - window.__jp.state.progress))
check(d < 0.001, 'state tetap sinkron dengan gulir')
await ctx.close()
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
