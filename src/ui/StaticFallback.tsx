import { WORLDS } from '../lib/worlds'

/** Halaman statis bila WebGL tidak ada atau kanvas gagal. Diperkaya gambar dan teks penuh di T9.2. */
export function StaticFallback({ reason }: { reason: string }) {
  return (
    <main className="static">
      <header>
        <h1>Jejak Peradaban</h1>
        <p>Perjalanan sejarah peradaban Islam dari Makkah hingga dunia hari ini.</p>
        <p className="static-note">{reason} Berikut ringkasan tanpa tampilan 3D.</p>
      </header>
      {WORLDS.map((w) => (
        <section key={w.id}>
          <div className="panel-meta">{w.era}</div>
          <h2>{w.name}</h2>
        </section>
      ))}
    </main>
  )
}
