import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { adminLogin, resetSettings, saveSettings } from '../server/cms'
import type { L } from '../i18n'
import { ICONS, MAX_PHOTOS, type Photo, type Settings } from '../settings'
import { PRODUCTS } from '../data'
import { tr } from '../i18n'

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Admin | MyZina' }, { name: 'robots', content: 'noindex,nofollow' }] }),
  component: Admin,
})

const box = 'mt-1 w-full rounded-xl border border-[#d9bf98]/70 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1e0c07]'
const card = 'mt-6 rounded-3xl bg-[#f6e9d3] p-5 sm:p-6'
const h2 = 'font-display text-2xl font-semibold'

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm font-semibold">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[#2b110a]" />
      {label}
    </label>
  )
}

function Field({ label, value, onChange, dir, area }: { label: string; value: string; onChange: (v: string) => void; dir?: 'rtl'; area?: boolean }) {
  return (
    <label className="mt-3 block text-sm font-semibold">
      {label}
      {area ? (
        <textarea rows={3} dir={dir} value={value} onChange={(e) => onChange(e.target.value)} className={box} />
      ) : (
        <input dir={dir} value={value} onChange={(e) => onChange(e.target.value)} className={box} />
      )}
    </label>
  )
}

// Shrinks big phone photos before upload (max 1600px, webp) so the site stays fast.
async function shrink(file: File): Promise<Blob> {
  try {
    if (file.type === 'image/gif') return file
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * k)
    c.height = Math.round(bmp.height * k)
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', 0.86))
    return out && out.type === 'image/webp' ? out : file
  } catch {
    return file
  }
}

const UP_ERR: Record<string, string> = {
  'no-kv': 'Storage is not connected yet. The SETTINGS storage is missing in Cloudflare.',
  wrong: 'Wrong password.',
  'not-configured': 'The admin password is not set up yet.',
  'bad-type': 'Please choose a JPG, PNG, WEBP or GIF photo.',
  'too-big': 'That photo is too big (max 4 MB).',
}

function useUpload(pw: string) {
  const [st, setSt] = useState<{ busy?: boolean; err?: string }>({})
  const upload = async (f: File): Promise<string | null> => {
    setSt({ busy: true })
    try {
      const blob = await shrink(f)
      const fd = new FormData()
      fd.append('password', pw)
      fd.append('file', blob, 'photo')
      const r = await fetch('/api/upload', { method: 'POST', body: fd })
      const j: any = await r.json().catch(() => ({}))
      if (j.ok) {
        setSt({})
        return j.url as string
      }
      setSt({ err: UP_ERR[j.reason] ?? 'Upload failed. Try again.' })
    } catch {
      setSt({ err: 'Upload failed. Check your connection and try again.' })
    }
    return null
  }
  return { st, upload }
}

