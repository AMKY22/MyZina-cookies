import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { adminLogin, resetSettings, saveSettings } from '../server/cms'
import type { L } from '../i18n'
import { ICONS, type Settings } from '../settings'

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
  'no-r2': 'Photo storage is not connected yet (the PHOTOS bucket is missing in Cloudflare, see the instructions).',
  wrong: 'Wrong password.',
  'not-configured': 'The admin password is not set up yet.',
  'bad-type': 'Please choose a JPG, PNG, WEBP or GIF photo.',
  'too-big': 'That photo is too big (max 4 MB).',
}

function ImageField({ label, value, onChange, pw, round }: { label: string; value: string; onChange: (v: string) => void; pw: string; round?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [up, setUp] = useState<{ busy?: boolean; err?: string }>({})

  const pick = async (f: File | undefined) => {
    if (!f) return
    setUp({ busy: true })
    try {
      const blob = await shrink(f)
      const fd = new FormData()
      fd.append('password', pw)
      fd.append('file', blob, 'photo')
      const r = await fetch('/api/upload', { method: 'POST', body: fd })
      const j: any = await r.json().catch(() => ({}))
      if (j.ok) {
        onChange(j.url)
        setUp({})
      } else setUp({ err: UP_ERR[j.reason] ?? 'Upload failed. Try again.' })
    } catch {
      setUp({ err: 'Upload failed. Check your connection and try again.' })
    }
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
        else if (!r.r2) setMsg({ ok: false, text: UP_ERR['no-r2'] })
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

      <div className={card}>
        <h2 className={h2}>Box photo</h2>
        <p className="mt-1 text-sm text-[#6d4a36]">Turn it off any time and it disappears from the website.</p>
        <Toggle label="Show the box photo on the website" value={s.box.enabled} onChange={(v) => edit((d) => void (d.box.enabled = v))} />
        <div className={s.box.enabled ? '' : 'pointer-events-none opacity-40'}>
          <Toggle label="On the home page (under the cookies)" value={s.box.onHome} onChange={(v) => edit((d) => void (d.box.onHome = v))} />
          <Toggle label="On every cookie page (at the bottom)" value={s.box.onProduct} onChange={(v) => edit((d) => void (d.box.onProduct = v))} />
          <ImageField label="Box photo" value={s.box.image} pw={pw} onChange={(v) => edit((d) => void (d.box.image = v))} />
          <Pair label="Title" value={s.box.title} onChange={(v) => edit((d) => void (d.box.title = v))} />
          <Pair label="Text" value={s.box.text} onChange={(v) => edit((d) => void (d.box.text = v))} area />
        </div>
      </div>

      <div className={card}>
        <h2 className={h2}>Carton photos (cookie pages)</h2>
        <p className="mt-1 text-sm text-[#6d4a36]">The 3 small photos that appear on each cookie page when the box of 30 is chosen. Switch any of them off to hide it.</p>
        {s.cartons.map((c, i) => (
          <div key={i} className="mt-4 rounded-2xl bg-white p-4">
            <ImageField label={`Carton photo ${i + 1}`} value={c.image} pw={pw} onChange={(v) => edit((d) => void (d.cartons[i].image = v))} />
            <Toggle label="Show this photo" value={c.enabled} onChange={(v) => edit((d) => void (d.cartons[i].enabled = v))} />
          </div>
        ))}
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
