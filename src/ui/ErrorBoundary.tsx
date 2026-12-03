import { Component, type ReactNode } from 'react'

/** Menangkap galat render (kegagalan WebGL atau aset) dan menampilkan cadangan. */
export class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: unknown) {
    console.error('[jejak-peradaban] galat render', e)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