function ImageField({ label, value, onChange, pw, round }: { label: string; value: string; onChange: (v: string) => void; pw: string; round?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const { st: up, upload } = useUpload(pw)

  const pick = async (f: File | undefined) => {
    if (!f) return
    const url = await upload(f)
    if (url) onChange(url)
    if (input.current) input.current.value = ''
  }

  return (
    <div className="mt-3">
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 flex items-center gap-4">
        {value ? (
          <img src={value} alt="" className={`h-24 w-24 shrink-0 object-cover ${round ? 'rounded-full' : 'rounded-xl'} bg-white`} />
        ) : (
          <div className="h-24 w-24 shrink-0 rounded-xl border border-dashed border-[#d9bf98] bg-white" />
        )}
        <div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <button type="button" disabled={up.busy} onClick={() => input.current?.click()} className="rounded-full bg-[#2b110a] px-5 py-2.5 text-sm font-semibold text-[#fff8ec] disabled:opacity-50">
            {up.busy ? 'Uploading...' : value ? 'Upload a new photo' : 'Upload a photo'}
          </button>
          <p className="mt-1.5 text-xs text-[#6d4a36]">After uploading, press Save at the bottom.</p>
        </div>
      </div>
      {up.err && <p className="mt-2 text-sm text-red-700">{up.err}</p>}
      <details className="mt-2 text-xs text-[#6d4a36]">
        <summary className="cursor-pointer">Or paste a link instead</summary>
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="/media/... or https://..." className={box} />
      </details>
    </div>
  )
}

// A list of photos: add several at once, switch each on/off, reorder, remove.
function PhotoList({ label, hint, list, onChange, pw }: { label: string; hint: string; list: Photo[]; onChange: (l: Photo[]) => void; pw: string }) {
  const input = useRef<HTMLInputElement>(null)
  const { st, upload } = useUpload(pw)

  const add = async (files: FileList | null) => {
    if (!files) return
    let next = [...list]
    for (const f of Array.from(files)) {
      if (next.length >= MAX_PHOTOS) break
      const url = await upload(f)
      if (!url) break
      next = [...next, { enabled: true, image: url }]
      onChange(next)
    }
    if (input.current) input.current.value = ''
  }
  const move = (i: number, d: number) => {
    const next = [...list]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }

  return (
    <div className="mt-4">
      <p className="text-sm font-semibold">{label}</p>
      <p className="text-xs text-[#6d4a36]">{hint}</p>
      {list.length === 0 && <p className="mt-2 text-sm text-[#6d4a36]">No photos yet.</p>}
      {list.map((ph, i) => (
        <div key={ph.image + i} className="mt-2 flex flex-wrap items-center gap-3 rounded-xl bg-white p-2">
          <img src={ph.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={ph.enabled} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, enabled: e.target.checked } : x)))} className="h-5 w-5 accent-[#2b110a]" />
            Show
          </label>
          <div className="ml-auto flex items-center gap-1 text-sm">
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="h-9 w-9 rounded-full border border-[#2b110a]/20 disabled:opacity-30" aria-label="Move earlier">↑</button>
            <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="h-9 w-9 rounded-full border border-[#2b110a]/20 disabled:opacity-30" aria-label="Move later">↓</button>
            <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="ml-2 font-semibold text-red-700">Remove</button>
          </div>
        </div>
      ))}
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => add(e.target.files)} />
      {list.length < MAX_PHOTOS && (
        <button type="button" disabled={st.busy} onClick={() => input.current?.click()} className="mt-3 rounded-full bg-[#2b110a] px-5 py-2.5 text-sm font-semibold text-[#fff8ec] disabled:opacity-50">
          {st.busy ? 'Uploading...' : '+ Add photos'}
        </button>
      )}
      {st.err && <p className="mt-2 text-sm text-red-700">{st.err}</p>}
      <p className="mt-1.5 text-xs text-[#6d4a36]">The first photo comes first on the website. After uploading, press Save at the bottom.</p>
    </div>
  )
}

function NumField({ label, value, onChange, hint, step }: { label: string; value: number; onChange: (v: number) => void; hint?: string; step?: number }) {
  return (
    <label className="mt-3 block text-sm font-semibold">
      {label}
      <input type="number" min={0} step={step ?? 1} value={Number.isFinite(value) ? value : 0} onChange={(e) => onChange(Number(e.target.value))} dir="ltr" className={box} />
      {hint && <span className="mt-1 block text-xs font-normal text-[#6d4a36]">{hint}</span>}
    </label>
  )
}

