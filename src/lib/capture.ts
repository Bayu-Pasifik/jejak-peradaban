/** Permintaan tangkapan kanvas WebGL: diselesaikan oleh `CaptureBridge` tepat setelah frame digambar (buffer masih valid). */
type Resolver = (c: HTMLCanvasElement) => void
let pending: Resolver | null = null

export function requestCapture(): Promise<HTMLCanvasElement> {
  return new Promise((resolve) => {
    pending = resolve
  })
}
export function takePending(): Resolver | null {
  const p = pending
  pending = null
  return p
}
