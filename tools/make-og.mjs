// Membuat public/og.jpg (1200x630) dari tangkapan adegan (public/fallback) dengan judul; dipakai Open Graph dan Twitter Card.
import sharp from 'sharp'

const W = 1200
const H = 630
const bg = await sharp('public/fallback/dunia-8.webp').resize(W, H, { fit: 'cover' }).modulate({ brightness: 0.8 }).toBuffer()
const svg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stop-color="#0e0b08" stop-opacity="0"/><stop offset="1" stop-color="#0e0b08" stop-opacity="0.95"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<text x="64" y="470" font-family="Georgia, serif" font-size="88" fill="#efe6d2" font-weight="600">Jejak Peradaban</text>
<text x="64" y="530" font-family="Arial, sans-serif" font-size="30" fill="#c9a45c">Perjalanan 3D melintasi sejarah peradaban Islam</text>
<text x="64" y="578" font-family="Arial, sans-serif" font-size="22" fill="#bda56c">Rekonstruksi interpretatif · draf · situs non-komersial</text>
</svg>`)
await sharp(bg).composite([{ input: svg }]).jpeg({ quality: 82 }).toFile('public/og.jpg')
console.log('public/og.jpg')
