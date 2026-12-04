// Validasi src/data/worlds.json terhadap aturan konten (CONTENT.md §5, §8).
// Usage: node tools/check-content.mjs
import fs from 'node:fs'

const worlds = JSON.parse(fs.readFileSync(new URL('../src/data/worlds.json', import.meta.url), 'utf8'))
const credits = fs.readFileSync(new URL('../docs/credits.md', import.meta.url), 'utf8')
const STATUS = new Set(['draf', 'terverifikasi', 'ditinjau'])
const problems = []
const bad = (msg) => problems.push(msg)

const knownRefs = new Set([...credits.matchAll(/^\| ([RQ]\d+) \|/gm)].map((m) => m[1]))
const slugs = new Set()
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length

worlds.forEach((w, i) => {
  const at = `dunia ${w.id} (${w.slug})`
  if (w.id !== i) bad(`${at}: id harus berurutan, diharapkan ${i}`)
  if (slugs.has(w.slug)) bad(`${at}: slug ganda`)
  slugs.add(w.slug)
  if (!w.title) bad(`${at}: judul kosong`)
  if (!(w.era && Number.isFinite(w.era.from) && Number.isFinite(w.era.to) && w.era.from <= w.era.to)) bad(`${at}: era tidak valid`)
  if (typeof w.era?.approx !== 'boolean') bad(`${at}: era.approx harus boolean`)
  const ids = new Set()
  for (const s of w.stops ?? []) {
    const sat = `${at} / ${s.id}`
    if (ids.has(s.id)) bad(`${sat}: id perhentian ganda`)
    ids.add(s.id)
    if (!STATUS.has(s.status)) bad(`${sat}: status tidak dikenal "${s.status}"`)
    for (const k of ['label', 'heading', 'body', 'fact']) if (!s[k]?.trim()) bad(`${sat}: ${k} kosong`)
    if (words(s.body ?? '') > 60) bad(`${sat}: body ${words(s.body)} kata (maks 60)`)
    if (!Array.isArray(s.refs) || s.refs.length === 0) bad(`${sat}: refs wajib tidak kosong`)
    for (const r of s.refs ?? []) if (!knownRefs.has(r)) bad(`${sat}: rujukan "${r}" tidak ada di credits.md §5`)
  }
})

const figures = JSON.parse(fs.readFileSync(new URL('../src/data/figures.json', import.meta.url), 'utf8'))
const figIds = new Set()
for (const f of figures) {
  const fat = `kartu ${f.id}`
  if (figIds.has(f.id)) bad(`${fat}: id ganda`)
  figIds.add(f.id)
  if (!['tokoh', 'karya'].includes(f.kind)) bad(`${fat}: jenis tidak dikenal`)
  if (!worlds[f.world]) bad(`${fat}: dunia ${f.world} tidak ada`)
  for (const k of ['name', 'years', 'role', 'summary', 'fact']) if (!f[k]?.trim()) bad(`${fat}: ${k} kosong`)
  if (words(f.summary ?? '') > 45) bad(`${fat}: summary ${words(f.summary)} kata (maks 45)`)
  if (/potret|lukisan wajah/i.test(JSON.stringify(f))) bad(`${fat}: tanpa potret`)
  if (!Array.isArray(f.refs) || f.refs.length === 0) bad(`${fat}: refs wajib tidak kosong`)
  for (const r of f.refs ?? []) if (!knownRefs.has(r)) bad(`${fat}: rujukan "${r}" tidak ada di credits.md §5`)
}

for (const w of worlds) for (const st of w.stops) if (!credits.includes("perhentian `" + st.id + "`")) bad(`dunia ${w.id} / ${st.id}: tidak ada di tabel pemeriksaan fakta credits.md §6`)
for (const f of figures) if (!credits.includes("kartu `" + f.id + "`")) bad(`kartu ${f.id}: tidak ada di tabel pemeriksaan fakta credits.md §6`)

const stops = worlds.reduce((n, w) => n + w.stops.length, 0)
console.log(`${worlds.length} dunia, ${stops} perhentian, ${knownRefs.size} kode rujukan dikenal`)
if (problems.length) {
  console.error(problems.map((p) => 'GAGAL  ' + p).join('\n'))
  process.exit(1)
}
console.log('OK     konten valid')
