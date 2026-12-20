import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { UI, tr, useLang } from '../i18n'
import { PRODUCTS } from '../data'
import { BoxSection, Kicker, ProductCard } from '../components/ui'
import { useSettings } from '../useSettings'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'MyZina | Cookies fourrés au chocolat' }] }),
  component: Home,
})

function Home() {
  const { lang } = useLang()
  const s = useSettings()
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <section className="bg-[#f6e9d3]">
        <div className="mx-auto grid max-w-[1160px] items-center gap-8 px-5 py-14 md:grid-cols-[0.9fr_1.1fr] md:py-20">
          <div>
            <Kicker>MYZINA</Kicker>
            <h1 className="font-display mt-4 text-5xl font-semibold leading-[1.05] text-[#1e0c07] md:text-6xl">{tr(s.heroTitle, lang)}</h1>
            <p className="mt-5 text-lg text-[#6d4a36]">{tr(s.heroSub, lang)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contact" className="rounded-full bg-[#2b110a] px-7 py-4 text-sm font-semibold text-[#fff8ec] transition hover:bg-[#4a2114]">
                {tr(UI.order, lang)}
              </Link>
              <Link to="/collections/cookies" className="rounded-full border border-[#2b110a]/25 px-7 py-4 text-sm font-semibold text-[#1e0c07] transition hover:bg-white/50">
                {tr(UI.discover, lang)}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 items-center gap-0" dir="ltr">
            {PRODUCTS.map((p, i) => (
              <Link key={p.slug} to="/products/$slug" params={{ slug: p.slug }} className="block">
                <img src={p.image} alt={tr(p.name, lang)} className={`w-full mix-blend-multiply ${i === 1 ? 'scale-[1.3] relative z-10' : 'scale-110'}`} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1160px] px-5 py-20">
        <h2 className="font-display text-center text-4xl font-semibold md:text-5xl">{tr(UI.ourCookies, lang)}</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-[#6d4a36]">{tr(s.priceNote, lang)}</p>
      </section>

      {s.box.enabled && s.box.onHome && <BoxSection />}

      <section className="bg-[#f6e9d3]">
        <div className="mx-auto max-w-[1160px] px-5 py-20">
          <h2 className="font-display text-center text-4xl font-semibold md:text-5xl">{tr(UI.occasionsTitle, lang)}</h2>
          <OccasionCards />
        </div>
      </section>

      <section className="mx-auto max-w-[720px] px-5 py-20">
        <h2 className="font-display text-4xl font-semibold">{tr(UI.faqTitle, lang)}</h2>
        <div className="mt-8 border-b border-[#d9bf98]/60">
          {UI.faq[lang].map(([q, a], i) => (
            <div key={q} className="border-t border-[#d9bf98]/60">
              <button className="flex w-full items-center justify-between gap-4 py-5 text-start font-semibold" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                {q}
                <span className="text-xl text-[#6d4a36]">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <p className="pb-5 text-[#6d4a36]">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#1e0c07] text-[#fff8ec]">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center">
          <h2 className="font-display text-4xl font-semibold">{tr(UI.hungry, lang)}</h2>
          <Link to="/contact" className="rounded-full bg-[#e3a94a] px-7 py-4 text-sm font-semibold text-[#1e0c07]">
            {tr(UI.orderNow, lang)}
          </Link>
        </div>
      </section>
    </>
  )
}

export function OccasionCards() {
  const { lang } = useLang()
  return (
    <div className="mt-12 grid gap-4 md:grid-cols-3">
      {UI.cards[lang].map(([t, d, cta, type]) => (
        <div key={t} className="rounded-[28px] bg-white p-7 shadow-[0_20px_44px_-30px_rgba(60,30,10,0.35)]">
          <h3 className="font-display text-2xl font-semibold">{t}</h3>
          <p className="mt-2 text-sm text-[#6d4a36]">{d}</p>
          <Link to="/contact" search={{ type }} className="mt-6 inline-block rounded-full bg-[#2b110a] px-5 py-3 text-sm font-semibold text-[#fff8ec]">
            {cta}
          </Link>
        </div>
      ))}
    </div>
  )
}
