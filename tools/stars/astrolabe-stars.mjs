// Posisi bintang terang untuk rete astrolab (T3.9) pada epos tertentu, dari katalog Hipparcos yang sama dengan build-sky.mjs.
// Usage: node tools/stars/astrolabe-stars.mjs [tahun=1000]
// Keluaran: tools/blender/data/astrolabe-stars.json  { epoch, stars: [{ name, hip, ra, dec, v }] } (derajat, ekuatorial epos itu)
// Metode sama dengan build-sky.mjs (gerak diri linear dari J1991,25 lalu presesi Lieske 1977); salinan fungsi ini sengaja kecil.
import fs from 'node:fs'

const year = Number(process.argv[2] ?? 1000)
const WANT = {
  32349: 'Sirius', 37279: 'Procyon', 27989: 'Betelgeuse', 24436: 'Rigel', 21421: 'Aldebaran', 24608: 'Capella',
  91262: 'Vega', 97649: 'Altair', 69673: 'Arcturus', 65474: 'Spica', 49669: 'Regulus', 102098: 'Deneb',
}
const MAS = Math.PI / 180 / 3600 / 1000
const ARCSEC = Math.PI / 180 / 3600
function precess(x, y, z, yr) {
  const t = (yr - 2000) / 100
  const zeta = (2306.2181 * t + 0.30188 * t * t + 0.017998 * t ** 3) * ARCSEC
  const zz = (2306.2181 * t + 1.09468 * t * t + 0.018203 * t ** 3) * ARCSEC
  const th = (2004.3109 * t - 0.42665 * t * t - 0.041833 * t ** 3) * ARCSEC
  const [cz, sz, cZ, sZ, ct, st] = [Math.cos(zeta), Math.sin(zeta), Math.cos(zz), Math.sin(zz), Math.cos(th), Math.sin(th)]
  return [
    (cz * ct * cZ - sz * sZ) * x + (-sz * ct * cZ - cz * sZ) * y + -st * cZ * z,
    (cz * ct * sZ + sz * cZ) * x + (-sz * ct * sZ + cz * cZ) * y + -st * sZ * z,
    cz * st * x - sz * st * y + ct * z,
  ]
}
const stars = []
for (const line of fs.readFileSync(new URL('../../data/stars/hip-v65.tsv', import.meta.url), 'utf8').split('\n')) {
  if (!line || line.startsWith('#') || line.startsWith('HIP') || line.startsWith('---')) continue
  const [hip, ra, de, , pmra, pmde, v] = line.split('\t').map((s) => s.trim())
  const name = WANT[+hip]
  if (!name) continue
  const dt = year - 1991.25
  const r = (+ra * Math.PI) / 180
  const d = (+de * Math.PI) / 180
  const r2 = r + ((pmra === '' ? 0 : +pmra) * MAS * dt) / Math.max(Math.cos(d), 1e-6)
  const d2 = d + (pmde === '' ? 0 : +pmde) * MAS * dt
  const c = Math.cos(d2)
  const [x, y, z] = precess(c * Math.cos(r2), c * Math.sin(r2), Math.sin(d2), year)
  stars.push({ name, hip: +hip, ra: +(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360).toFixed(3), dec: +((Math.asin(z) * 180) / Math.PI).toFixed(3), v: +v })
}
if (stars.length !== Object.keys(WANT).length) throw new Error(`hanya ${stars.length} bintang ditemukan`)
const out = new URL('../blender/data/astrolabe-stars.json', import.meta.url)
fs.writeFileSync(out, JSON.stringify({ epoch: year, source: 'Hipparcos (ESA 1997), VizieR I/239; CC BY-NC 3.0 IGO', stars }, null, 2) + '\n')
console.log(`epos ${year}:`, stars.map((s) => `${s.name} ${s.ra.toFixed(1)}/${s.dec.toFixed(1)}`).join(', '))
