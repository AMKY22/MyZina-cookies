import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { UI, tr, useLang } from '../../i18n'

export const Route = createFileRoute('/policies/$slug')({
  loader: ({ params }) => {
    if (!['shipping-policy', 'refund-policy', 'privacy-policy'].includes(params.slug)) throw notFound()
    return params.slug
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData === 'shipping-policy' ? 'Livraison' : loaderData === 'privacy-policy' ? 'Confidentialité' : 'Retours'} | MyZina` }],
  }),
  component: Page,
})

function Page() {
  const slug = Route.useLoaderData()
  const { lang } = useLang()
  const ship = slug === 'shipping-policy'
  const priv = slug === 'privacy-policy'
  const title = priv ? UI.privTitle : ship ? UI.shipTitle : UI.retTitle
  const text = priv ? UI.privText : ship ? UI.shipText : UI.retText
  return (
    <section className="mx-auto min-h-[60vh] max-w-[640px] px-5 py-16">
      <h1 className="font-display text-4xl font-semibold">{tr(title, lang)}</h1>
      <div className="mt-6 space-y-4 text-[#6d4a36]">
        {text[lang].map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <Link to="/contact" className="mt-8 inline-block rounded-full bg-[#2b110a] px-7 py-4 text-sm font-semibold text-[#fff8ec]">
        {tr(ship ? UI.order : UI.contactUs, lang)}
      </Link>
    </section>
  )
}
