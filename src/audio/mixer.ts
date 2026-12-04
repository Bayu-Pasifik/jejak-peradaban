/**
 * Mixer ambient prosedural (T8.1, T8.2): lapisan alam disintesis di peramban dari derau dan osilator; backsound instrumental per dunia
 * ada di music.ts (berkas hasil ACE-Step). Tanpa suara manusia, lantunan, atau azan; DECISIONS K3. Satu graf berisi lapisan tetap (angin, air, ombak, dengung ruang,
 * kicau, kerlip bintang) yang levelnya digeser per dunia dengan crossfade sekitar tiga detik.
 */
import { musicDebug, updateMusic } from './music'

export type Layer = 'wind' | 'water' | 'sea' | 'room' | 'birds' | 'stars'
export const LAYERS: Layer[] = ['wind', 'water', 'sea', 'room', 'birds', 'stars']
type Profile = Partial<Record<Layer, number>>

/** Level lapisan per dunia (0..1). */
export const PROFILES: Profile[] = [
  { wind: 0.5, stars: 0.35, room: 0.1 }, // 0 Makkah: angin gurun dan bintang
  { room: 0.5, wind: 0.1 }, // 1 gema ruang kubah
  { wind: 0.3, room: 0.25 }, // 2
  { water: 0.4, wind: 0.15, birds: 0.1 }, // 3 Baghdad: sungai
  { water: 0.3, birds: 0.4 }, // 4 Cordoba: air mancur dan burung
  { wind: 0.2, room: 0.4 }, // 5 gema madrasah
  { wind: 0.4, room: 0.2 }, // 6 Samarkand
  { sea: 0.45, wind: 0.15, birds: 0.25 }, // 7 Istanbul: selat
  { water: 0.3, room: 0.25, birds: 0.15 }, // 8 taman
  { sea: 0.35, water: 0.1, birds: 0.35 }, // 9 Nusantara
  { room: 0.3, wind: 0.15 }, // 10
  { room: 0.35, wind: 0.1 }, // 11
]
/** Konstanta waktu crossfade (detik); 3τ ≈ 3 dtk. */
export const FADE_TAU = 1

interface Graph {
  ctx: AudioContext
  master: GainNode
  layers: Record<Layer, GainNode>
  birdTimer: number
}

let g: Graph | null = null
let world = 0
let muted = true
let volume = 0.6

function noiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const d = buf.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1
    b0 = 0.99765 * b0 + w * 0.099046
    b1 = 0.963 * b1 + w * 0.2965164
    b2 = 0.57 * b2 + w * 1.0526913
    d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2
  }
  // sambungkan ujung ke awal agar loop tidak berdetak
  const n = 2048
  for (let i = 0; i < n; i++) {
    const a = i / n
    d[d.length - n + i] = d[d.length - n + i] * (1 - a) + d[i] * a
  }
  return buf
}

function noiseSource(ctx: AudioContext, buf: AudioBuffer): AudioBufferSourceNode {
  const s = ctx.createBufferSource()
  s.buffer = buf
  s.loop = true
  s.start(0, Math.random() * 3)
  return s
}

function lfo(ctx: AudioContext, rate: number, depth: number, target: AudioParam) {
  const o = ctx.createOscillator()
  const gn = ctx.createGain()
  o.frequency.value = rate
  gn.gain.value = depth
  o.connect(gn).connect(target)
  o.start()
}

