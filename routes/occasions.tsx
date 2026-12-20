import { createFileRoute } from '@tanstack/react-router'
import { UI, tr, useLang } from '../i18n'
import { OccasionCards } from './index'
import { Gallery } from '../components/Gallery'
import { useSettings } from '../useSettings'

export const Route = createFileRoute('/occasions')({
  head: () => ({ meta: [{ title: 'Fêtes & pros | MyZina' }] }),
  component: Page,
})

function Page() {
  const { lang } = useLang()
  const { events } = useSettings()
  const photos = events.photos.filter((x) => x.enabled && x.image).map((x) => x.image)
  return (
    <section className="mx-auto min-h-[60vh] max-w-[1160px] px-5 py-16">
      <h1 className="font-display text-5xl font-semibold md:text-6xl">{tr(UI.eventsTitle, lang)}</h1>
      <p className="mt-3 text-[#6d4a36]">{tr(UI.eventsSub, lang)}</p>
      <OccasionCards />
      {events.enabled && (
        <div className="mt-12 grid items-center gap-8 rounded-[32px] bg-[#f6e9d3] p-6 md:grid-cols-2 md:p-10">
          {photos.length > 0 && <Gallery photos={photos} perView={1} alt={tr(events.title, lang)} />}
          <div className={photos.length === 0 ? 'md:col-span-2' : ''}>
            <h2 className="font-display text-3xl font-semibold">{tr(events.title, lang)}</h2>
            <p className="mt-3 text-[#6d4a36]">{tr(events.text, lang)}</p>
          </div>
        </div>
      )}
    </section>
  )
}
