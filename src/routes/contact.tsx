import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { UI, tr, useLang } from '../i18n'
import { PRODUCTS } from '../data'
import { useSettings } from '../useSettings'

export const Route = createFileRoute('/contact')({
  validateSearch: (s: Record<string, unknown>) => {
    const out: { produit?: string; type?: string; quantite?: string } = {}
    if (typeof s.produit === 'string') out.produit = s.produit
    if (typeof s.type === 'string') out.type = s.type
    if (typeof s.quantite === 'string' || typeof s.quantite === 'number') out.quantite = String(s.quantite)
    return out
  },
  head: () => ({ meta: [{ title: 'Commander | MyZina' }] }),
  component: Page,
})

const input = 'mt-2 w-full rounded-2xl border border-[#d9bf98]/70 bg-white px-4 py-3.5 outline-none focus:border-[#1e0c07]'

function Page() {
  const { lang } = useLang()
  const { phone: PHONE, email: EMAIL } = useSettings()
  const sp = Route.useSearch()
  const [sent, setSent] = useState(false)
  const frWho = ['Particulier', 'Fête / événement', 'Supérette / commerce', 'Grossiste']
  const a = UI.addressLines[lang]
  const [err, setErr] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    setErr(false)
    try {
      const res = await fetch('https://formspree.io/f/xgaynopy', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      })
      if (!res.ok) throw new Error('failed')
      form.reset()
      setSent(true)
    } catch {
      setErr(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="mx-auto min-h-[60vh] max-w-[760px] px-5 py-16">
      <h1 className="font-display text-5xl font-semibold md:text-6xl">{tr(UI.orderTitle, lang)}</h1>
      <p className="mt-5 max-w-xl text-lg text-[#6d4a36]">{tr(UI.orderSub, lang)}</p>
      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl bg-[#f6e9d3] p-5 text-sm">
          <p className="font-semibold">{tr(UI.callUs, lang)}</p>
          <a className="mt-2 block" dir="ltr" href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a>
        </div>
        <div className="rounded-3xl bg-[#f6e9d3] p-5 text-sm">
          <p className="font-semibold">{tr(UI.writeUs, lang)}</p>
          <a className="mt-2 block break-all" dir="ltr" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <div className="rounded-3xl bg-[#f6e9d3] p-5 text-sm">
          <p className="font-semibold">{tr(UI.workshop, lang)}</p>
          <p className="mt-2">{a[0]}<br />{a[1]}</p>
        </div>
      </div>
      <p className="mt-10 text-[#6d4a36]">{tr(UI.describe, lang)}</p>
      <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold">{tr(UI.fName, lang)}<input required name="name" className={input} /></label>
        <label className="text-sm font-semibold">{tr(UI.fPhone, lang)}<input required name="phone" type="tel" dir="ltr" className={input} /></label>
        <label className="text-sm font-semibold">{tr(UI.fEmail, lang)}<input name="email" type="email" dir="ltr" className={input} /></label>
        <label className="text-sm font-semibold">{tr(UI.fWho, lang)}
          <select name="who" defaultValue={sp.type ?? frWho[0]} className={input}>
            {frWho.map((w, i) => <option key={w} value={w}>{UI.who[lang][i]}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">{tr(UI.fProduct, lang)}
          <select name="product" defaultValue={sp.produit ?? PRODUCTS[0].formName} className={input}>
            {PRODUCTS.map((p) => <option key={p.slug} value={p.formName}>{tr(p.name, lang)}</option>)}
            <option value="Tous">{tr(UI.all, lang)}</option>
          </select>
        </label>
        <label className="text-sm font-semibold">{tr(UI.fQty, lang)}<input name="qty" type="number" min={1} defaultValue={sp.quantite ?? '1'} dir="ltr" className={input} /></label>
        <label className="text-sm font-semibold sm:col-span-2">{tr(UI.fAddr, lang)}<input name="addr" className={input} /></label>
        <label className="text-sm font-semibold sm:col-span-2">{tr(UI.fMsg, lang)}<textarea name="msg" rows={4} className={input} /></label>
        <button disabled={busy} className="rounded-full bg-[#e3a94a] px-6 py-4 font-semibold text-[#1e0c07] sm:col-span-2">{tr(UI.fSend, lang)}</button>
        {sent && <p className="rounded-2xl bg-[#f6e9d3] p-4 text-sm sm:col-span-2">{tr(UI.sent, lang)}</p>}
        {err && <p className="text-sm text-red-700 sm:col-span-2">{tr(UI.sendErr, lang)}</p>}
      </form>
    </section>
  )
}
