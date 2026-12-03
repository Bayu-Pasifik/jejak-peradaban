// Input bersama di luar React: dibaca setiap frame oleh kamera.
export const input = {
  scroll: 0, // 0..1 dari layer scroll
  pointerX: 0, // -1..1
  pointerY: 0,
  el: null as HTMLElement | null,
}

/** Gulir halus ke progres tertentu (0..1). */
export function jumpTo(p: number) {
  const el = input.el
  if (!el) return
  const max = el.scrollHeight - el.clientHeight
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollTo({ top: p * max, behavior: reduce ? 'auto' : 'smooth' })
}
