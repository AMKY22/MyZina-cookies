export async function getEnv(): Promise<any> {
  const { env } = await import('cloudflare:workers')
  return env
}

async function sha(s: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
}

export async function check(password: unknown): Promise<'ok' | 'wrong' | 'not-configured'> {
  const env = await getEnv()
  if (!env.ADMIN_PASSWORD) return 'not-configured'
  if (typeof password !== 'string') return 'wrong'
  const [a, b] = await Promise.all([sha(password), sha(String(env.ADMIN_PASSWORD))])
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  if (diff !== 0) {
    await new Promise((r) => setTimeout(r, 800)) // slow down guessing
    return 'wrong'
  }
  return 'ok'
}
