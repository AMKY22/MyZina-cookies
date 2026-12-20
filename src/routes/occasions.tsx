import { createFileRoute } from '@tanstack/react-router'
import { UI, tr, useLang } from '../i18n'
import { OccasionCards } from './index'

export const Route = createFileRoute('/occasions')({
  head: () => ({ meta: [{ title: 'Fêtes & pros | MyZina' }] }),
  component: Page,
})

function Page() {
  const { lang } = useLang()
  return (
    <section className="mx-auto min-h-[60vh] max-w-[1160px] px-5 py-16">
      <h1 className="font-display text-5xl font-semibold md:text-6xl">{tr(UI.eventsTitle, lang)}</h1>
      <p className="mt-3 text-[#6d4a36]">{tr(UI.eventsSub, lang)}</p>
      <OccasionCards />
      <div className="mt-12 grid items-center gap-8 rounded-[32px] bg-[#f6e9d3] p-6 md:grid-cols-2 md:p-10">
        <img src="/photos/box-30.webp" alt={tr(UI.boxTitle, lang)} className="w-full rounded-3xl object-cover" />
        <div>
          <h2 className="font-display text-3xl font-semibold">{tr(UI.boxTitle, lang)}</h2>
          <p className="mt-3 text-[#6d4a36]">{tr(UI.boxSub, lang)}</p>
        </div>
      </div>
    </section>
  )
}
