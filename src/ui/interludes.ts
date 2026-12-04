import type { MessageKey } from '../i18n'
import type { DialogName } from '../store/useJejak'

/** Objek interlude 3D (T7.4): berkas model, simpul bernama yang dapat dipilih, kamera awal, dan dunia tempat tombolnya tampil. */
export type InterludeId = 'obscura' | 'jazari' | 'compass' | 'paper'
export interface InterludeCfg {
  file: string
  /** simpul GLB yang dapat dipilih: kunci i18n `int.<id>.<kunci>.t/.d` -> nama simpul */
  parts: Record<string, string>
  /** posisi dan titik pandang awal dalam koordinat glTF (x, y atas, z) */
  camera: [number, number, number]
  target: [number, number, number]
  /** Dunia (basis 0) tempat tombol tampil. */
  world: number
  /** Nama bahan transparan (kaca) yang dibuat tembus pandang. */
  glass?: string
}

export const INTERLUDES: Record<InterludeId, InterludeCfg> = {
  obscura: { file: 'obscura.glb', parts: { room: 'ObsRuang', hole: 'ObsLubang', screen: 'ObsLayar', object: 'ObsBenda', image: 'ObsBayangan', rays: 'ObsSinar' }, camera: [-8, 16, 30], target: [-7, 3, 0], world: 5 },
  jazari: { file: 'jazari.glb', parts: { tower: 'JzMenara', tank: 'JzTangki', bowl: 'JzMangkuk', float: 'JzPelampung', pulley: 'JzKatrol' }, camera: [8, 12, 28], target: [2.5, 8, 0], world: 3 },
  paper: { file: 'paper.glb', parts: { stack: 'PpTumpukan', frame: 'PpBingkai', panel: 'PpPanel', pen: 'PpPena' }, camera: [0, 24, 22], target: [0, 1, 0], world: 8 },
  compass: { file: 'compass.glb', parts: { box: 'KpKotak', rose: 'KpMawar', needle: 'KpJarum' }, camera: [0, 9, 9], target: [0, 1, 0], world: 9, glass: 'KpKaca' },
}
export const INTERLUDE_IDS = Object.keys(INTERLUDES) as InterludeId[]
export const isInterlude = (d: DialogName): d is InterludeId => (INTERLUDE_IDS as string[]).includes(d)
export const key = (id: InterludeId, k: string, s: 't' | 'd') => `int.${id}.${k}.${s}` as MessageKey
