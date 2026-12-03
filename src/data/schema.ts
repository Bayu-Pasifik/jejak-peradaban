/** Skema konten dunia (CONTENT.md §5). Data di worlds.json; divalidasi oleh tools/check-content.mjs. */
export type StopStatus = 'draf' | 'terverifikasi' | 'ditinjau'

export interface Stop {
  id: string
  status: StopStatus
  /** Label era di atas judul, misal "Abad ke-9 M". */
  label: string
  heading: string
  /** Maksimal 60 kata. */
  body: string
  /** Satu fakta kunci. */
  fact: string
  /** Kode rujukan di credits.md §5; wajib tidak kosong. */
  refs: string[]
  /** Dipakai kemudian oleh CameraRig (Fase 1). */
  camera?: { pos: [number, number, number]; target: [number, number, number]; fov: number }
  /** Objek interlude yang dibuka di perhentian ini. */
  interlude?: string
}

export interface Era {
  from: number
  to: number
  /** true: tampilkan "sekitar". */
  approx: boolean
}

export interface WorldData {
  id: number
  slug: string
  title: string
  era: Era
  /** Label yang wajib ditampilkan, misal "rekonstruksi interpretatif". */
  labels: string[]
  stops: Stop[]
}

export function formatEra(e: Era): string {
  const range = e.from === e.to ? `${e.from}` : `${e.from}–${e.to}`
  return `${e.approx ? 'sekitar ' : ''}${range} M`
}
