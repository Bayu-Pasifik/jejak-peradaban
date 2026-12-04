// Pengukuran web vitals dan pemeriksaan dasar SEO/aksesibilitas (T9.7), pengganti sementara Lighthouse: FCP, LCP, CLS, total blocking time perkiraan,
// dengan profil desktop dan seluler (CPU 4x lebih lambat, jaringan 4G cepat). Usage: node tools/e2e/vitals.mjs [url]
import { chromium } from 'playwright-core'

const base = (process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201').replace(/\/$/, '')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
for (const [name, opts, cpu, lcpMax] of [
  ['desktop', { viewport: { width: 1350, height: 940 } }, 1, 2500],
  ['seluler', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, 4, 4000],
]) {
  const ctx = await browser.newContext(opts)
  await ctx.addInitScript(() => {
    localStorage.setItem('jp.motionAck', '1')
    window.__vit = { lcp: 0, cls: 0, fcp: 0, tbt: 0 }
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__vit.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vit.cls += e.value }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__vit.fcp = e.startTime }).observe({ type: 'paint', buffered: true })
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 50) window.__vit.tbt += e.duration - 50 }).observe({ type: 'longtask', buffered: true })
  })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  await page.goto(`${base}/#/dunia/1`)
  await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 120000 })
  await page.waitForSelector('.loader', { state: 'detached', timeout: 90000 })
  await page.waitForTimeout(3000)
  const v = await page.evaluate(() => window.__vit)
  console.log(`      ${name}: FCP ${v.fcp.toFixed(0)} ms, LCP ${v.lcp.toFixed(0)} ms, CLS ${v.cls.toFixed(3)}, TBT ${v.tbt.toFixed(0)} ms`)
  check(v.fcp < 1800, `${name}: FCP < 1800 ms`)
  check(v.lcp < lcpMax, `${name}: LCP < ${lcpMax} ms`)
  check(v.cls < 0.1, `${name}: CLS < 0.1`)
  if (name === 'desktop') {
    const seo = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.content ?? '',
      viewport: document.querySelector('meta[name=viewport]')?.content ?? '',
      imgNoAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      h1: document.querySelectorAll('h1').length,
      main: document.querySelectorAll('main').length,
    }))
    check(seo.lang === 'id' && seo.title.length > 10 && seo.desc.length > 50 && /width=device-width/.test(seo.viewport), `meta dasar: lang=${seo.lang}, judul ${seo.title.length} huruf, deskripsi ${seo.desc.length} huruf`)
    check(seo.imgNoAlt === 0 && seo.h1 >= 1 && seo.main === 1, `gambar tanpa alt: ${seo.imgNoAlt}, h1: ${seo.h1}, main: ${seo.main}`)
  }
  await ctx.close()
}
await browser.close()
process.exit(bad ? 1 : 0)
