import { Link } from '@tanstack/react-router'
import { PRODUCTS, type Product } from '../data'
import { Gallery } from './Gallery'
import { badgeOf, cartonPriceOf, da } from '../pricing'
import { UI, tr, useLang } from '../i18n'
import { useSettings } from '../useSettings'

export const Kicker = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold tracking-[0.18em] text-[#e3a94a]">{children}</p>
)

export const Check = ({ items, light }: { items: string[]; light?: boolean }) => (
  <ul className={`mt-6 space-y-3 ${light ? 'text-[#fff8ec]' : 'text-[#1e0c07]'}`}>
    {items.map((i) => (
      <li key={i} className="flex items-center gap-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e3a94a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 12 5 5L20 6" /></svg>
        {i}
      </li>
    ))}
  </ul>
)

export function Badge({ p, className = '' }: { p: Product; className?: string }) {
  const { lang } = useLang()
  const b = badgeOf(useSettings().items[p.slug], lang)
  if (!b) return null
  return (
    <span style={{ backgroundColor: b.bg, color: b.color }} className={`inline-block rounded-full px-3 py-1 text-xs font-bold shadow-sm ${className}`}>
      {b.text}
    </span>
  )
}

export function ProductCard({ p }: { p: Product }) {
  const { lang } = useLang()
  const it = useSettings().items[p.slug]
  return (
    <div className="group flex flex-col rounded-[28px] bg-white p-4 shadow-[0_20px_44px_-26px_rgba(60,30,10,0.35)] transition hover:-translate-y-1">
      <Link to="/products/$slug" params={{ slug: p.slug }} className="relative block">
        <Badge p={p} className="absolute left-0 top-0 z-10" />
        <img src={p.image} alt={tr(p.name, lang)} className="aspect-[5/4] w-full object-contain transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col px-2 pb-3 pt-3 text-center">
        <h3 className="font-display text-xl font-semibold text-[#1e0c07]">{tr(p.name, lang)}</h3>
        <p className="mt-1 text-sm text-[#6d4a36]">{tr(p.short, lang)}</p>
        {it && it.price > 0 && <p className="mt-2 font-semibold text-[#1e0c07]">{da(it.price, lang)} <span className="text-sm font-normal text-[#6d4a36]">/ {tr(UI.perPiece, lang)}</span></p>}
        <Link
          to="/contact"
          search={{ produit: p.formName }}
          className="mx-auto mt-5 inline-block rounded-full bg-[#2b110a] px-6 py-3 text-sm font-semibold text-[#fff8ec] transition hover:bg-[#4a2114]"
        >
          {tr(UI.order, lang)}
        </Link>
      </div>
    </div>
  )
}

const shown = (list: { enabled: boolean; image: string }[]) => list.filter((x) => x.enabled && x.image).map((x) => x.image)

/** The box of one cookie, at the bottom of its page. */
export function BoxSection({ p }: { p: Product }) {
  const { lang } = useLang()
  const it = useSettings().items[p.slug]
  const box = it?.box
  if (!box || !box.enabled) return null
  const photos = shown(box.photos)
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-[1160px] items-center gap-10 px-5 py-20 md:grid-cols-2">
        {photos.length > 0 && <Gallery photos={photos} perView={1} alt={tr(box.title, lang)} className="shadow-[0_20px_44px_-26px_rgba(60,30,10,0.35)] rounded-[28px]" />}
        <div className={photos.length === 0 ? 'md:col-span-2' : ''}>
          <Badge p={p} className="mb-3" />
          <h2 className="font-display text-4xl font-semibold md:text-5xl">{tr(box.title, lang)}</h2>
          <p className="mt-4 text-lg text-[#6d4a36]">{tr(box.text, lang)}</p>
          {it.showCartonPrice && cartonPriceOf(it) > 0 && <p className="mt-4 text-2xl font-semibold">{da(cartonPriceOf(it), lang)}</p>}
          <Link to="/contact" search={{ produit: p.formName, quantite: '30' }} className="mt-8 inline-block rounded-full bg-[#2b110a] px-7 py-4 text-sm font-semibold text-[#fff8ec] transition hover:bg-[#4a2114]">
            {tr(UI.order, lang)}
          </Link>
        </div>
      </div>
    </section>
  )
}

/** Home page: one box card per cookie. */
export function HomeBoxes() {
  const { lang } = useLang()
  const { items } = useSettings()
  const cards = PRODUCTS.filter((p) => items[p.slug]?.box.enabled && items[p.slug].box.onHome)
  if (cards.length === 0) return null
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1160px] px-5 py-20">
        <h2 className="font-display text-center text-4xl font-semibold md:text-5xl">{tr(UI.boxesTitle, lang)}</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((p) => {
            const box = items[p.slug].box
            const it = items[p.slug]
            const photos = shown(box.photos)
            return (
              <div key={p.slug} className="flex flex-col rounded-[28px] bg-[#f6e9d3] p-4">
                {photos.length > 0 && <Gallery photos={photos} perView={1} alt={tr(box.title, lang)} />}
                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <div><Badge p={p} className="mb-2" /></div>
                  <h3 className="font-display text-2xl font-semibold">{tr(box.title, lang)}</h3>
                  <p className="mt-2 flex-1 text-sm text-[#6d4a36]">{tr(box.text, lang)}</p>
                  {it.showCartonPrice && cartonPriceOf(it) > 0 && <p className="mt-3 text-xl font-semibold">{da(cartonPriceOf(it), lang)}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <Link to="/contact" search={{ produit: p.formName, quantite: '30' }} className="rounded-full bg-[#2b110a] px-6 py-3 text-sm font-semibold text-[#fff8ec] transition hover:bg-[#4a2114]">
                      {tr(UI.order, lang)}
                    </Link>
                    <Link to="/products/$slug" params={{ slug: p.slug }} className="text-sm font-semibold underline">
                      {tr(UI.seeCookie, lang)}
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
