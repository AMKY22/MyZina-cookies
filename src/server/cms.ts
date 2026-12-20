import { createServerFn } from '@tanstack/react-start'
import { DEFAULTS, sanitize, type Settings } from '../settings'
import { check, getEnv } from './auth'

const KEY = 'settings'

async function load(): Promise<Settings> {
  try {
    const env = await getEnv()
    const raw = env.SETTINGS ? await env.SETTINGS.get(KEY, 'json') : null
    return sanitize(raw)
  } catch {
    return DEFAULTS
  }
}

export const getSettings = createServerFn({ method: 'GET' }).handler(async () => load())

export const adminLogin = createServerFn({ method: 'POST' })
  .validator((d: { password: string }) => d)
  .handler(async ({ data }) => {
    const res = await check(data.password)
    if (res !== 'ok') return { ok: false as const, reason: res }
    const env = await getEnv()
    return { ok: true as const, settings: await load(), kv: Boolean(env.SETTINGS), r2: Boolean(env.PHOTOS) }
  })

export const saveSettings = createServerFn({ method: 'POST' })
  .validator((d: { password: string; settings: unknown }) => d)
  .handler(async ({ data }) => {
    const res = await check(data.password)
    if (res !== 'ok') return { ok: false as const, reason: res }
    const env = await getEnv()
    if (!env.SETTINGS) return { ok: false as const, reason: 'no-kv' as const }
    const clean = sanitize(data.settings)
    await env.SETTINGS.put(KEY, JSON.stringify(clean))
    return { ok: true as const, settings: clean }
  })

export const resetSettings = createServerFn({ method: 'POST' })
  .validator((d: { password: string }) => d)
  .handler(async ({ data }) => {
    const res = await check(data.password)
    if (res !== 'ok') return { ok: false as const, reason: res }
    const env = await getEnv()
    if (env.SETTINGS) await env.SETTINGS.delete(KEY)
    return { ok: true as const, settings: DEFAULTS }
  })
