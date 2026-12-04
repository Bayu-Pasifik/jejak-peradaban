// Unduh berkas besar dengan banyak koneksi paralel dan lanjut dari ukuran yang ada. Usage: node tools/dl-model.mjs <url> <berkas> [koneksi]
import fs from 'node:fs'

const [url, file, conc = '8'] = process.argv.slice(2)
const head = await fetch(url, { method: 'HEAD', redirect: 'follow' })
const total = Number(head.headers.get('content-length'))
if (!total) throw new Error('ukuran tidak diketahui')
const fd = fs.openSync(file, fs.existsSync(file) ? 'r+' : 'w+')
const have = fs.fstatSync(fd).size
const CH = 32 * 1024 * 1024
// potongan dimulai dari kelipatan CH di bawah ukuran yang ada (potongan terakhir yang mungkin separuh diunduh ulang)
const start = Math.floor(Math.max(0, have - CH) / CH) * CH
const chunks = []
for (let o = start; o < total; o += CH) chunks.push([o, Math.min(total - 1, o + CH - 1)])
let done = 0
async function worker() {
  while (chunks.length) {
    const [a, b] = chunks.shift()
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await fetch(url, { headers: { Range: `bytes=${a}-${b}` }, redirect: 'follow' })
        if (r.status !== 206 && r.status !== 200) throw new Error('HTTP ' + r.status)
        const buf = Buffer.from(await r.arrayBuffer())
        if (buf.length !== b - a + 1) throw new Error('potongan pendek')
        fs.writeSync(fd, buf, 0, buf.length, a)
        break
      } catch (e) {
        if (attempt > 6) throw e
        await new Promise((res) => setTimeout(res, 2000))
      }
    }
    done += 1
    console.log(`${file.split(/[\/]/).pop()} ${(Math.min(total, start + done * CH) / 1e9).toFixed(2)}/${(total / 1e9).toFixed(2)} GB`)
  }
}
await Promise.all(Array.from({ length: Number(conc) }, worker))
fs.ftruncateSync(fd, total)
fs.closeSync(fd)
console.log('selesai', file)
