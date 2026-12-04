import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Color, Mesh, MeshStandardMaterial, type Object3D } from 'three'
import { useDisposableModel } from '../world/loaders'
import { useJejak } from '../store/useJejak'
import { t, type MessageKey } from '../i18n'
import { INTERLUDES, isInterlude, key, type InterludeId } from './interludes'

const BASE = import.meta.env.BASE_URL

/** Model interlude: simpul terpilih berpijar lembut; kaca dibuat tembus pandang. */
function Model({ id, part }: { id: InterludeId; part: string | null }) {
  const cfg = INTERLUDES[id]
  const gltf = useDisposableModel(`${BASE}models/interludes/${cfg.file}`)
  const nodes = useMemo(() => {
    const out = new Map<string, Object3D>()
    gltf.scene.traverse((o) => {
      if (o.name) out.set(o.name, o)
      const m = o as Mesh
      if (m.isMesh) {
        const clone = (mm: MeshStandardMaterial) => {
          const c = mm.clone()
          if (cfg.glass && o.name === cfg.glass) {
            c.transparent = true
            c.opacity = 0.18
            c.depthWrite = false
          }
          return c
        }
        m.material = Array.isArray(m.material) ? m.material.map((x) => clone(x as MeshStandardMaterial)) : clone(m.material as MeshStandardMaterial)
      }
    })
    return out
  }, [gltf, cfg.glass])
  useFrame(() => {
    ;(window as unknown as { __interlude?: unknown }).__interlude = { id, nodes: [...nodes.keys()], part }
    const sel = part ? cfg.parts[part] : null
    nodes.forEach((o, name) => {
      if (!Object.values(cfg.parts).includes(name)) return
      const on = sel === name
      o.traverse((c) => {
        const mm = (c as Mesh).isMesh ? (Array.isArray((c as Mesh).material) ? ((c as Mesh).material as MeshStandardMaterial[]) : [(c as Mesh).material as MeshStandardMaterial]) : []
        for (const m of mm) (m.emissive ??= new Color(0)).set(on ? '#7a4a10' : '#000000')
      })
    })
  })
  return <primitive object={gltf.scene} />
}

/** Dialog interlude 3D generik: model dapat diputar, pilih bagian untuk anotasi. Dimuat malas. */
export default function InterludeDialog() {
  const dialog = useJejak((s) => s.dialog)
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)
  const id: InterludeId | null = isInterlude(dialog) ? dialog : null
  const [last, setLast] = useState<InterludeId>('obscura')
  const [part, setPart] = useState<string | null>(null)
  useEffect(() => {
    if (id) {
      setLast(id)
      setPart(Object.keys(INTERLUDES[id].parts)[0])
    }
  }, [id])
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (id && !d.open) d.showModal()
    if (!id && d.open) d.close()
  }, [id])
  const cur = id ?? last
  const cfg = INTERLUDES[cur]
  return (
    <dialog ref={dlg} className="astro" onClose={() => isInterlude(useJejak.getState().dialog) && closeDialog()} aria-labelledby="int-title">
      <div className="astro-body">
        <div className="astro-view" role="img" aria-label={t(`int.${cur}.title` as MessageKey)}>
          {id && (
            <Canvas dpr={[1, 2]} camera={{ position: cfg.camera, fov: 38 }} gl={{ antialias: true }} key={id}>
              <ambientLight intensity={0.8} />
              <directionalLight position={[10, -8, 14]} intensity={2.2} />
              <directionalLight position={[-10, 4, 4]} intensity={0.8} color="#ffd9a0" />
              <Suspense fallback={null}>
                <Model id={id} part={part} />
              </Suspense>
              <OrbitControls enablePan={false} target={cfg.target} />
            </Canvas>
          )}
        </div>
        <div className="astro-side">
          <h2 id="int-title">{t(`int.${cur}.title` as MessageKey)}</h2>
          <p className="credits-note">{t(`int.${cur}.sub` as MessageKey)}</p>
          <div className="astro-parts" role="group" aria-label={t(`int.${cur}.title` as MessageKey)}>
            {Object.keys(cfg.parts).map((k) => (
              <button key={k} type="button" className="astro-part" aria-pressed={part === k} onClick={() => setPart(part === k ? null : k)}>
                {t(key(cur, k, 't'))}
              </button>
            ))}
          </div>
          <p className="astro-desc" aria-live="polite">{part ? t(key(cur, part, 'd')) : t(`int.${cur}.use` as MessageKey)}</p>
          <p className="credits-note">{t(`int.${cur}.draft` as MessageKey)}</p>
          <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
        </div>
      </div>
    </dialog>
  )
}
