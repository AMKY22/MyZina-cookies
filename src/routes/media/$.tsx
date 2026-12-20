import { createFileRoute } from '@tanstack/react-router'
import { getEnv } from '../../server/auth'

const KEY = /^[a-z0-9]+-[a-z0-9]+\.(webp|jpg|png|gif)$/
const MIME: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif' }

export const Route = createFileRoute('/media/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = String((params as any)._splat ?? '')
        if (!KEY.test(key)) return new Response('Not found', { status: 404 })
        const env = await getEnv()
        const obj: ArrayBuffer | null = env.SETTINGS ? await env.SETTINGS.get(`photo:${key}`, 'arrayBuffer') : null
        if (!obj) return new Response('Not found', { status: 404 })
        return new Response(obj, {
          headers: {
            'content-type': MIME[key.split('.')[1]],
            // each upload gets a brand-new name, so it can be cached forever
            'cache-control': 'public, max-age=31536000, immutable',
            'x-content-type-options': 'nosniff',
          },
        })
      },
    },
  },
})
