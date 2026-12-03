// Bangun peta bintang untuk epos tertentu dari katalog Hipparcos (ESA 1997, via VizieR I/239/hip_main).
// Usage: node tools/stars/build-sky.mjs [tahun ...]   (bawaan: 600 2026)
// Masukan : data/stars/hip-v65.tsv  (HIP, RAICRS, DEICRS, Plx, pmRA, pmDE, Vmag, B-V; V <= 6,5)
// Keluaran: public/data/sky-<tahun>.bin  Float32 [x, y, z, V, B-V] per bintang (vektor satuan ekuatorial epos itu)
//           public/data/sky-<tahun>.json meta
// Metode  : gerak diri linear dari epos katalog J1991,25 (tanpa kecepatan radial), lalu presesi Lieske 1977
//           dari J2000 ke epos target. Cukup untuk tampilan visual; galat posisi bintang bergerak cepat
//           bisa beberapa menit busur pada 1400 tahun. Bukan untuk perhitungan astrometri.
import fs from 'node:fs'

const years = process.argv.slice(2).map(Number).filter(Number.isFinite)
if (years.length === 0) years.push(600, 2026)

const src = new URL('../../data/stars/hip-v65.tsv', import.meta.url)
const rows = []
for (const line of fs.readFileSync(src, 'utf8').split('\n')) {
  if (!line || line.startsWith('#') || line.startsWith('HIP') || line.startsWith('---')) continue
  const f = line.split('\t').map((s) => s.trim())
  const [hip, ra, de, plx, pmra, pmde, v, bv] = f
  if (!hip || ra === '' || de === '' || v === '') continue
  rows.push({
    hip: +hip,
    ra: (+ra * Math.PI) / 180,
    de: (+de * Math.PI) / 180,
    pmra: pmra === '' ? 0 : +pmra, // mas/yr, sudah dikali cos(dec)
    pmde: pmde === '' ? 0 : +pmde,
    v: +v,
    bv: bv === '' ? 0.6 : +bv,
  })
}

const MAS = Math.PI / 180 / 3600 / 1000
const ARCSEC = Math.PI / 180 / 3600
const CAT_EPOCH = 1991.25
const J2000_YEAR = 2000.0

function precess(x, y, z, year) {
  const t = (year - J2000_YEAR) / 100 // abad Julian dari J2000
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

function positionAt(r, year) {
  const dt = year - CAT_EPOCH
  const cd = Math.cos(r.de)
  // gerak diri linear pada bola; pmra sudah mengandung cos(dec)
  const ra = r.ra + (r.pmra * MAS * dt) / Math.max(cd, 1e-6)
  const de = r.de + r.pmde * MAS * dt
  const c = Math.cos(de)
  // koordinat ICRS ~ J2000 (selisih < 0,05 detik busur, diabaikan)
  return precess(c * Math.cos(ra), c * Math.sin(ra), Math.sin(de), year)
}

fs.mkdirSync(new URL('../../public/data/', import.meta.url), { recursive: true })
for (const year of years) {
  const buf = new Float32Array(rows.length * 5)
  rows.forEach((r, i) => {
    const [x, y, z] = positionAt(r, year)
    buf.set([x, y, z, r.v, r.bv], i * 5)
  })
  const out = new URL(`../../public/data/sky-${year}.bin`, import.meta.url)
  fs.writeFileSync(out, Buffer.from(buf.buffer))
  fs.writeFileSync(
    new URL(`../../public/data/sky-${year}.json`, import.meta.url),
    JSON.stringify({ epoch: year, count: rows.length, stride: 5, fields: ['x', 'y', 'z', 'V', 'B-V'], source: 'Hipparcos (ESA 1997), VizieR I/239, V<=6.5', frame: 'ekuatorial epos tanggal' }, null, 2) + '\n',
  )
  const polaris = rows.find((r) => r.hip === 11767)
  const sirius = rows.find((r) => r.hip === 32349)
  const dd = (p) => (Math.asin(p[2]) * 180) / Math.PI
  const ra = (p) => ((((Math.atan2(p[1], p[0]) * 180) / Math.PI + 360) % 360) / 15).toFixed(2)
  console.log(`tahun ${year}: ${rows.length} bintang, ${(buf.byteLength / 1024).toFixed(0)} KB | Polaris dec ${dd(positionAt(polaris, year)).toFixed(2)}° | Sirius RA ${ra(positionAt(sirius, year))}h dec ${dd(positionAt(sirius, year)).toFixed(2)}°`)
}
