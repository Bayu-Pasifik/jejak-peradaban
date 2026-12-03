import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Color, Mesh, MeshStandardMaterial, type Object3D } from 'three'
import { useDisposableModel } from '../world/loaders'
import { useJejak } from '../store/useJejak'
import { t, type MessageKey } from '../i18n'

const BASE = import.meta.env.BASE_URL
export const TOOLS = ['scalpel', 'forceps', 'cautery', 'probe', 'hook'] as const
type Tool = (typeof TOOLS)[number]
const NODE: Record<Tool, string> = { scalpel: 'Scalpel', forceps: 'Forceps', cautery: 'Cautery', probe: 'Probe', hook: 'Hook' }

/** Nampan alat bedah: alat terpilih berpijar lembut dan terangkat sedikit. */
function Set({ tool }: { tool: Tool | null }) {
  const gltf = useDisposableModel(`${BASE}models/cordoba/surgical_set.glb`)
  const nodes = useMemo(() => {
    const out = new Map<string, Object3D>()
    gltf.scene.traverse((o) => {
      if (o.name) out.set(o.name, o)
      const m = o as Mesh
      if (m.isMesh) m.material = (m.material as MeshStandardMaterial).clone()
    })
    return out
  }, [gltf])
  useFrame(() => {
    ;(window as unknown as { __surg?: unknown }).__surg = { nodes: [...nodes.keys()], tool }
    nodes.forEach((o, name) => {
      if (name === 'Tray') return
      const on = tool !== null && NODE[tool] === name
      o.position.y += ((on ? 0.06 : 0) - o.position.y) * 0.2
      o.traverse((c) => {
        const m = (c as Mesh).isMesh ? ((c as Mesh).material as MeshStandardMaterial) : null
        if (m) (m.emissive ??= new Color(0)).set(on ? '#7a4a10' : '#000000')
      })
    })
  })
  return <primitive object={gltf.scene} />
}

/** Dialog interlude set alat bedah az-Zahrawi: model 3D dapat diputar, pilih alat untuk anotasi. Dimuat malas. */
export default function SurgicalDialog() {
  const open = useJejak((s) => s.dialog === 'surgical')
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)
  const [tool, setTool] = useState<Tool | null>('scalpel')
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={dlg} className="astro" onClose={() => useJejak.getState().dialog === 'surgical' && closeDialog()} aria-labelledby="surg-title">
      <div className="astro-body">
        <div className="astro-view" role="img" aria-label={t('surg.title')}>
          {open && (
            <Canvas dpr={[1, 2]} camera={{ position: [0, 3.6, 3.2], fov: 38 }} gl={{ antialias: true }}>
              <ambientLight intensity={0.8} />
              <directionalLight position={[2, 4, 3]} intensity={2.2} />
              <directionalLight position={[-3, 2, -1]} intensity={0.8} color="#ffd9a0" />
              <Suspense fallback={null}>
                <Set tool={tool} />
              </Suspense>
              <OrbitControls enablePan={false} minDistance={1.6} maxDistance={7} target={[0, 0, 0]} />
            </Canvas>
          )}
        </div>
        <div className="astro-side">
          <h2 id="surg-title">{t('surg.title')}</h2>
          <p className="credits-note">{t('surg.sub')}</p>
          <h3>{t('surg.tools')}</h3>
          <div className="astro-parts" role="group" aria-label={t('surg.tools')}>
            {TOOLS.map((k) => (
              <button key={k} type="button" className="astro-part" aria-pressed={tool === k} onClick={() => setTool(tool === k ? null : k)}>
                {t(`surg.${k}.t` as MessageKey)}
              </button>
            ))}
          </div>
          <p className="astro-desc" aria-live="polite">{tool ? t(`surg.${tool}.d` as MessageKey) : t('surg.use')}</p>
          <p className="credits-note">{t('surg.draft')}</p>
          <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
        </div>
      </div>
    </dialog>
  )
}
