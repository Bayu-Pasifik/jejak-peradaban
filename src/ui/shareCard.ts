import { requestCapture } from '../lib/capture'
import { t } from '../i18n'

export interface ShareInfo {
  label: string
  heading: string
  fact: string
  refs: string[]
  world: string
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = []
  let cur = ''
  for (const w of text.split(/\s+/)) {
    const next = cur ? `${cur} ${w}` : w
    if (ctx.measureText(next).width > maxW && cur) {
      lines.push(cur)
      cur = w
    } else cur = next
  }
  if (cur) lines.push(cur)
  return lines
}

/** Kartu bagikan 1200×630: tangkapan adegan, judul perhentian, fakta kunci, rujukan, dan atribusi. Mengembalikan PNG. */
export async function makeShareCard(info: ShareInfo): Promise<Blob> {
  const shot = await requestCapture()
  const W = 1200
  const H = 630
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  // isi adegan dengan skala "cover"
  const k = Math.max(W / shot.width, H / shot.height)
  ctx.drawImage(shot, (W - shot.width * k) / 2, (H - shot.height * k) / 2, shot.width * k, shot.height * k)
  const g = ctx.createLinearGradient(0, H * 0.35, 0, H)
  g.addColorStop(0, 'rgba(10,8,6,0)')
  g.addColorStop(1, 'rgba(10,8,6,0.92)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const pad = 48
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#d4af5a'
  ctx.font = '600 20px Inter, sans-serif'
  ctx.fillText(`${info.label.toUpperCase()}  ·  ${info.world.toUpperCase()}`, pad, H - 214)
  ctx.fillStyle = '#f4ead4'
  ctx.font = '600 54px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(info.heading, pad, H - 156)
  ctx.font = '22px Inter, sans-serif'
  ctx.fillStyle = '#e6d9ba'
  wrap(ctx, info.fact, W - pad * 2).slice(0, 2).forEach((l, i) => ctx.fillText(l, pad, H - 112 + i * 30))
  ctx.font = '16px Inter, sans-serif'
  ctx.fillStyle = '#b8a47a'
  ctx.fillText(`${t('share.credit', { refs: info.refs.join(', ') })}`, pad, H - 34)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#d4af5a'
  ctx.font = '600 18px Inter, sans-serif'
  ctx.fillText(t('app.title'), W - pad, H - 34)
  return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'))
}

/** Bagikan lewat Web Share bila mendukung berkas; bila tidak, unduh. */
export async function shareOrDownload(blob: Blob, name: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], name, { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean }
  if (nav.canShare?.({ files: [file] }) && !navigator.webdriver) {
    try {
      await navigator.share({ files: [file], title: t('app.title') })
      return 'shared'
    } catch {
      /* dibatalkan: jatuh ke unduhan */
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return 'downloaded'
}
