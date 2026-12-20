import { createFileRoute } from '@tanstack/react-router'
import { UI, tr, useLang } from '../../i18n'
import { PRODUCTS } from '../../data'
import { ProductCard } from '../../components/ui'
import { useSettings } from '../../useSettings'

export const Route = createFileRoute('/collections/cookies')({
  head: () => ({ meta: [{ title: 'Nos cookies | MyZina' }] }),
  component: Page,
})

function Page() {
  const { lang } = useLang()
  const { items } = useSettings()
  return (
    <section className="mx-auto min-h-[60vh] max-w-[1160px] px-5 py-16">
      <h1 className="font-display text-5xl font-semibold md:text-6xl">{tr(UI.ourCookies, lang)}</h1>
      {!Object.values(items).some((i) => i.price > 0) && <p className="mt-3 text-[#6d4a36]">{tr(UI.priceNote, lang)}</p>}
      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {PRODUCTS.map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
    </section>
  )
}
