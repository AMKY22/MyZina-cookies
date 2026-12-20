import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useState } from 'react'
import { PRODUCTS } from '../../data'
import { UI, tr, useLang } from '../../i18n'

export const Route = createFileRoute('/products/$slug')({
  loader: ({ params }) => {
    const p = PRODUCTS.find((x) => x.slug === params.slug)
    if (!p) throw notFound()
    return p
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.name.fr ?? 'Cookie'} | MyZina` }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-display text-4xl font-semibold">404</h1>
      <Link to="/collections/cookies" className="mt-6 inline-block underline">Nos cookies</Link>
    </div>
  ),
  component: Page,
})

const CARTON_PHOTOS = [
  'https://assets-2-prod.whop.com/public/uploads/2026-12-20/c09e0df9-7c52-4e05-957b-65e420089c79/image.webp',
  'https://assets-2-prod.whop.com/public/uploads/2026-12-20/b23d204a-1ad3-4813-8eeb-982a6938e504/image.webp',
  'https://assets-2-prod.whop.com/public/uploads/2026-12-20/4c08a013-f8f3-4059-8e17-0673a67a7005/image.webp',
]

function Page() {
  const p = Route.useLoaderData()
  const { lang } = useLang()
  const [fmt, setFmt] = useState(2)
  const formats = UI.formats[lang]
  return (
    <section className="mx-auto grid max-w-[1000px] items-center gap-10 px-5 py-14 md:grid-cols-2">
      <div className="rounded-[32px] bg-white p-6 shadow-[0_20px_44px_-26px_rgba(60,30,10,0.35)]">
        <img src={p.image} alt={tr(p.name, lang)} className="aspect-square w-full object-contain" />
      </div>
      <div>
        <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">{tr(p.name, lang)}</h1>
        <p className="mt-3 text-lg text-[#6d4a36]">{tr(p.short, lang)}</p>
        <p className="mt-8 text-sm font-semibold">{tr(UI.chooseFormat, lang)}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {formats.map((f, i) => (
            <button
              key={f}
              onClick={() => setFmt(i)}
              className={`rounded-2xl border px-3 py-3 text-sm font-semibold ${i === fmt ? 'border-[#1e0c07] bg-[#f6e9d3]' : 'border-[#d9bf98]/60 bg-white'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-[#6d4a36]">{tr(UI.priceNote, lang)}</p>
        <Link
          to="/contact"
          search={{ produit: p.formName, quantite: ['1', '', '30'][fmt] }}
          className="mt-6 block rounded-full bg-[#e3a94a] px-6 py-4 text-center font-semibold text-[#1e0c07]"
        >
          {tr(UI.order, lang)}
        </Link>
        <p className="mt-4 text-sm text-[#6d4a36]">{tr(UI.guarantee, lang)}</p>
        {fmt === 2 && (
          <div className="mt-6 grid grid-cols-3 gap-2">
            {CARTON_PHOTOS.map((src, i) => (
              <img key={src} src={src} alt={`${tr(UI.boxTitle, lang)} ${i + 1}`} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
