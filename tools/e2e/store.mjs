// Uji store: bentuk state, dialog tunggal, reduced-motion mengikuti media query secara langsung.
import { chromium } from 'playwright-core'
const url = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:5201/'
let bad = 0
const check = (ok, msg) => { console.log(ok ? 'OK    ' : 'GAGAL ', msg); if (!ok) bad++ }
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(url)
await page.waitForFunction(() => window.__jp?.ready, null, { timeout: 60000 })
await page.waitForSelector('.loader', { state: 'detached' })
const s = await page.evaluate(() => window.__jp.state)
const keys = ['world', 'progress', 'stop', 'mode', 'ready', 'dialog', 'quality', 'qualityMode', 'qualityCeiling', 'reducedMotion', 'saveData', 'muted', 'volume', 'audioStarted']
check(keys.every((k) => k in s), 'state memuat semua irisan nav/ui/quality/audio')
check(s.mode === 'journey' && s.dialog === 'none' && s.muted === true && s.audioStarted === false, 'nilai awal: journey, tanpa dialog, senyap')
await page.getByRole('button', { name: 'Kualitas', exact: true }).click()
check((await page.evaluate(() => window.__jp.state.dialog)) === 'settings', 'dialog = settings saat Kualitas dibuka')
await page.keyboard.press('Escape')
await page.waitForFunction(() => window.__jp.state.dialog === 'none', null, { timeout: 3000 }).catch(() => {})
check((await page.evaluate(() => window.__jp.state.dialog)) === 'none', 'Escape mengembalikan dialog = none')
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.waitForTimeout(300)
check((await page.evaluate(() => window.__jp.state.reducedMotion)) === true, 'reducedMotion mengikuti media query tanpa muat ulang')
await page.emulateMedia({ reducedMotion: 'no-preference' })
await page.waitForTimeout(300)
check((await page.evaluate(() => window.__jp.state.reducedMotion)) === false, 'reducedMotion kembali false')
check(errors.length === 0, `galat: ${errors.length}`)
await browser.close()
process.exit(bad ? 1 : 0)
