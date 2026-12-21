import type { L } from './i18n'
import type { ProductMedia } from './settings'

export const CARTON = 30

/** 1 234 -> "1 234 DA" */
export const da = (n: number, lang: 'fr' | 'ar' = 'fr') =>
  `${Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')} ${lang === 'ar' ? 'دج' : 'DA'}`

/** The label on the product (the shown price never changes). Empty text and a discount = "-6%". */
export function badgeOf(it: ProductMedia | undefined, lang: keyof L): { text: string; bg: string; color: string } | null {
  if (!it) return null
  const on = it.badge.enabled || it.discount.enabled
  if (!on) return null
  const text = it.badge.text[lang].trim() || (it.discount.enabled && it.discount.percent > 0 ? `-${it.discount.percent}%` : '')
  return text ? { text, bg: it.badge.bg, color: it.badge.color } : null
}

/** Carton price in use: the one typed in, or 30 cookies at the cookie price when it is empty or 0. */
export const cartonPriceOf = (it: ProductMedia) => (it.cartonPrice > 0 ? it.cartonPrice : it.price * CARTON)

/** Price of `qty` cookies: full cartons at the carton price, the rest at the unit price. */
export function productTotal(it: ProductMedia, qty: number) {
  const q = Math.max(0, Math.floor(qty))
  const cartons = Math.floor(q / CARTON)
  const rest = q % CARTON
  const subtotal = cartons * cartonPriceOf(it) + rest * it.price
  const discount = it.discount.enabled ? Math.round((subtotal * it.discount.percent) / 100) : 0
  return { subtotal, discount, after: subtotal - discount }
}
