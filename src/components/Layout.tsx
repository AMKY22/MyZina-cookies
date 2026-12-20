import { Link } from '@tanstack/react-router'
import { UI, useLang, tr } from '../i18n'
import { useSettings } from '../useSettings'
import { ICONS } from '../settings'

export function Header() {
  const { lang, setLang } = useLang()
  const nav = [
    { to: '/', l: UI.home },
    { to: '/collections/cookies', l: UI.cookies },
    { to: '/occasions', l: UI.events },
    { to: '/contact', l: UI.order },
  ] as const
  return (
    <header className="sticky top-0 z-40 bg-[#26140e]/95 backdrop-blur text-[#fff8ec]">
      <div className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between gap-4 px-5">
        <Link to="/" aria-label="MyZina">
          <img src="/brand/logo-wordmark.webp" alt="MyZina" className="h-9 w-auto" />
        </Link>
        <nav className="hidden items-center gap-8 text-sm md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="opacity-80 transition hover:opacity-100">
              {tr(n.l, lang)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <div className="flex rounded-full border border-white/20 p-[3px] text-xs font-semibold" dir="ltr">
            <button
              onClick={() => setLang('fr')}
              className={`rounded-full px-3 py-1.5 ${lang === 'fr' ? 'bg-[#e3a94a] text-[#1e0c07]' : 'text-white/70'}`}
            >
              FR
            </button>
            <button
              onClick={() => setLang('ar')}
              className={`rounded-full px-3 py-1.5 font-ar ${lang === 'ar' ? 'bg-[#e3a94a] text-[#1e0c07]' : 'text-white/70'}`}
            >
              عربي
            </button>
          </div>
          <Link to="/contact" className="hidden rounded-full bg-[#e3a94a] px-5 py-2.5 text-sm font-semibold text-[#1e0c07] sm:block">
            {tr(UI.order, lang)}
          </Link>
        </div>
      </div>
      <nav className="flex justify-center gap-6 overflow-x-auto px-5 pb-3 text-sm md:hidden">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} className="whitespace-nowrap opacity-80">
            {tr(n.l, lang)}
          </Link>
        ))}
      </nav>
    </header>
  )
}

const Icon = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

export function CallBar() {
  const { lang } = useLang()
  const { phone: PHONE } = useSettings()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-white/10 bg-[#1e0c07]/95 p-3 backdrop-blur sm:hidden">
      <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="flex-1 rounded-full border border-white/25 py-3 text-center text-sm font-semibold text-[#fff8ec]">
        {tr(UI.callNow, lang)}
      </a>
      <Link to="/contact" className="flex-[2] rounded-full bg-[#e3a94a] py-3 text-center text-sm font-semibold text-[#1e0c07]">
        {tr(UI.order, lang)}
      </Link>
    </div>
  )
}

export function Footer() {
  const { lang } = useLang()
  const { phone: PHONE, email: EMAIL, social } = useSettings()
  const a = UI.addressLines[lang]
  return (
    <footer className="bg-[#1e0c07] text-[#fff8ec]">
      <div className="mx-auto flex max-w-[1160px] flex-col items-center gap-4 px-5 py-14 text-center">
        <img src="/brand/logo-wordmark.webp" alt="MyZina" className="h-12 w-auto" />
        <p className="text-sm opacity-80">{tr(UI.tagline, lang)}</p>
        <div className="mt-3 flex flex-col items-center gap-2 text-sm">
          <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="flex items-center gap-2" dir="ltr">
            <Icon d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
            {PHONE}
          </a>
          <a href={`mailto:${EMAIL}`} className="flex items-center gap-2" dir="ltr">
            <Icon d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm18 2-10 7L2 6" />
            {EMAIL}
          </a>
          <p className="mt-1 max-w-sm opacity-80">
            {a[0]}
            <br />
            {a[1]}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {social.filter((l) => l.enabled && l.url).map((l) => (
            <a key={l.id} href={l.url} target="_blank" rel="noreferrer" aria-label={l.label} className="grid h-11 w-11 place-items-center rounded-full border border-white/20">
              {l.icon === 'custom' && l.iconUrl ? (
                <img src={l.iconUrl} alt="" className="h-4 w-4 object-contain" />
              ) : (
                <Icon d={(ICONS[l.icon] ?? ICONS.link).d} />
              )}
            </a>
          ))}
        </div>
        <nav className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <Link to="/collections/cookies">{tr(UI.cookies, lang)}</Link>
          <Link to="/occasions">{tr(UI.events, lang)}</Link>
          <Link to="/contact">{tr(UI.order, lang)}</Link>
          <Link to="/policies/$slug" params={{ slug: 'shipping-policy' }}>{tr(UI.delivery, lang)}</Link>
          <Link to="/policies/$slug" params={{ slug: 'refund-policy' }}>{tr(UI.returns, lang)}</Link>
        </nav>
        <p className="pb-14 text-xs opacity-50 sm:pb-0">© 2026 MyZina. {tr(UI.rights, lang)}</p>
      </div>
    </footer>
  )
}
