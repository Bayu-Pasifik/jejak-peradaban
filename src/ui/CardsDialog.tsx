import { useEffect, useRef } from 'react'
import figures from '../data/figures.json'
import { WORLDS } from '../lib/worlds'
import { useJejak } from '../store/useJejak'
import { t, type MessageKey } from '../i18n'

interface Figure {
  id: string
  kind: 'tokoh' | 'karya'
  world: number
  name: string
  years: string
  role: string
  summary: string
  fact: string
  refs: string[]
}
const FIGURES = figures as Figure[]

/** Lambang geometris pengganti potret: bintang bersudut delapan dengan inisial. Bukan wajah dan bukan tulisan Arab. */
function Emblem({ name, kind }: { name: string; kind: 'tokoh' | 'karya' }) {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2
    const r = i % 2 === 0 ? 21 : 14
    return `${(23 + Math.cos(a) * r).toFixed(1)},${(23 + Math.sin(a) * r).toFixed(1)}`
  }).join(' ')
  const ini = name.replace(/^(Al-|Az-|Ibnu |Kitab |At-)/i, '').charAt(0).toUpperCase()
  return (
    <svg className="card-emblem" viewBox="0 0 46 46" aria-hidden="true">
      <polygon points={pts} fill={kind === 'tokoh' ? 'rgba(212,175,90,0.18)' : 'none'} stroke="#d4af5a" strokeWidth="1.4" />
      <text x="23" y="29" textAnchor="middle" fontSize="16" fill="#d4af5a" fontFamily="serif">{ini}</text>
    </svg>
  )
}

function Card({ f }: { f: Figure }) {
  return (
    <article className="card" data-card={f.id}>
      <Emblem name={f.name} kind={f.kind} />
      <div className="card-kind">{t(`cards.kind.${f.kind}` as MessageKey)}</div>
      <h3>{f.name}</h3>
      <div className="card-years">{f.years}</div>
      <p className="card-role">{f.role}</p>
      <p>{f.summary}</p>
      <p className="card-fact">{f.fact}</p>
      <div className="card-refs">{f.refs.join(' · ')} · {t('cards.draft')}</div>
    </article>
  )
}

/** Dialog kartu tokoh dan karya: kartu dunia aktif dahulu, lalu dunia lain. Tanpa potret. Dimuat malas. */
export default function CardsDialog() {
  const dialog = useJejak((s) => s.dialog)
  const world = useJejak((s) => s.world)
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (dialog === 'cards' && !d.open) d.showModal()
    if (dialog !== 'cards' && d.open) d.close()
  }, [dialog])
  const here = FIGURES.filter((f) => f.world === world)
  const others = FIGURES.filter((f) => f.world !== world)
  return (
    <dialog ref={dlg} className="cards" onClose={() => useJejak.getState().dialog === 'cards' && closeDialog()} aria-labelledby="cards-title">
      <h2 id="cards-title">{t('cards.title')}</h2>
      <p className="credits-note">{t('cards.sub')}</p>
      <h3>{t('cards.here')}: {WORLDS[world].name}</h3>
      {here.length ? <div className="cards-grid">{here.map((f) => <Card key={f.id} f={f} />)}</div> : <p>{t('cards.none')}</p>}
      <h3>{t('cards.others')}</h3>
      <div className="cards-grid">{others.map((f) => <Card key={f.id} f={f} />)}</div>
      <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
    </dialog>
  )
}