function build(ctx: AudioContext): Graph {
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const buf = noiseBuffer(ctx)
  const layers = {} as Record<Layer, GainNode>
  for (const l of LAYERS) {
    const gn = ctx.createGain()
    gn.gain.value = 0
    gn.connect(master)
    layers[l] = gn
  }
  // angin: derau pita-lolos yang frekuensinya bergoyang pelan
  {
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 500
    f.Q.value = 0.7
    lfo(ctx, 0.07, 220, f.frequency)
    const amp = ctx.createGain()
    amp.gain.value = 0.7
    lfo(ctx, 0.11, 0.3, amp.gain)
    noiseSource(ctx, buf).connect(f).connect(amp).connect(layers.wind)
  }
  // air: derau lolos-tinggi dengan amplitudo bergelembung cepat
  {
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 1400
    const amp = ctx.createGain()
    amp.gain.value = 0.5
    lfo(ctx, 6.5, 0.2, amp.gain)
    lfo(ctx, 9.7, 0.15, amp.gain)
    noiseSource(ctx, buf).connect(f).connect(amp).connect(layers.water)
  }
  // ombak: derau lolos-rendah dengan gelombang sangat lambat
  {
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 700
    const amp = ctx.createGain()
    amp.gain.value = 0.5
    lfo(ctx, 0.12, 0.45, amp.gain)
    noiseSource(ctx, buf).connect(f).connect(amp).connect(layers.sea)
  }
  // dengung ruang: dua sinus rendah sedikit berselisih, naik turun amat pelan
  {
    const amp = ctx.createGain()
    amp.gain.value = 0.18
    lfo(ctx, 0.05, 0.08, amp.gain)
    for (const hz of [110, 164.8, 220.6]) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = hz
      const og = ctx.createGain()
      og.gain.value = hz < 150 ? 1 : 0.5
      o.connect(og).connect(amp)
      o.start()
    }
    amp.connect(layers.room)
  }
  // kerlip bintang: dua sinus tinggi yang berkedip lambat, sangat halus
  {
    const amp = ctx.createGain()
    amp.gain.value = 0.05
    lfo(ctx, 0.2, 0.04, amp.gain)
    for (const hz of [2637, 3951]) {
      const o = ctx.createOscillator()
      o.frequency.value = hz
      o.connect(amp)
      o.start()
    }
    amp.connect(layers.stars)
  }
  const gr: Graph = { ctx, master, layers, birdTimer: 0 }
  // kicau: tiap beberapa detik satu sapuan sinus pendek (bukan suara manusia)
  gr.birdTimer = window.setInterval(() => {
    if (ctx.state !== 'running' || layers.birds.gain.value < 0.02) return
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    const e = ctx.createGain()
    const f0 = 2200 + Math.random() * 1800
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f0 * (0.7 + Math.random() * 0.8), t + 0.12)
    e.gain.setValueAtTime(0, t)
    e.gain.linearRampToValueAtTime(0.25, t + 0.02)
    e.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
    o.connect(e).connect(layers.birds)
    o.start(t)
    o.stop(t + 0.2)
  }, 1700)
  return gr
}

function apply(instant = false) {
  if (!g) return
  const t = g.ctx.currentTime
  const prof = PROFILES[world] ?? {}
  const tau = instant ? 0.01 : FADE_TAU
  for (const l of LAYERS) g.layers[l].gain.setTargetAtTime(prof[l] ?? 0, t, tau)
  g.master.gain.setTargetAtTime(muted ? 0 : volume * 0.6, t, instant ? 0.01 : 0.25)
  updateMusic(world, !muted, volume)
}

/** Dipanggil dari gerak pengguna: membuat atau melanjutkan AudioContext. Mengembalikan true bila graf siap. */
export function start(): boolean {
  if (typeof window === 'undefined') return false
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return false
  if (!g) g = build(new AC())
  if (g.ctx.state === 'suspended') void g.ctx.resume()
  apply(true)
  return true
}

export function setMuted(m: boolean) {
  muted = m
  if (!m) start()
  apply()
}
export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, v))
  apply()
}
export function setWorld(w: number) {
  world = w
  apply()
}
export function suspend(hidden: boolean) {
  if (!g) return
  if (hidden) void g.ctx.suspend()
  else if (!muted) void g.ctx.resume()
}
/** Untuk uji: keadaan mixer. */
export function debug() {
  return g
    ? { state: g.ctx.state, world, muted, volume, master: g.master.gain.value, layers: Object.fromEntries(LAYERS.map((l) => [l, +g!.layers[l].gain.value.toFixed(3)])), music: musicDebug() }
    : { state: 'none', world, muted, volume, master: 0, layers: {}, music: musicDebug() }
}
