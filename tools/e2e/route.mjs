// Uji rute #/dunia/N, pembuka, dan penutup.
// Usage: node tools/e2e/route.mjs [url dasar] [--shots]
import { chromium } from 'playwright-core'

const base = (process.argv.find((a) => a.startsWith('http')) ?? 'http://127.0.0.1:5201/').replace(/\/?$/, '/')
const shots = process.argv.includes('--shots')
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()))
const ready = async () => {
  await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
  await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 })
}
const scrollTo = (f) =>
  page.evaluate((frac) => {
    const el = document.querySelector('.scroll-layer')
    el.scrollTo({ top: frac * (el.scrollHeight - el.clientHeight), behavior: 'instant' })
  }, f)

// 1. unit parseHash
await page.goto(base)
await ready()
const unit = await page.evaluate(async () => {
  const m = await import('/src/world/route.ts')
  return [m.parseHash('#/dunia/1'), m.parseHash('#/dunia/12'), m.parseHash('#/dunia/0'), m.parseHash('#/dunia/13'), m.parseHash('#/dunia/abc'), m.parseHash(''), m.parseHash('#/dunia/5/'), m.hashFor(3)]
})
check(JSON.stringify(unit) === JSON.stringify([0, 11, null, null, null, null, 4, '#/dunia/4']), `parseHash/hashFor: ${JSON.stringify(unit)}`)

// 2. pembuka
let st = await page.evaluate(() => ({ intro: document.querySelector('.intro').dataset.visible, outro: document.querySelector('.outro').dataset.visible }))
check(st.intro === 'true' && st.outro === 'false', 'pembuka tampil di awal, penutup tersembunyi')
if (shots) await page.screenshot({ path: '.scratch/t25-intro.png' })
await scrollTo(0.2)
await page.waitForTimeout(1500)
st = await page.evaluate(() => document.querySelector('.intro').dataset.visible)
check(st === 'false', 'pembuka hilang setelah menggulir')

// 3. hash mengikuti dunia aktif
await scrollTo(7.5 / 12)
await page.waitForFunction(() => location.hash === '#/dunia/8', null, { timeout: 8000 }).catch(() => {})
check(await page.evaluate(() => location.hash === '#/dunia/8'), `hash mengikuti dunia aktif (${await page.evaluate(() => location.hash)})`)
check((await page.evaluate(() => history.length)) <= 2, 'tidak menambah riwayat peramban')

// 4. hashchange
await page.evaluate(() => (location.hash = '#/dunia/2'))
await page.waitForFunction(() => window.__jp.world === 1, null, { timeout: 12000 }).catch(() => {})
check((await page.evaluate(() => window.__jp.world)) === 1, 'hashchange #/dunia/2 -> dunia 2')
await page.evaluate(() => (location.hash = '#/dunia/99'))
await page.waitForTimeout(1200)
check((await page.evaluate(() => window.__jp.world)) === 1, 'hash tidak valid diabaikan')

// 5. tautan langsung: langsung di dunia 5 tanpa melewati dunia lain
const visited = new Set()
await page.goto(`${base}#/dunia/5`, { waitUntil: 'commit' })
await page.evaluate(() => {
  window.__seen = new Set()
  setInterval(() => window.__jp && window.__seen.add(window.__jp.world), 5)
})
await page.reload()
await page.evaluate(() => {
  window.__seen = new Set()
  setInterval(() => window.__jp && window.__seen.add(window.__jp.world), 5)
})
await ready()
await page.waitForTimeout(1500)
const deep = await page.evaluate(() => ({ world: window.__jp.world, seen: [...window.__seen], mounted: window.__jp.mounted, hash: location.hash }))
check(deep.world === 4 && deep.hash === '#/dunia/5', `tautan langsung membuka dunia 5 (dapat ${deep.world + 1}, ${deep.hash})`)
check(deep.seen.every((w) => w === 4 || w === 0) && !deep.seen.some((w) => w > 0 && w < 4), `tidak melewati dunia perantara (terlihat: ${deep.seen})`)
check(JSON.stringify(deep.mounted) === '[3,4,5]', `hanya dunia 4–6 dimuat: ${JSON.stringify(deep.mounted)}`)

// 6. penutup dan mulai dari awal
await scrollTo(1)
await page.waitForTimeout(1800)
st = await page.evaluate(() => ({ outro: document.querySelector('.outro').dataset.visible, inert: document.querySelector('.outro').inert, title: document.querySelector('.outro h2').textContent }))
check(st.outro === 'true' && !st.inert && st.title === 'Warisan untuk hari ini', `penutup tampil: "${st.title}"`)
if (shots) await page.screenshot({ path: '.scratch/t25-outro.png' })
await page.getByRole('button', { name: 'Mulai dari awal' }).click()
await page.waitForTimeout(1500)
st = await page.evaluate(() => ({ w: window.__jp.world, p: window.__jp.progress, intro: document.querySelector('.intro').dataset.visible }))
check(st.w === 0 && st.p < 0.012 && st.intro === 'true', `mulai dari awal kembali ke pembuka (dunia ${st.w + 1}, progres ${st.p.toFixed(3)})`)

check(errors.length === 0, `galat: ${errors.length}${errors.length ? ' ' + errors.join(' | ') : ''}`)
await browser.close()
process.exit(bad ? 1 : 0)
