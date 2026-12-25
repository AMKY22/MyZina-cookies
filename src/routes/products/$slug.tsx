import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { track } from '../../analytics'
import { Gallery } from '../../components/Gallery'
import { PRODUCTS } from '../../data'
import { UI, tr, useLang } from '../../i18n'
import { BoxSection, Badge } from '../../components/ui'
import { cartonPriceOf, da } from '../../pricing'
import { useSettings } from '../../useSettings'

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

function Page() {
  const p = Route.useLoaderData()
  const { lang } = useLang()
  const { items, priceNote } = useSettings()
  const it = items[p.slug]
  const photos = (items[p.slug]?.photos ?? []).filter((x) => x.enabled && x.image).map((x) => x.image)
  const [fmt, setFmt] = useState(2)
  const formats = UI.formats[lang]
  useEffect(() => {
    track('view_item', { items: [{ item_id: p.slug, item_name: p.name.fr }] })
  }, [p.slug])
  return (
    <>
    <section className="mx-auto grid max-w-[1000px] items-center gap-10 px-5 py-14 md:grid-cols-2">
      <div className="rounded-[32px] bg-white p-6 shadow-[0_20px_44px_-26px_rgba(60,30,10,0.35)]">
        <img src={p.image} alt={tr(p.name, lang)} className="aspect-square w-full object-contain" />
      </div>
      <div>
        <Badge p={p} className="mb-3" />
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
        {it && (fmt === 2 ? it.showCartonPrice && cartonPriceOf(it) > 0 : it.price > 0) ? (
          <p className="mt-5 text-3xl font-semibold text-[#1e0c07]">
            {da(fmt === 2 ? cartonPriceOf(it) : it.price, lang)}{' '}
            <span className="text-base font-normal text-[#6d4a36]">/ {tr(fmt === 2 ? UI.perCarton : UI.perPiece, lang)}</span>
          </p>
        ) : fmt === 2 ? null : (
          <p className="mt-4 text-sm text-[#6d4a36]">{tr(priceNote, lang)}</p>
        )}
        <Link
          to="/contact"
          search={{ produit: p.formName, quantite: ['1', '', '30'][fmt] }}
          onClick={() => track('order_click', { item_id: p.slug })}
          className="mt-6 block rounded-full bg-[#e3a94a] px-6 py-4 text-center font-semibold text-[#1e0c07]"
        >
          {tr(UI.order, lang)}
        </Link>
        <p className="mt-4 text-sm text-[#6d4a36]">{tr(UI.guarantee, lang)}</p>
        <Gallery photos={photos} alt={tr(p.name, lang)} className="mt-6" />
      </div>
    </section>
    <BoxSection p={p} />
    </>
  )
}
