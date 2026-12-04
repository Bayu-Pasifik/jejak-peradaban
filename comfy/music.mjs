// Backsound instrumental per dunia dengan ACE-Step 1.5 (turbo) lewat ComfyUI. Tanpa vokal, tanpa Al-Qur'an/azan (DECISIONS K3).
// Usage: node comfy/music.mjs [id ...]   (tanpa argumen = semua). Keluaran: comfy/output/music/<id>_*.mp3, lalu disalin ke public/audio/ oleh build-audio.
import fs from 'node:fs'

const host = process.env.COMFY_HOST ?? 'http://127.0.0.1:8188'
const SECONDS = Number(process.env.MUSIC_SECONDS ?? 80)
const NO = 'instrumental only, no vocals, no singing, no choir, no voice, no chanting, no lyrics'
export const TRACKS = {
  makkah: { bpm: 56, key: 'D minor', tags: `ambient desert night, deep sustained drone, very sparse soft frame drum, distant breathy ney flute, wide reverb, slow, meditative, cinematic, ${NO}` },
  wahyu: { bpm: 60, key: 'A minor', tags: `calm contemplative ambient, warm string pad, soft ney flute, gentle shimmering overtones, slow evolving, peaceful, ${NO}` },
  levant: { bpm: 66, key: 'D minor', tags: `stately ambient, slow oud arpeggio, warm string pad, subtle frame drum, reflective, cinematic, ${NO}` },
  baghdad: { bpm: 70, key: 'E minor', tags: `gentle oud and qanun, slow and reflective, soft ambient pad, flowing river feel, warm, cinematic, ${NO}` },
  cordoba: { bpm: 72, key: 'E minor', tags: `andalusian nylon guitar and oud, soft plucked, garden fountain mood, airy pad, warm, gentle, ${NO}` },
  kairo: { bpm: 64, key: 'C minor', tags: `mystical ambient, soft daf frame drum, ney flute, deep reverb, slow hypnotic, subtle drone, ${NO}` },
  samarkand: { bpm: 62, key: 'A minor', tags: `central asian steppe ambient, rubab and dutar plucks, wide spacious pad, distant, slow, ${NO}` },
  istanbul: { bpm: 60, key: 'D minor', tags: `misty morning ambient, ottoman ney flute, soft tanbur, kanun, gentle strings, slow, ${NO}` },
  nusantara: { bpm: 68, key: 'C major', tags: `soft gamelan ambient, gentle bronze metallophones and distant gongs, sea breeze pad, calm, tropical, slow, ${NO}` },
  modern: { bpm: 64, key: 'C major', tags: `contemplative modern ambient, soft piano, warm pad, slow, hopeful, cinematic, ${NO}` },
}

const wf = (name, t, seed) => ({
  1: { class_type: 'UNETLoader', inputs: { unet_name: 'acestep_v1.5_turbo.safetensors', weight_dtype: 'default' } },
  2: { class_type: 'DualCLIPLoader', inputs: { clip_name1: 'qwen_0.6b_ace15.safetensors', clip_name2: 'qwen_1.7b_ace15.safetensors', type: 'ace' } },
  3: { class_type: 'VAELoader', inputs: { vae_name: 'ace_1.5_vae.safetensors' } },
  4: { class_type: 'TextEncodeAceStepAudio1.5', inputs: { clip: ['2', 0], tags: t.tags, lyrics: '[Instrumental]', seed, bpm: t.bpm, duration: SECONDS, timesignature: '4', language: 'unknown', keyscale: t.key, generate_audio_codes: true, cfg_scale: 2, temperature: 0.85, top_p: 0.9, top_k: 0, min_p: 0 } },
  5: { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['4', 0] } },
  6: { class_type: 'EmptyAceStep1.5LatentAudio', inputs: { seconds: SECONDS, batch_size: 1 } },
  7: { class_type: 'ModelSamplingAuraFlow', inputs: { model: ['1', 0], shift: 3 } },
  8: { class_type: 'KSampler', inputs: { model: ['7', 0], positive: ['4', 0], negative: ['5', 0], latent_image: ['6', 0], seed, steps: 8, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 } },
  9: { class_type: 'VAEDecodeAudio', inputs: { samples: ['8', 0], vae: ['3', 0] } },
  10: { class_type: 'SaveAudioMP3', inputs: { audio: ['9', 0], filename_prefix: `music/${name}`, quality: '128k' } },
})

async function run(name, seed) {
  const r = await fetch(`${host}/prompt`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: wf(name, TRACKS[name], seed) }) })
  const j = await r.json()
  if (!j.prompt_id) throw new Error(`${name}: ${JSON.stringify(j).slice(0, 600)}`)
  for (;;) {
    await new Promise((res) => setTimeout(res, 3000))
    const h = await (await fetch(`${host}/history/${j.prompt_id}`)).json()
    const e = h[j.prompt_id]
    if (!e) continue
    if (e.status?.status_str === 'error') throw new Error(`${name}: ${JSON.stringify(e.status.messages).slice(0, 600)}`)
    const out = Object.values(e.outputs ?? {}).flatMap((o) => o.audio ?? [])
    if (out.length) return out[0]
  }
}

const want = process.argv.slice(2)
for (const name of want.length ? want : Object.keys(TRACKS)) {
  const t0 = Date.now()
  const f = await run(name, 1000 + Object.keys(TRACKS).indexOf(name))
  const v = await fetch(`${host}/view?filename=${encodeURIComponent(f.filename)}&subfolder=${encodeURIComponent(f.subfolder)}&type=${f.type}`)
  fs.mkdirSync(new URL('./output/music/', import.meta.url), { recursive: true })
  fs.writeFileSync(new URL(`./output/music/${name}.mp3`, import.meta.url), Buffer.from(await v.arrayBuffer()))
  console.log(name, ((Date.now() - t0) / 1000).toFixed(0) + 's')
}
