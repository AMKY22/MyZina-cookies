import { HeadContent, Scripts, Outlet, createRootRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { startAnalytics, track } from '../analytics'
import appCss from '../styles.css?url'
import { LangProvider } from '../i18n'
import { Header, Footer, CallBar } from '../components/Layout'
import { getSettings } from '../server/cms'

export const Route = createRootRoute({
  loader: () => getSettings(),
  staleTime: 60_000,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'MyZina | Cookies fourrés au chocolat' },
      { name: 'description', content: 'Cookies fourrés au chocolat : Chunky, Chunky au beurre et Chewy cacao. Alger.' },
      { name: 'color-scheme', content: 'light' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Cairo:wght@400;500;600;700&display=swap',
      },
    ],
  }),
  shellComponent: RootDocument,
  component: Root,
})

function Root() {
  useEffect(() => {
    startAnalytics()
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('a[href^="tel:"]')) track('call_click')
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return (
    <LangProvider>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CallBar />
    </LangProvider>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
