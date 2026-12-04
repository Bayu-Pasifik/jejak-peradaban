import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useLoader } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { DoubleSide, SRGBColorSpace, TextureLoader } from 'three'
import { useDisposableModel } from '../world/loaders'
import { useJejak } from '../store/useJejak'
import { t } from '../i18n'

const BASE = import.meta.env.BASE_URL
type View = 'astro' | 'map'

/** Astrolab kuningan (ilustratif, tanpa tulisan), diputar pelan oleh OrbitControls. */
function Astrolabe() {
  const gltf = useDisposableModel(`${BASE}models/istanbul/astrolabe.glb`)
  return <primitive object={gltf.scene} rotation={[Math.PI / 2.4, 0, 0]} />
}

/** Fragmen peta Piri Reis (1513) sebagai bidang bertekstur; rasio asli 1964:2619 piksel. */
function PiriMap() {
  const tex = useLoader(TextureLoader, `${BASE}textures/istanbul/piri-reis.jpg`)
  useMemo(() => {
    tex.colorSpace = SRGBColorSpace
  }, [tex])
  return (
    <mesh>
      <planeGeometry args={[2.25, 3]} />
      <meshBasicMaterial map={tex} side={DoubleSide} toneMapped={false} />
    </mesh>
  )
}

/** Dialog interlude Istanbul: astrolab 3D dan fragmen peta Piri Reis. Dimuat malas. */
export default function PiriDialog() {
  const open = useJejak((s) => s.dialog === 'piri')
  const closeDialog = useJejak((s) => s.closeDialog)
  const dlg = useRef<HTMLDialogElement>(null)
  const [view, setView] = useState<View>('map')
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={dlg} className="astro" onClose={() => useJejak.getState().dialog === 'piri' && closeDialog()} aria-labelledby="piri-title">
      <div className="astro-body">
        <div className="astro-view" role="img" aria-label={t(view === 'map' ? 'piri.map.t' : 'piri.astro.t')}>
          {open && (
            <Canvas dpr={[1, 2]} camera={{ position: view === 'map' ? [0, 0, 4.6] : [0, 1.4, 5.4], fov: 38 }} gl={{ antialias: true }} key={view}>
              <ambientLight intensity={0.9} />
              <directionalLight position={[2, 4, 3]} intensity={2.2} />
              <directionalLight position={[-3, 2, -1]} intensity={0.8} color="#ffd9a0" />
              <Suspense fallback={null}>{view === 'map' ? <PiriMap /> : <Astrolabe />}</Suspense>
              <OrbitControls enablePan={view === 'map'} minDistance={view === 'map' ? 1.6 : 2} maxDistance={8} />
            </Canvas>
          )}
        </div>
        <div className="astro-side">
          <h2 id="piri-title">{t('piri.title')}</h2>
          <p className="credits-note">{t('piri.sub')}</p>
          <div className="astro-parts" role="group" aria-label={t('piri.title')}>
            <button type="button" className="astro-part" aria-pressed={view === 'map'} onClick={() => setView('map')}>{t('piri.map.t')}</button>
            <button type="button" className="astro-part" aria-pressed={view === 'astro'} onClick={() => setView('astro')}>{t('piri.astro.t')}</button>
          </div>
          <p className="astro-desc" aria-live="polite">{t(view === 'map' ? 'piri.map.d' : 'piri.astro.d')}</p>
          <p className="credits-note">{t('piri.draft')}</p>
          <button type="button" className="credits-close" onClick={closeDialog}>{t('credits.close')}</button>
        </div>
      </div>
    </dialog>
  )
}
