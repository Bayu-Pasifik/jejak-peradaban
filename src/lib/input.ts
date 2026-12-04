// Input bersama di luar React: dibaca setiap frame oleh kamera.
export const input = {
  scroll: 0, // 0..1 dari layer scroll (mentah)
  smooth: 0, // scroll yang sudah diredam; dipakai kamera
  world: 0, // dunia aktif menurut WorldController
  t: 0, // posisi lokal 0..1 di dunia aktif
  snapNext: false, // lompat tanpa redaman pada frame berikutnya (tautan langsung)
  portal: 0, // kekuatan portal 0..1 (1 tepat di batas dunia)
  mounted: [] as number[], // dunia yang sedang dimuat Streamer
  cam: [0, 0, 0] as [number, number, number], // pose kamera terakhir, untuk uji dan debugging
  yaw: 0, // mode Jelajah: putaran kamera di sekitar titik pandang (radian), dibatasi
  pitch: 0,
  zoom: 1, // pengali jarak kamera ke titik pandang
  pointerX: 0, // -1..1
  pointerY: 0,
  el: null as HTMLElement | null,
  jump: null as { p: number; at: number } | null, // lompatan terprogram yang sedang berjalan; magnet perhentian menunggu sampai tiba
}

/** Gulir halus ke progres tertentu (0..1). */
export function jumpTo(p: number) {
  const el = input.el
  if (!el) return
  const max = el.scrollHeight - el.clientHeight
  input.jump = { p, at: performance.now() }
  const reduce = document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.motion !== 'full'
  el.scrollTo({ top: p * max, behavior: reduce ? 'auto' : 'smooth' })
}
