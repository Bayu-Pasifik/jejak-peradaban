import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Color, Mesh, MeshStandardMaterial, type Group, type Object3D } from 'three'
import { useDisposableModel } from '../world/loaders'
import { useJejak } from '../store/useJejak'
import { t, type MessageKey } from '../i18n'

const BASE = import.meta.env.BASE_URL
export const PARTS = ['mater', 'tympan', 'rete', 'rule', 'throne'] as const
type Part = (typeof PARTS)[number]
const NODE: Record<Part, string> = { mater: 'Mater', tympan: 'Tympan', rete: 'Rete', rule: 'Rule', throne: 'Throne' }

interface Controls {
  rete: number
  rule: number
  auto: boolean
  part: Part | null
}

/** Model astrolab: Rete dan Rule berputar mengelilingi sumbu Z model; bagian terpilih berpijar lembut. */
function Astrolabe({ c }: { c: Controls }) {
  const gltf = useDisposableModel(`${BASE}models/baghdad/astrolabe.glb`)
  const root = useRef<Group>(null)
  const nodes = useMemo(() => {
    const out = new Map<string, Object3D>()
    gltf.scene.traverse((o) => {
      if (o.name) out.set(o.name, o)
      // setiap mesh memakai salinan material sendiri agar pijar satu bagian tidak menyebar ke bagian lain
      if ((o as Mesh).isMesh) (o as Mesh).material = ((o as Mesh).material as MeshStandardMaterial).clone()
    })
    return out
  }, [gltf])
  const reteAngle = useRef(c.rete)
  useFrame((_, dt) => {
    if (c.auto) c.rete = (c.rete + dt * 15) % 360 // 1 putaran 24 detik
    reteAngle.current = c.rete
    const rete = nodes.get('Rete')
    const rule = nodes.get('Rule')
    if (rete) rete.rotation.z = (-c.rete * Math.PI) / 180
    if (rule) rule.rotation.z = (-c.rule * Math.PI) / 180
    ;(window as unknown as { __astro?: unknown }).__astro = { nodes: [...nodes.keys()], rete: rete?.rotation.z ?? 0, rule: rule?.rotation.z ?? 0, part: c.part }
    nodes.forEach((o, name) => {
      const m = (o as Mesh).isMesh ? ((o as Mesh).material as MeshStandardMaterial) : null
      if (!m) return
      const on = c.part !== null && NODE[c.part] === name
      m.emissive = m.emissive ?? new Color(0)
      m.emissive.set(on ? '#7a4a10' : '#000000')
    })
  })
  return (
    <group ref={root} rotation={[-0.55, 0, 0]}>
      <primitive object={gltf.scene} />
    </group>
  )
}

/** Dialog interlude astrolab: model 3D dapat diputar, dua pegangan, dan anotasi bagian. Dimuat malas. */
export default function AstrolabeDialog() {
  const open = useJejak((s) => s.dialog === 'astrolabe')
  const closeDialog = useJejak((s) => s.closeDialog)
  const reduced = useJejak((s) => s.reducedMotion)
  const dlg = useRef<HTMLDialogElement>(null)
  const [rete, setRete] = useState(0)
  const [rule, setRule] = useState(0)
  const [auto, setAuto] = useState(false)
  const [part, setPart] = useState<Part | null>('rete')
  const ctl = useRef<Controls>({ rete: 0, rule: 0, auto: false, part: 'rete' })
  ctl.current.rete = ctl.current.auto ? ctl.current.rete : rete
  ctl.current.rule = rule
  ctl.current.auto = auto && !reduced
  ctl.current.part = part

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  // saat putar otomatis, geser nilai slider mengikuti agar tetap sinkron
  useEffect(() => {
    if (!auto || !open) return
    const id = setInterval(() => setRete(Math.round(ctl.current.rete) % 360), 200)
    return () => clearInterval(id)
  }, [auto, open])

  return (
    <dialog ref={dlg} className="astro" onClose={() => useJejak.getState().dialog === 'astrolabe' && closeDialog()} aria-labelledby="astro-title">
      <div className="astro-body">
        <div className="astro-view" role="img" aria-label={t('astro.title')}>
          {open && (
            <Canvas dpr={[1, 2]} camera={{ position: [0, 0.3, 3.9], fov: 38 }} gl={{ antialias: true }}>
              <ambientLight intensity={0.7} />
              <directionalLight position={[2, 3, 4]} intensity={2.2} />
              <directionalLight position={[-3, -1, 2]} intensity={0.8} color="#ffd9a0" />
              <Suspense fallback={null}>
                <Astrolabe c={ctl.current} />
              </Suspense>
              <OrbitControls enablePan={false} minDistance={1.8} maxDistance={6} />
            </Canvas>
          )}
        </div>
        <div className="astro-side">
          <h2 id="astro-title">{t('astro.title')}</h2>
          <p className="credits-note">{t('astro.sub')}</p>
          <label className="astro-slider">
            <span>{t('astro.rete')}</span>
            <input type="range" min={0} max={359} value={rete} onChange={(e) => { setAuto(false); ctl.current.auto = false; setRete(+e.target.value) }} />
          </label>
          <label className="astro-slider">
            <span>{t('astro.rule')}</span>
            <input type="range" min={0} max={359} value={rule} onChange={(e) => setRule(+e.target.value)} />
          </label>
          {!reduced && (
            <label className="astro-check">
              <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> {t('astro.auto')}
            </label>
          )}
          <h3>{t('astro.parts')}</h3>
          <div className="astro-parts" role="group" aria-label={t('astro.parts')}>
            {PARTS.map((p) => (
              <button key={p} type="button" className="astro-part" aria-pressed={part === p} onClick={() => setPart(part === p ? null : p)}>
                {t(`astro.${p}.t` as MessageKey)}
              </button>
            ))}
          </div>
          <p className="astro-desc" aria-live="polite">{part ? t(`astro.${part}.d` as MessageKey) : t('astro.use')}</p>
          <p className="credits-note">{t('astro.draft')}</p>
          <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
        </div>
      </div>
    </dialog>
  )
}
