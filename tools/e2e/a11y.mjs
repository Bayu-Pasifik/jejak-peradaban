// Uji aksesibilitas (T9.3, T9.4): tautan lewati, konten semantik, nama aksesibel, ukuran target, fokus papan ketik, wilayah live.
// Usage: node tools/e2e/a11y.mjs [url]
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
try {
  execFileSync('node', ['tools/contrast.mjs'], { stdio: 'pipe' })
  check(true, 'kontras warna antarmuka lulus AA (tools/contrast.mjs)')
} catch (e) {
  check(false, `kontras warna: ${e.stdout}`)
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 780 } })
await ctx.addInitScript(() => localStorage.setItem('jp.motionAck', '1'))
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
await page.goto(`${base}/#/dunia/5`)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 90000 })
await page.waitForSelector('.loader', { state: 'detached', timeout: 60000 })
await page.waitForTimeout(2500)

// konten semantik
const sem = await page.evaluate(() => ({ h2: document.querySelectorAll('#konten h2').length, h3: document.querySelectorAll('#konten h3').length, h1: document.querySelectorAll('h1').length }))
check(sem.h2 === 12 && sem.h3 === 45, `konten semantik: ${sem.h2} dunia, ${sem.h3} perhentian`)
check(await page.evaluate(() => document.querySelectorAll('main').length === 1), 'satu landmark main')
// tautan lewati: Tab pertama
await page.evaluate(() => document.activeElement?.blur())
await page.keyboard.press('Tab')
check(await page.evaluate(() => document.activeElement?.className === 'skip-link'), 'Tab pertama ke tautan lewati')
await page.waitForTimeout(400)
check(await page.evaluate(() => document.activeElement.getBoundingClientRect().top >= 0), 'tautan lewati terlihat saat fokus')
await page.keyboard.press('Enter')
check(await page.evaluate(() => document.activeElement?.id === 'konten'), 'Enter memindahkan fokus ke konten')

// nama aksesibel pada semua kontrol
const unnamed = await page.evaluate(() => [...document.querySelectorAll('button, a[href], input, [role=button]')].filter((e) => !(e.getAttribute('aria-label') || e.textContent?.trim() || e.labels?.[0]?.textContent?.trim() || e.getAttribute('title'))).map((e) => e.outerHTML.slice(0, 80)))
check(unnamed.length === 0, `semua kontrol punya nama (${unnamed.join(' | ')})`)

// ukuran target >= 24x24 px (WCAG 2.2 AA 2.5.8) untuk kontrol yang terlihat
const small = await page.evaluate(() => [...document.querySelectorAll('button, a[href], input[type=radio], input[type=range]')]
  .filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0' && !e.closest('[inert]') && !e.closest('.sr-only') && !e.classList.contains('skip-link') && r.top < innerHeight && r.bottom > 0 })
  .map((e) => { const r = e.getBoundingClientRect(); return { c: (e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) } })
  .filter((x) => x.w < 24 || x.h < 24))
check(small.length === 0, `target interaktif >= 24x24 px (kecil: ${JSON.stringify(small)})`)

// fokus terlihat: setelah Tab ke tombol, ada outline atau perubahan latar
await page.evaluate(() => document.querySelector('.sound-btn').focus())
const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' || s.backgroundColor !== 'rgba(0, 0, 0, 0)' })
check(ring, 'fokus papan ketik terlihat pada tombol suara')

// wilayah live: judul dunia diumumkan, tanpa persentase yang berubah-ubah
const live = await page.evaluate(() => ({ regions: [...document.querySelectorAll('[aria-live]')].map((e) => e.className), metaHidden: document.querySelector('.hud-meta')?.getAttribute('aria-hidden') }))
check(live.regions.includes('hud') && live.metaHidden === 'true', `wilayah live HUD tanpa persen: ${live.regions.join(',')}`)
await page.evaluate(() => { const el = document.querySelector('.scroll-layer'); el.scrollTo({ top: (6.5 / 12) * (el.scrollHeight - el.clientHeight), behavior: 'instant' }) })
await page.waitForFunction(() => document.querySelector('.hud-name')?.textContent === 'Samarkand', null, { timeout: 15000 }).catch(() => {})
check((await page.locator('.hud-name').textContent()) === 'Samarkand', 'HUD (live) mengumumkan dunia baru')
check(errors.length === 0, `galat konsol: ${errors.length}${errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
