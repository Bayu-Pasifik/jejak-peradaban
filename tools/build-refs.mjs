// Bangun src/data/refs.json dari tabel rujukan di docs/credits.md (baris "| R12 | teks |" dan "| Q1 | teks |").
// Usage: node tools/build-refs.mjs          (menulis berkas)
//        node tools/build-refs.mjs --check  (gagal bila berkas tidak sinkron dengan credits.md)
import fs from 'node:fs'

const credits = fs.readFileSync(new URL('../docs/credits.md', import.meta.url), 'utf8')
const refs = [...credits.matchAll(/^\| ([RQ]\d+) \| (.+?) \|\s*$/gm)].map((m) => ({ code: m[1], text: m[2].trim() }))
const seen = new Set()
for (const r of refs) {
  if (seen.has(r.code)) throw new Error(`kode rujukan ganda di credits.md: ${r.code}`)
  seen.add(r.code)
}
const next = JSON.stringify(refs, null, 2) + '\n'
const target = new URL('../src/data/refs.json', import.meta.url)
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : ''
  if (cur.replace(/\r\n/g, '\n') !== next) {
    console.error('GAGAL  src/data/refs.json tidak sinkron dengan docs/credits.md; jalankan: npm run refs')
    process.exit(1)
  }
  console.log(`OK     refs.json sinkron (${refs.length} rujukan)`)
} else {
  fs.writeFileSync(target, next)
  console.log(`ditulis ${refs.length} rujukan`)
}
