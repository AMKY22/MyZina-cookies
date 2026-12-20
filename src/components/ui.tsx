import { Link } from '@tanstack/react-router'
import type { Product } from '../data'
import { UI, tr, useLang } from '../i18n'

export const Kicker = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold tracking-[0.18em] text-[#e3a94a]">{children}</p>
)

export const Check = ({ items, light }: { items: string[]; light?: boolean }) => (
  <ul className={`mt-6 space-y-3 ${light ? 'text-[#fff8ec]' : 'text-[#1e0c07]'}`}>
    {items.map((i) => (
      <li key={i} className="flex items-center gap-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e3a94a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 12 5 5L20 6" /></svg>
        {i}
      </li>
    ))}
  </ul>
)

export function ProductCard({ p }: { p: Product }) {
  const { lang } = useLang()
  return (
    <div className="group flex flex-col rounded-[28px] bg-white p-4 shadow-[0_20px_44px_-26px_rgba(60,30,10,0.35)] transition hover:-translate-y-1">
      <Link to="/products/$slug" params={{ slug: p.slug }}>
        <img src={p.image} alt={tr(p.name, lang)} className="aspect-[5/4] w-full object-contain transition duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col px-2 pb-3 pt-3 text-center">
        <h3 className="font-display text-xl font-semibold text-[#1e0c07]">{tr(p.name, lang)}</h3>
        <p className="mt-1 text-sm text-[#6d4a36]">{tr(p.short, lang)}</p>
        <Link
          to="/contact"
          search={{ produit: p.formName }}
          className="mx-auto mt-5 inline-block rounded-full bg-[#2b110a] px-6 py-3 text-sm font-semibold text-[#fff8ec] transition hover:bg-[#4a2114]"
        >
          {tr(UI.order, lang)}
        </Link>
      </div>
    </div>
  )
}
