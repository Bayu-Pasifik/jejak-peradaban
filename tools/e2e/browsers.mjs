// Uji lintas peramban dan situs hidup (T10.4, T10.5): Chromium, Firefox, WebKit memuat situs, merender kanvas atau fallback statis, deep link, tanpa galat halaman.
// Usage: node tools/e2e/browsers.mjs [url]   (contoh: https://bayu-pasifik.github.io/jejak-peradaban/)
import { chromium, firefox, webkit } from 'playwright-core'

const base = (process.argv[2] ?? 'http://localhost:5173/').replace(/\/?$/, '/')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
for (const [name, type] of [['chromium', chromium], ['firefox', firefox], ['webkit', webkit]]) {
  let browser
  try {
    browser = await type.launch(name === 'chromium' ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {})
  } catch (e) {
    check(false, `${name}: gagal diluncurkan (${String(e).split('\n')[0]})`)
    continue
  }
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  const failed = []
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`))
  try {
    await page.goto(base, { waitUntil: 'load', timeout: 60000 })
    await page.waitForSelector('canvas, main.static', { timeout: 60000 })
    const mode = (await page.locator('canvas').count()) ? 'kanvas WebGL' : 'fallback statis'
    await page.waitForTimeout(4000)
    check(true, `${name}: ${mode} tampil`)
    check((await page.title()).includes('Jejak Peradaban'), `${name}: judul halaman`)
    check((await page.locator('h1').count()) >= 1, `${name}: ada h1`)
    await page.goto(`${base}#/dunia/5`, { waitUntil: 'load' })
    await page.waitForTimeout(3000)
    check(/dunia\/5/.test(page.url()), `${name}: deep link #/dunia/5 dipertahankan`)
  } catch (e) {
    check(false, `${name}: ${String(e).split('\n')[0]}`)
  }
  check(errors.length === 0, `${name}: galat halaman ${errors.length}${errors[0] ? ' - ' + errors[0].slice(0, 120) : ''}`)
  check(failed.filter((f) => !/favicon/.test(f)).length === 0, `${name}: respons gagal ${failed.length}${failed[0] ? ' - ' + failed[0] : ''}`)
  await browser.close()
}
process.exit(bad ? 1 : 0)
