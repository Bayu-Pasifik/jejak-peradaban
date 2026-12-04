import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scenes/Experience'
import { ScrollLayer } from './ui/ScrollLayer'
import { Loader } from './ui/Loader'
import { Hud } from './ui/Hud'
import { Footer } from './ui/Footer'
import { StopPanel } from './ui/StopPanel'
import { TimelineRail } from './ui/TimelineRail'
import { IntroOutro } from './ui/IntroOutro'
import { AstrolabeButton } from './ui/AstrolabeButton'
import { SurgicalButton } from './ui/SurgicalButton'
import { PiriButton } from './ui/PiriButton'
import { InterludeButton } from './ui/InterludeButton'
import { SoundControl } from './ui/SoundControl'
import { ExploreControl } from './ui/ExploreControl'
import { RoamControl } from './ui/RoamControl'
import { CardsButton } from './ui/CardsButton'
import { MotionNotice } from './ui/MotionNotice'
import { SemanticContent, SkipLink } from './ui/SemanticContent'
import { ErrorBoundary } from './ui/ErrorBoundary'
import { StaticFallback } from './ui/StaticFallback'
import { DPR, webglAvailable } from './lib/motion'
import { useJejak } from './store/useJejak'
import { input } from './lib/input'
import { liveResourceCount } from './world/resources'
import { t } from './i18n'

const HAS_GL = webglAvailable()

export default function App() {
  const quality = useJejak((s) => s.quality)

  // Pegangan untuk uji e2e dan debugging; hanya membaca state.
  useEffect(() => {
    ;(window as unknown as { __jp: unknown }).__jp = {
      get world() {
        return useJejak.getState().world
      },
      get progress() {
        return useJejak.getState().progress
      },
      get portal() {
        return input.portal
      },
      get mounted() {
        return [...input.mounted]
      },
      get resources() {
        return liveResourceCount()
      },
      get cam() {
        return input.cam
      },
      get t() {
        return input.t
      },
      get state() {
        const s = useJejak.getState()
        return { world: s.world, progress: s.progress, stop: s.stop, mode: s.mode, ready: s.ready, dialog: s.dialog, quality: s.quality, qualityMode: s.qualityMode, qualityCeiling: s.qualityCeiling, reducedMotion: s.reducedMotion, saveData: s.saveData, muted: s.muted, volume: s.volume, audioStarted: s.audioStarted }
      },
      get qualityMode() {
        return useJejak.getState().qualityMode
      },
      get ceiling() {
        return useJejak.getState().qualityCeiling
      },
      get quality() {
        return useJejak.getState().quality
      },
      get ready() {
        return useJejak.getState().ready
      },
    }
  }, [])

  if (!HAS_GL) return <StaticFallback reason={t('fallback.nowebgl')} />
  return (
    <ErrorBoundary fallback={<StaticFallback reason={t('fallback.failed')} />}>
      <SemanticContent />
      <Canvas shadows camera={{ position: [0, 4, 22], fov: 45, near: 0.1, far: 2000 }} gl={{ antialias: quality !== 'low' }} dpr={DPR[quality]}>
        <Experience />
      </Canvas>
      <ScrollLayer />
      <SkipLink />
      <Hud />
      <StopPanel />
      <TimelineRail />
      <IntroOutro />
      <AstrolabeButton />
      <SurgicalButton />
      <PiriButton />
      <InterludeButton />
      <SoundControl />
      <ExploreControl />
      <RoamControl />
      <CardsButton />
      <MotionNotice />
      <Footer />
      <Loader />
    </ErrorBoundary>
  )
}
