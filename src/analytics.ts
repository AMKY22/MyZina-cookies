// Google Analytics 4: which step visitors reach. Never send anything they type.
const GA_ID = 'G-4QRP6LHSRS'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export function startAnalytics() {
  // Not on the server, and not for the admin page.
  if (typeof window === 'undefined' || window.gtag || location.pathname.startsWith('/admin')) return
  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    // gtag.js needs the `arguments` object itself, not an array.
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', GA_ID)
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(s)
}

export function track(name: string, data: Record<string, unknown> = {}) {
  startAnalytics() // a page can report an event before the layout has started it
  window.gtag?.('event', name, data)
}
