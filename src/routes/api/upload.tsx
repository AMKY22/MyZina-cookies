import { createFileRoute } from '@tanstack/react-router'
import { check, getEnv } from '../../server/auth'

// Only real photo types. SVG is left out on purpose (it can carry scripts).
const TYPES: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
}
const MAX = 4 * 1024 * 1024

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export const Route = createFileRoute('/api/upload')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let form: FormData
        try {
          form = await request.formData()
        } catch {
          return json({ ok: false, reason: 'bad-request' }, 400)
        }
        const res = await check(form.get('password'))
        if (res !== 'ok') return json({ ok: false, reason: res }, res === 'wrong' ? 401 : 503)

        const env = await getEnv()
        if (!env.PHOTOS) return json({ ok: false, reason: 'no-r2' }, 503)

        const file = form.get('file')
        if (!(file instanceof File)) return json({ ok: false, reason: 'no-file' }, 400)
        const ext = TYPES[file.type]
        if (!ext) return json({ ok: false, reason: 'bad-type' }, 415)
        if (file.size > MAX) return json({ ok: false, reason: 'too-big' }, 413)

        const key = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`
        await env.PHOTOS.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } })
        return json({ ok: true, url: `/media/${key}` })
      },
    },
  },
})
