import { useEffect, useRef, useState } from 'react'
import { makeShareCard, shareOrDownload } from './shareCard'
import { WORLDS } from '../lib/worlds'
import { useJejak } from '../store/useJejak'
import refsData from '../data/refs.json'
import { t, type MessageKey } from '../i18n'

const REFS = new Map((refsData as { code: string; text: string }[]).map((r) => [r.code, r.text]))

/** Panel naratif perhentian: label era, judul, isi, fakta kunci, status tinjauan, dan tombol Rujukan. */
export function StopPanel() {
  const key = useJejak((s) => s.stop)
  const [w, i] = key ? key.split(':').map(Number) : [-1, -1]
  const stop = key ? WORLDS[w].data.stops[i] : null
  const open = useJejak((s) => s.dialog === 'refs')
  const openKey = useJejak((s) => s.refsStop)
  const openDialog = useJejak((s) => s.openDialog)
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)
  const [shareMsg, setShareMsg] = useState('')
  const share = async () => {
    if (!stop) return
    setShareMsg(t('share.busy'))
    const blob = await makeShareCard({ label: stop.label, heading: stop.heading, fact: stop.fact, refs: stop.refs, world: WORLDS[w].name })
    const how = await shareOrDownload(blob, `jejak-peradaban-${WORLDS[w].data.slug}-${stop.id}.png`)
    setShareMsg(t('share.done', { how: t(how === 'shared' ? 'share.shared' : 'share.downloaded') }))
  }
  useEffect(() => setShareMsg(''), [key])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const shown = open && openKey ? WORLDS[Number(openKey.split(':')[0])].data.stops[Number(openKey.split(':')[1])] : null
  return (
    <>
      <aside className="stop-panel" data-active={stop ? 'true' : 'false'} aria-live="polite" inert={!stop}>
        {stop && (
          <>
            <div className="stop-label">{stop.label}</div>
            <h2 className="stop-heading">{stop.heading}</h2>
            <p className="stop-body">{stop.body}</p>
            <p className="stop-fact">{stop.fact}</p>
            <div className="stop-foot">
              {stop.status !== 'ditinjau' && <span className="stop-status">{t(`stop.status.${stop.status}` as MessageKey)}</span>}
              <button type="button" className="stop-refs-btn" onClick={share}>{t('share.button')}</button>
              <button type="button" className="stop-refs-btn" onClick={() => openDialog('refs', key)}>{t('stop.refs')}</button>
            </div>
            <p className="stop-share-msg" role="status">{shareMsg}</p>
          </>
        )}
      </aside>
      <dialog ref={dlg} className="credits" onClose={() => useJejak.getState().dialog === 'refs' && closeDialog()} aria-labelledby="refs-title">
        <h2 id="refs-title">{t('refs.title')}{shown ? `: ${shown.heading}` : ''}</h2>
        <ul className="refs-list">
          {shown?.refs.map((code) => (
            <li key={code}>
              <strong>{code}</strong> {REFS.get(code) ?? '—'}
            </li>
          ))}
        </ul>
        <p className="credits-note">{t('refs.note')}</p>
        <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
      </dialog>
    </>
  )
}
