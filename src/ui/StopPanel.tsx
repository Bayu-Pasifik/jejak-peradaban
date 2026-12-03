import { WORLDS } from '../lib/worlds'
import { useJejak } from '../store/useJejak'
import { activeStopKey } from '../world/stops'

/** Panel naratif perhentian. Placeholder T1.7; panel final dengan tombol Rujukan di T2.4. */
export function StopPanel() {
  const key = useJejak((s) => activeStopKey(s.progress))
  const [w, i] = key ? key.split(':').map(Number) : [-1, -1]
  const stop = key ? WORLDS[w].data.stops[i] : null
  return (
    <aside className="stop-panel" data-active={stop ? 'true' : 'false'} aria-live="polite" aria-hidden={stop ? undefined : true}>
      {stop && (
        <>
          <div className="stop-label">{stop.label}</div>
          <h2 className="stop-heading">{stop.heading}</h2>
          <p className="stop-body">{stop.body}</p>
          <p className="stop-fact">{stop.fact}</p>
        </>
      )}
    </aside>
  )
}
