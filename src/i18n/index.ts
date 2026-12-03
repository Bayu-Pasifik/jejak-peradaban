import { id, type MessageKey } from './id'

const catalogs = { id } as const
export type Locale = keyof typeof catalogs

let locale: Locale = 'id'

export function setLocale(next: Locale) {
  locale = next
  document.documentElement.lang = next
}

/** Terjemahan dengan isian `{nama}`. Kunci yang hilang dikembalikan apa adanya agar mudah terlihat. */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const msg: string = catalogs[locale][key] ?? key
  return vars ? msg.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : msg
}

export type { MessageKey }
