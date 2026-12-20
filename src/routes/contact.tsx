import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { UI, tr, useLang } from '../i18n'
import { PRODUCTS } from '../data'
import { useSettings } from '../useSettings'
import { da, productTotal } from '../pricing'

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
  const { phone: PHONE, email: EMAIL, items, delivery } = useSettings()
  const sp = Route.useSearch()
  const [sent, setSent] = useState(false)
  const [product, setProduct] = useState(sp.produit ?? PRODUCTS[0].formName)
  const [qty, setQty] = useState(sp.quantite ?? '1')
  const [zone, setZone] = useState(delivery.zones.length ? '0' : 'other')

  // Order summary. The discount is per cookie, the delivery price depends on the zone.
  const prod = PRODUCTS.find((x) => x.formName === product)
  const it = prod ? items[prod.slug] : undefined
  const n = Math.max(0, Math.floor(Number(qty) || 0))
  const priced = it && (it.price > 0 || it.cartonPrice > 0) && n > 0
  const t = priced ? productTotal(it, n) : null
  const z = zone === 'other' ? null : delivery.zones[Number(zone)]
  const free = t && delivery.freeFrom > 0 && t.after >= delivery.freeFrom
  const fee = z ? (free ? 0 : z.price) : null
  const total = t ? t.after + (fee ?? 0) : null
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
      const data = new FormData(form)
      if (t && total !== null) {
        data.append('zone_livraison', z ? z.name : 'Autre (tarif à confirmer)')
        data.append('sous_total_DA', String(t.subtotal))
        data.append('remise_DA', String(t.discount))
        data.append('livraison_DA', fee === null ? 'à confirmer' : String(fee))
        data.append('total_DA', `${total}${fee === null ? ' + livraison' : ''}`)
      }
      const res = await fetch('https://formspree.io/f/xgaynopy', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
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
          <select name="product" value={product} onChange={(e) => setProduct(e.target.value)} className={input}>
            {PRODUCTS.map((p) => <option key={p.slug} value={p.formName}>{tr(p.name, lang)}</option>)}
            <option value="Tous">{tr(UI.all, lang)}</option>
          </select>
        </label>
        <label className="text-sm font-semibold">{tr(UI.fQty, lang)}<input name="qty" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} dir="ltr" className={input} /></label>
        <label className="text-sm font-semibold sm:col-span-2">{tr(UI.fAddr, lang)}<input name="addr" className={input} /></label>
        <label className="text-sm font-semibold sm:col-span-2">{tr(UI.fZone, lang)}
          <select value={zone} onChange={(e) => setZone(e.target.value)} className={input}>
            {delivery.zones.map((x, i) => <option key={i} value={String(i)}>{x.name} - {da(x.price, lang)}</option>)}
            <option value="other">{tr(UI.otherZone, lang)}</option>
          </select>
        </label>
        {t && total !== null && (
          <div className="rounded-3xl bg-[#f6e9d3] p-5 text-sm sm:col-span-2">
            <div className="flex justify-between"><span>{tr(UI.sSubtotal, lang)}</span><span dir="ltr">{da(t.subtotal, lang)}</span></div>
            {t.discount > 0 && <div className="mt-1 flex justify-between"><span>{tr(UI.sDiscount, lang)} (-{it!.discount.percent}%)</span><span dir="ltr">-{da(t.discount, lang)}</span></div>}
            <div className="mt-1 flex justify-between"><span>{tr(UI.sDelivery, lang)}</span><span dir="ltr">{fee === null ? tr(UI.sConfirm, lang) : fee === 0 ? tr(UI.sFree, lang) : da(fee, lang)}</span></div>
            <div className="mt-3 flex justify-between border-t border-[#d9bf98] pt-3 text-base font-semibold"><span>{tr(UI.sTotal, lang)}</span><span dir="ltr">{da(total, lang)}{fee === null ? ' +' : ''}</span></div>
            <p className="mt-3 text-xs text-[#6d4a36]">{tr(UI.sNote, lang)}</p>
          </div>
        )}
        <label className="text-sm font-semibold sm:col-span-2">{tr(UI.fMsg, lang)}<textarea name="msg" rows={4} className={input} /></label>
        <button disabled={busy} className="rounded-full bg-[#e3a94a] px-6 py-4 font-semibold text-[#1e0c07] sm:col-span-2">{tr(UI.fSend, lang)}</button>
        {sent && <p className="rounded-2xl bg-[#f6e9d3] p-4 text-sm sm:col-span-2">{tr(UI.sent, lang)}</p>}
        {err && <p className="text-sm text-red-700 sm:col-span-2">{tr(UI.sendErr, lang)}</p>}
      </form>
    </section>
  )
}
