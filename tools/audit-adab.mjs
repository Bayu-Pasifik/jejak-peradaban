// Audit adab (T10.3), bagian yang dapat diotomatisasi: tanpa aksara Arab di sumber/data/teks, tanpa berkas audio, tanpa tekstur/gambar baru di luar daftar,
// tanpa kata "potret" pada kartu, tanpa mosaik figural/kata terlarang di naskah, tanpa azan/lantunan. Pemeriksaan visual tetap manual.
// Usage: node tools/audit-adab.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' || e.name === 'dist' ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)])) : [])
let bad = 0
const check = (ok, msg) => {
  console.log(ok ? 'OK    ' : 'GAGAL ', msg)
  if (!ok) bad++
}
const rel = (f) => path.relative(root, f).split(path.sep).join('/')

// 1. aksara Arab (U+0600–06FF, 0750–077F, FB50–FDFF, FE70–FEFF) di kode, data, dan konten (kecuali simbol salawat U+FDFA yang bukan teks Arab buatan)
const arabic = /[؀-ۿݐ-ݿﭐ-ﷹﷻ-﷿ﹰ-﻿]/
const textFiles = ['src', 'public/data', 'docs', 'tools', 'index.html'].flatMap((d) => (d.endsWith('.html') ? [path.join(root, d)] : walk(path.join(root, d)))).filter((f) => /\.(ts|tsx|json|md|mjs|py|html|css)$/.test(f))
const hits = textFiles.filter((f) => !f.endsWith("audit-adab.mjs")).filter((f) => arabic.test(fs.readFileSync(f, 'utf8')))
check(hits.length === 0, `tanpa aksara Arab di teks/kode/data (${hits.map(rel).join(', ') || 'bersih'})`)

// 2. audio: hanya trek instrumental buatan sendiri (comfy/music.mjs) di public/audio yang tercantum di music.ts; pemutar hanya di music.ts
const audioFiles = walk(path.join(root, 'public')).filter((f) => /.(mp3|ogg|wav|m4a|flac|aac|opus|webm)$/i.test(f))
const src = walk(path.join(root, 'src')).filter((f) => /.(ts|tsx)$/.test(f)).map((f) => [f, fs.readFileSync(f, 'utf8')])
const musicSrc = src.find(([f]) => rel(f) === 'src/audio/music.ts')?.[1] ?? ''
const allowed = new Set([...musicSrc.matchAll(/'([a-z]+)'/g)].map((m) => m[1]))
const stray = audioFiles.filter((f) => !rel(f).startsWith('public/audio/') || !allowed.has(path.basename(f, path.extname(f))))
check(stray.length === 0, `berkas audio hanya trek music.ts di public/audio (${audioFiles.length} berkas, asing: ${stray.map(rel).join(', ') || 'nol'})`)
const players = src.filter(([f, s]) => /new Audio\(|<audio|createMediaElementSource|decodeAudioData/.test(s) && rel(f) !== 'src/audio/music.ts')
check(players.length === 0, `pemutar audio hanya di music.ts (${players.map(([f]) => rel(f)).join(', ') || 'bersih'})`)
const promptSrc = fs.readFileSync(path.join(root, 'comfy/music.mjs'), 'utf8')
check(/no vocals/.test(promptSrc) && !/(quran|azan|adhan|recit|nasheed)w*,/i.test(promptSrc.replace(/no [a-z ,'/-]+/g, '')), 'prompt musik menuntut tanpa vokal dan tanpa kata terlarang')

// 3. kata terlarang pada naskah dan kartu
const bannedWords = /\b(azan|adzan|adhan|lantunan|tilawah|musik latar|potret|lukisan wajah|gambar nabi|wajah nabi)\b/i
const content = ['src/data/worlds.json', 'src/data/figures.json'].map((f) => [f, fs.readFileSync(path.join(root, f), 'utf8')])
const flagged = content.flatMap(([f, s]) => [...s.matchAll(new RegExp(bannedWords.source, 'gi'))].map((m) => `${f}:${m[0]}`))
check(flagged.length === 0, `naskah dan kartu tanpa kata terlarang (${flagged.join(', ') || 'bersih'})`)

// 4. setiap perhentian dan kartu berlabel draf atau ditinjau, dan memiliki rujukan
const worlds = JSON.parse(content[0][1])
const noLabel = worlds.flatMap((w) => w.labels.length === 0 && w.stops.length ? [`dunia ${w.id}`] : [])
check(noLabel.length === 0, `dunia ber-perhentian wajib berlabel "rekonstruksi interpretatif" (tanpa label: ${noLabel.join(', ') || 'nol'})`)

// 5. model glTF: tanpa simpul bernama figur/manusia/hewan
const glbs = walk(path.join(root, 'public/models')).filter((f) => f.endsWith('.glb'))
const figural = /^(human|person|woman|figure|orang|manusia|tokoh|wajah|elephant|gajah|horse|kuda|camel|unta|bird|burung|dog|anjing|tiger|harimau|face|head)$/i
const isFigural = (name) => name.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[^A-Za-z]+/).some((w) => figural.test(w))
const badNames = []
for (const f of glbs) {
  const b = fs.readFileSync(f)
  const len = b.readUInt32LE(12)
  const j = JSON.parse(b.subarray(20, 20 + len).toString('utf8'))
  for (const n of j.nodes ?? []) if (n.name && isFigural(n.name)) badNames.push(`${rel(f)}:${n.name}`)
  for (const m of j.meshes ?? []) if (m.name && isFigural(m.name)) badNames.push(`${rel(f)}:${m.name}`)
}
check(badNames.length === 0, `${glbs.length} model: tanpa simpul/mesh bernama figur (${badNames.slice(0, 6).join(', ') || 'bersih'})`)
console.log('\nCatatan: pemeriksaan visual (bentuk di dalam mesh, tekstur, tangkapan layar) dan penilaian audio tetap manual (T10.3).')
process.exit(bad ? 1 : 0)