// A colour: pick it, or type the hex code (like #E4A64A).
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const ok = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
  const six = ok && value.length === 4 ? '#' + value.slice(1).split('').map((c) => c + c).join('') : ok ? value : '#000000'
  return (
    <div className="mt-3 text-sm font-semibold">
      {label}
      <div className="mt-1 flex items-center gap-2">
        <input type="color" value={six} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-[#d9bf98]/70 bg-white p-1" />
        <input value={value} onChange={(e) => onChange(e.target.value)} dir="ltr" placeholder="#E4A64A" className={`${box} !mt-0 w-32 ${ok ? '' : 'border-red-500'}`} />
      </div>
      {!ok && <span className="mt-1 block text-xs font-normal text-red-700">Use a hex code like #E4A64A. If you save it like this, the default colour is used instead.</span>}
    </div>
  )
}

function Pair({ label, value, onChange, area }: { label: string; value: L; onChange: (v: L) => void; area?: boolean }) {
  return (
    <div className="grid gap-x-4 sm:grid-cols-2">
      <Field label={`${label} (French)`} value={value.fr} onChange={(v) => onChange({ ...value, fr: v })} area={area} />
      <Field label={`${label} (Arabic)`} value={value.ar} onChange={(v) => onChange({ ...value, ar: v })} dir="rtl" area={area} />
    </div>
  )
}

function Admin() {
  const [pw, setPw] = useState('')
  const [s, setS] = useState<Settings | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const edit = (fn: (d: Settings) => void) =>
    setS((prev) => {
      if (!prev) return prev
      const d = structuredClone(prev)
      fn(d)
      return d
    })

  const fail = (reason: string) =>
    reason === 'not-configured'
      ? 'The admin password is not set up yet. Add a secret named ADMIN_PASSWORD in Cloudflare (see the instructions).'
      : reason === 'no-kv'
        ? 'Storage is not connected yet. The SETTINGS storage is missing in Cloudflare (see the instructions).'
        : 'Wrong password.'

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const r = await adminLogin({ data: { password: pw } })
      if (r.ok) {
        setS(r.settings)
        if (!r.kv) setMsg({ ok: false, text: fail('no-kv') })
      } else setMsg({ ok: false, text: fail(r.reason) })
    } catch {
      setMsg({ ok: false, text: 'Something went wrong. Try again.' })
    }
    setBusy(false)
  }

  const save = async () => {
    if (!s) return
    setBusy(true)
    setMsg(null)
    try {
      const r = await saveSettings({ data: { password: pw, settings: s } })
      if (r.ok) {
        setS(r.settings)
        setMsg({ ok: true, text: 'Saved. The website is updated (it can take up to a minute to show everywhere).' })
      } else setMsg({ ok: false, text: fail(r.reason) })
    } catch {
      setMsg({ ok: false, text: 'Could not save. Try again.' })
    }
    setBusy(false)
  }

  const reset = async () => {
    if (!confirm('Put every setting back to the original values?')) return
    setBusy(true)
    try {
      const r = await resetSettings({ data: { password: pw } })
      if (r.ok) {
        setS(r.settings)
        setMsg({ ok: true, text: 'Everything is back to the original values.' })
      } else setMsg({ ok: false, text: fail(r.reason) })
    } catch {
      setMsg({ ok: false, text: 'Could not reset. Try again.' })
    }
    setBusy(false)
  }

  if (!s) {
    return (
      <section className="mx-auto min-h-[60vh] max-w-[420px] px-5 py-20" dir="ltr">
        <h1 className="font-display text-4xl font-semibold">Admin</h1>
        <form onSubmit={login} className="mt-8">
          <label className="text-sm font-semibold">
            Password
            <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={box} />
          </label>
          <button disabled={busy || !pw} className="mt-5 w-full rounded-full bg-[#2b110a] px-6 py-3.5 font-semibold text-[#fff8ec] disabled:opacity-50">
            {busy ? '...' : 'Log in'}
          </button>
          {msg && <p className={`mt-4 text-sm ${msg.ok ? '' : 'text-red-700'}`}>{msg.text}</p>}
        </form>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-[820px] px-5 py-12 pb-28" dir="ltr">
      <h1 className="font-display text-4xl font-semibold">Website settings</h1>
      <p className="mt-2 text-sm text-[#6d4a36]">Change things here, then press Save at the bottom.</p>

      <div className={card}>
        <h2 className={h2}>Contact</h2>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Phone number" value={s.phone} onChange={(v) => edit((d) => void (d.phone = v))} />
          <Field label="Email" value={s.email} onChange={(v) => edit((d) => void (d.email = v))} />
        </div>
      </div>

      <div className={card}>
        <h2 className={h2}>Home page texts</h2>
        <Pair label="Big title" value={s.heroTitle} onChange={(v) => edit((d) => void (d.heroTitle = v))} />
        <Pair label="Sub title" value={s.heroSub} onChange={(v) => edit((d) => void (d.heroSub = v))} />
        <Pair label="Note under the cookies (e.g. price / cash on delivery)" value={s.priceNote} onChange={(v) => edit((d) => void (d.priceNote = v))} />
      </div>

      {PRODUCTS.map((p) => {
        const it = s.items[p.slug]
        return (
          <div key={p.slug} className={card}>
            <h2 className={h2}>{tr(p.name, 'fr')}</h2>
            <ImageField label="Photo in the order form (next to the cookie name)" value={it.orderPhoto} pw={pw} onChange={(v) => edit((d) => void (d.items[p.slug].orderPhoto = v))} />

            <div className="mt-4 rounded-2xl bg-white/60 p-4">
              <h3 className="font-display text-xl font-semibold">Prices and discount</h3>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <NumField label="Price of one cookie (DA)" value={it.price} onChange={(v) => edit((d) => void (d.items[p.slug].price = v))} />
                <NumField label="Price of the carton of 30 (DA)" value={it.cartonPrice} onChange={(v) => edit((d) => void (d.items[p.slug].cartonPrice = v))} hint="Leave 0 to use 30 x the cookie price." />
              </div>
              <Toggle label="Show the carton price on the website (box cards and carton format)" value={it.showCartonPrice} onChange={(v) => edit((d) => void (d.items[p.slug].showCartonPrice = v))} />
              <p className="text-xs text-[#6d4a36]">Unticking only hides the price. Orders are still priced correctly in the order summary.</p>
              <Toggle label="Discount at checkout (the price shown on the site does not change)" value={it.discount.enabled} onChange={(v) => edit((d) => void (d.items[p.slug].discount.enabled = v))} />
              <NumField label="Discount (%)" step={0.5} value={it.discount.percent} onChange={(v) => edit((d) => void (d.items[p.slug].discount.percent = v))} hint="Taken off this cookie (and its carton) in the order summary. A '-6%' badge shows automatically while the discount is on." />

              <Toggle label="Show a custom badge (even without a discount, like New)" value={it.badge.enabled} onChange={(v) => edit((d) => void (d.items[p.slug].badge.enabled = v))} />
              <Pair label="Badge text" value={it.badge.text} onChange={(v) => edit((d) => void (d.items[p.slug].badge.text = v))} />
              <p className="mt-1 text-xs text-[#6d4a36]">Leave the text empty to use the automatic "-{it.discount.percent}%" while the discount is on.</p>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <ColorField label="Badge background" value={it.badge.bg} onChange={(v) => edit((d) => void (d.items[p.slug].badge.bg = v))} />
                <ColorField label="Badge text colour" value={it.badge.color} onChange={(v) => edit((d) => void (d.items[p.slug].badge.color = v))} />
              </div>
              <p className="mt-3 text-sm">
                Preview:{' '}
                <span style={{ backgroundColor: it.badge.bg, color: it.badge.color }} className="inline-block rounded-full px-3 py-1 text-xs font-bold">
                  {it.badge.text.fr.trim() || (it.discount.enabled ? `-${it.discount.percent}%` : 'New')}
                </span>
                {!(it.badge.enabled || it.discount.enabled) && <span className="ml-2 text-xs text-[#6d4a36]">(hidden on the site while both switches are off)</span>}
              </p>
            </div>

            <PhotoList
              label="Cookie photos"
              hint="Shown under the order button on this cookie's page. With more than 3, visitors can swipe."
              list={it.photos}
              pw={pw}
              onChange={(l) => edit((d) => void (d.items[p.slug].photos = l))}
            />

            <div className="mt-8 rounded-2xl bg-white/60 p-4">
              <h3 className="font-display text-xl font-semibold">Box of this cookie</h3>
              <Toggle label="Show the box on this cookie's page (at the bottom)" value={it.box.enabled} onChange={(v) => edit((d) => void (d.items[p.slug].box.enabled = v))} />
              <div className={it.box.enabled ? '' : 'pointer-events-none opacity-40'}>
                <Toggle label="Also show it on the home page" value={it.box.onHome} onChange={(v) => edit((d) => void (d.items[p.slug].box.onHome = v))} />
                <Pair label="Title" value={it.box.title} onChange={(v) => edit((d) => void (d.items[p.slug].box.title = v))} />
                <Pair label="Text" value={it.box.text} onChange={(v) => edit((d) => void (d.items[p.slug].box.text = v))} area />
                <PhotoList
                  label="Box photos"
                  hint="The big photo of the box. With more than one, visitors can swipe."
                  list={it.box.photos}
                  pw={pw}
                  onChange={(l) => edit((d) => void (d.items[p.slug].box.photos = l))}
                />
              </div>
            </div>
          </div>
        )
      })}

      <div className={card}>
        <h2 className={h2}>Orders and delivery</h2>
        <NumField label="Minimum number of cookies per order" value={s.minOrder} onChange={(v) => edit((d) => void (d.minOrder = v))} hint="Counted over all cookies together. Visitors can't send an order below it." />
        <NumField label="Free delivery from (DA)" value={s.delivery.freeFrom} onChange={(v) => edit((d) => void (d.delivery.freeFrom = v))} hint="Counted after discounts. 0 = delivery is never free." />
        <p className="mt-5 text-sm font-semibold">Delivery zones</p>
        <p className="text-xs text-[#6d4a36]">Customers choose one when they order. An "other city / wilaya, price to confirm" choice is always added at the end.</p>
        {s.delivery.zones.map((z, i) => (
          <div key={i} className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-white p-2">
            <input value={z.name} onChange={(e) => edit((d) => void (d.delivery.zones[i].name = e.target.value))} placeholder="Zone name" className={`${box} !mt-0 min-w-[10rem] flex-1`} />
            <input type="number" min={0} value={z.price} onChange={(e) => edit((d) => void (d.delivery.zones[i].price = Number(e.target.value)))} dir="ltr" className={`${box} !mt-0 w-28`} aria-label="Price in DA" />
            <span className="text-sm">DA</span>
            <button type="button" disabled={i === 0} onClick={() => edit((d) => void ([d.delivery.zones[i - 1], d.delivery.zones[i]] = [d.delivery.zones[i], d.delivery.zones[i - 1]]))} className="h-9 w-9 rounded-full border border-[#2b110a]/20 disabled:opacity-30" aria-label="Move earlier">↑</button>
            <button type="button" disabled={i === s.delivery.zones.length - 1} onClick={() => edit((d) => void ([d.delivery.zones[i + 1], d.delivery.zones[i]] = [d.delivery.zones[i], d.delivery.zones[i + 1]]))} className="h-9 w-9 rounded-full border border-[#2b110a]/20 disabled:opacity-30" aria-label="Move later">↓</button>
            <button type="button" onClick={() => edit((d) => void d.delivery.zones.splice(i, 1))} className="font-semibold text-red-700">Remove</button>
          </div>
        ))}
        <button type="button" onClick={() => edit((d) => void d.delivery.zones.push({ name: '', price: 600 }))} className="mt-3 rounded-full bg-[#2b110a] px-5 py-2.5 text-sm font-semibold text-[#fff8ec]">+ Add a zone</button>
        <p className="mt-3 text-xs text-[#6d4a36]">Zones with an empty name are dropped when you save.</p>
      </div>

      <div className={card}>
        <h2 className={h2}>"Fêtes &amp; pros" page: box</h2>
        <p className="mt-1 text-sm text-[#6d4a36]">The box section at the bottom of the Fêtes &amp; pros page.</p>
        <Toggle label="Show this section" value={s.events.enabled} onChange={(v) => edit((d) => void (d.events.enabled = v))} />
        <div className={s.events.enabled ? '' : 'pointer-events-none opacity-40'}>
          <Pair label="Title" value={s.events.title} onChange={(v) => edit((d) => void (d.events.title = v))} />
          <Pair label="Text" value={s.events.text} onChange={(v) => edit((d) => void (d.events.text = v))} area />
          <PhotoList label="Photos" hint="With more than one, visitors can swipe." list={s.events.photos} pw={pw} onChange={(l) => edit((d) => void (d.events.photos = l))} />
        </div>
      </div>

      <div className={card}>
        <h2 className={h2}>Links at the bottom (social media)</h2>
        <p className="mt-1 text-sm text-[#6d4a36]">A link shows only if it is switched on and has an address.</p>
        {s.social.map((l, i) => (
          <div key={l.id + i} className="mt-4 rounded-2xl bg-white p-4">
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field label="Name" value={l.label} onChange={(v) => edit((d) => void (d.social[i].label = v))} />
              <label className="mt-3 block text-sm font-semibold">
                Icon
                <select value={l.icon} onChange={(e) => edit((d) => void (d.social[i].icon = e.target.value))} className={box}>
                  {Object.entries(ICONS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                  <option value="custom">My own icon (image link)</option>
                </select>
              </label>
            </div>
            {l.icon === 'custom' && (
              <ImageField label="Icon image" value={l.iconUrl} pw={pw} round onChange={(v) => edit((d) => void (d.social[i].iconUrl = v))} />
            )}
            <Field label="Link (https://..., tel:..., mailto:...)" value={l.url} onChange={(v) => edit((d) => void (d.social[i].url = v))} />
            <div className="flex items-center justify-between">
              <Toggle label="Show" value={l.enabled} onChange={(v) => edit((d) => void (d.social[i].enabled = v))} />
              <button onClick={() => edit((d) => void d.social.splice(i, 1))} className="mt-3 text-sm font-semibold text-red-700">Remove</button>
            </div>
          </div>
        ))}
        {s.social.length < 12 && (
          <button
            onClick={() => edit((d) => void d.social.push({ id: 'l' + Date.now(), label: 'New link', icon: 'link', iconUrl: '', url: '', enabled: true }))}
            className="mt-4 rounded-full border border-[#2b110a]/30 px-5 py-2.5 text-sm font-semibold"
          >
            + Add a link
          </button>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#d9bf98]/70 bg-[#fffaf1]/95 p-3 backdrop-blur">
        <div className="mx-auto flex max-w-[820px] items-center gap-3">
          <button onClick={save} disabled={busy} className="rounded-full bg-[#2b110a] px-7 py-3 text-sm font-semibold text-[#fff8ec] disabled:opacity-50">
            {busy ? '...' : 'Save'}
          </button>
          <button onClick={reset} disabled={busy} className="text-sm text-[#6d4a36] underline">Reset all</button>
          {msg && <p className={`text-sm ${msg.ok ? 'text-green-800' : 'text-red-700'}`}>{msg.text}</p>}
        </div>
      </div>
    </section>
  )
}
